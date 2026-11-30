/**
 * Warna suasana adegan HD-2D (Tahap B2b): langit senja sehabis hujan dan
 * nuansa dingin untuk sisi gelap, kontras dengan cahaya lentera oranye.
 * Dipakai shader langit, cahaya langit, kabut, dan latar cadangan CSS
 * (`.hd-latar-cadangan` di resources/css/hd2d.css, dicek tes).
 */
export const SKY = {
    /** Atas: indigo kebiruan gelap. */
    top: '#13284e',
    /** Tengah: ungu. */
    mid: '#4a3580',
    /** Bawah: merah muda keunguan. */
    low: '#b0628a',
    /** Cakrawala: oranye hangat. */
    horizon: '#f2905e',
    /** Cakrawala bergeser sangat pelan ke arah ini (merah muda). */
    horizonAlt: '#ee7670',
} as const;

/** Periode geser warna cakrawala (detik): pelan, hampir tak terasa. */
export const HORIZON_DRIFT_PERIOD = 140;

/** Cahaya langit: biru-ungu untuk sisi gelap, tanah keunguan basah. */
export const AMBIENT = {
    sky: '#5d6fd4',
    ground: '#4d2f55',
    intensity: 0.78,
    fill: '#b9c4ff',
    fillIntensity: 0.2,
} as const;

/** Kabut tipis kebiruan. */
export const FOG = { color: '#2c2d5a', near: 30, far: 120 } as const;

/** Jalan basah: lebih gelap kebiruan, kilau dingin di tepi batu. */
export const WET_STREET = {
    tint: '#b6b4e0',
    specular: '#b4c6f6',
    shininess: 34,
} as const;

/** Garis kilau cahaya tumpah di jalan (linear; inti di atas 1,0 agar ikut bloom). */
export const SPILL = { color: [1.05, 0.48, 0.15] as const, opacity: 0.7 };

/** Genangan: air dingin gelap, riak dan tepi berkilau. */
export const PUDDLE = {
    /** Pengali warna pantulan (air sedikit menggelapkan dan mendinginkan). */
    tint: [0.8, 0.84, 0.98] as const,
    /** Mode tanpa pantulan: gradasi gelap berkilau statis. */
    staticNear: '#2a2f5c',
    staticFar: '#4a3570',
    glint: [0.55, 0.62, 0.85] as const,
    /** Tepi air satu texel: sedikit lebih terang dari batu basah, tidak putih. */
    rim: [0.14, 0.15, 0.28] as const,
    /** Bagian langit yang dicampur ke pantulan menurut sudut pantul (Fresnel). */
    skyMix: 0.42,
} as const;

/** Awan: badan ungu gelap, tepi bawah terkena cahaya senja. */
export const CLOUD = {
    body: '#3b2d63',
    shade: '#2c2250',
    rim: '#f4a070',
    rimSoft: '#c4708a',
} as const;
