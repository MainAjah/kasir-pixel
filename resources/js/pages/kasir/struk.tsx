import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import ApiSaleController from '@/actions/App/Http/Controllers/Api/SaleController';
import SaleController from '@/actions/App/Http/Controllers/Pos/SaleController';
import BigPortrait from '@/components/beranda/big-portrait';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdPanel from '@/components/hd2d/panel';
import HdScroll from '@/components/hd2d/scroll';
import PixelGlyph from '@/components/pixel/pixel-glyph';
import ReceiptPaper, {
    ReceiptLines,
    ReceiptPrintStyle,
} from '@/components/pos/receipt-paper';
import type { Receipt, ReceiptItem } from '@/components/pos/receipt-paper';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { KASIR_HREF } from '@/lib/kasir-href';

/** Nota dari `GET /api/v1/penjualan/{id}` (Tahap 10, ditambah di Tahap 11C). */
type ApiSale = {
    number: string;
    created_at: string;
    cashier: string | null;
    member: { number: string; name: string } | null;
    total: number;
    tendered: number | null;
    change: number | null;
    method_label: string | null;
    is_voided: boolean;
    void_reason: string | null;
    items: ReceiptItem[];
};

type StoreEventFlash = {
    name?: string;
    detail?: { number?: string };
};

/** Tanda centang 8 × 8. */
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

/**
 * Struk penjualan (Tahap 5E-1). Tepat setelah bayar (flash sale.completed untuk
 * nota ini) tampil kartu "Transaksi Berhasil" dengan Cetak Struk dan Transaksi
 * Baru; bila dibuka dari riwayat, hanya struk dengan tombol cetak. Sejak Tahap
 * 11C halaman ini kerangka: nota dibaca dari `GET /api/v1/penjualan/{id}`.
 * Sejak Tahap B5 struk di layar berupa gulungan perkamen; yang tercetak tetap
 * kertas struk biasa. Tahap B6b: kerangka HD-2D; isi dan hasil cetak struk
 * tidak berubah (kertas cetak dan lembar gaya cetaknya sama).
 */
export default function Struk({ saleId }: { saleId: number }) {
    const storeName = usePage().props.name;
    const { data, error, reload } = useApi<{ data: ApiSale }>(
        ApiSaleController.show.url(saleId),
    );
    const sale = data?.data;

    return (
        <>
            {/* Tetap terpasang sejak memuat, supaya struk yang tiba diumumkan. */}
            <p role="status" className="sr-only">
                {sale
                    ? `Struk ${sale.number} siap dicetak.${sale.is_voided ? ' Penjualan ini dibatalkan.' : ''}`
                    : ''}
            </p>

            {sale ? (
                <StrukBody
                    store_name={storeName}
                    sale={{
                        number: sale.number,
                        time: formatWaktu(sale.created_at),
                        cashier: sale.cashier,
                        member: sale.member,
                        total: sale.total,
                        tendered: sale.tendered,
                        change: sale.change,
                        method: sale.method_label,
                        is_voided: sale.is_voided,
                        void_reason: sale.void_reason,
                        items: sale.items,
                    }}
                />
            ) : (
                <>
                    <Head title="Struk" />
                    {error ? (
                        <HdApiError error={error} onRetry={reload} />
                    ) : (
                        <HdApiLoading label="Memuat struk" />
                    )}
                </>
            )}
        </>
    );
}

/**
 * Struk di layar sebagai gulungan perkamen (Tahap B5), dan kertas struk biasa
 * yang hanya tampil saat dicetak. Isi keduanya dari ReceiptLines yang sama.
 */
function StrukGulungan({ store, sale }: { store: string; sale: Receipt }) {
    return (
        <>
            <HdScroll
                label={`Isi struk ${sale.number}`}
                className="w-full max-w-[26rem]"
            >
                <div className="hd-struk">
                    <ReceiptLines store={store} sale={sale} look="gulungan" />
                </div>
            </HdScroll>
            <ReceiptPaper
                store={store}
                sale={sale}
                className="hidden print:block"
            />
        </>
    );
}

function StrukBody({
    store_name,
    sale,
}: {
    store_name: string;
    sale: Receipt;
}) {
    const flash = usePage().flash as { store_event?: StoreEventFlash };
    const justPaid =
        flash.store_event?.name === 'sale.completed' &&
        flash.store_event.detail?.number === sale.number;
    const nextRef = useRef<HTMLAnchorElement>(null);

    // Enter langsung membuka transaksi baru (autoFocus React tidak berlaku untuk tautan).
    useEffect(() => {
        if (justPaid) {
            nextRef.current?.focus();
        }
    }, [justPaid]);

    return (
        <>
            <Head
                title={justPaid ? 'Transaksi berhasil' : `Struk ${sale.number}`}
            />
            <ReceiptPrintStyle />

            {justPaid ? (
                <div className="flex flex-wrap items-start justify-center gap-8">
                    <HdPanel
                        solid
                        aria-labelledby="berhasil"
                        className="w-full max-w-sm text-center"
                    >
                        <div className="-mt-2 mb-2 flex justify-center">
                            <BigPortrait
                                post="kasir"
                                size={160}
                                capHeight={150}
                            />
                        </div>
                        <span
                            aria-hidden="true"
                            className="mx-auto grid size-14 place-items-center border border-[color:var(--hd-emas)] bg-[color:rgb(159_211_154_/_0.12)] text-[color:var(--hd-hijau)]"
                        >
                            <PixelGlyph rows={CHECK} scale={4} />
                        </span>
                        <h2 id="berhasil" className="hd-judul mt-3 text-2xl">
                            Transaksi Berhasil!
                        </h2>
                        <p className="hd-pengantar mt-3">Total pembayaran</p>
                        <p className="hd-judul hd-angka text-3xl">
                            {formatRupiah(sale.total)}
                        </p>
                        <dl className="hd-rincian my-4 border-y border-[color:var(--hd-garis-dalam)] py-3 text-left">
                            <div>
                                <dt>{sale.method ?? 'Dibayar'}</dt>
                                <dd className="hd-angka font-semibold">
                                    {formatRupiah(sale.tendered)}
                                </dd>
                            </div>
                            <div>
                                <dt>Kembalian</dt>
                                <dd className="hd-angka font-semibold">
                                    {formatRupiah(sale.change)}
                                </dd>
                            </div>
                        </dl>
                        <div className="grid gap-3">
                            <HdButton
                                variant="sekunder"
                                block
                                onClick={() => window.print()}
                            >
                                Cetak Struk
                            </HdButton>
                            <Link
                                href={KASIR_HREF}
                                ref={nextRef}
                                className="hd-tombol hd-tombol--primer hd-tombol--besar hd-tombol--penuh"
                            >
                                Transaksi Baru
                            </Link>
                        </div>
                        <p className="hd-pengantar mt-4">
                            Nota {sale.number}.{' '}
                            <Link
                                href={SaleController.index()}
                                className="hd-tautan"
                            >
                                Lihat riwayat
                            </Link>
                        </p>
                    </HdPanel>

                    <StrukGulungan store={store_name} sale={sale} />
                </div>
            ) : (
                <>
                    <div className="hd-alat">
                        <div className="flex flex-wrap gap-2">
                            <HdButton onClick={() => window.print()}>
                                Cetak Struk
                            </HdButton>
                            <Link
                                href={SaleController.index()}
                                className="hd-tombol hd-tombol--sekunder"
                            >
                                Kembali ke riwayat
                            </Link>
                        </div>
                    </div>
                    <StrukGulungan store={store_name} sale={sale} />
                </>
            )}
        </>
    );
}

Struk.layout = hdPageLayout([
    { title: 'Kasir', href: KASIR_HREF },
    { title: 'Struk penjualan', href: SaleController.index() },
]);
