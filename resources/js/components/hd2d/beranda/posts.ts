/**
 * Tampilan pos Beranda: label tombol dan sapaan petugas (isi sama dengan
 * Tahap 5D-2, dipindah dari components/beranda/posts.ts di Tahap B6). Pilihan
 * fitur dan hak membukanya datang dari server (`GET /api/v1/beranda/pos/{pos}`,
 * Gate `open-post`), bukan dari sini. Pos Koperasi ditunda.
 */
import type { PostKey } from '@/lib/post-access';

export type PostInfo = {
    key: PostKey;
    title: string;
    subtitle: string;
    guardName: string;
    greeting: string;
};

export const POST_ORDER: readonly PostKey[] = ['kasir', 'inventaris'];

export const POSTS: Record<PostKey, PostInfo> = {
    kasir: {
        key: 'kasir',
        title: 'Kasir',
        subtitle: 'Penjualan dan Transaksi',
        guardName: 'Petugas Kasir',
        greeting: 'Selamat datang di pos Kasir. Mau ke mana?',
    },
    inventaris: {
        key: 'inventaris',
        title: 'Inventaris',
        subtitle: 'Stok dan Barang masuk',
        guardName: 'Petugas Inventaris',
        greeting: 'Selamat datang di pos Inventaris. Mau cek apa?',
    },
};
