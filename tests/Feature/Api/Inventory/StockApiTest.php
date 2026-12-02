<?php

use App\Actions\Inventory\AdjustStock;
use App\Actions\Inventory\ReceiveStock;
use App\Actions\Pos\CompleteSale;
use App\Actions\Pos\VoidSale;
use App\Enums\StockMovementType;
use App\Exceptions\StockException;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\StockEntry;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Laravel\Sanctum\Sanctum;

/*
 * Tahap 11B: Barang masuk, Penyesuaian stok, Stok Keluar, dan Kartu stok lewat
 * REST API. Isinya sama dengan tes halaman web lama; stok tetap hanya lewat
 * ReceiveStock/AdjustStock (ledger hanya-tambah, saldo tidak boleh minus).
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    Sanctum::actingAs($this->admin);
});

// --- Barang masuk ------------------------------------------------------------------

test('penerimaan barang menambah stok dan tampil di kartu stok', function () {
    $product = Product::factory()->create(['name' => 'Gula Pasir']);

    $created = $this->postJson('/api/v1/penerimaan', [
        'supplier_name' => 'Toko Sumber',
        'lines' => [['product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'qty' => 30, 'cost_total' => 90000]],
    ])->assertCreated()->assertJsonPath('message', 'Penerimaan barang dicatat.');

    $entry = StockEntry::firstOrFail();
    expect($created->json('data'))->toBe(['id' => $entry->id, 'number' => $entry->number])
        ->and($product->currentStock())->toBe(30);

    $this->getJson("/api/v1/produk/{$product->id}/mutasi")
        ->assertOk()
        ->assertJsonPath('product.stock', 30)
        ->assertJsonPath('product.base_unit', $product->baseUnit->name)
        ->assertJsonPath('product.min_stock', $product->min_stock)
        ->assertJsonPath('product.image_url', null)
        ->assertJsonCount(1, 'movements.data')
        ->assertJsonPath('movements.data.0.type', 'receipt')
        ->assertJsonPath('movements.data.0.balance_after', 30)
        ->assertJsonPath('movements.data.0.document', $entry->number);
});

test('penerimaan dengan satuan milik produk lain ditolak 422 tanpa menyimpan apa pun', function () {
    $a = Product::factory()->create();
    $b = Product::factory()->create();

    $this->postJson('/api/v1/penerimaan', [
        'lines' => [['product_id' => $a->id, 'product_unit_id' => $b->baseUnit->id, 'qty' => 5]],
    ])->assertUnprocessable()->assertJsonValidationErrors('lines');

    expect(StockMovement::count())->toBe(0)
        ->and(StockEntry::count())->toBe(0);
});

test('penerimaan gagal seluruhnya bila satu baris bermasalah', function () {
    $a = produkSiapJual(0, 1000, 'A');
    $b = produkSiapJual(0, 1000, 'B');

    $this->postJson('/api/v1/penerimaan', [
        'lines' => [
            ['product_id' => $a->id, 'product_unit_id' => $a->baseUnit->id, 'qty' => 5],
            ['product_id' => $b->id, 'product_unit_id' => $a->baseUnit->id, 'qty' => 5],
        ],
    ])->assertUnprocessable();

    expect($a->currentStock())->toBe(0)
        ->and(StockEntry::count())->toBe(0);
});

test('tanggal terima diisi dalam WITA, disimpan UTC, dan tampil kembali sebagai ISO 8601 +08:00', function () {
    $this->travelTo(now()->setDate(2026, 11, 21)->setTime(5, 0)); // 13:00 WITA

    $product = Product::factory()->create();

    $this->postJson('/api/v1/penerimaan', [
        'occurred_at' => '2026-11-21T10:00',
        'lines' => [['product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'qty' => 1]],
    ])->assertCreated();

    $movement = StockMovement::firstOrFail();
    expect($movement->occurred_at->utc()->format('Y-m-d H:i'))->toBe('2026-11-21 02:00');

    $this->getJson("/api/v1/produk/{$product->id}/mutasi")
        ->assertJsonPath('movements.data.0.occurred_at', '2026-11-21T10:00:00+08:00');
    $this->getJson('/api/v1/penerimaan')
        ->assertJsonPath('data.0.occurred_at', '2026-11-21T10:00:00+08:00');
});

test('tanggal terima di masa depan ditolak', function () {
    $product = Product::factory()->create();

    $this->postJson('/api/v1/penerimaan', [
        'occurred_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'lines' => [['product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'qty' => 1]],
    ])->assertUnprocessable()->assertJsonValidationErrors('occurred_at');

    expect(StockMovement::count())->toBe(0);
});

test('penerimaan dengan supplier menyimpan supplier dan namanya, stok lewat ledger', function () {
    $supplier = Supplier::factory()->create(['name' => 'CV Maju']);
    $mie = produkSiapJual(10);

    $this->postJson('/api/v1/penerimaan', [
        'supplier_id' => $supplier->id,
        'supplier_name' => 'teks ini diabaikan',
        'lines' => [['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 7]],
    ])->assertCreated();

    $entry = StockEntry::latest('id')->firstOrFail();
    $movement = StockMovement::where('stock_entry_id', $entry->id)->firstOrFail();

    expect($entry->supplier_id)->toBe($supplier->id)
        ->and($entry->supplier_name)->toBe('CV Maju')
        ->and($movement->type)->toBe(StockMovementType::Receipt)
        ->and($movement->qty)->toBe(7)
        ->and($movement->balance_after)->toBe(17)
        ->and($mie->currentStock())->toBe(17);
});

test('penerimaan tanpa supplier tetap bisa memakai nama pemasok teks bebas', function () {
    $mie = produkSiapJual(0);

    $this->postJson('/api/v1/penerimaan', [
        'supplier_name' => 'Toko Pak Budi',
        'lines' => [['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 3]],
    ])->assertCreated();

    $entry = StockEntry::latest('id')->firstOrFail();

    expect($entry->supplier_id)->toBeNull()
        ->and($entry->supplier_name)->toBe('Toko Pak Budi')
        ->and($mie->currentStock())->toBe(3);
});

test('supplier nonaktif ditolak 422 dan tidak ada stok yang tercatat', function () {
    $supplier = Supplier::factory()->inactive()->create();
    $mie = produkSiapJual(4);
    $before = StockMovement::count();

    $this->postJson('/api/v1/penerimaan', [
        'supplier_id' => $supplier->id,
        'lines' => [['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 3]],
    ])->assertUnprocessable()->assertJsonValidationErrors('supplier_id');

    expect(StockMovement::count())->toBe($before)
        ->and($mie->currentStock())->toBe(4);

    // Lewat Action pun ditolak.
    expect(fn () => app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 3],
    ], supplierId: $supplier->id))->toThrow(StockException::class, 'Supplier tidak ditemukan atau sudah dinonaktifkan.');
});

test('daftar penerimaan berhalaman, terbaru di atas', function () {
    $supplier = Supplier::factory()->create(['name' => 'CV Maju']);
    $mie = produkSiapJual(0);
    $lama = app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 1],
    ], 'Toko Lama');
    $baru = app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 2],
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 3],
    ], note: 'kiriman pagi', supplierId: $supplier->id);

    $this->getJson('/api/v1/penerimaan')
        ->assertOk()
        ->assertJsonPath('total', 2)
        ->assertJsonPath('data.0.number', $baru->number)
        ->assertJsonPath('data.0.supplier_name', 'CV Maju')
        ->assertJsonPath('data.0.from_master', true)
        ->assertJsonPath('data.0.lines', 2)
        ->assertJsonPath('data.0.note', 'kiriman pagi')
        ->assertJsonPath('data.0.by', $this->admin->name)
        ->assertJsonPath('data.1.number', $lama->number)
        ->assertJsonPath('data.1.from_master', false);
});

test('detail penerimaan menampilkan supplier, tanggal, dan daftar barang', function () {
    $supplier = Supplier::factory()->create(['name' => 'CV Sumber Rejeki', 'contact' => '0812', 'address' => 'Jl. Pasar']);
    $mie = produkSiapJual(0, 3000, 'Mie Instan');
    $dus = ProductUnit::factory()->for($mie)->create(['name' => 'dus', 'conversion' => 40, 'sell_price' => 120000]);
    $teh = produkSiapJual(0, 5000, 'Teh Botol');

    $entry = app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $dus->id, 'qty' => 2, 'cost_total' => 200000],
        ['product_id' => $teh->id, 'product_unit_id' => $teh->baseUnit->id, 'qty' => 12],
    ], note: 'kiriman pagi', supplierId: $supplier->id);

    $this->getJson("/api/v1/penerimaan/{$entry->id}")
        ->assertOk()
        ->assertJsonPath('data.number', $entry->number)
        ->assertJsonPath('data.supplier.name', 'CV Sumber Rejeki')
        ->assertJsonPath('data.supplier.contact', '0812')
        ->assertJsonPath('data.note', 'kiriman pagi')
        ->assertJsonCount(2, 'data.lines')
        ->assertJsonPath('data.lines.0.product', 'Mie Instan')
        ->assertJsonPath('data.lines.0.product_id', $mie->id)
        ->assertJsonPath('data.lines.0.input_qty', 2)
        ->assertJsonPath('data.lines.0.input_unit', 'dus')
        ->assertJsonPath('data.lines.0.qty', 80)
        ->assertJsonPath('data.lines.0.cost_total', 200000)
        ->assertJsonPath('data.lines.1.product', 'Teh Botol')
        ->assertJsonPath('data.lines.1.qty', 12)
        ->assertJsonPath('data.lines.1.cost_total', null)
        ->assertJsonPath('data.total_cost', 200000)
        ->assertJsonPath('data.has_missing_cost', true);

    $this->getJson('/api/v1/penerimaan/999999')->assertNotFound();
});

// --- Penyesuaian stok ----------------------------------------------------------------

test('koreksi stok melebihi saldo ditolak 422, saldo awal dan koreksi tercatat', function () {
    $product = Product::factory()->create();
    $unit = $product->baseUnit;

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $unit->id, 'kind' => 'opening', 'qty' => 10, 'cost_total' => 25000,
    ])->assertCreated()
        ->assertJsonPath('message', 'Stok dicatat.')
        ->assertJsonPath('data.type', 'opening')
        ->assertJsonPath('data.balance_after', 10);

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $unit->id, 'kind' => 'decrease', 'qty' => 11, 'note' => 'hilang',
    ])->assertUnprocessable()->assertJsonValidationErrors('qty');

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $unit->id, 'kind' => 'decrease', 'qty' => 3, 'note' => 'rusak',
    ])->assertCreated()
        ->assertJsonPath('data.type', 'adjustment')
        ->assertJsonPath('data.qty', -3)
        ->assertJsonPath('data.balance_after', 7);

    expect($product->currentStock())->toBe(7)
        ->and(StockMovement::count())->toBe(2)
        ->and(StockMovement::where('type', 'opening')->value('cost_total'))->toBe(25000)
        ->and(ActivityLog::where('action', 'stock.adjusted')->count())->toBe(1);
});

test('harga beli hanya dicatat untuk saldo awal, bukan koreksi', function () {
    $product = produkSiapJual(5, 1000, 'Teh');

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'kind' => 'increase', 'qty' => 2,
        'note' => 'temuan', 'cost_total' => 9999,
    ])->assertCreated();

    expect(StockMovement::latest('id')->first()->cost_total)->toBeNull()
        ->and($product->currentStock())->toBe(7);
});

test('koreksi tanpa alasan ditolak, saldo awal tanpa alasan boleh', function () {
    $product = Product::factory()->create();
    $unit = $product->baseUnit;

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $unit->id, 'kind' => 'increase', 'qty' => 1,
    ])->assertUnprocessable()->assertJsonValidationErrors('note');

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $unit->id, 'kind' => 'opening', 'qty' => 1,
    ])->assertCreated();
});

test('saldo awal kedua ditolak 422 karena produk sudah punya mutasi', function () {
    $product = produkSiapJual(5, 1000, 'Teh');

    $this->postJson('/api/v1/koreksi-stok', [
        'product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'kind' => 'opening', 'qty' => 1,
    ])->assertUnprocessable()->assertJsonValidationErrors('qty');

    expect($product->currentStock())->toBe(5);
});

// --- Stok Keluar -----------------------------------------------------------------------

test('Stok Keluar hanya mutasi yang mengurangi stok: penjualan dan koreksi minus', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(20, 3000, 'Mie Instan');

    $sale = app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $mie->baseUnit->id, 'qty' => 3]], 9000);
    app(AdjustStock::class)->handle($mie, StockMovementType::Adjustment, $mie->baseUnit, -2, $this->admin->id, note: 'rusak');
    app(AdjustStock::class)->handle($mie, StockMovementType::Adjustment, $mie->baseUnit, 5, $this->admin->id, note: 'temuan');

    $this->getJson('/api/v1/stok-keluar')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.type', 'adjustment')
        ->assertJsonPath('data.0.qty', -2)
        ->assertJsonPath('data.0.note', 'rusak')
        ->assertJsonPath('data.0.product', 'Mie Instan')
        ->assertJsonPath('data.1.type', 'sale')
        ->assertJsonPath('data.1.qty', -3)
        ->assertJsonPath('data.1.document', $sale->number)
        ->assertJsonPath('data.1.is_reversed', false);

    // Penjualan yang dibatalkan tetap tercatat keluar, ditandai sudah dibalik;
    // mutasi pembalik (+3) tidak masuk daftar keluar.
    app(VoidSale::class)->handle($sale, $this->admin, 'salah barang');

    $this->getJson('/api/v1/stok-keluar')
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.1.is_reversed', true);
});
