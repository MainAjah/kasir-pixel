<?php

use App\Actions\Pos\CompleteSale;
use App\Actions\Reports\SalesReport;
use App\Actions\Savings\PostSaving;
use App\Enums\SavingsType;
use App\Models\Member;
use App\Models\Sale;
use App\Models\User;
use App\Support\ReportPeriod;
use App\Support\StoreTime;
use Carbon\CarbonImmutable;
use Database\Seeders\RoleSeeder;

/*
 * Tahap Z: zona waktu toko WITA (Asia/Makassar, UTC+8). Penyimpanan tetap UTC;
 * tanggal bisnis (nomor nota, nomor SP, laporan harian) mengikuti WITA.
 * Waktu dibekukan di sekitar tengah malam WITA = 16.00 UTC.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    config([
        'koperasi.savings.pokok' => 100000,
        'koperasi.savings.wajib' => 25000,
        'koperasi.savings.sukarela_min' => 1000,
    ]);
    $this->admin = User::factory()->create()->assignRole('admin');
    $this->mie = produkSiapJual(100, 3000);
});

function jualSatuMie(User $kasir, $mie): Sale
{
    return app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $mie->baseUnit->id, 'qty' => 1]], 3000);
}

test('zona toko WITA dan penyimpanan tetap UTC', function () {
    expect(config('app.display_timezone'))->toBe('Asia/Makassar')
        ->and(StoreTime::tz())->toBe('Asia/Makassar')
        ->and(config('app.timezone'))->toBe('UTC');
});

test('zona di helper frontend sama dengan config server', function () {
    $source = file_get_contents(resource_path('js/lib/format.ts'));

    expect($source)->toContain("export const STORE_TIMEZONE = '".config('app.display_timezone')."';");
});

test('nomor nota, nomor SP, dan laporan harian memakai tanggal WITA', function (string $utc, string $tanggal, string $kode) {
    $this->travelTo(CarbonImmutable::parse($utc, 'UTC'));
    [$kasir] = kasirDenganShift();
    $member = Member::factory()->create();

    $sale = jualSatuMie($kasir, $this->mie);
    $entry = app(PostSaving::class)->deposit($member, SavingsType::Sukarela, 5000, $this->admin->id);

    // Penyimpanan tetap UTC.
    expect($sale->fresh()->getRawOriginal('created_at'))->toBe(CarbonImmutable::parse($utc, 'UTC')->format('Y-m-d H:i:s'))
        ->and($sale->number)->toBe("INV-{$kode}-0001")
        ->and($entry->number)->toBe("SP-{$kode}-0001")
        ->and(StoreTime::date())->toBe($tanggal)
        ->and($member->joined_at->toDateString())->toBe($tanggal);

    $report = app(SalesReport::class)->handle(ReportPeriod::today());
    expect($report['summary']['count'])->toBe(1)
        ->and($report['daily'])->toHaveCount(1)
        ->and($report['daily'][0]['date'])->toBe($tanggal)
        ->and($report['daily'][0]['count'])->toBe(1);

    // Riwayat API: waktu ISO 8601 dengan offset +08:00, dan tetap di tab "hari ini".
    $this->actingAs($kasir)->getJson('/api/v1/penjualan?periode=hari-ini')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.created_at', CarbonImmutable::parse($utc, 'UTC')->setTimezone('Asia/Makassar')->toIso8601String());
})->with([
    '15.59 UTC = 23.59 WITA' => ['2026-12-01 15:59:00', '2026-12-01', '20261201'],
    '16.00 UTC = tepat tengah malam WITA' => ['2026-12-01 16:00:00', '2026-12-02', '20261202'],
    '16.30 UTC = 00.30 WITA hari berikutnya' => ['2026-12-01 16:30:00', '2026-12-02', '20261202'],
]);

test('urutan nomor dimulai lagi saat tanggal WITA berganti, bukan tanggal UTC atau WIB', function () {
    [$kasir] = kasirDenganShift();

    $this->travelTo(CarbonImmutable::parse('2026-12-01 15:59:00', 'UTC')); // 23.59 WITA
    $a = jualSatuMie($kasir, $this->mie);
    $b = jualSatuMie($kasir, $this->mie);

    $this->travelTo(CarbonImmutable::parse('2026-12-01 16:00:00', 'UTC')); // 00.00 WITA (WIB masih 23.00)
    $c = jualSatuMie($kasir, $this->mie);

    expect([$a->number, $b->number, $c->number])
        ->toBe(['INV-20261201-0001', 'INV-20261201-0002', 'INV-20261202-0001']);
});

test('batas rentang laporan: penjualan 00.10 WITA masuk hari itu, 23.59 WITA masuk hari sebelumnya', function () {
    [$kasir] = kasirDenganShift();

    $this->travelTo(CarbonImmutable::parse('2026-12-01 23:59:00', 'Asia/Makassar'));
    jualSatuMie($kasir, $this->mie);
    $this->travelTo(CarbonImmutable::parse('2026-12-02 00:10:00', 'Asia/Makassar')); // 16.10 UTC tanggal 1
    jualSatuMie($kasir, $this->mie);
    jualSatuMie($kasir, $this->mie);

    $hari = fn (string $d) => app(SalesReport::class)->handle(ReportPeriod::make('rentang', $d, $d))['summary']['count'];

    expect($hari('2026-12-01'))->toBe(1)
        ->and($hari('2026-12-02'))->toBe(2);

    // Lewat API laporan dengan filter rentang, termasuk rincian per hari.
    $this->actingAs($this->admin)
        ->getJson('/api/v1/laporan/penjualan?periode=rentang&dari=2026-12-01&sampai=2026-12-02')
        ->assertOk()
        ->assertJsonPath('data.report.daily.0', ['date' => '2026-12-01', 'total' => 3000, 'count' => 1])
        ->assertJsonPath('data.report.daily.1', ['date' => '2026-12-02', 'total' => 6000, 'count' => 2]);

    // Batas kueri dalam UTC: 2 Des 00.00 WITA = 1 Des 16.00 UTC.
    [$start, $end] = ReportPeriod::make('rentang', '2026-12-02', '2026-12-02')->utcRange();
    expect($start->format('Y-m-d H:i:s e'))->toBe('2026-12-01 16:00:00 UTC')
        ->and($end->format('Y-m-d H:i:s e'))->toBe('2026-12-02 15:59:59 UTC');
});

test('StoreTime: format ISO, kode tanggal, dan batas hari dalam UTC', function () {
    $at = CarbonImmutable::parse('2026-12-01 16:30:00', 'UTC');

    expect(StoreTime::iso($at))->toBe('2026-12-02T00:30:00+08:00')
        ->and(StoreTime::iso(null))->toBeNull()
        ->and(StoreTime::dateCode($at))->toBe('20261202')
        ->and(StoreTime::date($at))->toBe('2026-12-02')
        ->and(StoreTime::parse('2026-12-02 00:10')->utc()->format('Y-m-d H:i'))->toBe('2026-12-01 16:10');

    [$start, $end] = StoreTime::dayRangeUtc('2026-12-02');
    expect($start->format('Y-m-d H:i:s'))->toBe('2026-12-01 16:00:00')
        ->and($end->format('Y-m-d H:i:s'))->toBe('2026-12-02 15:59:59');
});
