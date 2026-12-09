import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import HdScroll from '@/components/hd2d/scroll';
import { ReceiptLines } from '@/components/pos/receipt-paper';
import type { Receipt } from '@/components/pos/receipt-paper';
import { formatRupiah } from '@/lib/format';
import { HdCorners } from '../panel';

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
    /** Nama toko di kepala struk. */
    store: string;
    sale: Receipt;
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
 *
 * Tahap B5: ringkasan tampil di gulungan perkamen, dan "Lihat struk" membuka
 * struk lengkap sebagai gulungan di modal (tanpa pindah halaman) dengan
 * Cetak Struk dan Tutup. Yang tercetak tetap kertas struk biasa. Modal memakai
 * Radix Dialog langsung dengan kelas modal HD-2D (seperti dialog konfirmasi
 * kasir), bukan HdModal, supaya chunk halaman lain yang memakai HdModal tidak
 * dipecah ulang. Fokus terkunci di modal, Esc dan Tutup menutup, fokus kembali
 * ke "Lihat struk".
 */
export default function KasirReceipt({
    store,
    sale,
    onPrint,
    compact = false,
}: Props) {
    const [open, setOpen] = useState(false);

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
            {/* Gulungan baru untuk tiap nota; jam dari server tidak membukanya lagi. */}
            <HdScroll
                key={sale.number}
                label={`Ringkasan nota ${sale.number}`}
                compact
            >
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
                        <dd className="hd-angka">
                            {formatRupiah(sale.tendered)}
                        </dd>
                    </div>
                    <div className="hd-kasir__struk-kembali">
                        <dt>Kembalian</dt>
                        <dd className="hd-angka">
                            {formatRupiah(sale.change)}
                        </dd>
                    </div>
                </dl>
            </HdScroll>

            <Dialog.Root open={open} onOpenChange={setOpen}>
                <div className="hd-kasir__struk-aksi">
                    <button
                        type="button"
                        className="hd-tombol hd-tombol--primer"
                        onClick={onPrint}
                    >
                        Cetak Struk
                    </button>
                    <Dialog.Trigger className="hd-tombol hd-tombol--sekunder">
                        Lihat struk
                    </Dialog.Trigger>
                </div>

                <Dialog.Portal>
                    <Dialog.Overlay className="hd-tirai" />
                    <Dialog.Content className="hd-panel hd-panel--pekat hd-modal hd-akar hd-modal--struk">
                        <HdCorners />
                        <header className="hd-panel__kepala">
                            <div className="min-w-0">
                                <Dialog.Title className="hd-judul hd-panel__judul">
                                    Struk {sale.number}
                                </Dialog.Title>
                                <Dialog.Description className="hd-panel__keterangan">
                                    {sale.is_voided
                                        ? 'Penjualan ini dibatalkan.'
                                        : `Total ${formatRupiah(sale.total)}, kembalian ${formatRupiah(sale.change)}.`}
                                </Dialog.Description>
                            </div>
                        </header>
                        <HdScroll label={`Isi struk ${sale.number}`} scrollable>
                            <div className="hd-struk">
                                <ReceiptLines
                                    store={store}
                                    sale={sale}
                                    look="gulungan"
                                />
                            </div>
                        </HdScroll>
                        <div className="hd-modal__kaki">
                            <Dialog.Close className="hd-tombol hd-tombol--sekunder">
                                Tutup
                            </Dialog.Close>
                            <button
                                type="button"
                                className="hd-tombol hd-tombol--primer"
                                onClick={onPrint}
                            >
                                Cetak Struk
                            </button>
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>

            <p className="hd-pesan">
                Pindai barang berikutnya untuk memulai transaksi baru. Ctrl+P
                juga mencetak struk ini.
            </p>
        </section>
    );
}
