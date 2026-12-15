<?php

use App\Actions\Pos\CloseShift;
use App\Actions\Pos\CompleteSale;
use App\Events\SaleVoided;
use App\Models\ActivityLog;
use App\Models\ProductUnit;
use App\Models\Sale;
use App\Models\SaleVoid;
use App\Models\StockMovement;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;

/*
 * Tahap 11C: riwayat penjualan, pembatalan (admin), detail struk, dan checkout
 * dari layar kasir lewat REST API. Isinya sama dengan tes HTTP web lama
 * (PosHttpTest); aturan pembatalan tetap di VoidSale. Anggota dihapus 15 Des 2026.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
});

function jualRiwayat(User $kasir, ProductUnit $unit, int $qty, int $bayar): Sale
{
    return app(CompleteSale::class)->handle($kasir, [['product_unit_id' => $unit->id, 'qty' => $qty]], $bayar);
}

// --- Riwayat -----------------------------------------------------------------------

test('riwayat kasir hanya memuat penjualannya sendiri', function () {
    [$a] = kasirDenganShift();
    [$b] = kasirDenganShift();
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($a, $mie->baseUnit, 1, 1000);
    jualRiwayat($b, $mie->baseUnit, 2, 2000);

    $this->actingAs($a)->getJson('/api/v1/penjualan')
        ->assertOk()
        ->assertJsonPath('scope', 'kasir')
        ->assertJsonPath('period', 'semua')
        ->assertJsonPath('total', 1)
        ->assertJsonPath('data.0.number', $sale->number)
        ->assertJsonPath('data.0.total', 1000)
        ->assertJsonPath('data.0.items_count', 1)
        ->assertJsonPath('data.0.can_void', false);
});

test('riwayat bisa disaring hari ini, 7 hari, dan bulan ini menurut tanggal WITA', function () {
    $at = fn (string $waktu) => CarbonImmutable::parse($waktu, config('app.display_timezone'));
    $mie = produkSiapJual(50, 1000);

    $this->travelTo($at('2026-10-30 10:00'));
    [$kasir] = kasirDenganShift();
    jualRiwayat($kasir, $mie->baseUnit, 4, 4000); // bulan lalu

    $this->travelTo($at('2026-11-13 10:00'));
    jualRiwayat($kasir, $mie->baseUnit, 3, 3000); // bulan ini, lebih dari 7 hari

    $this->travelTo($at('2026-11-17 00:30'));
    jualRiwayat($kasir, $mie->baseUnit, 2, 2000); // hari pertama 7 hari terakhir (WITA)

    $this->travelTo($at('2026-11-23 09:00'));
    jualRiwayat($kasir, $mie->baseUnit, 1, 1000); // hari ini

    $this->travelTo($at('2026-11-23 12:00'));
    $this->actingAs($kasir);

    $totals = fn (string $periode) => collect($this->getJson("/api/v1/penjualan?periode={$periode}")->assertOk()->json('data'))
        ->pluck('total')->all();

    expect($totals('semua'))->toBe([1000, 2000, 3000, 4000])
        ->and($totals('hari-ini'))->toBe([1000])
        ->and($totals('7-hari'))->toBe([1000, 2000])
        ->and($totals('bulan-ini'))->toBe([1000, 2000, 3000]);

    $this->getJson('/api/v1/penjualan?periode=hari-ini')
        ->assertJsonPath('period', 'hari-ini')
        ->assertJsonPath('data.0.created_at', '2026-11-23T09:00:00+08:00');
    $this->getJson('/api/v1/penjualan?periode=tahun-lalu')
        ->assertJsonPath('period', 'semua')
        ->assertJsonCount(4, 'data');
});

// --- Pembatalan --------------------------------------------------------------------

test('admin melihat penjualan di shift terbuka dan membatalkannya', function () {
    [$kasir] = kasirDenganShift(100000);
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 3, 3000);

    $this->actingAs($this->admin)->getJson('/api/v1/penjualan')
        ->assertJsonPath('scope', 'admin')
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.can_void', true);

    $this->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'salah barang'])
        ->assertOk()
        ->assertJsonPath('message', "Penjualan {$sale->number} dibatalkan.")
        ->assertJsonPath('data', ['id' => $sale->id, 'number' => $sale->number, 'total' => 3000]);

    expect(SaleVoid::count())->toBe(1)
        ->and($mie->currentStock())->toBe(10)
        ->and(StockMovement::where('type', 'sale_void')->count())->toBe(1)
        ->and(ActivityLog::where('action', 'sale.voided')->count())->toBe(1);

    $this->getJson('/api/v1/penjualan')
        ->assertJsonPath('data.0.is_voided', true)
        ->assertJsonPath('data.0.can_void', false)
        ->assertJsonPath('data.0.void_reason', 'salah barang');

    // Dua kali dibatalkan ditolak, stok tidak dibalik lagi.
    $this->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'lagi'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.reason.0', 'Penjualan ini sudah dibatalkan.');

    expect($mie->currentStock())->toBe(10);
});

test('peristiwa batal dipancarkan server setelah VoidSale berhasil, tidak saat ditolak', function () {
    Event::fake([SaleVoided::class]);
    [$kasir] = kasirDenganShift(100000);
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 2, 2000);

    // Kasir ditolak di rute: tidak ada peristiwa.
    $this->actingAs($kasir)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'coba'])->assertForbidden();
    Event::assertNotDispatched(SaleVoided::class);

    // Admin berhasil: event Laravel SaleVoided (untuk server/Reverb) dan store_event
    // susunan server di jawaban (untuk diorama di browser yang membatalkan).
    $this->actingAs($this->admin)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'salah barang'])
        ->assertOk()
        ->assertJsonPath('store_event', [
            'name' => 'sale.voided',
            'detail' => ['number' => $sale->number, 'total' => 2000],
        ]);

    Event::assertDispatchedTimes(SaleVoided::class, 1);
    Event::assertDispatched(SaleVoided::class, fn (SaleVoided $e) => $e->saleId === $sale->id
        && $e->number === $sale->number
        && $e->total === 2000
        && $e->reason === 'salah barang'
        && $e->voidedById === $this->admin->id);

    // Ditolak VoidSale (sudah dibatalkan) atau validasi: tanpa store_event, tanpa event baru.
    $this->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'lagi'])
        ->assertUnprocessable()
        ->assertJsonMissingPath('store_event');
    $this->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => ''])
        ->assertUnprocessable()
        ->assertJsonMissingPath('store_event');

    Event::assertDispatchedTimes(SaleVoided::class, 1);
});

test('kasir tidak bisa membatalkan penjualan', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 1, 1000);

    $this->actingAs($kasir)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'coba'])->assertForbidden();
    $this->postJson("/api/v1/penjualan/{$sale->id}/batal")->assertForbidden();

    expect(SaleVoid::count())->toBe(0)->and($mie->currentStock())->toBe(9);
});

test('pembatalan di shift yang sudah ditutup ditolak 422 dan tidak muncul di daftar admin', function () {
    [$kasir, $shift] = kasirDenganShift(100000);
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 1, 1000);
    app(CloseShift::class)->handle($shift, $kasir, 101000);

    $this->actingAs($this->admin)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'terlambat'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.reason.0', 'Shift penjualan ini sudah ditutup, penjualan tidak bisa dibatalkan.');

    expect(SaleVoid::count())->toBe(0)
        ->and(StockMovement::where('type', 'sale_void')->count())->toBe(0);

    $this->getJson('/api/v1/penjualan')->assertJsonCount(0, 'data');
});

test('pembatalan tanpa alasan ditolak validasi', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 1000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 1, 1000);

    $this->actingAs($this->admin)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => ''])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('reason');

    expect(SaleVoid::count())->toBe(0);
});

// --- Struk dan checkout dari layar kasir -------------------------------------------

test('detail struk: tunai, kembalian, dan alasan batal, tanpa data anggota', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(20, 3000);
    $sale = jualRiwayat($kasir, $mie->baseUnit, 3, 10000);

    $this->actingAs($kasir)->getJson("/api/v1/penjualan/{$sale->id}")
        ->assertOk()
        ->assertJsonPath('data.total', 9000)
        ->assertJsonPath('data.tendered', 10000)
        ->assertJsonPath('data.change', 1000)
        ->assertJsonPath('data.method', 'cash')
        ->assertJsonPath('data.method_label', 'Tunai')
        ->assertJsonMissingPath('data.member')
        ->assertJsonPath('data.is_voided', false)
        ->assertJsonPath('data.void_reason', null)
        ->assertJsonPath('data.items.0.name', 'Mie Instan')
        ->assertJsonPath('data.items.0.qty', 3);

    $this->actingAs($this->admin)->postJson("/api/v1/penjualan/{$sale->id}/batal", ['reason' => 'salah'])->assertOk();
    $this->getJson("/api/v1/penjualan/{$sale->id}")
        ->assertJsonPath('data.is_voided', true)
        ->assertJsonPath('data.void_reason', 'salah');
});

test('checkout mengabaikan member_id dari klien lama: penjualan tersimpan tanpa anggota', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(20, 3000);

    $this->actingAs($kasir)->postJson('/api/v1/penjualan', [
        'items' => [['product_unit_id' => $mie->baseUnit->id, 'qty' => 2]], 'tendered' => 6000, 'member_id' => 999999,
    ])->assertCreated()->assertJsonMissingPath('data.member');

    expect(Sale::count())->toBe(1)
        ->and(DB::table('sales')->value('member_id'))->toBeNull()
        ->and($mie->currentStock())->toBe(18);
});

test('penjualan lama yang punya member_id tetap terbaca di riwayat, detail, struk, dan laporan', function () {
    // Fitur anggota dihapus 15 Des 2026, tetapi tabel members dan kolom
    // sales.member_id sengaja dibiarkan. Data lama ditulis langsung ke tabel.
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 3000);
    $lama = jualRiwayat($kasir, $mie->baseUnit, 1, 3000);
    $baru = jualRiwayat($kasir, $mie->baseUnit, 2, 6000);

    $memberId = DB::table('members')->insertGetId([
        'member_number' => 'A-000001', 'name' => 'Anggota Lama', 'joined_at' => '2026-11-01',
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('sales')->where('id', $lama->id)->update(['member_id' => $memberId]);

    foreach ([$lama, $baru] as $sale) {
        $this->actingAs($kasir)->getJson("/api/v1/penjualan/{$sale->id}")
            ->assertOk()
            ->assertJsonPath('data.number', $sale->number)
            ->assertJsonMissingPath('data.member');
        $this->get(route('pos.sales.receipt', $sale))->assertOk();
    }

    $this->getJson('/api/v1/penjualan')->assertOk()->assertJsonPath('total', 2);
    $this->actingAs($this->admin)->getJson('/api/v1/laporan/penjualan')->assertOk();
    $this->get('/api/v1/laporan/penjualan.csv')->assertOk();

    expect(DB::table('sales')->where('id', $lama->id)->value('member_id'))->toBe($memberId);
});

test('permintaan bayar yang tidak valid ditolak validasi', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 3000);

    $this->actingAs($kasir)->postJson('/api/v1/penjualan', ['items' => [], 'tendered' => 1000])
        ->assertUnprocessable()->assertJsonValidationErrors('items');
    $this->postJson('/api/v1/penjualan', ['items' => [['product_unit_id' => $mie->baseUnit->id, 'qty' => 0]], 'tendered' => 1000])
        ->assertUnprocessable()->assertJsonValidationErrors('items.0.qty');
    $this->postJson('/api/v1/penjualan', ['items' => [['product_unit_id' => $mie->baseUnit->id, 'qty' => 1]]])
        ->assertUnprocessable()->assertJsonValidationErrors('tendered');

    expect(Sale::count())->toBe(0)->and($mie->currentStock())->toBe(10);
});

test('checkout memakai harga server, bukan harga kiriman browser', function () {
    [$kasir] = kasirDenganShift();
    $mie = produkSiapJual(10, 3000);

    $this->actingAs($kasir)->postJson('/api/v1/penjualan', [
        'items' => [['product_unit_id' => $mie->baseUnit->id, 'qty' => 1, 'unit_price' => 1]],
        'tendered' => 3000,
    ])->assertCreated()->assertJsonPath('data.total', 3000);
});
