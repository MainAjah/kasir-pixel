<?php

use App\Actions\Dashboard\DashboardFeed;
use App\Actions\Pos\CompleteSale;
use App\Actions\Pos\VoidSale;
use App\Enums\Post;
use App\Enums\Role;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Gate;

/*
 * Tahap 11C: Beranda lewat REST API, semua peran, hanya membaca: data awal
 * diorama, polling 5 detik, dan membuka pos. Isinya sama dengan tes lama
 * DashboardFeedTest dan DashboardPostTest (rute web JSON yang sudah dihapus).
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    [$this->kasir] = kasirDenganShift();
    $this->admin = User::factory()->create()->assignRole('admin');
    $this->mie = produkSiapJual(100, 3000, 'Mi instan');
    $this->mie->update(['min_stock' => 10]);
});

function jualMie(User $kasir, Product $mie, int $qty = 1): Sale
{
    return app(CompleteSale::class)->handle($kasir, [
        ['product_unit_id' => $mie->baseUnit->id, 'qty' => $qty],
    ], 3000 * $qty);
}

function feedUrl(array $cursor): string
{
    return route('api.dashboard.feed', $cursor);
}

function penggunaPeran(string $role): User
{
    return User::factory()->create()->assignRole($role);
}

// --- Data awal -------------------------------------------------------------------

test('data awal Beranda untuk semua peran: Hari Ini, isi rak, dan kursor terakhir', function (string $role) {
    $sale = jualMie($this->kasir, $this->mie, 2);

    $this->actingAs(penggunaPeran($role))
        ->getJson('/api/v1/beranda')
        ->assertOk()
        ->assertJsonPath('data.today.sales_total', 6000)
        ->assertJsonPath('data.today.sales_count', 1)
        ->assertJsonPath('data.today.low_stock', 0)
        ->assertJsonPath('data.shelves.rak', ['penuh'])
        ->assertJsonPath('data.cursor', ['sale' => $sale->id, 'void' => 0]);
})->with(['admin', 'kasir', 'bendahara']);

test('data awal Beranda hanya membaca, tamu ditolak', function () {
    $this->getJson('/api/v1/beranda')->assertUnauthorized();

    $tables = ['sales', 'sale_items', 'payments', 'stock_movements', 'sale_voids', 'activity_logs', 'cash_shifts'];
    $before = collect($tables)->mapWithKeys(fn ($t) => [$t => DB::table($t)->count()]);

    $this->actingAs($this->admin)->getJson('/api/v1/beranda')->assertOk();

    expect(collect($tables)->mapWithKeys(fn ($t) => [$t => DB::table($t)->count()]))->toEqual($before);
});

// --- Polling ----------------------------------------------------------------------

test('polling mengembalikan penjualan setelah kursor, urut lama ke baru, dengan barangnya', function () {
    $lama = jualMie($this->kasir, $this->mie);
    $cursor = DashboardFeed::cursor();
    $a = jualMie($this->kasir, $this->mie, 2);
    $b = jualMie($this->kasir, $this->mie, 3);

    $this->actingAs($this->admin)
        ->getJson(feedUrl($cursor))
        ->assertOk()
        ->assertJsonPath('sales.0.number', $a->number)
        ->assertJsonPath('sales.0.total', 6000)
        ->assertJsonPath('sales.0.items.0', ['name' => 'Mi instan', 'unit' => 'pcs', 'qty' => 2])
        ->assertJsonPath('sales.1.number', $b->number)
        ->assertJsonCount(2, 'sales')
        ->assertJsonPath('cursor.sale', $b->id)
        ->assertJsonPath('today.sales_count', 3)
        ->assertJsonPath('today.sales_total', 18000);

    expect($lama->id)->toBeLessThan($a->id);
});

test('tanpa penjualan baru: daftar kosong dan kursor tetap', function () {
    jualMie($this->kasir, $this->mie);
    $cursor = DashboardFeed::cursor();

    $this->actingAs($this->admin)
        ->getJson(feedUrl($cursor))
        ->assertJsonCount(0, 'sales')
        ->assertJsonCount(0, 'voids')
        ->assertJsonPath('cursor', $cursor);
});

test('banyak penjualan sekaligus: hanya 10 terbaru yang diputar, kursor ke yang terakhir', function () {
    $cursor = DashboardFeed::cursor();
    $sales = collect(range(1, 13))->map(fn () => jualMie($this->kasir, $this->mie));

    $this->actingAs($this->admin)->getJson(feedUrl($cursor))
        ->assertJsonCount(DashboardFeed::MAX_SALES, 'sales')
        ->assertJsonPath('sales.0.number', $sales[3]->number)
        ->assertJsonPath('sales.9.number', $sales[12]->number)
        ->assertJsonPath('cursor.sale', $sales[12]->id)
        ->assertJsonPath('today.sales_count', 13);
});

test('pembatalan baru ikut dikirim, dan angka Hari Ini serta isi rak mengikuti', function () {
    $sale = jualMie($this->kasir, $this->mie, 60);
    $cursor = DashboardFeed::cursor();
    app(VoidSale::class)->handle($sale, $this->admin, 'tes polling');

    $this->actingAs($this->admin)
        ->getJson(feedUrl($cursor))
        ->assertJsonPath('voids.0', ['number' => $sale->number, 'total' => 180000])
        ->assertJsonPath('today.sales_count', 0)
        ->assertJsonPath('shelves.rak', ['penuh'])
        ->assertJsonPath('cursor.void', $sale->void->id);
});

test('isi rak di polling ikut menipis setelah penjualan', function () {
    $cursor = DashboardFeed::cursor();

    $this->actingAs($this->admin)->getJson(feedUrl($cursor))->assertJsonPath('shelves.rak', ['penuh']);

    jualMie($this->kasir, $this->mie, 95); // sisa 5

    $this->actingAs($this->admin)->getJson(feedUrl($cursor))->assertJsonPath('shelves.rak', ['sedikit']);
});

test('semua peran boleh membaca polling, tamu tidak, kursor wajib angka', function (string $role) {
    $this->getJson(feedUrl(['sale' => 0, 'void' => 0]))->assertUnauthorized();

    $this->actingAs(penggunaPeran($role))
        ->getJson(feedUrl(['sale' => 0, 'void' => 0]))
        ->assertOk();

    $this->getJson(route('api.dashboard.feed', ['sale' => 'x']))->assertUnprocessable();
})->with(['admin', 'kasir', 'bendahara']);

test('polling hanya membaca: tidak menulis apa pun', function () {
    jualMie($this->kasir, $this->mie);
    $tables = ['sales', 'sale_items', 'payments', 'stock_movements', 'sale_voids', 'activity_logs', 'cash_shifts'];
    $before = collect($tables)->mapWithKeys(fn ($t) => [$t => DB::table($t)->count()]);

    $this->actingAs($this->admin)->getJson(feedUrl(['sale' => 0, 'void' => 0]))->assertOk();

    expect(collect($tables)->mapWithKeys(fn ($t) => [$t => DB::table($t)->count()]))->toEqual($before);
});

// --- Pos di Beranda ----------------------------------------------------------------

test('aturan pos: admin semua, kasir hanya Kasir, bendahara belum punya pos', function (string $role, array $boleh) {
    $user = penggunaPeran($role);

    foreach (Post::cases() as $post) {
        expect(Gate::forUser($user)->allows('open-post', $post))
            ->toBe(in_array($post->value, $boleh, true), "{$role} membuka {$post->value}");
    }
})->with([
    'admin' => ['admin', ['kasir', 'inventaris']],
    'kasir' => ['kasir', ['kasir']],
    'bendahara' => ['bendahara', []],
]);

test('admin membuka kedua pos dan menerima pilihan fiturnya', function () {
    $this->actingAs($this->admin)
        ->getJson('/api/v1/beranda/pos/kasir')
        ->assertOk()
        ->assertJson([
            'key' => 'kasir',
            'options' => [
                ['label' => 'Transaksi', 'href' => '/dashboard#kasir'],
                ['label' => 'Riwayat transaksi', 'href' => '/kasir/penjualan'],
                ['label' => 'Laporan penjualan', 'href' => '/laporan/penjualan', 'note' => null],
            ],
        ])
        ->assertJsonCount(3, 'options');

    $this->getJson('/api/v1/beranda/pos/inventaris')
        ->assertOk()
        ->assertJson([
            'key' => 'inventaris',
            'options' => [
                ['label' => 'Stok barang', 'href' => '/produk'],
                ['label' => 'Barang masuk', 'href' => '/penerimaan-barang'],
                ['label' => 'Penyesuaian stok', 'href' => '/koreksi-stok'],
                ['label' => 'Supplier', 'href' => '/supplier', 'note' => null],
            ],
        ]);
});

test('kasir membuka pos Kasir, pos Inventaris ditolak di server dengan pesan singkat', function () {
    $kasir = penggunaPeran('kasir');

    // Tahap 6C: kasir melihat "Laporan penjualan" nonaktif "khusus admin".
    $this->actingAs($kasir)
        ->getJson('/api/v1/beranda/pos/kasir')
        ->assertOk()
        ->assertJsonPath('options.0.href', '/dashboard#kasir')
        ->assertJsonPath('options.2', ['label' => 'Laporan penjualan', 'href' => null, 'note' => 'khusus admin'])
        ->assertJsonCount(3, 'options');

    // Form tambah produk tetap khusus admin.
    $this->get(route('products.create'))->assertForbidden();
    $this->postJson(route('api.inventory.products.store'), [])->assertForbidden();

    $this->getJson('/api/v1/beranda/pos/inventaris')
        ->assertForbidden()
        ->assertJsonPath('message', 'Pos Inventaris hanya untuk Admin.')
        ->assertJsonMissingPath('options');
});

test('bendahara ditolak di kedua pos, tamu 401, pos tak dikenal 404', function () {
    $this->getJson('/api/v1/beranda/pos/kasir')->assertUnauthorized();

    $this->actingAs(penggunaPeran('bendahara'))
        ->getJson('/api/v1/beranda/pos/kasir')
        ->assertForbidden()
        ->assertJsonPath('message', 'Pos Kasir hanya untuk Admin dan Kasir.');
    $this->getJson('/api/v1/beranda/pos/inventaris')->assertForbidden();

    $this->actingAs($this->admin)->getJson('/api/v1/beranda/pos/koperasi')->assertNotFound();
});

test('setiap pilihan aktif bisa dibuka oleh semua peran yang boleh membuka posnya', function () {
    foreach (Post::cases() as $post) {
        foreach ($post->roles() as $role) {
            $user = penggunaPeran($role->value);

            foreach ($post->options() as $option) {
                if ($option['route'] === null) {
                    continue;
                }

                // Pilihan khusus admin (6C): aktif untuk admin, 403 di server untuk peran lain.
                $adminOnly = ($option['admin_only'] ?? false) && $role !== Role::Admin;

                // Sejak 7 Des 2026 /kasir mengarah ke Beranda: ikuti pengalihannya.
                $this->actingAs($user)
                    ->followingRedirects()
                    ->get(route($option['route']))
                    ->assertStatus($adminOnly ? 403 : 200);
            }
        }
    }
});

test('halaman pos Inventaris tetap terkunci untuk kasir di server, bukan hanya disembunyikan', function () {
    $kasir = penggunaPeran('kasir');

    foreach (['stock-receipts.index', 'stock-adjustments.create'] as $route) {
        $this->actingAs($kasir)->get(route($route))->assertForbidden();
    }
});
