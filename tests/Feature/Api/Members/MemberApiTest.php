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

/*
 * Tahap 11D: anggota lewat REST API (admin dan bendahara). Isinya sama dengan tes
 * HTTP web lama (MemberHttpTest), ditambah penjaga per endpoint dan atomik ubah anggota.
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
});

dataset('endpoint anggota', [
    'daftar' => ['GET', '/api/v1/anggota'],
    'buat' => ['POST', '/api/v1/anggota'],
    'detail' => ['GET', '/api/v1/anggota/{id}'],
    'ubah' => ['PUT', '/api/v1/anggota/{id}'],
    'keluar' => ['POST', '/api/v1/anggota/{id}/keluar'],
    'riwayat simpanan' => ['GET', '/api/v1/anggota/{id}/simpanan'],
    'setor atau tarik' => ['POST', '/api/v1/anggota/{id}/simpanan'],
    'balik' => ['POST', '/api/v1/simpanan/{entry}/balik'],
]);

/** Ganti {id} dan {entry} dengan anggota dan baris simpanan sungguhan. */
function alamatAnggota(string $uri, Member $member, User $by): string
{
    $entry = app(PostSaving::class)->deposit($member, SavingsType::Sukarela, 5000, $by->id);

    return strtr($uri, ['{id}' => (string) $member->id, '{entry}' => (string) $entry->id]);
}

// --- Penjaga -------------------------------------------------------------------------

test('tamu 401 di semua endpoint anggota', function (string $method, string $uri) {
    $this->json($method, alamatAnggota($uri, $this->member, $this->admin))->assertUnauthorized();
})->with('endpoint anggota');

test('kasir dan pengguna nonaktif 403 di semua endpoint anggota', function (string $method, string $uri) {
    $url = alamatAnggota($uri, $this->member, $this->admin);
    $nonaktif = User::factory()->create(['is_active' => false])->assignRole('bendahara');

    $this->actingAs($this->kasir)->json($method, $url)->assertForbidden();
    $this->actingAs($nonaktif)->json($method, $url)->assertForbidden();
})->with('endpoint anggota');

test('kasir tidak menulis apa pun di anggota walau isian sah', function () {
    $id = $this->member->id;
    $this->actingAs($this->kasir);

    $this->postJson('/api/v1/anggota', ['name' => 'X'])->assertForbidden();
    $this->putJson("/api/v1/anggota/{$id}", ['name' => 'X'])->assertForbidden();
    $this->postJson("/api/v1/anggota/{$id}/simpanan", ['savings_type' => 'sukarela', 'kind' => 'deposit', 'amount' => 5000])->assertForbidden();
    $this->postJson("/api/v1/anggota/{$id}/keluar")->assertForbidden();

    expect(SavingsEntry::count())->toBe(0)
        ->and(Member::count())->toBe(1)
        ->and($this->member->fresh()->name)->toBe('Siti Aminah')
        ->and($this->member->fresh()->status)->toBe(MemberStatus::Active);
});

test('admin dan bendahara membaca daftar dan detail anggota; id salah 404', function (string $role) {
    $user = $role === 'admin' ? $this->admin : $this->bendahara;

    $this->actingAs($user)->getJson('/api/v1/anggota')->assertOk();
    $this->getJson("/api/v1/anggota/{$this->member->id}")->assertOk();
    $this->getJson("/api/v1/anggota/{$this->member->id}/simpanan")->assertOk();
    $this->getJson('/api/v1/anggota/999999')->assertNotFound();
    $this->postJson('/api/v1/simpanan/999999/balik', ['reason' => 'x'])->assertNotFound();
})->with(['admin', 'bendahara']);

// --- Pendaftaran dan ubah data ---------------------------------------------------

test('bendahara mendaftarkan anggota dan nomor berurutan', function () {
    $this->actingAs($this->bendahara)
        ->postJson('/api/v1/anggota', ['name' => 'Budi Santoso', 'phone' => '0812', 'address' => 'Jl. Melati'])
        ->assertCreated()
        ->assertJsonPath('message', 'Anggota A-000002 terdaftar.')
        ->assertJsonPath('data.number', 'A-000002')
        ->assertJsonPath('data.status', 'active')
        ->assertJsonPath('data.balances', ['pokok' => 0, 'wajib' => 0, 'sukarela' => 0]);

    expect(Member::where('name', 'Budi Santoso')->firstOrFail()->member_number)->toBe('A-000002')
        ->and(ActivityLog::where('action', 'member.created')->count())->toBe(2);
});

test('pendaftaran menolak nama kosong dan tanggal masa depan, tidak menerima nomor atau status dari luar', function () {
    $this->actingAs($this->bendahara)->postJson('/api/v1/anggota', ['name' => ''])
        ->assertUnprocessable()->assertJsonValidationErrors('name');
    $this->postJson('/api/v1/anggota', ['name' => 'Dodi', 'joined_at' => now($this->tz)->addDays(3)->toDateString()])
        ->assertUnprocessable()->assertJsonValidationErrors('joined_at');

    $this->postJson('/api/v1/anggota', ['name' => 'Cici', 'member_number' => 'A-777777', 'status' => 'exited'])
        ->assertCreated()
        ->assertJsonPath('data.number', 'A-000002')
        ->assertJsonPath('data.status', 'active');

    expect(Member::count())->toBe(2);
});

test('ubah anggota: nama dan kontak berubah, nomor tetap, log tercatat', function () {
    $this->actingAs($this->bendahara)->putJson("/api/v1/anggota/{$this->member->id}", ['name' => 'Siti A.', 'phone' => '0899'])
        ->assertOk()
        ->assertJsonPath('message', 'Data anggota disimpan.')
        ->assertJsonPath('data.name', 'Siti A.')
        ->assertJsonPath('data.number', 'A-000001');

    expect($this->member->fresh()->name)->toBe('Siti A.')
        ->and(ActivityLog::where('action', 'member.updated')->count())->toBe(1);

    $this->putJson("/api/v1/anggota/{$this->member->id}", ['name' => ''])
        ->assertUnprocessable()->assertJsonValidationErrors('name');
});

test('ubah anggota atomik: bila log gagal, perubahan data dibatalkan (keputusan A)', function () {
    app()->bind(LogActivity::class, fn () => new class extends LogActivity
    {
        public function handle(string $action, ?Model $subject = null, array $properties = [], ?int $userId = null): ActivityLog
        {
            if ($action === 'member.updated') {
                throw new RuntimeException('log gagal');
            }

            return parent::handle($action, $subject, $properties, $userId);
        }
    });

    $this->actingAs($this->bendahara)->putJson("/api/v1/anggota/{$this->member->id}", ['name' => 'Nama Baru'])
        ->assertServerError();

    expect($this->member->fresh()->name)->toBe('Siti Aminah')
        ->and(ActivityLog::where('action', 'member.updated')->count())->toBe(0);
});

// --- Daftar dan detail -----------------------------------------------------------------

test('daftar anggota memuat saldo, penanda pokok belum dibayar, dan bisa dicari', function () {
    $lunas = app(CreateMember::class)->handle(['name' => 'Budi Lunas'], $this->admin->id);
    $this->post->deposit($lunas, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($lunas, SavingsType::Sukarela, 5000, $this->admin->id);

    $this->actingAs($this->bendahara)->getJson('/api/v1/anggota')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.pokok_unpaid', true)
        ->assertJsonPath('data.1.name', 'Budi Lunas')
        ->assertJsonPath('data.1.pokok_unpaid', false)
        ->assertJsonPath('data.1.balances.pokok', 100000)
        ->assertJsonPath('data.1.balances.sukarela', 5000)
        ->assertJsonPath('filters', ['q' => '', 'status' => 'all']);

    $this->getJson('/api/v1/anggota?q=Lunas')->assertJsonCount(1, 'data');
    $this->getJson('/api/v1/anggota?q=A-000001')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Siti Aminah');
    $this->getJson('/api/v1/anggota?q=%25')->assertJsonCount(0, 'data');
});

test('daftar anggota bisa disaring menurut status', function () {
    Member::factory()->exited()->create(['name' => 'Sudah Keluar']);

    $this->actingAs($this->bendahara)->getJson('/api/v1/anggota?status=exited')
        ->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Sudah Keluar');
    $this->getJson('/api/v1/anggota?status=active')->assertJsonCount(1, 'data');
    $this->getJson('/api/v1/anggota?status=lain')->assertJsonCount(2, 'data')->assertJsonPath('filters.status', 'all');
});

test('detail anggota: data, saldo per jenis, tarif, dan bulan wajib dari bulan bergabung', function () {
    $bulanIni = now($this->tz)->startOfMonth();
    $this->post->deposit($this->member, SavingsType::Pokok, 100000, $this->admin->id);
    $this->post->deposit($this->member, SavingsType::Wajib, 25000, $this->admin->id, $bulanIni->copy()->subMonth());

    $this->actingAs($this->bendahara)->getJson("/api/v1/anggota/{$this->member->id}")
        ->assertOk()
        ->assertJsonPath('data.number', 'A-000001')
        ->assertJsonPath('data.is_active', true)
        ->assertJsonPath('data.balances', ['pokok' => 100000, 'wajib' => 25000, 'sukarela' => 0])
        ->assertJsonPath('data.rates.wajib', 25000)
        ->assertJsonCount(3, 'data.months')
        ->assertJsonPath('data.months.0.value', $bulanIni->toDateString())
        ->assertJsonPath('data.months.0.paid', false)
        ->assertJsonPath('data.months.1.paid', true)
        ->assertJsonPath('data.months.2.paid', false);
});
