<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Laravel\Sanctum\Sanctum;

/* Kategori lewat REST API (Tahap 11B, admin). */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    Sanctum::actingAs(User::factory()->create()->assignRole('admin'));
});

test('kategori: tambah, ubah, hapus, dan tidak bisa dihapus bila dipakai', function () {
    $this->postJson('/api/v1/kategori', ['name' => 'Minuman'])
        ->assertCreated()
        ->assertJsonPath('message', 'Kategori ditambahkan.')
        ->assertJsonPath('data.name', 'Minuman')
        ->assertJsonPath('data.products_count', 0);
    $cat = Category::firstWhere('name', 'Minuman');

    $this->putJson("/api/v1/kategori/{$cat->id}", ['name' => 'Minuman Dingin'])
        ->assertOk()
        ->assertJsonPath('message', 'Kategori diperbarui.');
    expect($cat->fresh()->name)->toBe('Minuman Dingin');

    $this->postJson('/api/v1/kategori', ['name' => 'Minuman Dingin'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    Product::factory()->create(['category_id' => $cat->id]);
    $this->deleteJson("/api/v1/kategori/{$cat->id}")
        ->assertUnprocessable()
        ->assertJsonPath('errors.name.0', 'Kategori masih dipakai produk dan tidak bisa dihapus.');
    expect(Category::count())->toBe(1);

    $empty = Category::factory()->create();
    $this->deleteJson("/api/v1/kategori/{$empty->id}")
        ->assertOk()
        ->assertJsonPath('message', 'Kategori dihapus.');
    expect(Category::count())->toBe(1);
});

test('daftar kategori urut nama dengan jumlah produknya', function () {
    $snack = Category::factory()->create(['name' => 'Snack']);
    Category::factory()->create(['name' => 'Alat tulis']);
    Product::factory()->count(2)->create(['category_id' => $snack->id]);

    $this->getJson('/api/v1/kategori')
        ->assertOk()
        ->assertJsonPath('data.0.name', 'Alat tulis')
        ->assertJsonPath('data.0.products_count', 0)
        ->assertJsonPath('data.1.name', 'Snack')
        ->assertJsonPath('data.1.products_count', 2);
});

test('nama kategori wajib', function () {
    $this->postJson('/api/v1/kategori', ['name' => ''])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    expect(Category::count())->toBe(0);
});
