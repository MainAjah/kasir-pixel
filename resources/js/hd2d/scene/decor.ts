/**
 * Dekor barang dagangan (Tahap H), murni dan dites.
 *
 * Ikon barang HD-2D (public/assets/hd2d/ikon/, 20×20) diletakkan di atas
 * properti yang sudah ada: ujung meja lapak (di luar badan zombie), tutup peti,
 * mulut tong, dan dudukan bangku. Satu piksel ikon = satu texel dunia (32 per
 * satuan), sama dengan properti, jadi kerapatan pikselnya konsisten.
 *
 * Semua ikon dekor digambar ke satu atlas dan satu geometri gabungan (satu
 * draw call). Dekor tidak di lantai, jadi bukan penghalang greepy (tapak lantai
 * di critter-floor.ts hanya dari properti berpijak di jalan). Hanya tampil di
 * tingkat mutu 0 sampai 3; di tingkat 4 (paling ringan) dekor disembunyikan.
 */
import { SPRITES } from './assets';
import { DECOR_ICON_PX, decorIcons } from './decor-items';
import type { DecorItem } from './decor-items';
import { MAX_TIER } from './quality';
import type { QualityTier } from './quality';
import { PROPS, STALL, TEXELS_PER_UNIT } from './layout';
import type { Placement, Vec3 } from './layout';

// Daftar dekor dan logika rak-mengikuti-stok ada di decor-items.ts (tanpa
// impor), agar Beranda bisa memakainya tanpa menarik modul adegan.
export {
    DECOR,
    DECOR_ICON_PX,
    decorEmptyIcons,
    decorIconUrl,
    decorIcons,
} from './decor-items';
export type { DecorItem } from './decor-items';

/** Ukuran ikon di dunia (satuan). */
export const DECOR_SIZE = DECOR_ICON_PX / TEXELS_PER_UNIT;

/**
 * Jarak dekor di depan bidang benda alasnya, sepanjang sinar ke kamera (tidak
 * mengubah posisinya di layar), agar tidak berimpit dengan benda itu.
 */
export const DECOR_NUDGE = 0.04;

/**
 * Kolom sprite meja lapak (px) yang ditempati bingkai zombie (piksel terisi
 * 28 sampai 80, diukur dari mesh di lab), ditambah jarak 3 px. Dekor di meja
 * harus di luar pita ini agar zombie tidak tertutup.
 */
export const STALL_ZOMBIE_COLUMNS = [25, 83] as const;

export function decorHost(id: string): Placement {
    const host = [STALL, ...PROPS].find((p) => p.id === id);

    if (!host) {
        throw new Error(`Properti alas dekor tidak ada: ${id}`);
    }

    return host;
}

/** Sudut papan menghadap kamera (putar sumbu y), sama dengan `faceCamera`. */
export function billboardYaw(x: number, z: number, camera: Vec3): number {
    return Math.atan2(camera[0] - x, camera[2] - z);
}

/**
 * Titik tengah bawah ikon di dunia: di bidang papan alasnya (yang menghadap
 * kamera), lalu sedikit ke arah kamera (`DECOR_NUDGE`).
 */
export function decorAnchor(item: DecorItem, camera: Vec3): Vec3 {
    const host = decorHost(item.host);
    const scale = host.scale ?? 1;
    const [w, h] = SPRITES[host.key].size;
    const yaw = billboardYaw(host.x, host.z, camera);
    const col = host.flip ? w - item.px[0] : item.px[0];
    const dx = ((col - w / 2) / TEXELS_PER_UNIT) * scale;
    const x = host.x + Math.cos(yaw) * dx;
    const y = (host.y ?? 0) + ((h - item.px[1]) / TEXELS_PER_UNIT) * scale;
    const z = host.z - Math.sin(yaw) * dx;
    const toCam = [camera[0] - x, camera[1] - y, camera[2] - z];
    const len = Math.hypot(toCam[0], toCam[1], toCam[2]);
    const k = DECOR_NUDGE / len;

    return [x + toCam[0] * k, y + toCam[1] * k, z + toCam[2] * k];
}

/** Kotak sel tiap ikon di atlas (px, dari kiri atas), celah 2 px. */
export const DECOR_GUTTER = 2;

export function decorAtlasLayout(icons: readonly string[]): {
    width: number;
    height: number;
    cells: Record<string, { x: number; y: number }>;
} {
    const step = DECOR_ICON_PX + DECOR_GUTTER;
    const cells: Record<string, { x: number; y: number }> = {};
    icons.forEach((icon, i) => {
        cells[icon] = { x: DECOR_GUTTER + i * step, y: DECOR_GUTTER };
    });

    return {
        width: DECOR_GUTTER + icons.length * step,
        height: DECOR_ICON_PX + DECOR_GUTTER * 2,
        cells,
    };
}

/**
 * Larik geometri gabungan: satu persegi per ikon, tiap persegi menghadap
 * kamera sendiri. UV tepat di tepi piksel sel atlas (atlas `flipY`, baris atas
 * kanvas = v 1). Indeks dua segitiga per persegi.
 */
export function decorGeometry(
    items: readonly DecorItem[],
    camera: Vec3,
): {
    positions: Float32Array;
    normals: Float32Array;
    uvs: Float32Array;
    quads: number;
} {
    const atlas = decorAtlasLayout(decorIcons(items));
    const positions = new Float32Array(items.length * 12);
    const normals = new Float32Array(items.length * 12);
    const uvs = new Float32Array(items.length * 8);
    const half = DECOR_SIZE / 2;

    items.forEach((item, i) => {
        const [x, y, z] = decorAnchor(item, camera);
        const yaw = billboardYaw(x, z, camera);
        const rx = Math.cos(yaw) * half;
        const rz = -Math.sin(yaw) * half;
        // Kiri bawah, kanan bawah, kiri atas, kanan atas.
        const corners = [
            [x - rx, y, z - rz],
            [x + rx, y, z + rz],
            [x - rx, y + DECOR_SIZE, z - rz],
            [x + rx, y + DECOR_SIZE, z + rz],
        ];
        corners.forEach((c, j) => {
            positions.set(c, i * 12 + j * 3);
            normals.set([Math.sin(yaw), 0, Math.cos(yaw)], i * 12 + j * 3);
        });
        const cell = atlas.cells[item.icon];
        const u0 = cell.x / atlas.width;
        const u1 = (cell.x + DECOR_ICON_PX) / atlas.width;
        const vTop = 1 - cell.y / atlas.height;
        const vBottom = 1 - (cell.y + DECOR_ICON_PX) / atlas.height;
        uvs.set([u0, vBottom, u1, vBottom, u0, vTop, u1, vTop], i * 8);
    });

    return { positions, normals, uvs, quads: items.length };
}

/**
 * Indeks segitiga, enam per persegi. Persegi barang habis memakai segitiga
 * kosong (satu titik), jadi panjang larik tetap dan buffer indeks yang sama
 * cukup diperbarui isinya (tanpa buffer GPU baru).
 */
export function decorIndex(
    items: readonly DecorItem[],
    hidden: ReadonlySet<string> = new Set(),
): number[] {
    return items.flatMap((item, i) => {
        const v = i * 4;

        return hidden.has(item.icon)
            ? [v, v, v, v, v, v]
            : [v, v + 1, v + 2, v + 2, v + 1, v + 3];
    });
}

/** Dekor tampil di tingkat mutu 0 sampai 3; tingkat 4 tanpa dekor. */
export function decorVisible(tier: QualityTier): boolean {
    return tier < MAX_TIER;
}
