<?php

use App\Actions\Inventory\ReceiveStock;
use App\Models\Category;
use App\Models\StockEntry;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Laravel\Sanctum\Sanctum;

/*
 * Tahap 11B: penjaga endpoint inventaris sama dengan rute web lama. Tamu 401,
 * pengguna tanpa peran 403 di semua, kasir hanya boleh membaca Daftar Barang dan
 * kartu angka. (Peran bendahara dihapus 15 Des 2026.)
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

dataset('endpoint inventaris admin', [
    'opsi' => ['GET', '/api/v1/inventaris/opsi'],
    'buat produk' => ['POST', '/api/v1/inventaris/produk'],
    'satu produk' => ['GET', '/api/v1/inventaris/produk/{produk}'],
    'ubah produk' => ['PUT', '/api/v1/inventaris/produk/{produk}'],
    'hapus produk' => ['DELETE', '/api/v1/inventaris/produk/{produk}'],
    'unggah gambar' => ['POST', '/api/v1/inventaris/produk/{produk}/gambar'],
    'lepas gambar' => ['DELETE', '/api/v1/inventaris/produk/{produk}/gambar'],
    'daftar kategori' => ['GET', '/api/v1/kategori'],
    'buat kategori' => ['POST', '/api/v1/kategori'],
    'ubah kategori' => ['PUT', '/api/v1/kategori/{kategori}'],
    'hapus kategori' => ['DELETE', '/api/v1/kategori/{kategori}'],
    'daftar supplier' => ['GET', '/api/v1/supplier'],
    'buat supplier' => ['POST', '/api/v1/supplier'],
    'satu supplier' => ['GET', '/api/v1/supplier/{supplier}'],
    'ubah supplier' => ['PUT', '/api/v1/supplier/{supplier}'],
    'nonaktifkan supplier' => ['POST', '/api/v1/supplier/{supplier}/nonaktifkan'],
    'aktifkan supplier' => ['POST', '/api/v1/supplier/{supplier}/aktifkan'],
    'hapus supplier' => ['DELETE', '/api/v1/supplier/{supplier}'],
    'daftar penerimaan' => ['GET', '/api/v1/penerimaan'],
    'catat penerimaan' => ['POST', '/api/v1/penerimaan'],
    'detail penerimaan' => ['GET', '/api/v1/penerimaan/{penerimaan}'],
    'koreksi stok' => ['POST', '/api/v1/koreksi-stok'],
    'stok keluar' => ['GET', '/api/v1/stok-keluar'],
]);

dataset('endpoint inventaris baca', [
    'ringkasan' => ['GET', '/api/v1/inventaris/ringkasan'],
    'daftar produk' => ['GET', '/api/v1/inventaris/produk'],
]);

/** Ganti {produk}, {kategori}, {supplier}, {penerimaan} dengan id data sungguhan. */
function alamatInventaris(string $uri): string
{
    $admin = User::factory()->create()->assignRole('admin');
    $produk = produkSiapJual(0, 1000, 'Teh Botol');
    $entry = app(ReceiveStock::class)->handle($admin->id, [
        ['product_id' => $produk->id, 'product_unit_id' => $produk->baseUnit->id, 'qty' => 5],
    ]);

    return strtr($uri, [
        '{produk}' => (string) $produk->id,
        '{kategori}' => (string) Category::factory()->create()->id,
        '{supplier}' => (string) Supplier::factory()->create()->id,
        '{penerimaan}' => (string) $entry->id,
    ]);
}

test('tanpa token atau login endpoint inventaris menjawab 401 JSON', function (string $method, string $uri) {
    $this->json($method, str_replace(['{produk}', '{kategori}', '{supplier}', '{penerimaan}'], '1', $uri))
        ->assertUnauthorized()
        ->assertJsonPath('message', 'Unauthenticated.');
})->with('endpoint inventaris admin');

test('tamu juga 401 di Daftar Barang dan kartu angka', function (string $method, string $uri) {
    $this->json($method, $uri)->assertUnauthorized();
})->with('endpoint inventaris baca');

test('kasir ditolak 403 di endpoint inventaris admin', function (string $method, string $uri, string $role) {
    $url = alamatInventaris($uri);
    Sanctum::actingAs(User::factory()->create()->assignRole($role));

    $this->json($method, $url)->assertForbidden();
})->with('endpoint inventaris admin')->with(['kasir']);

test('kasir boleh membaca Daftar Barang dan kartu angka, pengguna tanpa peran tidak', function (string $method, string $uri) {
    Sanctum::actingAs(User::factory()->create()->assignRole('kasir'));
    $this->json($method, $uri)->assertOk();

    Sanctum::actingAs(User::factory()->create());
    $this->json($method, $uri)->assertForbidden();
})->with('endpoint inventaris baca');

test('kasir tidak mengubah data inventaris walau isian sah', function (string $role) {
    $teh = produkSiapJual(5, 1000, 'Teh Botol');
    $supplier = Supplier::factory()->create();
    Sanctum::actingAs(User::factory()->create()->assignRole($role));

    $this->postJson('/api/v1/kategori', ['name' => 'Minuman'])->assertForbidden();
    $this->postJson("/api/v1/supplier/{$supplier->id}/nonaktifkan")->assertForbidden();
    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $teh->id, 'product_unit_id' => $teh->baseUnit->id, 'kind' => 'decrease', 'qty' => 1, 'note' => 'coba',
    ])->assertForbidden();
    $this->postJson('/api/v1/penerimaan', [
        'lines' => [['product_id' => $teh->id, 'product_unit_id' => $teh->baseUnit->id, 'qty' => 9]],
    ])->assertForbidden();
    $this->putJson("/api/v1/inventaris/produk/{$teh->id}", ['sku' => 'X', 'name' => 'Ganti'])->assertForbidden();
    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}")->assertForbidden();
    $this->deleteJson("/api/v1/supplier/{$supplier->id}")->assertForbidden();

    expect(Category::count())->toBe(0)
        ->and($supplier->fresh()->is_active)->toBeTrue()
        ->and($supplier->fresh()->trashed())->toBeFalse()
        ->and($teh->fresh()->trashed())->toBeFalse()
        ->and($teh->currentStock())->toBe(5)
        ->and($teh->fresh()->name)->toBe('Teh Botol')
        ->and(StockEntry::count())->toBe(0);
})->with(['kasir']);

test('pengguna nonaktif ditolak 403 JSON', function () {
    Sanctum::actingAs(User::factory()->create(['is_active' => false])->assignRole('admin'));

    $this->getJson('/api/v1/inventaris/opsi')->assertForbidden();
});
