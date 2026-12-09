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

/** Ikon HD-2D yang cocok dengan awal nama barang (kunci terpanjang menang). */
export function hdIconKey(name: string): string | null {
    const slug = slugify(name);
    let best: string | null = null;

    for (const key of HD_ICON_KEYS) {
        if (
            (slug === key || slug.startsWith(`${key}-`)) &&
            key.length > (best?.length ?? 0)
        ) {
            best = key;
        }
    }

    return best;
}

/** Ikon baris: ikon HD-2D bila namanya cocok, lalu gambar unggahan, lalu peti. */
export function productIcon(product: {
    name: string;
    image_url: string | null;
}): string {
    const key = hdIconKey(product.name);

    if (key) {
        return `/assets/hd2d/ikon/${key}.png`;
    }

    return product.image_url ?? FALLBACK_ICON;
}
