<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Schema;

/*
 * Fitur anggota dan simpanan dihapus (15 Des 2026, revisi akhir). Halaman, rute,
 * dan kode sudah tidak ada, tetapi tabel `members`, `savings_ledger`, dan kolom
 * `sales.member_id` sengaja dibiarkan di database (lihat PROGRESS.md).
 */

beforeEach(fn () => $this->seed(RoleSeeder::class));

test('halaman anggota sudah tidak ada (404), juga untuk admin', function (string $url) {
    $admin = User::factory()->create()->assignRole('admin');

    $this->actingAs($admin)->get($url)->assertNotFound();
})->with(['/anggota', '/anggota/baru', '/anggota/1', '/anggota/1/ubah']);

test('API anggota, simpanan, dan pencarian anggota kasir sudah tidak ada (404)', function (string $method, string $uri) {
    $admin = User::factory()->create()->assignRole('admin');

    $this->actingAs($admin)->json($method, $uri)->assertNotFound();
})->with([
    ['GET', '/api/v1/anggota'],
    ['POST', '/api/v1/anggota'],
    ['GET', '/api/v1/anggota/1'],
    ['POST', '/api/v1/anggota/1/keluar'],
    ['GET', '/api/v1/anggota/1/simpanan'],
    ['POST', '/api/v1/anggota/1/simpanan'],
    ['POST', '/api/v1/simpanan/1/balik'],
    ['GET', '/api/v1/kasir/anggota/cari?q=a'],
]);

test('tabel anggota dan simpanan serta kolom sales.member_id tetap ada di database', function () {
    expect(Schema::hasTable('members'))->toBeTrue()
        ->and(Schema::hasTable('savings_ledger'))->toBeTrue()
        ->and(Schema::hasColumn('sales', 'member_id'))->toBeTrue();
});
