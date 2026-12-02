import { Link } from '@inertiajs/react';
import type { Receipt } from '@/components/pos/receipt-paper';
import { formatRupiah } from '@/lib/format';

/** Centang 8 × 8 piksel (currentColor). */
const CHECK = [
    '........',
    '.......#',
    '......##',
    '#....##.',
    '##..##..',
    '.####...',
    '..##....',
    '........',
];

function Check() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 8 8"
            width={16}
            height={16}
            shapeRendering="crispEdges"
        >
            {CHECK.flatMap((row, y) =>
                row
                    .split('')
                    .map((ch, x) =>
                        ch === '#' ? (
                            <rect
                                key={`${x},${y}`}
                                x={x}
                                y={y}
                                width={1}
                                height={1}
                                fill="currentColor"
                            />
                        ) : null,
                    ),
            )}
        </svg>
    );
}

type Props = {
    sale: Receipt;
    /** Halaman struk lengkap (riwayat), sama dengan alur lama. */
    receiptUrl: string;
    onPrint: () => void;
    /** Ringkas: satu baris saat transaksi baru sudah dimulai. */
    compact?: boolean;
};

/**
 * Panel struk setelah bayar berhasil (Tahap B4). Hasil transaksi selalu
 * terlihat di panel ini (tidak bergantung pada efek adegan) dan diumumkan
 * lewat dialog penjaga toko. Kasir tidak perlu menekan "Transaksi Baru":
 * barang berikutnya yang dipindai langsung memulai transaksi baru, dan panel
 * menyusut menjadi satu baris.
 */
export default function KasirReceipt({
    sale,
    receiptUrl,
    onPrint,
    compact = false,
}: Props) {
    if (compact) {
        return (
            <div className="hd-kasir__struk-ringkas">
                <span className="hd-kasir__struk-centang">
                    <Check />
                </span>
                <span className="min-w-0 flex-1 truncate">
                    Nota {sale.number} berhasil · kembalian{' '}
                    <span className="hd-angka">
                        {formatRupiah(sale.change)}
                    </span>
                </span>
                <button
                    type="button"
                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                    aria-label={`Cetak struk ${sale.number}`}
                    onClick={onPrint}
                >
                    Cetak
                </button>
            </div>
        );
    }

    return (
        <section aria-labelledby="struk-judul" className="hd-kasir__struk">
            <h3 id="struk-judul" className="hd-judul hd-kasir__struk-judul">
                <span className="hd-kasir__struk-centang">
                    <Check />
                </span>
                Transaksi berhasil
            </h3>
            <p className="hd-kasir__struk-nota">
                Nota {sale.number} · {sale.time}
            </p>

            <dl className="hd-kasir__struk-rincian">
                <div>
                    <dt>Total</dt>
                    <dd className="hd-angka">{formatRupiah(sale.total)}</dd>
                </div>
                <div>
                    <dt>{sale.method ?? 'Dibayar'}</dt>
                    <dd className="hd-angka">{formatRupiah(sale.tendered)}</dd>
                </div>
                <div className="hd-kasir__struk-kembali">
                    <dt>Kembalian</dt>
                    <dd className="hd-angka">{formatRupiah(sale.change)}</dd>
                </div>
            </dl>

            <div className="hd-kasir__struk-aksi">
                <button
                    type="button"
                    className="hd-tombol hd-tombol--primer"
                    onClick={onPrint}
                >
                    Cetak Struk
                </button>
                <Link
                    href={receiptUrl}
                    className="hd-tombol hd-tombol--sekunder"
                >
                    Lihat struk
                </Link>
            </div>

            <p className="hd-pesan">
                Pindai barang berikutnya untuk memulai transaksi baru. Ctrl+P
                juga mencetak struk ini.
            </p>
        </section>
    );
}
