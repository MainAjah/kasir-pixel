<?php

use App\Actions\Inventory\ReceiveStock;
use App\Enums\Role;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Halaman inventaris web sejak Tahap 11B hanya kerangka: komponen yang benar,
 * id dari alamat, dan penjaga peran yang sama. Isi data, simpan, dan galat
 * dites di tests/Feature/Api/Inventory.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole(Role::Admin->value);
});

test('hanya admin yang boleh membuka halaman inventaris', function (string $url) {
    foreach ([Role::Kasir, Role::Bendahara] as $role) {
        $user = User::factory()->create()->assignRole($role->value);
        $this->actingAs($user)->get($url)->assertForbidden();
    }

    auth()->logout();
    $this->get($url)->assertRedirect(route('login'));
    $this->actingAs($this->admin)->get($url)->assertOk();
})->with([
    '/produk/baru', '/penerimaan-barang', '/penerimaan-barang/baru', '/koreksi-stok', '/kategori',
    '/stok-keluar', '/supplier', '/supplier/baru',
]);

test('halaman kerangka merender komponen yang benar tanpa data', function (string $url, string $component) {
    $this->actingAs($this->admin)->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component($component)
        ->missing('products')
        ->missing('stats')
        ->missing('movements'));
})->with([
    ['/produk', 'inventaris/produk/index'],
    ['/penerimaan-barang', 'inventaris/penerimaan/index'],
    ['/penerimaan-barang/baru', 'inventaris/penerimaan/create'],
    ['/stok-keluar', 'inventaris/stok-keluar'],
    ['/koreksi-stok', 'inventaris/koreksi-stok/create'],
    ['/kategori', 'inventaris/kategori/index'],
    ['/supplier', 'inventaris/supplier/index'],
]);

test('halaman dengan id hanya membawa id dari alamat, id salah 404', function () {
    $teh = produkSiapJual(0, 1000, 'Teh');
    $supplier = Supplier::factory()->create();
    $entry = app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $teh->id, 'product_unit_id' => $teh->baseUnit->id, 'qty' => 1],
    ]);

    $this->actingAs($this->admin);

    $this->get('/produk/baru')->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/produk/form')->where('productId', null));
    $this->get("/produk/{$teh->id}/ubah")->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/produk/form')->where('productId', $teh->id)->missing('product'));
    $this->get("/produk/{$teh->id}/kartu-stok")->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/produk/kartu-stok')->where('productId', $teh->id));
    $this->get("/penerimaan-barang/{$entry->id}")->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/penerimaan/show')->where('entryId', $entry->id)->missing('entry'));
    $this->get('/supplier/baru')->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/supplier/form')->where('supplierId', null));
    $this->get("/supplier/{$supplier->id}/ubah")->assertInertia(fn (Assert $p) => $p
        ->component('inventaris/supplier/form')->where('supplierId', $supplier->id));

    $this->get('/produk/999999/ubah')->assertNotFound();
    $this->get('/penerimaan-barang/999999')->assertNotFound();
    $this->get('/supplier/999999/ubah')->assertNotFound();
});

test('rute tulis web inventaris sudah dihapus (simpan lewat REST API)', function (string $method, string $url) {
    $this->actingAs($this->admin)->call($method, $url)->assertStatus(405);
})->with([
    ['POST', '/produk'],
    ['POST', '/penerimaan-barang'],
    ['POST', '/koreksi-stok'],
    ['POST', '/kategori'],
    ['POST', '/supplier'],
]);
