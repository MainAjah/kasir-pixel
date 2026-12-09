<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Tahap 5E-2: kepala halaman Inventaris (kartu angka dan tab) dan tab Stok
 * Keluar. Sejak Tahap 11B angka dan daftarnya dibaca halaman dari REST API
 * (dites di tests/Feature/Api/Inventory); di sini hanya kerangka dan penjaganya.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('kasir membuka Daftar Barang (kartu angka dimuat halaman dari API)', function () {
    $kasir = User::factory()->create()->assignRole('kasir');

    $this->actingAs($kasir)->get('/produk')->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/produk/index'));
});

test('Stok Masuk dan Stok Keluar khusus admin', function (string $role) {
    $user = User::factory()->create()->assignRole($role);

    $this->actingAs($user)->get('/stok-keluar')->assertForbidden();
    $this->actingAs($user)->get('/penerimaan-barang')->assertForbidden();
})->with(['kasir', 'bendahara']);
