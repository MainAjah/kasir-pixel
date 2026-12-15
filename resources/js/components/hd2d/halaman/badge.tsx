import type { ReactNode } from 'react';

export type HdBadgeTone =
    | 'hijau'
    | 'emas'
    | 'merah'
    | 'redup'
    | 'biru'
    | 'ungu';

/**
 * Lencana HD-2D (Tahap B6): teks berwarna di atas latar warna yang sama 12%,
 * garis tipis, dan berlian kecil. Warna tidak pernah satu-satunya penanda:
 * teks lencana selalu menyebut statusnya.
 */
export default function HdBadge({
    tone,
    children,
}: {
    tone: HdBadgeTone;
    children: ReactNode;
}) {
    return <span className={`hd-lencana hd-lencana--${tone}`}>{children}</span>;
}

/** Status stok seperti di kasir: aman, menipis (≤ minimum), habis (0). */
export const STOCK_BADGE = {
    aman: { tone: 'hijau', label: 'Aman' },
    menipis: { tone: 'emas', label: 'Menipis' },
    habis: { tone: 'merah', label: 'Habis' },
} as const satisfies Record<string, { tone: HdBadgeTone; label: string }>;

/** Peran pengguna: Admin emas, Kasir biru, lainnya (tanpa peran) ungu. */
export function roleTone(role: string | null): HdBadgeTone {
    return role === 'admin' ? 'emas' : role === 'kasir' ? 'biru' : 'ungu';
}
