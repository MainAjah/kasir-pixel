<?php

use App\Actions\Pos\CompleteSale;
use App\Actions\Savings\ExitMember;
use App\Exceptions\PosException;
use App\Models\Member;
use App\Models\Sale;
use Database\Seeders\RoleSeeder;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    [$this->kasir, $this->shift] = kasirDenganShift();
    $this->mie = produkSiapJual(20, 3000);
    $this->items = [['product_unit_id' => $this->mie->baseUnit->id, 'qty' => 2]];
    $this->sell = app(CompleteSale::class);
});

test('penjualan dengan anggota aktif menyimpan member_id', function () {
    $member = Member::factory()->create();

    $sale = $this->sell->handle($this->kasir, $this->items, 6000, $member->id);

    expect($sale->member_id)->toBe($member->id)
        ->and($sale->member->is($member))->toBeTrue()
        ->and($this->mie->currentStock())->toBe(18);
});

test('penjualan tanpa anggota tetap jalan', function () {
    $sale = $this->sell->handle($this->kasir, $this->items, 6000);

    expect($sale->member_id)->toBeNull();
});

test('anggota yang sudah keluar atau tidak ada menolak penjualan tanpa menyisakan data', function () {
    $keluar = Member::factory()->exited()->create();

    foreach ([$keluar->id, 999999] as $id) {
        expect(fn () => $this->sell->handle($this->kasir, $this->items, 6000, $id))
            ->toThrow(PosException::class, 'Anggota');
    }

    expect(Sale::count())->toBe(0)->and($this->mie->currentStock())->toBe(20);
});

test('anggota yang keluar lewat ExitMember tidak bisa dipilih lagi', function () {
    $member = Member::factory()->create();
    app(ExitMember::class)->handle($member, $this->kasir->id);

    expect(fn () => $this->sell->handle($this->kasir, $this->items, 6000, $member->id))
        ->toThrow(PosException::class);
});

// Pembayaran dengan anggota lewat HTTP, struk, dan pencarian anggota di layar kasir
// dites lewat REST API sejak Tahap 11C (tests/Feature/Api/Pos).
