import { describe, expect, it } from 'vite-plus/test';
import { errorPageText } from './galat-logic';

/* Tahap B7: teks halaman galat. Tidak ada detail teknis, tombol sesuai status masuk. */
describe('halaman galat', () => {
    it('tombol ke Beranda bila sudah masuk, ke halaman masuk bila tamu', () => {
        for (const status of [403, 404, 419, 429, 500, 503]) {
            expect(errorPageText({ status, masuk: true }).tombol).toEqual({
                href: '/dashboard',
                label: 'Kembali ke Beranda',
            });
            expect(errorPageText({ status, masuk: false }).tombol).toEqual({
                href: '/login',
                label: 'Ke halaman masuk',
            });
        }
    });

    it('status masuk tidak diketahui (alamat tanpa rute): tombol ke "/" yang mengalihkan', () => {
        expect(errorPageText({ status: 404, masuk: null }).tombol).toEqual({
            href: '/',
            label: 'Kembali ke halaman awal',
        });
    });

    it('429 menyebut lama tunggu bila diketahui', () => {
        expect(
            errorPageText({ status: 429, masuk: false, tunggu: 42 }).keterangan,
        ).toBe('Tunggu 42 detik sebelum mencoba lagi.');
        expect(
            errorPageText({ status: 429, masuk: false, tunggu: null })
                .keterangan,
        ).toBe('Tunggu sebentar sebelum mencoba lagi.');
    });

    it('tiap kode punya keterangan dan kalimat sendiri, kode lain jatuh ke galat server', () => {
        const texts = [403, 404, 419, 429, 500, 503].map((status) =>
            errorPageText({ status, masuk: true }),
        );

        expect(new Set(texts.map((t) => t.keterangan)).size).toBe(6);
        expect(new Set(texts.map((t) => t.kalimat)).size).toBe(6);
        expect(errorPageText({ status: 502, masuk: true })).toEqual(
            errorPageText({ status: 500, masuk: true }),
        );
    });
});
