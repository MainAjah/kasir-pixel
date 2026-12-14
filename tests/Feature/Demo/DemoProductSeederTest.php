<?php

use App\Actions\Inventory\SaveProduct;
use App\Enums\Role;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\StockMovement;
use App\Models\User;
use Database\Seeders\DemoProductSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Storage;

// Tahap H: seeder produk contoh yang boleh dijalankan pemilik di database yang sudah berisi.

beforeEach(function () {
    Storage::fake('public');
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole(Role::Admin->value);
});

/** Jalankan seeder seolah-olah di lingkungan lokal (database tes di-rollback RefreshDatabase). */
function seedProdukContoh(): void
{
    $app = app();
    $original = $app['env'];
    $app['env'] = 'local';

    try {
        test()->seed(DemoProductSeeder::class);
    } finally {
        $app['env'] = $original;
    }
}

function produkLain(string $sku, string $name, ?string $barcode = null): Product
{
    return app(SaveProduct::class)->handle(null, [
        'sku' => $sku,
        'name' => $name,
        'min_stock' => 3,
        'units' => [['name' => 'pcs', 'conversion' => 1, 'sell_price' => 1000, 'barcode' => $barcode, 'is_base' => true]],
    ], test()->admin->id);
}

test('tidak melakukan apa-apa di luar lingkungan lokal', function () {
    $this->seed(DemoProductSeeder::class);

    expect(Product::count())->toBe(0);
});

test('menambah semua produk contoh dengan stok awal lewat ledger dan stok minimum per barang', function () {
    seedProdukContoh();

    expect(Product::count())->toBe(count(DemoProductSeeder::PRODUCTS))
        ->and(Category::pluck('name')->sort()->values()->all())
        ->toBe(['Kebutuhan rumah', 'Makanan ringan', 'Minuman', 'Sembako']);

    foreach (DemoProductSeeder::PRODUCTS as [$sku, $name, , $unit, $price, $stock, $minStock]) {
        $product = Product::where('sku', $sku)->firstOrFail();

        expect($product->name)->toBe($name)
            ->and($product->min_stock)->toBe($minStock)
            ->and($product->currentStock())->toBe($stock)
            ->and($product->baseUnit->name)->toBe($unit)
            ->and($product->baseUnit->sell_price)->toBe($price);
    }

    // Hanya mutasi pembuka, tidak ada saldo minus, semua barcode unik.
    expect(StockMovement::where('type', '!=', 'opening')->count())->toBe(0)
        ->and(StockMovement::where('balance_after', '<', 0)->count())->toBe(0)
        ->and(ProductUnit::pluck('barcode')->unique()->count())->toBe(ProductUnit::count());

    // Campuran status untuk demo: ada yang habis, menipis, dan aman.
    $stocks = Product::withStock()->get();
    expect($stocks->contains(fn ($p) => (int) $p->stock === 0))->toBeTrue()
        ->and($stocks->contains(fn ($p) => $p->stock > 0 && $p->stock <= $p->min_stock))->toBeTrue()
        ->and($stocks->contains(fn ($p) => $p->stock > $p->min_stock))->toBeTrue();
});

test('aman dijalankan ulang tanpa menggandakan data', function () {
    seedProdukContoh();
    $counts = [Product::count(), ProductUnit::count(), StockMovement::count(), Category::count()];

    seedProdukContoh();

    expect([Product::count(), ProductUnit::count(), StockMovement::count(), Category::count()])->toBe($counts);
});

test('tidak mengubah produk yang sudah ada dan tidak memulihkan produk yang dihapus', function () {
    // SKU contoh sudah dipakai pemilik untuk barang lain, tanpa gambar.
    $milikPemilik = produkLain('DM-101', 'Barang pemilik');
    $dihapus = produkLain('DM-H01', 'Beras lama');
    $dihapus->delete();

    seedProdukContoh();

    $milikPemilik->refresh();
    expect($milikPemilik->name)->toBe('Barang pemilik')
        ->and($milikPemilik->image_path)->toBeNull()
        ->and($milikPemilik->movements()->count())->toBe(0)
        ->and(Product::withTrashed()->where('sku', 'DM-H01')->count())->toBe(1)
        ->and(Product::onlyTrashed()->where('sku', 'DM-H01')->exists())->toBeTrue()
        ->and(Product::count())->toBe(count(DemoProductSeeder::PRODUCTS) - 1);
});

test('melewati barang yang barcode-nya sudah dipakai atau namanya sudah ada', function () {
    // Barcode satuan dasar Beras 5 kg (seri 20001) sudah dipakai barang lain.
    produkLain('X-1', 'Barang ber-barcode', '8990000200011');
    // Produk aktif bernama sama (beda huruf besar-kecil) sudah ada.
    produkLain('X-2', 'GULA PASIR 1 KG');

    seedProdukContoh();

    expect(Product::where('sku', 'DM-H01')->exists())->toBeFalse()
        ->and(Product::where('sku', 'DM-H02')->exists())->toBeFalse()
        ->and(Product::where('sku', 'DM-H03')->exists())->toBeTrue()
        ->and(Product::count())->toBe(count(DemoProductSeeder::PRODUCTS) - 2 + 2);
});

test('gagal jelas bila belum ada akun admin', function () {
    $this->admin->forceDelete();

    expect(fn () => seedProdukContoh())->toThrow(RuntimeException::class);
});
