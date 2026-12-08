/**
 * Teks halaman galat HD-2D (Tahap B7). Judul datang dari server (judul baku
 * kode status yang sudah diterjemahkan); keterangan, kalimat penjaga toko, dan
 * tombol kembali ditentukan di sini. Tidak ada detail teknis yang ditampilkan.
 */
export type ErrorPageInput = {
    status: number;
    /**
     * Sudah masuk: tombol ke Beranda. Tamu: tombol ke halaman masuk. Tidak
     * diketahui (null, alamat tanpa rute sehingga sesi tidak terbaca): tombol
     * ke "/", yang mengalihkan tamu ke login dan pengguna ke Beranda.
     */
    masuk: boolean | null;
    /** Detik tunggu (hanya 429, dari header Retry-After). */
    tunggu?: number | null;
};

export type ErrorPageText = {
    keterangan: string;
    kalimat: string;
    tombol: { href: string; label: string };
};

const BERANDA = '/dashboard';
const MASUK = '/login';

export function errorPageText({
    status,
    masuk,
    tunggu,
}: ErrorPageInput): ErrorPageText {
    const tombol =
        masuk === null
            ? { href: '/', label: 'Kembali ke halaman awal' }
            : masuk
              ? { href: BERANDA, label: 'Kembali ke Beranda' }
              : { href: MASUK, label: 'Ke halaman masuk' };

    switch (status) {
        case 403:
            return {
                keterangan: 'Akunmu tidak punya hak untuk membuka halaman ini.',
                kalimat:
                    'Maaf, bagian toko ini bukan untuk peranmu. Mari kembali.',
                tombol,
            };
        case 404:
            return {
                keterangan: 'Alamat yang dibuka tidak ada atau sudah dipindah.',
                kalimat:
                    'Rak ini kosong. Halaman yang kamu cari tidak ada di toko kita.',
                tombol,
            };
        case 419:
            return {
                keterangan:
                    'Halaman terlalu lama dibiarkan terbuka. Buka lagi lalu ulangi langkahmu.',
                kalimat:
                    'Catatanku sudah kedaluwarsa. Buka lagi halamannya, ya.',
                tombol,
            };
        case 429:
            return {
                keterangan:
                    tunggu && tunggu > 0
                        ? `Tunggu ${tunggu} detik sebelum mencoba lagi.`
                        : 'Tunggu sebentar sebelum mencoba lagi.',
                kalimat:
                    'Pelan-pelan dulu. Tarik napas, lalu coba lagi sebentar lagi.',
                tombol,
            };
        case 503:
            return {
                keterangan:
                    'Toko sedang dirapikan. Coba lagi beberapa saat lagi.',
                kalimat:
                    'Toko tutup sebentar untuk beres-beres. Nanti kembali lagi, ya.',
                tombol,
            };
        default:
            return {
                keterangan:
                    'Ada yang tidak beres di server. Coba lagi beberapa saat lagi.',
                kalimat: 'Aduh, ada yang jatuh di gudang. Aku bereskan dulu.',
                tombol,
            };
    }
}
