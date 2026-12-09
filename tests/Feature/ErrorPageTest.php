<?php

use App\Enums\Role;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Tahap B7: rute "/" mengalihkan, dan galat web memakai halaman HD-2D `galat`.
 * Kode status, header batas permintaan, dan respons API tidak berubah.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);

    // Rute uji yang hanya ada selama tes.
    Route::middleware('web')->get('/_uji/galat-419', fn () => abort(419));
    Route::middleware('web')->get('/_uji/galat-500', fn () => throw new RuntimeException('rahasia-teknis-di-pengecualian'));
    Route::middleware('web')->get('/_uji/galat-503', fn () => abort(503));
});

test('"/" mengarahkan tamu ke halaman masuk', function () {
    $this->get('/')->assertRedirect(route('login'));
});

test('"/" mengarahkan pengguna yang sudah masuk ke Beranda', function () {
    $user = User::factory()->create()->assignRole(Role::Kasir->value);

    $this->actingAs($user)->get('/')->assertRedirect(route('dashboard'));
});

test('alamat tanpa rute: 404 dengan halaman galat, status masuk tidak diketahui', function () {
    // Tanpa rute, grup web (sesi) tidak berjalan: tombolnya ke "/" yang mengalihkan.
    $this->get('/tidak-ada-halaman-ini')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page
            ->component('galat')
            ->where('status', 404)
            ->where('judul', 'Halaman tidak ditemukan')
            ->where('masuk', null));

    // Perilaku rute lain tidak berubah: metode lain ke alamat tanpa rute tetap 404.
    $this->post('/tidak-ada-halaman-ini')->assertNotFound();
});

test('data yang tidak ada di rute yang dikenal: 404, tombol sesuai status masuk', function () {
    $admin = User::factory()->create()->assignRole(Role::Admin->value);

    $this->actingAs($admin)->get(route('members.show', 999999))
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('galat')->where('masuk', true));
});

test('halaman di luar hak peran: 403 dengan halaman galat', function () {
    $kasir = User::factory()->create()->assignRole(Role::Kasir->value);

    $this->actingAs($kasir)->get(route('members.index'))
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page
            ->component('galat')
            ->where('status', 403)
            ->where('judul', 'Akses ditolak')
            ->where('masuk', true));
});

test('kunjungan Inertia (XHR) ke halaman terlarang tetap 403 dan memuat komponen galat', function () {
    $kasir = User::factory()->create()->assignRole(Role::Kasir->value);
    $version = app(HandleInertiaRequests::class)->version(request());

    $this->actingAs($kasir)
        ->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => (string) $version, 'X-Requested-With' => 'XMLHttpRequest'])
        ->get(route('members.index'))
        ->assertForbidden()
        ->assertJsonPath('component', 'galat')
        ->assertJsonPath('props.status', 403);
});

test('batas percobaan login: tetap halaman penuh 429 dengan Retry-After', function () {
    $user = User::factory()->create();
    RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'bukan-sandinya',
    ]);

    $response->assertTooManyRequests()
        ->assertHeader('Retry-After')
        ->assertInertia(fn (Assert $page) => $page
            ->component('galat')
            ->where('status', 429)
            ->where('judul', 'Terlalu banyak percobaan')
            ->where('masuk', false)
            ->where('tunggu', fn ($s) => is_int($s) && $s > 0));

    $this->assertGuest();
});

test('419 memakai halaman galat', function () {
    $this->get('/_uji/galat-419')
        ->assertStatus(419)
        ->assertInertia(fn (Assert $page) => $page->component('galat')->where('judul', 'Sesi halaman kedaluwarsa'));
});

test('500 dan 503 tanpa APP_DEBUG: halaman galat tanpa detail teknis', function () {
    config(['app.debug' => false]);

    $this->get('/_uji/galat-500')
        ->assertStatus(500)
        ->assertDontSee('rahasia-teknis-di-pengecualian')
        ->assertDontSee('RuntimeException')
        ->assertInertia(fn (Assert $page) => $page
            ->component('galat')
            ->where('status', 500)
            ->where('judul', 'Terjadi galat di server'));

    $this->get('/_uji/galat-503')
        ->assertStatus(503)
        ->assertInertia(fn (Assert $page) => $page->component('galat')->where('judul', 'Sedang dalam perawatan'));
});

test('500 dengan APP_DEBUG menyala: tetap halaman jejak galat Laravel untuk pengembang', function () {
    config(['app.debug' => true]);

    $response = $this->get('/_uji/galat-500')->assertStatus(500);

    expect($response->headers->get('X-Inertia'))->toBeNull()
        ->and((string) $response->getContent())->not->toContain('"component":"galat"');
});

test('API tetap JSON untuk alamat tidak dikenal dan peran yang ditolak', function () {
    $this->getJson('/api/v1/tidak-ada')
        ->assertNotFound()
        ->assertJsonMissingPath('component');

    $this->get('/api/v1/tidak-ada')
        ->assertNotFound()
        ->assertHeader('Content-Type', 'application/json');

    $kasir = User::factory()->create()->assignRole(Role::Kasir->value);

    $this->actingAs($kasir)->getJson('/api/v1/anggota')
        ->assertForbidden()
        ->assertJsonMissingPath('component');
});
