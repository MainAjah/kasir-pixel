import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { HD_ICON_KEYS } from '../../components/hd2d/product-icon';
import { SPRITES } from './assets';
import { FLOOR_OBSTACLES } from './critter-floor';
import {
    DECOR,
    DECOR_GUTTER,
    DECOR_ICON_PX,
    DECOR_NUDGE,
    DECOR_SIZE,
    STALL_ZOMBIE_COLUMNS,
    billboardYaw,
    decorAnchor,
    decorAtlasLayout,
    decorEmptyIcons,
    decorGeometry,
    decorHost,
    decorIconUrl,
    decorIcons,
    decorIndex,
    decorVisible,
} from './decor';
import { CAMERA, STALL, TEXELS_PER_UNIT, projectNdc } from './layout';

/*
 * Tahap H: dekor barang dagangan di atas properti adegan (login, Beranda, lab).
 */

const camera = CAMERA.position;
const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), 'utf8');

/** Titik tengah bawah ikon di bidang papan alasnya (tanpa dorongan ke kamera). */
function onHostPlane(item: (typeof DECOR)[number]): [number, number, number] {
    const host = decorHost(item.host);
    const [w, h] = SPRITES[host.key].size;
    const yaw = billboardYaw(host.x, host.z, camera);
    const dx = (item.px[0] - w / 2) / TEXELS_PER_UNIT;

    return [
        host.x + Math.cos(yaw) * dx,
        (host.y ?? 0) + (h - item.px[1]) / TEXELS_PER_UNIT,
        host.z - Math.sin(yaw) * dx,
    ];
}

describe('dekor barang dagangan (Tahap H)', () => {
    it('ikon dekor adalah ikon HD-2D yang ada di public/assets/hd2d/ikon', () => {
        for (const icon of decorIcons()) {
            expect(HD_ICON_KEYS).toContain(icon);
            expect(
                existsSync(
                    new URL(
                        `../../../../public${decorIconUrl(icon)}`,
                        import.meta.url,
                    ),
                ),
            ).toBe(true);
        }
    });

    it('alas dekor ada di adegan; meja lapak memakai id STALL', () => {
        for (const item of DECOR) {
            expect(() => decorHost(item.host)).not.toThrow();
        }

        expect(DECOR.some((item) => item.host === STALL.id)).toBe(true);
    });

    it('kerapatan piksel sama dengan properti: 1 piksel ikon = 1 texel (32 per satuan)', () => {
        expect(DECOR_SIZE).toBe(DECOR_ICON_PX / TEXELS_PER_UNIT);

        const { positions } = decorGeometry(DECOR, camera);

        DECOR.forEach((_, i) => {
            const p = (j: number) =>
                [0, 1, 2].map((k) => positions[i * 12 + j * 3 + k]);
            const width = Math.hypot(p(1)[0] - p(0)[0], p(1)[2] - p(0)[2]);
            const height = p(2)[1] - p(0)[1];
            expect(width).toBeCloseTo(DECOR_SIZE, 5);
            expect(height).toBeCloseTo(DECOR_SIZE, 5);
        });
    });

    it('tiap ikon berdiri di dalam sprite alasnya (tengah bawah di dalam gambar alas)', () => {
        for (const item of DECOR) {
            const host = decorHost(item.host);
            const [w, h] = SPRITES[host.key].size;
            expect(item.px[0] - DECOR_ICON_PX / 2).toBeGreaterThanOrEqual(0);
            expect(item.px[0] + DECOR_ICON_PX / 2).toBeLessThanOrEqual(w);
            expect(item.px[1]).toBeGreaterThan(0);
            expect(item.px[1]).toBeLessThan(h);
        }
    });

    it('ikon di meja lapak tidak menutupi zombie (di luar kolom badan zombie)', () => {
        const onStall = DECOR.filter((item) => item.host === STALL.id);
        expect(onStall.length).toBeGreaterThan(0);

        for (const item of onStall) {
            const left = item.px[0] - DECOR_ICON_PX / 2;
            const right = item.px[0] + DECOR_ICON_PX / 2;
            expect(
                right <= STALL_ZOMBIE_COLUMNS[0] ||
                    left >= STALL_ZOMBIE_COLUMNS[1],
            ).toBe(true);
        }
    });

    it('di layar, ikon tepat di titik sprite alasnya (dorongan ke kamera tidak menggeser)', () => {
        for (const aspect of [16 / 9, 4 / 3, 390 / 844]) {
            for (const item of DECOR) {
                const a = projectNdc(onHostPlane(item), aspect);
                const b = projectNdc(decorAnchor(item, camera), aspect);
                expect(b[0]).toBeCloseTo(a[0], 6);
                expect(b[1]).toBeCloseTo(a[1], 6);
            }
        }
    });

    it('ikon sedikit di depan bidang alasnya dan menghadap kamera', () => {
        const { normals } = decorGeometry(DECOR, camera);
        const dist = (p: readonly number[]) =>
            Math.hypot(...camera.map((c, k) => c - p[k]));

        DECOR.forEach((item, i) => {
            const anchor = decorAnchor(item, camera);
            expect(dist(onHostPlane(item)) - dist(anchor)).toBeCloseTo(
                DECOR_NUDGE,
                6,
            );

            const toCam = camera.map((c, k) => c - anchor[k]);
            const n = [0, 1, 2].map((k) => normals[i * 12 + k]);
            const facing =
                (n[0] * toCam[0] + n[2] * toCam[2]) /
                Math.hypot(toCam[0], toCam[2]);
            expect(facing).toBeCloseTo(1, 6);
        });
    });

    it('dekor bukan penghalang greepy: tidak di lantai dan tidak ada di daftar tapak', () => {
        const obstacleIds = FLOOR_OBSTACLES.map((o) => o.id);

        for (const item of DECOR) {
            expect(decorAnchor(item, camera)[1]).toBeGreaterThan(0.3);
            expect(item.id.startsWith('dekor-')).toBe(true);
            expect(obstacleIds).not.toContain(item.id);
        }
    });

    it('satu atlas: sel tidak bertumpuk, celah 2 px, UV tepat di tepi sel', () => {
        const icons = decorIcons();
        const atlas = decorAtlasLayout(icons);
        const xs = icons
            .map((icon) => atlas.cells[icon].x)
            .sort((a, b) => a - b);
        xs.slice(1).forEach((x, i) =>
            expect(x - xs[i]).toBe(DECOR_ICON_PX + DECOR_GUTTER),
        );
        expect(atlas.height).toBe(DECOR_ICON_PX + 2 * DECOR_GUTTER);

        const { uvs } = decorGeometry(DECOR, camera);
        DECOR.forEach((item, i) => {
            const cell = atlas.cells[item.icon];
            expect(uvs[i * 8] * atlas.width).toBeCloseTo(cell.x, 4);
            expect(uvs[i * 8 + 2] * atlas.width).toBeCloseTo(
                cell.x + DECOR_ICON_PX,
                4,
            );
            expect((1 - uvs[i * 8 + 5]) * atlas.height).toBeCloseTo(cell.y, 4);
        });
        expect([...uvs].every((v) => v >= 0 && v <= 1)).toBe(true);
    });

    it('indeks: enam per persegi; barang habis jadi segitiga kosong dengan panjang tetap', () => {
        const all = decorIndex(DECOR);
        expect(all).toHaveLength(DECOR.length * 6);

        const hidden = decorIndex(DECOR, new Set([DECOR[0].icon]));
        expect(hidden).toHaveLength(all.length);
        expect(new Set(hidden.slice(0, 6)).size).toBe(1);
        expect(hidden.slice(6)).toEqual(all.slice(6));
    });

    it('tingkat mutu 0 sampai 3 dengan dekor, tingkat 4 tanpa dekor', () => {
        expect(
            ([0, 1, 2, 3] as const).every((tier) => decorVisible(tier)),
        ).toBe(true);
        expect(decorVisible(4)).toBe(false);
    });

    it('rak mengikuti stok: dikosongkan hanya bila semua barang yang cocok habis', () => {
        const iconOf = (name: string) =>
            name.toLowerCase().startsWith('kecap')
                ? 'kecap'
                : name.toLowerCase().startsWith('telur')
                  ? 'telur'
                  : null;

        expect(
            decorEmptyIcons(
                [
                    { name: 'Kecap manis', stock: 0 },
                    { name: 'Kecap asin', stock: -1 },
                    { name: 'Telur ayam', stock: 0 },
                    { name: 'Telur bebek', stock: 5 },
                ],
                iconOf,
            ),
        ).toEqual(['kecap']);
        // Tanpa barang yang cocok: tetap tampil (hiasan saja).
        expect(decorEmptyIcons([{ name: 'Lampu', stock: 0 }], iconOf)).toEqual(
            [],
        );
    });

    it('Beranda memakai katalog kasir yang sudah dimuat (tanpa kueri baru)', () => {
        const beranda = read('../../components/hd2d/beranda/kasir.tsx');
        expect(beranda).toContain('scene?.setDecorEmpty(');
        expect(beranda).toContain('decorEmptyIcons(catalog, hdIconKey)');
        // Hanya daftar dekor ringan (tanpa impor), bukan modul adegan.
        expect(beranda).toContain("from '@/hd2d/scene/decor-items'");
        expect(read('./decor-items.ts')).not.toMatch(/^import /m);
    });

    it('gerak dikurangi: perubahan rak menggambar ulang satu bingkai adegan diam', () => {
        const scene = read('./hd2d-scene.ts');
        const body = scene.slice(
            scene.indexOf('setDecorEmpty(icons'),
            scene.indexOf('setCritterSpace('),
        );
        expect(body).toContain('this.applyDecorEmpty();');
        expect(body).toContain('this.loop.invalidate();');
    });
});
