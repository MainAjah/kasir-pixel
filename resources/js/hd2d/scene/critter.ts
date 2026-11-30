/**
 * Greepy, hewan kecil yang berlari di adegan (Tahap B2b). Logika murni:
 * jalur angka delapan di sisi kiri dan state machine sederhana. Sprite asli
 * hanya satu bingkai, jadi semua gerak dibuat dari transformasi bingkai itu
 * (memantul, memipih-memanjang, condong, cermin, berputar), tanpa bingkai baru.
 *
 * Dites Vitest tanpa three.js.
 */
import { seededRandom } from './logic';

export type CritterState =
    | 'lari'
    | 'diam'
    | 'duduk'
    | 'kejar'
    | 'lompat'
    | 'kibas'
    | 'senang';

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

/** Ukuran sprite (px) dan skala dunia: 32 texel per satuan, sama dengan properti. */
export const CRITTER_PX = [40, 41] as const;

export const CRITTER_SPEED = 1.7;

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

/** Jalur sebagai deretan titik berjarak sama (untuk gerak berkecepatan tetap). */
export function samplePath(
    points: readonly Point2[] = CRITTER_PATH,
    perSegment = 24,
): { points: [number, number][]; cumulative: number[]; length: number } {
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

    return { points: sampled, cumulative, length: cumulative[sampled.length] };
}

/** Posisi dan arah pada jarak `s` di sepanjang jalur (berputar). */
export function pathAt(
    path: ReturnType<typeof samplePath>,
    s: number,
): { x: number; z: number; dx: number; dz: number } {
    const d = ((s % path.length) + path.length) % path.length;
    let lo = 0;
    let hi = path.points.length;

    while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;

        if (path.cumulative[mid] <= d) {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    const a = path.points[lo];
    const b = path.points[(lo + 1) % path.points.length];
    const span = path.cumulative[lo + 1] - path.cumulative[lo] || 1;
    const t = (d - path.cumulative[lo]) / span;

    return {
        x: a[0] + (b[0] - a[0]) * t,
        z: a[1] + (b[1] - a[1]) * t,
        dx: b[0] - a[0],
        dz: b[1] - a[1],
    };
}

// ---- State machine -------------------------------------------------------------

export type CritterPose = {
    x: number;
    z: number;
    /** Tinggi lompatan di atas jalan. */
    y: number;
    /** 1 = menghadap kanan (arah gambar asli), -1 = dicermin ke kiri. */
    facing: 1 | -1;
    squashX: number;
    squashY: number;
    /** Condong (radian, di bidang layar). */
    lean: number;
    /** Putaran (radian) untuk efek berputar senang. */
    spin: number;
    state: CritterState;
    /** Kunang-kunang yang dikejar (hanya saat "kejar"). */
    lure: { x: number; y: number; z: number; glow: number } | null;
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
    isWet: (x: number, z: number) => boolean;
};

const DURATION: Record<
    Exclude<CritterState, 'lari'>,
    readonly [number, number]
> = {
    diam: [1.2, 2.0],
    duduk: [2.6, 4.2],
    kejar: [2.4, 2.8],
    lompat: [0.6, 0.6],
    kibas: [0.7, 0.7],
    senang: [1.4, 1.4],
};

export class Critter {
    private readonly path = samplePath();
    private readonly rand: () => number;
    private s = 0;
    private stateTime = 0;
    private stateLength = 0;
    private runFor: number;
    /** Lama berlari sejak berhenti terakhir (lintas kibas). */
    private running = 0;
    private wasWet = false;
    private nextSplash = 0;
    private facing: 1 | -1 = 1;
    state: CritterState = 'lari';

    constructor(seed = 5) {
        this.rand = seededRandom(seed);
        this.runFor = this.between(5, 9);
    }

    private between(a: number, b: number): number {
        return a + this.rand() * (b - a);
    }

    private enter(state: CritterState): void {
        this.state = state;
        this.stateTime = 0;
        this.stateLength =
            state === 'lari' ? 0 : this.between(...DURATION[state]);

        // Waktu lari dihitung lintas kibas: hanya berhenti sungguhan (diam,
        // duduk, kejar, lompat, senang) yang memulai hitungan baru.
        if (state !== 'lari' && state !== 'kibas') {
            this.running = 0;
            this.runFor = this.between(5, 10);
        }
    }

    /** Senang saat transaksi selesai: dua lompatan sambil berputar. */
    reactToCheckout(): void {
        this.enter('senang');
    }

    update(
        dt: number,
        ctx: CritterContext,
    ): { pose: CritterPose; events: CritterEvent[] } {
        const events: CritterEvent[] = [];

        if (!ctx.motion) {
            return {
                pose: {
                    x: CRITTER_SIT[0],
                    z: CRITTER_SIT[1],
                    y: 0,
                    facing: 1,
                    squashX: 1.08,
                    squashY: 0.88,
                    lean: 0,
                    spin: 0,
                    state: 'duduk',
                    lure: null,
                },
                events,
            };
        }

        this.stateTime += dt;
        const t = this.stateTime;
        const moving =
            this.state === 'lari' ||
            this.state === 'kejar' ||
            this.state === 'kibas' ||
            this.state === 'senang';
        const speed =
            this.state === 'kejar'
                ? CRITTER_SPEED * 1.5
                : this.state === 'kibas'
                  ? CRITTER_SPEED * 0.35
                  : this.state === 'senang'
                    ? CRITTER_SPEED * 0.25
                    : CRITTER_SPEED;

        if (moving) {
            this.s += speed * dt;
        }

        if (this.state === 'lari' || this.state === 'kibas') {
            this.running += dt;
        }

        const at = pathAt(this.path, this.s);

        if (Math.abs(at.dx) > 1e-4) {
            this.facing = at.dx > 0 ? 1 : -1;
        }

        let y = 0;
        let squashX = 1;
        let squashY = 1;
        let lean = 0;
        let spin = 0;
        let lure: CritterPose['lure'] = null;
        const step = this.s * 3.2;

        switch (this.state) {
            case 'lari': {
                y = Math.abs(Math.sin(step)) * 0.12;
                squashY = 1 + Math.sin(step * 2) * 0.05;
                squashX = 2 - squashY;
                lean = -0.1 * this.facing;

                if (this.running > this.runFor) {
                    const r = this.rand();
                    this.enter(
                        r < 0.4 ? 'diam' : r < 0.75 ? 'kejar' : 'lompat',
                    );
                }

                break;
            }

            case 'diam':
                squashY = 1 + Math.sin(t * 4) * 0.02;
                squashX = 2 - squashY;

                if (t > this.stateLength) {
                    this.enter(this.rand() < 0.5 ? 'duduk' : 'lari');
                }

                break;

            case 'duduk':
                squashX = 1.08;
                squashY = 0.88;

                if (t > this.stateLength) {
                    this.enter('lari');
                }

                break;

            case 'kejar': {
                y = Math.abs(Math.sin(step * 0.8)) * 0.26;
                lean = -0.16 * this.facing;
                // Kunang-kunang terbang di depan, lalu naik dan menghilang.
                const ahead = pathAt(this.path, this.s + 1.3);
                const k = t / this.stateLength;
                lure = {
                    x: ahead.x + Math.sin(t * 5) * 0.25,
                    y: 0.7 + Math.sin(t * 7) * 0.15 + Math.max(0, k - 0.7) * 6,
                    z: ahead.z + Math.cos(t * 4) * 0.2,
                    glow: k > 0.85 ? (1 - k) / 0.15 : 1,
                };

                if (t > this.stateLength) {
                    this.enter('diam');
                }

                break;
            }

            case 'lompat': {
                const k = Math.min(1, t / this.stateLength);
                y = Math.sin(Math.PI * k) * 0.5;
                squashY = k < 0.15 ? 0.85 : k > 0.9 ? 0.9 : 1.1;
                squashX = 2 - squashY;

                if (t > this.stateLength) {
                    this.enter('lari');
                }

                break;
            }

            case 'kibas': {
                const decay = 1 - t / this.stateLength;
                squashX = 1 + Math.sin(t * 42) * 0.12 * decay;
                squashY = 1 - Math.sin(t * 42) * 0.05 * decay;

                if (t > this.stateLength) {
                    this.enter('lari');
                }

                break;
            }

            case 'senang': {
                const k = Math.min(1, t / this.stateLength);
                y = Math.abs(Math.sin(2 * Math.PI * k)) * 0.55;
                spin = k * 4 * Math.PI;
                squashY = 1.05;
                squashX = 0.95;

                if (t > this.stateLength) {
                    this.enter('lari');
                }

                break;
            }
        }

        // Air: memercik saat berlari di genangan, mengibas setelah keluar.
        const wet = ctx.isWet(at.x, at.z);

        if (wet && moving && y < 0.08) {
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

        if (
            this.wasWet &&
            !wet &&
            (this.state === 'lari' || this.state === 'kejar')
        ) {
            this.enter('kibas');
        }

        this.wasWet = wet;

        return {
            pose: {
                x: at.x,
                z: at.z,
                y,
                facing: this.facing,
                squashX,
                squashY,
                lean,
                spin,
                state: this.state,
                lure,
            },
            events,
        };
    }
}
