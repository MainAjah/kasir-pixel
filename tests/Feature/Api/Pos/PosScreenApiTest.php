<?php

use App\Events\ItemScanned;
use App\Events\SaleOpened;
use App\Models\Category;
use App\Models\Member;
use App\Models\ProductUnit;
use App\Models\Sale;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Event;

/*
 * Tahap 11C: data layar kasir, pencarian barang dan anggota, dan relai peristiwa
 * lewat REST API. Isinya sama dengan tes HTTP web lama (PosHttpTest, SaleMemberTest).
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->bendahara = User::factory()->create()->assignRole('bendahara');
});

dataset('endpoint layar kasir', [
    'kasir' => ['GET', '/api/v1/kasir'],
    'buka shift' => ['POST', '/api/v1/kasir/shift'],
    'ringkasan tutup' => ['GET', '/api/v1/kasir/shift/tutup'],
    'tutup shift' => ['POST', '/api/v1/kasir/shift/tutup'],
    'hasil shift' => ['GET', '/api/v1/kasir/shift/{shift}'],
    'barcode' => ['GET', '/api/v1/kasir/barcode/123'],
    'cari' => ['GET', '/api/v1/kasir/cari?q=a'],
    'cari anggota' => ['GET', '/api/v1/kasir/anggota/cari?q=a'],
    'peristiwa' => ['POST', '/api/v1/kasir/peristiwa'],
    'riwayat' => ['GET', '/api/v1/penjualan'],
]);

test('tamu 401 dan bendahara 403 di semua endpoint layar kasir', function (string $method, string $uri) {
    [, $shift] = kasirDenganShift();
    $uri = str_replace('{shift}', (string) $shift->id, $uri);

    $this->json($method, $uri)->assertUnauthorized();
    $this->actingAs($this->bendahara)->json($method, $uri)->assertForbidden();
})->with('endpoint layar kasir');

// --- Layar kasir -------------------------------------------------------------------

test('kasir dan admin tanpa shift: shift null, katalog kosong, data kasir terisi', function (string $role) {
    $user = User::factory()->create(['name' => 'Rina'])->assignRole($role);
    produkSiapJual(5, 1000);

    $this->actingAs($user)->getJson('/api/v1/kasir')
        ->assertOk()
        ->assertExactJson(['data' => ['shift' => null, 'cashier' => ['id' => $user->id, 'name' => 'Rina'], 'catalog' => []]]);
})->with(['kasir', 'admin']);

test('layar kasir membawa shift aktif dengan jumlah penjualan sahnya', function () {
    $this->travelTo(now()->setDate(2026, 11, 21)->setTime(2, 0)); // 10:00 WITA
    [$kasir, $shift] = kasirDenganShift(75000);

    $this->actingAs($kasir)->getJson('/api/v1/kasir')
        ->assertOk()
        ->assertJsonPath('data.shift.id', $shift->id)
        ->assertJsonPath('data.shift.opening_cash', 75000)
        ->assertJsonPath('data.shift.opened_at', '2026-11-21T10:00:00+08:00')
        ->assertJsonPath('data.shift.sales_count', 0)
        ->assertJsonPath('data.cashier.id', $kasir->id);
});

test('katalog produk aktif dengan kategori, satuan, dan stok', function () {
    [$kasir] = kasirDenganShift();
    $minuman = Category::factory()->create(['name' => 'Minuman']);
    $teh = produkSiapJual(12, 5000, 'Teh Botol');
    $teh->update(['category_id' => $minuman->id, 'min_stock' => 3]);
    ProductUnit::factory()->for($teh)->create(['name' => 'dus', 'conversion' => 6, 'sell_price' => 28000, 'barcode' => '899TEH']);
    produkSiapJual(0, 2000, 'Air Mineral');
    produkSiapJual(5, 1000, 'Produk Mati')->update(['is_active' => false]);

    $this->actingAs($kasir)->getJson('/api/v1/kasir')
        ->assertJsonCount(2, 'data.catalog')
        ->assertJsonPath('data.catalog.0.name', 'Air Mineral')
        ->assertJsonPath('data.catalog.0.category', null)
        ->assertJsonPath('data.catalog.0.stock', 0)
        ->assertJsonPath('data.catalog.1.name', 'Teh Botol')
        ->assertJsonPath('data.catalog.1.category', 'Minuman')
        ->assertJsonPath('data.catalog.1.stock', 12)
        ->assertJsonPath('data.catalog.1.min_stock', 3)
        ->assertJsonCount(2, 'data.catalog.1.units')
        ->assertJsonPath('data.catalog.1.units.0.unit_name', 'pcs')
        ->assertJsonPath('data.catalog.1.units.0.price', 5000)
        ->assertJsonPath('data.catalog.1.units.0.stock_base', 12)
        ->assertJsonPath('data.catalog.1.units.1.unit_name', 'dus')
        ->assertJsonPath('data.catalog.1.units.1.price', 28000)
        ->assertJsonPath('data.catalog.1.units.1.barcode', '899TEH')
        ->assertJsonPath('data.catalog.1.units.1.stock_units', 2);
});

// --- Pencarian barang --------------------------------------------------------------

test('barcode dus mengembalikan satuan dus dengan harga dan stok', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(100, 3000);
    $dus = ProductUnit::factory()->for($mie)->create(['name' => 'dus', 'conversion' => 24, 'sell_price' => 60000, 'barcode' => '899DUS']);

    $this->actingAs($kasir)->getJson('/api/v1/kasir/barcode/899DUS')
        ->assertOk()
        ->assertJson(['data' => [
            'product_unit_id' => $dus->id,
            'unit_name' => 'dus',
            'conversion' => 24,
            'price' => 60000,
            'stock_base' => 100,
            'stock_units' => 4,
        ]]);
});

test('barcode tak dikenal dan produk nonaktif 404 dengan pesan', function () {
    [$kasir] = kasirDenganShift();
    $mati = produkSiapJual(5, 1000, 'Produk Mati');
    $mati->baseUnit->update(['barcode' => '111']);
    $mati->update(['is_active' => false]);

    $this->actingAs($kasir)->getJson('/api/v1/kasir/barcode/000')
        ->assertNotFound()
        ->assertJsonPath('message', 'Barcode 000 tidak ditemukan.');
    $this->getJson('/api/v1/kasir/barcode/111')->assertNotFound();
});

test('pencarian manual lewat nama dan SKU, hanya produk aktif', function () {
    [$kasir] = kasirDenganShift();
    $teh = produkSiapJual(10, 5000, 'Teh Botol Sosro');
    $teh->update(['sku' => 'TEH-777']);
    produkSiapJual(10, 5000, 'Teh Hijau Nonaktif')->update(['is_active' => false]);

    $this->actingAs($kasir)->getJson('/api/v1/kasir/cari?q=Teh')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Teh Botol Sosro')
        ->assertJsonPath('data.0.units.0.unit_name', 'pcs');

    $this->getJson('/api/v1/kasir/cari?q=TEH-777')->assertJsonCount(1, 'data');
    $this->getJson('/api/v1/kasir/cari?q=')->assertOk()->assertExactJson(['data' => []]);
    $this->getJson('/api/v1/kasir/cari?q=tidakada')->assertExactJson(['data' => []]);
    // Persen dan garis bawah diperlakukan sebagai huruf biasa.
    $this->getJson('/api/v1/kasir/cari?q=%25')->assertExactJson(['data' => []]);
});

// --- Pencarian anggota -------------------------------------------------------------

test('pencarian anggota kasir: nomor atau nama, hanya aktif, hanya id nomor nama', function () {
    [$kasir] = kasirDenganShift();
    Member::factory()->create(['member_number' => 'A-000010', 'name' => 'Siti Aminah', 'phone' => '0811', 'address' => 'Rahasia']);
    Member::factory()->create(['member_number' => 'A-000011', 'name' => 'Budi Santoso']);
    Member::factory()->exited()->create(['member_number' => 'A-000012', 'name' => 'Siti Keluar']);

    $this->actingAs($kasir);

    $this->getJson('/api/v1/kasir/anggota/cari?q=Siti')->assertOk()->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Siti Aminah')
        ->assertJsonPath('data.0.number', 'A-000010');

    $this->getJson('/api/v1/kasir/anggota/cari?q=A-000011')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Budi Santoso');

    expect(array_keys($this->getJson('/api/v1/kasir/anggota/cari?q=Siti')->json('data.0')))->toBe(['id', 'number', 'name']);

    $this->getJson('/api/v1/kasir/anggota/cari?q=')->assertExactJson(['data' => []]);
    $this->getJson('/api/v1/kasir/anggota/cari?q=%25')->assertExactJson(['data' => []]);
});

test('pencarian anggota dibatasi delapan hasil dan admin juga boleh', function () {
    Member::factory()->count(12)->create(['name' => 'Andi Sama']);

    $this->actingAs(User::factory()->create()->assignRole('admin'))
        ->getJson('/api/v1/kasir/anggota/cari?q=Andi')
        ->assertOk()
        ->assertJsonCount(8, 'data');
});

// --- Relai peristiwa untuk diorama -------------------------------------------------

test('relai peristiwa memancarkan SaleOpened dan ItemScanned', function () {
    Event::fake([SaleOpened::class, ItemScanned::class]);
    [$kasir] = kasirDenganShift();

    $this->actingAs($kasir)->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertNoContent();
    $this->postJson('/api/v1/kasir/peristiwa', ['type' => 'item.scanned', 'product' => 'Mie Instan', 'unit' => 'dus', 'qty' => 2])
        ->assertNoContent();

    Event::assertDispatched(SaleOpened::class, fn (SaleOpened $e) => $e->cashierId === $kasir->id);
    Event::assertDispatched(ItemScanned::class, fn (ItemScanned $e) => $e->productName === 'Mie Instan'
        && $e->unitName === 'dus' && $e->qty === 2 && $e->cashierId === $kasir->id);
});

test('relai peristiwa: penjaga sama dengan rute web lama (login, aktif, kasir/admin, 240 per menit)', function () {
    $middleware = app('router')->getRoutes()->getByName('api.pos.events.store')->gatherMiddleware();

    expect($middleware)->toContain('auth:sanctum')
        ->toContain('role:kasir|admin')
        ->toContain('throttle:240,1');
});

test('relai peristiwa menolak pengguna nonaktif', function () {
    Event::fake();
    $nonaktif = User::factory()->create(['is_active' => false])->assignRole('kasir');

    $this->actingAs($nonaktif)->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertForbidden();

    Event::assertNotDispatched(SaleOpened::class);
});

test('relai peristiwa dibatasi 240 permintaan per menit per pengguna', function () {
    Event::fake([SaleOpened::class, ItemScanned::class]);
    [$kasir] = kasirDenganShift();
    [$lain] = kasirDenganShift();

    $this->actingAs($kasir);
    for ($i = 0; $i < 240; $i++) {
        $this->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertNoContent();
    }

    $this->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertTooManyRequests();
    Event::assertDispatchedTimes(SaleOpened::class, 240);

    // Batas per pengguna: kasir lain tetap bisa.
    $this->actingAs($lain)->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertNoContent();

    // Semenit kemudian kasir pertama bisa lagi.
    $this->travel(61)->seconds();
    $this->actingAs($kasir)->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.opened'])->assertNoContent();
});

test('relai peristiwa menolak jenis lain dan tidak menyentuh database', function () {
    Event::fake();
    [$kasir] = kasirDenganShift();

    $this->actingAs($kasir)->postJson('/api/v1/kasir/peristiwa', ['type' => 'sale.completed'])->assertUnprocessable();
    $this->postJson('/api/v1/kasir/peristiwa', ['type' => 'item.scanned'])->assertUnprocessable();

    expect(Sale::count())->toBe(0);
    Event::assertNotDispatched(SaleOpened::class);
});
