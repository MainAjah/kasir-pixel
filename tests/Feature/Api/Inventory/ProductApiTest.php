<?php

use App\Actions\Inventory\AdjustStock;
use App\Actions\Pos\CloseShift;
use App\Actions\Pos\CompleteSale;
use App\Actions\Pos\VoidSale;
use App\Actions\Reports\InventoryReport;
use App\Enums\StockMovementType;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\SaleItem;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Laravel\Sanctum\Sanctum;

/*
 * Tahap 11B: Daftar Barang, kartu angka, pilihan form, dan kelola produk lewat
 * REST API. Isinya sama dengan tes halaman web lama (InventoryPagesTest dan
 * InventoryHeaderTest sebelum 11B); aturan produk tetap di SaveProduct.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    Sanctum::actingAs($this->admin);
});

function produkMinimumApi(int $stok, int $minimum, string $nama): Product
{
    $product = produkSiapJual($stok, 1000, $nama);
    $product->update(['min_stock' => $minimum]);

    return $product;
}

/** @return array<string, mixed> */
function dataProdukApi(array $over = []): array
{
    return array_merge([
        'sku' => 'AIR-600',
        'name' => 'Air Mineral 600ml',
        'category_id' => null,
        'min_stock' => 24,
        'is_active' => true,
        'units' => [
            ['name' => 'botol', 'conversion' => 1, 'sell_price' => 3500, 'barcode' => '899000111', 'is_base' => true],
            ['name' => 'dus', 'conversion' => 24, 'sell_price' => 75000, 'barcode' => '899000222', 'is_base' => false],
        ],
    ], $over);
}

// --- Kartu angka dan Daftar Barang ---------------------------------------------

test('kartu angka: produk aktif, stok tersedia, menipis, dan habis', function () {
    produkMinimumApi(20, 10, 'Aman');
    produkMinimumApi(5, 10, 'Menipis');
    produkMinimumApi(10, 10, 'Tepat minimum');
    produkMinimumApi(0, 10, 'Habis');
    produkMinimumApi(50, 10, 'Nonaktif')->update(['is_active' => false]);

    $this->getJson('/api/v1/inventaris/ringkasan')
        ->assertOk()
        ->assertExactJson(['data' => ['products' => 4, 'units' => 35, 'low' => 2, 'empty' => 1]]);

    // Menipis + habis = angka "Stok menipis" di Beranda.
    expect(2 + 1)->toBe(app(InventoryReport::class)->lowStockCount());
});

test('daftar produk menandai stok menipis, bisa disaring, dan berhalaman', function () {
    $low = Product::factory()->create(['name' => 'Aqua', 'min_stock' => 10]);
    $ok = Product::factory()->create(['name' => 'Beras', 'min_stock' => 10]);
    app(AdjustStock::class)->handle($low, StockMovementType::Opening, $low->baseUnit, 5, $this->admin->id);
    app(AdjustStock::class)->handle($ok, StockMovementType::Opening, $ok->baseUnit, 50, $this->admin->id);

    $this->getJson('/api/v1/inventaris/produk')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('total', 2)
        ->assertJsonPath('current_page', 1)
        ->assertJsonPath('data.0.name', 'Aqua')
        ->assertJsonPath('data.0.is_low', true)
        ->assertJsonPath('data.0.stock', 5)
        ->assertJsonPath('data.1.is_low', false);

    $this->getJson('/api/v1/inventaris/produk?menipis=1')
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Aqua');

    $this->getJson('/api/v1/inventaris/produk?q=Beras')
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.stock', 50);

    // Barcode dicari tepat.
    $low->baseUnit->update(['barcode' => '8991234']);
    $this->getJson('/api/v1/inventaris/produk?q=8991234')
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Aqua');
});

test('kasir membaca Daftar Barang lengkap dengan gambar dan kartu angka', function () {
    $teh = produkSiapJual(10, 5000, 'Teh Botol');
    $teh->forceFill(['image_path' => 'produk/teh.png'])->save();
    Sanctum::actingAs(User::factory()->create()->assignRole('kasir'));

    $this->getJson('/api/v1/inventaris/produk')
        ->assertOk()
        ->assertJsonPath('data.0.image_url', '/storage/produk/teh.png')
        ->assertJsonPath('data.0.base_price', 5000);
    $this->getJson('/api/v1/inventaris/ringkasan')->assertJsonPath('data.products', 1);
});

test('pilihan form: kategori, produk aktif dengan satuan dasar dulu, dan supplier aktif saja', function () {
    Category::factory()->create(['name' => 'Minuman']);
    produkSiapJual(0, 1000, 'Teh Botol');
    produkSiapJual(0, 1000, 'Lama')->update(['is_active' => false]);
    Supplier::factory()->create(['name' => 'Aktif']);
    Supplier::factory()->inactive()->create(['name' => 'Nonaktif']);

    $this->getJson('/api/v1/inventaris/opsi')
        ->assertOk()
        ->assertJsonPath('data.categories.0.name', 'Minuman')
        ->assertJsonCount(1, 'data.products')
        ->assertJsonPath('data.products.0.name', 'Teh Botol')
        ->assertJsonPath('data.products.0.units.0.conversion', 1)
        ->assertJsonCount(1, 'data.suppliers')
        ->assertJsonPath('data.suppliers.0.name', 'Aktif');
});

// --- Buat dan ubah ---------------------------------------------------------------

test('admin membuat produk lalu mengubah harga, perubahan harga tercatat', function () {
    $created = $this->postJson('/api/v1/inventaris/produk', dataProdukApi())
        ->assertCreated()
        ->assertJsonPath('message', 'Produk disimpan.')
        ->assertJsonPath('data.sku', 'AIR-600')
        ->assertJsonCount(2, 'data.units')
        ->assertJsonPath('data.has_movements', false);

    $product = Product::where('sku', 'AIR-600')->firstOrFail();
    expect($created->json('data.id'))->toBe($product->id);

    $units = collect($created->json('data.units'))->keyBy('name');
    $payload = dataProdukApi();
    $payload['units'][0] = ['id' => $units['botol']['id'], ...$payload['units'][0], 'sell_price' => 4000];
    $payload['units'][1] = ['id' => $units['dus']['id'], ...$payload['units'][1]];

    $this->putJson("/api/v1/inventaris/produk/{$product->id}", $payload)
        ->assertOk()
        ->assertJsonPath('message', 'Produk diperbarui.')
        ->assertJsonPath('data.units.0.sell_price', 4000);

    expect(ActivityLog::where('action', 'product.price_changed')->count())->toBe(1)
        ->and($product->units()->count())->toBe(2);
});

test('produk bisa dinonaktifkan lewat ubah', function () {
    $teh = produkSiapJual(5, 1000, 'Teh');
    $detail = $this->getJson("/api/v1/inventaris/produk/{$teh->id}")->assertOk()->json('data');

    $this->putJson("/api/v1/inventaris/produk/{$teh->id}", [...$detail, 'is_active' => false])->assertOk();

    expect($teh->fresh()->is_active)->toBeFalse();
});

test('isi form ubah: satuan dengan tanda terpakai dan produk sudah punya mutasi', function () {
    $teh = produkSiapJual(5, 1000, 'Teh');

    $this->getJson("/api/v1/inventaris/produk/{$teh->id}")
        ->assertOk()
        ->assertJsonPath('data.name', 'Teh')
        ->assertJsonPath('data.has_movements', true)
        ->assertJsonPath('data.units.0.is_base', true)
        ->assertJsonPath('data.units.0.in_use', true);

    $this->getJson('/api/v1/inventaris/produk/999999')->assertNotFound();
});

test('SKU ganda dan isian kosong ditolak 422 tanpa menyimpan', function () {
    Product::factory()->create(['sku' => 'SAMA']);

    $this->postJson('/api/v1/inventaris/produk', dataProdukApi(['sku' => 'SAMA']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sku');

    $this->postJson('/api/v1/inventaris/produk', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['sku', 'name', 'units']);

    expect(Product::count())->toBe(1);
});

test('aturan satuan dari SaveProduct dijawab 422', function () {
    $this->postJson('/api/v1/inventaris/produk', dataProdukApi([
        'units' => [['name' => 'pcs', 'conversion' => 2, 'sell_price' => 1, 'is_base' => true]],
    ]))->assertUnprocessable();

    expect(Product::count())->toBe(0);
});

// --- Hapus produk (16 Des 2026) ------------------------------------------------

test('admin menghapus produk walau stoknya belum 0: hapus lunak, ledger dan nota tetap, barcode bebas lagi', function () {
    $teh = produkSiapJual(7, 5000, 'Teh Botol');
    $teh->baseUnit->update(['barcode' => '899111']);
    [$kasir, $shift] = kasirDenganShift();
    app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $teh->baseUnit->id, 'qty' => 2]], 10000);
    app(CloseShift::class)->handle($shift, $kasir, $shift->fresh()->computeExpectedCash());
    $movements = StockMovement::count();

    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}")
        ->assertOk()
        ->assertJsonPath('message', 'Produk Teh Botol dihapus.');

    $trashed = Product::withTrashed()->findOrFail($teh->id);
    $unit = ProductUnit::withTrashed()->findOrFail($teh->baseUnit->id);
    $log = ActivityLog::where('action', 'product.deleted')->sole();

    expect($trashed->trashed())->toBeTrue()
        ->and($unit->trashed())->toBeTrue()
        ->and($unit->barcode)->toBeNull()
        ->and(StockMovement::count())->toBe($movements)
        ->and($trashed->currentStock())->toBe(5)
        ->and(SaleItem::where('product_id', $teh->id)->value('product_name'))->toBe('Teh Botol')
        ->and($log->user_id)->toBe($this->admin->id)
        ->and($log->properties)->toMatchArray(['sku' => $teh->sku, 'stock' => 5, 'barcodes' => ['899111']]);

    $this->getJson('/api/v1/inventaris/produk')->assertOk()->assertJsonPath('total', 0);
    $this->getJson("/api/v1/inventaris/produk/{$teh->id}")->assertNotFound();

    // Barcode produk terhapus boleh dipakai produk baru; SKU tidak dipakai ulang.
    $this->postJson('/api/v1/inventaris/produk', dataProdukApi([
        'units' => [['name' => 'botol', 'conversion' => 1, 'sell_price' => 3500, 'barcode' => '899111', 'is_base' => true]],
    ]))->assertCreated();
    $this->postJson('/api/v1/inventaris/produk', dataProdukApi(['sku' => $teh->sku, 'units' => [
        ['name' => 'botol', 'conversion' => 1, 'sell_price' => 3500, 'barcode' => null, 'is_base' => true],
    ]]))->assertUnprocessable()->assertJsonValidationErrors('sku');
});

test('hapus produk ditolak 422 selama ada di penjualan shift yang masih buka, lalu boleh setelah shift ditutup', function () {
    $teh = produkSiapJual(5, 5000, 'Teh Botol');
    [$kasir, $shift] = kasirDenganShift();
    app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $teh->baseUnit->id, 'qty' => 1]], 5000);

    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['product' => 'Produk Teh Botol ada di penjualan shift kasir yang masih buka. Hapus setelah shift ditutup.']);

    expect($teh->fresh()->trashed())->toBeFalse()
        ->and($teh->baseUnit->fresh()->trashed())->toBeFalse()
        ->and(ActivityLog::where('action', 'product.deleted')->count())->toBe(0);

    app(CloseShift::class)->handle($shift, $kasir, $shift->fresh()->computeExpectedCash());

    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}")->assertOk();
    expect(Product::withTrashed()->findOrFail($teh->id)->trashed())->toBeTrue();
});

test('penjualan yang sudah dibatalkan tidak menghalangi hapus produk walau shift masih buka', function () {
    $teh = produkSiapJual(5, 5000, 'Teh Botol');
    [$kasir] = kasirDenganShift();
    $sale = app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $teh->baseUnit->id, 'qty' => 1]], 5000);
    app(VoidSale::class)->handle($sale, $this->admin, 'salah input');

    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}")->assertOk();

    expect(Product::withTrashed()->findOrFail($teh->id)->currentStock())->toBe(5);
});
