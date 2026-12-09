<?php

namespace App\Support;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use DateTimeInterface;

/**
 * Satu sumber waktu toko (Tahap Z): zona waktu bisnis WITA (Asia/Makassar, UTC+8).
 *
 * - Penyimpanan tetap UTC (config app.timezone). Zona toko hanya dipakai untuk
 *   tanggal bisnis: tanggal di nomor nota/SP/BM, batas hari laporan dan riwayat,
 *   tanggal bergabung/keluar anggota, bulan simpanan wajib, dan tampilan.
 * - Batas hari dihitung di zona toko, lalu dikonversi ke UTC untuk kueri.
 * - Waktu di REST API selalu ISO 8601 dengan offset zona toko, misalnya
 *   "2026-12-02T00:30:00+08:00".
 */
final class StoreTime
{
    /** Nama zona waktu toko, dari config app.display_timezone (bawaan Asia/Makassar). */
    public static function tz(): string
    {
        return (string) config('app.display_timezone');
    }

    /** Sekarang, dalam zona toko. */
    public static function now(): CarbonImmutable
    {
        return CarbonImmutable::now(self::tz());
    }

    /** Waktu yang sama, dinyatakan di zona toko. */
    public static function local(DateTimeInterface $at): CarbonImmutable
    {
        return CarbonImmutable::instance($at)->setTimezone(self::tz());
    }

    /** Waktu yang sama, dinyatakan di zona penyimpanan (UTC) untuk kueri. */
    public static function storage(DateTimeInterface $at): CarbonImmutable
    {
        return CarbonImmutable::instance($at)->setTimezone((string) config('app.timezone'));
    }

    /** Format waktu REST API: ISO 8601 dengan offset zona toko; null tetap null. */
    public static function iso(?DateTimeInterface $at): ?string
    {
        return $at === null ? null : self::local($at)->toIso8601String();
    }

    /** Tanggal toko (Y-m-d) dari suatu waktu, bawaan sekarang. */
    public static function date(?DateTimeInterface $at = null): string
    {
        return ($at === null ? self::now() : self::local($at))->format('Y-m-d');
    }

    /** Kode tanggal untuk nomor dokumen (Ymd, zona toko), bawaan sekarang. */
    public static function dateCode(?DateTimeInterface $at = null): string
    {
        return ($at === null ? self::now() : self::local($at))->format('Ymd');
    }

    /**
     * Teks tanggal/waktu dari pengguna (misalnya "2026-12-02 00:10" dari form)
     * dibaca sebagai waktu toko, kecuali teks itu membawa offset sendiri.
     */
    public static function parse(string $value): CarbonImmutable
    {
        return CarbonImmutable::parse($value, self::tz());
    }

    /**
     * Batas satu hari toko dalam UTC: [00.00.00, 23.59.59.999999].
     *
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    public static function dayRangeUtc(CarbonInterface|string $day): array
    {
        $start = (is_string($day) ? self::parse($day) : self::local($day))->startOfDay();

        return [self::storage($start), self::storage($start->endOfDay())];
    }
}
