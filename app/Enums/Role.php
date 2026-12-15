<?php

namespace App\Enums;

/**
 * Dua peran versi tugas: admin dan kasir. Peran bendahara dihapus di revisi
 * akhir (15 Des 2026) bersama anggota dan simpanan; migration
 * 2026_12_15_000000_remove_bendahara_role menghapusnya dari database.
 */
enum Role: string
{
    case Admin = 'admin';
    case Kasir = 'kasir';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Kasir => 'Kasir',
        };
    }
}
