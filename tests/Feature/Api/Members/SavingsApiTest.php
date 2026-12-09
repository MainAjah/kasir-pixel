<?php

use App\Actions\Activity\LogActivity;
use App\Actions\Savings\CreateMember;
use App\Actions\Savings\PostSaving;
use App\Enums\MemberStatus;
use App\Enums\SavingsType;
use App\Models\ActivityLog;
use App\Models\Member;
use App\Models\SavingsEntry;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/*
 * Tahap 11D: buku simpanan, setor, tarik, pembalikan, dan keluar anggota lewat
 * REST API. Aturan uang tetap di PostSaving dan ExitMember (dites juga di
 * PostSavingTest dan MemberActionsTest); di sini jalurnya lewat HTTP, log
 * aktivitas setor/tarik (keputusan C), dan sifat atomik tiap aksi.
 */

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    config([
        'koperasi.savings.pokok' => 100000,
        'koperasi.savings.wajib' => 25000,
        'koperasi.savings.sukarela_min' => 1000,
    ]);

    $this->admin = User::factory()->create()->assignRole('admin');
    $this->bendahara = User::factory()->create()->assignRole('bendahara');
    $this->kasir = User::factory()->create()->assignRole('kasir');
    $this->tz = config('app.display_timezone');
    $this->member = app(CreateMember::class)->handle([
        'name' => 'Siti Aminah',
        'joined_at' => now($this->tz)->subMonths(2)->startOfMonth()->toDateString(),
    ], $this->admin->id);
    $this->post = app(PostSaving::class);
    $this->url = "/api/v1/anggota/{$this->member->id}/simpanan";
});

/** LogActivity yang gagal pada aksi tertentu (ke-$ke kalinya), untuk menguji sifat atomik. */
function logGagalPada(string $aksi, int $ke = 1): void
{
    app()->bind(LogActivity::class, fn () => new class($aksi, $ke) extends LogActivity
    {
        private int $count = 0;

        public function __construct(private string $aksi, private int $ke) {}

        public function handle(string $action, ?Model $subject = null, array $properties = [], ?int $userId = null): ActivityLog
        {
            if ($action === $this->aksi && ++$this->count === $this->ke) {
                throw new RuntimeException("log {$action} gagal");
            }

            return parent::handle($action, $subject, $properties, $userId);
        }
    });
}

// --- Buku simpanan -----------------------------------------------------------------------

test('riwayat simpanan: terbaru di atas, saldo setelah, dan catatan', function () {
    $this->post->deposit($this->member, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    $this->post->withdraw($this->member, SavingsType::Sukarela, 10000, $this->admin->id, 'keperluan');

    $this->actingAs($this->bendahara)->getJson($this->url)
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.entry_type', 'withdrawal')
        ->assertJsonPath('data.0.amount', -10000)
        ->assertJsonPath('data.0.balance_after', 30000)
        ->assertJsonPath('data.0.note', 'keperluan')
        ->assertJsonPath('data.0.by', $this->admin->name)
        ->assertJsonPath('data.2.savings_type', 'pokok');
});

test('riwayat simpanan bisa disaring per jenis', function () {
    $this->post->deposit($this->member, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);

    $this->actingAs($this->bendahara)->getJson("{$this->url}?jenis=sukarela")
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.savings_type', 'sukarela')
        ->assertJsonPath('filter', 'sukarela');
});

test('riwayat menandai baris yang bisa dibalik dan yang sudah dibalik', function () {
    $a = $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    $this->post->reverse($a, $this->admin->id, 'salah');

    $this->actingAs($this->bendahara)->getJson($this->url)
        ->assertJsonPath('data.0.is_reversal', true)
        ->assertJsonPath('data.0.can_reverse', false)
        ->assertJsonPath('data.1.is_reversed', true)
        ->assertJsonPath('data.1.can_reverse', false);
});

// --- Setor dan tarik -----------------------------------------------------------------------

test('setor dan tarik: saldo, nomor SP, dan log aktivitas setor/tarik (keputusan C)', function () {
    $this->actingAs($this->bendahara);

    $this->postJson($this->url, ['savings_type' => 'pokok', 'kind' => 'deposit', 'amount' => 100000])
        ->assertCreated()
        ->assertJsonPath('data.amount', 100000)
        ->assertJsonPath('data.balance_after', 100000);
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => 50000, 'note' => 'tabungan'])
        ->assertCreated();
    $tarik = $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'withdrawal', 'amount' => 20000])
        ->assertCreated()
        ->assertJsonPath('data.amount', -20000)
        ->assertJsonPath('data.balance_after', 30000)
        ->assertJsonPath('data.balances.sukarela', 30000);
    $this->postJson($this->url, [
        'savings_type' => 'wajib', 'kind' => 'deposit', 'amount' => 25000, 'period' => now($this->tz)->startOfMonth()->toDateString(),
    ])->assertCreated()->assertJsonPath('data.period', now($this->tz)->format('Y-m'));

    expect($this->member->fresh()->balances())->toBe(['pokok' => 100000, 'wajib' => 25000, 'sukarela' => 30000])
        ->and(SavingsEntry::where('created_by', $this->bendahara->id)->count())->toBe(4)
        ->and(ActivityLog::where('action', 'savings.deposited')->count())->toBe(3)
        ->and(ActivityLog::where('action', 'savings.withdrawn')->count())->toBe(1);

    $log = ActivityLog::where('action', 'savings.withdrawn')->firstOrFail();
    expect($log->user_id)->toBe($this->bendahara->id)
        ->and($log->subject_id)->toBe($this->member->id)
        ->and($log->properties)->toBe([
            'member_number' => 'A-000001',
            'number' => $tarik->json('data.number'),
            'type' => 'sukarela',
            'amount' => 20000,
            'balance_after' => 30000,
        ]);
});

test('setoran atomik: bila log gagal, baris ledger ikut batal', function () {
    logGagalPada('savings.deposited');

    $this->actingAs($this->bendahara)
        ->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => 5000])
        ->assertServerError();

    expect(SavingsEntry::count())->toBe(0)
        ->and(ActivityLog::where('action', 'savings.deposited')->count())->toBe(0);
});

test('penarikan atomik: bila log gagal, baris ledger ikut batal dan saldo tetap', function () {
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    logGagalPada('savings.withdrawn');

    $this->actingAs($this->bendahara)
        ->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'withdrawal', 'amount' => 10000])
        ->assertServerError();

    expect(SavingsEntry::count())->toBe(1)
        ->and($this->member->fresh()->balance(SavingsType::Sukarela))->toBe(40000);
});

test('pelanggaran aturan simpanan ditolak 422 di amount dan tidak menyimpan apa pun', function () {
    $this->actingAs($this->bendahara);

    $this->postJson($this->url, ['savings_type' => 'pokok', 'kind' => 'deposit', 'amount' => 50000])
        ->assertUnprocessable()->assertJsonValidationErrors('amount');
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'withdrawal', 'amount' => 1000])
        ->assertUnprocessable()->assertJsonPath('errors.amount.0', 'Saldo simpanan sukarela tidak cukup: tersedia Rp 0, diminta Rp 1.000.');
    $this->postJson($this->url, ['savings_type' => 'wajib', 'kind' => 'withdrawal', 'amount' => 25000])
        ->assertUnprocessable()->assertJsonValidationErrors('amount');
    $this->postJson($this->url, ['savings_type' => 'wajib', 'kind' => 'deposit', 'amount' => 25000])
        ->assertUnprocessable()->assertJsonPath('errors.amount.0', 'Bulan simpanan wajib harus diisi.');

    expect(SavingsEntry::count())->toBe(0)
        ->and(ActivityLog::where('action', 'like', 'savings.%')->count())->toBe(0);
});

test('permintaan simpanan tidak valid ditolak validasi', function () {
    $this->actingAs($this->bendahara);

    $this->postJson($this->url, ['savings_type' => 'emas', 'kind' => 'deposit', 'amount' => 5000])->assertJsonValidationErrors('savings_type');
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'pindah', 'amount' => 5000])->assertJsonValidationErrors('kind');
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => -5])->assertJsonValidationErrors('amount');
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => 'abc'])->assertJsonValidationErrors('amount');

    expect(SavingsEntry::count())->toBe(0);
});

test('penarikan hampir bersamaan: baris anggota dikunci sebelum saldo dibaca dan ditulis', function () {
    $this->post->deposit($this->member, SavingsType::Sukarela, 50000, $this->admin->id);
    $queries = [];
    DB::listen(function ($q) use (&$queries) {
        $queries[] = strtolower($q->sql);
    });

    $this->actingAs($this->bendahara)
        ->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'withdrawal', 'amount' => 30000])
        ->assertCreated();

    $kunci = collect($queries)->search(fn ($sql) => str_contains($sql, 'from `members`') && str_contains($sql, 'for update'));
    $saldo = collect($queries)->search(fn ($sql) => str_contains($sql, 'from `savings_ledger`') && str_contains($sql, 'balance_after'));
    $tulis = collect($queries)->search(fn ($sql) => str_starts_with($sql, 'insert into `savings_ledger`'));

    expect($kunci)->not->toBeFalse()
        ->and($kunci)->toBeLessThan($saldo)
        ->and($saldo)->toBeLessThan($tulis);

    // Penarikan kedua yang datang sesudah kunci dilepas membaca saldo baru, jadi ditolak.
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'withdrawal', 'amount' => 30000])
        ->assertUnprocessable()
        ->assertJsonPath('errors.amount.0', 'Saldo simpanan sukarela tidak cukup: tersedia Rp 20.000, diminta Rp 30.000.');

    expect($this->member->fresh()->balance(SavingsType::Sukarela))->toBe(20000)
        ->and(SavingsEntry::where('balance_after', '<', 0)->count())->toBe(0);
});

// --- Pembalikan ------------------------------------------------------------------------------

test('pembalikan: alasan wajib, sekali saja, baris pembalik tidak bisa dibalik', function () {
    $entry = $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    $this->actingAs($this->bendahara);

    $this->postJson("/api/v1/simpanan/{$entry->id}/balik", ['reason' => ''])->assertUnprocessable()->assertJsonValidationErrors('reason');
    $balik = $this->postJson("/api/v1/simpanan/{$entry->id}/balik", ['reason' => 'salah input'])
        ->assertCreated()
        ->assertJsonPath('data.entry_type', 'reversal')
        ->assertJsonPath('data.amount', -40000)
        ->assertJsonPath('data.balance_after', 0)
        ->assertJsonPath('data.reverses', $entry->number);
    $this->postJson("/api/v1/simpanan/{$entry->id}/balik", ['reason' => 'lagi'])
        ->assertUnprocessable()->assertJsonPath('errors.reason.0', 'Baris ini sudah pernah dibalik.');
    $this->postJson('/api/v1/simpanan/'.$balik->json('data.id').'/balik', ['reason' => 'lagi'])
        ->assertUnprocessable()->assertJsonPath('errors.reason.0', 'Baris pembalik tidak bisa dibalik lagi.');

    expect($this->member->fresh()->balance(SavingsType::Sukarela))->toBe(0)
        ->and(SavingsEntry::count())->toBe(2)
        ->and(ActivityLog::where('action', 'savings.reversed')->count())->toBe(1);
});

test('pembalikan yang membuat saldo minus ditolak tanpa menyimpan', function () {
    $setor = $this->post->deposit($this->member, SavingsType::Sukarela, 50000, $this->admin->id);
    $this->post->withdraw($this->member, SavingsType::Sukarela, 20000, $this->admin->id);

    $this->actingAs($this->bendahara)->postJson("/api/v1/simpanan/{$setor->id}/balik", ['reason' => 'salah'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.reason.0', 'Saldo simpanan sukarela tidak cukup: tersedia Rp 30.000, diminta Rp 50.000.');

    expect(SavingsEntry::count())->toBe(2)
        ->and($this->member->fresh()->balance(SavingsType::Sukarela))->toBe(30000);
});

test('kasir tidak bisa membalik simpanan', function () {
    $entry = $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);

    $this->actingAs($this->kasir)->postJson("/api/v1/simpanan/{$entry->id}/balik", ['reason' => 'coba'])->assertForbidden();

    expect(SavingsEntry::count())->toBe(1);
});

// --- Keluar anggota ----------------------------------------------------------------------------

test('keluar anggota menarik semua saldo, log per penarikan, tidak bisa dua kali, lalu tidak bisa setor', function () {
    $this->post->deposit($this->member, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);

    $this->actingAs($this->bendahara)->postJson("/api/v1/anggota/{$this->member->id}/keluar")
        ->assertOk()
        ->assertJsonPath('message', 'Anggota A-000001 keluar. Semua simpanan ditarik.')
        ->assertJsonPath('data.status', 'exited')
        ->assertJsonPath('data.withdrawn', ['pokok' => 100000, 'sukarela' => 40000])
        ->assertJsonPath('data.balances', ['pokok' => 0, 'wajib' => 0, 'sukarela' => 0]);

    expect($this->member->fresh()->status)->toBe(MemberStatus::Exited)
        ->and(ActivityLog::where('action', 'savings.withdrawn')->count())->toBe(2)
        ->and(ActivityLog::where('action', 'member.exited')->count())->toBe(1);

    $this->postJson("/api/v1/anggota/{$this->member->id}/keluar")
        ->assertUnprocessable()->assertJsonPath('errors.exit.0', 'Anggota A-000001 sudah keluar.');
    $this->postJson($this->url, ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => 5000])
        ->assertUnprocessable()->assertJsonValidationErrors('amount');
});

test('keluar anggota dengan saldo nol: tanpa baris penarikan, status keluar, log tercatat', function () {
    $this->actingAs($this->bendahara)->postJson("/api/v1/anggota/{$this->member->id}/keluar")
        ->assertOk()
        ->assertJsonPath('data.status', 'exited')
        ->assertJsonPath('data.withdrawn', []);

    $log = ActivityLog::where('action', 'member.exited')->firstOrFail();

    expect(SavingsEntry::count())->toBe(0)
        ->and($this->member->fresh()->exited_at)->not->toBeNull()
        ->and($log->properties)->toBe(['member_number' => 'A-000001', 'withdrawn' => [], 'total' => 0]);
});

test('keluar anggota atomik: gagal di penarikan kedua, tidak ada penarikan tersisa dan status tetap aktif', function () {
    $this->post->deposit($this->member, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    logGagalPada('savings.withdrawn', 2);

    $this->actingAs($this->bendahara)->postJson("/api/v1/anggota/{$this->member->id}/keluar")->assertServerError();

    expect(SavingsEntry::where('entry_type', 'withdrawal')->count())->toBe(0)
        ->and($this->member->fresh()->status)->toBe(MemberStatus::Active)
        ->and($this->member->fresh()->balances())->toBe(['pokok' => 100000, 'wajib' => 0, 'sukarela' => 40000])
        ->and(ActivityLog::where('action', 'member.exited')->count())->toBe(0);
});

test('pembalikan tetap boleh untuk anggota yang sudah keluar (koreksi)', function () {
    $this->post->deposit($this->member, SavingsType::Sukarela, 40000, $this->admin->id);
    $this->actingAs($this->bendahara)->postJson("/api/v1/anggota/{$this->member->id}/keluar")->assertOk();
    $tarik = SavingsEntry::where('entry_type', 'withdrawal')->firstOrFail();

    $this->postJson("/api/v1/simpanan/{$tarik->id}/balik", ['reason' => 'koreksi'])
        ->assertCreated()
        ->assertJsonPath('data.balances.sukarela', 40000);

    expect(Member::find($this->member->id)->status)->toBe(MemberStatus::Exited);
});
