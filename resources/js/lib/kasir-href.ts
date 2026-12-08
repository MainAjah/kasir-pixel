import { dashboard } from '@/routes';

/**
 * Alamat layar kasir (Tahap B6b): sejak 7 Des 2026 kasir ada di Beranda, jadi
 * tautan "Kasir" dan "Kembali ke kasir" langsung ke kotak kasirnya
 * (`id="kasir"`), tidak lewat `/kasir` yang hanya mengarahkan ke Beranda.
 */
export const KASIR_HREF = `${dashboard.url()}#kasir`;
