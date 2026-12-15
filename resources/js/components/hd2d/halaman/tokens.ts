/**
 * Token halaman HD-2D (Tahap B6) dalam bentuk TS, untuk tes kontras dan
 * kecocokan dengan resources/css/hd2d-halaman.css.
 */
export const HD_HALAMAN_COLORS = {
    /** Lencana peran Kasir. */
    biru: '#9cc6e6',
    /** Lencana ungu: baris pembalik di kartu stok dan pengguna tanpa peran. */
    ungu: '#c9b4ea',
    /** Dasar halaman di bawah latar buram. */
    latarHalaman: '#0b0c19',
} as const;

/**
 * Latar halaman: gambar senja diburamkan dengan kecerahan 0,5, lalu ditutup
 * lapisan rgb(8 9 20 / 0,6). Piksel paling terang yang mungkin di belakang
 * panel dihitung dari sini untuk tes kontras (lebih ketat dari gambar nyata).
 */
export const HD_HALAMAN_BACKDROP = {
    brightness: 0.5,
    overlay: '#080914',
    overlayAlpha: 0.6,
} as const;

/** Lapisan bingkai tabel (atas, tengah, bawah) seperti di hd2d-halaman.css. */
export const HD_TABLE_STOPS = [
    { hex: '#121328', alpha: 0.92 },
    { hex: '#0c0d1c', alpha: 0.9 },
    { hex: '#090a16', alpha: 0.92 },
] as const;

/** Lapisan baris: genap (putih 2,5%), hover (emas 7%), kepala (emas 8%). */
export const HD_TABLE_ROWS = {
    zebra: { hex: '#ffffff', alpha: 0.025 },
    hover: { hex: '#e3c27a', alpha: 0.07 },
    head: { hex: '#e3c27a', alpha: 0.08 },
} as const;

/** Latar lencana: warna lencana 12% dicampur dasar pekat (bukan tembus). */
export const HD_BADGE_ALPHA = 0.12;
export const HD_BADGE_BASE = '#0a0b18';
