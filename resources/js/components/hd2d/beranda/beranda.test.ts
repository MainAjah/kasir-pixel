import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    CRITTER_SETTLE_MS,
    berandaSceneShift,
    critterRecalc,
    stallSpan,
} from './scene-logic';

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

describe('hitung ulang jalur greepy ditunda (Tahap G3)', () => {
    const FRAME = 16;
    let calls: string[];
    let recalc: ReturnType<typeof critterRecalc>;

    beforeEach(() => {
        vi.useFakeTimers();
        calls = [];
        recalc = critterRecalc(
            () => calls.push('hitung'),
            () => calls.push('sembunyi'),
            [1366, 768],
        );
    });

    afterEach(() => {
        recalc.cancel();
        vi.useRealTimers();
    });

    it(`jendela ditarik: greepy langsung disembunyikan, jalur dihitung sekali ${CRITTER_SETTLE_MS} ms setelah ukuran tenang`, () => {
        // 24 bingkai jendela ditarik dari 1366 ke 1200 px; tiap bingkai
        // `resize` jendela lalu ResizeObserver isi halaman (ukuran sama).
        for (let i = 1; i <= 24; i++) {
            const width = Math.round(1366 - (166 * i) / 24);
            recalc.change(width, 768);
            recalc.change(width, 768);
            vi.advanceTimersByTime(FRAME);
        }

        expect(calls).toEqual(['sembunyi']);

        vi.advanceTimersByTime(CRITTER_SETTLE_MS - FRAME - 1);
        expect(calls).toEqual(['sembunyi']);

        vi.advanceTimersByTime(1);
        expect(calls).toEqual(['sembunyi', 'hitung']);

        vi.advanceTimersByTime(1000);
        expect(calls).toEqual(['sembunyi', 'hitung']);
    });

    it('jendela dimaksimalkan sekali: tetap disembunyikan dulu, lalu dihitung sekali', () => {
        recalc.change(1920, 1080);
        expect(calls).toEqual(['sembunyi']);

        vi.advanceTimersByTime(CRITTER_SETTLE_MS);
        expect(calls).toEqual(['sembunyi', 'hitung']);
    });

    it('kotak kasir dimuat (tata letak berubah sekali, jendela tetap): langsung dihitung, tanpa disembunyikan', () => {
        recalc.change(1366, 768);
        expect(calls).toEqual(['hitung']);

        vi.advanceTimersByTime(1000);
        expect(calls).toEqual(['hitung']);
    });

    it('menu samping beranimasi 200 ms: dihitung langsung, lalu disembunyikan sampai menu diam dan dihitung sekali lagi', () => {
        for (let t = 0; t <= 200; t += FRAME) {
            recalc.change(1366, 768);
            vi.advanceTimersByTime(FRAME);
        }

        expect(calls).toEqual(['hitung', 'sembunyi']);

        vi.advanceTimersByTime(CRITTER_SETTLE_MS);
        expect(calls).toEqual(['hitung', 'sembunyi', 'hitung']);
    });

    it('tata letak berubah saat jendela masih ditarik: tetap menunggu tenang', () => {
        recalc.change(1300, 768);
        vi.advanceTimersByTime(CRITTER_SETTLE_MS - 1);
        recalc.change(1300, 768);
        vi.advanceTimersByTime(CRITTER_SETTLE_MS - 1);
        expect(calls).toEqual(['sembunyi']);

        vi.advanceTimersByTime(1);
        expect(calls).toEqual(['sembunyi', 'hitung']);
    });

    it('perubahan baru setelah tenang mulai dari awal', () => {
        recalc.change(1300, 768);
        vi.advanceTimersByTime(CRITTER_SETTLE_MS);
        recalc.change(1300, 768);
        vi.advanceTimersByTime(CRITTER_SETTLE_MS);
        recalc.change(1200, 768);
        vi.advanceTimersByTime(CRITTER_SETTLE_MS);

        expect(calls).toEqual([
            'sembunyi',
            'hitung',
            'hitung',
            'sembunyi',
            'hitung',
        ]);
    });

    it('adegan dibuang selama menunggu: tidak dihitung lagi', () => {
        recalc.change(1200, 768);
        recalc.cancel();
        vi.advanceTimersByTime(1000);

        expect(calls).toEqual(['sembunyi']);
    });

    it('Beranda memakai penjadwal untuk ResizeObserver dan resize jendela; adegan menyembunyikan greepy saat kanvas berubah ukuran', () => {
        const beranda = readFileSync(
            new URL('./scene.tsx', import.meta.url),
            'utf8',
        );
        const scene = readFileSync(
            new URL('../../../hd2d/scene/hd2d-scene.ts', import.meta.url),
            'utf8',
        );

        expect(beranda).toContain(
            'critterRecalc(apply, () => scene.holdCritter()',
        );
        expect(beranda).toContain('new ResizeObserver(onChange)');
        expect(beranda).toContain(
            "window.addEventListener('resize', onChange)",
        );
        expect(beranda).toContain('recalc.cancel();');
        expect(beranda).not.toContain('new ResizeObserver(apply)');
        expect(scene).toMatch(/if \(resized\) \{\s+this\.holdCritter\(\);/);
        expect(scene).toMatch(
            /if \(this\.critterHeld\) \{\s+return;\s+\}\s+const route = critterRoute/,
        );
    });
});
