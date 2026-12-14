/**
 * Geseran adegan Beranda (Tahap B6), murni supaya bisa dites. Lapak dan
 * penjaga toko ditaruh di ruang terbuka antara menu samping dan panel, lewat
 * bingkai `HD2DScene.setViewFrame` (x negatif = geser ke kiri, perspektif dan
 * cahaya tetap). `height` = tinggi bingkai pandangan dasar.
 */
import {
    STALL_PANEL_MARGIN,
    STALL_SPAN_NDC,
    STALL_SPAN_NDC_Y,
    kasirShiftFrame,
} from '../kasir-logic';
import type { ViewFrame } from '@/hd2d/scene/hd2d-scene';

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

/**
 * Calon geseran adegan untuk memberi greepy lantai di Beranda (Tahap G2).
 * `step` = jarak antarcalon (px); naik paling tinggi `maxRaise` × tinggi
 * layar, dan naik dihitung `raiseCost` kali lebih mahal dari geser datar
 * (adegan yang naik memotong atap dan memperlihatkan lebih banyak jalan).
 */
export const CRITTER_VIEW = {
    step: 20,
    maxRaise: 0.25,
    raiseCost: 1.5,
} as const;

/**
 * Bingkai adegan kasir Beranda yang boleh dipakai, urut dari perubahan
 * terkecil terhadap geseran B6 (`berandaSceneShift`, yang selalu pertama).
 * Geseran datar: lapak tetap utuh di ruang terbuka (dari tepi kiri ruang
 * sampai 24 px dari panel); bila lapak tidak muat utuh, geseran datar tetap.
 * Naik: puncak lapak tetap paling tidak 24 px di bawah kepala halaman (`top`),
 * jadi lapak dan zombie selalu terlihat. Adegan memilih calon pertama yang
 * memberi greepy lintasan cukup (`pickCritterFrame`). null = tanpa geseran.
 */
export function berandaFrames(
    room: SceneRoom & { top: number },
): (ViewFrame | null)[] {
    const base = berandaSceneShift(room);
    const { width, height } = room;
    const first = kasirShiftFrame(width, height, base);

    if (width <= 0 || height <= 0) {
        return [first];
    }

    const stall = stallSpan(width, height);
    // Geseran (px ke kiri) supaya lapak 24 px dari panel, dan supaya tepi kiri
    // lapak tepat di tepi kiri ruang terbuka.
    const lo = Math.ceil(stall.right - (room.right - STALL_PANEL_MARGIN));
    const hi = Math.floor(stall.left - room.left);
    const shifts = new Set([base]);

    if (lo <= hi) {
        for (let s = lo; s < hi; s += CRITTER_VIEW.step) {
            shifts.add(s);
        }

        shifts.add(hi);
    }

    const stallTop = ((1 - STALL_SPAN_NDC_Y.top) / 2) * height;
    const maxRaise = Math.max(
        0,
        Math.min(
            Math.floor(CRITTER_VIEW.maxRaise * height),
            Math.floor(stallTop - (room.top + STALL_PANEL_MARGIN)),
        ),
    );
    const options: { shift: number; raise: number; cost: number }[] = [];

    for (const shift of shifts) {
        for (let raise = 0; raise <= maxRaise; raise += CRITTER_VIEW.step) {
            options.push({
                shift,
                raise,
                cost: Math.abs(shift - base) + CRITTER_VIEW.raiseCost * raise,
            });
        }
    }

    options.sort((a, b) => a.cost - b.cost || a.raise - b.raise);

    return options.map(({ shift, raise }) =>
        shift === base && raise === 0
            ? first
            : { x: -shift || 0, y: -raise || 0, width, height },
    );
}

/** Jeda tenang (ms) sebelum jalur greepy dihitung ulang (Tahap G3). */
export const CRITTER_SETTLE_MS = 120;

export type CritterRecalc = {
    /**
     * Tata letak Beranda berubah (ResizeObserver isi halaman, kotak kasir,
     * dialog penjaga, atau `resize` jendela), dengan ukuran jendela sekarang.
     */
    change(width: number, height: number): void;
    /** Batalkan hitungan yang tertunda (adegan dibuang). */
    cancel(): void;
};

/**
 * Penjadwal hitung ulang jalur greepy di Beranda (Tahap G3). Menghitung jalur
 * dan memilih bingkai makan 26–36 ms, jadi tidak dijalankan di tiap bingkai:
 *
 * - ukuran jendela berubah (jendela ditarik, dimaksimalkan, layar diputar):
 *   greepy langsung disembunyikan (`hold`, jalur lama tidak sah lagi), lalu
 *   `apply` sekali setelah ukuran tidak berubah selama `delay` ms (trailing);
 * - tata letak berubah tanpa ukuran jendela (menu samping dibuka atau
 *   diciutkan, kotak kasir dimuat): `apply` langsung. Bila perubahannya
 *   berlanjut dalam `delay` ms (menu beranimasi 200 ms), greepy disembunyikan
 *   dan `apply` menunggu sampai tata letak tenang, seperti jendela ditarik.
 *
 * `size` = ukuran jendela yang dipakai `apply` terakhir.
 */
export function critterRecalc(
    apply: () => void,
    hold: () => void,
    size: readonly [number, number],
    delay = CRITTER_SETTLE_MS,
): CritterRecalc {
    let [lastWidth, lastHeight] = size;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let held = false;

    const settle = () => {
        timer = null;

        if (held) {
            held = false;
            apply();
        }
    };
    const arm = () => {
        if (timer !== null) {
            clearTimeout(timer);
        }

        timer = setTimeout(settle, delay);
    };
    const wait = () => {
        if (!held) {
            held = true;
            hold();
        }

        arm();
    };

    return {
        change(width, height) {
            const resized = width !== lastWidth || height !== lastHeight;
            lastWidth = width;
            lastHeight = height;

            if (resized || timer !== null) {
                wait();

                return;
            }

            apply();
            arm();
        },
        cancel() {
            if (timer !== null) {
                clearTimeout(timer);
            }

            timer = null;
            held = false;
        },
    };
}
