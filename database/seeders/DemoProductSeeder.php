<?php

namespace Database\Seeders;

use App\Actions\Inventory\AdjustStock;
use App\Actions\Inventory\SaveProduct;
use App\Actions\Inventory\SetProductImage;
use App\Enums\Role;
use App\Enums\StockMovementType;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use RuntimeException;

/**
 * Produk contoh (Tahap H): satu barang untuk tiap ikon HD-2D di public/assets/hd2d/ikon/,
 * dengan nama yang lazim, satuan, harga, stok awal, dan batas stok menipis. Dipanggil oleh
 * DemoDataSeeder, dan boleh dijalankan sendiri oleh pemilik untuk menambah produk contoh
 * ke database yang sudah berisi data:
 *
 *     php artisan db:seed --class=DemoProductSeeder
 *
 * Aman untuk data yang ada: hanya menambah. Barang dilewati bila SKU-nya sudah ada (termasuk
 * yang sudah dihapus, yang tidak dipulihkan), bila salah satu barcode-nya sudah dipakai, atau
 * bila produk aktif bernama sama sudah ada. Produk yang ada tidak diubah. Semua tulisan lewat
 * SaveProduct dan AdjustStock (stok awal sebagai mutasi pembuka), jadi ledger tetap konsisten.
 * Hanya untuk lingkungan lokal.
 */
class DemoProductSeeder extends Seeder
{
    /**
     * Produk contoh: sku, nama, kategori, satuan dasar, harga satuan dasar, stok awal (satuan
     * dasar), stok minimum, nomor seri barcode, satuan lain (nama, isi, harga) atau null.
     *
     * Empat barang pertama adalah produk contoh lama (bergambar, stok di tingkat
     * DemoDataSeeder::LEVELS, minimum DemoDataSeeder::MIN_STOCK); nomor serinya sama
     * dengan barcode lama. Barang Tahap H memakai SKU DM-H.. dan seri 2xxxx agar tidak
     * bentrok dengan produk contoh lama yang sudah dihapus (DM-001 sampai DM-304).
     *
     * @var list<array{string, string, string, string, int, int, int, int, array{string, int, int}|null}>
     */
    public const PRODUCTS = [
        ['DM-101', 'Air mineral 600 ml', 'Minuman', 'botol', 3500, DemoDataSeeder::LEVELS['penuh'], DemoDataSeeder::MIN_STOCK, 10000, ['dus', 24, 80000]],
        ['DM-201', 'Biskuit kelapa', 'Makanan ringan', 'bungkus', 9000, DemoDataSeeder::LEVELS['setengah'], DemoDataSeeder::MIN_STOCK, 10001, null],
        ['DM-202', 'Keripik singkong', 'Makanan ringan', 'bungkus', 8500, DemoDataSeeder::LEVELS['sedikit'], DemoDataSeeder::MIN_STOCK, 10002, null],
        ['DM-203', 'Cokelat batang', 'Makanan ringan', 'batang', 12000, DemoDataSeeder::LEVELS['kosong'], DemoDataSeeder::MIN_STOCK, 10003, null],

        // Sembako.
        ['DM-H01', 'Beras 5 kg', 'Sembako', 'karung', 78000, 18, 5, 20001, null],
        ['DM-H02', 'Gula pasir 1 kg', 'Sembako', 'bungkus', 18000, 30, 10, 20002, null],
        ['DM-H03', 'Garam dapur 250 g', 'Sembako', 'bungkus', 3000, 40, 10, 20003, null],
        ['DM-H04', 'Minyak goreng 2 L', 'Sembako', 'pouch', 38000, 4, 6, 20004, ['dus', 6, 222000]],
        ['DM-H05', 'Mi instan goreng', 'Sembako', 'bungkus', 3500, 120, 40, 20005, ['dus', 40, 132000]],
        ['DM-H06', 'Telur ayam', 'Sembako', 'butir', 2200, 90, 30, 20006, ['tray', 30, 62000]],
        ['DM-H07', 'Tepung terigu 1 kg', 'Sembako', 'bungkus', 13000, 25, 8, 20007, null],
        ['DM-H08', 'Kecap manis 520 ml', 'Sembako', 'botol', 24000, 0, 5, 20008, null],
        ['DM-H09', 'Sarden kaleng 425 g', 'Sembako', 'kaleng', 23000, 14, 6, 20009, null],

        // Minuman.
        ['DM-H10', 'Air galon 19 L', 'Minuman', 'galon', 21000, 8, 4, 20010, null],
        ['DM-H11', 'Susu UHT cokelat 200 ml', 'Minuman', 'kotak', 6000, 48, 24, 20011, ['dus', 24, 138000]],
        ['DM-H12', 'Teh kotak 300 ml', 'Minuman', 'kotak', 5000, 36, 12, 20012, null],
        ['DM-H13', 'Teh botol 450 ml', 'Minuman', 'botol', 6000, 3, 12, 20013, null],
        ['DM-H14', 'Jus jeruk 250 ml', 'Minuman', 'botol', 8500, 20, 6, 20014, null],
        ['DM-H15', 'Sirup cocopandan 460 ml', 'Minuman', 'botol', 21000, 10, 4, 20015, null],
        ['DM-H16', 'Minuman soda kaleng 330 ml', 'Minuman', 'kaleng', 8000, 24, 12, 20016, null],
        ['DM-H17', 'Kopi sachet', 'Minuman', 'sachet', 1500, 100, 20, 20017, ['renceng', 10, 14000]],

        // Makanan ringan.
        ['DM-H18', 'Roti tawar', 'Makanan ringan', 'bungkus', 16000, 6, 5, 20018, null],
        ['DM-H19', 'Wafer cokelat', 'Makanan ringan', 'bungkus', 9500, 30, 10, 20019, null],
        ['DM-H20', 'Kerupuk udang', 'Makanan ringan', 'bungkus', 7000, 15, 6, 20020, null],
        ['DM-H21', 'Kacang kulit 250 g', 'Makanan ringan', 'bungkus', 12000, 18, 6, 20021, null],
        ['DM-H22', 'Permen mint', 'Makanan ringan', 'bungkus', 5000, 40, 10, 20022, null],
        ['DM-H23', 'Jeli buah cup', 'Makanan ringan', 'cup', 3000, 0, 10, 20023, null],

        // Kebutuhan rumah.
        ['DM-H24', 'Sabun cuci piring 780 ml', 'Kebutuhan rumah', 'pouch', 15000, 16, 6, 20024, null],
        ['DM-H25', 'Deterjen bubuk 800 g', 'Kebutuhan rumah', 'bungkus', 22000, 20, 6, 20025, null],
        ['DM-H26', 'Pembersih lantai 800 ml', 'Kebutuhan rumah', 'pouch', 14000, 4, 5, 20026, null],
        ['DM-H27', 'Tisu wajah 250 lembar', 'Kebutuhan rumah', 'pak', 12000, 25, 8, 20027, null],
        ['DM-H28', 'Korek api gas', 'Kebutuhan rumah', 'buah', 3000, 50, 10, 20028, null],
        ['DM-H29', 'Sabun mandi batang', 'Kebutuhan rumah', 'batang', 4500, 36, 12, 20029, null],
        ['DM-H30', 'Sampo sachet', 'Kebutuhan rumah', 'sachet', 1000, 120, 24, 20030, ['renceng', 12, 11000]],
        ['DM-H31', 'Pasta gigi 190 g', 'Kebutuhan rumah', 'tube', 14000, 18, 6, 20031, null],
        ['DM-H32', 'Sikat gigi', 'Kebutuhan rumah', 'buah', 8000, 2, 6, 20032, null],
    ];

    public function run(): void
    {
        if (! app()->environment('local')) {
            $this->command?->warn('DemoProductSeeder dilewati: hanya untuk lingkungan lokal.');

            return;
        }

        $admin = User::where('email', 'admin@kasir.test')->first() ?? User::role(Role::Admin->value)->first();

        if ($admin === null) {
            throw new RuntimeException('Belum ada akun admin. Jalankan DatabaseSeeder lebih dulu.');
        }

        $this->seedProducts($admin);
    }

    /**
     * Tambah produk contoh yang belum ada. Dengan $fillMissingImages, produk contoh lama yang
     * sudah ada tetapi belum bergambar diberi gambarnya (perilaku lama DemoDataSeeder);
     * tanpanya produk yang ada tidak disentuh sama sekali.
     */
    public function seedProducts(User $admin, bool $fillMissingImages = false): void
    {
        $save = app(SaveProduct::class);
        $adjust = app(AdjustStock::class);
        $categories = [];
        $created = 0;
        $skipped = [];

        foreach (self::PRODUCTS as [$sku, $name, $category, $unit, $price, $stock, $minStock, $series, $extra]) {
            if ($existing = Product::withTrashed()->where('sku', $sku)->first()) {
                if ($fillMissingImages && ! $existing->trashed()) {
                    $this->attachImage($existing, $admin);
                }

                continue;
            }

            $units = [[
                'name' => $unit,
                'conversion' => 1,
                'sell_price' => $price,
                'barcode' => $this->barcode($series, 1),
                'is_base' => true,
            ]];

            if ($extra !== null) {
                $units[] = [
                    'name' => $extra[0],
                    'conversion' => $extra[1],
                    'sell_price' => $extra[2],
                    'barcode' => $this->barcode($series, 2),
                    'is_base' => false,
                ];
            }

            $reason = $this->conflict($name, array_column($units, 'barcode'));

            if ($reason !== null) {
                $skipped[] = "{$sku} {$name} ({$reason})";

                continue;
            }

            $categories[$category] ??= Category::firstOrCreate(['name' => $category])->id;

            $product = $save->handle(null, [
                'sku' => $sku,
                'name' => $name,
                'category_id' => $categories[$category],
                'min_stock' => $minStock,
                'units' => $units,
            ], $admin->id);

            // Stok 0 = belum ada mutasi sama sekali.
            if ($stock > 0) {
                $adjust->handle($product, StockMovementType::Opening, $product->baseUnit, $stock, $admin->id);
            }

            $this->attachImage($product, $admin);
            $created++;
        }

        foreach ($skipped as $line) {
            $this->command?->warn("Dilewati: {$line}.");
        }

        $this->command?->info("Produk contoh ditambahkan: {$created}.");
    }

    /**
     * Alasan barang dilewati: barcode sudah dipakai (juga oleh satuan yang dihapus, karena
     * kolomnya unik) atau produk aktif bernama sama sudah ada.
     *
     * @param  list<string>  $barcodes
     */
    private function conflict(string $name, array $barcodes): ?string
    {
        if (ProductUnit::withTrashed()->whereIn('barcode', $barcodes)->exists()) {
            return 'barcode sudah dipakai';
        }

        if (Product::whereRaw('LOWER(name) = ?', [mb_strtolower($name)])->exists()) {
            return 'nama sudah ada';
        }

        return null;
    }

    /** Gambar barang contoh (bila ada berkasnya dan produk belum bergambar). */
    private function attachImage(Product $product, User $admin): void
    {
        $file = database_path("seeders/gambar-produk/{$product->sku}.png");

        if ($product->image_path === null && is_file($file)) {
            app(SetProductImage::class)->handle($product, new File($file), $admin->id);
        }
    }

    /** Barcode contoh 13 digit yang stabil: 899 + nomor seri + nomor satuan. */
    private function barcode(int $series, int $unit): string
    {
        return '899'.str_pad((string) ($series * 10 + $unit), 10, '0', STR_PAD_LEFT);
    }
}
