/**
 * Tata letak adegan luar ruangan HD-2D (Tahap B2), murni dan dites.
 *
 * Satuan dunia: 1 satuan = 32 texel aset (TEXELS_PER_UNIT), sumbu y ke atas,
 * jalan di y = 0, fasad toko di belakang (z negatif), kamera di depan (z positif).
 */
import { SPRITES } from './assets';
import type { SpriteKey } from './assets';

export const TEXELS_PER_UNIT = 32;

export type Vec3 = readonly [number, number, number];

/** Ukuran sprite di dunia (lebar, tinggi) menurut ukuran berkasnya. */
export function spriteWorldSize(key: SpriteKey, scale = 1): [number, number] {
    const [w, h] = SPRITES[key].size;

    return [(w / TEXELS_PER_UNIT) * scale, (h / TEXELS_PER_UNIT) * scale];
}

export type Placement = {
    id: string;
    key: SpriteKey;
    x: number;
    z: number;
    /** Tinggi alas dari jalan (papan nama tergantung di dinding). */
    y?: number;
    scale?: number;
    /** Ikut menghasilkan bayangan dari lampu. */
    shadow?: boolean;
    flip?: boolean;
    /**
     * Tahap A+: false = tidak ikut dipantulkan genangan (hemat draw call untuk
     * aset kecil jauh dari genangan). Hanya untuk yang tidak berbayangan:
     * peta bayangan bisa diperbarui saat kamera cermin merender.
     */
    reflect?: boolean;
    /** false = tanpa bayangan kontak di kaki sprite (aset kecil di dinding). */
    contact?: boolean;
};

/** Fasad toko di belakang meja lapak. */
export const FACADE = {
    /** Depan bangunan utama (paling dekat ke jalan). */
    front: -4,
    /**
     * Dua badan bangunan: utama (pintu) dan sayap toko yang sedikit mundur,
     * sehingga sisi kanan bangunan utama terlihat dan adegan punya kedalaman.
     */
    volumes: [
        {
            id: 'utama',
            x0: -9.5,
            x1: 3.6,
            front: -4,
            depth: 6,
            height: 9,
            ridge: 12.4,
        },
        {
            id: 'sayap',
            x0: 3.6,
            x1: 10.5,
            front: -5.2,
            depth: 5,
            height: 7.4,
            ridge: 10.2,
        },
    ],
    /** Alas papan kayu di kaki dinding. */
    plinth: 0.7,
    /** Balok melintang di antara lantai bawah dan atas (tinggi dari jalan). */
    beltY: 4.4,
    door: { x: -5.6, width: 2.2, height: 3.9 },
    windows: [
        {
            id: 'etalase',
            x: 7.0,
            y: 1.1,
            width: 4.6,
            height: 2.6,
            glow: 1.0,
            front: -5.2,
            shop: true,
        },
        {
            id: 'atas-kiri',
            x: -5.6,
            y: 5.5,
            width: 1.7,
            height: 1.9,
            glow: 0.85,
            front: -4,
            shop: false,
        },
        {
            id: 'atas-tengah',
            x: -1.2,
            y: 5.5,
            width: 1.7,
            height: 1.9,
            glow: 0.85,
            front: -4,
            shop: false,
        },
        {
            id: 'atas-sayap',
            x: 7.0,
            y: 4.85,
            width: 1.6,
            height: 1.6,
            glow: 0.8,
            front: -5.2,
            shop: false,
        },
    ],
    roof: { eaveY: 9, overhang: 0.9 },
    /** Lentera dinding di samping pintu. */
    wallLantern: { x: -3.9, y: 3.6 },
} as const;

/** Muka depan fasad di posisi x (−∞ bila tidak ada bangunan di sana). */
export function facadeFrontAt(x: number): number {
    const volume = FACADE.volumes.find((v) => x >= v.x0 && x <= v.x1);

    return volume ? volume.front : -Infinity;
}

/**
 * Warna kaca jendela menyala (linear, di atas 1,0 agar ditangkap bloom, tetapi
 * tidak terlalu tinggi supaya setelah ACES tetap jingga hangat, bukan putih).
 */
export const WINDOW_GLOW: Vec3 = [1.15, 0.52, 0.16];

/** Lentera kecil di bawah kanopi lapak: menerangi zombie dan meja (titik fokus). */
export const STALL_LIGHT: Vec3 = [0.35, 2.3, 3.9];

/** Meja lapak: puncak meja 88 px dari atas berkas (127 px). */
export const STALL: Placement = {
    id: 'meja-lapak',
    key: 'mejaLapak',
    x: 0.3,
    z: 3.2,
    scale: 1,
    shadow: true,
};
export const COUNTER_TOP_PX = 88;

/**
 * Pita baris sprite meja lapak (px dari atas) yang dipindah ke lapisan
 * belakang: palang belakang, botol, dan peti di bawah kanopi. Kanopi dan badan
 * meja tetap di depan, sehingga zombie tampil di antaranya seperti penjaga lapak.
 */
export const STALL_BACK_BAND = [41, 87] as const;
/** Jarak lapisan belakang di belakang meja (satuan, sepanjang sinar kamera). */
export const STALL_BACK_DEPTH = 0.8;
/** Bawah kanopi meja lapak (px dari atas berkas). */
export const CANOPY_BOTTOM_PX = 40;

/**
 * Zombie berdiri di belakang meja (gambar pemilik, diperbesar 1,9×), di atas
 * pijakan rendah (`lift`) agar kepala dan bahunya terlihat di atas meja.
 */
export const ZOMBIE = { x: 0.42, z: 2.8, scale: 1.9, lift: 0.3 } as const;

/** Titik fokus tilt-shift: tengah permukaan meja lapak. */
export function focusPoint(): Vec3 {
    const [, h] = spriteWorldSize(STALL.key, STALL.scale);
    const top = h - (COUNTER_TOP_PX / TEXELS_PER_UNIT) * (STALL.scale ?? 1);

    return [STALL.x, top, STALL.z];
}

/** Lampu jalan; bola lampu di sprite ±(24, 53) px dari kiri atas. */
export const LAMP_BULB_PX = [24, 53] as const;

/** Kepala lentera di sprite lampu jalan (baris px), dipakai ulang sebagai lentera dinding. */
export const LANTERN_ROWS = [0, 72] as const;
export const WALL_LANTERN_SCALE = 0.6;

export const LAMPS: readonly (Placement & {
    seed: number;
    castShadow: boolean;
})[] = [
    // Sprite lampu tidak menghasilkan bayangan: cahayanya ada di dalam sprite itu.
    {
        id: 'lampu-kiri',
        key: 'lampuJalan',
        x: -5.3,
        z: 4.2,
        scale: 1,
        seed: 1,
        castShadow: true,
    },
    {
        id: 'lampu-kanan',
        key: 'lampuJalan',
        x: 7.6,
        z: -1.6,
        scale: 0.95,
        seed: 7,
        castShadow: true,
    },
];

export function bulbPosition(lamp: Placement): Vec3 {
    const scale = lamp.scale ?? 1;
    const [w, h] = SPRITES[lamp.key].size;
    const dx = ((LAMP_BULB_PX[0] - w / 2) / TEXELS_PER_UNIT) * scale;
    const y = ((h - LAMP_BULB_PX[1]) / TEXELS_PER_UNIT) * scale;

    return [lamp.x + (lamp.flip ? -dx : dx), (lamp.y ?? 0) + y, lamp.z];
}

/**
 * Properti lain di jalan dan di kaki dinding. Tahap A+: skala ±1 (berkas sudah
 * 32 texel per satuan); ukuran dunia sama dengan sebelumnya.
 */
export const PROPS: readonly Placement[] = [
    { id: 'tong', key: 'tong', x: -8.5, z: -3.2, scale: 1, shadow: true },
    { id: 'peti', key: 'peti', x: -7.5, z: -2.4, scale: 1, shadow: true },
    {
        id: 'tanaman-pintu',
        key: 'tanamanPot',
        x: -3.7,
        z: -3.3,
        scale: 1,
        shadow: true,
    },
    { id: 'karung', key: 'karung', x: 3.7, z: 3.5, scale: 1, shadow: true },
    { id: 'bangku', key: 'bangku', x: -3.9, z: 1.1, scale: 1, shadow: true },
    {
        id: 'semak-kanan',
        key: 'semak',
        x: 11.2,
        z: -4.4,
        scale: 1,
        shadow: true,
    },
    {
        id: 'semak-kiri',
        key: 'semak',
        x: -10.8,
        z: -2.0,
        scale: 0.95,
        shadow: true,
        flip: true,
    },
    {
        id: 'pohon-kiri',
        key: 'pohonKecil',
        x: -12.4,
        z: 0.4,
        scale: 1.08,
        shadow: true,
    },
    {
        id: 'pohon-kanan',
        key: 'pohonKecil',
        x: 13.2,
        z: -3.8,
        scale: 0.92,
        shadow: true,
        flip: true,
    },
    // Papan nama tergantung dari sisi kanan bangunan utama (lengan ke kanan).
    {
        id: 'papan-nama',
        key: 'papanNama',
        x: 4.62,
        y: 4.9,
        z: -4.7,
        scale: 1,
    },
    // Tahap A+: aset tambahan sehabis hujan (skala 1, 32 texel per satuan).
    // Tong air hujan dan ember di sudut kanan sayap, di bawah lisplang.
    {
        id: 'tong-air-hujan',
        key: 'tongAirHujan',
        x: 9.9,
        z: -4.7,
        scale: 1,
        shadow: true,
    },
    {
        id: 'ember',
        key: 'ember',
        x: 9.0,
        z: -4.1,
        scale: 1,
        reflect: false,
        contact: false,
    },
    // Payung dijemur terbalik di ruang terbuka antara lapak dan sayap kanan.
    { id: 'payung', key: 'payung', x: 3.0, z: -1.2, scale: 1, shadow: true },
    // Papan petunjuk dekat pintu, di luar jalur lari greepy.
    {
        id: 'papan-petunjuk',
        key: 'papanPetunjuk',
        x: -6.2,
        z: -1.0,
        scale: 1,
        shadow: true,
    },
    {
        id: 'pot-kecil',
        key: 'potKecil',
        x: 8.2,
        z: -4.8,
        scale: 1,
        reflect: false,
        contact: false,
    },
    // Pagar rendah membingkai sisi kanan.
    { id: 'pagar', key: 'pagar', x: 9.8, z: -2.6, scale: 1, shadow: true },
    // Keranjang buah di atas dudukan bangku (dudukan ±0,8 satuan).
    {
        id: 'keranjang',
        key: 'keranjang',
        x: -3.3,
        y: 0.8,
        z: 1.16,
        scale: 1,
        reflect: false,
    },
    // Di dinding bangunan utama: lampion di bawah lisplang, kotak bunga di
    // bawah dua jendela atas (ambang jendela y 5,5).
    {
        id: 'lampion',
        key: 'lampion',
        x: -3.4,
        y: 7.3,
        z: -3.85,
        scale: 1,
        reflect: false,
    },
    {
        id: 'kotak-bunga-kiri',
        key: 'kotakBunga',
        x: -5.6,
        y: 4.95,
        z: -3.62,
        scale: 1,
        reflect: false,
    },
    {
        id: 'kotak-bunga-tengah',
        key: 'kotakBunga',
        x: -1.2,
        y: 4.95,
        z: -3.62,
        scale: 1,
        flip: true,
        reflect: false,
    },
    // Latar depan dekat kamera: tertangkap blur tilt-shift.
    // Jalan lebih dekat dari z ≈ 5,7 sudah di bawah bingkai: hanya pucuknya terlihat.
    { id: 'semak-depan', key: 'semak', x: -7.6, z: 7.6, scale: 1.53 },
    { id: 'tanaman-depan', key: 'tanamanPot', x: 8.8, z: 7.2, scale: 1.8 },
];

export const ALL_PLACEMENTS: readonly Placement[] = [STALL, ...LAMPS, ...PROPS];

export const GROUND = { x0: -34, x1: 34, z0: -14, z1: 26 } as const;

export const CAMERA = {
    fov: 30,
    position: [4.2, 6.4, 21.5] as Vec3,
    target: [0.4, 3.1, 0] as Vec3,
    near: 0.5,
    far: 400,
} as const;

/**
 * Genangan (Tahap B2b): di depan lapak (memantulkan lentera lapak, pusat
 * perhatian), di bawah lampu kiri, sisi kiri, dan lantai depan. Tidak di bawah
 * panel kasir (kiri bawah dan kanan pada 1366×768). Bentuk akhirnya mengikuti
 * cekungan batu (lihat puddleMask).
 */
export type Puddle = {
    id: string;
    x: number;
    z: number;
    /** Lebar (x) dan dalam (z) elips dasar, satuan dunia. */
    w: number;
    d: number;
    seed: number;
};

export const PUDDLES: readonly Puddle[] = [
    { id: 'depan-lapak', x: 0.6, z: 4.55, w: 3.6, d: 1.5, seed: 1 },
    { id: 'lampu-kiri', x: -5.9, z: 3.05, w: 2.3, d: 1.0, seed: 2 },
    { id: 'kiri', x: -7.7, z: 1.65, w: 2.0, d: 0.95, seed: 3 },
    { id: 'depan-kanan', x: 3.3, z: 4.45, w: 1.8, d: 0.8, seed: 4 },
];

/** Texel per satuan dunia untuk genangan, riak, dan percikan (sama dengan aset). */
export const WATER_TEXELS = TEXELS_PER_UNIT;

/**
 * Titik dunia yang digeser `distance` satuan ke arah kamera sepanjang sinar
 * pandang: di layar tetap di titik yang sama, tetapi lebih dekat. Dipakai agar
 * tetesan dari tepi kanopi (sprite rata) jatuh ke genangan di depannya.
 */
export function towardCamera(point: Vec3, distance: number): Vec3 {
    const dx = CAMERA.position[0] - point[0];
    const dy = CAMERA.position[1] - point[1];
    const dz = CAMERA.position[2] - point[2];
    const length = Math.hypot(dx, dy, dz);
    const k = distance / length;

    return [point[0] + dx * k, point[1] + dy * k, point[2] + dz * k];
}

/** Sumber tetesan lambat: tepi kanopi, lisplang atap, dan kepala lampu. */
export type DripSource = {
    id: string;
    position: Vec3;
    /** Jeda antartetes (detik), acak di antara keduanya. */
    every: readonly [number, number];
};

const CANOPY_EDGE_Y =
    spriteWorldSize('mejaLapak')[1] - CANOPY_BOTTOM_PX / TEXELS_PER_UNIT;

export const DRIP_SOURCES: readonly DripSource[] = [
    // Tepi depan kanopi: dimajukan agar jatuh ke genangan depan lapak.
    ...[-1.3, -0.2, 1.1].map((dx, i) => ({
        id: `kanopi-${i}`,
        position: towardCamera([STALL.x + dx, CANOPY_EDGE_Y, STALL.z], 0.75),
        every: [1.4, 3.2] as const,
    })),
    // Lisplang atap bangunan utama dan sayap.
    ...[-7.2, -3.1, 0.9].map((x, i) => ({
        id: `atap-${i}`,
        position: [
            x,
            FACADE.roof.eaveY - 0.2,
            FACADE.front + FACADE.roof.overhang,
        ] as Vec3,
        every: [2.2, 4.8] as const,
    })),
    {
        id: 'atap-sayap',
        position: [
            7.9,
            7.2,
            FACADE.volumes[1].front + FACADE.roof.overhang,
        ] as Vec3,
        every: [2.6, 5] as const,
    },
    // Kepala lampu jalan (di bawah lentera).
    ...LAMPS.map((lamp) => {
        const [x, y, z] = bulbPosition(lamp);

        return {
            id: `${lamp.id}-tetes`,
            position: [x, y - 0.55, z + 0.15] as Vec3,
            every: [2.8, 5.5] as const,
        };
    }),
    // Sesekali dari daun tanaman dan tepi tong (revisi B2b): jarang.
    {
        id: 'daun-tanaman-pintu',
        position: propEdge('tanaman-pintu', 0.62, 0.72),
        every: [4, 8.5] as const,
    },
    {
        id: 'daun-pohon-kiri',
        position: propEdge('pohon-kiri', 0.55, 0.42),
        every: [3.2, 7.5] as const,
    },
    {
        id: 'daun-semak-kanan',
        position: propEdge('semak-kanan', -0.7, 0.6),
        every: [4.5, 9.5] as const,
    },
    {
        id: 'tepi-tong',
        position: propEdge('tong', 0.82, 0.9),
        every: [5, 11] as const,
    },
];

/**
 * Titik di tepi sprite properti: `fx` dari tengah ke tepi kanan (−1…1 lebar
 * separuh), `fy` dari kaki ke puncak (0…1), sedikit dimajukan ke arah kamera
 * agar tetesannya di depan bidang sprite.
 */
function propEdge(id: string, fx: number, fy: number): Vec3 {
    const prop = PROPS.find((p) => p.id === id)!;
    const [w, h] = spriteWorldSize(prop.key, prop.scale);

    return towardCamera(
        [prop.x + (fx * w) / 2, (prop.y ?? 0) + fy * h, prop.z],
        0.2,
    );
}

/**
 * Lapisan kamera: benda di LAYER_NO_REFLECTION digambar kamera utama tetapi
 * tidak oleh kamera pantulan genangan (jalan, genangan, tetesan, partikel kecil,
 * bayangan kontak).
 */
export const LAYER_NO_REFLECTION = 1;

// ---- Proyeksi murni (untuk tes; saat berjalan dipakai kamera three) -----------

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
];
const norm = (a: Vec3): Vec3 => {
    const l = Math.hypot(...a);

    return [a[0] / l, a[1] / l, a[2] / l];
};

/** NDC (x, y) titik dunia untuk kamera perspektif yang menatap `target`. */
export function projectNdc(
    point: Vec3,
    aspect: number,
    camera: { fov: number; position: Vec3; target: Vec3 } = CAMERA,
): [number, number] {
    const forward = norm(sub(camera.target, camera.position));
    const right = norm(cross(forward, [0, 1, 0]));
    const up = cross(right, forward);
    const rel = sub(point, camera.position);
    const depth = dot(rel, forward);
    const f = 1 / Math.tan(((camera.fov / 2) * Math.PI) / 180);

    return [(dot(rel, right) * f) / aspect / depth, (dot(rel, up) * f) / depth];
}
