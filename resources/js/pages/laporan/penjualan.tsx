import { Head, usePage } from '@inertiajs/react';
import ApiSalesReportController from '@/actions/App/Http/Controllers/Api/Reports/SalesReportController';
import SalesReportController from '@/actions/App/Http/Controllers/Reports/SalesReportController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdPeriodFilter, {
    filtersFromQuery,
} from '@/components/hd2d/halaman/period-filter';
import type { ReportFilters } from '@/components/hd2d/halaman/period-filter';
import HdSection from '@/components/hd2d/halaman/section';
import HdStat from '@/components/hd2d/halaman/stat';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { FULL_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery } from '@/lib/api';
import { formatNumber, formatRupiah, formatWaktu } from '@/lib/format';
import { cn } from '@/lib/utils';

type Daily = { date: string; total: number; count: number };
type TopProduct = {
    product_id: number;
    name: string;
    unit: string | null;
    qty: number;
    revenue: number;
    sales: number;
};
type Cashier = { user_id: number; name: string; count: number; total: number };
type Voided = {
    number: string;
    sold_at: string;
    cashier: string | null;
    total: number;
    reason: string;
    voided_by: string | null;
    voided_at: string | null;
};

type Report = {
    summary: { total: number; count: number; average: number };
    daily: Daily[];
    top_products: TopProduct[];
    cashiers: Cashier[];
    voided: { count: number; total: number; rows: Voided[] };
};

function tanggal(date: string): string {
    const [y, m, d] = date.split('-');

    return `${d}/${m}/${y}`;
}

type Payload = {
    data: {
        filters: ReportFilters;
        cashiers: { id: number; name: string }[];
        report: Report;
    };
};

const DAILY: SortColumns<Daily> = {
    tanggal: { label: 'Tanggal', value: (d) => d.date },
    transaksi: { label: 'Transaksi', value: (d) => d.count },
    total: { label: 'Total', value: (d) => d.total },
};

const TOP: SortColumns<TopProduct> = {
    produk: { label: 'Produk', value: (p) => p.name },
    terjual: { label: 'Terjual', value: (p) => p.qty },
    pendapatan: { label: 'Pendapatan', value: (p) => p.revenue },
};

const CASHIERS: SortColumns<Cashier> = {
    kasir: { label: 'Kasir', value: (c) => c.name },
    transaksi: { label: 'Transaksi', value: (c) => c.count },
    total: { label: 'Total', value: (c) => c.total },
};

const VOIDED: SortColumns<Voided> = {
    nomor: { label: 'Nomor', value: (v) => v.number },
    waktu: { label: 'Waktu jual', value: (v) => v.sold_at },
    kasir: { label: 'Kasir', value: (v) => v.cashier },
    total: { label: 'Total', value: (v) => v.total },
    oleh: { label: 'Dibatalkan oleh', value: (v) => v.voided_by },
};

/**
 * Laporan penjualan (Tahap 6C, admin). Penjualan dibatalkan tidak dihitung dan
 * tampil terpisah. Sejak Tahap 11A halaman ini hanya kerangka: datanya dibaca
 * dari `GET /api/v1/laporan/penjualan` dengan filter dari query alamat halaman.
 * Tahap B6: tampilan HD-2D; tabel bisa diurutkan (seluruh isi tabel).
 */
export default function LaporanPenjualan() {
    const { url } = usePage();
    const query = pageQuery(url);
    const { data, error, loading, reload } = useApi<Payload>(
        ApiSalesReportController.index.url(),
        query,
    );
    const body = data?.data ?? null;
    const filters = body?.filters ?? filtersFromQuery(query);
    const invalid = error?.status === 422;

    return (
        <>
            <Head title="Laporan penjualan" />

            <p className="hd-pengantar">
                {body
                    ? `${tanggal(filters.from)} sampai ${tanggal(filters.to)}. `
                    : ''}
                Penjualan yang dibatalkan tidak dihitung dan tampil terpisah di
                bawah.
            </p>

            {(body || invalid) && (
                <HdPeriodFilter
                    key={`${filters.preset}|${filters.from}|${filters.to}`}
                    url={SalesReportController.index.url()}
                    csvUrl={ApiSalesReportController.csv.url()}
                    filters={filters}
                    cashiers={body?.cashiers}
                    errors={invalid ? error.errors : {}}
                />
            )}

            {error && !invalid && <HdApiError error={error} onRetry={reload} />}
            {!body && loading && (
                <HdApiLoading label="Memuat laporan penjualan" />
            )}
            {body && <SalesReportBody report={body.report} busy={loading} />}

            <div className="flex justify-end">
                <HdGuardCorner post="kasir" />
            </div>
        </>
    );
}

function SalesReportBody({ report, busy }: { report: Report; busy: boolean }) {
    const max = Math.max(1, ...report.daily.map((d) => d.total));
    const daily = useTableSort(report.daily, DAILY);
    const top = useTableSort(report.top_products, TOP);
    const cashiers = useTableSort(report.cashiers, CASHIERS);
    const voided = useTableSort(report.voided.rows, VOIDED);

    return (
        <div
            className={cn('hd-laporan', busy && 'hd-laporan--muat')}
            aria-busy={busy}
        >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <HdStat
                    label="Total penjualan"
                    value={formatRupiah(report.summary.total)}
                    icon={
                        <img src="/assets/hd2d/properti/keranjang.png" alt="" />
                    }
                />
                <HdStat
                    label="Jumlah transaksi"
                    value={formatNumber(report.summary.count)}
                    icon={<PixelGlyph rows={GLYPHS.kartu} scale={3} />}
                />
                <HdStat
                    label="Rata-rata per transaksi"
                    value={formatRupiah(report.summary.average)}
                    tone="hijau"
                />
                <HdStat
                    label="Dibatalkan (tidak dihitung)"
                    value={formatNumber(report.voided.count)}
                    hint={formatRupiah(report.voided.total)}
                    tone="merah"
                    icon={
                        <PixelGlyph
                            rows={GLYPHS.habis}
                            scale={3}
                            className="text-(--hd-merah)"
                        />
                    }
                />
            </div>

            <HdSection title="Penjualan per hari">
                <HdTable
                    caption="Penjualan per hari"
                    note={report.daily.length > 1 ? FULL_SORT_NOTE : undefined}
                    sortMessage={daily.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="tanggal" sort={daily}>
                                Tanggal
                            </HdTh>
                            <HdTh col="transaksi" sort={daily} align="kanan">
                                Transaksi
                            </HdTh>
                            <HdTh col="total" sort={daily} align="kanan">
                                Total
                            </HdTh>
                            <HdTh className="w-1/3" aria-hidden="true" />
                        </tr>
                    </thead>
                    <tbody>
                        {daily.rows.map((d) => (
                            <tr key={d.date}>
                                <td className="hd-tabel__angka">
                                    {tanggal(d.date)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {d.count}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {formatRupiah(d.total)}
                                </td>
                                <td aria-hidden="true">
                                    {d.total > 0 && (
                                        <div
                                            className="hd-batang"
                                            style={{
                                                width: `${(d.total / max) * 100}%`,
                                            }}
                                        />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>

            <div className="grid gap-6 lg:grid-cols-2">
                <HdSection title="Produk terlaris">
                    <HdTable
                        caption="Produk terlaris"
                        note={
                            report.top_products.length > 1
                                ? FULL_SORT_NOTE
                                : undefined
                        }
                        sortMessage={top.message}
                    >
                        <thead>
                            <tr>
                                <HdTh col="produk" sort={top}>
                                    Produk
                                </HdTh>
                                <HdTh col="terjual" sort={top} align="kanan">
                                    Terjual
                                </HdTh>
                                <HdTh col="pendapatan" sort={top} align="kanan">
                                    Pendapatan
                                </HdTh>
                            </tr>
                        </thead>
                        <tbody>
                            {report.top_products.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={3}
                                        className="hd-tabel__kosong"
                                    >
                                        Belum ada penjualan.
                                    </td>
                                </tr>
                            )}
                            {top.rows.map((p) => (
                                <tr key={p.product_id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <HdProductThumb
                                                name={p.name}
                                                url={null}
                                            />
                                            <span className="min-w-0">
                                                {p.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="hd-tabel__kanan hd-tabel__angka">
                                        {formatNumber(p.qty)}{' '}
                                        <span className="hd-tabel__redup">
                                            {p.unit}
                                        </span>
                                    </td>
                                    <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                        {formatRupiah(p.revenue)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </HdTable>
                </HdSection>

                <HdSection title="Penjualan per kasir">
                    <HdTable
                        caption="Penjualan per kasir"
                        note={
                            report.cashiers.length > 1
                                ? FULL_SORT_NOTE
                                : undefined
                        }
                        sortMessage={cashiers.message}
                    >
                        <thead>
                            <tr>
                                <HdTh col="kasir" sort={cashiers}>
                                    Kasir
                                </HdTh>
                                <HdTh
                                    col="transaksi"
                                    sort={cashiers}
                                    align="kanan"
                                >
                                    Transaksi
                                </HdTh>
                                <HdTh col="total" sort={cashiers} align="kanan">
                                    Total
                                </HdTh>
                            </tr>
                        </thead>
                        <tbody>
                            {report.cashiers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={3}
                                        className="hd-tabel__kosong"
                                    >
                                        Belum ada penjualan.
                                    </td>
                                </tr>
                            )}
                            {cashiers.rows.map((c) => (
                                <tr key={c.user_id}>
                                    <td>{c.name}</td>
                                    <td className="hd-tabel__kanan hd-tabel__angka">
                                        {c.count}
                                    </td>
                                    <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                        {formatRupiah(c.total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </HdTable>
                </HdSection>
            </div>

            <HdSection
                title="Penjualan dibatalkan"
                description="Tidak termasuk dalam angka di atas. Stoknya sudah dikembalikan lewat mutasi pembatalan."
            >
                <HdTable
                    caption="Penjualan dibatalkan"
                    note={
                        report.voided.rows.length > 1
                            ? FULL_SORT_NOTE
                            : undefined
                    }
                    sortMessage={voided.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="nomor" sort={voided}>
                                Nomor
                            </HdTh>
                            <HdTh col="waktu" sort={voided}>
                                Waktu jual
                            </HdTh>
                            <HdTh col="kasir" sort={voided}>
                                Kasir
                            </HdTh>
                            <HdTh col="total" sort={voided} align="kanan">
                                Total
                            </HdTh>
                            <HdTh>Alasan</HdTh>
                            <HdTh col="oleh" sort={voided}>
                                Dibatalkan oleh
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {report.voided.rows.length === 0 && (
                            <tr>
                                <td colSpan={6} className="hd-tabel__kosong">
                                    Tidak ada penjualan yang dibatalkan.
                                </td>
                            </tr>
                        )}
                        {voided.rows.map((v) => (
                            <tr key={v.number}>
                                <td className="font-mono">{v.number}</td>
                                <td className="whitespace-nowrap">
                                    {formatWaktu(v.sold_at)}
                                </td>
                                <td>{v.cashier ?? '-'}</td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {formatRupiah(v.total)}
                                </td>
                                <td>{v.reason}</td>
                                <td>
                                    {v.voided_by ?? '-'}
                                    {v.voided_at && (
                                        <span className="hd-tabel__redup block">
                                            {formatWaktu(v.voided_at)}
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>
        </div>
    );
}

LaporanPenjualan.layout = hdPageLayout([
    { title: 'Laporan penjualan', href: SalesReportController.index() },
]);
