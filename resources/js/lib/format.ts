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

/**
 * Waktu dari REST API ("2026-11-21 10:00:00", sudah dalam zona tampilan WIB)
 * menjadi "21/11/2026 10:00" seperti yang dulu dikirim server ke halaman.
 */
export function formatWaktu(value: string | null | undefined): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(value ?? '');

    return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : (value ?? '-');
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
