/**
 * Logika murni adegan HD-2D (Tahap B2), tanpa three.js dan tanpa DOM, dites Vitest.
 */

/** Batas pixelRatio renderer (spesifikasi: maksimal 1,5). */
export const MAX_PIXEL_RATIO = 1.5;

export function cappedPixelRatio(devicePixelRatio: number | undefined): number {
    const dpr =
        Number.isFinite(devicePixelRatio) && (devicePixelRatio ?? 0) > 0
            ? (devicePixelRatio as number)
            : 1;

    return Math.min(dpr, MAX_PIXEL_RATIO);
}

/**
 * Mode mutu. Otomatis: penjaga mutu (quality.ts) menurunkan tingkat 0…4
 * tanpa tombol. Tinggi = tingkat 0 tetap, Ringan = tingkat 4 tetap (tanpa
 * post-processing dan bayangan); keduanya hanya untuk pengujian di lab.
 */
export type QualityMode = 'tinggi' | 'ringan' | 'otomatis';

/** Gerak yang boleh berjalan (prefers-reduced-motion mematikan semuanya). */
export type MotionSettings = {
    parallax: boolean;
    flicker: boolean;
    fireflies: boolean;
    breathing: boolean;
    twinkle: boolean;
    grain: boolean;
    /** Tahap B2b: awan bergeser dan cakrawala berubah pelan. */
    clouds: boolean;
    /** Tahap B2b: gerimis, percikan, tetesan, dan riak. */
    rain: boolean;
    /** Tahap B2b: hewan berlari (bila mati: duduk diam di satu tempat). */
    critter: boolean;
};

export function motionSettings(
    reducedMotion: boolean,
    finePointer = true,
): MotionSettings {
    const on = !reducedMotion;

    return {
        parallax: on && finePointer,
        flicker: on,
        fireflies: on,
        breathing: on,
        twinkle: on,
        grain: on,
        clouds: on,
        rain: on,
        critter: on,
    };
}

/** Tingkat gerimis (Tahap B2b). Bawaan Ringan. */
export type RainLevel = 'mati' | 'ringan' | 'normal';

export const RAIN_STREAKS: Record<RainLevel, number> = {
    mati: 0,
    ringan: 240,
    normal: 480,
};

/** Jumlah garis hujan setelah dikali skala mutu (0…1), dibulatkan. */
export function rainCount(level: RainLevel, scale = 1): number {
    return Math.round(RAIN_STREAKS[level] * Math.min(1, Math.max(0, scale)));
}

/** Percikan per detik di genangan dan jalan untuk sejumlah garis hujan. */
export function splashRate(streaks: number): number {
    return streaks * 0.014;
}

/** Waktu jatuh bebas (detik) dari ketinggian `height` dengan gravitasi `g`. */
export function fallTime(height: number, g = 9.8): number {
    return height > 0 ? Math.sqrt((2 * height) / g) : 0;
}

/** Geser warna cakrawala 0…1, sangat pelan (kosinus berperiode `period` detik). */
export function horizonDrift(time: number, period: number): number {
    return period > 0 ? 0.5 - 0.5 * Math.cos((2 * Math.PI * time) / period) : 0;
}

/**
 * Kedip lampu minyak: halus, berbenih, selalu di antara 0,85 dan 1,15.
 * Dua gelombang tak sebanding ditambah denyut kecil agar tidak terasa berulang.
 */
export function lampFlicker(time: number, seed: number): number {
    const slow = Math.sin(time * 2.3 + seed * 1.7) * 0.05;
    const fast = Math.sin(time * 11.7 + seed * 4.1) * 0.035;
    const gust = Math.max(0, Math.sin(time * 0.9 + seed)) ** 6 * -0.06;

    return Math.min(1.15, Math.max(0.85, 1 + slow + fast + gust));
}

/** Garis fokus tilt-shift (0 = bawah layar, 1 = atas) dari NDC y titik fokus. */
export function focusLine(ndcY: number): number {
    if (!Number.isFinite(ndcY)) {
        return 0.4;
    }

    return Math.min(0.95, Math.max(0.05, (ndcY + 1) / 2));
}

/**
 * Kekuatan blur tilt-shift untuk shader addons (h = kekuatan / lebar). Dengan
 * kekuatan k, tepi layar terjauh dari garis fokus kabur ±4·k·jarak piksel.
 */
export function tiltStep(strength: number, sizePx: number): number {
    return sizePx > 0 ? strength / sizePx : 0;
}

/** Target geser kamera dari posisi kursor (-1…1), dalam satuan dunia. */
export const PARALLAX_RANGE = { x: 0.6, y: 0.25 } as const;

export function parallaxTarget(
    pointerX: number,
    pointerY: number,
    enabled: boolean,
): { x: number; y: number } {
    if (!enabled) {
        return { x: 0, y: 0 };
    }

    const clamp = (v: number) => Math.min(1, Math.max(-1, v || 0));

    return {
        x: clamp(pointerX) * PARALLAX_RANGE.x,
        y: clamp(pointerY) * PARALLAX_RANGE.y,
    };
}

/** Mendekat ke target dengan waktu paruh (detik), tidak bergantung laju bingkai. */
export function approach(
    current: number,
    target: number,
    dt: number,
    halfLife: number,
): number {
    if (halfLife <= 0) {
        return target;
    }

    return target + (current - target) * 0.5 ** (dt / halfLife);
}

/** Generator acak berbenih (mulberry32) untuk bintang, kunang-kunang, siluet kota. */
export function seededRandom(seed: number): () => number {
    let a = seed >>> 0;

    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Kilatan transaksi: naik cepat lalu pudar, selesai dalam `duration` detik. */
export function flashLevel(elapsed: number, duration = 0.45): number {
    if (elapsed < 0 || elapsed >= duration) {
        return 0;
    }

    const rise = 0.06;

    return elapsed < rise
        ? elapsed / rise
        : 1 - (elapsed - rise) / (duration - rise);
}
