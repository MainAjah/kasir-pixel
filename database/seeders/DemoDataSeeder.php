<?php

namespace Database\Seeders;

use App\Actions\Pos\OpenShift;
use App\Actions\Savings\CreateMember;
use App\Actions\Savings\PostSaving;
use App\Enums\SavingsType;
use App\Models\CashShift;
use App\Models\Member;
use App\Models\User;
use App\Support\StoreTime;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Data contoh untuk demo (Tahap 6): kategori dan produk contoh beserta satuan, barcode, dan
 * stok awal (DemoProductSeeder: empat produk bergambar lama dengan campuran kosong, sedikit,
 * setengah, dan penuh, ditambah satu barang untuk tiap ikon HD-2D sejak Tahap H), beberapa
 * anggota dengan simpanan, dan satu shift demo untuk kasir contoh. Gambar barang diambil
 * dari database/seeders/gambar-produk/{SKU}.png.
 *
 * Hanya untuk lingkungan lokal: di lingkungan lain seeder ini tidak melakukan apa-apa,
 * jadi database tes dan produksi tidak pernah tersentuh. Semua tulisan lewat Action yang
 * sudah ada (SaveProduct, AdjustStock, CreateMember, PostSaving, OpenShift), jadi ledger
 * tetap konsisten dan stok tidak pernah minus. Aman dijalankan ulang: produk yang SKU-nya
 * sudah ada dan anggota yang namanya sudah ada dilewati.
 */
class DemoDataSeeder extends Seeder
{
    /** Stok minimum empat produk contoh lama; tingkat isi di bawah dihitung terhadap angka ini. */
    public const MIN_STOCK = 10;

    /** Stok awal (satuan dasar) tiap tingkat isi. */
    public const LEVELS = ['kosong' => 0, 'sedikit' => 6, 'setengah' => 25, 'penuh' => 60];

    /** Kas awal shift demo. */
    public const OPENING_CASH = 200000;

    /** Anggota contoh: nama, simpanan wajib (jumlah bulan terakhir), setoran sukarela. */
    private const MEMBERS = [
        ['Siti Rahmawati', 2, 50000],
        ['Budi Santoso', 1, 0],
        ['Dewi Lestari', 3, 150000],
        ['Agus Prasetyo', 0, 0],
        ['Rina Wulandari', 1, 25000],
    ];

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

        $this->seedMembers($admin);
        $this->seedDemoShift($kasir);
    }

    private function seedMembers(User $admin): void
    {
        $create = app(CreateMember::class);
        $post = app(PostSaving::class);
        $tz = StoreTime::tz();
        $pokok = (int) config('koperasi.savings.pokok');
        $wajib = (int) config('koperasi.savings.wajib');

        foreach (self::MEMBERS as [$name, $months, $voluntary]) {
            if (Member::where('name', $name)->exists()) {
                continue;
            }

            // Bergabung awal bulan lalu atau lebih awal, supaya simpanan wajib bulan-bulan lalu sah.
            $joined = now($tz)->subMonths(max($months, 1))->startOfMonth()->toDateString();
            $member = $create->handle(['name' => $name, 'joined_at' => $joined, 'phone' => '0812'.random_int(10000000, 99999999)], $admin->id);

            $post->deposit($member, SavingsType::Pokok, $pokok, $admin->id);

            for ($m = 0; $m < $months; $m++) {
                $post->deposit($member, SavingsType::Wajib, $wajib, $admin->id, now($tz)->subMonths($m)->startOfMonth());
            }

            if ($voluntary > 0) {
                $post->deposit($member, SavingsType::Sukarela, $voluntary, $admin->id);
            }
        }
    }

    private function seedDemoShift(User $kasir): void
    {
        if (CashShift::activeFor($kasir) === null) {
            app(OpenShift::class)->handle($kasir, self::OPENING_CASH);
        }
    }
}
