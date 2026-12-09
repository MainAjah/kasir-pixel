<?php

use App\Actions\Inventory\ReceiveStock;
use App\Exceptions\StockException;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;

/*
 * Supplier (Tahap 6B). Sejak Tahap 11B tambah, ubah, aktif/nonaktif, dan daftar
 * lewat REST API (tests/Feature/Api/Inventory/SupplierApiTest dan StockApiTest);
 * di sini penjaga halaman dan aturan di tingkat Action.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

// --- Akses ----------------------------------------------------------------------

test('hanya admin yang bisa membuka halaman supplier', function (string $role) {
    $user = User::factory()->create()->assignRole($role);
    $supplier = Supplier::factory()->create();

    $this->actingAs($user);
    $this->get(route('suppliers.index'))->assertForbidden();
    $this->get(route('suppliers.create'))->assertForbidden();
    $this->get(route('suppliers.edit', $supplier))->assertForbidden();

    expect(Supplier::count())->toBe(1)
        ->and($supplier->fresh()->is_active)->toBeTrue();
})->with(['kasir', 'bendahara']);

// --- Terhubung ke Barang masuk (tingkat Action) -----------------------------------

test('supplier nonaktif ditolak Action dan tidak ada stok yang tercatat', function () {
    $supplier = Supplier::factory()->inactive()->create();
    $mie = produkSiapJual(4);
    $before = StockMovement::count();

    expect(fn () => app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 3],
    ], supplierId: $supplier->id))->toThrow(StockException::class, 'Supplier tidak ditemukan atau sudah dinonaktifkan.');

    expect(StockMovement::count())->toBe($before)
        ->and($mie->currentStock())->toBe(4);
});

test('ledger sama persis dengan atau tanpa supplier', function () {
    $a = produkSiapJual(0, 1000, 'Produk A');
    $b = produkSiapJual(0, 1000, 'Produk B');
    $supplier = Supplier::factory()->create();

    app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $a->id, 'product_unit_id' => $a->baseUnit->id, 'qty' => 9],
    ], supplierId: $supplier->id);
    app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $b->id, 'product_unit_id' => $b->baseUnit->id, 'qty' => 9],
    ]);

    $ma = StockMovement::where('product_id', $a->id)->firstOrFail();
    $mb = StockMovement::where('product_id', $b->id)->firstOrFail();

    expect([$ma->type, $ma->qty, $ma->balance_after])->toBe([$mb->type, $mb->qty, $mb->balance_after]);
});

test('pilihan Supplier di pos Inventaris kini tertaut ke halaman supplier', function () {
    $this->actingAs($this->admin)
        ->getJson(route('api.dashboard.post', 'inventaris'))
        ->assertJsonPath('options.3', ['label' => 'Supplier', 'href' => '/supplier', 'note' => null]);
});
