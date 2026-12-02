<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

/*
 * Tahap B3b: pesan galat autentikasi berbahasa Indonesia (lang/id/auth.php,
 * lang/id/passwords.php, lang/id.json). Kode login tidak diubah; yang dicek
 * adalah teks yang sampai ke pengguna.
 */

test('locale aplikasi id', function () {
    expect(app()->getLocale())->toBe('id')
        ->and(trans('auth.failed'))->not->toBe('auth.failed');
});

test('login salah menghasilkan pesan berbahasa Indonesia', function () {
    $user = User::factory()->create();

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'bukan-sandinya',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors([
            'email' => 'Email atau kata sandi tidak cocok dengan data kami.',
        ]);

    $this->assertGuest();
});

/*
 * Batas percobaan: config fortify.limiters.login = 'login', jadi rute login
 * dijaga middleware throttle:login (5 per menit, FortifyServiceProvider).
 * Saat tercapai, server mengirim halaman 429 yang judulnya kini berbahasa
 * Indonesia (lang/id.json "Too Many Requests").
 */
test('batas percobaan login (throttle:login): halaman 429 berbahasa Indonesia', function () {
    $user = User::factory()->create();
    RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'bukan-sandinya',
    ])
        ->assertTooManyRequests()
        ->assertSee('Terlalu banyak percobaan')
        ->assertDontSee('Too Many Requests');

    $this->assertGuest();
});

/*
 * Pesan auth.throttle dipakai Fortify bila batas dihitung di pipeline login
 * (EnsureLoginIsNotThrottled, saat limiters.login kosong). Dicek lewat kode
 * Fortify yang asli, tanpa mengubah konfigurasi aplikasi di luar tes ini.
 */
test('batas percobaan dari pipeline Fortify: pesan auth.throttle berbahasa Indonesia', function () {
    config(['fortify.limiters.login' => null]);
    $user = User::factory()->create();

    for ($i = 0; $i < 5; $i++) {
        RateLimiter::hit(strtolower($user->email).'|127.0.0.1');
    }

    $response = $this->postJson(route('login.store'), [
        'email' => $user->email,
        'password' => 'bukan-sandinya',
    ]);

    $response->assertTooManyRequests();
    expect($response->json('errors.email.0'))->toBeString()
        ->toMatch('/^Terlalu banyak percobaan masuk\. Coba lagi dalam \d+ detik\.$/');

    $this->assertGuest();
});

test('lupa kata sandi dengan email tak dikenal: pesan berbahasa Indonesia', function () {
    $this->from(route('password.request'))
        ->post(route('password.email'), ['email' => 'tidak-ada@contoh.id'])
        ->assertSessionHasErrors([
            'email' => 'Tidak ada pengguna dengan alamat email itu.',
        ]);
});

test('pesan auth lain dari Fortify dan passkey ikut diterjemahkan', function () {
    expect(__('The provided two factor authentication code was invalid.'))
        ->toBe('Kode autentikasi dua faktor tidak sah.')
        ->and(__('The provided password was incorrect.'))
        ->toBe('Kata sandi yang dimasukkan salah.')
        ->and(__('Unable to sign in with this account.'))
        ->toBe('Tidak bisa masuk dengan akun ini.')
        ->and(trans('auth.password'))->toBe('Kata sandi yang dimasukkan salah.')
        ->and(trans('passwords.reset'))->toBe('Kata sandi sudah diatur ulang.');
});

test('kunci auth dan passwords id sama lengkapnya dengan bawaan Laravel', function () {
    $base = base_path('vendor/laravel/framework/src/Illuminate/Translation/lang/en');

    foreach (['auth', 'passwords'] as $file) {
        expect(array_keys(require lang_path("id/{$file}.php")))
            ->toEqualCanonicalizing(array_keys(require "{$base}/{$file}.php"));
    }
});
