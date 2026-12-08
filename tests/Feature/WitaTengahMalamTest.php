<?php

use App\Actions\Pos\CloseShift;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RoleSeeder;

/*
 * Tahap B7: audit zona waktu. Melengkapi StoreTimeTest (nomor nota, nomor SP,
 * laporan, riwayat) dengan dua tempat yang belum diuji di sekitar tengah malam
 * WITA: shift yang melewati tengah malam (hasil dan tutup shift) dan tanggal
 * penerimaan barang. Tampilan WITA (ISO 8601 +08:00), penyimpanan UTC.
 * Hanya tes; tidak ada kode aplikasi yang diubah.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('shift dibuka 23.50 WITA dan ditutup 00.10 WITA: disimpan UTC, tampil WITA di hari yang benar', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-01 23:50:00', 'Asia/Makassar'));
    [$kasir, $shift] = kasirDenganShift(50000);

    $this->travelTo(CarbonImmutable::parse('2026-12-02 00:10:00', 'Asia/Makassar'));
    app(CloseShift::class)->handle($shift, $kasir, 50000);

    $raw = $shift->fresh();
    expect($raw->getRawOriginal('opened_at'))->toBe('2026-12-01 15:50:00')
        ->and($raw->getRawOriginal('closed_at'))->toBe('2026-12-01 16:10:00');

    $this->actingAs($kasir)->getJson("/api/v1/kasir/shift/{$shift->id}")
        ->assertOk()
        ->assertJsonPath('data.opened_at', '2026-12-01T23:50:00+08:00')
        ->assertJsonPath('data.closed_at', '2026-12-02T00:10:00+08:00');
});

test('penerimaan barang 00.05 WITA: masuk tanggal WITA, disimpan UTC tanggal sebelumnya, 00.15 masih masa depan', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-02 00:10:00', 'Asia/Makassar')); // 1 Des 16.10 UTC
    $this->actingAs(User::factory()->create()->assignRole('admin'));
    $product = Product::factory()->create();
    $line = [['product_id' => $product->id, 'product_unit_id' => $product->baseUnit->id, 'qty' => 1]];

    // 00.15 WITA belum terjadi (UTC-nya masih tanggal 1, tetap ditolak sebagai masa depan).
    $this->postJson('/api/v1/penerimaan', ['occurred_at' => '2026-12-02T00:15', 'lines' => $line])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('occurred_at');

    $this->postJson('/api/v1/penerimaan', ['occurred_at' => '2026-12-02T00:05', 'lines' => $line])
        ->assertCreated();

    expect(StockMovement::firstOrFail()->getRawOriginal('occurred_at'))->toBe('2026-12-01 16:05:00');

    $this->getJson('/api/v1/penerimaan')
        ->assertJsonPath('data.0.occurred_at', '2026-12-02T00:05:00+08:00');
});
