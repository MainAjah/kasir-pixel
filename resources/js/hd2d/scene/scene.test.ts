import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import {
    ALL_ASSET_URLS,
    SPRITES,
    TEXTURES,
    fallbackSprite,
    fallbackTexture,
    shade,
} from './assets';
import type { SpriteKey, TextureKey } from './assets';
import {
    ALL_PLACEMENTS,
    CAMERA,
    CANOPY_BOTTOM_PX,
    COUNTER_TOP_PX,
    STALL_BACK_BAND,
    STALL_BACK_DEPTH,
    FACADE,
    GROUND,
    LAMPS,
    STALL,
    ZOMBIE,
    bulbPosition,
    facadeFrontAt,
    focusPoint,
    projectNdc,
    spriteWorldSize,
} from './layout';
import {
    MAX_PIXEL_RATIO,
    approach,
    cappedPixelRatio,
    flashLevel,
    focusLine,
    lampFlicker,
    motionSettings,
    parallaxTarget,
    seededRandom,
    tiltStep,
} from './logic';
import { tierSettings } from './quality';
import {
    moonMatrix,
    shopWindowMatrix,
    starPoints,
    townMatrices,
} from './pixel-art';
import { CLAMP_SHADER, GRADE_SHADER } from './shaders';

const publicFile = (url: string) =>
    new URL(`../../../../public${url}`, import.meta.url);

/** Lebar dan tinggi PNG dari kepala IHDR. */
const pngSize = (url: string): [number, number] => {
    const b = readFileSync(publicFile(url));

    return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

describe('aset HD-2D untuk adegan (Tahap B2)', () => {
    it('semua berkas ada dan ukurannya sama dengan konfigurasi', () => {
        for (const url of ALL_ASSET_URLS) {
            expect(existsSync(publicFile(url)), url).toBe(true);
        }

        for (const slot of [
            ...Object.values(TEXTURES),
            ...Object.values(SPRITES),
        ]) {
            expect(pngSize(slot.url), slot.url).toEqual([...slot.size]);
        }
    });

    it('cadangan dari kode ada untuk setiap slot dan bergaris luar', () => {
        for (const key of Object.keys(SPRITES) as SpriteKey[]) {
            const m = fallbackSprite(key);
            const filled = m.pixels.filter(Boolean).length;

            expect(m.width).toBeGreaterThan(3);
            expect(filled, key).toBeGreaterThan(m.pixels.length * 0.15);
            expect(m.pixels).toContain('#1a1408');
        }

        for (const key of Object.keys(TEXTURES) as TextureKey[]) {
            const t = fallbackTexture(key);

            expect([t.width, t.height]).toEqual([32, 32]);
            expect(t.pixels.every(Boolean)).toBe(true);
        }

        expect(shade('#808080', 0.5)).toBe('#404040');
    });
});

describe('tata letak adegan luar ruangan', () => {
    it('semua properti di atas jalan dan di depan fasad', () => {
        for (const p of ALL_PLACEMENTS) {
            expect(p.x, p.id).toBeGreaterThan(GROUND.x0);
            expect(p.x, p.id).toBeLessThan(GROUND.x1);
            expect(p.z, p.id).toBeGreaterThan(facadeFrontAt(p.x));
            expect(p.z, p.id).toBeGreaterThan(GROUND.z0);
            expect(p.z, p.id).toBeLessThan(GROUND.z1);
        }
    });

    it('zombie di antara lapisan belakang dan depan meja, kepala di bawah kanopi', () => {
        const [, top] = focusPoint();
        const zombieHeight = (41 / 32) * ZOMBIE.scale + ZOMBIE.lift;
        const [, stallH] = spriteWorldSize('mejaLapak');
        const canopyBottom = stallH - CANOPY_BOTTOM_PX / 32;

        expect(ZOMBIE.z).toBeLessThan(STALL.z);
        expect(ZOMBIE.z).toBeGreaterThan(STALL.z - STALL_BACK_DEPTH);
        expect(Math.abs(ZOMBIE.x - STALL.x)).toBeLessThan(0.5);
        expect(top).toBeGreaterThan(1.2);
        expect(top).toBeLessThan(2);
        // Kepala dan bahu terlihat di atas meja; paling banyak ujung kepala
        // tersentuh rumbai kanopi (kanopi di depan zombie).
        expect(zombieHeight).toBeGreaterThan(top + 0.9);
        expect(zombieHeight).toBeLessThan(canopyBottom + 0.3);
        // Pita belakang ada di antara kanopi dan permukaan meja.
        expect(STALL_BACK_BAND[0]).toBeGreaterThan(CANOPY_BOTTOM_PX);
        expect(STALL_BACK_BAND[1]).toBeLessThanOrEqual(COUNTER_TOP_PX);
    });

    it('bola lampu tinggi di atas jalan, satu lampu di tiap sisi meja', () => {
        for (const lamp of LAMPS) {
            expect(bulbPosition(lamp)[1]).toBeGreaterThan(4.5);
        }

        expect(LAMPS.some((l) => l.x < STALL.x)).toBe(true);
        expect(LAMPS.some((l) => l.x > STALL.x)).toBe(true);
    });

    it('aset tambahan A+: kotak bunga di bawah jendela atas, lampion di bawah lisplang', () => {
        const byId = (id: string) => ALL_PLACEMENTS.find((p) => p.id === id)!;
        const main = FACADE.volumes[0];

        for (const [id, windowId] of [
            ['kotak-bunga-kiri', 'atas-kiri'],
            ['kotak-bunga-tengah', 'atas-tengah'],
        ] as const) {
            const box = byId(id);
            const win = FACADE.windows.find((w) => w.id === windowId)!;
            const [, h] = spriteWorldSize(box.key, box.scale);

            expect(box.x).toBeCloseTo(win.x);
            // Bunga menutupi sedikit bagian bawah jendela, kotaknya di bawah ambang.
            expect(box.y!).toBeLessThan(win.y);
            expect(box.y! + h).toBeGreaterThan(win.y);
            expect(box.y! + h).toBeLessThan(win.y + win.height / 2);
        }

        const lantern = byId('lampion');
        const [lw, lh] = spriteWorldSize(lantern.key, lantern.scale);

        expect(lantern.y! + lh).toBeLessThan(main.height);
        // Di antara dua jendela atas, tidak menutupi keduanya.
        expect(lantern.x - lw / 2).toBeGreaterThan(-5.6 + 1.7 / 2);
        expect(lantern.x + lw / 2).toBeLessThan(-1.2 - 1.7 / 2);

        // Setiap slot sprite tambahan dipakai: berdiri di adegan atau etalase.
        const used = new Set(ALL_PLACEMENTS.map((p) => p.key));

        for (const key of Object.keys(SPRITES) as SpriteKey[]) {
            expect(used.has(key) || key === 'etalase', key).toBe(true);
        }

        // Yang tidak dipantulkan tidak boleh berbayangan (peta bayangan bisa
        // diperbarui saat kamera cermin merender, tanpa lapisan 1).
        for (const p of ALL_PLACEMENTS.filter((q) => q.reflect === false)) {
            expect(p.shadow, p.id).toBeFalsy();
        }

        // Etalase muat di jendela toko pada 32 texel per satuan.
        const shop = FACADE.windows.find((w) => w.shop)!;
        expect(SPRITES.etalase.size[0]).toBeLessThanOrEqual(shop.width * 32);
        expect(SPRITES.etalase.size[1]).toBeLessThanOrEqual(shop.height * 32);
    });

    it('ukuran sprite mengikuti 32 texel per satuan', () => {
        expect(spriteWorldSize('mejaLapak')).toEqual([117 / 32, 127 / 32]);
        expect(spriteWorldSize('tong', 2)[0]).toBeCloseTo((52 / 32) * 2);
    });

    it('meja lapak, lampu, dan fasad terlihat di layar 16:9, 4:3, dan 16:10', () => {
        for (const aspect of [16 / 9, 4 / 3, 16 / 10]) {
            const [fx, fy] = projectNdc(focusPoint(), aspect);

            expect(Math.abs(fx), `aspek ${aspect}`).toBeLessThan(0.3);
            expect(fy).toBeGreaterThan(-0.6);
            expect(fy).toBeLessThan(0.1);

            for (const lamp of LAMPS) {
                const [lx, ly] = projectNdc(bulbPosition(lamp), aspect);

                expect(Math.abs(lx), lamp.id).toBeLessThan(1);
                expect(Math.abs(ly), lamp.id).toBeLessThan(1);
            }

            // Tepi bawah atap terlihat; puncaknya boleh terpotong bingkai.
            const [, eave] = projectNdc(
                [0, FACADE.roof.eaveY, FACADE.front],
                aspect,
            );
            expect(eave).toBeLessThan(0.98);
        }

        expect(CAMERA.fov).toBe(30);
    });
});

describe('logika adegan', () => {
    it('pixelRatio paling besar 1,5', () => {
        expect(MAX_PIXEL_RATIO).toBe(1.5);
        expect(cappedPixelRatio(2)).toBe(1.5);
        expect(cappedPixelRatio(1.25)).toBe(1.25);
        expect(cappedPixelRatio(undefined)).toBe(1);
        expect(cappedPixelRatio(Number.NaN)).toBe(1);
    });

    it('mode Ringan (tingkat 4) tanpa post-processing dan bayangan', () => {
        expect(tierSettings(4)).toMatchObject({ post: false, shadows: false });
        expect(tierSettings(0)).toMatchObject({ post: true, shadows: true });
    });

    it('gerak dikurangi mematikan semua gerak hiasan', () => {
        const reduced = motionSettings(true);

        expect(Object.values(reduced).every((v) => !v)).toBe(true);
        expect(motionSettings(false).parallax).toBe(true);
        expect(motionSettings(false, false).parallax).toBe(false);
        expect(parallaxTarget(1, -1, false)).toEqual({ x: 0, y: 0 });
        expect(parallaxTarget(5, -5, true)).toEqual({ x: 0.6, y: -0.25 });
    });

    it('kedip lampu halus, berbenih, dan terbatas', () => {
        const values = Array.from({ length: 600 }, (_, i) =>
            lampFlicker(i / 30, 3),
        );

        expect(Math.min(...values)).toBeGreaterThanOrEqual(0.85);
        expect(Math.max(...values)).toBeLessThanOrEqual(1.15);
        expect(lampFlicker(2.5, 3)).toBe(lampFlicker(2.5, 3));
        expect(lampFlicker(2.5, 3)).not.toBe(lampFlicker(2.5, 4));
    });

    it('garis fokus tilt-shift dari NDC dan langkah blur', () => {
        expect(focusLine(0)).toBe(0.5);
        expect(focusLine(-1)).toBe(0.05);
        expect(focusLine(Number.NaN)).toBe(0.4);
        expect(tiltStep(3, 1500)).toBeCloseTo(0.002);
        expect(tiltStep(3, 0)).toBe(0);
    });

    it('pegas kamera, acak berbenih, dan kilatan transaksi', () => {
        expect(approach(0, 1, 0.25, 0.25)).toBeCloseTo(0.5);
        expect(approach(0, 1, 1, 0)).toBe(1);

        const a = seededRandom(9);
        const b = seededRandom(9);
        expect([a(), a()]).toEqual([b(), b()]);

        expect(flashLevel(-0.1)).toBe(0);
        expect(flashLevel(0.06)).toBeCloseTo(1);
        expect(flashLevel(0.3)).toBeGreaterThan(0);
        expect(flashLevel(0.5)).toBe(0);
    });
});

describe('gambar piksel dari kode', () => {
    it('bulan sabit: ada piksel menyala, sisi kanan tergigit', () => {
        const moon = moonMatrix();
        const lit = (x: number, y: number) =>
            moon.pixels[y * moon.width + x] !== null;

        expect(moon.pixels.filter(Boolean).length).toBeGreaterThan(40);
        expect(lit(3, 12)).toBe(true);
        expect(lit(18, 9)).toBe(false);
    });

    it('etalase dan kota jauh berbenih; lapisan jendela kota hanya cahaya', () => {
        expect(shopWindowMatrix()).toEqual(shopWindowMatrix());
        const { silhouette, lights } = townMatrices();

        expect([silhouette.width, silhouette.height]).toEqual([320, 48]);
        expect(new Set(lights.pixels.filter(Boolean))).toEqual(
            new Set(['#ffd27a']),
        );
        expect(starPoints(10)).toEqual(starPoints(10));
        expect(starPoints(50).every((s) => s.y > 0.3)).toBe(true);
    });
});

describe('shader pass', () => {
    it('clamp membatasi nilai dan membuang NaN sebelum bloom', () => {
        // Cek bit, bukan isnan(): kompiler D3D (ANGLE) boleh membuang isnan().
        expect(CLAMP_SHADER.fragmentShader).toContain('floatBitsToUint');
        expect(CLAMP_SHADER.fragmentShader).not.toContain('isnan(');
        expect(CLAMP_SHADER.fragmentShader).toContain('clamp(');
        expect(CLAMP_SHADER.uniforms.maxValue.value).toBeGreaterThan(1);
    });

    it('grading punya saturasi, vinyet, grain, dan kilatan', () => {
        for (const u of ['saturation', 'vignette', 'grain', 'flash', 'time']) {
            expect(GRADE_SHADER.uniforms).toHaveProperty(u);
        }
    });
});
