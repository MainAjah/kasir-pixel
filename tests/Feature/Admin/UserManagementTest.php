<?php

use App\Actions\Users\ChangeUserRole;
use App\Actions\Users\SetUserActive;
use App\Enums\Role;
use App\Exceptions\UserException;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Kelola pengguna (Tahap 6B). Sejak Tahap 11E halaman web hanya kerangka; tambah,
 * ubah, peran, dan aktif/nonaktif dites lewat REST API (tests/Feature/Api/Admin).
 * Di sini: penjaga halaman, aturan admin terakhir di tingkat Action, dan login
 * pengguna nonaktif.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create(['name' => 'Admin Satu'])->assignRole('admin');
});

function pengguna(string $role, array $attrs = []): User
{
    return User::factory()->create($attrs)->assignRole($role);
}

test('hanya admin yang bisa membuka halaman kelola pengguna', function (string $role) {
    $target = pengguna('kasir');

    $this->actingAs(pengguna($role));
    $this->get(route('users.index'))->assertForbidden();
    $this->get(route('users.create'))->assertForbidden();
    $this->get(route('users.edit', $target))->assertForbidden();
})->with(['kasir', 'bendahara']);

test('tamu diarahkan ke halaman masuk', function () {
    $this->get(route('users.index'))->assertRedirect(route('login'));
});

test('admin membuka kerangka halaman pengguna tanpa data', function () {
    $kasir = pengguna('kasir');
    $this->actingAs($this->admin);

    $this->get(route('users.index'))->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('pengguna/index')->missing('users'));
    $this->get(route('users.create'))->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('pengguna/form')->where('userId', null)->missing('roles'));
    $this->get(route('users.edit', $kasir))->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('pengguna/form')->where('userId', $kasir->id)->missing('user'));
    $this->get('/pengguna/999999/ubah')->assertNotFound();
});

test('rute tulis web pengguna dan hak akses sudah dihapus (pindah ke REST API)', function (string $method, string $url) {
    $kasir = pengguna('kasir');
    $url = str_replace('{id}', (string) $kasir->id, $url);

    expect($this->actingAs($this->admin)->call($method, $url)->status())->toBeIn([404, 405]);
})->with([
    ['POST', '/pengguna'],
    ['PUT', '/pengguna/{id}'],
    ['POST', '/pengguna/{id}/nonaktifkan'],
    ['POST', '/pengguna/{id}/aktifkan'],
    ['PUT', '/hak-akses/pengguna/{id}'],
]);

test('admin terakhir tidak bisa diturunkan perannya (tingkat Action)', function () {
    // Satu-satunya admin aktif diturunkan oleh admin nonaktif.
    $nonaktif = pengguna('admin', ['is_active' => false]);

    expect(fn () => app(ChangeUserRole::class)->handle($this->admin, Role::Kasir, $nonaktif))
        ->toThrow(UserException::class, 'Harus tetap ada minimal satu admin aktif.');

    expect($this->admin->fresh()->hasRole('admin'))->toBeTrue();
});

test('admin aktif terakhir tidak bisa dinonaktifkan (tingkat Action)', function () {
    $kedua = pengguna('admin');
    app(SetUserActive::class)->handle($kedua, false, $this->admin);

    expect(fn () => app(SetUserActive::class)->handle($this->admin, false, $kedua))
        ->toThrow(UserException::class, 'Harus tetap ada minimal satu admin aktif.');

    expect($this->admin->fresh()->is_active)->toBeTrue();
});

test('pengguna nonaktif tidak bisa masuk, dan sesinya yang berjalan dikeluarkan', function () {
    $kasir = pengguna('kasir', ['password' => 'rahasia123']);
    app(SetUserActive::class)->handle($kasir, false, $this->admin);

    $this->post(route('login.store'), ['email' => $kasir->email, 'password' => 'rahasia123']);
    $this->assertGuest();

    $this->actingAs($kasir->fresh())->get(route('dashboard'))->assertRedirect(route('login'));
});
