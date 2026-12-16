<?php

use App\Actions\Inventory\ReceiveStock;
use App\Models\ActivityLog;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Laravel\Sanctum\Sanctum;

/* Supplier lewat REST API (Tahap 11B, admin): data master, dinonaktifkan atau (sejak 16 Des 2026) dihapus lunak. */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    Sanctum::actingAs($this->admin);
});

/** @return array<string, string> */
function dataSupplierApi(array $over = []): array
{
    return array_merge([
        'name' => 'CV Sumber Rejeki',
        'contact' => '0812 3456 7890',
        'address' => 'Jl. Pasar 1',
        'note' => 'Kirim tiap Senin',
    ], $over);
}

test('admin menambah, mengubah, menonaktifkan, dan mengaktifkan supplier', function () {
    $this->postJson('/api/v1/supplier', dataSupplierApi())
        ->assertCreated()
        ->assertJsonPath('message', 'Supplier CV Sumber Rejeki ditambahkan.')
        ->assertJsonPath('data.is_active', true);
    $supplier = Supplier::firstOrFail();

    expect($supplier->contact)->toBe('0812 3456 7890')
        ->and($supplier->created_by)->toBe($this->admin->id);

    $this->getJson("/api/v1/supplier/{$supplier->id}")
        ->assertOk()
        ->assertJsonPath('data.address', 'Jl. Pasar 1');

    $this->putJson("/api/v1/supplier/{$supplier->id}", dataSupplierApi(['name' => 'CV Sumber Baru']))
        ->assertOk()
        ->assertJsonPath('message', 'Supplier CV Sumber Baru diperbarui.');
    expect($supplier->fresh()->name)->toBe('CV Sumber Baru');

    $this->postJson("/api/v1/supplier/{$supplier->id}/nonaktifkan")
        ->assertOk()
        ->assertJsonPath('data.is_active', false);
    expect($supplier->fresh()->is_active)->toBeFalse()
        ->and(Supplier::withTrashed()->find($supplier->id)->trashed())->toBeFalse();

    $this->postJson("/api/v1/supplier/{$supplier->id}/aktifkan")
        ->assertOk()
        ->assertJsonPath('message', 'Supplier CV Sumber Baru diaktifkan.');
    expect($supplier->fresh()->is_active)->toBeTrue();

    expect(ActivityLog::where('action', 'like', 'supplier.%')->count())->toBe(4);
});

test('nama supplier wajib', function () {
    $this->postJson('/api/v1/supplier', dataSupplierApi(['name' => '']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    expect(Supplier::count())->toBe(0);
});

test('daftar supplier berhalaman: aktif dulu, dengan jumlah penerimaannya', function () {
    $supplier = Supplier::factory()->create(['name' => 'B Aktif']);
    Supplier::factory()->inactive()->create(['name' => 'A Nonaktif']);
    $mie = produkSiapJual(0);
    app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 5],
    ], supplierId: $supplier->id);

    $this->getJson('/api/v1/supplier')
        ->assertOk()
        ->assertJsonPath('total', 2)
        ->assertJsonPath('data.0.name', 'B Aktif')
        ->assertJsonPath('data.0.entries', 1)
        ->assertJsonPath('data.1.is_active', false);
});

test('admin menghapus supplier (hapus lunak): hilang dari daftar dan pilihan, penerimaan lama tetap menampilkannya', function () {
    $supplier = Supplier::factory()->create(['name' => 'CV Lama', 'contact' => '0811']);
    $mie = produkSiapJual(0);
    $entry = app(ReceiveStock::class)->handle($this->admin->id, [
        ['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 5],
    ], supplierId: $supplier->id);

    $this->deleteJson("/api/v1/supplier/{$supplier->id}")
        ->assertOk()
        ->assertJsonPath('message', 'Supplier CV Lama dihapus.');

    $log = ActivityLog::where('action', 'supplier.deleted')->sole();

    expect(Supplier::withTrashed()->findOrFail($supplier->id)->trashed())->toBeTrue()
        ->and($log->user_id)->toBe($this->admin->id)
        ->and($log->properties)->toMatchArray(['name' => 'CV Lama', 'entries' => 1]);

    $this->getJson('/api/v1/supplier')->assertOk()->assertJsonPath('total', 0);
    $this->getJson("/api/v1/supplier/{$supplier->id}")->assertNotFound();
    $this->getJson('/api/v1/inventaris/opsi')->assertOk()->assertJsonCount(0, 'data.suppliers');
    $this->getJson("/api/v1/penerimaan/{$entry->id}")
        ->assertOk()
        ->assertJsonPath('data.supplier.name', 'CV Lama')
        ->assertJsonPath('data.supplier.contact', '0811');

    // Supplier terhapus tidak bisa dipilih lagi saat mencatat barang masuk.
    $this->postJson('/api/v1/penerimaan', [
        'supplier_id' => $supplier->id,
        'lines' => [['product_id' => $mie->id, 'product_unit_id' => $mie->baseUnit->id, 'qty' => 1]],
    ])->assertUnprocessable()->assertJsonValidationErrors('supplier_id');
});
