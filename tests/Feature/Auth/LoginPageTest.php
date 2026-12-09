<?php

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Tahap B3: halaman login hanya diganti tampilannya (HD-2D). Alur Fortify
 * tetap: komponen dan props sama, nama isian sama, galat dan pengalihan dari
 * server. Batas percobaan dicek AuthenticationTest (tidak diubah).
 */

test('halaman login tetap komponen auth/login dengan props yang sama', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('canResetPassword', true)
            ->where('status', null));
});

test('pesan status dari sesi tetap diteruskan ke halaman login', function () {
    $this->withSession(['status' => 'Tautan atur ulang sudah dikirim.'])
        ->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('status', 'Tautan atur ulang sudah dikirim.'));
});

test('kredensial salah: kembali ke login dengan galat email dari server', function () {
    $user = User::factory()->create();

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'bukan-sandinya',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors(['email' => trans('auth.failed')]);

    $this->assertGuest();
});

test('isian kosong tetap ditolak validasi server', function () {
    $this->from(route('login'))
        ->post(route('login.store'), ['email' => '', 'password' => ''])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors(['email', 'password']);

    $this->assertGuest();
});

test('isian remember dari centang "Ingat saya" tetap menyimpan kuki ingat', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
        'remember' => 'on',
    ])
        ->assertRedirect(route('dashboard', absolute: false))
        ->assertCookie(Auth::guard('web')->getRecallerName());

    $this->assertAuthenticatedAs($user);
});
