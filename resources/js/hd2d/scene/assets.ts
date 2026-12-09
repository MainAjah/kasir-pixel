/**
 * Konfigurasi aset adegan HD-2D (Tahap B2).
 *
 * Semua PNG hasil Tahap A ada di public/assets/hd2d/ (lihat CREDITS.md di sana).
 * Untuk mengganti aset, cukup ganti berkasnya dengan ukuran yang sama, atau ubah
 * url dan size di sini. Setiap slot punya cadangan sprite yang digambar dari kode
 * (matriks piksel di bawah), dipakai bila berkasnya gagal dimuat, sehingga
 * adegan tetap tampil.
 */
import { createMatrix, setPixel } from '@/diorama/sprites/pixels';
import type { PixelMatrix } from '@/diorama/sprites/pixels';

export const ASSET_BASE = '/assets/hd2d';

export type TextureKey = 'jalan' | 'dinding' | 'atap' | 'kayu';

export type SpriteKey =
    | 'lampuJalan'
    | 'tong'
    | 'peti'
    | 'tanamanPot'
    | 'pohonKecil'
    | 'semak'
    | 'bangku'
    | 'papanNama'
    | 'mejaLapak'
    | 'karung'
    // Tahap A+: aset tambahan suasana sehabis hujan.
    | 'tongAirHujan'
    | 'papanPetunjuk'
    | 'payung'
    | 'lampion'
    | 'ember'
    | 'etalase'
    | 'kotakBunga'
    | 'keranjang'
    | 'potKecil'
    | 'pagar';

type Slot = {
    url: string;
    /** Ukuran berkas (px) agar ukuran di dunia sama walau memakai cadangan. */
    size: readonly [number, number];
};

type SpriteSlot = Slot & {
    /** Bentuk cadangan dari kode. */
    shape: 'tiang' | 'bulat' | 'kotak';
    color: string;
};

export const TEXTURES: Record<TextureKey, Slot & { color: string }> = {
    jalan: {
        url: `${ASSET_BASE}/tekstur/jalan-batu.png`,
        size: [256, 256],
        color: '#6d5470',
    },
    dinding: {
        url: `${ASSET_BASE}/tekstur/dinding-plester.png`,
        // Tahap A+: satu balok tepi yang berganda dibuang agar sambungan rapi.
        size: [244, 252],
        color: '#e8c9a8',
    },
    atap: {
        url: `${ASSET_BASE}/tekstur/atap-genteng.png`,
        size: [256, 256],
        color: '#8e3b32',
    },
    kayu: {
        url: `${ASSET_BASE}/tekstur/papan-kayu.png`,
        size: [256, 256],
        color: '#7a4a2c',
    },
};

const prop = (
    file: string,
    size: readonly [number, number],
    shape: SpriteSlot['shape'],
    color: string,
): SpriteSlot => ({
    url: `${ASSET_BASE}/properti/${file}.png`,
    size,
    shape,
    color,
});

/**
 * Tahap A+: semua properti 32 texel per satuan pada skala 1 (1 piksel seni =
 * 1 texel). Ukuran berkas = ukuran dunia × 32, jadi skala penempatan ±1.
 */
export const SPRITES: Record<SpriteKey, SpriteSlot> = {
    lampuJalan: prop('lampu-jalan', [49, 221], 'tiang', '#4a3628'),
    tong: prop('tong', [52, 66], 'kotak', '#8a5a34'),
    peti: prop('peti', [47, 49], 'kotak', '#9a6a3c'),
    tanamanPot: prop('tanaman-pot', [49, 52], 'bulat', '#6f9a4a'),
    pohonKecil: prop('pohon-kecil', [192, 173], 'bulat', '#6a8c3c'),
    semak: prop('semak', [69, 55], 'bulat', '#5d8a3e'),
    bangku: prop('bangku', [84, 61], 'kotak', '#7a4e2c'),
    papanNama: prop('papan-nama-ramuan', [64, 83], 'kotak', '#7a4e2c'),
    mejaLapak: prop('meja-lapak', [117, 127], 'kotak', '#8a5a34'),
    karung: prop('karung', [67, 55], 'kotak', '#b08a5a'),
    tongAirHujan: prop('tong-air-hujan', [49, 82], 'kotak', '#8a5a34'),
    papanPetunjuk: prop('papan-petunjuk', [48, 79], 'tiang', '#7a4e2c'),
    payung: prop('payung', [48, 47], 'bulat', '#8a2f3a'),
    lampion: prop('lampion', [56, 39], 'bulat', '#e0782c'),
    ember: prop('ember', [23, 33], 'kotak', '#8a5a34'),
    /** Isi jendela toko (bukan sprite berdiri), lihat buildFacade. */
    etalase: prop('etalase', [133, 83], 'kotak', '#7a4e2c'),
    kotakBunga: prop('kotak-bunga', [58, 31], 'kotak', '#7a4e2c'),
    keranjang: prop('keranjang', [34, 32], 'bulat', '#b08a5a'),
    potKecil: prop('pot-kecil', [22, 29], 'bulat', '#b0603a'),
    pagar: prop('pagar', [100, 31], 'kotak', '#8a5a34'),
};

/**
 * Greepy (Tahap G): atlas gerak 8 kolom × 6 baris, sel 44×47 px dengan celah
 * 1 px di tiap sisi (tanpa luberan warna antarsel), 32 texel per satuan sama
 * dengan properti. Baris: diam, lari, loncat, menggelinding, berputar (dari
 * lembar sprite Higgsfield dengan gambar pemilik sebagai acuan, lihat
 * CREDITS.md dan docs/referensi-karakter/alat/greepy-anim.cjs), lalu
 * greepy-40 apa adanya untuk gerak dikurangi. Gambar asli pemilik
 * (char/greepy.png, 2048×2048) tidak diubah dan tidak dimuat di halaman.
 */
export const CRITTER_SPRITE = {
    url: `${ASSET_BASE}/char/greepy-anim.png`,
    size: [368, 294] as const,
    cell: [44, 47] as const,
    gutter: 1,
    columns: 8,
    rows: 6,
    original: `${ASSET_BASE}/char/greepy.png`,
    color: '#7cc03a',
} as const;

/** Kotak sel atlas greepy (px, dari kiri atas gambar). */
export function critterCell(
    row: number,
    col: number,
): { x: number; y: number; width: number; height: number } {
    const [width, height] = CRITTER_SPRITE.cell;
    const g = CRITTER_SPRITE.gutter;

    return {
        x: col * (width + 2 * g) + g,
        y: row * (height + 2 * g) + g,
        width,
        height,
    };
}

/** Semua url aset (untuk tes keberadaan berkas). */
export const ALL_ASSET_URLS: readonly string[] = [
    ...Object.values(TEXTURES).map((t) => t.url),
    ...Object.values(SPRITES).map((s) => s.url),
    CRITTER_SPRITE.url,
];

/** Cadangan greepy bila berkas gagal dimuat: gumpalan hijau bergaris luar. */
export function fallbackCritter(): PixelMatrix {
    const w = 20;
    const h = 20;
    const m = createMatrix(w, h);

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const dx = (x + 0.5 - w / 2) / (w / 2);
            const dy = (y + 0.5 - h * 0.55) / (h * 0.45);

            if (dx * dx + dy * dy <= 1) {
                const edge = dx * dx + dy * dy > 0.75;
                setPixel(m, x, y, edge ? OUTLINE : CRITTER_SPRITE.color);
            }
        }
    }

    return m;
}

// ---- Cadangan dari kode ------------------------------------------------------

const OUTLINE = '#1a1408';

/** Warna lebih gelap untuk bayangan dan pola (tanpa DOM). */
export function shade(hex: string, factor: number): string {
    const n = parseInt(hex.slice(1), 16);
    const c = [16, 8, 0].map((s) =>
        Math.round(Math.min(255, ((n >> s) & 255) * factor)),
    );

    return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Sprite cadangan setengah ukuran berkas (piksel lebih besar, tetap gaya piksel):
 * tiang lampu, gumpalan bulat (tanaman), atau kotak bergaris (perabot).
 */
export function fallbackSprite(key: SpriteKey): PixelMatrix {
    const slot = SPRITES[key];
    const w = Math.max(4, Math.round(slot.size[0] / 2));
    const h = Math.max(4, Math.round(slot.size[1] / 2));
    const m = createMatrix(w, h);
    const dark = shade(slot.color, 0.7);

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            let inside = false;

            if (slot.shape === 'tiang') {
                const pole = Math.abs(x - w / 2) < Math.max(1, w / 10);
                const head = y < h * 0.22 && Math.abs(x - w / 2) < w * 0.35;
                inside = pole || head;
            } else if (slot.shape === 'bulat') {
                const dx = (x + 0.5 - w / 2) / (w / 2);
                const dy = (y + 0.5 - h * 0.45) / (h * 0.45);
                const trunk = y >= h * 0.8 && Math.abs(x - w / 2) < w * 0.12;
                inside = dx * dx + dy * dy <= 1 || trunk;
            } else {
                inside = y >= h * 0.1;
            }

            if (inside) {
                setPixel(m, x, y, (x + y) % 6 === 0 ? dark : slot.color);
            }
        }
    }

    // Garis luar gelap 1 piksel di tepi bentuk.
    const filled = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < w && y < h && m.pixels[y * w + x] !== null;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (
                filled(x, y) &&
                (!filled(x - 1, y) ||
                    !filled(x + 1, y) ||
                    !filled(x, y - 1) ||
                    !filled(x, y + 1))
            ) {
                setPixel(m, x, y, OUTLINE);
            }
        }
    }

    return m;
}

/** Tekstur cadangan 32×32 yang bisa diulang: bata/papan sederhana dua nada. */
export function fallbackTexture(key: TextureKey): PixelMatrix {
    const base = TEXTURES[key].color;
    const line = shade(base, 0.6);
    const m = createMatrix(32, 32);

    for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
            const row = Math.floor(y / 8);
            const offset = row % 2 === 0 ? 0 : 8;
            const joint = y % 8 === 7 || (x + offset) % 16 === 15;
            setPixel(m, x, y, joint ? line : base);
        }
    }

    return m;
}
