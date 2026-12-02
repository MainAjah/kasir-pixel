const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat('id-ID');

export function formatRupiah(value: number | null | undefined): string {
    return value === null || value === undefined ? '-' : rupiah.format(value);
}

export function formatNumber(value: number | null | undefined): string {
    return value === null || value === undefined ? '-' : number.format(value);
}

/*
 * Waktu toko (Tahap Z): satu-satunya tempat frontend menafsirkan dan memformat
 * waktu. Zona toko WITA, sama dengan config app.display_timezone di server
 * (dijaga tes Pest StoreTimeTest). Semua tampilan waktu memakai fungsi di bawah,
 * tidak bergantung pada zona waktu komputer pengguna.
 */
export const STORE_TIMEZONE = 'Asia/Makassar';

const STORE_PARTS = new Intl.DateTimeFormat('en-GB', {
    timeZone: STORE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});
const HEADER_DATE = new Intl.DateTimeFormat('id-ID', {
    timeZone: STORE_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});
const HEADER_TIME = new Intl.DateTimeFormat('id-ID', {
    timeZone: STORE_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
});

/** Bagian tanggal dan jam suatu saat, dibaca di zona toko. */
export function storeParts(date: Date): {
    year: string;
    month: string;
    day: string;
    hour: number;
    minute: string;
} {
    const p = Object.fromEntries(
        STORE_PARTS.formatToParts(date).map((x) => [x.type, x.value]),
    );

    return {
        year: p.year,
        month: p.month,
        day: p.day,
        hour: Number(p.hour),
        minute: p.minute,
    };
}

/** Jam (0–23) di zona toko, untuk siang/senja/malam diorama. */
export function storeHour(date: Date): number {
    return storeParts(date).hour;
}

/** Tanggal di header, misalnya "Rabu, 2 Desember 2026" (zona toko). */
export function formatHeaderTanggal(date: Date): string {
    return HEADER_DATE.format(date);
}

/** Jam di header, misalnya "08.47" (zona toko). */
export function formatHeaderJam(date: Date): string {
    return HEADER_TIME.format(date);
}

/**
 * Waktu dari REST API menjadi "21/11/2026 10:00" di zona toko.
 *
 * - ISO 8601 dengan offset ("2026-11-21T10:00:00+08:00", "…Z") dikonversi ke WITA.
 * - Tanpa offset ("2026-11-21 10:00:00", isian form) sudah waktu toko, jadi
 *   angkanya dipakai apa adanya.
 */
export function formatWaktu(value: string | null | undefined): string {
    const m =
        /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/.exec(
            value ?? '',
        );

    if (!m) {
        return value ?? '-';
    }

    if (!m[6]) {
        return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
    }

    const date = new Date(value as string);

    if (Number.isNaN(date.getTime())) {
        return value as string;
    }

    const p = storeParts(date);

    return `${p.day}/${p.month}/${p.year} ${String(p.hour).padStart(2, '0')}:${p.minute}`;
}

/** Tanggal dari REST API ("2026-11-21") menjadi "21/11/2026" (Tahap 11D). */
export function formatTanggal(value: string | null | undefined): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '');

    return m ? `${m[3]}/${m[2]}/${m[1]}` : (value ?? '-');
}

/** Bulan dari REST API ("2026-11") menjadi "11/2026", seperti bulan simpanan wajib dulu. */
export function formatBulan(value: string | null | undefined): string | null {
    const m = /^(\d{4})-(\d{2})/.exec(value ?? '');

    return m ? `${m[2]}/${m[1]}` : null;
}
