/**
 * Daftar dekor barang dagangan (Tahap H), tanpa impor: dipakai adegan
 * (decor.ts) dan Beranda (rak mengikuti stok) tanpa menarik modul adegan ke
 * bundel halaman. Penjelasan lengkap di decor.ts.
 */

/** Ukuran ikon (px) = ukuran di dunia × 32. */
export const DECOR_ICON_PX = 20;

export type DecorItem = {
    id: string;
    /** Kunci ikon HD-2D (nama berkas di public/assets/hd2d/ikon/). */
    icon: string;
    /** Id properti alas (STALL atau PROPS). */
    host: string;
    /** Tengah bawah ikon dalam piksel sprite alas (dari kiri atas berkas). */
    px: readonly [number, number];
};

/**
 * Titik penempatan, dalam piksel sprite alas (lihat docs: diperiksa di sprite
 * yang diperbesar 4×):
 * - meja lapak 117×127: permukaan meja depan di baris ±91, kolom 5–112;
 *   zombie di kolom 28–80, botol ramuan di 24–95 (palang belakang);
 * - peti 47×49: tutup datar, garis depan tutup di baris ±10; kolom 25 ke
 *   kanan tertutup papan petunjuk (di depan peti) dari sudut kamera;
 * - tong 52×66: mulut tong terbuka, bibir depan di baris ±10;
 * - bangku 84×61: dudukan di baris ±36, kolom 20–45 bebas (keranjang buah
 *   di kolom ±44–78).
 */
export const DECOR: readonly DecorItem[] = [
    { id: 'dekor-meja-kiri', icon: 'telur', host: 'meja-lapak', px: [14, 91] },
    {
        id: 'dekor-meja-kanan',
        icon: 'kecap',
        host: 'meja-lapak',
        px: [102, 91],
    },
    // Sisi kanan tutup peti tertutup papan petunjuk di depannya: satu ikon saja.
    { id: 'dekor-peti', icon: 'beras', host: 'peti', px: [13, 10] },
    { id: 'dekor-tong-kiri', icon: 'kerupuk', host: 'tong', px: [15, 10] },
    {
        id: 'dekor-tong-kanan',
        icon: 'minyak-goreng',
        host: 'tong',
        px: [36, 10],
    },
    { id: 'dekor-bangku', icon: 'roti', host: 'bangku', px: [32, 36] },
];

/** Kunci ikon dekor tanpa ganda, urutan atlas. */
export function decorIcons(items: readonly DecorItem[] = DECOR): string[] {
    return [...new Set(items.map((item) => item.icon))];
}

/** Alamat berkas ikon dekor. */
export function decorIconUrl(icon: string): string {
    return `/assets/hd2d/ikon/${icon}.png`;
}

/**
 * Rak mengikuti stok (Tahap H): ikon dekor yang semua barangnya di katalog
 * kasir habis (stok ≤ 0). Ikon tanpa barang yang cocok tetap tampil (hiasan
 * saja). `iconOf` memetakan nama barang ke kunci ikon (productIcon), dipasok
 * pemanggil agar modul adegan tidak bergantung pada komponen halaman.
 */
export function decorEmptyIcons(
    catalog: readonly { name: string; stock: number }[],
    iconOf: (name: string) => string | null,
    items: readonly DecorItem[] = DECOR,
): string[] {
    return decorIcons(items).filter((icon) => {
        const matches = catalog.filter((p) => iconOf(p.name) === icon);

        return matches.length > 0 && matches.every((p) => p.stock <= 0);
    });
}
