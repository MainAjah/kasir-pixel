import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import ApiSaleController from '@/actions/App/Http/Controllers/Api/SaleController';
import PosController from '@/actions/App/Http/Controllers/Pos/PosController';
import SaleController from '@/actions/App/Http/Controllers/Pos/SaleController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import BigPortrait from '@/components/beranda/big-portrait';
import HdScroll from '@/components/hd2d/scroll';
import ReceiptPaper, {
    ReceiptLines,
    ReceiptPrintStyle,
} from '@/components/pos/receipt-paper';
import type { Receipt, ReceiptItem } from '@/components/pos/receipt-paper';
import { useApi } from '@/hooks/use-api';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { cn } from '@/lib/utils';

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

/** Tanda centang 8 × 8 (tinta). */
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

const BUTTON =
    'flex h-12 w-full items-center justify-center border-2 border-px-tinta font-pixel text-lg text-px-tinta shadow-[3px_3px_0_var(--color-px-tinta)] focus-visible:ring-2 focus-visible:ring-px-biru-tua focus-visible:outline-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-px-tinta)]';

function CheckBadge() {
    return (
        <span className="mx-auto grid size-14 place-items-center border-2 border-px-tinta bg-px-daun shadow-[3px_3px_0_var(--color-px-tinta)]">
            <svg
                aria-hidden="true"
                viewBox="0 0 8 8"
                width={32}
                height={32}
                shapeRendering="crispEdges"
                className="text-px-tinta"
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
        </span>
    );
}

/**
 * Struk penjualan (Tahap 5E-1). Tepat setelah bayar (flash sale.completed untuk
 * nota ini) tampil kartu "Transaksi Berhasil" dengan Cetak Struk dan Transaksi
 * Baru; bila dibuka dari riwayat, hanya struk dengan tombol cetak. Sejak Tahap
 * 11C halaman ini kerangka: nota dibaca dari `GET /api/v1/penjualan/{id}`.
 * Sejak Tahap B5 struk di layar berupa gulungan perkamen; yang tercetak tetap
 * kertas struk biasa.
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
                <div className="p-4">
                    <Head title="Struk" />
                    {error ? (
                        <ApiErrorPanel error={error} onRetry={reload} />
                    ) : (
                        <ApiLoading label="Memuat struk" />
                    )}
                </div>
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
                <div className="flex flex-wrap items-start justify-center gap-8 p-4 lg:p-8">
                    <section
                        aria-labelledby="berhasil"
                        className="w-full max-w-sm"
                    >
                        <div className="-mb-1 flex justify-center">
                            <BigPortrait
                                post="kasir"
                                size={200}
                                capHeight={170}
                            />
                        </div>
                        <div className="space-y-4 bg-px-sorotan p-6 text-center pixel-frame">
                            <CheckBadge />
                            <h2
                                id="berhasil"
                                className="font-pixel text-3xl text-px-tinta"
                            >
                                Transaksi Berhasil!
                            </h2>
                            <div>
                                <p className="text-sm text-px-bayangan">
                                    Total pembayaran
                                </p>
                                <p className="font-pixel text-4xl text-px-tinta">
                                    {formatRupiah(sale.total)}
                                </p>
                            </div>
                            <dl className="grid grid-cols-2 gap-2 border-y-2 border-dashed border-px-lantai py-3 text-sm">
                                <div>
                                    <dt className="text-px-bayangan">
                                        {sale.method ?? 'Dibayar'}
                                    </dt>
                                    <dd className="font-pixel text-lg text-px-tinta">
                                        {formatRupiah(sale.tendered)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-px-bayangan">
                                        Kembalian
                                    </dt>
                                    <dd className="font-pixel text-lg text-px-tinta">
                                        {formatRupiah(sale.change)}
                                    </dd>
                                </div>
                            </dl>
                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className={cn(
                                        BUTTON,
                                        'bg-px-dinding hover:bg-px-lampu',
                                    )}
                                >
                                    Cetak Struk
                                </button>
                                <Link
                                    href={PosController.index()}
                                    ref={nextRef}
                                    className={cn(
                                        BUTTON,
                                        'bg-px-kunyit hover:bg-px-kunyit-tua',
                                    )}
                                >
                                    Transaksi Baru
                                </Link>
                            </div>
                            <p className="text-xs text-px-bayangan">
                                Nota {sale.number}.{' '}
                                <Link
                                    href={SaleController.index()}
                                    className="font-semibold text-px-tinta underline"
                                >
                                    Lihat riwayat
                                </Link>
                            </p>
                        </div>
                    </section>

                    <StrukGulungan store={store_name} sale={sale} />
                </div>
            ) : (
                <div className="space-y-4 p-4">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className={cn(
                                BUTTON,
                                'h-10 w-auto bg-px-kunyit px-4 text-base hover:bg-px-kunyit-tua',
                            )}
                        >
                            Cetak Struk
                        </button>
                        <Link
                            href={SaleController.index()}
                            className={cn(
                                BUTTON,
                                'h-10 w-auto bg-px-dinding px-4 text-base hover:bg-px-lampu',
                            )}
                        >
                            Kembali ke riwayat
                        </Link>
                    </div>
                    <StrukGulungan store={store_name} sale={sale} />
                </div>
            )}
        </>
    );
}

Struk.layout = {
    breadcrumbs: [
        { title: 'Kasir', href: '/kasir' },
        { title: 'Struk penjualan', href: '/kasir/penjualan' },
    ],
};
