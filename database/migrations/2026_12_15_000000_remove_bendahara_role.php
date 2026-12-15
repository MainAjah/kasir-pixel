<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\PermissionRegistrar;

/**
 * Revisi akhir butir 2 (15 Des 2026, disetujui pemilik): peran bendahara
 * dihapus. Hanya data yang berubah, struktur tabel tetap.
 *
 * up(): dua akun bendahara di-soft-delete (tidak bisa masuk dan tidak tampil di
 * halaman Pengguna), lalu peran `bendahara` dan semua kaitannya dihapus.
 * Bila peran itu dipegang akun lain di luar dua akun yang disetujui, migration
 * berhenti tanpa mengubah apa pun, agar tidak ada akun yang ikut terhapus tanpa
 * persetujuan.
 *
 * down(): peran dibuat lagi, dan kedua akun dipulihkan beserta perannya.
 */
return new class extends Migration
{
    private const ROLE = 'bendahara';

    private const GUARD = 'web';

    /** Akun yang memegang peran bendahara saat diperiksa (15 Des 2026). */
    private const ACCOUNTS = ['bendahara@kasir.test', 'uji11e@kasir.test'];

    public function up(): void
    {
        DB::transaction(function () {
            $roleId = $this->roleId();

            if ($roleId === null) {
                return;
            }

            $holders = DB::table('model_has_roles')
                ->join('users', 'users.id', '=', 'model_has_roles.model_id')
                ->where('model_has_roles.role_id', $roleId)
                ->where('model_has_roles.model_type', (new User)->getMorphClass())
                ->pluck('users.email', 'users.id');

            $others = $holders->diff(self::ACCOUNTS);

            if ($others->isNotEmpty()) {
                throw new RuntimeException(
                    'Peran bendahara masih dipegang akun lain: '.$others->implode(', ')
                    .'. Ganti perannya lewat halaman Pengguna atau Hak akses dulu. Tidak ada data yang diubah.'
                );
            }

            DB::table('users')
                ->whereIn('id', $holders->keys())
                ->whereNull('deleted_at')
                ->update(['deleted_at' => now()]);

            DB::table('model_has_roles')->where('role_id', $roleId)->delete();
            DB::table('role_has_permissions')->where('role_id', $roleId)->delete();
            DB::table('roles')->where('id', $roleId)->delete();
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        DB::transaction(function () {
            $roleId = $this->roleId() ?? DB::table('roles')->insertGetId([
                'name' => self::ROLE,
                'guard_name' => self::GUARD,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $ids = DB::table('users')->whereIn('email', self::ACCOUNTS)->pluck('id');

            DB::table('users')->whereIn('id', $ids)->update(['deleted_at' => null]);

            foreach ($ids as $id) {
                DB::table('model_has_roles')->insertOrIgnore([
                    'role_id' => $roleId,
                    'model_type' => (new User)->getMorphClass(),
                    'model_id' => $id,
                ]);
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    private function roleId(): ?int
    {
        $id = DB::table('roles')->where('name', self::ROLE)->where('guard_name', self::GUARD)->value('id');

        return $id === null ? null : (int) $id;
    }
};
