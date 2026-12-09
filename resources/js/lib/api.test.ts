import { describe, expect, it } from 'vite-plus/test';
import {
    pageQuery,
    readApiError,
    toFormData,
    toPageLinks,
    withQuery,
} from './api';
import { formatBulan, formatTanggal, formatWaktu } from './format';

describe('pembantu REST API (Tahap 11)', () => {
    it('422 membawa galat pertama tiap isian dan pesan server', () => {
        const e = readApiError(422, {
            message: 'Tanggal akhir tidak valid.',
            errors: { sampai: ['Tanggal akhir tidak valid.', 'lain'] },
        });

        expect(e.status).toBe(422);
        expect(e.message).toBe('Tanggal akhir tidak valid.');
        expect(e.errors).toEqual({ sampai: 'Tanggal akhir tidak valid.' });
    });

    it('401, 419, 500, dan gagal jaringan memakai pesan bawaan', () => {
        expect(readApiError(401, { message: 'Unauthenticated.' }).message).toBe(
            'Sesi login berakhir. Silakan masuk lagi.',
        );
        expect(readApiError(419, { message: 'CSRF' }).message).toContain(
            'kedaluwarsa',
        );
        expect(readApiError(500, { message: 'SQLSTATE...' }).message).toBe(
            'Terjadi galat di server. Coba lagi.',
        );
        expect(readApiError(0, null).message).toContain('menghubungi server');
    });

    it('403 memakai pesan server bila ada', () => {
        expect(readApiError(403, { message: 'Khusus admin.' }).message).toBe(
            'Khusus admin.',
        );
        expect(readApiError(403, null).message).toBe(
            'Anda tidak berhak membuka data ini.',
        );
    });

    it('withQuery membuang nilai kosong', () => {
        expect(withQuery('/api/v1/laporan', {})).toBe('/api/v1/laporan');
        expect(
            withQuery('/api/v1/laporan', {
                periode: 'rentang',
                dari: '2026-11-01',
                kasir: null,
                cari: '',
            }),
        ).toBe('/api/v1/laporan?periode=rentang&dari=2026-11-01');
        expect(withQuery('/a?x=1', { y: 2 })).toBe('/a?x=1&y=2');
    });

    it('pageQuery membaca query alamat halaman', () => {
        expect(pageQuery('/laporan/penjualan')).toEqual({});
        expect(pageQuery('/laporan/penjualan?periode=7-hari&kasir=3')).toEqual({
            periode: '7-hari',
            kasir: '3',
        });
    });

    it('toPageLinks mengganti alamat API dengan alamat halaman web', () => {
        const links = toPageLinks(
            [
                { url: null, label: '&laquo; Previous', active: false },
                {
                    url: 'http://kasir.test/api/v1/produk?cari=mi&page=2',
                    label: '2',
                    active: false,
                },
            ],
            '/inventaris/produk?cari=mi&status=menipis',
        );

        expect(links[0].url).toBeNull();
        expect(links[1].url).toBe(
            '/inventaris/produk?cari=mi&status=menipis&page=2',
        );
    });

    it('toFormData memakai nama isian gaya PHP untuk unggah gambar (11B)', () => {
        const image = new Blob(['png'], { type: 'image/png' });
        const form = toFormData({
            sku: 'BR-001',
            category_id: null,
            min_stock: 5,
            is_active: true,
            units: [
                { id: null, name: 'pcs', is_base: true },
                { name: 'dus', is_base: false },
            ],
            image,
            lewati: undefined,
        });

        expect(form.get('sku')).toBe('BR-001');
        expect(form.get('category_id')).toBe('');
        expect(form.get('min_stock')).toBe('5');
        expect(form.get('is_active')).toBe('1');
        expect(form.get('units[0][id]')).toBe('');
        expect(form.get('units[0][name]')).toBe('pcs');
        expect(form.get('units[0][is_base]')).toBe('1');
        expect(form.get('units[1][is_base]')).toBe('0');
        expect(form.get('image')).toBeInstanceOf(Blob);
        expect(form.has('lewati')).toBe(false);
    });
});

describe('formatWaktu (11B)', () => {
    it('waktu API WIB menjadi tanggal/bulan/tahun jam:menit', () => {
        expect(formatWaktu('2026-11-21 10:05:33')).toBe('21/11/2026 10:05');
        expect(formatWaktu('2026-11-21T03:00')).toBe('21/11/2026 03:00');
        expect(formatWaktu(null)).toBe('-');
    });
});

describe('formatTanggal dan formatBulan (11D)', () => {
    it('tanggal dan bulan API menjadi format tampilan lama', () => {
        expect(formatTanggal('2026-11-21')).toBe('21/11/2026');
        expect(formatTanggal(null)).toBe('-');
        expect(formatBulan('2026-11')).toBe('11/2026');
        expect(formatBulan('2026-11-01')).toBe('11/2026');
        expect(formatBulan(null)).toBeNull();
    });
});
