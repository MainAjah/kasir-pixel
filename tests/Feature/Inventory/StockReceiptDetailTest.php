<?php

use App\Actions\Inventory\ReceiveStock;
use App\Models\StockEntry;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Tahap 5E-2: halaman detail penerimaan barang (hanya membaca). Sejak Tahap 11B
 * halaman ini kerangka; isinya dari `GET /api/v1/penerimaan/{id}` (StockApiTest).
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

function penerimaanTeh(User $admin): StockEntry
{
    $teh = produkSiapJual(0, 5000, 'Teh Botol');

    return app(ReceiveStock::class)->handle($admin->id, [
        ['product_id' => $teh->id, 'product_unit_id' => $teh->baseUnit->id, 'qty' => 1],
    ], 'Toko');
}

test('detail penerimaan membuka kerangka dengan id dokumen', function () {
    $entry = penerimaanTeh($this->admin);

    $this->actingAs($this->admin)->get(route('stock-receipts.show', $entry))
        ->assertOk()
        ->assertInertia(fn (Assert $p) => $p
            ->component('inventaris/penerimaan/show')
            ->where('entryId', $entry->id));
});

test('detail penerimaan khusus admin', function (string $role) {
    $entry = penerimaanTeh($this->admin);

    $this->actingAs(User::factory()->create()->assignRole($role))
        ->get(route('stock-receipts.show', $entry))
        ->assertForbidden();
})->with(['kasir', 'bendahara']);
