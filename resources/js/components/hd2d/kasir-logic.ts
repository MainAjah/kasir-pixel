/**
 * Logika tampilan halaman kasir HD-2D (Tahap B4), murni dan dites Vitest.
 *
 * Hanya tampilan: harga, stok, dan hasil bayar tetap diputuskan server
 * (CompleteSale). Di sini: ukuran panel, baris daftar barang, keputusan tombol
 * Enter di kolom pindai (aturan lama Tahap 5E-1 dan 11C), kalimat penjaga
 * toko, level dan XP hiasan, serta titik lapak untuk efek adegan.
 */
import {
    filterCatalog,
    findByBarcode,
    stockStatus,
} from '@/components/pos/catalog';
import type {
    CatalogProduct,
    PosShift,
    UnitHit,
} from '@/components/pos/catalog';
import type { Receipt } from '@/components/pos/receipt-paper';
import type { ViewFrame } from '@/hd2d/scene/hd2d-scene';
import type { CheckoutFailedItem, CheckoutSale } from '@/lib/checkout';
import { formatNumber, formatRupiah, STORE_TIMEZONE } from '@/lib/format';
import type { HdTone } from './shopkeeper-dialog';

/** Tahap T: kalimat penolakan checkout karena stok (dialog penjaga dan keranjang). */
export const TRANSAKSI_DIBATALKAN =
    'Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah.';

// ---- Tata letak ------------------------------------------------------------

/**
 * Kasir di Beranda (7 Des 2026, keputusan pemilik): halaman kasir sendiri
 * dihapus dan layar jual pindah ke Beranda sebagai satu kotak kerja (cari,
 * daftar barang, keranjang, bayar). Revisi pemilik: zoom dan letaknya sama
 * dengan halaman kasir lama.
 *
 * - Mulai 768 px: kotak di kanan setinggi isi halaman (di bawah kepala
 *   halaman, di dalam bantalan isi), selebar
 *   clamp(400px, calc(24vw + 220px), 640px) tetapi tidak lebih lebar dari
 *   isi halaman. Dialog penjaga toko di kiri bawah. Adegan memenuhi layar
 *   dengan pandangan dasar kamera; lapak digeser ke kiri bila tertutup kotak
 *   (`berandaSceneShift`). Bila isi halaman lebih sempit dari `stackBelow`
 *   (menu samping terbuka di layar sempit), dialog penjaga dan kotak ditumpuk.
 * - Di bawah 768 px: pita adegan di atas (seluruh toko diperkecil, lihat
 *   `kasirViewFrame`), dialog penjaga, lalu kotak kerja mengisi sisa layar.
 *
 * Nilainya sama dengan hd2d-kasir.css (dicek tes).
 */
export const KASIR_PANEL = {
    sideLayoutMin: 768,
    width: { min: 400, vw: 24, base: 220, max: 640 },
    /** Jarak dialog penjaga dari kotak, dan lebar paling besarnya. */
    penjaga: { gap: 24, maxWidth: 420 },
    /** Layar kecil: jarak pita adegan dari dialog penjaga di bawahnya. */
    above: 12,
    /**
     * Isi halaman lebih sempit dari ini (menu samping terbuka di layar
     * sempit): dialog penjaga dan kotak ditumpuk (`@container kasir-isi`).
     */
    stackBelow: 660,
} as const;

/**
 * Lebar kotak kerja (px) untuk lebar layar dan lebar isi halaman tertentu,
 * null di bawah 768 px. Sama dengan
 * `min(round(down, clamp(400px, calc(24vw + 220px), 640px), 1px), 100%)` di
 * CSS: dibulatkan ke piksel utuh supaya tepi kotak dan isinya tidak jatuh di
 * setengah piksel.
 */
export function kasirPanelWidth(
    viewportWidth: number,
    contentWidth: number = Infinity,
): number | null {
    if (viewportWidth < KASIR_PANEL.sideLayoutMin) {
        return null;
    }

    const { min, vw, base, max } = KASIR_PANEL.width;
    const width = Math.floor(
        Math.min(max, Math.max(min, (viewportWidth * vw) / 100 + base)),
    );

    return Math.min(width, contentWidth);
}

/**
 * Tepi atas (puncak kanopi) dan bawah (alas meja) sprite meja lapak dalam NDC
 * y kamera dasar. Sudut pandang tegak tetap, jadi nilainya sama untuk semua
 * rasio aspek. Dihitung dari `projectNdc` dan dicek tes.
 */
export const STALL_SPAN_NDC_Y = { top: 0.08532, bottom: -0.69858 } as const;

/**
 * Bingkai adegan untuk kasir di Beranda (px kanvas, untuk
 * `HD2DScene.setViewFrame`).
 *
 * - Mulai 768 px (`kasirShiftFrame`): pandangan dasar kamera layar penuh,
 *   hanya digeser `shiftX` px ke kiri supaya lapak tidak tertutup kotak.
 *   Tanpa geseran: null (adegan biasa).
 * - Layar kecil (`kasirViewFrame`): seluruh toko diperkecil ke pita selebar
 *   layar dari tepi atas layar sampai `above` px di atas `limit` (tepi atas
 *   dialog penjaga). Di bawah pita lantai adegan berlanjut di belakang kotak.
 */
export function kasirShiftFrame(
    width: number,
    height: number,
    shiftX: number,
): ViewFrame | null {
    const shift = Math.max(0, Math.round(shiftX));

    return shift === 0
        ? null
        : {
              x: -shift,
              y: 0,
              width: Math.max(1, Math.round(width)),
              height: Math.max(1, Math.round(height)),
          };
}

export function kasirViewFrame(
    width: number,
    limit: number,
    shiftX = 0,
): ViewFrame {
    return {
        // `|| 0`: tanpa geseran x = 0, bukan -0.
        x: -Math.max(0, Math.round(shiftX)) || 0,
        y: 0,
        width: Math.max(1, Math.round(width)),
        height: Math.max(1, Math.round(limit - KASIR_PANEL.above)),
    };
}

/**
 * Titik fokus lapak (tengah permukaan meja, `focusPoint()` di layout adegan)
 * dalam NDC kamera dasar: x dikali rasio aspek (x/aspek) dan y. Dihitung dari
 * `projectNdc` dan dicek tes, supaya halaman kasir tidak perlu memuat modul
 * tata letak adegan hanya untuk titik asal efek.
 */
export const STALL_NDC = { xTimesAspect: -0.12698, y: -0.4511 } as const;

/**
 * Tepi kiri dan kanan sprite meja lapak (termasuk kanopi) dalam NDC kamera
 * dasar, x dikali rasio aspek. Zombie berdiri di dalam rentang ini. Dihitung
 * dari `projectNdc` dan dicek tes. Proyeksi x layar: lebar/2 + (x·aspek) ·
 * tinggi/2.
 */
export const STALL_SPAN_NDC = { left: -0.47813, right: 0.23047 } as const;

/** Jarak minimum tepi lapak dari panel di depan adegan (px). */
export const STALL_PANEL_MARGIN = 24;

/**
 * Titik lapak di layar untuk kotak adegan (px halaman). Dengan bingkai
 * (`setViewFrame`), titiknya dihitung di dalam bingkai itu; tanpa bingkai,
 * di seluruh kotak adegan.
 */
export function stallScreenPoint(
    box: {
        left: number;
        top: number;
        width: number;
        height: number;
    },
    frame: ViewFrame | null = null,
): { x: number; y: number } {
    const view = frame ?? {
        x: 0,
        y: 0,
        width: box.width,
        height: box.height,
    };
    const aspect = view.width / Math.max(1, view.height);
    const ndcX = STALL_NDC.xTimesAspect / aspect;

    return {
        x: box.left + view.x + ((ndcX + 1) / 2) * view.width,
        y: box.top + view.y + ((1 - STALL_NDC.y) / 2) * view.height,
    };
}

// ---- Bilah atas ------------------------------------------------------------

/**
 * Level dan XP: hiasan bergaya game, dihitung dari jumlah transaksi sah di
 * shift (`sales_count` dari server). Tidak disimpan dan tidak mengubah data.
 */
export const KASIR_XP = { perSale: 10, perLevel: 100 } as const;

export function xpProgress(salesCount: number): {
    level: number;
    xp: number;
    inLevel: number;
    perLevel: number;
    fraction: number;
} {
    const sales = Math.max(0, Math.floor(salesCount) || 0);
    const xp = sales * KASIR_XP.perSale;
    const inLevel = xp % KASIR_XP.perLevel;

    return {
        level: Math.floor(xp / KASIR_XP.perLevel) + 1,
        xp,
        inLevel,
        perLevel: KASIR_XP.perLevel,
        fraction: inLevel / KASIR_XP.perLevel,
    };
}

export type ShiftStatus =
    | { state: 'memuat' }
    | { state: 'tutup' }
    | { state: 'buka'; since: string; sales: number };

/** Status shift untuk bilah atas: memuat, tutup (belum dibuka), atau buka. */
export function shiftStatus(
    loaded: boolean,
    shift: PosShift | null,
): ShiftStatus {
    if (!loaded) {
        return { state: 'memuat' };
    }

    return shift
        ? { state: 'buka', since: shift.opened_at, sales: shift.sales_count }
        : { state: 'tutup' };
}

const SHORT_DATE = new Intl.DateTimeFormat('id-ID', {
    timeZone: STORE_TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
});

/** Tanggal pendek di bilah atas, mis. "Rab, 2 Des" (zona toko). */
export function formatTanggalPendek(date: Date): string {
    return SHORT_DATE.format(date);
}

const SHIFT_SINCE = new Intl.DateTimeFormat('id-ID', {
    timeZone: STORE_TIMEZONE,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

/** Waktu buka shift di bilah atas, mis. "23 Nov, 13.42" (zona toko). */
export function formatShiftSejak(value: string): string {
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? '' : SHIFT_SINCE.format(date);
}

// ---- Daftar barang ---------------------------------------------------------

/** Satu baris daftar: satu satuan jual (satuan dasar lebih dulu). */
export type KasirRow = {
    id: string;
    product: CatalogProduct;
    unit: UnitHit;
    base: boolean;
    /** Satuan ini tidak bisa dijual (stok satuan dasar tidak cukup). */
    out: boolean;
    /** Stok produk menipis (≤ stok minimum). */
    low: boolean;
};

export const rowId = (listId: string, unitId: number) => `${listId}-s${unitId}`;

/** Ratakan produk menjadi baris per satuan, urutan sama dengan katalog. */
export function catalogRows(
    products: readonly CatalogProduct[],
    listId: string,
): KasirRow[] {
    return products.flatMap((product) => {
        const status = stockStatus(product.stock, product.min_stock);

        return product.units.map((unit, index) => ({
            id: rowId(listId, unit.product_unit_id),
            product,
            unit,
            base: index === 0,
            out: index === 0 ? status === 'habis' : unit.stock_units <= 0,
            low: status === 'menipis',
        }));
    });
}

/**
 * Keputusan tombol Enter di kolom pindai. Urutannya sama dengan layar kasir
 * lama, ditambah baris yang dipilih dengan panah:
 *
 * 1. baris yang dipilih dengan panah: tambah, atau jelaskan bila habis
 *    (pilihan hilang begitu isi kolom berubah, jadi scanner tidak terganggu);
 * 2. kosong: diam;
 * 3. barcode persis di katalog: tambah (stok habis di katalog: tanya server
 *    dulu, karena katalog bisa basi);
 * 4. satu-satunya barang yang cocok: tambah satuan dasarnya, atau jelaskan
 *    bila habis;
 * 5. beberapa barang cocok: diam, kasir memilih sendiri;
 * 6. tidak ada yang cocok: tanya server (barang baru setelah halaman dibuka).
 */
export type EnterAction =
    | { type: 'diam' }
    | { type: 'tambah'; unit: UnitHit }
    | { type: 'habis'; product: CatalogProduct; unit: UnitHit }
    | { type: 'periksa'; code: string };

export function decideEnter({
    catalog,
    query,
    tab,
    picked,
}: {
    catalog: readonly CatalogProduct[];
    query: string;
    tab: string;
    /** Baris yang dipilih dengan panah (bukan hover), atau null. */
    picked: KasirRow | null;
}): EnterAction {
    const code = query.trim();

    if (picked) {
        return picked.out
            ? { type: 'habis', product: picked.product, unit: picked.unit }
            : { type: 'tambah', unit: picked.unit };
    }

    if (code === '') {
        return { type: 'diam' };
    }

    const scanned = findByBarcode([...catalog], code);

    if (scanned) {
        return scanned.stock_units > 0
            ? { type: 'tambah', unit: scanned }
            : { type: 'periksa', code };
    }

    const shown = filterCatalog([...catalog], code, tab);

    if (shown.length === 1) {
        const only = shown[0];

        return stockStatus(only.stock, only.min_stock) === 'habis'
            ? { type: 'habis', product: only, unit: only.units[0] }
            : { type: 'tambah', unit: only.units[0] };
    }

    return shown.length > 1 ? { type: 'diam' } : { type: 'periksa', code };
}

/**
 * Baris yang ditunjuk kursor berlian: pilihan panah, atau baris pertama bila
 * pencarian hanya menyisakan satu barang (Enter akan menambah barang itu).
 */
export function cursorIndex(
    rows: readonly KasirRow[],
    picked: number,
    query: string,
): number {
    if (picked >= 0 && picked < rows.length) {
        return picked;
    }

    const products = new Set(rows.map((r) => r.product.id));

    return query.trim() !== '' && products.size === 1 ? 0 : -1;
}

// ---- Ikon barang -------------------------------------------------------------

export {
    FALLBACK_ICON,
    HD_ICON_KEYS,
    hdIconKey,
    productIcon,
    slugify,
} from './product-icon';

// ---- Kalimat penjaga toko --------------------------------------------------

/**
 * Tahap T: checkout ditolak karena stok. Dialog penjaga menampilkan daftar
 * barang yang gagal dan tombol kembali ke keranjang.
 */
export type KasirRejection = {
    items: CheckoutFailedItem[];
    onBack: () => void;
};

export type KasirLine = {
    message: string;
    tone: HdTone;
    rejection?: KasirRejection;
};

/** Kalimat utuh untuk pembaca layar (aria-live), termasuk daftar barang yang gagal. */
export function kasirAnnouncement(line: KasirLine): string {
    if (!line.rejection) {
        return line.message;
    }

    const items = line.rejection.items
        .map(
            (i) =>
                `${i.product_name}, tersedia ${formatNumber(i.available)}, diminta ${formatNumber(i.requested)}`,
        )
        .join('; ');

    return `${line.message} Barang yang stoknya kurang (satuan dasar): ${items}. Kembali ke keranjang untuk mengurangi atau mengganti barang.`;
}

const unitLabel = (unit: UnitHit) =>
    unit.conversion > 1
        ? `${unit.unit_name} isi ${formatNumber(unit.conversion)}`
        : unit.unit_name;

export const KASIR_LINES = {
    sapaan: (cashier: string): KasirLine => ({
        message: `Selamat bertugas, ${cashier}. Pindai barcode atau cari barang, lalu tekan Enter.`,
        tone: 'normal',
    }),
    memuat: (): KasirLine => ({
        message: 'Sebentar, kusiapkan lapaknya dulu…',
        tone: 'normal',
    }),
    shiftTutup: (): KasirLine => ({
        message:
            'Shift belum dibuka. Hitung uang di laci, lalu isi kas awal sebelum mulai menjual.',
        tone: 'normal',
    }),
    tambah: (unit: UnitHit, qtyInCart: number, total: number): KasirLine => ({
        message: `${unit.product_name} (${unitLabel(unit)}) masuk keranjang, jadi ${formatNumber(qtyInCart)}. Total ${formatRupiah(total)}.`,
        tone: 'normal',
    }),
    habis: (
        product: { name: string; stock: number },
        unit: UnitHit,
    ): KasirLine =>
        product.stock > 0 && unit.conversion > 1
            ? {
                  message: `Stok ${product.name} tidak cukup untuk satu ${unit.unit_name}. Tersisa ${formatNumber(product.stock)} satuan dasar.`,
                  tone: 'galat',
              }
            : {
                  message: `Maaf, ${product.name} sedang habis. Belum bisa ditambah ke keranjang.`,
                  tone: 'galat',
              },
    tidakDitemukan: (message: string): KasirLine => ({
        message,
        tone: 'galat',
    }),
    beberapa: (count: number): KasirLine => ({
        message: `Ada ${formatNumber(count)} barang yang cocok. Pilih dengan panah atas atau bawah, lalu Enter.`,
        tone: 'normal',
    }),
    keranjangKosong: (): KasirLine => ({
        message: 'Keranjang masih kosong. Tambahkan barang dulu.',
        tone: 'normal',
    }),
    uangKurang: (short: number): KasirLine => ({
        message: `Uangnya kurang ${formatRupiah(short)}. Periksa lagi uang yang diterima.`,
        tone: 'galat',
    }),
    bayarGagal: (message: string): KasirLine => ({ message, tone: 'galat' }),
    /** Tahap T: seluruh keranjang di-rollback server karena stok (409). */
    stokDitolak: (
        items: CheckoutFailedItem[],
        onBack: () => void,
    ): KasirLine => ({
        message: TRANSAKSI_DIBATALKAN,
        tone: 'galat',
        rejection: { items, onBack },
    }),
    perbaikiKeranjang: (): KasirLine => ({
        message:
            'Barang bertanda merah stoknya kurang. Kurangi jumlahnya atau hapus, lalu bayar lagi.',
        tone: 'normal',
    }),
    bayarBerhasil: (sale: {
        number: string;
        total: number;
        change: number;
    }): KasirLine => ({
        message: `Transaksi berhasil, nota ${sale.number}. Total ${formatRupiah(sale.total)}, kembalian ${formatRupiah(sale.change)}. Terima kasih!`,
        tone: 'sukses',
    }),
    batal: (): KasirLine => ({
        message:
            'Transaksi dibatalkan. Keranjang kosong lagi, belum ada yang tersimpan.',
        tone: 'normal',
    }),
} as const;

/** Teks bantuan papan ketik di bawah kolom pindai. */
export const KASIR_KEYS_HINT =
    'Enter menambah · ↑↓ memilih · Esc menghapus · F8 ke pembayaran';

// ---- Struk -------------------------------------------------------------------

/**
 * Isi kertas struk langsung dari jawaban `POST /api/v1/penjualan`, supaya
 * struk bisa dicetak seketika tanpa pindah halaman. Angka dan barang dari
 * server; waktu dari jam browser sampai nota lengkap
 * (`GET /api/v1/penjualan/{id}`) termuat dan menggantinya.
 */
export function receiptFromSale(
    sale: CheckoutSale,
    context: {
        cashier: string;
        time: string;
    },
): Receipt {
    return {
        number: sale.number,
        time: context.time,
        cashier: context.cashier,
        total: sale.total,
        tendered: sale.tendered,
        change: sale.change,
        method: 'Tunai',
        is_voided: false,
        void_reason: null,
        items: sale.items.map((i) => ({
            name: i.name,
            unit: i.unit,
            qty: i.qty,
            unit_price: i.unit_price,
            line_total: i.line_total,
        })),
    };
}

// ---- Efek adegan -------------------------------------------------------------

/**
 * Efek hiasan halaman kasir (Tahap B4): kilau di lapak dan ikon terbang ke
 * keranjang saat barang masuk, koin ke kotak XP dan "+XP" saat bayar. Hanya
 * transform dan opacity (WAAPI), lapisan tidak menangkap klik, semuanya selesai
 * dalam ±1,2 detik, dan mati saat gerak dikurangi. Hasil transaksi tidak pernah
 * bergantung pada efek ini (panel dan dialog penjaga tetap yang utama).
 */
export const KASIR_EFFECTS = {
    sparkleMs: 600,
    flyMs: 520,
    coins: 8,
    coinMs: 720,
    coinStaggerMs: 40,
    xpDelayMs: 420,
    xpMs: 800,
    /** Batas elemen efek sekaligus; lebih dari ini efek baru dilewati. */
    maxNodes: 40,
    /**
     * Efek menunggu satu bingkai dicat dulu; bila tertunda lebih lama dari
     * ini (tab tersembunyi), efeknya dibuang agar tidak muncul terlambat.
     */
    staleMs: 500,
} as const;

/** Waktu sampai efek terpanjang selesai (ms). */
export function effectEndMs(): number {
    const e = KASIR_EFFECTS;

    return Math.max(
        e.sparkleMs,
        e.flyMs,
        e.coinMs + e.coinStaggerMs * (e.coins - 1),
        e.xpDelayMs + e.xpMs,
    );
}

/**
 * Lengkung koin ke-i: geser samping (px) dan tinggi puncak (px) di atas garis
 * lurus asal–tujuan. Tetap (bukan acak) supaya tangkapan layar bisa diulang.
 */
export function coinArc(
    index: number,
    count: number = KASIR_EFFECTS.coins,
): { dx: number; lift: number } {
    const t = count <= 1 ? 0.5 : index / (count - 1);

    return {
        dx: Math.round((t - 0.5) * 120),
        lift: 70 + ((index * 37) % 60),
    };
}
