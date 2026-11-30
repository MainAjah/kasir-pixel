<?php

/*
| Tahap HD-2D B2: lab adegan HD2DScene, hanya admin. Hanya tampilan, tidak
| membaca atau menulis data; halaman kasir belum memakainya.
*/

use App\Enums\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('admin membuka lab adegan HD-2D', function () {
    $admin = User::factory()->create()->assignRole(Role::Admin->value);

    $this->actingAs($admin)
        ->get(route('hd2d.scene-lab'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('hd2d-scene-lab'));
});

test('kasir dan bendahara ditolak di lab adegan HD-2D', function (Role $role) {
    $user = User::factory()->create()->assignRole($role->value);

    $this->actingAs($user)->get(route('hd2d.scene-lab'))->assertForbidden();
})->with([Role::Kasir, Role::Bendahara]);

test('tamu diarahkan ke halaman login dari lab adegan HD-2D', function () {
    $this->get(route('hd2d.scene-lab'))->assertRedirect(route('login'));
});
