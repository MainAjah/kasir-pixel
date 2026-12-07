/**
 * Data polling Beranda HD-2D (Tahap B6). Bentuknya sama dengan jawaban
 * `GET /api/v1/beranda` dan `GET /api/v1/beranda/peristiwa` (DashboardFeed,
 * tidak berubah). Murni (tanpa fetch, tanpa DOM) supaya bisa dites.
 */

export type FeedCursor = { sale: number; void: number };

export type TodayNumbers = {
    sales_total: number;
    sales_count: number;
    low_stock: number;
};

export type FeedItem = { name: string; unit: string; qty: number };

export type FeedSale = { number: string; total: number; items: FeedItem[] };

export type FeedPayload = {
    sales: FeedSale[];
    voids: { number: string; total: number }[];
    today: TodayNumbers;
    cursor: FeedCursor;
};

/** Data awal Beranda (`shelves` dari API tidak dipakai lagi sejak diorama diganti). */
export type BerandaData = {
    today: TodayNumbers;
    cursor: FeedCursor;
};

/** Jeda polling (detik), sama dengan Beranda lama. */
export const POLL_SECONDS = 5;

/** Paling banyak baris di daftar "Penjualan terbaru". */
export const RECENT_MAX = 5;

/** Kursor hanya maju; jawaban lama yang datang terlambat tidak memundurkannya. */
export function nextCursor(current: FeedCursor, next: FeedCursor): FeedCursor {
    return {
        sale: Math.max(current.sale, next.sale),
        void: Math.max(current.void, next.void),
    };
}

/** Penjualan yang masuk lewat polling sejak Beranda dibuka. */
export type LiveSale = FeedSale & { voided: boolean };

/**
 * Gabungkan hasil polling ke daftar penjualan langsung: yang terbaru di atas,
 * paling banyak `max` baris, pembatalan menandai baris yang sudah ada.
 */
export function mergeLiveSales(
    current: readonly LiveSale[],
    payload: Pick<FeedPayload, 'sales' | 'voids'>,
    max = RECENT_MAX,
): LiveSale[] {
    const voided = new Set(payload.voids.map((v) => v.number));
    const known = new Set(current.map((s) => s.number));
    const fresh = payload.sales
        .filter((s) => !known.has(s.number))
        .map((s) => ({ ...s, voided: voided.has(s.number) }))
        .reverse();

    return [...fresh, ...current]
        .map((s) =>
            voided.has(s.number) && !s.voided ? { ...s, voided: true } : s,
        )
        .slice(0, max);
}

/** Ada penjualan atau pembatalan baru: daftar dari API perlu dimuat ulang. */
export function hasChanges(payload: Pick<FeedPayload, 'sales' | 'voids'>) {
    return payload.sales.length > 0 || payload.voids.length > 0;
}

/** Ringkasan isi belanja: "Air mineral ×2, Biskuit kelapa ×1 +2 lagi". */
export function itemsSummary(items: readonly FeedItem[], show = 2): string {
    if (items.length === 0) {
        return 'Tanpa barang';
    }

    const head = items
        .slice(0, show)
        .map((i) => `${i.name} ×${i.qty}`)
        .join(', ');
    const rest = items.length - show;

    return rest > 0 ? `${head} +${rest} lagi` : head;
}
