/**
 * Logika tabel halaman HD-2D (Tahap B6), murni dan dites Vitest.
 *
 * Pengurutan terjadi di browser karena API tetap (keputusan pemilik): untuk
 * tabel berhalaman, hanya baris yang sedang tampil yang diurutkan. Urutan
 * tiap klik judul kolom: naik → turun → urutan asal dari server.
 */

export type SortDir = 'naik' | 'turun';

export type SortState = { key: string; dir: SortDir } | null;

export type SortValue = string | number | boolean | null | undefined;

/** Nilai kosong selalu di akhir, baik urutan naik maupun turun. */
export function isEmptyValue(value: SortValue): boolean {
    return (
        value === null ||
        value === undefined ||
        (typeof value === 'number' && Number.isNaN(value)) ||
        (typeof value === 'string' && value.trim() === '')
    );
}

// Bahasa Indonesia, tanpa beda huruf besar-kecil, angka di dalam teks dibaca
// sebagai angka ("Barang 2" sebelum "Barang 10").
const collator = new Intl.Collator('id', {
    sensitivity: 'base',
    numeric: true,
});

/** Perbandingan naik dua nilai yang tidak kosong. */
export function compareValues(a: SortValue, b: SortValue): number {
    if (typeof a === 'number' && typeof b === 'number') {
        return a - b;
    }

    if (typeof a === 'boolean' && typeof b === 'boolean') {
        return Number(a) - Number(b);
    }

    return collator.compare(String(a), String(b));
}

/** Urutkan salinan baris; seri tetap pada urutan asalnya (stabil). */
export function sortRows<T>(
    rows: readonly T[],
    value: (row: T) => SortValue,
    dir: SortDir,
): T[] {
    const sign = dir === 'naik' ? 1 : -1;

    return rows
        .map((row, index) => ({ row, index, value: value(row) }))
        .sort((a, b) => {
            const emptyA = isEmptyValue(a.value);
            const emptyB = isEmptyValue(b.value);

            if (emptyA || emptyB) {
                return emptyA === emptyB ? a.index - b.index : emptyA ? 1 : -1;
            }

            return sign * compareValues(a.value, b.value) || a.index - b.index;
        })
        .map((item) => item.row);
}

/** Keadaan berikutnya saat judul kolom `key` diklik. */
export function nextSort(current: SortState, key: string): SortState {
    if (current?.key !== key) {
        return { key, dir: 'naik' };
    }

    return current.dir === 'naik' ? { key, dir: 'turun' } : null;
}

/**
 * Nilai `aria-sort` untuk kolom `key`. Hanya kolom yang sedang mengurutkan
 * yang diberi nilai (pola tabel berurut WAI-ARIA APG).
 */
export function ariaSort(
    state: SortState,
    key: string,
): 'ascending' | 'descending' | undefined {
    if (state?.key !== key) {
        return undefined;
    }

    return state.dir === 'naik' ? 'ascending' : 'descending';
}

/** Kalimat untuk wilayah status setelah urutan berubah. */
export function sortAnnouncement(state: SortState, label: string): string {
    if (state === null) {
        return 'Urutan asal dipulihkan.';
    }

    return `Diurutkan menurut ${label}, ${state.dir}.`;
}

/** Keterangan di bawah tabel berhalaman. */
export const PAGE_SORT_NOTE =
    'Klik judul kolom untuk mengurutkan. Urutan berlaku untuk baris di halaman ini.';

/** Keterangan di bawah tabel yang memuat semua baris sekaligus. */
export const FULL_SORT_NOTE = 'Klik judul kolom untuk mengurutkan.';
