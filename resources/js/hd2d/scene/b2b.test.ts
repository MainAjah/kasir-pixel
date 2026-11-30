import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { FrameStats } from '@/diorama/three/perf';
import { CRITTER_SPRITE, fallbackCritter } from './assets';
import {
    CRITTER_PATH,
    CRITTER_PX,
    CRITTER_SIT,
    Critter,
    pathAt,
    samplePath,
} from './critter';
import {
    CAMERA,
    DRIP_SOURCES,
    GROUND,
    LAMPS,
    PROPS,
    PUDDLES,
    STALL,
    TEXELS_PER_UNIT,
    bulbPosition,
    projectNdc,
    spriteWorldSize,
    towardCamera,
} from './layout';
import {
    BIG_DROP_CHANCE,
    DRIP_RATE,
    FOLLOW_UP_CHANCE,
    dropGlow,
    fallTime,
    horizonDrift,
    motionSettings,
    nextDripDelay,
} from './logic';
import { SKY } from './palette';
import { cloudStripMatrix, edgeMask, spillStreakMatrix } from './pixel-art';
import { LADDER, MAX_TIER, QualityLadder, tierSettings } from './quality';
import * as shaders from './shaders';
import { DROP_SHADER, PUDDLE_SHADER } from './shaders';
import {
    RIPPLE_LIFE,
    RippleBuffer,
    isWet,
    puddleMask,
    stoneHeight,
    wetRatio,
} from './water';

const css = readFileSync(
    new URL('../../../css/hd2d.css', import.meta.url),
    'utf8',
);

/** Panel kasir pada 1366×768 (lihat KasirPreview di lab dan rencana B4). */
const PANELS_1366 = [
    // Dialog penjaga kiri bawah: x 16…536, y 620…752.
    { x0: 16, x1: 536, y0: 620, y1: 752 },
    // Panel kanan: x 930…1350, y 16…752.
    { x0: 930, x1: 1350, y0: 16, y1: 752 },
];

const toScreen = (p: readonly [number, number, number]) => {
    const [nx, ny] = projectNdc(p, 1366 / 768);

    return [(nx + 1) * 683, (1 - ny) * 384] as const;
};

const underPanel = (sx: number, sy: number) =>
    PANELS_1366.some(
        (r) => sx >= r.x0 && sx <= r.x1 && sy >= r.y0 && sy <= r.y1,
    );

/** Luminansi tiruan batu: pola papan catur 8 texel (terang/gelap). */
const fakeStones = () => {
    const values = new Float32Array(256 * 256);

    for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
            values[y * 256 + x] = ((x >> 3) + (y >> 3)) % 2 ? 0.6 : 0.2;
        }
    }

    return { width: 256, height: 256, values };
};

describe('langit dan latar cadangan (B2b)', () => {
    it('gradasi indigo → ungu → oranye, cadangan CSS memakai warna yang sama', () => {
        for (const color of [SKY.top, SKY.mid, SKY.low, SKY.horizon]) {
            expect(css.toLowerCase()).toContain(color);
        }
    });

    it('cakrawala bergeser sangat pelan', () => {
        expect(horizonDrift(0, 140)).toBe(0);
        expect(horizonDrift(70, 140)).toBeCloseTo(1);
        expect(horizonDrift(1, 140)).toBeLessThan(0.001);
    });

    it('awan bisa diulang mendatar dan tepi bawahnya oranye', () => {
        const m = cloudStripMatrix(3, 64, 24, 0.6);
        const colors = new Set(m.pixels.filter(Boolean));

        expect(colors).toContain('#f4a070');
        // Kolom pertama dan terakhir menyambung (derau berkala): sama-sama terisi di baris tengah.
        const filledAt = (x: number) =>
            Array.from(
                { length: 24 },
                (_, y) => m.pixels[y * 64 + x] !== null,
            ).filter(Boolean).length;
        expect(Math.abs(filledAt(0) - filledAt(63))).toBeLessThanOrEqual(6);
    });

    it('gerak dikurangi menghentikan awan, tetesan (dan riak), dan hewan', () => {
        const reduced = motionSettings(true);

        expect([reduced.clouds, reduced.drips, reduced.critter]).toEqual([
            false,
            false,
            false,
        ]);
    });
});

describe('jalan basah dan kilau tumpah', () => {
    it('peta kilau: tepi batu terang berkilau penuh, celah hampir tidak', () => {
        const stones = fakeStones();
        const mask = edgeMask(stones.values, 256, 256);

        // Texel di tepi kotak terang (x = 8) berkilau, tengah kotak gelap tidak.
        expect(mask[4 * 256 + 8]).toBe(255);
        expect(mask[4 * 256 + 3]).toBeLessThan(40);
    });

    it('garis kilau: terang di dekat lampu, pudar ke arah kamera, 32 texel per satuan', () => {
        const m = spillStreakMatrix(22, 134);
        const rowFill = (y: number) =>
            Array.from({ length: 22 }, (_, x) => m.pixels[y * 22 + x]).filter(
                Boolean,
            ).length;

        expect(rowFill(2)).toBeGreaterThan(rowFill(120));
        expect(m.pixels).toContain('#ffffff');
    });
});

describe('genangan', () => {
    it('di depan lapak dan di bawah lampu kiri, tidak di bawah panel kasir (1366×768)', () => {
        const front = PUDDLES.find((p) => p.id === 'depan-lapak')!;

        expect(Math.abs(front.x - STALL.x)).toBeLessThan(1);
        expect(front.z).toBeGreaterThan(STALL.z);

        for (const p of PUDDLES) {
            const [sx, sy] = toScreen([p.x, 0, p.z]);

            expect(underPanel(sx, sy), p.id).toBe(false);
            expect(sy, p.id).toBeLessThan(768);
        }

        const lamp = LAMPS.find((l) => l.id === 'lampu-kiri')!;
        expect(
            PUDDLES.some((p) => Math.hypot(p.x - lamp.x, p.z - lamp.z) < 2),
        ).toBe(true);
    });

    it('bentuk mengikuti batu: tepi tidak elips mulus, tetap sebagian besar air', () => {
        const stones = fakeStones();
        const mask = puddleMask(PUDDLES[0], stones);
        const flat = puddleMask(PUDDLES[0], null);

        expect(mask.width).toBe(Math.round(PUDDLES[0].w * TEXELS_PER_UNIT));
        expect(wetRatio(mask)).toBeGreaterThan(0.3);
        expect(wetRatio(mask)).toBeLessThan(0.95);
        // Batu terang menyisakan "pulau" kering yang tidak ada pada bentuk datar.
        expect(Array.from(mask.data)).not.toEqual(Array.from(flat.data));
        expect(
            stoneHeight(stones, GROUND.x0 + 0.01, GROUND.z1 - 0.01),
        ).toBeGreaterThan(0);
    });

    it('cek basah dan buffer riak berputar', () => {
        const masks = PUDDLES.map((p) => puddleMask(p, null));
        const p = PUDDLES[0];

        expect(isWet(masks, p.x, p.z)).toBe(true);
        expect(isWet(masks, p.x, p.z - 5)).toBe(false);

        const ripples = new RippleBuffer();
        for (let i = 0; i < 20; i++) {
            ripples.add(i, 0, 10);
        }
        expect(ripples.active(10.5)).toBe(16);
        expect(ripples.active(10 + RIPPLE_LIFE + 0.1)).toBe(0);
    });

    it('shader genangan berpiksel dan memakai buffer pantulan + riak', () => {
        const f = PUDDLE_SHADER.fragmentShader;

        expect(f).toContain('floor(vWorld.xz * 32.0)');
        expect(f).toContain('reflectionMap');
        expect(f).toContain('ripples[i]');
        expect(f).toContain(`RIPPLE_LIFE ${RIPPLE_LIFE}`);
    });
});

describe('tetesan sehabis hujan (tanpa hujan turun)', () => {
    it('tidak ada lagi gerimis: shader dan tingkat hujan sudah dihapus', () => {
        expect(Object.keys(shaders)).not.toContain('RAIN_SHADER');
        expect(Object.keys(DRIP_RATE)).toEqual(['mati', 'ringan', 'normal']);
    });

    it('tiga tingkat tetesan: Mati, Ringan (bawaan), Normal', () => {
        expect(DRIP_RATE.mati).toBe(0);
        expect(DRIP_RATE.ringan).toBe(1);
        expect(DRIP_RATE.normal).toBeGreaterThan(DRIP_RATE.ringan);
        // Mati: tidak pernah menetes.
        expect(nextDripDelay([2, 4], 0, 0.5, 0.9)).toBe(Infinity);
        // Normal lebih rapat daripada Ringan untuk acakan yang sama.
        expect(nextDripDelay([2, 4], DRIP_RATE.normal, 0.5, 0.9)).toBeLessThan(
            nextDripDelay([2, 4], DRIP_RATE.ringan, 0.5, 0.9),
        );
        // Sesekali tetes susulan cepat (irama tidak teratur).
        expect(
            nextDripDelay([2, 4], 1, 0.5, FOLLOW_UP_CHANCE / 2),
        ).toBeLessThan(1);
    });

    it('irama tiap sumber acak dan tidak serempak', () => {
        let a = 0.11;
        const next = () => {
            a = (a * 9301 + 0.4927) % 1;

            return a;
        };
        const delays = Array.from({ length: 12 }, () =>
            nextDripDelay([3, 7], 1, next(), next()),
        );

        expect(new Set(delays.map((d) => d.toFixed(2))).size).toBeGreaterThan(
            8,
        );
    });

    it('tetesan besar sesekali, berkilau saat dekat lampu', () => {
        const lamp = bulbPosition(LAMPS[0]);

        expect(BIG_DROP_CHANCE).toBeGreaterThan(0.05);
        expect(BIG_DROP_CHANCE).toBeLessThan(0.3);
        expect(dropGlow(lamp, [lamp])).toBeGreaterThan(1);
        expect(dropGlow([lamp[0] + 10, lamp[1], lamp[2]], [lamp])).toBeLessThan(
            0.05,
        );
        expect(DROP_SHADER.vertexShader).toContain('attribute float glow');
    });

    it('sumber: kanopi, atap, lampu, sesekali daun tanaman dan tepi tong (jarang)', () => {
        const ids = DRIP_SOURCES.map((s) => s.id);

        expect(ids.some((id) => id.startsWith('daun-'))).toBe(true);
        expect(ids).toContain('tepi-tong');

        for (const s of DRIP_SOURCES) {
            expect(s.every[0]).toBeGreaterThan(1);
            expect(s.position[1]).toBeGreaterThan(0.5);
        }

        // Daun dan tong lebih jarang daripada kanopi.
        const canopy = DRIP_SOURCES.find((s) => s.id.startsWith('kanopi'))!;
        const barrel = DRIP_SOURCES.find((s) => s.id === 'tepi-tong')!;
        expect(barrel.every[0]).toBeGreaterThan(canopy.every[0]);
    });

    it('tetesan dari kanopi jatuh ke genangan depan lapak; dari atap dan lampu juga ada', () => {
        const masks = PUDDLES.map((p) => puddleMask(p, null));
        const canopy = DRIP_SOURCES.filter((s) => s.id.startsWith('kanopi'));

        expect(canopy.length).toBeGreaterThanOrEqual(2);
        expect(
            canopy.some((s) => isWet(masks, s.position[0], s.position[2])),
        ).toBe(true);
        expect(DRIP_SOURCES.some((s) => s.id.startsWith('atap'))).toBe(true);
        expect(DRIP_SOURCES.some((s) => s.id.includes('lampu'))).toBe(true);
        expect(fallTime(4.9)).toBeCloseTo(1);
    });

    it('titik yang dimajukan ke arah kamera tetap di titik layar yang sama', () => {
        const p = [STALL.x, 2.5, STALL.z] as const;
        const q = towardCamera(p, 0.75);
        const [ax, ay] = projectNdc(p, 16 / 9);
        const [bx, by] = projectNdc(q, 16 / 9);

        expect(bx).toBeCloseTo(ax, 5);
        expect(by).toBeCloseTo(ay, 5);
        expect(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])).toBeCloseTo(
            0.75,
        );
    });
});

describe('greepy', () => {
    it('sprite 40×41 px = 32 texel per satuan, sama dengan properti', () => {
        expect(CRITTER_PX).toEqual([40, 41]);
        expect([...CRITTER_SPRITE.size]).toEqual([40, 41]);
        expect(spriteWorldSize('tong')[0] * TEXELS_PER_UNIT).toBeCloseTo(52);
        expect(fallbackCritter().pixels.filter(Boolean).length).toBeGreaterThan(
            100,
        );
    });

    it('jalur di sisi kiri: tidak melewati lapak, tiang lampu, atau celah tengah antarpanel', () => {
        const path = samplePath();
        const stallHalf = spriteWorldSize('mejaLapak')[0] / 2;
        const lamp = LAMPS.find((l) => l.id === 'lampu-kiri')!;
        const bench = PROPS.find((p) => p.id === 'bangku')!;
        const benchHalf = spriteWorldSize('bangku', bench.scale)[0] / 2;

        for (const [x, z] of path.points) {
            expect(x).toBeLessThan(STALL.x - stallHalf - 1.5);
            expect(x).toBeLessThan(-3.5);
            expect(Math.hypot(x - lamp.x, z - lamp.z)).toBeGreaterThan(0.7);
            expect(
                Math.abs(z - bench.z) > 0.6 ||
                    Math.abs(x - bench.x) > benchHalf + 0.3,
            ).toBe(true);
            expect(z).toBeGreaterThan(GROUND.z0);
        }

        expect(CRITTER_PATH.length).toBeGreaterThan(8);
        expect(path.length).toBeGreaterThan(10);
    });

    it('aset tambahan A+ di tanah tidak menghalangi jalur dan pos duduk greepy', () => {
        const path = samplePath();
        const extras = PROPS.filter(
            (p) =>
                p.y === undefined &&
                [
                    'tong-air-hujan',
                    'ember',
                    'payung',
                    'papan-petunjuk',
                    'pot-kecil',
                    'pagar',
                ].includes(p.id),
        );

        expect(extras).toHaveLength(6);

        for (const p of extras) {
            const half = spriteWorldSize(p.key, p.scale)[0] / 2;

            for (const [x, z] of [...path.points, CRITTER_SIT]) {
                expect(
                    Math.abs(x - p.x) > half + 0.3 || Math.abs(z - p.z) > 0.6,
                    `${p.id} di (${x.toFixed(1)}, ${z.toFixed(1)})`,
                ).toBe(true);
            }
        }
    });

    it('jalur melewati dua genangan (memercik) dan pos duduk terlihat', () => {
        const masks = PUDDLES.map((p) => puddleMask(p, null));
        const path = samplePath();
        const wetIds = new Set(
            path.points
                .filter(([x, z]) => isWet(masks, x, z))
                .map(
                    ([x, z]) =>
                        PUDDLES.find((p) => isWet([puddleMask(p, null)], x, z))!
                            .id,
                ),
        );

        expect(wetIds.size).toBeGreaterThanOrEqual(2);
        const [sx, sy] = toScreen([CRITTER_SIT[0], 0, CRITTER_SIT[1]]);
        expect(underPanel(sx, sy)).toBe(false);
    });

    it('berlari, memercik di genangan, lalu mengibas setelah keluar', () => {
        const masks = PUDDLES.map((p) => puddleMask(p, null));
        const critter = new Critter(5);
        const states = new Set<string>();
        let splashes = 0;

        for (let i = 0; i < 30 * 60; i++) {
            const { pose, events } = critter.update(1 / 30, {
                motion: true,
                isWet: (x, z) => isWet(masks, x, z),
            });
            states.add(pose.state);
            splashes += events.length;
            expect(Number.isFinite(pose.x) && Number.isFinite(pose.z)).toBe(
                true,
            );
            expect(pose.y).toBeGreaterThanOrEqual(0);
        }

        expect(splashes).toBeGreaterThan(0);
        expect(states.has('lari')).toBe(true);
        expect(states.has('kibas')).toBe(true);
        expect(
            [...states].some(
                (s) =>
                    s === 'diam' ||
                    s === 'duduk' ||
                    s === 'kejar' ||
                    s === 'lompat',
            ),
        ).toBe(true);
    });

    it('reactToCheckout: melompat dan berputar senang, lalu kembali berlari', () => {
        const critter = new Critter(1);
        const ctx = { motion: true, isWet: () => false };
        critter.reactToCheckout();
        let maxY = 0;
        let maxSpin = 0;

        for (let i = 0; i < 45; i++) {
            const { pose } = critter.update(1 / 30, ctx);
            maxY = Math.max(maxY, pose.y);
            maxSpin = Math.max(maxSpin, pose.spin);
        }

        expect(maxY).toBeGreaterThan(0.3);
        expect(maxSpin).toBeGreaterThan(Math.PI * 2);
        expect(critter.state).toBe('lari');
    });

    it('gerak dikurangi: duduk diam di satu tempat', () => {
        const critter = new Critter(2);
        const a = critter.update(1, { motion: false, isWet: () => false }).pose;
        const b = critter.update(1, { motion: false, isWet: () => false }).pose;

        expect(a).toEqual(b);
        expect(a.state).toBe('duduk');
        expect([a.x, a.z]).toEqual([...CRITTER_SIT]);
    });

    it('posisi jalur berputar mulus', () => {
        const path = samplePath();
        const a = pathAt(path, 0);
        const b = pathAt(path, path.length);

        expect(a.x).toBeCloseTo(b.x);
        expect(a.z).toBeCloseTo(b.z);
    });
});

describe('mutu otomatis (tanpa tombol)', () => {
    const feed = (stats: FrameStats, cpu: number, interval = 33) => {
        for (let i = 0; i < 60; i++) {
            stats.push({ interval, cpu });
        }
    };

    it('urutan turun: riak → pantulan → tetesan → post-processing', () => {
        expect(tierSettings(0)).toEqual({
            ripples: true,
            reflections: true,
            dripScale: 1,
            post: true,
            shadows: true,
        });
        expect(tierSettings(1).ripples).toBe(false);
        expect(tierSettings(1).reflections).toBe(true);
        expect(tierSettings(2).reflections).toBe(false);
        expect(tierSettings(2).dripScale).toBe(1);
        expect(tierSettings(3).dripScale).toBe(0.5);
        expect(tierSettings(3).post).toBe(true);
        expect(tierSettings(MAX_TIER).post).toBe(false);
    });

    it('turun bertahap saat berat, lalu cadangan bila tingkat 4 tetap berat', () => {
        const heavy = new FrameStats();
        feed(heavy, 40);
        const ladder = new QualityLadder(0);
        const tiers: number[] = [];
        let fallback = false;

        for (let t = 0; t <= 40; t += 0.5) {
            const s = ladder.update(t, heavy);
            tiers.push(s.tier);
            fallback ||= s.fallback;
        }

        expect(tiers.at(-1)).toBe(4);
        // Paling cepat satu langkah per 5 detik.
        expect(tiers.indexOf(1)).toBeGreaterThanOrEqual(6);
        expect(tiers.indexOf(2) - tiers.indexOf(1)).toBeGreaterThanOrEqual(10);
        expect(fallback).toBe(true);
    });

    it('tidak naik-turun berulang: naik hanya sesudah 30 detik ringan, terkunci bila berayun', () => {
        const heavy = new FrameStats();
        feed(heavy, 40);
        const light = new FrameStats();
        feed(light, 4);
        const ladder = new QualityLadder(0);
        let t = 0;

        for (; t <= 4; t += 0.5) {
            ladder.update(t, heavy);
        }

        expect(ladder.update(t, heavy).tier).toBe(1);

        // Ringan 20 detik: belum naik.
        let s = ladder.update(t, light);
        for (let k = 0; k < 40; k++) {
            t += 0.5;
            s = ladder.update(t, light);
        }
        expect(s.tier).toBe(1);

        // Ringan sampai > 30 detik: naik ke 0.
        for (let k = 0; k < 30; k++) {
            t += 0.5;
            s = ladder.update(t, light);
        }
        expect(s.tier).toBe(0);
        expect(LADDER.upAfter).toBe(30);

        // Berat lagi segera sesudah naik: turun dan terkunci.
        for (let k = 0; k < 14; k++) {
            t += 0.5;
            s = ladder.update(t, heavy);
        }
        expect(s.tier).toBe(1);
        expect(s.locked).toBe(true);

        // Lama ringan pun tidak naik lagi.
        for (let k = 0; k < 200; k++) {
            t += 0.5;
            s = ladder.update(t, light);
        }
        expect(s.tier).toBe(1);
    });
});

describe('lampu dan kamera tetap', () => {
    it('kamera dan lampu tidak berubah oleh B2b', () => {
        expect(CAMERA.fov).toBe(30);
        expect(LAMPS).toHaveLength(2);
        expect(bulbPosition(LAMPS[0])[1]).toBeGreaterThan(4.5);
    });
});
