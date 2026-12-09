import { readFileSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vite-plus/test';
import { berandaSceneShift } from '@/components/hd2d/beranda/scene-logic';
import {
    kasirPanelWidth,
    kasirShiftFrame,
    kasirViewFrame,
} from '@/components/hd2d/kasir-logic';
import { loginPanelSpan } from '@/components/hd2d/login-logic';
import { CRITTER_SPRITE, critterCell } from './assets';
import {
    CRITTER_FRAMES,
    CRITTER_MAX_LIFT,
    CRITTER_PX,
    CRITTER_ROWS,
    CRITTER_SAFE_MARGIN,
    CRITTER_SIT,
    Critter,
    HAPPY_JUMP,
    JUMP,
    RUN,
    critterScreenBox,
    critterVisibility,
    jumpDuration,
    longestRun,
} from './critter';
import type {
    CanvasFrame,
    CritterContext,
    CritterPose,
    CritterState,
    ScreenRect,
} from './critter';

/*
 * Tahap G: gerak baru greepy (diam, lari pendek/sedang/jauh, loncat,
 * menggelinding, berputar) dari atlas Higgsfield. Mesin keadaan murni dan
 * atlasnya; jalur dan aset di sekitarnya tetap dites di b2b.test.ts.
 */

const STEP = 1 / 30;
const DRY: CritterContext = { motion: true, isWet: () => false };

type Sample = CritterPose & { index: number };

/** Jalankan greepy `seconds` detik, kumpulkan semua pose. */
function simulate(
    critter: Critter,
    seconds: number,
    ctx: CritterContext = DRY,
): { poses: Sample[]; splashes: number } {
    const poses: Sample[] = [];
    let splashes = 0;

    for (let i = 0; i < seconds / STEP; i++) {
        const { pose, events } = critter.update(STEP, ctx);
        poses.push({ ...pose, index: nearestIndex(critter, pose) });
        splashes += events.length;
    }

    return { poses, splashes };
}

/** Indeks titik jalur terdekat. */
function nearestIndex(critter: Critter, pose: { x: number; z: number }) {
    let best = 0;
    let bestD = Infinity;

    critter.path.points.forEach(([x, z], i) => {
        const d = Math.hypot(x - pose.x, z - pose.z);

        if (d < bestD) {
            bestD = d;
            best = i;
        }
    });

    return best;
}

/** Potong deret pose menjadi gerak berurutan (state berganti = gerak baru). */
function segments(poses: Sample[]): { state: CritterState; poses: Sample[] }[] {
    const out: { state: CritterState; poses: Sample[] }[] = [];

    for (const pose of poses) {
        const last = out[out.length - 1];

        if (last && last.state === pose.state && pose.col !== -1) {
            last.poses.push(pose);
        } else {
            out.push({ state: pose.state, poses: [pose] });
        }
    }

    return out;
}

/** Pose dekat (< 0,05) salah satu titik jalur yang diizinkan. */
function onAllowed(
    critter: Critter,
    flags: readonly boolean[],
    pose: { x: number; z: number },
): boolean {
    return critter.path.points.some(
        ([x, z], i) => flags[i] && Math.hypot(x - pose.x, z - pose.z) < 0.05,
    );
}

function pathDistance(poses: Sample[]): number {
    let d = 0;

    for (let i = 1; i < poses.length; i++) {
        d += Math.hypot(
            poses[i].x - poses[i - 1].x,
            poses[i].z - poses[i - 1].z,
        );
    }

    return d;
}

describe('mesin keadaan greepy', () => {
    const { poses, splashes } = simulate(new Critter(5), 240, {
        motion: true,
        isWet: (x) => x < -8,
    });
    const segs = segments(poses);

    it('kelima gerak muncul, dengan jeda diam di antara dua gerak', () => {
        const states = new Set(poses.map((p) => p.state));

        expect([...states].sort()).toEqual(
            ['diam', 'gelinding', 'lari', 'loncat', 'putar'].sort(),
        );

        for (let i = 1; i < segs.length; i++) {
            expect(
                segs[i].state === 'diam' || segs[i - 1].state === 'diam',
                `${segs[i - 1].state} → ${segs[i].state}`,
            ).toBe(true);
        }

        // Jeda singkat: 0,5–1,4 detik (selain jeda awal).
        for (const seg of segs.slice(1, -1)) {
            if (seg.state === 'diam') {
                const t = seg.poses.length * STEP;
                expect(t).toBeGreaterThan(0.45);
                expect(t).toBeLessThan(1.5);
            }
        }
    });

    it('lari pendek, sedang, dan jauh menempuh jarak sesuai jenisnya', () => {
        const runs = segs.filter((s) => s.state === 'lari');
        const kinds = new Set(runs.map((s) => s.poses[0].run));

        expect(kinds).toEqual(new Set(['jauh', 'pendek', 'sedang']));

        // Gerak terakhir mungkin terpotong akhir simulasi.
        for (const seg of runs.slice(0, -1)) {
            const kind = seg.poses[0].run!;
            const [min, max] = RUN[kind].distance;
            // Pose pertama sudah bergeser satu langkah.
            const d = pathDistance(seg.poses) + RUN[kind].speed * STEP;

            expect(d).toBeGreaterThan(min - 0.1);
            expect(d).toBeLessThan(max + 0.1);
        }
    });

    it('selalu di jalur, sel atlas dalam batas barisnya, tinggi tidak negatif', () => {
        const rowFrames = Object.fromEntries(
            Object.entries(CRITTER_ROWS).map(([k, row]) => [
                row,
                CRITTER_FRAMES[k as keyof typeof CRITTER_FRAMES],
            ]),
        );
        const critter = new Critter(5);

        for (const p of poses) {
            const [x, z] = critter.path.points[p.index];
            expect(Math.hypot(x - p.x, z - p.z)).toBeLessThan(0.05);
            expect(p.col).toBeGreaterThanOrEqual(0);
            expect(p.col).toBeLessThan(rowFrames[p.row]);
            expect(p.row).not.toBe(CRITTER_ROWS.asli);
            expect(p.y).toBeGreaterThanOrEqual(0);
            expect(p.y).toBeLessThanOrEqual(JUMP.apex + 1e-9);
            expect(p.visible).toBe(true);
        }
    });

    it('loncat: busur wajar, menekuk dan mendarat di tanah, maju sedikit', () => {
        const jumps = segs.filter((s) => s.state === 'loncat').slice(0, -1);
        expect(jumps.length).toBeGreaterThan(2);

        for (const { poses: jump } of jumps) {
            const peak = Math.max(...jump.map((p) => p.y));
            expect(peak).toBeGreaterThan(JUMP.apex * 0.95);
            expect(jump[0].y).toBe(0);
            expect(jump[jump.length - 1].y).toBe(0);
            // Bingkai maju berurutan: menekuk, lepas landas, … pulih.
            const cols = jump.map((p) => p.col);
            expect(cols.every((c, i) => i === 0 || c >= cols[i - 1])).toBe(
                true,
            );
            expect(new Set(jump.map((p) => p.col)).size).toBe(
                CRITTER_FRAMES.loncat,
            );
            expect(pathDistance(jump)).toBeLessThanOrEqual(
                JUMP.distance[1] + 0.05,
            );
            expect(jump.length * STEP).toBeCloseTo(jumpDuration(), 1);
        }
    });

    it('menggelinding: semua bingkai, berhenti tegak di bingkai pertama', () => {
        const rolls = segs.filter((s) => s.state === 'gelinding').slice(0, -1);
        expect(rolls.length).toBeGreaterThan(1);

        for (const { poses: roll } of rolls) {
            expect(new Set(roll.map((p) => p.col)).size).toBe(
                CRITTER_FRAMES.gelinding,
            );
            expect(roll[roll.length - 1].col).toBe(0);
            expect(pathDistance(roll)).toBeGreaterThan(2);
        }
    });

    it('berputar di tempat: satu putaran penuh atau lebih, kembali menghadap depan', () => {
        const spins = segs.filter((s) => s.state === 'putar').slice(0, -1);
        expect(spins.length).toBeGreaterThan(1);

        for (const { poses: spin } of spins) {
            expect(pathDistance(spin)).toBe(0);
            expect(new Set(spin.map((p) => p.col)).size).toBe(
                CRITTER_FRAMES.putar,
            );
            expect(spin[spin.length - 1].col).toBe(0);
        }
    });

    it('menghadap arah gerak, memercik di genangan', () => {
        expect(new Set(poses.map((p) => p.facing)).size).toBe(2);
        expect(splashes).toBeGreaterThan(0);
    });

    it('tingkat mutu 3–4: hanya diam, lari, dan loncat', () => {
        const lite = simulate(new Critter(5), 120, { ...DRY, lite: true });
        const states = new Set(lite.poses.map((p) => p.state));

        expect([...states].sort()).toEqual(['diam', 'lari', 'loncat']);
    });

    it('reactToCheckout: loncat tinggi di tempat, lalu berputar, lalu diam', () => {
        const critter = new Critter(1);
        simulate(critter, 1);
        critter.reactToCheckout();
        const happy = segments(
            simulate(critter, jumpDuration(true) + 1.2).poses,
        );

        expect(happy.map((s) => s.state).slice(0, 3)).toEqual([
            'loncat',
            'putar',
            'diam',
        ]);
        const peak = Math.max(...happy[0].poses.map((p) => p.y));
        expect(peak).toBeGreaterThan(JUMP.apex);
        expect(peak).toBeLessThanOrEqual(HAPPY_JUMP.apex);
        expect(pathDistance([...happy[0].poses, ...happy[1].poses])).toBe(0);
    });

    it('force (lab): gerak dipaksa langsung berjalan', () => {
        const critter = new Critter(3);

        critter.force('gelinding');
        expect(critter.update(STEP, DRY).pose.state).toBe('gelinding');
        critter.force('lari', 'jauh');
        expect(critter.update(STEP, DRY).pose.run).toBe('jauh');
        critter.force('putar');
        expect(critter.update(STEP, DRY).pose.state).toBe('putar');
    });

    it('gerak dikurangi: duduk diam di satu tempat dengan greepy-40 asli', () => {
        const critter = new Critter(2);
        const ctx = { motion: false, isWet: () => false };
        const a = critter.update(1, ctx).pose;
        const b = critter.update(1, ctx).pose;

        expect(a).toEqual(b);
        expect(a.state).toBe('duduk');
        expect([a.x, a.z]).toEqual([...CRITTER_SIT]);
        expect([a.row, a.col]).toEqual([CRITTER_ROWS.asli, 0]);
        expect([a.scaleX, a.scaleY]).toEqual([1.08, 0.88]);
    });
});

describe('potongan jalur yang terlihat', () => {
    it('longestRun: deret terpanjang, juga yang melintasi akhir larik', () => {
        expect(longestRun([])).toBeNull();
        expect(longestRun([false, false])).toBeNull();
        expect(longestRun([true, true])).toEqual({ start: 0, count: 2 });
        expect(longestRun([true, false, true, true, false])).toEqual({
            start: 2,
            count: 2,
        });
        expect(longestRun([true, true, false, false, true])).toEqual({
            start: 4,
            count: 3,
        });
    });

    it('tetap di dalam potongan, bolak-balik, dan tetap bergerak', () => {
        const critter = new Critter(7);
        const flags = critter.path.points.map((_, i) => i >= 100 && i < 170);
        critter.setArea(flags);
        const { poses } = simulate(critter, 120);

        for (const p of poses) {
            expect(onAllowed(critter, flags, p)).toBe(true);
        }

        expect(new Set(poses.map((p) => p.facing)).size).toBe(2);
        expect(new Set(poses.map((p) => p.state)).size).toBeGreaterThan(3);
    });

    it('potongan melintasi titik awal jalur', () => {
        const critter = new Critter(8);
        const n = critter.path.points.length;
        const flags = critter.path.points.map((_, i) => i < 30 || i >= n - 30);
        critter.setArea(flags);

        for (const p of simulate(critter, 60).poses) {
            expect(onAllowed(critter, flags, p)).toBe(true);
        }
    });

    it('tanpa potongan terlihat: disembunyikan; kembali saat area dilepas', () => {
        const critter = new Critter(9);
        critter.setArea(critter.path.points.map(() => false));
        expect(critter.update(STEP, DRY).pose.visible).toBe(false);
        critter.setArea(null);
        expect(critter.update(STEP, DRY).pose.visible).toBe(true);
    });
});

/** Simulasikan greepy di tata letak, pastikan kotaknya selalu di dalam area. */
function staysInside(
    frame: CanvasFrame,
    area: ScreenRect,
    seed = 11,
): { visible: number; poses: number } {
    const critter = new Critter(seed);
    critter.setArea(critterVisibility(critter.path.points, frame, area));
    const { poses } = simulate(critter, 90);
    let visible = 0;

    for (const p of poses) {
        if (!p.visible) {
            continue;
        }

        visible++;
        const box = critterScreenBox(p.x, p.z, frame);
        expect(box.left).toBeGreaterThanOrEqual(
            area.left + CRITTER_SAFE_MARGIN,
        );
        expect(box.right).toBeLessThanOrEqual(area.right - CRITTER_SAFE_MARGIN);
        expect(box.top).toBeGreaterThanOrEqual(area.top + CRITTER_SAFE_MARGIN);
        expect(box.bottom).toBeLessThanOrEqual(
            area.bottom - CRITTER_SAFE_MARGIN,
        );
        // Kotak sudah termasuk puncak loncat tertinggi.
        expect(p.y).toBeLessThanOrEqual(CRITTER_MAX_LIFT);
    }

    return { visible, poses: poses.length };
}

describe('greepy di tata letak halaman (tidak keluar bingkai, tidak di bawah panel)', () => {
    it.each([
        [1920, 1080],
        [1366, 768],
        [1440, 900],
        [1280, 800],
        [1024, 768],
        [2560, 1440],
    ])('login %i×%i: di kiri panel, terlihat', (w, h) => {
        const panel = loginPanelSpan(w)!;
        const result = staysInside(
            { x: 0, y: 0, width: w, height: h },
            { left: 0, top: 0, right: panel.left, bottom: h },
        );

        expect(result.visible).toBe(result.poses);
    });

    it.each([
        [1023, 768],
        [900, 700],
        [768, 1024],
        [390, 844],
        [360, 740],
        [430, 932],
    ])('login di bawah 1024 px (%i×%i): utuh di pita adegan', (w, h) => {
        // hd2d-login.css: pita adegan setinggi clamp(170px, 28svh, 420px).
        const band = Math.min(420, Math.max(170, Math.round(h * 0.28)));
        const result = staysInside(
            { x: 0, y: 0, width: w, height: band },
            { left: 0, top: 0, right: w, bottom: band },
        );

        expect(result.visible).toBe(result.poses);
    });

    it.each([
        [390, 217],
        [360, 200],
        [430, 230],
    ])(
        'kasir di HP (%i px): utuh di pita adegan, di bawah kepala halaman',
        (w, limit) => {
            // Terukur di 390 × 844: kepala halaman 66 px, dialog penjaga mulai 217 px.
            const result = staysInside(kasirViewFrame(w, limit), {
                left: 0,
                top: 66,
                right: w,
                bottom: limit,
            });

            expect(result.visible).toBe(result.poses);
        },
    );

    it.each([
        // Lebar, tinggi, tepi kiri isi halaman (menu samping), atas dialog penjaga
        // (terukur di Playwright, 9 Des 2026), lalu terlihat atau tidak.
        [1920, 1080, 272, 938, true],
        [1366, 768, 60, 626, true],
        [1366, 768, 272, 626, false],
        [1280, 800, 60, 650, false],
        [1024, 768, 272, 579, false],
        [900, 700, 60, 560, false],
        [768, 1024, 60, 880, false],
        [768, 600, 60, 450, false],
    ])(
        'kasir di Beranda %i×%i, menu %i px: di kiri kotak kerja, di atas dialog penjaga',
        (w, h, left, guardTop, shown) => {
            const panelLeft = w - 20 - kasirPanelWidth(w, w - left - 40)!;
            const shift = berandaSceneShift({
                width: w,
                height: h,
                left,
                right: panelLeft,
            });
            const frame = kasirShiftFrame(w, h, shift) ?? {
                x: 0,
                y: 0,
                width: w,
                height: h,
            };
            const result = staysInside(frame, {
                left,
                top: 66,
                right: panelLeft,
                bottom: guardTop,
            });

            // Jalur lama ada di kiri bawah: di bawah menu samping atau dialog
            // penjaga greepy disembunyikan, bukan tertutup.
            expect(result.visible > 0).toBe(shown);
        },
    );
});

/** PNG RGBA 8 bit (semua filter baris). */
function decodePng(url: URL): { w: number; h: number; px: Uint8Array } {
    const b = readFileSync(url);
    let pos = 8;
    let w = 0;
    let h = 0;
    const idat: Buffer[] = [];

    while (pos < b.length) {
        const len = b.readUInt32BE(pos);
        const type = b.toString('ascii', pos + 4, pos + 8);
        const data = b.subarray(pos + 8, pos + 8 + len);

        if (type === 'IHDR') {
            w = data.readUInt32BE(0);
            h = data.readUInt32BE(4);
            expect([data[8], data[9]]).toEqual([8, 6]);
        } else if (type === 'IDAT') {
            idat.push(data);
        }

        pos += 12 + len;
    }

    const raw = inflateSync(Buffer.concat(idat));
    const stride = w * 4;
    const px = new Uint8Array(w * h * 4);

    for (let y = 0; y < h; y++) {
        const filter = raw[y * (stride + 1)];

        for (let x = 0; x < stride; x++) {
            const v = raw[y * (stride + 1) + 1 + x];
            const a = x >= 4 ? px[y * stride + x - 4] : 0;
            const up = y > 0 ? px[(y - 1) * stride + x] : 0;
            const c = x >= 4 && y > 0 ? px[(y - 1) * stride + x - 4] : 0;
            const p = a + up - c;
            const [pa, pb, pc] = [p - a, p - up, p - c].map(Math.abs);
            const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
            const pred = [0, a, up, (a + up) >> 1, paeth][filter];
            px[y * stride + x] = (v + pred) & 255;
        }
    }

    return { w, h, px };
}

describe('atlas greepy-anim.png', () => {
    const atlasUrl = new URL(
        '../../../../public/assets/hd2d/char/greepy-anim.png',
        import.meta.url,
    );
    const atlas = decodePng(atlasUrl);
    const original = decodePng(
        new URL(
            '../../../../public/assets/hd2d/char/greepy-40.png',
            import.meta.url,
        ),
    );
    const alpha = (x: number, y: number) => atlas.px[(y * atlas.w + x) * 4 + 3];

    /** Isi satu sel: piksel buram, baris terbawah, pusat massa x. */
    function cell(row: number, col: number) {
        const box = critterCell(row, col);
        let area = 0;
        let bottom = -1;
        let top = Infinity;
        let sx = 0;

        for (let y = 0; y < box.height; y++) {
            for (let x = 0; x < box.width; x++) {
                const a = alpha(box.x + x, box.y + y);
                expect(a === 0 || a === 255).toBe(true);

                if (a) {
                    area++;
                    bottom = Math.max(bottom, y);
                    top = Math.min(top, y);
                    sx += x + 0.5;
                }
            }
        }

        return { area, bottom, top, cx: area ? sx / area : 0 };
    }

    const originalArea = Array.from(
        { length: original.w * original.h },
        (_, i) => original.px[i * 4 + 3] >= 128,
    ).filter(Boolean).length;
    const motions = ['diam', 'lari', 'loncat', 'gelinding', 'putar'] as const;

    it('ukuran: 8 kolom × 6 baris sel 44×47 px, celah 1 px', () => {
        const [cw, ch] = CRITTER_SPRITE.cell;
        const pitch = [
            cw + 2 * CRITTER_SPRITE.gutter,
            ch + 2 * CRITTER_SPRITE.gutter,
        ];

        expect([atlas.w, atlas.h]).toEqual([...CRITTER_SPRITE.size]);
        expect(atlas.w).toBe(CRITTER_SPRITE.columns * pitch[0]);
        expect(atlas.h).toBe(CRITTER_SPRITE.rows * pitch[1]);
        expect([...CRITTER_SPRITE.cell]).toEqual([...CRITTER_PX]);
        expect(critterCell(0, 0)).toEqual({
            x: 1,
            y: 1,
            width: 44,
            height: 47,
        });
        expect(critterCell(5, 7)).toEqual({
            x: 7 * 46 + 1,
            y: 5 * 49 + 1,
            width: 44,
            height: 47,
        });
        // Berkas kecil (satu tekstur untuk semua gerak).
        expect(statSync(atlasUrl).size).toBeLessThan(40_000);
    });

    it('jumlah bingkai per baris: terisi sesuai CRITTER_FRAMES, sisanya kosong', () => {
        for (const [key, row] of Object.entries(CRITTER_ROWS)) {
            const frames = CRITTER_FRAMES[key as keyof typeof CRITTER_FRAMES];

            for (let col = 0; col < CRITTER_SPRITE.columns; col++) {
                expect(cell(row, col).area > 0, `${key} ${col}`).toBe(
                    col < frames,
                );
            }
        }
    });

    it('celah antarsel bening (tidak ada luberan warna saat sampling)', () => {
        for (let y = 0; y < atlas.h; y++) {
            for (let x = 0; x < atlas.w; x++) {
                const inX = (x % 46) - 1;
                const inY = (y % 49) - 1;

                if (inX < 0 || inX >= 44 || inY < 0 || inY >= 47) {
                    expect(alpha(x, y)).toBe(0);
                }
            }
        }
    });

    it('kaki di garis dasar sel, badan di tengah, ukuran sebanding greepy-40', () => {
        for (const key of motions) {
            for (let col = 0; col < CRITTER_FRAMES[key]; col++) {
                const c = cell(CRITTER_ROWS[key], col);
                const label = `${key} ${col}`;

                expect(c.bottom, label).toBe(CRITTER_PX[1] - 1);
                expect(Math.abs(c.cx - CRITTER_PX[0] / 2), label).toBeLessThan(
                    2,
                );
                expect(c.area / originalArea, label).toBeGreaterThan(0.75);
                expect(c.area / originalArea, label).toBeLessThan(1.1);
            }
        }

        // Pose diam setinggi greepy-40 (41 px, ±2).
        for (let col = 0; col < CRITTER_FRAMES.diam; col++) {
            const c = cell(CRITTER_ROWS.diam, col);
            expect(Math.abs(c.bottom - c.top + 1 - 41)).toBeLessThanOrEqual(2);
        }
    });

    it('palet seragam: paling banyak 24 warna di semua bingkai gerak', () => {
        const colors = new Set<number>();

        for (const key of motions) {
            for (let col = 0; col < CRITTER_FRAMES[key]; col++) {
                const box = critterCell(CRITTER_ROWS[key], col);

                for (let y = box.y; y < box.y + box.height; y++) {
                    for (let x = box.x; x < box.x + box.width; x++) {
                        const i = (y * atlas.w + x) * 4;

                        if (atlas.px[i + 3]) {
                            colors.add(
                                (atlas.px[i] << 16) |
                                    (atlas.px[i + 1] << 8) |
                                    atlas.px[i + 2],
                            );
                        }
                    }
                }
            }
        }

        expect(colors.size).toBeLessThanOrEqual(24);
    });

    it('baris asli = greepy-40 apa adanya (gerak dikurangi tidak berubah)', () => {
        expect(cell(CRITTER_ROWS.asli, 0).area).toBe(originalArea);
    });
});

describe('integrasi adegan', () => {
    const read = (path: string) =>
        readFileSync(new URL(path, import.meta.url), 'utf8');
    const scene = read('./hd2d-scene.ts');
    const build = read('./build.ts');
    const beranda = read('../../components/hd2d/beranda/scene.tsx');

    it('satu bidang, sel dipilih lewat UV; tekstur atlas lewat bag (dibuang dispose)', () => {
        expect(scene).toContain('critterCell(pose.row, pose.col)');
        expect(scene).toContain('mesh.material.map.offset.set(');
        expect(scene).toContain('lite: this.tier >= 3,');
        expect(scene).not.toContain('lure');
        expect(build).toContain(
            'texture: pixelTexture(image ?? matrixCanvas(fallbackCritter()), bag),',
        );
    });

    it('Beranda memberi area greepy dari menu samping, kotak kerja, dan dialog penjaga', () => {
        expect(beranda).toContain(
            'scene.setCritterArea(measureCritterArea());',
        );
        expect(beranda).toContain("'.hd-kasir__penjaga'");
    });
});
