<?php

use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

/*
 * Gambar barang lewat REST API (Tahap 11B; sebelumnya tes web ProductImageTest).
 * Unggah memakai multipart, isian `image`.
 */

/** PNG sah 1 × 1 (tanpa butuh ekstensi GD untuk membuat gambar palsu). */
function pngKecil(string $nama = 'gambar.png'): UploadedFile
{
    return UploadedFile::fake()->createWithContent(
        $nama,
        base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='),
    );
}

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    Storage::fake('public');
    $this->admin = User::factory()->create()->assignRole('admin');
    Sanctum::actingAs($this->admin);
});

test('admin mengunggah gambar barang, berkas tersimpan dan tampil di form serta katalog kasir', function () {
    $teh = produkSiapJual(10, 5000, 'Teh Botol');

    $response = $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => pngKecil('teh.png')], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('message', 'Gambar barang disimpan.');

    $path = $teh->fresh()->image_path;
    expect($path)->toStartWith('produk/'.$teh->id.'-')->toEndWith('.png')
        ->and($response->json('data.image_url'))->toBe('/storage/'.$path);
    Storage::disk('public')->assertExists($path);
    expect(ActivityLog::where('action', 'product.image_set')->count())->toBe(1);

    $this->getJson("/api/v1/inventaris/produk/{$teh->id}")->assertJsonPath('data.image_url', '/storage/'.$path);

    // Katalog layar kasir (REST API sejak Tahap 11C) ikut memakai gambar barunya.
    [$kasir] = kasirDenganShift();
    Sanctum::actingAs($kasir);
    $this->getJson('/api/v1/kasir')->assertJsonPath('data.catalog.0.image_url', '/storage/'.$path);
});

test('gambar bisa dipilih langsung saat menambah produk (6D)', function () {
    $data = [
        'sku' => 'BR-001',
        'name' => 'Roti tawar',
        'category_id' => '',
        'min_stock' => 5,
        'is_active' => '1',
        'units' => [['name' => 'bungkus', 'conversion' => 1, 'sell_price' => 15000, 'barcode' => '8990001', 'is_base' => '1']],
    ];

    // Multipart seperti yang dikirim form (nilai boolean '1'/'0', kosong = '').
    $this->post('/api/v1/inventaris/produk', [...$data, 'image' => pngKecil('roti.png')], ['Accept' => 'application/json'])
        ->assertCreated();

    $roti = Product::where('sku', 'BR-001')->firstOrFail();
    expect($roti->image_path)->toStartWith('produk/'.$roti->id.'-')
        ->and($roti->category_id)->toBeNull();
    Storage::disk('public')->assertExists($roti->image_path);

    // Tanpa gambar tetap bisa, dan gambar yang tidak sah menggagalkan simpan tanpa membuat produk.
    $this->postJson('/api/v1/inventaris/produk', [...$data, 'sku' => 'BR-002', 'units' => [[...$data['units'][0], 'barcode' => '8990002']]])
        ->assertCreated();
    expect(Product::where('sku', 'BR-002')->value('image_path'))->toBeNull();

    $this->post('/api/v1/inventaris/produk', [...$data, 'sku' => 'BR-003', 'units' => [[...$data['units'][0], 'barcode' => '8990003']], 'image' => UploadedFile::fake()->create('nota.pdf', 10, 'application/pdf')], ['Accept' => 'application/json'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('image');
    expect(Product::where('sku', 'BR-003')->exists())->toBeFalse();
});

test('mengganti gambar menghapus berkas lama, melepas gambar menghapus berkasnya', function () {
    $teh = produkSiapJual(10, 5000, 'Teh Botol');
    $headers = ['Accept' => 'application/json'];

    $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => pngKecil('a.png')], $headers)->assertOk();
    $lama = $teh->fresh()->image_path;

    $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => pngKecil('b.png')], $headers)->assertOk();
    $baru = $teh->fresh()->image_path;

    expect($baru)->not->toBe($lama);
    Storage::disk('public')->assertMissing($lama);
    Storage::disk('public')->assertExists($baru);

    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}/gambar")
        ->assertOk()
        ->assertJsonPath('message', 'Gambar barang dilepas.')
        ->assertJsonPath('data.image_url', null);

    expect($teh->fresh()->image_path)->toBeNull();
    Storage::disk('public')->assertMissing($baru);
});

test('berkas yang bukan gambar atau terlalu besar ditolak 422', function () {
    $teh = produkSiapJual(10, 5000, 'Teh Botol');
    $headers = ['Accept' => 'application/json'];

    $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => UploadedFile::fake()->create('nota.pdf', 10, 'application/pdf')], $headers)
        ->assertUnprocessable()->assertJsonValidationErrors('image');
    $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => pngKecil('besar.png')->size(3000)], $headers)
        ->assertUnprocessable()->assertJsonPath('errors.image.0', 'Gambar paling besar 2 MB.');
    $this->postJson("/api/v1/inventaris/produk/{$teh->id}/gambar", [])
        ->assertUnprocessable()->assertJsonValidationErrors('image');

    expect($teh->fresh()->image_path)->toBeNull();
});

test('kasir dan bendahara tidak boleh mengubah gambar barang', function (string $role) {
    $teh = produkSiapJual(10, 5000, 'Teh Botol');
    Sanctum::actingAs(User::factory()->create()->assignRole($role));

    $this->post("/api/v1/inventaris/produk/{$teh->id}/gambar", ['image' => pngKecil('a.png')], ['Accept' => 'application/json'])
        ->assertForbidden();
    $this->deleteJson("/api/v1/inventaris/produk/{$teh->id}/gambar")->assertForbidden();

    expect($teh->fresh()->image_path)->toBeNull();
})->with(['kasir', 'bendahara']);
