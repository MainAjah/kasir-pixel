<?php

use App\Actions\Pos\CompleteSale;
use App\Models\ProductUnit;
use App\Models\Sale;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Halaman kasir web sejak Tahap 11C hanya kerangka: komponen yang benar, id dari
 * alamat, dan penjaga yang sama. Data, shift, pencarian, riwayat, pembatalan, dan
 * relai peristiwa dites lewat REST API di tests/Feature/Api/Pos.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    $this->bendahara = User::factory()->create()->assignRole('bendahara');
});

function jualLewatAction(User $kasir, ProductUnit $unit, int $qty, int $bayar): Sale
{
    return app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $unit->id, 'qty' => $qty]], $bayar);
}

// --- Akses -----------------------------------------------------------------

test('tamu diarahkan ke login dari semua halaman kasir', function (string $url) {
    $this->get($url)->assertRedirect(route('login'));
})->with(['/kasir', '/kasir/penjualan', '/kasir/shift/tutup']);

test('bendahara tidak boleh membuka halaman kasir', function (string $url) {
    $this->actingAs($this->bendahara)->get($url)->assertForbidden();
})->with(['/kasir', '/kasir/penjualan', '/kasir/shift/tutup']);

test('kasir dan admin membuka kerangka layar kasir tanpa data', function (string $role) {
    $user = User::factory()->create()->assignRole($role);
    kasirDenganShift();

    $this->actingAs($user)->get('/kasir')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('kasir/index')
            ->missing('shift')
            ->missing('catalog'));

    $this->get('/kasir/penjualan')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('kasir/riwayat')
        ->missing('sales'));
})->with(['kasir', 'admin']);

test('halaman tutup shift: tanpa shift aktif kembali ke kasir, dengan shift berupa kerangka', function () {
    $kasir = User::factory()->create()->assignRole('kasir');

    $this->actingAs($kasir)->get('/kasir/shift/tutup')->assertRedirect(route('pos.index'));

    kasirDenganShift();
    [$pemilik] = kasirDenganShift();
    $this->actingAs($pemilik)->get('/kasir/shift/tutup')->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('kasir/tutup-shift')
        ->missing('shift'));
});

test('halaman hasil shift hanya untuk pemilik dan admin, membawa id shift', function () {
    [$kasir, $shift] = kasirDenganShift();
    $lain = User::factory()->create()->assignRole('kasir');

    $this->actingAs($lain)->get("/kasir/shift/{$shift->id}")->assertForbidden();
    $this->actingAs($kasir)->get("/kasir/shift/{$shift->id}")->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('kasir/shift')
        ->where('shiftId', $shift->id));
    $this->actingAs($this->admin)->get("/kasir/shift/{$shift->id}")->assertOk();
});

test('kasir tidak bisa membuka struk kasir lain, admin bisa; halaman membawa id penjualan', function () {
    [$a] = kasirDenganShift();
    [$b] = kasirDenganShift();
    $mie = produkSiapJual(10, 1000);
    $sale = jualLewatAction($a, $mie->baseUnit, 1, 1000);

    $this->actingAs($b)->get("/kasir/penjualan/{$sale->id}/struk")->assertForbidden();
    $this->actingAs($a)->get("/kasir/penjualan/{$sale->id}/struk")->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('kasir/struk')
        ->where('saleId', $sale->id)
        ->missing('sale'));
    $this->actingAs($this->admin)->get("/kasir/penjualan/{$sale->id}/struk")->assertOk();
});

test('rute web lama kasir, Beranda, dan simulasi sudah dihapus (pindah ke REST API)', function (string $method, string $url) {
    [$kasir] = kasirDenganShift(10000, 'admin');

    expect($this->actingAs($kasir)->call($method, $url)->status())->toBeIn([404, 405]);
})->with([
    ['POST', '/kasir/shift'],
    ['POST', '/kasir/shift/tutup'],
    ['GET', '/kasir/barcode/123'],
    ['GET', '/kasir/cari?q=a'],
    ['GET', '/kasir/anggota/cari?q=a'],
    ['POST', '/kasir/penjualan'],
    ['POST', '/kasir/penjualan/1/batal'],
    ['POST', '/kasir/peristiwa'],
    ['GET', '/beranda/peristiwa?sale=0&void=0'],
    ['GET', '/beranda/pos/kasir'],
    ['POST', '/diorama-lab/simulasi'],
]);

test('kasir bisa membaca daftar produk tetapi tidak bisa mengelolanya', function () {
    $kasir = User::factory()->create()->assignRole('kasir');
    $produk = produkSiapJual(5, 1000);

    $this->actingAs($kasir)->get('/produk')->assertOk();

    foreach (['/produk/baru', "/produk/{$produk->id}/ubah", "/produk/{$produk->id}/kartu-stok", '/penerimaan-barang', '/koreksi-stok', '/kategori'] as $url) {
        $this->get($url)->assertForbidden();
    }
    // Sejak Tahap 11B menulis inventaris lewat REST API, tetap khusus admin.
    $this->postJson('/api/v1/inventaris/produk', [])->assertForbidden();
    $this->putJson("/api/v1/inventaris/produk/{$produk->id}", [])->assertForbidden();
    $this->postJson('/api/v1/koreksi-stok', [])->assertForbidden();
});

test('bendahara tidak boleh membaca daftar produk', function () {
    $this->actingAs($this->bendahara)->get('/produk')->assertForbidden();
});

test('satuan yang sudah terjual tidak bisa lagi diubah isinya', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 1000);
    $dus = ProductUnit::factory()->for($mie)->create(['name' => 'dus', 'conversion' => 6, 'sell_price' => 5000]);
    expect($dus->isInUse())->toBeFalse();

    jualLewatAction($kasir, $dus, 1, 5000);

    expect($dus->fresh()->isInUse())->toBeTrue();
});
