<?php

use App\Enums\Role;
use App\Models\User;
use App\Support\AccessMap;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

test('halaman Hak akses hanya untuk admin', function (string $role) {
    $this->actingAs(User::factory()->create()->assignRole($role))->get(route('access.index'))->assertForbidden();
})->with(['kasir', 'bendahara']);

test('admin membuka kerangka halaman Hak akses tanpa data (data lewat REST API sejak 11E)', function () {
    $this->actingAs($this->admin)
        ->get(route('access.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('hak-akses/index')
            ->missing('roles')
            ->missing('users'));
});

test('peta akses jujur: sama dengan penjaga rute untuk setiap peran', function () {
    $users = collect(Role::cases())->mapWithKeys(fn (Role $r) => [
        $r->value => User::factory()->create()->assignRole($r->value),
    ]);

    foreach (AccessMap::rows() as $row) {
        if ($row['route'] === null) {
            continue;
        }

        $url = route($row['route'], $row['params']);

        foreach (Role::cases() as $role) {
            $status = $this->actingAs($users[$role->value])->get($url)->status();
            $allowed = in_array($role, $row['roles'], true);

            expect($status === 403)->toBe(! $allowed, "{$row['label']} untuk {$role->value}: status {$status}");
        }
    }
});

// Ganti peran, aturan peran sendiri, dan peran tak dikenal dites lewat REST API
// sejak Tahap 11E (tests/Feature/Api/Admin/AccessApiTest).
