<?php

use App\Actions\Savings\CreateMember;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Halaman anggota web sejak Tahap 11D hanya kerangka: komponen yang benar, id dari
 * alamat, dan penjaga peran yang sama. Data, setor, tarik, pembalikan, dan keluar
 * anggota dites lewat REST API di tests/Feature/Api/Members.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    $this->bendahara = User::factory()->create()->assignRole('bendahara');
    $this->kasir = User::factory()->create()->assignRole('kasir');
    $this->member = app(CreateMember::class)->handle(['name' => 'Siti Aminah'], $this->admin->id);
});

test('tamu diarahkan ke login dari halaman anggota', function (string $url) {
    $this->get($url)->assertRedirect(route('login'));
})->with(['/anggota', '/anggota/baru', '/anggota/1', '/anggota/1/ubah']);

test('kasir tidak boleh membuka halaman anggota', function () {
    $id = $this->member->id;

    foreach (['/anggota', '/anggota/baru', "/anggota/{$id}", "/anggota/{$id}/ubah"] as $url) {
        $this->actingAs($this->kasir)->get($url)->assertForbidden();
    }
});

test('admin dan bendahara membuka kerangka halaman anggota tanpa data', function (string $role) {
    $user = $role === 'admin' ? $this->admin : $this->bendahara;
    $id = $this->member->id;
    $this->actingAs($user);

    $this->get('/anggota')->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('anggota/index')->missing('members'));
    $this->get('/anggota/baru')->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('anggota/form')->where('memberId', null));
    $this->get("/anggota/{$id}")->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('anggota/buku')->where('memberId', $id)->missing('entries')->missing('balances'));
    $this->get("/anggota/{$id}/ubah")->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('anggota/form')->where('memberId', $id)->missing('member'));
    $this->get('/anggota/999999')->assertNotFound();
})->with(['admin', 'bendahara']);

test('rute tulis web anggota sudah dihapus (pindah ke REST API)', function (string $method, string $url) {
    $url = str_replace('{id}', (string) $this->member->id, $url);

    expect($this->actingAs($this->bendahara)->call($method, $url)->status())->toBeIn([404, 405]);
})->with([
    ['POST', '/anggota'],
    ['PUT', '/anggota/{id}'],
    ['POST', '/anggota/{id}/simpanan'],
    ['POST', '/anggota/simpanan/1/balik'],
    ['POST', '/anggota/{id}/keluar'],
]);
