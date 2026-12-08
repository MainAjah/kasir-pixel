import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { berandaSceneShift, stallSpan } from './scene-logic';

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
        expect(page).toContain('<BerandaScene');
        expect(page).toContain("'adegan'");
    });
});
