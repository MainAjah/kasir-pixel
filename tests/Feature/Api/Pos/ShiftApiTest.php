<?php

use App\Actions\Pos\CompleteSale;
use App\Actions\Pos\VoidSale;
use App\Models\ActivityLog;
use App\Models\CashShift;
use App\Models\User;
use Database\Seeders\RoleSeeder;

/*
 * Tahap 11C: buka shift, ringkasan tutup, tutup shift, dan hasil shift lewat REST
 * API. Aturan uang tetap di OpenShift/CloseShift (dites di ShiftTest); di sini
 * jalurnya lewat HTTP, sama dengan tes formulir web lama.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

test('kasir membuka, meringkas, menutup, lalu melihat hasil shift', function () {
    $kasir = User::factory()->create(['name' => 'Rina'])->assignRole('kasir');

    $this->actingAs($kasir)->postJson('/api/v1/kasir/shift', ['opening_cash' => 50000])
        ->assertCreated()
        ->assertJsonPath('message', 'Shift dibuka.')
        ->assertJsonPath('data.opening_cash', 50000)
        ->assertJsonPath('data.closed_at', null);

    $shift = CashShift::activeFor($kasir);
    expect($shift->opening_cash)->toBe(50000)
        ->and(ActivityLog::where('action', 'shift.opened')->count())->toBe(1);

    $mie = produkSiapJual(10, 3000);
    app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $mie->baseUnit->id, 'qty' => 2]], 10000);
    $batal = app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $mie->baseUnit->id, 'qty' => 1]], 3000);
    app(VoidSale::class)->handle($batal, $this->admin, 'salah');

    // Ringkasan: penjualan sah dan tunai (jumlah bayar, bukan uang diterima), tanpa yang dibatalkan.
    $this->getJson('/api/v1/kasir/shift/tutup')
        ->assertOk()
        ->assertJsonPath('data.id', $shift->id)
        ->assertJsonPath('data.opening_cash', 50000)
        ->assertJsonPath('data.sales_count', 1)
        ->assertJsonPath('data.cash_sales', 6000)
        ->assertJsonPath('data.voided_count', 1)
        ->assertJsonMissingPath('data.expected_cash');

    $this->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => 56000])
        ->assertOk()
        ->assertJsonPath('message', 'Shift ditutup.')
        ->assertJsonPath('data.cashier', 'Rina')
        ->assertJsonPath('data.expected_cash', 56000)
        ->assertJsonPath('data.counted_cash', 56000)
        ->assertJsonPath('data.difference', 0);

    expect($shift->fresh()->isOpen())->toBeFalse();

    $this->getJson("/api/v1/kasir/shift/{$shift->id}")
        ->assertOk()
        ->assertJsonPath('data.expected_cash', 56000)
        ->assertJsonPath('data.difference', 0);

    // Setelah ditutup tidak ada shift aktif lagi.
    $this->getJson('/api/v1/kasir/shift/tutup')->assertNotFound()->assertJsonPath('message', 'Tidak ada shift aktif.');
    $this->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => 0])->assertNotFound();
});

test('buka shift kedua dan kas awal negatif ditolak 422', function () {
    [$kasir] = kasirDenganShift();

    $this->actingAs($kasir)->postJson('/api/v1/kasir/shift', ['opening_cash' => 1])
        ->assertUnprocessable()
        ->assertJsonPath('errors.opening_cash.0', 'Anda masih punya shift yang aktif. Tutup dulu sebelum membuka yang baru.');
    $this->postJson('/api/v1/kasir/shift', ['opening_cash' => -5])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('opening_cash');
    $this->postJson('/api/v1/kasir/shift', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('opening_cash');

    expect(CashShift::count())->toBe(1);
});

test('tutup shift dengan selisih tanpa catatan ditolak 422 dan shift tetap terbuka', function () {
    [$kasir, $shift] = kasirDenganShift(100000);

    $this->actingAs($kasir)->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => 90000])
        ->assertUnprocessable()
        ->assertJsonPath('errors.counted_cash.0', 'Ada selisih kas, catatan wajib diisi.');

    expect($shift->fresh()->isOpen())->toBeTrue();

    $this->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => 90000, 'closing_note' => 'selisih'])
        ->assertOk()
        ->assertJsonPath('data.difference', -10000)
        ->assertJsonPath('data.closing_note', 'selisih');

    expect($shift->fresh()->difference)->toBe(-10000);
});

test('uang hitung negatif atau kosong ditolak validasi', function () {
    [$kasir, $shift] = kasirDenganShift();

    $this->actingAs($kasir)->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => -1])
        ->assertUnprocessable()->assertJsonValidationErrors('counted_cash');
    $this->postJson('/api/v1/kasir/shift/tutup', [])
        ->assertUnprocessable()->assertJsonValidationErrors('counted_cash');

    expect($shift->fresh()->isOpen())->toBeTrue();
});

test('hasil shift hanya untuk pemilik dan admin', function () {
    [$kasir, $shift] = kasirDenganShift();
    $lain = User::factory()->create()->assignRole('kasir');

    $this->actingAs($lain)->getJson("/api/v1/kasir/shift/{$shift->id}")->assertForbidden();
    $this->actingAs($kasir)->getJson("/api/v1/kasir/shift/{$shift->id}")->assertOk()->assertJsonPath('data.closed_at', null);
    $this->actingAs($this->admin)->getJson("/api/v1/kasir/shift/{$shift->id}")->assertOk();
    $this->getJson('/api/v1/kasir/shift/999999')->assertNotFound();
});

test('admin menutup shift miliknya sendiri, bukan shift kasir lain', function () {
    [$kasir, $shiftKasir] = kasirDenganShift(10000);
    [$admin, $shiftAdmin] = kasirDenganShift(20000, 'admin');

    $this->actingAs($admin)->postJson('/api/v1/kasir/shift/tutup', ['counted_cash' => 20000])
        ->assertOk()
        ->assertJsonPath('data.id', $shiftAdmin->id);

    expect($shiftKasir->fresh()->isOpen())->toBeTrue()
        ->and($shiftAdmin->fresh()->isOpen())->toBeFalse();
});
