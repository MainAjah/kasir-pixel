<?php

namespace Database\Seeders;

use App\Actions\Pos\OpenShift;
use App\Models\CashShift;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Data contoh untuk demo (Tahap 6): kategori dan produk contoh beserta satuan, barcode, dan
 * stok awal (DemoProductSeeder: empat produk bergambar lama dengan campuran kosong, sedikit,
 * setengah, dan penuh, ditambah satu barang untuk tiap ikon HD-2D sejak Tahap H), dan satu
 * shift demo untuk kasir contoh. Gambar barang diambil dari
 * database/seeders/gambar-produk/{SKU}.png. Anggota dan simpanan contoh dihapus bersama
 * fitur anggota (15 Des 2026).
 *
 * Hanya untuk lingkungan lokal: di lingkungan lain seeder ini tidak melakukan apa-apa,
 * jadi database tes dan produksi tidak pernah tersentuh. Semua tulisan lewat Action yang
 * sudah ada (SaveProduct, AdjustStock, OpenShift), jadi ledger tetap konsisten dan stok
 * tidak pernah minus. Aman dijalankan ulang: produk yang SKU-nya sudah ada dilewati.
 */
class DemoDataSeeder extends Seeder
{
    /** Stok minimum empat produk contoh lama; tingkat isi di bawah dihitung terhadap angka ini. */
    public const MIN_STOCK = 10;

    /** Stok awal (satuan dasar) tiap tingkat isi. */
    public const LEVELS = ['kosong' => 0, 'sedikit' => 6, 'setengah' => 25, 'penuh' => 60];

    /** Kas awal shift demo. */
    public const OPENING_CASH = 200000;

    public function run(): void
    {
        if (! app()->environment('local')) {
            $this->command?->warn('DemoDataSeeder dilewati: hanya untuk lingkungan lokal.');

            return;
        }

        $admin = User::where('email', 'admin@kasir.test')->first();
        $kasir = User::where('email', 'kasir@kasir.test')->first();

        if ($admin === null || $kasir === null) {
            throw new RuntimeException('Akun demo admin dan kasir belum ada. Jalankan DatabaseSeeder lebih dulu.');
        }

        /** @var DemoProductSeeder $products */
        $products = $this->resolve(DemoProductSeeder::class);
        $products->seedProducts($admin, fillMissingImages: true);

        $this->seedDemoShift($kasir);
    }

    private function seedDemoShift(User $kasir): void
    {
        if (CashShift::activeFor($kasir) === null) {
            app(OpenShift::class)->handle($kasir, self::OPENING_CASH);
        }
    }
}
