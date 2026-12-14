import { Head, usePage } from '@inertiajs/react';
import ApiInventoryReportController from '@/actions/App/Http/Controllers/Api/Reports/InventoryReportController';
import InventoryReportController from '@/actions/App/Http/Controllers/Reports/InventoryReportController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import type { HdBadgeTone } from '@/components/hd2d/halaman/badge';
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
import { formatNumber, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

type Row = {
    id: number;
    sku: string;
    name: string;
    category: string | null;
    unit: string | null;
    stock: number;
    min_stock: number;
    status: 'aman' | 'menipis' | 'kosong';
    price: number;
    value: number;
    opening: number;
    in: number;
    out: number;
    adjust: number;
    closing: number;
};

type Report = {
    summary: {
        products: number;
        aman: number;
        menipis: number;
        kosong: number;
        low: number;
        value: number;
    };
    products: Row[];
    movements: { in: number; out: number; adjust: number };
};

/** Status stok: warna dan teks (warna tidak pernah satu-satunya penanda). */
const STATUS: Record<Row['status'], { tone: HdBadgeTone; label: string }> = {
    aman: { tone: 'hijau', label: 'Aman' },
    menipis: { tone: 'emas', label: 'Menipis' },
    kosong: { tone: 'merah', label: 'Kosong' },
};

/** Urutan status untuk pengurutan: yang paling perlu perhatian dulu. */
const STATUS_ORDER: Record<Row['status'], number> = {
    kosong: 0,
    menipis: 1,
    aman: 2,
};

function StatusBadge({ status }: { status: Row['status'] }) {
    return <HdBadge tone={STATUS[status].tone}>{STATUS[status].label}</HdBadge>;
}

function signed(n: number): string {
    return n > 0 ? `+${formatNumber(n)}` : formatNumber(n);
}

function tanggal(date: string): string {
    const [y, m, d] = date.split('-');

    return `${d}/${m}/${y}`;
}

type Payload = { data: { filters: ReportFilters; report: Report } };

const RESTOCK: SortColumns<Row> = {
    produk: { label: 'Produk', value: (p) => p.name },
    stok: { label: 'Stok', value: (p) => p.stock },
    minimum: { label: 'Minimum', value: (p) => p.min_stock },
    status: { label: 'Status', value: (p) => STATUS_ORDER[p.status] },
};

const PRODUCTS: SortColumns<Row> = {
    sku: { label: 'SKU', value: (p) => p.sku },
    produk: { label: 'Produk', value: (p) => p.name },
    kategori: { label: 'Kategori', value: (p) => p.category },
    stok: { label: 'Stok', value: (p) => p.stock },
    status: { label: 'Status', value: (p) => STATUS_ORDER[p.status] },
    harga: { label: 'Harga jual', value: (p) => p.price },
    nilai: { label: 'Nilai stok', value: (p) => p.value },
};

const MOVEMENTS: SortColumns<Row> = {
    produk: { label: 'Produk', value: (p) => p.name },
    awal: { label: 'Saldo awal', value: (p) => p.opening },
    masuk: { label: 'Masuk', value: (p) => p.in },
    keluar: { label: 'Keluar', value: (p) => p.out },
    penyesuaian: { label: 'Penyesuaian', value: (p) => p.adjust },
    akhir: { label: 'Saldo akhir', value: (p) => p.closing },
};

/**
 * Laporan inventaris (Tahap 6C, admin). Semua angka stok dari ledger
 * stock_movements; stok menipis (termasuk kosong) sama dengan kartu Beranda.
 * Sejak Tahap 11A halaman ini hanya kerangka: datanya dibaca dari
 * `GET /api/v1/laporan/inventaris` dengan filter dari query alamat halaman.
 * Tahap B6: tampilan HD-2D; tabel bisa diurutkan (seluruh isi tabel).
 */
export default function LaporanInventaris() {
    const { url } = usePage();
    const query = pageQuery(url);
    const { data, error, loading, reload } = useApi<Payload>(
        ApiInventoryReportController.index.url(),
        query,
    );
    const body = data?.data ?? null;
    const filters = body?.filters ?? filtersFromQuery(query);
    const invalid = error?.status === 422;

    return (
        <>
            <Head title="Laporan inventaris" />

            <p className="hd-pengantar">
                Stok saat ini dari ledger stok, produk aktif saja. Nilai stok
                memakai harga jual. Periode hanya berlaku untuk tabel mutasi.
            </p>

            {(body || invalid) && (
                <HdPeriodFilter
                    key={`${filters.preset}|${filters.from}|${filters.to}`}
                    url={InventoryReportController.index.url()}
                    csvUrl={ApiInventoryReportController.csv.url()}
                    filters={filters}
                    errors={invalid ? error.errors : {}}
                />
            )}

            {error && !invalid && <HdApiError error={error} onRetry={reload} />}
            {!body && loading && (
                <HdApiLoading label="Memuat laporan inventaris" />
            )}
            {body && (
                <InventoryReportBody
                    filters={body.filters}
                    report={body.report}
                    busy={loading}
                />
            )}

            <div className="flex justify-end">
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

function InventoryReportBody({
    filters,
    report,
    busy,
}: {
    filters: ReportFilters;
    report: Report;
    busy: boolean;
}) {
    const restockRows = report.products.filter((p) => p.status !== 'aman');
    const restock = useTableSort(restockRows, RESTOCK);
    const products = useTableSort(report.products, PRODUCTS);
    const movements = useTableSort(report.products, MOVEMENTS);

    return (
        <div
            className={cn('hd-laporan', busy && 'hd-laporan--muat')}
            aria-busy={busy}
        >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                <HdStat
                    label="Produk aktif"
                    value={formatNumber(report.summary.products)}
                    icon={<img src="/assets/hd2d/properti/peti.png" alt="" />}
                />
                <HdStat
                    label="Aman"
                    value={formatNumber(report.summary.aman)}
                    tone="hijau"
                    icon={
                        <img src="/assets/hd2d/properti/keranjang.png" alt="" />
                    }
                />
                <HdStat
                    label="Stok menipis (termasuk kosong)"
                    value={formatNumber(report.summary.low)}
                    hint={`${report.summary.menipis} menipis, ${report.summary.kosong} kosong`}
                    icon={<PixelGlyph rows={GLYPHS.awas} scale={3} />}
                />
                <HdStat
                    label="Kosong"
                    value={formatNumber(report.summary.kosong)}
                    tone="merah"
                    icon={
                        <PixelGlyph
                            rows={GLYPHS.habis}
                            scale={3}
                            className="text-(--hd-merah)"
                        />
                    }
                />
                <HdStat
                    label="Nilai stok (harga jual)"
                    value={formatRupiah(report.summary.value)}
                    icon={<PixelGlyph rows={GLYPHS.kartu} scale={3} />}
                />
            </div>

            <HdSection title="Perlu diisi">
                <HdTable
                    caption="Produk yang perlu diisi"
                    note={restockRows.length > 1 ? FULL_SORT_NOTE : undefined}
                    sortMessage={restock.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="produk" sort={restock}>
                                Produk
                            </HdTh>
                            <HdTh col="stok" sort={restock} align="kanan">
                                Stok
                            </HdTh>
                            <HdTh col="minimum" sort={restock} align="kanan">
                                Minimum
                            </HdTh>
                            <HdTh col="status" sort={restock}>
                                Status
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {restockRows.length === 0 && (
                            <tr>
                                <td colSpan={4} className="hd-tabel__kosong">
                                    Semua stok aman.
                                </td>
                            </tr>
                        )}
                        {restock.rows.map((p) => (
                            <tr key={p.id}>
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
                                    {formatNumber(p.stock)}{' '}
                                    <span className="hd-tabel__redup">
                                        {p.unit}
                                    </span>
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {formatNumber(p.min_stock)}
                                </td>
                                <td>
                                    <StatusBadge status={p.status} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>

            <HdSection title="Semua produk">
                <HdTable
                    caption="Semua produk"
                    note={
                        report.products.length > 1 ? FULL_SORT_NOTE : undefined
                    }
                    sortMessage={products.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="sku" sort={products}>
                                SKU
                            </HdTh>
                            <HdTh col="produk" sort={products}>
                                Produk
                            </HdTh>
                            <HdTh col="kategori" sort={products}>
                                Kategori
                            </HdTh>
                            <HdTh col="stok" sort={products} align="kanan">
                                Stok
                            </HdTh>
                            <HdTh col="status" sort={products}>
                                Status
                            </HdTh>
                            <HdTh col="harga" sort={products} align="kanan">
                                Harga jual
                            </HdTh>
                            <HdTh col="nilai" sort={products} align="kanan">
                                Nilai stok
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {report.products.length === 0 && (
                            <tr>
                                <td colSpan={7} className="hd-tabel__kosong">
                                    Belum ada produk aktif.
                                </td>
                            </tr>
                        )}
                        {products.rows.map((p) => (
                            <tr key={p.id}>
                                <td className="font-mono text-xs">{p.sku}</td>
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
                                <td>{p.category ?? '-'}</td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {formatNumber(p.stock)}{' '}
                                    <span className="hd-tabel__redup">
                                        {p.unit}
                                    </span>
                                </td>
                                <td>
                                    <StatusBadge status={p.status} />
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {formatRupiah(p.price)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {formatRupiah(p.value)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>

            <HdSection
                title={`Mutasi stok ${tanggal(filters.from)} sampai ${tanggal(filters.to)}`}
                description="Satuan dasar. Masuk = saldo awal dan penerimaan; keluar = penjualan dikurangi pembatalan; saldo awal + masuk + keluar + penyesuaian = saldo akhir."
            >
                <HdTable
                    caption="Mutasi stok per produk"
                    note={
                        report.products.length > 1
                            ? `${FULL_SORT_NOTE} Baris Jumlah selalu di bawah.`
                            : undefined
                    }
                    sortMessage={movements.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="produk" sort={movements}>
                                Produk
                            </HdTh>
                            <HdTh col="awal" sort={movements} align="kanan">
                                Saldo awal
                            </HdTh>
                            <HdTh col="masuk" sort={movements} align="kanan">
                                Masuk
                            </HdTh>
                            <HdTh col="keluar" sort={movements} align="kanan">
                                Keluar
                            </HdTh>
                            <HdTh
                                col="penyesuaian"
                                sort={movements}
                                align="kanan"
                            >
                                Penyesuaian
                            </HdTh>
                            <HdTh col="akhir" sort={movements} align="kanan">
                                Saldo akhir
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {movements.rows.map((p) => (
                            <tr key={p.id}>
                                <td>{p.name}</td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {formatNumber(p.opening)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {signed(p.in)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {signed(p.out)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka">
                                    {signed(p.adjust)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {formatNumber(p.closing)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Jumlah</td>
                            <td />
                            <td className="hd-tabel__kanan hd-tabel__angka">
                                {signed(report.movements.in)}
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka">
                                {signed(report.movements.out)}
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka">
                                {signed(report.movements.adjust)}
                            </td>
                            <td />
                        </tr>
                    </tfoot>
                </HdTable>
            </HdSection>
        </div>
    );
}

LaporanInventaris.layout = hdPageLayout([
    { title: 'Laporan inventaris', href: InventoryReportController.index() },
]);
