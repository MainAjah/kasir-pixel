import { describe, expect, it } from 'vite-plus/test';
import {
    STORE_TIMEZONE,
    formatHeaderJam,
    formatHeaderTanggal,
    formatWaktu,
    storeHour,
    storeParts,
} from './format';

/*
 * Tahap Z: helper waktu toko. Semua masukan memakai offset eksplisit, jadi hasil
 * tes tidak bergantung pada zona waktu komputer yang menjalankannya.
 */
describe('zona toko', () => {
    it('WITA, sama dengan config app.display_timezone', () => {
        expect(STORE_TIMEZONE).toBe('Asia/Makassar');
    });
});

describe('formatWaktu: ISO 8601 dari API ke jam toko', () => {
    it.each([
        // Batas tengah malam WITA, dinyatakan dalam UTC.
        ['2026-12-01T15:59:00Z', '01/12/2026 23:59'],
        ['2026-12-01T16:00:00Z', '02/12/2026 00:00'],
        ['2026-12-01T16:30:00Z', '02/12/2026 00:30'],
        // Format yang dikirim server sejak Tahap Z.
        ['2026-12-02T00:10:00+08:00', '02/12/2026 00:10'],
        ['2026-12-01T23:59:59+08:00', '01/12/2026 23:59'],
        // Offset lain tetap dikonversi ke WITA.
        ['2026-12-01T23:30:00+07:00', '02/12/2026 00:30'],
        ['2026-12-02T00:10:00.123456+08:00', '02/12/2026 00:10'],
    ])('%s → %s', (value, expected) => {
        expect(formatWaktu(value)).toBe(expected);
    });

    it('tanpa offset dianggap sudah waktu toko (isian form, data lama)', () => {
        expect(formatWaktu('2026-11-21 10:05:33')).toBe('21/11/2026 10:05');
        expect(formatWaktu('2026-11-21T03:00')).toBe('21/11/2026 03:00');
    });

    it('kosong atau bukan waktu', () => {
        expect(formatWaktu(null)).toBe('-');
        expect(formatWaktu(undefined)).toBe('-');
        expect(formatWaktu('bukan waktu')).toBe('bukan waktu');
    });
});

describe('jam header dan bagian waktu dalam WITA', () => {
    const tengahMalamLewat = new Date('2026-12-01T16:30:00Z'); // 00.30 WITA, 2 Des

    it('tanggal dan jam header', () => {
        expect(formatHeaderTanggal(tengahMalamLewat)).toBe(
            'Rabu, 2 Desember 2026',
        );
        expect(formatHeaderJam(tengahMalamLewat)).toBe('00.30');
        expect(formatHeaderJam(new Date('2026-12-01T15:59:00Z'))).toBe('23.59');
        expect(formatHeaderTanggal(new Date('2026-12-01T15:59:00Z'))).toBe(
            'Selasa, 1 Desember 2026',
        );
    });

    it('storeParts dan storeHour', () => {
        expect(storeParts(tengahMalamLewat)).toEqual({
            year: '2026',
            month: '12',
            day: '02',
            hour: 0,
            minute: '30',
        });
        expect(storeHour(new Date('2026-12-01T16:00:00Z'))).toBe(0);
        expect(storeHour(new Date('2026-12-01T15:59:00Z'))).toBe(23);
    });
});
