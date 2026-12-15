import { describe, expect, it } from 'vite-plus/test';
import {
    CRITTER_VIEW,
    berandaFrames,
    berandaSceneShift,
    stallSpan,
} from '@/components/hd2d/beranda/scene-logic';
import {
    STALL_PANEL_MARGIN,
    STALL_SPAN_NDC_Y,
    kasirShiftFrame,
    kasirViewFrame,
} from '@/components/hd2d/kasir-logic';
import type { ViewFrame } from './hd2d-scene';
import {
    CRITTER_LOOP,
    CRITTER_MAX_LIFT,
    CRITTER_MIN_PATH,
    CRITTER_SAFE_MARGIN,
    CRITTER_SIT,
    Critter,
    RUN,
    critterScreenBox,
    critterVisibility,
    longestRun,
    pathAt,
    sampleLine,
} from './critter';
import type {
    CanvasFrame,
    CritterContext,
    CritterPose,
    ScreenRect,
} from './critter';
import {
    CRITTER_ROOMY,
    FLOOR_OBSTACLES,
    FOOT_GAP,
    LOOP_CLEAR,
    ZOMBIE_VISIBLE,
    clearOfFeet,
    critterRoute,
    floorCheck,
    pickCritterFrame,
} from './critter-floor';
import type { CritterSpace } from './critter-floor';
import { CAMERA, ZOMBIE, projectNdc } from './layout';

/*
 * Tahap G2: jalur greepy di Beranda dari lantai yang terbuka. Ukuran kotak
 * di bawah terukur di Playwright (14 Des 2026, admin, Beranda kasir):
 * [kiri, atas, kanan, bawah] px. Isi halaman selalu mulai 66 px (kepala
 * halaman); menu samping terbuka 272 px, terlipat 60 px.
 */

type Rect4 = readonly [number, number, number, number];
type Layout = {
    width: number;
    height: number;
    /** Tepi kiri isi halaman (kanan menu samping). */
    left: number;
    panel: Rect4;
    guard: Rect4;
    /** Kotak kasir di samping (absolut); false = bertumpuk. */
    side: boolean;
};

const HEADER = 66;

const LAYOUTS: Record<string, Layout> = {
    '768×1024 buka': {
        width: 768,
        height: 1024,
        left: 272,
        panel: [292, 175, 748, 1008],
        guard: [292, 78, 748, 167],
        side: false,
    },
    '900×700 buka': {
        width: 900,
        height: 700,
        left: 272,
        panel: [292, 175, 880, 684],
        guard: [292, 78, 880, 167],
        side: false,
    },
    '1024×768 buka': {
        width: 1024,
        height: 768,
        left: 272,
        panel: [539, 78, 1004, 752],
        guard: [292, 579, 515, 752],
        side: true,
    },
    '1200×800 buka': {
        width: 1200,
        height: 800,
        left: 272,
        panel: [672, 78, 1180, 784],
        guard: [292, 658, 648, 784],
        side: true,
    },
    '1280×720 buka': {
        width: 1280,
        height: 720,
        left: 272,
        panel: [733, 78, 1260, 704],
        guard: [292, 578, 709, 704],
        side: true,
    },
    '1366×768 buka': {
        width: 1366,
        height: 768,
        left: 272,
        panel: [799, 78, 1346, 752],
        guard: [292, 626, 712, 752],
        side: true,
    },
    '1600×900 buka': {
        width: 1600,
        height: 900,
        left: 272,
        panel: [976, 78, 1580, 884],
        guard: [292, 758, 712, 884],
        side: true,
    },
    '1920×1080 buka': {
        width: 1920,
        height: 1080,
        left: 272,
        panel: [1260, 78, 1900, 1064],
        guard: [292, 938, 712, 1064],
        side: true,
    },
    '2560×1440 buka': {
        width: 2560,
        height: 1440,
        left: 272,
        panel: [1900, 78, 2540, 1424],
        guard: [292, 1298, 712, 1424],
        side: true,
    },
    '768×1024 lipat': {
        width: 768,
        height: 1024,
        left: 60,
        panel: [344, 78, 748, 1008],
        guard: [80, 859, 320, 1008],
        side: true,
    },
    '900×700 lipat': {
        width: 900,
        height: 700,
        left: 60,
        panel: [444, 78, 880, 684],
        guard: [80, 535, 420, 684],
        side: true,
    },
    '1024×768 lipat': {
        width: 1024,
        height: 768,
        left: 60,
        panel: [539, 78, 1004, 752],
        guard: [80, 626, 500, 752],
        side: true,
    },
    '1200×800 lipat': {
        width: 1200,
        height: 800,
        left: 60,
        panel: [672, 78, 1180, 784],
        guard: [80, 658, 500, 784],
        side: true,
    },
    '1280×720 lipat': {
        width: 1280,
        height: 720,
        left: 60,
        panel: [733, 78, 1260, 704],
        guard: [80, 578, 500, 704],
        side: true,
    },
    '1366×768 lipat': {
        width: 1366,
        height: 768,
        left: 60,
        panel: [799, 78, 1346, 752],
        guard: [80, 626, 500, 752],
        side: true,
    },
    '1600×900 lipat': {
        width: 1600,
        height: 900,
        left: 60,
        panel: [976, 78, 1580, 884],
        guard: [80, 758, 500, 884],
        side: true,
    },
    '1920×1080 lipat': {
        width: 1920,
        height: 1080,
        left: 60,
        panel: [1260, 78, 1900, 1064],
        guard: [80, 938, 500, 1064],
        side: true,
    },
    '2560×1440 lipat': {
        width: 2560,
        height: 1440,
        left: 60,
        panel: [1900, 78, 2540, 1424],
        guard: [80, 1298, 500, 1424],
        side: true,
    },
    '390×844': {
        width: 390,
        height: 844,
        left: 0,
        panel: [16, 305, 374, 828],
        guard: [16, 217, 374, 297],
        side: false,
    },
};

const rect = ([left, top, right, bottom]: Rect4): ScreenRect => ({
    left,
    top,
    right,
    bottom,
});

/** Calon bingkai seperti `measureFrames` di beranda/scene.tsx. */
function framesFor(l: Layout, guard: boolean): (ViewFrame | null)[] {
    if (l.width >= 768) {
        return l.side
            ? berandaFrames({
                  width: l.width,
                  height: l.height,
                  left: l.left,
                  top: HEADER,
                  right: l.panel[0],
              })
            : [null];
    }

    return [
        kasirViewFrame(
            l.width,
            guard ? Math.min(l.panel[1], l.guard[1]) : l.panel[1],
        ),
    ];
}

/** Ruang terbuka seperti `measureCritterSpace` di beranda/scene.tsx. */
function spaceFor(l: Layout, guard: boolean): CritterSpace {
    return {
        bounds: { left: l.left, top: HEADER, right: l.width, bottom: l.height },
        blocked: guard ? [rect(l.panel), rect(l.guard)] : [rect(l.panel)],
    };
}

/** Bingkai dan jalur yang dipakai adegan (sama dengan `setCritterSpace`). */
function resolve(l: Layout, guard: boolean) {
    const frames = framesFor(l, guard);
    const space = spaceFor(l, guard);
    const whole = { x: 0, y: 0, width: l.width, height: l.height };
    const index =
        frames.length > 1
            ? pickCritterFrame(
                  frames.map((f) => f ?? whole),
                  space,
              ).index
            : 0;
    const frame: CanvasFrame = frames[index] ?? whole;

    return { frames, index, frame, space, route: critterRoute(frame, space) };
}

const STEP = 1 / 30;
const DRY: CritterContext = { motion: true, isWet: () => false };

function simulate(critter: Critter, seconds: number): CritterPose[] {
    const poses: CritterPose[] = [];

    for (let i = 0; i < seconds / STEP; i++) {
        poses.push(critter.update(STEP, DRY).pose);
    }

    return poses;
}

const overlaps = (a: ScreenRect, b: ScreenRect) =>
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top;

/** Bagian zombie yang terlihat di atas meja (dihitung lewat `projectNdc`). */
function zombieRect(frame: CanvasFrame): ScreenRect {
    const aspect = frame.width / frame.height;
    const a = Math.atan2(
        CAMERA.position[0] - ZOMBIE.x,
        CAMERA.position[2] - ZOMBIE.z,
    );
    const dx = Math.cos(a) * ZOMBIE_VISIBLE.halfWidth;
    const dz = -Math.sin(a) * ZOMBIE_VISIBLE.halfWidth;
    const pts = [ZOMBIE_VISIBLE.bottom, ZOMBIE_VISIBLE.top].flatMap((y) =>
        [-1, 1].map((k) => {
            const [nx, ny] = projectNdc(
                [ZOMBIE.x + k * dx, y, ZOMBIE.z + k * dz],
                aspect,
            );

            return [
                frame.x + ((nx + 1) / 2) * frame.width,
                frame.y + ((1 - ny) / 2) * frame.height,
            ];
        }),
    );

    return {
        left: Math.min(...pts.map((p) => p[0])),
        top: Math.min(...pts.map((p) => p[1])),
        right: Math.max(...pts.map((p) => p[0])),
        bottom: Math.max(...pts.map((p) => p[1])),
    };
}

/**
 * Hasil di tiap tata letak, dengan dialog penjaga tampil: panjang jalur
 * paling tidak `min` satuan, atau null = greepy disembunyikan (tidak ada
 * ruang, lihat PROGRESS.md Tahap G2).
 */
const EXPECTED: Record<string, number | null> = {
    // Menu terbuka di 768/900: isi halaman < 660 px, dialog dan kotak kasir
    // bertumpuk menutupi seluruh adegan.
    '768×1024 buka': null,
    '900×700 buka': null,
    // Lapak (272 px) lebih lebar dari ruang antara menu dan kotak (243 px);
    // lantai di depannya tertutup dialog, di belakangnya tertutup lapak.
    '1024×768 buka': null,
    '1200×800 buka': 2.1,
    '1280×720 buka': 3.2,
    '1366×768 buka': 3.2,
    '1600×900 buka': 3.2,
    // Tahap H: tapak properti dijauhi ke segala arah (`FOOT_GAP`), jadi garis
    // di depan bangku bergeser ke depan, ke lantai yang lebih sempit di antara
    // menu, kotak, dan dialog. Terukur sebelum → sesudah: 1920 buka 4,4 → 4,05;
    // 1280 lipat 5,25 → 4,6; 1366 lipat 5,15 → 3,6; 1600 lipat 6,7 → 6,15.
    // Semuanya tetap paling tidak `CRITTER_ROOMY` (keempat gerak tampil).
    '1920×1080 buka': 4,
    '2560×1440 buka': 7.2,
    // Ruang antara menu dan kotak 260 px, lapak 363 px: kolom sempit di depan
    // lapak, greepy akan tertutup lapak atau menutupi zombie.
    '768×1024 lipat': null,
    '900×700 lipat': CRITTER_MIN_PATH,
    '1024×768 lipat': 3.2,
    '1200×800 lipat': 3.2,
    '1280×720 lipat': 4.5,
    '1366×768 lipat': 3.5,
    '1600×900 lipat': 6,
    '1920×1080 lipat': 8.4,
    '2560×1440 lipat': 9.8,
    '390×844': 12,
};

describe('jalur lantai greepy di Beranda (Tahap G2)', () => {
    for (const guard of [true, false]) {
        const label = guard ? 'dialog penjaga tampil' : 'tanpa dialog penjaga';

        it.each(Object.keys(LAYOUTS))(
            `%s, ${label}: tidak pernah di bawah menu, kotak, atau dialog`,
            (name) => {
                const l = LAYOUTS[name];
                const { frame, space, route } = resolve(l, guard);
                const expected = EXPECTED[name];

                if (guard) {
                    if (expected === null) {
                        expect(route).toBeNull();
                    } else {
                        expect(route?.length ?? 0).toBeGreaterThanOrEqual(
                            expected - 1e-9,
                        );
                    }
                } else if (expected !== null) {
                    // Tanpa dialog ruangnya hanya bertambah.
                    expect(route?.length ?? 0).toBeGreaterThanOrEqual(
                        Math.min(expected, CRITTER_ROOMY) - 0.3,
                    );
                }

                if (route) {
                    expect(route.length).toBeGreaterThanOrEqual(
                        CRITTER_MIN_PATH,
                    );
                }

                const zombie = zombieRect(frame);

                for (const seed of [3, 11]) {
                    const critter = new Critter(seed);
                    critter.setPath(route?.path ?? null, route?.flags ?? null);
                    let shown = 0;

                    for (const p of simulate(critter, 60)) {
                        if (!p.visible) {
                            continue;
                        }

                        shown++;
                        const box = critterScreenBox(p.x, p.z, frame);
                        const m = CRITTER_SAFE_MARGIN - 0.5;
                        expect(box.left).toBeGreaterThanOrEqual(
                            space.bounds.left + m,
                        );
                        expect(box.right).toBeLessThanOrEqual(
                            space.bounds.right - m,
                        );
                        expect(box.top).toBeGreaterThanOrEqual(
                            space.bounds.top + m,
                        );
                        expect(box.bottom).toBeLessThanOrEqual(
                            space.bounds.bottom - m,
                        );

                        for (const b of space.blocked) {
                            expect(
                                overlaps(box, {
                                    left: b.left - m,
                                    top: b.top - m,
                                    right: b.right + m,
                                    bottom: b.bottom + m,
                                }),
                            ).toBe(false);
                        }

                        expect(overlaps(box, zombie)).toBe(false);
                        expect(p.y).toBeLessThanOrEqual(CRITTER_MAX_LIFT);
                    }

                    expect(shown > 0).toBe(route !== null);
                }
            },
        );
    }

    it.each(Object.keys(LAYOUTS).filter((n) => LAYOUTS[n].side))(
        '%s: bingkai terpilih tetap memperlihatkan lapak dan zombie',
        (name) => {
            const l = LAYOUTS[name];
            const { frames, index, frame } = resolve(l, true);
            const span = stallSpan(l.width, l.height);
            const base = berandaSceneShift({
                width: l.width,
                height: l.height,
                left: l.left,
                right: l.panel[0],
            });

            // Calon pertama = geseran B6 apa adanya.
            expect(frames[0]).toEqual(kasirShiftFrame(l.width, l.height, base));

            const raise = -frame.y;
            const shift = -frame.x;
            expect(raise).toBeGreaterThanOrEqual(0);
            expect(raise).toBeLessThanOrEqual(
                Math.floor(CRITTER_VIEW.maxRaise * l.height),
            );
            // Puncak lapak tetap di bawah kepala halaman.
            const stallTop =
                ((1 - STALL_SPAN_NDC_Y.top) / 2) * l.height - raise;
            expect(stallTop).toBeGreaterThanOrEqual(
                HEADER + STALL_PANEL_MARGIN - 1,
            );

            if (shift !== base) {
                // Geseran datar baru hanya bila lapak tetap utuh di ruang terbuka.
                expect(span.left - shift).toBeGreaterThanOrEqual(l.left - 1);
                expect(span.right - shift).toBeLessThanOrEqual(
                    l.panel[0] - STALL_PANEL_MARGIN + 1,
                );
            }

            // Lapak yang sudah utuh tidak digeser ke bawah kotak kasir.
            if (
                index > 0 &&
                span.right - base <= l.panel[0] - STALL_PANEL_MARGIN
            ) {
                expect(span.right - shift).toBeLessThanOrEqual(
                    l.panel[0] - STALL_PANEL_MARGIN + 1,
                );
            }
        },
    );

    it('bingkai tidak berubah bila geseran B6 sudah memberi jalur yang cukup', () => {
        for (const name of [
            '1920×1080 lipat',
            '2560×1440 buka',
            '1366×768 lipat',
        ]) {
            expect(resolve(LAYOUTS[name], true).index).toBe(0);
        }
    });

    it('menu terbuka 1200–1366 px: adegan dinaikkan sedikit agar lantai di depan lapak terlihat', () => {
        for (const name of [
            '1200×800 buka',
            '1280×720 buka',
            '1366×768 buka',
        ]) {
            const { frame, route } = resolve(LAYOUTS[name], true);
            expect(frame.y).toBeLessThan(0);
            expect(route).not.toBeNull();
        }
    });

    it('tanpa kotak kasir dan dialog (bukan kasir atau admin): seluruh isi halaman, tanpa geseran', () => {
        const space: CritterSpace = {
            bounds: { left: 272, top: HEADER, right: 1366, bottom: 768 },
            blocked: [],
        };
        const route = critterRoute(
            { x: 0, y: 0, width: 1366, height: 768 },
            space,
        );

        expect(route?.length ?? 0).toBeGreaterThanOrEqual(CRITTER_ROOMY);
    });

    it('pemeriksa lantai menolak titik di bawah menu, di tapak lapak, dan di balik lapak', () => {
        const frame = { x: 0, y: 0, width: 1920, height: 1080 };
        const ok = floorCheck(frame, {
            bounds: { left: 0, top: 0, right: 1920, bottom: 1080 },
            blocked: [],
        });

        // Lantai terbuka di depan pintu.
        expect(ok(-5.5, 2.4)).toBe(true);
        // Tapak lapak dan bangku.
        expect(ok(0.3, 3.2)).toBe(false);
        expect(ok(-3.9, 1.1)).toBe(false);
        // Di belakang lapak (tertutup), dan di dinding.
        expect(ok(0.3, 0.5)).toBe(false);
        expect(ok(-5.5, -4)).toBe(false);

        const menu = floorCheck(frame, {
            bounds: { left: 1000, top: 0, right: 1920, bottom: 1080 },
            blocked: [],
        });
        expect(menu(-5.5, 2.4)).toBe(false);
    });
});

describe('pilihan gerak mengikuti panjang jalur (Tahap G2)', () => {
    const line = (length: number) => sampleLine([-6, 2], [-6 + length, 2]);

    function motions(length: number, seconds = 240) {
        const critter = new Critter(21);
        critter.setPath(line(length));
        const poses = simulate(critter, seconds);
        const xs = poses.map((p) => p.x);

        return {
            states: new Set(poses.map((p) => p.state)),
            runs: new Set(poses.flatMap((p) => (p.run ? [p.run] : []))),
            visible: poses.every((p) => p.visible),
            min: Math.min(...xs),
            max: Math.max(...xs),
        };
    }

    it(`lebih pendek dari ${CRITTER_MIN_PATH} satuan: disembunyikan`, () => {
        const critter = new Critter(4);
        critter.setPath(line(CRITTER_MIN_PATH - 0.1));
        expect(critter.update(STEP, DRY).pose.visible).toBe(false);
        critter.setPath(line(CRITTER_MIN_PATH + 0.1));
        expect(critter.update(STEP, DRY).pose.visible).toBe(true);
        critter.setPath(null);
        expect(critter.update(STEP, DRY).pose.visible).toBe(false);
    });

    it('jalur pendek (1,6): hanya loncat, putar, diam, dan lari pendek', () => {
        const m = motions(1.6);
        expect(m.visible).toBe(true);
        expect(m.states.has('gelinding')).toBe(false);
        expect([...m.runs].every((r) => r === 'pendek')).toBe(true);
        expect(m.states.has('loncat')).toBe(true);
        expect(m.states.has('putar')).toBe(true);
        expect(m.min).toBeGreaterThanOrEqual(-6 - 1e-6);
        expect(m.max).toBeLessThanOrEqual(-6 + 1.6 + 1e-6);
    });

    it('jalur sedang (3,6): menggelinding dan lari sedang, belum lari jauh', () => {
        const m = motions(3.6);
        expect(m.states.has('gelinding')).toBe(true);
        expect(m.runs.has('sedang')).toBe(true);
        expect(m.runs.has('jauh')).toBe(false);
    });

    it(`jalur panjang (8): lari jauh muncul (perlu ${RUN.jauh.distance[0]} satuan)`, () => {
        const m = motions(8, 400);
        expect(m.runs.has('jauh')).toBe(true);
        expect(
            ['lari', 'loncat', 'gelinding', 'putar'].every((s) =>
                m.states.has(s as CritterPose['state']),
            ),
        ).toBe(true);
    });
});

describe('gerak dikurangi di Beranda (Tahap G3)', () => {
    const STILL: CritterContext = { motion: false, isWet: () => false };

    for (const guard of [true, false]) {
        const label = guard ? 'dialog penjaga tampil' : 'tanpa dialog penjaga';

        it.each(Object.keys(LAYOUTS))(
            `%s, ${label}: duduk di awal jalur lantai, atau tersembunyi tanpa jalur`,
            (name) => {
                const { frame, space, route } = resolve(LAYOUTS[name], guard);
                const critter = new Critter(7);
                critter.setPath(route?.path ?? null, route?.flags ?? null);
                const a = critter.update(1, STILL).pose;
                const b = critter.update(1, STILL).pose;

                // Adegan diam: pose yang sama di tiap bingkai.
                expect(a).toEqual(b);
                expect(a.state).toBe('duduk');
                expect(a.visible).toBe(route !== null);

                if (!route) {
                    return;
                }

                // Titik awal potongan jalur lantai hasil hitungan.
                const run = route.flags && longestRun(route.flags);
                const start = route.path.points[run ? run.start : 0];
                expect(a.x).toBeCloseTo(start[0], 9);
                expect(a.z).toBeCloseTo(start[1], 9);

                // Sprite duduk 8% lebih lebar dari sel (skala 1,08; 4–7 px di
                // tiap sisi): tetap di ruang terbuka, paling tidak 16 px dari
                // menu, kotak, dan dialog, dan tidak menutupi zombie.
                const cell = critterScreenBox(a.x, a.z, frame);
                const grow = ((a.scaleX - 1) / 2) * (cell.right - cell.left);
                const box = {
                    ...cell,
                    left: cell.left - grow,
                    right: cell.right + grow,
                };
                const m = 16;
                expect(grow).toBeLessThanOrEqual(CRITTER_SAFE_MARGIN - m);
                expect(box.left).toBeGreaterThanOrEqual(space.bounds.left + m);
                expect(box.right).toBeLessThanOrEqual(space.bounds.right - m);
                expect(box.top).toBeGreaterThanOrEqual(space.bounds.top + m);
                expect(box.bottom).toBeLessThanOrEqual(space.bounds.bottom - m);

                for (const r of space.blocked) {
                    expect(
                        overlaps(box, {
                            left: r.left - m,
                            top: r.top - m,
                            right: r.right + m,
                            bottom: r.bottom + m,
                        }),
                    ).toBe(false);
                }

                expect(overlaps(box, zombieRect(frame))).toBe(false);
            },
        );
    }

    it('tanpa jalur yang sah (tidak ada ruang, atau jalur lebih pendek dari ambang): tersembunyi', () => {
        const none = new Critter(1);
        none.setPath(null);
        expect(none.update(1, STILL).pose.visible).toBe(false);

        const short = new Critter(1);
        short.setPath(sampleLine([0, 3], [CRITTER_MIN_PATH - 0.2, 3]));
        expect(short.update(1, STILL).pose.visible).toBe(false);

        const ok = new Critter(1);
        ok.setPath(sampleLine([0, 3], [CRITTER_MIN_PATH + 0.2, 3]));
        const pose = ok.update(1, STILL).pose;
        expect(pose.visible).toBe(true);
        expect([pose.x, pose.z]).toEqual([0, 3]);
    });

    it('jalur hilang lalu muncul lagi (jendela ditarik): tersembunyi, lalu duduk di awal jalur baru', () => {
        const critter = new Critter(4);
        critter.setPath(sampleLine([-2, 3], [2, 3]));
        critter.setPath(null);
        expect(critter.update(1, STILL).pose.visible).toBe(false);

        critter.setPath(sampleLine([1, 2], [4, 2.5]));
        const pose = critter.update(1, STILL).pose;
        expect(pose.visible).toBe(true);
        expect([pose.x, pose.z]).toEqual([1, 2]);
    });

    it('login dan lab (jalur angka delapan) tidak berubah: tetap duduk di titik tetap dan terlihat', () => {
        const critter = new Critter(2);
        critter.setArea(critter.path.points.map((_, i) => i < 20));
        const pose = critter.update(1, STILL).pose;

        expect([pose.x, pose.z]).toEqual([...CRITTER_SIT]);
        expect(pose.visible).toBe(true);

        // Beranda lalu login lagi (adegan yang sama): kembali ke titik tetap.
        critter.setPath(sampleLine([0, 3], [3, 3]));
        critter.setArea(null);
        expect([critter.sitPose().x, critter.sitPose().z]).toEqual([
            ...CRITTER_SIT,
        ]);
    });

    it('hanya gerak dikurangi yang berubah: dengan gerak, jalur dan pilihan gerak tetap sama', () => {
        const line = sampleLine([0, 3], [6, 3]);
        const a = new Critter(9);
        const b = new Critter(9);
        a.setPath(line);
        b.setPath(line);
        b.update(1, STILL);

        const at = (c: Critter) =>
            simulate(c, 10).map((p) => [p.state, p.x.toFixed(4)].join(' '));
        expect(at(b)).toEqual(at(a));
        expect(pathAt(line, 0)).toMatchObject({ x: 0, z: 3 });
    });
});

/*
 * Tahap H: greepy tidak menembus kursi, bangku, meja, tong, dan properti lain
 * yang berdiri di lantai. Jarak dihitung ulang di sini (tidak memakai
 * `clearOfFeet`): dari titik lantai ke persegi tapak tiap properti.
 */
const FEET = FLOOR_OBSTACLES.flatMap((o) =>
    o.foot ? [{ id: o.id, x: o.x, z: o.z, ...o.foot }] : [],
);

/** Tapak terdekat dari titik lantai (x, z) dan jaraknya (0 = di dalam). */
function nearestFoot(x: number, z: number): { id: string; gap: number } {
    let best = { id: '', gap: Infinity };

    for (const f of FEET) {
        const dx = Math.max(0, Math.abs(x - f.x) - f.half);
        const dz = Math.max(0, z - (f.z + f.front), f.z - f.back - z);
        const gap = Math.hypot(dx, dz);

        if (gap < best.gap) {
            best = { id: f.id, gap };
        }
    }

    return best;
}

/** Pose di antara dua titik sampel jalur boleh sedikit lebih dekat. */
const BETWEEN_SAMPLES = 0.01;

function expectClear(x: number, z: number, slack = 0): void {
    const near = nearestFoot(x, z);
    expect(
        near.gap,
        `(${x.toFixed(2)}, ${z.toFixed(2)}) dekat ${near.id}`,
    ).toBeGreaterThanOrEqual(FOOT_GAP - slack - 1e-9);
}

describe('greepy tidak menembus tapak properti (Tahap H)', () => {
    it('tapak meliputi bangku, meja lapak, tong, peti, karung, tiang lampu, dan lainnya di lantai', () => {
        const ids = FEET.map((f) => f.id);

        for (const id of [
            'bangku',
            'meja-lapak',
            'tong',
            'peti',
            'karung',
            'lampu-kiri',
            'lampu-kanan',
            'tong-air-hujan',
            'pagar',
            'pohon-kiri',
        ]) {
            expect(ids).toContain(id);
        }

        // Yang tergantung atau di atas benda lain bukan penghalang lantai.
        expect(ids).not.toContain('keranjang');
        expect(ids).not.toContain('papan-nama');
        // Badan greepy (18 px) ditambah jarak aman kecil.
        expect(FOOT_GAP).toBeCloseTo(18 / 32 + 0.25, 9);
    });

    for (const guard of [true, false]) {
        const label = guard ? 'dialog penjaga tampil' : 'tanpa dialog penjaga';

        it.each(Object.keys(LAYOUTS))(
            `Beranda %s, ${label}: lintasan, loncat, gelinding, putar, dan duduk di luar tapak`,
            (name) => {
                const { route } = resolve(LAYOUTS[name], guard);

                if (!route) {
                    return;
                }

                route.path.points.forEach(([x, z], i) => {
                    if (!route.flags || route.flags[i]) {
                        expectClear(x, z);
                    }
                });

                for (const seed of [3, 11]) {
                    const critter = new Critter(seed);
                    critter.setPath(route.path, route.flags);
                    const states = new Set<string>();

                    for (const p of simulate(critter, 60)) {
                        if (p.visible) {
                            states.add(p.state);
                            expectClear(p.x, p.z, BETWEEN_SAMPLES);
                        }
                    }

                    expect(states.size).toBeGreaterThan(1);
                    const sit = critter.sitPose();
                    expectClear(sit.x, sit.z);
                }
            },
        );
    }

    it('bangku: titik lantai tepat di depan kaki bangku (dulu sah) sekarang ditolak', () => {
        const frame = { x: 0, y: 0, width: 1920, height: 1080 };
        const ok = floorCheck(frame, {
            bounds: { left: 0, top: 0, right: 1920, bottom: 1080 },
            blocked: [],
        });
        const bench = FEET.find((f) => f.id === 'bangku')!;

        // 0,45 di depan papan bangku: kaki greepy sejajar kaki depan bangku.
        expect(ok(bench.x, bench.z + 0.46)).toBe(false);
        expect(ok(bench.x - 1.2, bench.z + 0.46)).toBe(false);
        // Badan dan jarak aman di depan tapak: sah.
        expect(ok(bench.x, bench.z + bench.front + FOOT_GAP + 0.05)).toBe(true);
        expect(clearOfFeet(bench.x, bench.z + 0.46)).toBe(false);
    });

    it('angka delapan (login dan lab) seluruhnya di luar tapak, termasuk titik duduk', () => {
        expect(LOOP_CLEAR.every(Boolean)).toBe(true);
        expect(LOOP_CLEAR).toHaveLength(CRITTER_LOOP.points.length);

        for (const [x, z] of CRITTER_LOOP.points) {
            expectClear(x, z);
        }

        expectClear(CRITTER_SIT[0], CRITTER_SIT[1]);
    });

    it.each([
        ['login', 1920, 1080],
        ['login', 1366, 768],
        ['login pita HP', 390, Math.round(844 * 0.28)],
        ['lab', 1920, 1080],
        ['lab', 1366, 768],
    ])(
        '%s %i×%i: gerak di potongan angka delapan tidak menembus properti',
        (_, width, height) => {
            const frame = { x: 0, y: 0, width, height };
            const critter = new Critter(5);
            // Sama dengan HD2DScene.updateCritterArea di luar Beranda.
            critter.setArea(
                critterVisibility(CRITTER_LOOP.points, frame, {
                    left: 0,
                    top: 0,
                    right: width,
                    bottom: height,
                }).map((visible, i) => visible && LOOP_CLEAR[i]),
            );
            let shown = 0;

            for (const p of simulate(critter, 60)) {
                if (p.visible) {
                    shown++;
                    expectClear(p.x, p.z, BETWEEN_SAMPLES);
                }
            }

            expect(shown).toBeGreaterThan(0);
        },
    );
});
