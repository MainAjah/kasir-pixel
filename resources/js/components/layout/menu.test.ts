import { describe, expect, it } from 'vite-plus/test';
import { activeLink, menuFor } from './menu';

const titles = (roles: string[]) =>
    menuFor(roles).map((g) => [g.title, (g.items ?? []).map((i) => i.title)]);

describe('menu samping (5E-1)', () => {
    it('admin melihat semua grup (grup Kasir dihapus: kasir di Beranda)', () => {
        expect(titles(['admin']).map(([t]) => t)).toEqual([
            'Beranda',
            'Inventaris',
            'Laporan',
            'Anggota',
            'Admin',
        ]);
    });

    it('form tambah produk dibuka lewat Produk', () => {
        expect(
            activeLink(menuFor(['admin']), '/produk/baru')?.link?.title,
        ).toBe('Produk');
    });

    it('kasir hanya Beranda dan Produk di Inventaris', () => {
        expect(titles(['kasir'])).toEqual([
            ['Beranda', []],
            ['Inventaris', ['Produk']],
        ]);
    });

    it('bendahara hanya Beranda dan Anggota', () => {
        expect(titles(['bendahara'])).toEqual([
            ['Beranda', []],
            ['Anggota', []],
        ]);
    });

    it('Beranda, Inventaris, dan Laporan memakai ikon gambar pemilik', () => {
        const images = Object.fromEntries(
            menuFor(['admin']).map((g) => [g.title, g.image ?? null]),
        );

        expect(images.Beranda).toMatch(/beranda\.png/);
        expect(images.Inventaris).toMatch(/inventaris\.png/);
        expect(images.Laporan).toMatch(/laporan\.png/);
        expect(images.Anggota).toBeNull();
        expect(images.Admin).toBeNull();
    });

    it('tautan aktif memakai awalan jalur terpanjang', () => {
        const menu = menuFor(['admin']);

        expect(activeLink(menu, '/produk/3/ubah')?.link?.title).toBe('Produk');
        // Riwayat dan struk kasir tidak punya grup menu lagi.
        expect(activeLink(menu, '/kasir/penjualan')).toBeNull();
        expect(activeLink(menu, '/anggota/5')?.group.title).toBe('Anggota');
        expect(activeLink(menu, '/settings/profile')).toBeNull();

        // Tab Stok Keluar (5E-2) menyalakan grup Inventaris tanpa sub-menu.
        const keluar = activeLink(menu, '/stok-keluar');
        expect(keluar?.group.title).toBe('Inventaris');
        expect(keluar?.link).toBeNull();
    });
});
