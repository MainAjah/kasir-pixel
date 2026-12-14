/**
 * Greepy, hewan kecil di adegan (Tahap B2b; gerak baru Tahap G). Logika murni:
 * jalur angka delapan di sisi kiri (B2b) dan mesin keadaan diam, lari (pendek,
 * sedang, jauh), loncat, menggelinding, dan berputar. Tiap keadaan memilih sel
 * di atlas `char/greepy-anim.png` (lembar sprite Higgsfield, lihat CREDITS.md):
 * gerak datang dari bingkai, bukan dari memipihkan satu gambar.
 *
 * Greepy hanya bergerak di titik jalur, jadi tetap menjauhi lapak, lampu, dan
 * panel (dites). Bila sebagian jalur tidak terlihat utuh (layar sempit, menu
 * samping, panel kerja), ia memakai potongan jalur terpanjang yang terlihat
 * (`setArea`) dan bolak-balik di dalamnya. Di Beranda jalurnya dibuat dari
 * lantai yang terbuka (`setPath`, Tahap G2, lihat critter-floor.ts). Potongan
 * yang lebih pendek dari `CRITTER_MIN_PATH` membuatnya disembunyikan, dan
 * pilihan gerak mengikuti ruang yang tersisa di depan atau di belakangnya.
 *
 * Dites Vitest tanpa three.js.
 */
import { TEXELS_PER_UNIT, projectNdc } from './layout';
import type { Vec3 } from './layout';
import { seededRandom } from './logic';

/** Gerak yang punya baris di atlas. */
export type CritterMotion = 'diam' | 'lari' | 'loncat' | 'gelinding' | 'putar';

/** `duduk` = gerak dikurangi: pose asli B2b, diam di satu tempat. */
export type CritterState = CritterMotion | 'duduk';

export type RunLength = 'pendek' | 'sedang' | 'jauh';

/** Titik (x, z) jalan. */
export type Point2 = readonly [number, number];

/**
 * Jalur angka delapan di sisi kiri: lingkar A mengitari lampu kiri, lingkar
 * B di area terbuka dekat tong; keduanya bersilang di (-6,4; 2,75). Tidak
 * melewati lapak dan zombie, dan tidak masuk celah tengah antarpanel. Melewati
 * genangan "lampu-kiri" dan "kiri".
 */
export const CRITTER_PATH: readonly Point2[] = [
    [-6.4, 2.75],
    [-5.0, 2.9],
    [-4.0, 3.8],
    [-4.3, 5.0],
    [-5.5, 5.45],
    [-6.55, 4.6],
    [-6.4, 2.75],
    [-7.5, 2.2],
    [-8.9, 2.0],
    [-9.3, 0.8],
    [-8.2, 0.2],
    [-7.4, 1.3],
];

/** Tempat duduk saat gerak dikurangi (terlihat, tidak di bawah panel). */
export const CRITTER_SIT: Point2 = [-8.3, 2.5];

/**
 * Sel atlas (px) = ukuran bidang sprite di dunia, 32 texel per satuan sama
 * dengan properti. Tinggi pose diam 41 px sama dengan greepy-40 lama; sel
 * lebih besar karena bingkai loncat memanjang sampai 47 px.
 */
export const CRITTER_PX = [44, 47] as const;

/** Baris atlas per gerak; baris `asli` = greepy-40 apa adanya (gerak dikurangi). */
export const CRITTER_ROWS = {
    diam: 0,
    lari: 1,
    loncat: 2,
    gelinding: 3,
    putar: 4,
    asli: 5,
} as const;

/** Jumlah bingkai per baris atlas. */
export const CRITTER_FRAMES = {
    diam: 3,
    lari: 8,
    loncat: 7,
    gelinding: 8,
    putar: 8,
    asli: 1,
} as const;

/** Lari: jarak (satuan) dan laju (satuan/detik) per jenis. */
export const RUN: Record<
    RunLength,
    { distance: readonly [number, number]; speed: number }
> = {
    pendek: { distance: [1.2, 1.8], speed: 1.9 },
    sedang: { distance: [3.0, 4.0], speed: 2.2 },
    jauh: { distance: [5.5, 7.0], speed: 2.6 },
};

/** Satu siklus 8 bingkai lari = 1,3 satuan, supaya kaki tidak meluncur. */
export const RUN_STRIDE = 1.3;

/**
 * Menggelinding: jari-jari badan (satuan) dan laju rata-rata. Selalu satu
 * atau dua putaran penuh, jadi berhenti tegak di bingkai pertama.
 */
export const ROLL = { radius: 0.5, speed: 2.6 } as const;

/** Keliling badan = jarak satu putaran gelinding. */
export const ROLL_TURN = 2 * Math.PI * ROLL.radius;

/** Loncat: tinggi puncak (satuan), lama tiap fase (detik), dan jarak maju. */
export const JUMP = {
    apex: 0.55,
    crouch: 0.14,
    air: 0.5,
    land: 0.09,
    recover: 0.16,
    distance: [0.6, 1.2] as const,
} as const;

/** Loncat senang saat transaksi selesai: lebih tinggi, di tempat. */
export const HAPPY_JUMP = { apex: 0.8, air: 0.62 } as const;

/** Tinggi paling besar di atas jalan (dipakai tes bingkai dan panel). */
export const CRITTER_MAX_LIFT = HAPPY_JUMP.apex;

/** Lama satu bingkai berputar dan napas diam (detik). */
export const SPIN_FRAME = 0.09;
export const IDLE_FRAME = 0.26;

/** Napas diam: 3 bingkai bolak-balik. */
const IDLE_ORDER = [0, 1, 2, 1] as const;

/** Jeda diam di antara dua gerak (detik). */
export const PAUSE = [0.5, 1.4] as const;

/**
 * Bobot gerak berikutnya. Tingkat mutu 3–4 (`lite`) hanya lari dan loncat,
 * selain jeda diam.
 */
export const MOTION_WEIGHTS = {
    penuh: { lari: 0.45, loncat: 0.2, gelinding: 0.2, putar: 0.15 },
    ringan: { lari: 0.65, loncat: 0.35, gelinding: 0, putar: 0 },
} as const;

export const RUN_WEIGHTS: Record<RunLength, number> = {
    pendek: 0.4,
    sedang: 0.35,
    jauh: 0.25,
};

/** Gerak terpendek yang masih layak dijalankan (satuan). */
const MIN_RUN = 0.6;

/**
 * Panjang jalur terlihat paling pendek (satuan) agar greepy tampil (Tahap G2):
 * cukup untuk satu loncat terjauh (1,2) atau satu lari pendek (1,2–1,5),
 * ditambah sedikit ruang; berputar dan diam di tempat selalu muat. Lebih
 * pendek dari ini greepy disembunyikan.
 */
export const CRITTER_MIN_PATH = 1.5;

// ---- Jalur ---------------------------------------------------------------------

/** Titik Catmull-Rom tertutup pada segmen i, parameter t 0…1. */
function catmull(
    points: readonly Point2[],
    i: number,
    t: number,
): [number, number] {
    const n = points.length;
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i % n];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const t2 = t * t;
    const t3 = t2 * t;
    const f = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
            (-a + c) * t +
            (2 * a - 5 * b + 4 * c - d) * t2 +
            (-a + 3 * b - 3 * c + d) * t3);

    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

export type SampledPath = {
    points: [number, number][];
    /** Jarak dari titik pertama; jalur tertutup punya satu entri penutup. */
    cumulative: number[];
    length: number;
    /** Tertutup (angka delapan) atau terbuka (garis lantai Beranda, Tahap G2). */
    closed: boolean;
};

/** Jalur sebagai deretan titik berjarak sama (untuk gerak berkecepatan tetap). */
export function samplePath(
    points: readonly Point2[] = CRITTER_PATH,
    perSegment = 24,
): SampledPath {
    const sampled: [number, number][] = [];

    for (let i = 0; i < points.length; i++) {
        for (let k = 0; k < perSegment; k++) {
            sampled.push(catmull(points, i, k / perSegment));
        }
    }

    const cumulative = [0];

    for (let i = 1; i <= sampled.length; i++) {
        const a = sampled[i - 1];
        const b = sampled[i % sampled.length];
        cumulative.push(
            cumulative[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]),
        );
    }

    return {
        points: sampled,
        cumulative,
        length: cumulative[sampled.length],
        closed: true,
    };
}

/** Jalur angka delapan bawaan (login, lab, dan gerak dikurangi). */
export const CRITTER_LOOP: SampledPath = samplePath();

/** Garis lurus terbuka dari `a` ke `b`, titik berjarak paling jauh `step`. */
export function sampleLine(a: Point2, b: Point2, step = 0.05): SampledPath {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.ceil(length / step));
    const points: [number, number][] = [];
    const cumulative: number[] = [];

    for (let i = 0; i <= count; i++) {
        const t = i / count;
        points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        cumulative.push(length * t);
    }

    return { points, cumulative, length, closed: false };
}

/**
 * Posisi dan arah pada jarak `s` di sepanjang jalur: berputar di jalur
 * tertutup, dijepit ke ujung di jalur terbuka.
 */
export function pathAt(
    path: SampledPath,
    s: number,
): { x: number; z: number; dx: number; dz: number } {
    const n = path.points.length;
    const d = path.closed
        ? ((s % path.length) + path.length) % path.length
        : Math.min(path.length, Math.max(0, s));
    let lo = 0;
    let hi = path.closed ? n : n - 1;

    while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;

        if (path.cumulative[mid] <= d) {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    const a = path.points[lo];
    const b = path.points[(lo + 1) % n];
    const span = path.cumulative[lo + 1] - path.cumulative[lo] || 1;
    const t = (d - path.cumulative[lo]) / span;

    return {
        x: a[0] + (b[0] - a[0]) * t,
        z: a[1] + (b[1] - a[1]) * t,
        dx: b[0] - a[0],
        dz: b[1] - a[1],
    };
}

// ---- Bagian jalur yang terlihat --------------------------------------------------

/** Kotak di kanvas adegan (px CSS). */
export type ScreenRect = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

/** Kotak pandangan dasar kamera di kanvas (sama dengan `ViewFrame`). */
export type CanvasFrame = {
    x: number;
    y: number;
    width: number;
    height: number;
};

/** Jarak aman dari tepi area (px), juga untuk parallax kamera di login. */
export const CRITTER_SAFE_MARGIN = 24;

/**
 * Kotak layar sel greepy di titik jalan (x, z): selebar sel, dari jalan
 * sampai puncak loncat tertinggi. `frame` = kotak pandangan dasar di kanvas.
 */
export function critterScreenBox(
    x: number,
    z: number,
    frame: CanvasFrame,
): ScreenRect {
    const w = CRITTER_PX[0] / TEXELS_PER_UNIT;
    const h = CRITTER_PX[1] / TEXELS_PER_UNIT + CRITTER_MAX_LIFT;
    const corners: Vec3[] = [
        [x - w / 2, 0, z],
        [x + w / 2, 0, z],
        [x - w / 2, h, z],
        [x + w / 2, h, z],
    ];
    const aspect = frame.width / frame.height;
    const xs: number[] = [];
    const ys: number[] = [];

    for (const corner of corners) {
        const [nx, ny] = projectNdc(corner, aspect);
        xs.push(frame.x + ((nx + 1) / 2) * frame.width);
        ys.push(frame.y + ((1 - ny) / 2) * frame.height);
    }

    return {
        left: Math.min(...xs),
        top: Math.min(...ys),
        right: Math.max(...xs),
        bottom: Math.max(...ys),
    };
}

/**
 * Untuk tiap titik jalur: apakah kotak greepy utuh berada di dalam `area`
 * (px kanvas), dikurangi `margin` di keempat sisi.
 */
export function critterVisibility(
    points: readonly Point2[],
    frame: CanvasFrame,
    area: ScreenRect,
    margin = CRITTER_SAFE_MARGIN,
): boolean[] {
    return points.map(([x, z]) => {
        const box = critterScreenBox(x, z, frame);

        return (
            box.left >= area.left + margin &&
            box.right <= area.right - margin &&
            box.top >= area.top + margin &&
            box.bottom <= area.bottom - margin
        );
    });
}

/**
 * Deret `true` terpanjang di larik melingkar: indeks awal dan panjangnya, atau
 * null bila tidak ada satu pun.
 */
export function longestRun(
    flags: readonly boolean[],
): { start: number; count: number } | null {
    const n = flags.length;
    const firstOff = flags.indexOf(false);

    if (n === 0) {
        return null;
    }

    if (firstOff < 0) {
        return { start: 0, count: n };
    }

    let best: { start: number; count: number } | null = null;
    let start = 0;
    let count = 0;

    // Mulai tepat setelah satu `false`, supaya deret yang melintasi akhir
    // larik terhitung utuh.
    for (let k = 1; k <= n; k++) {
        const i = (firstOff + k) % n;

        if (!flags[i]) {
            count = 0;
            continue;
        }

        if (count === 0) {
            start = i;
        }

        count++;

        if (!best || count > best.count) {
            best = { start, count };
        }
    }

    return best;
}

// ---- Mesin keadaan -------------------------------------------------------------

export type CritterPose = {
    x: number;
    z: number;
    /** Tinggi di atas jalan (loncat). */
    y: number;
    /** 1 = menghadap ke kanan layar (arah gambar atlas), -1 = dicermin. */
    facing: 1 | -1;
    state: CritterState;
    /** Jenis lari, hanya saat lari. */
    run: RunLength | null;
    /** Sel atlas. */
    row: number;
    col: number;
    /** Skala sprite: hanya duduk (gerak dikurangi) yang sedikit pipih, sama seperti B2b. */
    scaleX: number;
    scaleY: number;
    /** false = tidak ada potongan jalur yang terlihat utuh. */
    visible: boolean;
};

export type CritterEvent = {
    type: 'percik';
    x: number;
    z: number;
    strength: number;
};

export type CritterContext = {
    /** Gerak diizinkan (prefers-reduced-motion: duduk diam). */
    motion: boolean;
    /** Tingkat mutu rendah (3–4): hanya diam, lari, dan loncat. */
    lite?: boolean;
    isWet: (x: number, z: number) => boolean;
};

type Plan =
    | { kind: 'diam'; duration: number }
    | { kind: 'lari'; run: RunLength; distance: number }
    | { kind: 'loncat'; distance: number; happy: boolean }
    | { kind: 'gelinding'; turns: number }
    | { kind: 'putar'; turns: number };

/** Lama loncat (detik). */
export function jumpDuration(happy = false): number {
    return (
        JUMP.crouch +
        (happy ? HAPPY_JUMP.air : JUMP.air) +
        JUMP.land +
        JUMP.recover
    );
}

/** Pose duduk tetap (gerak dikurangi): greepy-40 asli, sedikit pipih. */
const SIT_POSE: CritterPose = {
    x: CRITTER_SIT[0],
    z: CRITTER_SIT[1],
    y: 0,
    facing: 1,
    state: 'duduk',
    run: null,
    row: CRITTER_ROWS.asli,
    col: 0,
    scaleX: 1.08,
    scaleY: 0.88,
    visible: true,
};

export class Critter {
    private route: SampledPath = CRITTER_LOOP;
    private readonly rand: () => number;
    /** Jarak di jalur (boleh melewati panjang jalur; `pathAt` memutar). */
    private s = 0;
    /** Arah di jalur: 1 maju, -1 mundur (mundur hanya di potongan jalur). */
    private dir: 1 | -1 = 1;
    /** Potongan jalur yang terlihat [lo, hi] (satuan); null = seluruh jalur. */
    private span: { lo: number; hi: number } | null = null;
    private hidden = false;
    /**
     * Gerak dikurangi: duduk di `CRITTER_SIT` (login, lab; `setArea`) atau di
     * awal jalur lantai Beranda (`setPath`, Tahap G3).
     */
    private sitOnPath = false;
    private plan: Plan = { kind: 'diam', duration: 0.4 };
    private queue: Plan[] = [];
    private t = 0;
    private travelled = 0;
    private landed = false;
    private nextSplash = 0;
    private facing: 1 | -1 = 1;
    state: CritterState = 'diam';

    constructor(seed = 5) {
        this.rand = seededRandom(seed);
    }

    /** Jalur yang sedang dipakai (angka delapan, atau garis lantai Beranda). */
    get path(): SampledPath {
        return this.route;
    }

    private between(range: readonly [number, number]): number {
        return range[0] + this.rand() * (range[1] - range[0]);
    }

    private pick<K extends string>(weights: Record<K, number>): K {
        const keys = Object.keys(weights) as K[];
        const total = keys.reduce((sum, k) => sum + weights[k], 0);
        let r = this.rand() * total;

        for (const k of keys) {
            r -= weights[k];

            if (r < 0 && weights[k] > 0) {
                return k;
            }
        }

        return keys.find((k) => weights[k] > 0) ?? keys[0];
    }

    /**
     * Titik jalur angka delapan yang terlihat utuh (dari `critterVisibility`),
     * atau null = seluruh jalur.
     */
    setArea(flags: readonly boolean[] | null): void {
        this.sitOnPath = false;
        this.usePath(CRITTER_LOOP, flags);
    }

    /**
     * Ganti jalur (Tahap G2). `flags` = titik yang boleh dipakai; greepy
     * memakai deret terpanjang (null = seluruh jalur). `path` null, tanpa
     * titik yang boleh, atau potongan lebih pendek dari `CRITTER_MIN_PATH`:
     * disembunyikan. Posisi pindah ke titik terdekat di potongan baru; bila
     * jauh dari tempat semula, greepy berhenti dulu (jeda diam). Gerak
     * dikurangi (Tahap G3): duduk di awal potongan, atau tersembunyi tanpa
     * jalur.
     */
    setPath(
        path: SampledPath | null,
        flags: readonly boolean[] | null = null,
    ): void {
        this.sitOnPath = true;
        this.usePath(path, flags);
    }

    private usePath(
        path: SampledPath | null,
        flags: readonly boolean[] | null,
    ): void {
        const run = path && flags ? longestRun(flags) : null;

        if (!path || (flags && !run)) {
            this.hidden = true;

            return;
        }

        const { cumulative, length, points } = path;
        let span: { lo: number; hi: number } | null = null;

        if (run && run.count < points.length) {
            const last = run.start + run.count - 1;
            span = {
                lo: cumulative[run.start],
                hi:
                    last < points.length
                        ? cumulative[last]
                        : cumulative[last - points.length] + length,
            };
        } else if (!path.closed) {
            span = { lo: 0, hi: length };
        }

        if ((span ? span.hi - span.lo : length) < CRITTER_MIN_PATH) {
            this.hidden = true;

            return;
        }

        const here = pathAt(this.route, this.s);
        const changed = path !== this.route;
        this.route = path;
        this.span = span;
        this.hidden = false;

        if (!changed && span && path.closed) {
            // Jarak di jalur tertutup: cari putaran yang jatuh di potongan.
            const s = ((this.s % length) + length) % length;
            this.s = s < span.lo && s + length <= span.hi ? s + length : s;
        }

        if (!changed && (!span || (this.s >= span.lo && this.s <= span.hi))) {
            return;
        }

        // Titik terdekat di potongan (jarak di jalur tertutup boleh melewati
        // panjang jalur; `pathAt` memutarnya).
        let best = span ? span.lo : 0;
        let bestD = Infinity;
        const first = run && span ? run.start : 0;
        const count = run && span ? run.count : points.length;

        for (let k = 0; k < count; k++) {
            const i = (first + k) % points.length;
            const d = Math.hypot(points[i][0] - here.x, points[i][1] - here.z);

            if (d < bestD) {
                bestD = d;
                best =
                    cumulative[i] + (first + k >= points.length ? length : 0);
            }
        }

        this.s = best;

        if (bestD > 0.05) {
            // Sedang bergerak: berhenti dulu di tempat yang baru.
            this.queue = [];
            this.begin({ kind: 'diam', duration: this.between(PAUSE) });
        }
    }

    /** Senang saat transaksi selesai: loncat tinggi di tempat, lalu berputar. */
    reactToCheckout(): void {
        this.queue = [{ kind: 'putar', turns: 1 }];
        this.begin({ kind: 'loncat', distance: 0, happy: true });
    }

    /** Lab: jalankan satu gerak sekarang, lalu kembali memilih acak. */
    force(motion: CritterMotion, run: RunLength = 'sedang'): void {
        this.queue = [];
        this.begin(this.planFor(motion, run));
    }

    private planFor(motion: CritterMotion, run?: RunLength): Plan {
        switch (motion) {
            case 'diam':
                return { kind: 'diam', duration: this.between([1.4, 2.4]) };
            case 'lari': {
                const length = run ?? this.pick(RUN_WEIGHTS);

                return {
                    kind: 'lari',
                    run: length,
                    distance: this.between(RUN[length].distance),
                };
            }
            case 'loncat':
                return {
                    kind: 'loncat',
                    distance: this.between(JUMP.distance),
                    happy: false,
                };
            case 'gelinding':
                return { kind: 'gelinding', turns: this.rand() < 0.7 ? 1 : 2 };
            case 'putar':
                return { kind: 'putar', turns: this.rand() < 0.7 ? 1 : 2 };
        }
    }

    /** Jarak yang muat di potongan jalur; membalik arah bila di belakang lebih lapang. */
    private fit(distance: number): number {
        if (!this.span) {
            return distance;
        }

        const ahead =
            this.dir > 0 ? this.span.hi - this.s : this.s - this.span.lo;
        const behind =
            this.dir > 0 ? this.s - this.span.lo : this.span.hi - this.s;

        if (ahead < distance && behind > ahead) {
            this.dir = this.dir > 0 ? -1 : 1;

            return Math.min(distance, behind);
        }

        return Math.min(distance, ahead);
    }

    private begin(plan: Plan): void {
        let next = plan;

        if (next.kind === 'lari') {
            const distance = this.fit(next.distance);
            next =
                distance >= MIN_RUN
                    ? { ...next, distance }
                    : { kind: 'putar', turns: 1 };
        } else if (next.kind === 'gelinding') {
            const turns = Math.min(
                next.turns,
                Math.floor(this.fit(next.turns * ROLL_TURN) / ROLL_TURN),
            );
            next =
                turns >= 1 ? { ...next, turns } : { kind: 'putar', turns: 1 };
        } else if (next.kind === 'loncat' && next.distance > 0) {
            next = { ...next, distance: this.fit(next.distance) };
        }

        this.plan = next;
        this.state = next.kind;
        this.t = 0;
        this.travelled = 0;
        this.landed = false;
    }

    /**
     * Ruang paling lapang di potongan jalur (satuan): ke depan atau ke
     * belakang dari posisi sekarang. Jalur tertutup utuh: tak terbatas.
     */
    room(): number {
        if (!this.span) {
            return Infinity;
        }

        return Math.max(this.span.hi - this.s, this.s - this.span.lo);
    }

    /**
     * Gerak acak yang muat di ruang yang tersisa (Tahap G2): lari hanya bila
     * lari pendek muat, dan hanya jenis lari yang jarak terpendeknya muat (lari
     * jauh perlu 5,5 satuan); menggelinding hanya bila satu putaran badan
     * (3,14 satuan) muat. Loncat, berputar, dan diam selalu boleh.
     */
    private choose(lite: boolean): Plan {
        const room = this.room();
        const base = lite ? MOTION_WEIGHTS.ringan : MOTION_WEIGHTS.penuh;
        const motion = this.pick({
            lari: room >= RUN.pendek.distance[0] ? base.lari : 0,
            loncat: base.loncat,
            gelinding: room >= ROLL_TURN ? base.gelinding : 0,
            putar: base.putar,
        });

        if (motion === 'lari') {
            const run = this.pick(
                Object.fromEntries(
                    (Object.keys(RUN) as RunLength[]).map((k) => [
                        k,
                        RUN[k].distance[0] <= room ? RUN_WEIGHTS[k] : 0,
                    ]),
                ) as Record<RunLength, number>,
            );
            const [min, max] = RUN[run].distance;

            return {
                kind: 'lari',
                run,
                distance: this.between([min, Math.min(max, room)]),
            };
        }

        if (motion === 'gelinding') {
            return {
                kind: 'gelinding',
                turns: room >= 2 * ROLL_TURN && this.rand() >= 0.7 ? 2 : 1,
            };
        }

        return this.planFor(motion);
    }

    /** Gerak berikutnya: antrean dulu, lalu jeda diam, lalu pilihan acak berbobot. */
    private advance(lite: boolean): void {
        const queued = this.queue.shift();

        if (queued) {
            this.begin(queued);
        } else if (this.plan.kind !== 'diam') {
            this.begin({ kind: 'diam', duration: this.between(PAUSE) });
        } else {
            this.begin(this.choose(lite));
        }
    }

    /**
     * Pose duduk (gerak dikurangi, greepy-40 asli). Login dan lab: titik tetap
     * `CRITTER_SIT`, selalu terlihat (tidak berubah). Beranda (Tahap G3): di
     * awal potongan jalur lantai, jadi di ruang terbuka; tanpa jalur yang sah
     * greepy disembunyikan.
     */
    sitPose(): CritterPose {
        if (!this.sitOnPath) {
            return { ...SIT_POSE };
        }

        const at = pathAt(this.route, this.span?.lo ?? 0);

        return { ...SIT_POSE, x: at.x, z: at.z, visible: !this.hidden };
    }

    /** Geser sepanjang jalur sejauh `delta` (searah `dir`), dijaga di potongan. */
    private move(delta: number): void {
        this.s += this.dir * delta;

        if (this.span) {
            this.s = Math.min(this.span.hi, Math.max(this.span.lo, this.s));
        }
    }

    update(
        dt: number,
        ctx: CritterContext,
    ): { pose: CritterPose; events: CritterEvent[] } {
        const events: CritterEvent[] = [];

        if (!ctx.motion) {
            return { pose: this.sitPose(), events };
        }

        this.t += dt;
        const plan = this.plan;
        let row: number = CRITTER_ROWS.diam;
        let col = 0;
        let y = 0;
        let moving = false;
        let done = false;

        switch (plan.kind) {
            case 'diam':
                col = IDLE_ORDER[Math.floor(this.t / IDLE_FRAME) % 4];
                done = this.t >= plan.duration;
                break;

            case 'lari': {
                const step = Math.min(
                    RUN[plan.run].speed * dt,
                    plan.distance - this.travelled,
                );
                this.move(step);
                this.travelled += step;
                row = CRITTER_ROWS.lari;
                col =
                    Math.floor((this.travelled / RUN_STRIDE) * 8) %
                    CRITTER_FRAMES.lari;
                moving = true;
                done = this.travelled >= plan.distance - 1e-6;
                break;
            }

            case 'gelinding': {
                const total = plan.turns * ROLL_TURN;
                // Pelan di awal dan akhir, laju rata-rata ROLL.speed.
                const k = Math.min(1, this.t / (total / ROLL.speed));
                const at = (total * (1 - Math.cos(Math.PI * k))) / 2;
                this.move(at - this.travelled);
                this.travelled = at;
                row = CRITTER_ROWS.gelinding;
                col =
                    Math.floor((at / ROLL_TURN) * 8 + 1e-6) %
                    CRITTER_FRAMES.gelinding;
                moving = true;
                done = k >= 1;
                break;
            }

            case 'loncat': {
                const air = plan.happy ? HAPPY_JUMP.air : JUMP.air;
                const apex = plan.happy ? HAPPY_JUMP.apex : JUMP.apex;
                const t = this.t;
                row = CRITTER_ROWS.loncat;

                if (t < JUMP.crouch) {
                    col = 0;
                } else if (t < JUMP.crouch + air) {
                    const k = (t - JUMP.crouch) / air;
                    y = apex * Math.sin(Math.PI * k);
                    col = k < 0.18 ? 1 : k < 0.42 ? 2 : k < 0.62 ? 3 : 4;
                    const at = plan.distance * k;
                    this.move(at - this.travelled);
                    this.travelled = at;
                    moving = plan.distance > 0;
                } else if (t < JUMP.crouch + air + JUMP.land) {
                    col = 5;
                    this.move(plan.distance - this.travelled);
                    this.travelled = plan.distance;

                    if (!this.landed) {
                        this.landed = true;
                        const at = pathAt(this.path, this.s);

                        if (ctx.isWet(at.x, at.z)) {
                            events.push({
                                type: 'percik',
                                x: at.x,
                                z: at.z,
                                strength: 1.2,
                            });
                        }
                    }
                } else {
                    col = 6;
                }

                done = t >= jumpDuration(plan.happy);
                break;
            }

            case 'putar':
                row = CRITTER_ROWS.putar;
                col = Math.floor(this.t / SPIN_FRAME) % CRITTER_FRAMES.putar;
                done = this.t >= plan.turns * CRITTER_FRAMES.putar * SPIN_FRAME;

                if (done) {
                    col = 0;
                }

                break;
        }

        const at = pathAt(this.path, this.s);

        if (moving && Math.abs(at.dx) > 1e-4) {
            this.facing = at.dx * this.dir > 0 ? 1 : -1;
        }

        // Memercik saat berlari atau menggelinding di genangan.
        if (
            (plan.kind === 'lari' || plan.kind === 'gelinding') &&
            ctx.isWet(at.x, at.z)
        ) {
            this.nextSplash -= dt;

            if (this.nextSplash <= 0) {
                this.nextSplash = 0.22;
                events.push({
                    type: 'percik',
                    x: at.x,
                    z: at.z,
                    strength: 0.9,
                });
            }
        }

        const pose: CritterPose = {
            x: at.x,
            z: at.z,
            y,
            facing: this.facing,
            state: plan.kind,
            run: plan.kind === 'lari' ? plan.run : null,
            row,
            col,
            scaleX: 1,
            scaleY: 1,
            visible: !this.hidden,
        };

        if (done) {
            this.advance(ctx.lite ?? false);
        }

        return { pose, events };
    }
}
