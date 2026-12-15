<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\PermissionRegistrar;

/*
 * Revisi akhir butir 2 (15 Des 2026): migration data yang menghapus peran
 * bendahara. Database uji sudah melewati migration ini (peran belum ada saat
 * itu), jadi keadaan lama dibuat ulang di sini lalu up()/down() dipanggil
 * langsung.
 */

function migrasiBendahara(): object
{
    return require database_path('migrations/2026_12_15_000000_remove_bendahara_role.php');
}

/** Keadaan database pengembangan sebelum migration: dua akun bendahara. */
function keadaanLamaBendahara(): array
{
    RoleModel::create(['name' => 'bendahara', 'guard_name' => 'web']);
    app(PermissionRegistrar::class)->forgetCachedPermissions();

    return [
        'aktif' => User::factory()->create(['email' => 'bendahara@kasir.test'])->assignRole('bendahara'),
        'nonaktif' => User::factory()->create(['email' => 'uji11e@kasir.test', 'is_active' => false])->assignRole('bendahara'),
    ];
}

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    $this->admin = User::factory()->create()->assignRole('admin');
    $this->kasir = User::factory()->create()->assignRole('kasir');
});

test('up() menghapus peran bendahara dan meng-soft-delete kedua akunnya, akun lain utuh', function () {
    ['aktif' => $aktif, 'nonaktif' => $nonaktif] = keadaanLamaBendahara();

    migrasiBendahara()->up();

    expect(RoleModel::pluck('name')->sort()->values()->all())->toBe(['admin', 'kasir'])
        ->and(User::find($aktif->id))->toBeNull()
        ->and(User::find($nonaktif->id))->toBeNull()
        ->and(User::withTrashed()->find($aktif->id)->trashed())->toBeTrue()
        ->and(User::withTrashed()->find($nonaktif->id)->is_active)->toBeFalse()
        ->and(DB::table('model_has_roles')->whereIn('model_id', [$aktif->id, $nonaktif->id])->count())->toBe(0)
        ->and($this->admin->fresh()->getRoleNames()->all())->toBe(['admin'])
        ->and($this->kasir->fresh()->getRoleNames()->all())->toBe(['kasir'])
        ->and(User::count())->toBe(2);
});

test('akun bendahara yang dihapus migration tidak bisa masuk lagi', function () {
    keadaanLamaBendahara();
    migrasiBendahara()->up();

    $this->post(route('login.store'), ['email' => 'bendahara@kasir.test', 'password' => 'password']);

    $this->assertGuest();
});

test('down() memulihkan kedua akun beserta peran bendahara', function () {
    ['aktif' => $aktif, 'nonaktif' => $nonaktif] = keadaanLamaBendahara();
    $migrasi = migrasiBendahara();

    $migrasi->up();
    $migrasi->down();

    expect(RoleModel::where('name', 'bendahara')->where('guard_name', 'web')->exists())->toBeTrue()
        ->and(User::find($aktif->id)?->getRoleNames()->all())->toBe(['bendahara'])
        ->and(User::find($nonaktif->id)?->getRoleNames()->all())->toBe(['bendahara'])
        ->and(User::find($nonaktif->id)->is_active)->toBeFalse()
        ->and($this->kasir->fresh()->getRoleNames()->all())->toBe(['kasir']);
});

test('up() berhenti tanpa mengubah apa pun bila peran bendahara dipegang akun lain', function () {
    ['aktif' => $aktif] = keadaanLamaBendahara();
    $lain = User::factory()->create(['email' => 'lain@kasir.test'])->assignRole('bendahara');

    expect(fn () => migrasiBendahara()->up())->toThrow(RuntimeException::class, 'lain@kasir.test');

    expect(RoleModel::where('name', 'bendahara')->exists())->toBeTrue()
        ->and(User::find($aktif->id))->not->toBeNull()
        ->and($lain->fresh()->getRoleNames()->all())->toBe(['bendahara']);
});

test('database baru tanpa peran bendahara: up() tidak mengubah apa pun', function () {
    migrasiBendahara()->up();

    expect(RoleModel::pluck('name')->sort()->values()->all())->toBe(['admin', 'kasir'])
        ->and(User::count())->toBe(2);
});
