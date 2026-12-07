import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
    hasChanges,
    itemsSummary,
    mergeLiveSales,
    nextCursor,
    POLL_SECONDS,
} from './feed-logic';
import type { LiveSale } from './feed-logic';
import { POST_ORDER, POSTS } from './posts';
import { berandaSceneShift, stallSpan } from './scene-logic';

const sale = (number: string, total = 1000) => ({
    number,
    total,
    items: [{ name: 'Air mineral', unit: 'botol', qty: 1 }],
});

describe('polling Beranda', () => {
    it('jeda 5 detik seperti Beranda lama', () => {
        expect(POLL_SECONDS).toBe(5);
    });

    it('kursor hanya maju', () => {
        expect(nextCursor({ sale: 10, void: 3 }, { sale: 8, void: 5 })).toEqual(
            { sale: 10, void: 5 },
        );
    });

    it('ada perubahan bila ada penjualan atau pembatalan baru', () => {
        expect(hasChanges({ sales: [], voids: [] })).toBe(false);
        expect(hasChanges({ sales: [sale('A')], voids: [] })).toBe(true);
        expect(
            hasChanges({ sales: [], voids: [{ number: 'A', total: 1 }] }),
        ).toBe(true);
    });
});

describe('daftar penjualan langsung', () => {
    it('terbaru di atas, paling banyak lima, tanpa ganda', () => {
        let live: LiveSale[] = [];

        live = mergeLiveSales(live, {
            sales: [sale('INV-1'), sale('INV-2')],
            voids: [],
        });
        expect(live.map((s) => s.number)).toEqual(['INV-2', 'INV-1']);

        live = mergeLiveSales(live, {
            sales: [
                sale('INV-2'),
                sale('INV-3'),
                sale('INV-4'),
                sale('INV-5'),
                sale('INV-6'),
            ],
            voids: [],
        });
        expect(live.map((s) => s.number)).toEqual([
            'INV-6',
            'INV-5',
            'INV-4',
            'INV-3',
            'INV-2',
        ]);
    });

    it('pembatalan menandai baris yang sudah ada dan yang datang bersamaan', () => {
        let live = mergeLiveSales([], { sales: [sale('INV-1')], voids: [] });

        live = mergeLiveSales(live, {
            sales: [sale('INV-2')],
            voids: [
                { number: 'INV-1', total: 1000 },
                { number: 'INV-2', total: 1000 },
            ],
        });

        expect(live.map((s) => [s.number, s.voided])).toEqual([
            ['INV-2', true],
            ['INV-1', true],
        ]);
    });

    it('ringkasan isi belanja', () => {
        expect(itemsSummary([])).toBe('Tanpa barang');
        expect(
            itemsSummary([
                { name: 'Air mineral', unit: 'botol', qty: 2 },
                { name: 'Biskuit kelapa', unit: 'bungkus', qty: 1 },
                { name: 'Cokelat', unit: 'batang', qty: 1 },
                { name: 'Keripik', unit: 'bungkus', qty: 3 },
            ]),
        ).toBe('Air mineral ×2, Biskuit kelapa ×1 +2 lagi');
    });
});

describe('pos Beranda', () => {
    it('dua pos, label dan sapaan sama dengan Beranda lama', () => {
        expect(POST_ORDER).toEqual(['kasir', 'inventaris']);
        expect(POSTS.kasir.subtitle).toBe('Penjualan dan Transaksi');
        expect(POSTS.inventaris.guardName).toBe('Petugas Inventaris');
    });
});

describe('geseran adegan Beranda', () => {
    it('lapak sudah terlihat di ruang terbuka: tanpa geseran (1920×1080)', () => {
        const stall = stallSpan(1920, 1080);

        expect(
            berandaSceneShift({
                width: 1920,
                height: 1080,
                left: 292,
                right: stall.right + 100,
            }),
        ).toBe(0);
    });

    it('lapak tertutup panel: digeser ke kiri sampai 24 px dari panel (1366×768)', () => {
        const room = { width: 1366, height: 768, left: 292, right: 590 };
        const shift = berandaSceneShift(room);
        const stall = stallSpan(1366, 768);

        expect(shift).toBeGreaterThan(0);
        expect(Math.round(stall.right - shift)).toBe(590 - 24);
        expect(stall.left - shift).toBeGreaterThanOrEqual(292);
    });

    it('ruang terlalu sempit untuk lapak utuh: lapak di tengah ruang', () => {
        const room = { width: 1366, height: 768, left: 330, right: 560 };
        const shift = berandaSceneShift(room);
        const stall = stallSpan(1366, 768);
        const center = (stall.left + stall.right) / 2 - shift;

        expect(center).toBeCloseTo((330 + 560 - 24) / 2, 0);
    });

    it('panel menumpuk penuh (HP, tablet): tanpa geseran', () => {
        expect(
            berandaSceneShift({ width: 390, height: 844, left: 16, right: 16 }),
        ).toBe(0);
        expect(
            berandaSceneShift({
                width: 1024,
                height: 768,
                left: 292,
                right: 300,
            }),
        ).toBe(0);
    });
});

describe('halaman Beranda', () => {
    const page = readFileSync(
        new URL('../../../pages/dashboard.tsx', import.meta.url),
        'utf8',
    );
    const imports = [...page.matchAll(/from '([^']+)'/g)].map((m) => m[1]);

    it('tidak memakai mesin diorama lama', () => {
        expect(
            imports.filter((i) => /diorama|components\/beranda\//.test(i)),
        ).toEqual([]);
    });

    it('adegan dipasang lewat latar Beranda, kerangka tidak memasang gambar buram', () => {
        expect(page).toContain('<BerandaScene />');
        expect(page).toContain("'adegan'");
    });
});
