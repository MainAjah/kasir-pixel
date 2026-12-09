/**
 * Geseran adegan Beranda (Tahap B6), murni supaya bisa dites. Lapak dan
 * penjaga toko ditaruh di ruang terbuka antara menu samping dan panel, lewat
 * bingkai `HD2DScene.setViewFrame` (x negatif = geser ke kiri, perspektif dan
 * cahaya tetap). `height` = tinggi bingkai pandangan dasar.
 */
import { STALL_PANEL_MARGIN, STALL_SPAN_NDC } from '../kasir-logic';

export type SceneRoom = {
    /** Lebar dan tinggi kanvas adegan (layar penuh). */
    width: number;
    height: number;
    /** Tepi kiri ruang terbuka (kanan menu samping), px layar. */
    left: number;
    /** Tepi kiri panel pertama, px layar. */
    right: number;
};

/** Lapak di layar tanpa geseran: x = lebar/2 + (NDC·aspek)·tinggi/2. */
export function stallSpan(width: number, height: number) {
    return {
        left: width / 2 + (STALL_SPAN_NDC.left * height) / 2,
        right: width / 2 + (STALL_SPAN_NDC.right * height) / 2,
    };
}

/**
 * Geseran ke kiri (px). 0 bila lapak sudah terlihat utuh di ruang terbuka atau
 * bila ruangnya terlalu sempit (panel menumpuk penuh, mis. HP dan tablet).
 * Bila lapak tidak muat utuh, ia diletakkan di tengah ruang terbuka.
 */
export function berandaSceneShift(room: SceneRoom): number {
    if (room.width <= 0 || room.height <= 0) {
        return 0;
    }

    const stall = stallSpan(room.width, room.height);
    const space = room.right - STALL_PANEL_MARGIN - room.left;

    // Ruang terbuka kurang dari separuh lapak: panel menutupi adegan, jangan digeser.
    if (space < (stall.right - stall.left) / 2) {
        return 0;
    }

    const toClear = stall.right - (room.right - STALL_PANEL_MARGIN);

    if (toClear <= 0) {
        return 0;
    }

    const fits = stall.left - toClear >= room.left;
    const toCenter =
        (stall.left + stall.right) / 2 -
        (room.left + room.right - STALL_PANEL_MARGIN) / 2;

    return Math.max(0, Math.round(fits ? toClear : toCenter));
}
