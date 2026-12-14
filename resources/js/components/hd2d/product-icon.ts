/**
 * Ikon barang HD-2D (Tahap A+), dipindah dari kasir-logic.ts di Tahap B6 agar
 * halaman tabel bisa memakainya tanpa memuat logika kasir. kasir-logic.ts
 * mengekspor ulang semuanya, jadi pemakai lama tidak berubah.
 */

/** Ikon item HD-2D (Tahap A+, `public/assets/hd2d/ikon/`, 20×20). */
export const HD_ICON_KEYS = [
    'air-galon',
    'air-mineral',
    'beras',
    'biskuit',
    'cokelat',
    'deterjen',
    'garam',
    'gula',
    'jeli',
    'jus-jeruk',
    'kacang',
    'kecap',
    'keripik',
    'kerupuk',
    'kopi',
    'korek-api',
    'mi-instan',
    'minuman-kaleng',
    'minyak-goreng',
    'pasta-gigi',
    'pembersih-lantai',
    'permen',
    'roti',
    'sabun-cuci-piring',
    'sabun',
    'sampo',
    'sarden',
    'sikat-gigi',
    'sirup',
    'susu-kotak',
    'teh-botol',
    'teh-kotak',
    'telur',
    'tepung',
    'tisu',
    'wafer',
] as const;

export type HdIconKey = (typeof HD_ICON_KEYS)[number];

/**
 * Tahap H: nama lain dan merek umum untuk tiap ikon, ditulis seperti hasil
 * `slugify` (huruf kecil, kata dipisah "-"). Dicocokkan dengan awal nama
 * barang seperti kunci ikon; yang terpanjang menang. Nilai null menolak
 * kecocokan yang lebih pendek (mis. "Minyak kayu putih" bukan minyak goreng).
 */
export const HD_ICON_ALIASES: Readonly<Record<string, HdIconKey | null>> = {
    // Air dan minuman.
    aqua: 'air-mineral',
    'aqua-galon': 'air-galon',
    'le-minerale': 'air-mineral',
    ades: 'air-mineral',
    cleo: 'air-mineral',
    'air-minum': 'air-mineral',
    galon: 'air-galon',
    'teh-pucuk': 'teh-botol',
    sosro: 'teh-botol',
    frestea: 'teh-botol',
    'ultra-teh-kotak': 'teh-kotak',
    'sari-jeruk': 'jus-jeruk',
    'minuman-jeruk': 'jus-jeruk',
    marjan: 'sirup',
    syrup: 'sirup',
    soda: 'minuman-kaleng',
    'soda-kue': null,
    'coca-cola': 'minuman-kaleng',
    'minuman-soda': 'minuman-kaleng',
    'susu-uht': 'susu-kotak',
    susu: 'susu-kotak',
    'ultra-milk': 'susu-kotak',
    ultramilk: 'susu-kotak',
    indomilk: 'susu-kotak',
    'kapal-api': 'kopi',
    nescafe: 'kopi',
    torabika: 'kopi',
    'good-day': 'kopi',
    // Sembako.
    mie: 'mi-instan',
    mi: 'mi-instan',
    indomie: 'mi-instan',
    sarimi: 'mi-instan',
    supermi: 'mi-instan',
    'mie-sedaap': 'mi-instan',
    'pop-mie': 'mi-instan',
    minyak: 'minyak-goreng',
    'minyak-kayu-putih': null,
    'minyak-tanah': null,
    'minyak-rambut': null,
    bimoli: 'minyak-goreng',
    filma: 'minyak-goreng',
    sunco: 'minyak-goreng',
    gulaku: 'gula',
    telor: 'telur',
    terigu: 'tepung',
    'segitiga-biru': 'tepung',
    bango: 'kecap',
    sardin: 'sarden',
    sardines: 'sarden',
    'ikan-kaleng': 'sarden',
    // Makanan ringan.
    coklat: 'cokelat',
    chocolate: 'cokelat',
    silverqueen: 'cokelat',
    krupuk: 'kerupuk',
    kripik: 'keripik',
    chitato: 'keripik',
    biscuit: 'biskuit',
    'khong-guan': 'biskuit',
    tango: 'wafer',
    jelly: 'jeli',
    nutrijel: 'jeli',
    'kacang-garuda': 'kacang',
    'dua-kelinci': 'kacang',
    'sari-roti': 'roti',
    // Kebutuhan rumah.
    lifebuoy: 'sabun',
    giv: 'sabun',
    nuvo: 'sabun',
    sunlight: 'sabun-cuci-piring',
    'mama-lemon': 'sabun-cuci-piring',
    detergen: 'deterjen',
    rinso: 'deterjen',
    daia: 'deterjen',
    attack: 'deterjen',
    wipol: 'pembersih-lantai',
    'super-pell': 'pembersih-lantai',
    shampo: 'sampo',
    shampoo: 'sampo',
    sunsilk: 'sampo',
    pantene: 'sampo',
    odol: 'pasta-gigi',
    pepsodent: 'pasta-gigi',
    ciptadent: 'pasta-gigi',
    'close-up': 'pasta-gigi',
    tissue: 'tisu',
    tisue: 'tisu',
    paseo: 'tisu',
    korek: 'korek-api',
    macis: 'korek-api',
};

/** Peti kayu (properti Tahap A+) untuk barang tanpa ikon dan tanpa gambar. */
export const FALLBACK_ICON = '/assets/hd2d/properti/peti.png';

export function slugify(text: string): string {
    return text
        .toLocaleLowerCase('id')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** Kunci ikon dan alias (`HD_ICON_ALIASES`) sebagai pasangan awalan → ikon. */
const ICON_PREFIXES: readonly (readonly [string, HdIconKey | null])[] = [
    ...HD_ICON_KEYS.map((key) => [key, key] as const),
    ...Object.entries(HD_ICON_ALIASES),
];

/**
 * Ikon HD-2D yang cocok dengan awal nama barang, tidak peka huruf besar-kecil
 * dan tanda baca: kunci ikon atau aliasnya (merek umum), utuh per kata.
 * Awalan terpanjang menang.
 */
export function hdIconKey(name: string): HdIconKey | null {
    const slug = slugify(name);
    let best: { length: number; key: HdIconKey | null } | null = null;

    for (const [prefix, key] of ICON_PREFIXES) {
        if (
            (slug === prefix || slug.startsWith(`${prefix}-`)) &&
            prefix.length > (best?.length ?? 0)
        ) {
            best = { length: prefix.length, key };
        }
    }

    return best?.key ?? null;
}

/** Alamat berkas ikon HD-2D (20×20). */
export function hdIconUrl(key: HdIconKey): string {
    return `/assets/hd2d/ikon/${key}.png`;
}

/** Ikon baris: ikon HD-2D bila namanya cocok, lalu gambar unggahan, lalu peti. */
export function productIcon(product: {
    name: string;
    image_url: string | null;
}): string {
    const key = hdIconKey(product.name);

    if (key) {
        return hdIconUrl(key);
    }

    return product.image_url ?? FALLBACK_ICON;
}

/** Asal ikon yang tampil (untuk keterangan di pratinjau formulir). */
export function productIconSource(product: {
    name: string;
    image_url: string | null;
}): 'ikon' | 'unggahan' | 'peti' {
    if (hdIconKey(product.name)) {
        return 'ikon';
    }

    return product.image_url ? 'unggahan' : 'peti';
}
