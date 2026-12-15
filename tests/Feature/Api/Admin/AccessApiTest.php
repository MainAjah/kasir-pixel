<?php

use App\Models\User;
use App\Support\AccessMap;
use Database\Seeders\RoleSeeder;
use Spatie\Permission\Models\Role as SpatieRole;

/* Tahap 11E: hak akses lewat REST API (admin). Isinya sama dengan tes web lama (AccessTest). */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

test('admin melihat dua peran yang ada, peta akses, dan daftar pengguna', function () {
    User::factory()->create()->assignRole('kasir');

    $response = $this->actingAs($this->admin)->getJson('/api/v1/hak-akses')
        ->assertOk()
        ->assertJsonCount(2, 'data.roles')
        ->assertJsonPath('data.roles.0.value', 'admin')
        ->assertJsonPath('data.roles.0.active_users', 1)
        ->assertJsonCount(count(AccessMap::rows()), 'data.rows')
        ->assertJsonCount(2, 'data.users');

    $self = collect($response->json('data.users'))->firstWhere('is_self', true);

    expect($self['id'])->toBe($this->admin->id)
        ->and($self['role'])->toBe('admin')
        ->and(SpatieRole::count())->toBe(2);
});

test('admin mengganti peran pengguna dan perubahannya tercatat', function () {
    $kasir = User::factory()->create(['name' => 'Rina'])->assignRole('kasir');

    $this->actingAs($this->admin)->putJson("/api/v1/hak-akses/pengguna/{$kasir->id}", ['role' => 'admin'])
        ->assertOk()
        ->assertJsonPath('message', 'Peran Rina menjadi Admin.')
        ->assertJsonPath('data.role', 'admin');

    expect($kasir->fresh()->getRoleNames()->all())->toBe(['admin']);
});

test('tidak bisa mengganti peran sendiri', function () {
    User::factory()->create()->assignRole('admin');

    $this->actingAs($this->admin)->putJson("/api/v1/hak-akses/pengguna/{$this->admin->id}", ['role' => 'kasir'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.role.0', 'Anda tidak bisa mengubah peran sendiri.');

    expect($this->admin->fresh()->hasRole('admin'))->toBeTrue();
});

test('peran yang tidak ada (termasuk bendahara lama) ditolak dan tidak pernah dibuat', function (string $peran) {
    $kasir = User::factory()->create()->assignRole('kasir');

    $this->actingAs($this->admin)->putJson("/api/v1/hak-akses/pengguna/{$kasir->id}", ['role' => $peran])
        ->assertUnprocessable()
        ->assertJsonPath('errors.role.0', 'Peran yang dipilih tidak sah.');

    expect(SpatieRole::count())->toBe(2)
        ->and($kasir->fresh()->hasRole('kasir'))->toBeTrue();
})->with(['superadmin', 'bendahara']);
