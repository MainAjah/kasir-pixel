<?php

use App\Http\Middleware\EnsureUserIsActive;
use App\Models\ActivityLog;
use App\Models\CashShift;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role as SpatieRole;

/*
 * Tahap 11E: kelola pengguna lewat REST API (admin). Isinya sama dengan tes HTTP
 * web lama (UserManagementTest); aturan tetap di SaveUser, ChangeUserRole, SetUserActive.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create(['name' => 'Admin Satu'])->assignRole('admin');
});

function penggunaApi(string $role, array $attrs = []): User
{
    return User::factory()->create($attrs)->assignRole($role);
}

/** @return array<string, string> */
function dataPengguna(array $over = []): array
{
    return array_merge([
        'name' => 'Kasir Baru',
        'email' => 'baru@kasir.test',
        'role' => 'kasir',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
    ], $over);
}

dataset('endpoint pengguna', [
    'daftar' => ['GET', '/api/v1/pengguna'],
    'tambah' => ['POST', '/api/v1/pengguna'],
    'detail' => ['GET', '/api/v1/pengguna/{id}'],
    'ubah' => ['PUT', '/api/v1/pengguna/{id}'],
    'nonaktifkan' => ['POST', '/api/v1/pengguna/{id}/nonaktifkan'],
    'aktifkan' => ['POST', '/api/v1/pengguna/{id}/aktifkan'],
    'hak akses' => ['GET', '/api/v1/hak-akses'],
    'ganti peran' => ['PUT', '/api/v1/hak-akses/pengguna/{id}'],
]);

// --- Penjaga ----------------------------------------------------------------------------

test('tamu 401, kasir 403 di semua endpoint pengguna dan hak akses', function (string $method, string $uri) {
    $target = penggunaApi('kasir');
    $url = str_replace('{id}', (string) $target->id, $uri);

    $this->json($method, $url)->assertUnauthorized();

    $this->actingAs(penggunaApi('kasir'))->json($method, $url)->assertForbidden();

    expect($target->fresh()->is_active)->toBeTrue()
        ->and($target->fresh()->getRoleNames()->all())->toBe(['kasir']);
})->with('endpoint pengguna');

test('kasir tidak mengubah apa pun walau isian sah', function (string $role) {
    $target = penggunaApi('kasir');
    $this->actingAs(penggunaApi($role));

    $this->postJson('/api/v1/pengguna', dataPengguna())->assertForbidden();
    $this->putJson("/api/v1/pengguna/{$target->id}", dataPengguna(['email' => $target->email, 'role' => 'admin']))->assertForbidden();
    $this->postJson("/api/v1/pengguna/{$target->id}/nonaktifkan")->assertForbidden();
    $this->putJson("/api/v1/hak-akses/pengguna/{$target->id}", ['role' => 'admin'])->assertForbidden();

    expect(User::where('email', 'baru@kasir.test')->exists())->toBeFalse()
        ->and($target->fresh()->is_active)->toBeTrue()
        ->and($target->fresh()->hasRole('kasir'))->toBeTrue();
})->with(['kasir']);

// --- Daftar, tambah, ubah ------------------------------------------------------------------

test('admin melihat daftar pengguna dengan peran dan pilihan peran', function () {
    penggunaApi('kasir', ['name' => 'Kasir Dua']);

    $this->actingAs($this->admin)->getJson('/api/v1/pengguna')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.name', 'Admin Satu')
        ->assertJsonPath('data.0.is_self', true)
        ->assertJsonPath('data.1.role', 'kasir')
        ->assertJsonPath('data.1.role_label', 'Kasir')
        ->assertJsonCount(2, 'roles')
        ->assertJsonPath('roles', [['value' => 'admin', 'label' => 'Admin'], ['value' => 'kasir', 'label' => 'Kasir']]);

    $this->getJson("/api/v1/pengguna/{$this->admin->id}")->assertOk()->assertJsonPath('data.role', 'admin');
    $this->getJson('/api/v1/pengguna/999999')->assertNotFound();
});

test('admin menambah pengguna dengan peran yang ada', function () {
    $this->actingAs($this->admin)->postJson('/api/v1/pengguna', dataPengguna())
        ->assertCreated()
        ->assertJsonPath('message', 'Pengguna Kasir Baru ditambahkan.')
        ->assertJsonPath('data.role', 'kasir')
        ->assertJsonPath('data.is_active', true)
        ->assertJsonMissingPath('data.password');

    $user = User::where('email', 'baru@kasir.test')->firstOrFail();

    expect($user->hasRole('kasir'))->toBeTrue()
        ->and(Hash::check('rahasia123', $user->password))->toBeTrue()
        ->and(ActivityLog::where('action', 'user.created')->exists())->toBeTrue();
});

test('peran yang tidak ada (termasuk bendahara lama) ditolak dan tidak pernah dibuat', function (string $peran) {
    $this->actingAs($this->admin)->postJson('/api/v1/pengguna', dataPengguna(['role' => $peran]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('role');

    expect(SpatieRole::count())->toBe(2)
        ->and(User::where('email', 'baru@kasir.test')->exists())->toBeFalse();
})->with(['pengawas', 'bendahara']);

test('email harus unik dan kata sandi wajib saat menambah, dengan pesan berbahasa Indonesia', function () {
    penggunaApi('kasir', ['email' => 'sama@kasir.test']);

    $this->actingAs($this->admin)
        ->postJson('/api/v1/pengguna', ['name' => '', 'email' => 'sama@kasir.test', 'role' => 'kasir'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.name.0', 'Nama wajib diisi.')
        ->assertJsonPath('errors.email.0', 'Email sudah dipakai.')
        ->assertJsonPath('errors.password.0', 'Kata sandi wajib diisi.');

    $this->postJson('/api/v1/pengguna', dataPengguna(['password_confirmation' => 'lain']))
        ->assertJsonPath('errors.password.0', 'Konfirmasi kata sandi tidak cocok.');
});

test('admin mengubah nama, email, peran, dan kata sandi pengguna lain', function () {
    $kasir = penggunaApi('kasir', ['password' => 'lamasekali']);

    $this->actingAs($this->admin)->putJson("/api/v1/pengguna/{$kasir->id}", [
        'name' => 'Nama Baru',
        'email' => 'nama.baru@kasir.test',
        'role' => 'admin',
        'password' => 'barusekali',
        'password_confirmation' => 'barusekali',
    ])->assertOk()->assertJsonPath('data.role', 'admin');

    $kasir->refresh();

    expect($kasir->name)->toBe('Nama Baru')
        ->and($kasir->getRoleNames()->all())->toBe(['admin'])
        ->and(Hash::check('barusekali', $kasir->password))->toBeTrue()
        ->and(ActivityLog::where('action', 'user.role_changed')->exists())->toBeTrue();
});

test('kata sandi kosong saat mengubah berarti tidak diganti', function () {
    $kasir = penggunaApi('kasir', ['password' => 'tetapsama']);

    $this->actingAs($this->admin)->putJson("/api/v1/pengguna/{$kasir->id}", [
        'name' => $kasir->name, 'email' => $kasir->email, 'role' => 'kasir', 'password' => '',
    ])->assertOk();

    expect(Hash::check('tetapsama', $kasir->fresh()->password))->toBeTrue();
});

// --- Aturan peran dan aktif ---------------------------------------------------------------

test('admin tidak bisa mengubah perannya sendiri', function () {
    penggunaApi('admin');

    $this->actingAs($this->admin)->putJson("/api/v1/pengguna/{$this->admin->id}", [
        'name' => $this->admin->name, 'email' => $this->admin->email, 'role' => 'kasir',
    ])->assertUnprocessable()->assertJsonPath('errors.role.0', 'Anda tidak bisa mengubah peran sendiri.');

    expect($this->admin->fresh()->hasRole('admin'))->toBeTrue();
});

test('admin lain boleh diturunkan perannya selama masih ada admin aktif lain', function () {
    $kedua = penggunaApi('admin');

    $this->actingAs($this->admin)->putJson("/api/v1/pengguna/{$kedua->id}", [
        'name' => $kedua->name, 'email' => $kedua->email, 'role' => 'kasir',
    ])->assertOk();

    expect($kedua->fresh()->hasRole('kasir'))->toBeTrue()
        ->and(User::role('admin')->where('is_active', true)->count())->toBe(1);
});

test('admin terakhir tidak bisa diturunkan lewat API oleh admin nonaktif', function () {
    // Pelakunya akun admin yang sudah nonaktif (diuji tanpa middleware sesi aktif),
    // satu-satunya keadaan di mana sisa admin aktif tinggal sasaran itu sendiri.
    $nonaktif = penggunaApi('admin', ['is_active' => false]);
    $this->withoutMiddleware(EnsureUserIsActive::class);

    $this->actingAs($nonaktif)->putJson("/api/v1/hak-akses/pengguna/{$this->admin->id}", ['role' => 'kasir'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.role.0', 'Harus tetap ada minimal satu admin aktif.');
    $this->postJson("/api/v1/pengguna/{$this->admin->id}/nonaktifkan")
        ->assertUnprocessable()
        ->assertJsonPath('errors.is_active.0', 'Harus tetap ada minimal satu admin aktif.');

    expect($this->admin->fresh()->hasRole('admin'))->toBeTrue()
        ->and($this->admin->fresh()->is_active)->toBeTrue();
});

test('admin menonaktifkan dan mengaktifkan lagi pengguna lain', function () {
    $kasir = penggunaApi('kasir');

    $this->actingAs($this->admin)->postJson("/api/v1/pengguna/{$kasir->id}/nonaktifkan")
        ->assertOk()->assertJsonPath('data.is_active', false);
    expect($kasir->fresh()->is_active)->toBeFalse()
        ->and(User::withTrashed()->find($kasir->id)->trashed())->toBeFalse();

    $this->postJson("/api/v1/pengguna/{$kasir->id}/aktifkan")
        ->assertOk()->assertJsonPath('message', "{$kasir->name} diaktifkan.");
    expect($kasir->fresh()->is_active)->toBeTrue()
        ->and(ActivityLog::where('action', 'user.deactivated')->exists())->toBeTrue()
        ->and(ActivityLog::where('action', 'user.activated')->exists())->toBeTrue();
});

test('admin tidak bisa menonaktifkan dirinya sendiri', function () {
    penggunaApi('admin');

    $this->actingAs($this->admin)->postJson("/api/v1/pengguna/{$this->admin->id}/nonaktifkan")
        ->assertUnprocessable()
        ->assertJsonPath('errors.is_active.0', 'Anda tidak bisa menonaktifkan akun sendiri.');

    expect($this->admin->fresh()->is_active)->toBeTrue();
});

test('admin lain boleh dinonaktifkan bila masih ada admin aktif', function () {
    $kedua = penggunaApi('admin');

    $this->actingAs($this->admin)->postJson("/api/v1/pengguna/{$kedua->id}/nonaktifkan")->assertOk();

    expect($kedua->fresh()->is_active)->toBeFalse();
});

test('kasir dengan shift kas terbuka boleh dinonaktifkan; shift-nya tetap terbuka', function () {
    [$kasir, $shift] = kasirDenganShift();

    $this->actingAs($this->admin)->postJson("/api/v1/pengguna/{$kasir->id}/nonaktifkan")->assertOk();

    expect($kasir->fresh()->is_active)->toBeFalse()
        ->and(CashShift::find($shift->id)->closed_at)->toBeNull();
});
