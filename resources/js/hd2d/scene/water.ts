/**
 * Logika air murni (Tahap B2b): bentuk genangan mengikuti cekungan batu,
 * buffer riak, dan cek titik basah. Tanpa three.js dan DOM, dites Vitest.
 */
import { GROUND, WATER_TEXELS } from './layout';
import type { Puddle } from './layout';
import { seededRandom } from './logic';

/** Kecerahan tekstur batu (0…1) per texel. */
export type StoneLuminance = {
    width: number;
    height: number;
    values: Float32Array;
};

/** Satu ubin tekstur jalan (256 px) = 8 satuan dunia. */
const TILE_UNITS = 256 / WATER_TEXELS;

/**
 * Kecerahan batu di bawah titik dunia (x, z), dengan pemetaan UV yang sama
 * dengan bidang jalan (u dari GROUND.x0, v dari GROUND.z1, gambar dibalik y).
 */
export function stoneHeight(
    lum: StoneLuminance | null,
    x: number,
    z: number,
): number {
    if (!lum) {
        return 0.4;
    }

    const fract = (v: number) => v - Math.floor(v);
    const u = fract((x - GROUND.x0) / TILE_UNITS);
    const v = fract((GROUND.z1 - z) / TILE_UNITS);
    const col = Math.min(lum.width - 1, Math.floor(u * lum.width));
    const row = Math.min(lum.height - 1, Math.floor((1 - v) * lum.height));

    return lum.values[row * lum.width + col];
}

export type PuddleMask = {
    puddle: Puddle;
    /** Texel: lebar (x) dan tinggi (baris 0 = sisi jauh, z terkecil). */
    width: number;
    height: number;
    /** 255 = air, 0 = kering. */
    data: Uint8Array;
};

/**
 * Bentuk genangan: elips bergelombang dikurangi tinggi batu. Batu terang
 * (menonjol) tetap kering di tepi, celah gelap terisi air, sehingga garis tepi
 * mengikuti batu, bukan elips mulus. Satu texel = 1/32 satuan, sejajar jalan.
 */
export function puddleMask(
    puddle: Puddle,
    lum: StoneLuminance | null,
): PuddleMask {
    const width = Math.max(2, Math.round(puddle.w * WATER_TEXELS));
    const height = Math.max(2, Math.round(puddle.d * WATER_TEXELS));
    const data = new Uint8Array(width * height);
    const rand = seededRandom(puddle.seed);
    const [a, b, c] = [rand() * 6.28, rand() * 6.28, rand() * 6.28];

    for (let j = 0; j < height; j++) {
        const z = puddle.z - puddle.d / 2 + (j + 0.5) / WATER_TEXELS;

        for (let i = 0; i < width; i++) {
            const x = puddle.x - puddle.w / 2 + (i + 0.5) / WATER_TEXELS;
            const nx = (x - puddle.x) / (puddle.w / 2);
            const nz = (z - puddle.z) / (puddle.d / 2);
            const angle = Math.atan2(nz, nx);
            const radius =
                1 +
                0.16 * Math.sin(3 * angle + a) +
                0.09 * Math.sin(5 * angle + b) +
                0.05 * Math.sin(8 * angle + c);
            const ellipse = 1 - (nx * nx + nz * nz) / (radius * radius);
            const depth =
                ellipse * 1.25 - (stoneHeight(lum, x, z) - 0.32) * 0.9;

            data[j * width + i] = depth > 0.12 ? 255 : 0;
        }
    }

    return { puddle, width, height, data };
}

/** Bagian air dalam genangan (0…1), untuk tes dan penilaian bentuk. */
export function wetRatio(mask: PuddleMask): number {
    let wet = 0;

    for (const v of mask.data) {
        wet += v > 0 ? 1 : 0;
    }

    return wet / mask.data.length;
}

/** Titik dunia (x, z) jatuh di air genangan mana pun. */
export function isWet(
    masks: readonly PuddleMask[],
    x: number,
    z: number,
): boolean {
    for (const m of masks) {
        const p = m.puddle;
        const i = Math.floor((x - (p.x - p.w / 2)) * WATER_TEXELS);
        const j = Math.floor((z - (p.z - p.d / 2)) * WATER_TEXELS);

        if (i >= 0 && j >= 0 && i < m.width && j < m.height) {
            if (m.data[j * m.width + i] > 0) {
                return true;
            }
        }
    }

    return false;
}

/** Titik air acak di genangan (untuk percikan hujan), berbenih. */
export function wetPoints(
    masks: readonly PuddleMask[],
    count: number,
    seed = 31,
): [number, number][] {
    const rand = seededRandom(seed);
    const points: [number, number][] = [];
    let guard = 0;

    while (points.length < count && guard < count * 60 && masks.length > 0) {
        guard++;
        const m = masks[Math.floor(rand() * masks.length)];
        const p = m.puddle;
        const x = p.x - p.w / 2 + rand() * p.w;
        const z = p.z - p.d / 2 + rand() * p.d;

        if (isWet([m], x, z)) {
            points.push([x, z]);
        }
    }

    return points;
}

/** Riak lingkaran yang sedang hidup: pusat (x, z), waktu mulai, kekuatan. */
export type Ripple = { x: number; z: number; start: number; strength: number };

/** Lama hidup satu riak (detik); harus sama dengan shader genangan. */
export const RIPPLE_LIFE = 1.4;
export const RIPPLE_SLOTS = 16;

/** Buffer cincin riak: yang terbaru menimpa yang tertua. */
export class RippleBuffer {
    readonly slots: Ripple[] = Array.from({ length: RIPPLE_SLOTS }, () => ({
        x: 0,
        z: 0,
        start: -10,
        strength: 0,
    }));
    private next = 0;

    add(x: number, z: number, time: number, strength = 1): void {
        this.slots[this.next] = { x, z, start: time, strength };
        this.next = (this.next + 1) % RIPPLE_SLOTS;
    }

    /** Jumlah riak yang masih hidup pada waktu `time`. */
    active(time: number): number {
        return this.slots.filter(
            (r) =>
                r.strength > 0 &&
                time - r.start >= 0 &&
                time - r.start < RIPPLE_LIFE,
        ).length;
    }

    clear(): void {
        for (const slot of this.slots) {
            slot.strength = 0;
        }
    }
}
