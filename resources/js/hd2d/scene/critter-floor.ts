/**
 * Jalur lantai greepy di Beranda (Tahap G2), murni dan dites tanpa three.js.
 *
 * Di Beranda, menu samping, kepala halaman, kotak kasir, dan dialog penjaga
 * menutupi sebagian adegan, dan jalur angka delapan (B2b) di kiri bawah sering
 * tertutup seluruhnya. Karena itu lantai adegan diproyeksikan ke layar dan
 * diperiksa titik demi titik (`floorCheck`). Sebuah titik lantai sah bila:
 *
 * - kotak greepy (selebar sel, dari lantai sampai puncak loncat tertinggi)
 *   utuh di dalam isi halaman dan tidak menyentuh panel atau dialog, dengan
 *   jarak aman `CRITTER_SAFE_MARGIN` (24 px) dari semuanya;
 * - di depan kaki dinding, dan badan greepy berjarak `FOOT_GAP` dari tapak
 *   properti (lapak, bangku, tong, tiang lampu, dan lainnya) ke segala arah
 *   (`clearOfFeet`, Tahap H; juga dipakai angka delapan di login dan lab);
 * - tidak di belakang properti yang akan menutupinya (tiang lampu yang tipis
 *   boleh dilewati di belakangnya, seperti jalur B2b);
 * - tidak menutupi zombie (bagiannya yang terlihat di atas meja lapak).
 *
 * `critterRoute` memilih lintasan terpanjang dari titik-titik itu: potongan
 * angka delapan yang sah, atau garis lurus di lantai (sumbu x adegan, miring
 * paling banyak 30°). Lebih pendek dari `CRITTER_MIN_PATH`: null (greepy
 * disembunyikan).
 */
import {
    ALL_PLACEMENTS,
    CAMERA,
    COUNTER_TOP_PX,
    STALL,
    TEXELS_PER_UNIT,
    ZOMBIE,
    facadeFrontAt,
    spriteWorldSize,
} from './layout';
import {
    CRITTER_LOOP,
    CRITTER_MAX_LIFT,
    CRITTER_MIN_PATH,
    CRITTER_PX,
    CRITTER_SAFE_MARGIN,
    longestRun,
    sampleLine,
} from './critter';
import type { CanvasFrame, Point2, SampledPath, ScreenRect } from './critter';
import type { SpriteKey } from './assets';

/**
 * Ruang terbuka untuk greepy (px kanvas adegan): di dalam `bounds` (isi
 * halaman: kanan menu samping, bawah kepala halaman), di luar setiap kotak
 * `blocked` (panel kerja, dialog penjaga).
 */
export type CritterSpace = {
    bounds: ScreenRect;
    blocked: readonly ScreenRect[];
};

/** Kisi lantai yang diperiksa untuk garis (satuan dunia). */
export const FLOOR_GRID = {
    x0: -13,
    x1: 13,
    z0: -4.6,
    z1: 7,
    step: 0.1,
} as const;

/** Kemiringan garis lantai terhadap sumbu x adegan (derajat), urutan pilihan. */
export const FLOOR_ANGLES = [0, 10, -10, 20, -20, 30, -30] as const;

/** Jarak bebas dari kaki dinding (satuan). */
const WALL_CLEARANCE = 0.7;

/** Setengah lebar badan greepy di lantai (±36 px) dan jarak bebas dari tapak. */
const BODY_HALF = 18 / TEXELS_PER_UNIT;
const FOOT_CLEARANCE = 0.25;

/**
 * Tahap H: badan greepy dianggap bulat (jari-jari `BODY_HALF`), jadi titik
 * lantai sah bila jaraknya ke persegi tapak setiap properti paling tidak
 * `FOOT_GAP` ke segala arah, termasuk ke depan dan ke belakang. Dulu hanya ke
 * samping; ke depan cukup 0,45 dari papan bangku, sehingga kaki greepy sejajar
 * kaki depan bangku dan badannya tampak menembus bangku.
 */
export const FOOT_GAP = BODY_HALF + FOOT_CLEARANCE;

/** Jarak antartitik garis yang dipasang (satuan). */
const LINE_STEP = 0.05;

/** Lebar sel greepy dan tingginya sampai puncak loncat (satuan). */
const BOX_W = CRITTER_PX[0] / TEXELS_PER_UNIT;
const BOX_H = CRITTER_PX[1] / TEXELS_PER_UNIT + CRITTER_MAX_LIFT;

/**
 * Properti di lantai: kotak gambar (papan menghadap kamera) dan tapak di
 * jalan. `occludes` = greepy tidak boleh di belakangnya.
 */
export type FloorObstacle = {
    id: string;
    x: number;
    z: number;
    /** Tinggi alas (properti di dinding atau di atas bangku). */
    y: number;
    halfWidth: number;
    height: number;
    occludes: boolean;
    /** Tapak di jalan: setengah lebar dan jarak ke belakang/depan; null = tergantung. */
    foot: FloorFoot | null;
};

/** Tapak di jalan (satuan): setengah lebar, ke belakang dan ke depan papan. */
export type FloorFoot = { half: number; back: number; front: number };

/**
 * Tapak properti yang berdiri di lantai (Tahap H): luas lantai benda
 * sebenarnya. Kaki gambar (sisi bawah papan) adalah sisi depan benda, jadi
 * tapak hanya 0,1 di depan papan dan meluas ke belakang. Lebar 0,8 × lebar
 * gambar, kecuali tiang lampu (alas tiang) dan pohon (batang, bukan tajuk).
 */
export function floorFoot(key: SpriteKey, scale = 1, id = ''): FloorFoot {
    const [w] = spriteWorldSize(key, scale);

    if (key === 'lampuJalan') {
        return { half: 0.25, back: 0.25, front: 0.25 };
    }

    if (key === 'pohonKecil') {
        return { half: 0.45 * scale, back: 0.45, front: 0.1 };
    }

    // Meja lapak berkedalaman ±1 satuan di belakang papannya.
    return {
        half: (w / 2) * 0.8,
        back: id === STALL.id ? 1.0 : 0.45,
        front: 0.1,
    };
}

export const FLOOR_OBSTACLES: readonly FloorObstacle[] = ALL_PLACEMENTS.map(
    (p) => {
        const [w, h] = spriteWorldSize(p.key, p.scale);
        const lamp = p.key === 'lampuJalan';
        const grounded = (p.y ?? 0) < 0.3;

        return {
            id: p.id,
            x: p.x,
            z: p.z,
            y: p.y ?? 0,
            halfWidth: w / 2,
            height: h,
            // Tiang lampu tipis: boleh lewat di belakangnya (seperti jalur B2b).
            occludes: !lamp,
            foot: grounded ? floorFoot(p.key, p.scale, p.id) : null,
        };
    },
);

/** Tapak yang berdiri di lantai, di posisinya. */
const FEET = FLOOR_OBSTACLES.flatMap((o) =>
    o.foot ? [{ id: o.id, x: o.x, z: o.z, ...o.foot }] : [],
);

/** Jarak titik lantai (x, z) ke persegi tapak (0 = di dalam tapak). */
export function footDistance(
    foot: FloorFoot & { x: number; z: number },
    x: number,
    z: number,
): number {
    const dx = Math.max(Math.abs(x - foot.x) - foot.half, 0);
    const dz =
        z >= foot.z
            ? Math.max(z - foot.z - foot.front, 0)
            : Math.max(foot.z - foot.back - z, 0);

    return Math.hypot(dx, dz);
}

/**
 * Titik lantai yang tidak menembus tapak properti mana pun: badan greepy
 * (bulat) ditambah jarak aman, ke segala arah. Dipakai jalur lantai Beranda
 * dan angka delapan di login dan lab.
 */
export function clearOfFeet(x: number, z: number): boolean {
    for (const foot of FEET) {
        if (footDistance(foot, x, z) < FOOT_GAP) {
            return false;
        }
    }

    return true;
}

/**
 * Titik angka delapan yang bebas tapak (login, lab): digabung dengan
 * `critterVisibility`, jadi loncat, gelinding, putar, dan duduk yang semuanya
 * berada di titik jalur tidak menembus properti.
 */
export const LOOP_CLEAR: readonly boolean[] = CRITTER_LOOP.points.map(
    ([x, z]) => clearOfFeet(x, z),
);

/** Puncak meja lapak di atas jalan (satuan). */
const COUNTER_TOP =
    spriteWorldSize(STALL.key, STALL.scale)[1] -
    (COUNTER_TOP_PX / TEXELS_PER_UNIT) * (STALL.scale ?? 1);

/**
 * Zombie (gambar pemilik 27×41 px, skala 1,9, lihat `buildZombie`): bagian di
 * atas meja lapak yang harus tetap terlihat.
 */
export const ZOMBIE_VISIBLE = {
    halfWidth: ((27 / TEXELS_PER_UNIT) * ZOMBIE.scale) / 2,
    bottom: COUNTER_TOP,
    top: ZOMBIE.lift + (41 / TEXELS_PER_UNIT) * ZOMBIE.scale,
} as const;

/**
 * Proyeksi ke px kanvas, sama dengan `projectNdc` (kamera dasar) di dalam
 * bingkai `frame`, tetapi basis kamera dihitung sekali dan tanpa larik baru.
 */
class Projector {
    private readonly p: [number, number, number];
    private readonly f: [number, number, number];
    private readonly r: [number, number, number];
    private readonly u: [number, number, number];
    private readonly scaleX: number;
    private readonly scaleY: number;
    x = 0;
    y = 0;

    constructor(private readonly frame: CanvasFrame) {
        const [px, py, pz] = CAMERA.position;
        const [tx, ty, tz] = CAMERA.target;
        const fl = Math.hypot(tx - px, ty - py, tz - pz);
        const f: [number, number, number] = [
            (tx - px) / fl,
            (ty - py) / fl,
            (tz - pz) / fl,
        ];
        // right = norm(forward × (0, 1, 0)), up = right × forward.
        const rl = Math.hypot(f[2], f[0]);
        const r: [number, number, number] = [-f[2] / rl, 0, f[0] / rl];
        this.p = [px, py, pz];
        this.f = f;
        this.r = r;
        this.u = [
            r[1] * f[2] - r[2] * f[1],
            r[2] * f[0] - r[0] * f[2],
            r[0] * f[1] - r[1] * f[0],
        ];
        const k = 1 / Math.tan(((CAMERA.fov / 2) * Math.PI) / 180);
        this.scaleX = k / (frame.width / frame.height);
        this.scaleY = k;
    }

    /** Proyeksikan titik dunia; hasil di `this.x`, `this.y`. */
    at(x: number, y: number, z: number): this {
        const qx = x - this.p[0];
        const qy = y - this.p[1];
        const qz = z - this.p[2];
        const { f, r, u, frame } = this;
        const depth = qx * f[0] + qy * f[1] + qz * f[2];
        const nx = ((qx * r[0] + qy * r[1] + qz * r[2]) * this.scaleX) / depth;
        const ny = ((qx * u[0] + qy * u[1] + qz * u[2]) * this.scaleY) / depth;
        this.x = frame.x + ((nx + 1) / 2) * frame.width;
        this.y = frame.y + ((1 - ny) / 2) * frame.height;

        return this;
    }
}

/** Kotak layar empat sudut papan (lebar `2·hx`/`2·hz` di lantai, setinggi `h`). */
function quadRect(
    project: Projector,
    x: number,
    y: number,
    z: number,
    hx: number,
    hz: number,
    h: number,
    out: ScreenRect,
): ScreenRect {
    out.left = Infinity;
    out.top = Infinity;
    out.right = -Infinity;
    out.bottom = -Infinity;

    for (const [cx, cy, cz] of [
        [x - hx, y, z - hz],
        [x + hx, y, z + hz],
        [x - hx, y + h, z - hz],
        [x + hx, y + h, z + hz],
    ]) {
        project.at(cx, cy, cz);
        out.left = Math.min(out.left, project.x);
        out.right = Math.max(out.right, project.x);
        out.top = Math.min(out.top, project.y);
        out.bottom = Math.max(out.bottom, project.y);
    }

    return out;
}

/** Kotak layar papan menghadap kamera (diputar di sumbu y, seperti sprite). */
function billboardRect(
    project: Projector,
    x: number,
    y: number,
    z: number,
    halfWidth: number,
    height: number,
): ScreenRect {
    const a = Math.atan2(CAMERA.position[0] - x, CAMERA.position[2] - z);

    return quadRect(
        project,
        x,
        y,
        z,
        Math.cos(a) * halfWidth,
        -Math.sin(a) * halfWidth,
        height,
        { left: 0, top: 0, right: 0, bottom: 0 },
    );
}

const overlaps = (a: ScreenRect, b: ScreenRect) =>
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top;

/**
 * Bagian pemeriksa yang hanya bergantung pada adegan (dinding, tapak,
 * properti di depan, zombie). Kotak greepy ditulis ke `box` (px bingkai).
 * Tidak bergantung pada geseran bingkai: kotak greepy, properti, dan zombie
 * bergeser bersama.
 */
function sceneCheck(
    frame: CanvasFrame,
): (x: number, z: number, box: ScreenRect) => boolean {
    const project = new Projector(frame);
    const covers = FLOOR_OBSTACLES.filter((o) => o.occludes).map((o) => ({
        z: o.z,
        rect: billboardRect(project, o.x, o.y, o.z, o.halfWidth, o.height),
    }));
    const zombie = billboardRect(
        project,
        ZOMBIE.x,
        ZOMBIE_VISIBLE.bottom,
        ZOMBIE.z,
        ZOMBIE_VISIBLE.halfWidth,
        ZOMBIE_VISIBLE.top - ZOMBIE_VISIBLE.bottom,
    );

    return (x, z, box) => {
        quadRect(project, x, 0, z, BOX_W / 2, 0, BOX_H, box);

        if (z < Math.max(FLOOR_GRID.z0, facadeFrontAt(x) + WALL_CLEARANCE)) {
            return false;
        }

        if (!clearOfFeet(x, z)) {
            return false;
        }

        for (const cover of covers) {
            if (cover.z >= z - 0.1 && overlaps(box, cover.rect)) {
                return false;
            }
        }

        return !overlaps(box, zombie);
    };
}

/**
 * Bagian pemeriksa untuk ruang terbuka: kotak greepy (digeser `dx`, `dy`)
 * utuh di dalam `bounds` dan tidak menyentuh kotak `blocked`, berjarak
 * `margin` dari semuanya.
 */
function spaceCheck(
    space: CritterSpace,
    margin: number,
): (box: ScreenRect, dx: number, dy: number) => boolean {
    const inner = {
        left: space.bounds.left + margin,
        top: space.bounds.top + margin,
        right: space.bounds.right - margin,
        bottom: space.bounds.bottom - margin,
    };
    const blocked = space.blocked.map((b) => ({
        left: b.left - margin,
        top: b.top - margin,
        right: b.right + margin,
        bottom: b.bottom + margin,
    }));

    return (box, dx, dy) => {
        const left = box.left + dx;
        const top = box.top + dy;
        const right = box.right + dx;
        const bottom = box.bottom + dy;

        if (
            left < inner.left ||
            right > inner.right ||
            top < inner.top ||
            bottom > inner.bottom
        ) {
            return false;
        }

        for (const b of blocked) {
            if (
                left < b.right &&
                right > b.left &&
                top < b.bottom &&
                bottom > b.top
            ) {
                return false;
            }
        }

        return true;
    };
}

/**
 * Pemeriksa titik lantai (x, z) untuk bingkai pandangan `frame` dan ruang
 * terbuka `space` (px kanvas). Kotak greepy sama dengan `critterScreenBox`.
 * Lihat aturan di awal berkas.
 */
export function floorCheck(
    frame: CanvasFrame,
    space: CritterSpace,
    margin = CRITTER_SAFE_MARGIN,
): (x: number, z: number) => boolean {
    const scene = sceneCheck(frame);
    const open = spaceCheck(space, margin);
    const box: ScreenRect = { left: 0, top: 0, right: 0, bottom: 0 };

    return (x, z) => scene(x, z, box) && open(box, 0, 0);
}

/** Deret `true` terpanjang di larik biasa (tidak melingkar). */
function longestOpenRun(
    flags: readonly boolean[],
): { start: number; count: number } | null {
    let best: { start: number; count: number } | null = null;
    let start = 0;

    for (let i = 0; i <= flags.length; i++) {
        if (i < flags.length && flags[i]) {
            continue;
        }

        if (i > start && (!best || i - start > best.count)) {
            best = { start, count: i - start };
        }

        start = i + 1;
    }

    return best;
}

export type CritterRoute = {
    /** Potongan angka delapan, atau garis lurus di lantai. */
    kind: 'angka-delapan' | 'garis';
    path: SampledPath;
    /** Titik yang boleh dipakai (angka delapan); null = seluruh garis. */
    flags: boolean[] | null;
    /** Panjang yang boleh dipakai (satuan). */
    length: number;
};

/** Potongan angka delapan yang sah dan panjangnya. */
function loopRoute(ok: (x: number, z: number) => boolean): CritterRoute | null {
    const { points, cumulative, length } = CRITTER_LOOP;
    const flags = points.map(([x, z]) => ok(x, z));
    const run = longestRun(flags);

    if (!run) {
        return null;
    }

    if (run.count >= points.length) {
        return { kind: 'angka-delapan', path: CRITTER_LOOP, flags, length };
    }

    const last = run.start + run.count - 1;
    const hi =
        last < points.length
            ? cumulative[last]
            : cumulative[last - points.length] + length;

    return {
        kind: 'angka-delapan',
        path: CRITTER_LOOP,
        flags,
        length: hi - cumulative[run.start],
    };
}

/** Kisi titik lantai sah (1) di `FLOOR_GRID` berjarak `step`. */
type FloorGrid = { step: number; nx: number; nz: number; cells: Uint8Array };

function gridSize(step: number): { nx: number; nz: number } {
    return {
        nx: Math.round((FLOOR_GRID.x1 - FLOOR_GRID.x0) / step) + 1,
        nz: Math.round((FLOOR_GRID.z1 - FLOOR_GRID.z0) / step) + 1,
    };
}

function gridFrom(
    ok: (x: number, z: number) => boolean,
    step: number,
): FloorGrid {
    const { nx, nz } = gridSize(step);
    const cells = new Uint8Array(nx * nz);

    for (let iz = 0; iz < nz; iz++) {
        for (let ix = 0; ix < nx; ix++) {
            cells[iz * nx + ix] = ok(
                FLOOR_GRID.x0 + ix * step,
                FLOOR_GRID.z0 + iz * step,
            )
                ? 1
                : 0;
        }
    }

    return { step, nx, nz, cells };
}

type Line = { a: Point2; b: Point2; length: number; score: number };

/**
 * Garis lurus di kisi (sudut `FLOOR_ANGLES`) yang seluruhnya di titik sah,
 * paling tidak `CRITTER_MIN_PATH`, urut dari skor tertinggi (panjang, sedikit
 * mengutamakan garis datar).
 */
function gridLines(grid: FloorGrid): Line[] {
    const { step, nx, nz, cells } = grid;
    const { x0, z0 } = FLOOR_GRID;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (let iz = 0; iz < nz; iz++) {
        for (let ix = 0; ix < nx; ix++) {
            if (cells[iz * nx + ix]) {
                minX = Math.min(minX, x0 + ix * step);
                maxX = Math.max(maxX, x0 + ix * step);
                minZ = Math.min(minZ, z0 + iz * step);
                maxZ = Math.max(maxZ, z0 + iz * step);
            }
        }
    }

    if (minX > maxX) {
        return [];
    }

    const at = (x: number, z: number) => {
        const ix = Math.round((x - x0) / step);
        const iz = Math.round((z - z0) / step);

        return ix >= 0 && ix < nx && iz >= 0 && iz < nz
            ? cells[iz * nx + ix] === 1
            : false;
    };
    // Hanya garis yang melintasi kotak titik sah.
    const corners: Point2[] = [
        [minX, minZ],
        [maxX, minZ],
        [minX, maxZ],
        [maxX, maxZ],
    ];
    const found: Line[] = [];
    const half = step / 2;

    for (const degrees of FLOOR_ANGLES) {
        const angle = (degrees * Math.PI) / 180;
        const d: Point2 = [Math.cos(angle), Math.sin(angle)];
        const n: Point2 = [-d[1], d[0]];
        const along = corners.map((c) => c[0] * d[0] + c[1] * d[1]);
        const across = corners.map((c) => c[0] * n[0] + c[1] * n[1]);
        const t0 = Math.min(...along) - step;
        const t1 = Math.max(...along) + step;
        const c1 = Math.max(...across) + half;

        for (let c = Math.min(...across) - half; c <= c1; c += half) {
            let runStart: number | null = null;

            for (let t = t0; t <= t1 + half; t += half) {
                const inside =
                    t <= t1 && at(c * n[0] + t * d[0], c * n[1] + t * d[1]);

                if (inside && runStart === null) {
                    runStart = t;
                } else if (!inside && runStart !== null) {
                    const end = t - half;
                    const length = end - runStart;

                    if (length >= CRITTER_MIN_PATH) {
                        found.push({
                            a: [
                                c * n[0] + runStart * d[0],
                                c * n[1] + runStart * d[1],
                            ],
                            b: [c * n[0] + end * d[0], c * n[1] + end * d[1]],
                            length,
                            score: length - Math.abs(degrees) * 0.004,
                        });
                    }

                    runStart = null;
                }
            }
        }
    }

    return found.sort((p, q) => q.score - p.score);
}

/**
 * Garis lantai terpanjang: dicari kasar di kisi titik sah (`step`), lalu
 * beberapa calon teratas dipotong ulang dengan pemeriksa persis.
 */
function bestLine(
    ok: (x: number, z: number) => boolean,
    step: number,
): Line | null {
    let best: Line | null = null;

    for (const line of gridLines(gridFrom(ok, step)).slice(0, 12)) {
        const path = sampleLine(line.a, line.b, LINE_STEP);
        const run = longestOpenRun(path.points.map(([x, z]) => ok(x, z)));

        if (!run) {
            continue;
        }

        const a = path.points[run.start];
        const b = path.points[run.start + run.count - 1];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const score = line.score - line.length + length;

        if (length >= CRITTER_MIN_PATH && (!best || score > best.score)) {
            best = { a, b, length, score };
        }
    }

    return best;
}

/**
 * Lintasan greepy untuk bingkai dan ruang terbuka: potongan angka delapan bila
 * paling tidak sepanjang garis lantai terbaik (lebih hidup karena berbelok),
 * selain itu garis lantai terpanjang. null bila keduanya lebih pendek dari
 * `CRITTER_MIN_PATH`.
 */
export function critterRoute(
    frame: CanvasFrame,
    space: CritterSpace,
): CritterRoute | null {
    const ok = floorCheck(frame, space);
    const loop = loopRoute(ok);
    const line = bestLine(ok, FLOOR_GRID.step);
    const lineRoute: CritterRoute | null = line
        ? {
              kind: 'garis',
              path: sampleLine(line.a, line.b, LINE_STEP),
              flags: null,
              length: line.length,
          }
        : null;
    const best =
        loop && (!lineRoute || loop.length >= lineRoute.length)
            ? loop
            : lineRoute;

    return best && best.length >= CRITTER_MIN_PATH ? best : null;
}

// ---- Memilih bingkai pandangan (Beranda) ----------------------------------------

/**
 * Panjang jalur yang dicari saat memilih geseran adegan (satuan): cukup untuk
 * satu gelinding penuh (3,14) dan lari sedang (3–4), jadi keempat gerak
 * (lari, loncat, gelinding, putar) tampil.
 */
export const CRITTER_ROOMY = 3.2;

/** Jarak kisi saat membandingkan calon bingkai (lebih kasar = lebih cepat). */
const SEARCH_STEP = 0.2;

/**
 * Hasil pemeriksa adegan per titik kisi untuk satu ukuran bingkai di (0, 0):
 * sah atau tidak, dan kotak greepy. Calon bingkai yang hanya berbeda geseran
 * memakai ulang medan yang sama (cukup menggeser kotaknya).
 */
type FloorField = {
    width: number;
    height: number;
    ok: Uint8Array;
    /** Kotak greepy per titik: kiri, atas, kanan, bawah. */
    box: Float32Array;
};

let lastField: FloorField | null = null;

function floorField(width: number, height: number): FloorField {
    if (lastField?.width === width && lastField.height === height) {
        return lastField;
    }

    const { nx, nz } = gridSize(SEARCH_STEP);
    const ok = new Uint8Array(nx * nz);
    const box = new Float32Array(nx * nz * 4);
    const scene = sceneCheck({ x: 0, y: 0, width, height });
    const rect: ScreenRect = { left: 0, top: 0, right: 0, bottom: 0 };

    for (let iz = 0; iz < nz; iz++) {
        for (let ix = 0; ix < nx; ix++) {
            const i = iz * nx + ix;
            ok[i] = scene(
                FLOOR_GRID.x0 + ix * SEARCH_STEP,
                FLOOR_GRID.z0 + iz * SEARCH_STEP,
                rect,
            )
                ? 1
                : 0;
            box[i * 4] = rect.left;
            box[i * 4 + 1] = rect.top;
            box[i * 4 + 2] = rect.right;
            box[i * 4 + 3] = rect.bottom;
        }
    }

    lastField = { width, height, ok, box };

    return lastField;
}

/** Perkiraan panjang lintasan terbaik untuk satu calon bingkai (kisi kasar). */
function roughLength(frame: CanvasFrame, space: CritterSpace): number {
    const field = floorField(frame.width, frame.height);
    const open = spaceCheck(space, CRITTER_SAFE_MARGIN);
    const { nx, nz } = gridSize(SEARCH_STEP);
    const cells = new Uint8Array(nx * nz);
    const rect: ScreenRect = { left: 0, top: 0, right: 0, bottom: 0 };

    for (let i = 0; i < cells.length; i++) {
        if (!field.ok[i]) {
            continue;
        }

        rect.left = field.box[i * 4];
        rect.top = field.box[i * 4 + 1];
        rect.right = field.box[i * 4 + 2];
        rect.bottom = field.box[i * 4 + 3];
        cells[i] = open(rect, frame.x, frame.y) ? 1 : 0;
    }

    const [line] = gridLines({ step: SEARCH_STEP, nx, nz, cells });
    const loop = loopRoute(floorCheck(frame, space));

    return Math.max(line?.length ?? 0, loop?.length ?? 0);
}

/** Calon yang lolos perkiraan kasar dan diperiksa ulang dengan `critterRoute`. */
const EXACT_CHECKS = 6;

/**
 * Pilih bingkai pandangan dari `frames` (urut dari yang paling disukai, mis.
 * geseran terkecil): yang pertama dengan lintasan paling tidak
 * `CRITTER_ROOMY`, selain itu yang lintasannya terpanjang (yang lebih awal
 * bila hampir sama), atau yang pertama bila tidak ada yang mencapai
 * `CRITTER_MIN_PATH`. Perkiraan kisi kasar dipakai untuk menyaring; calon
 * yang tampak cukup diperiksa ulang persis (paling banyak `EXACT_CHECKS`).
 */
export function pickCritterFrame(
    frames: readonly CanvasFrame[],
    space: CritterSpace,
): { index: number; length: number } {
    let best = { index: 0, length: 0 };
    let checks = 0;

    for (let i = 0; i < frames.length; i++) {
        let length = roughLength(frames[i], space);

        if (length >= CRITTER_ROOMY && checks < EXACT_CHECKS) {
            checks++;
            length = critterRoute(frames[i], space)?.length ?? 0;
        }

        if (length >= CRITTER_ROOMY) {
            return { index: i, length };
        }

        if (length > best.length + 0.1) {
            best = { index: i, length };
        }
    }

    return best.length >= CRITTER_MIN_PATH ? best : { index: 0, length: 0 };
}
