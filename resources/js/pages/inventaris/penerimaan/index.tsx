import { Head, Link, usePage } from '@inertiajs/react';
import ApiStockReceiptController from '@/actions/App/Http/Controllers/Api/Inventory/StockReceiptController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdInventoryHeader from '@/components/hd2d/halaman/inventory-header';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatWaktu } from '@/lib/format';
import type { Paginated } from '@/types';

type Entry = {
    id: number;
    number: string;
    supplier_name: string | null;
    /** Tahap 6B: pemasok dari data master supplier. */
    from_master: boolean;
    note: string | null;
    occurred_at: string;
    lines: number;
    by: string | null;
};

const COLUMNS: SortColumns<Entry> = {
    nomor: { label: 'Nomor', value: (e) => e.number },
    tanggal: { label: 'Tanggal', value: (e) => e.occurred_at },
    pemasok: { label: 'Pemasok', value: (e) => e.supplier_name },
    jenis: { label: 'Jenis barang', value: (e) => e.lines },
    oleh: { label: 'Oleh', value: (e) => e.by },
};

/**
 * Inventaris, tab Stok Masuk (Tahap 5E-2): daftar penerimaan barang dari
 * pemasok. Hanya admin (rute dijaga role:admin). Sejak Tahap 11B datanya dari
 * `GET /api/v1/penerimaan`. Tahap B6: tampilan HD-2D.
 */
export default function PenerimaanIndex() {
    const page = usePage();
    const {
        data: entries,
        error,
        loading,
        reload,
    } = useApi<Paginated<Entry>>(ApiStockReceiptController.index.url(), {
        page: pageQuery(page.url).page,
    });
    const sort = useTableSort(entries?.data ?? [], COLUMNS);

    return (
        <>
            <Head title="Penerimaan barang" />

            <HdInventoryHeader active="masuk" />

            <div className="hd-alat">
                <p className="hd-pengantar">
                    Barang masuk dari pemasok. Stok tiap barang ada di kartu
                    stoknya.
                </p>
                <Link
                    href={StockReceiptController.create()}
                    className="hd-tombol hd-tombol--primer"
                >
                    <PixelGlyph rows={GLYPHS.tambah} />
                    Catat penerimaan
                </Link>
            </div>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!entries && loading && (
                <HdApiLoading label="Memuat barang masuk" />
            )}

            {entries && (
                <HdTable
                    caption="Barang masuk"
                    note={entries.data.length > 1 ? PAGE_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="nomor" sort={sort}>
                                Nomor
                            </HdTh>
                            <HdTh col="tanggal" sort={sort}>
                                Tanggal
                            </HdTh>
                            <HdTh col="pemasok" sort={sort}>
                                Pemasok
                            </HdTh>
                            <HdTh col="jenis" sort={sort} align="kanan">
                                Jenis barang
                            </HdTh>
                            <HdTh>Catatan</HdTh>
                            <HdTh col="oleh" sort={sort}>
                                Oleh
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="hd-tabel__kosong">
                                    Belum ada penerimaan. Catat barang masuk
                                    pertama.
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((e) => (
                            <tr key={e.id}>
                                <td className="font-mono font-semibold">
                                    <Link
                                        href={StockReceiptController.show(e.id)}
                                        className="hd-tautan"
                                    >
                                        {e.number}
                                    </Link>
                                </td>
                                <td className="whitespace-nowrap">
                                    {formatWaktu(e.occurred_at)}
                                </td>
                                <td>
                                    {e.supplier_name ?? '-'}
                                    {e.from_master && (
                                        <span className="ml-2 align-middle">
                                            <HdBadge tone="biru">
                                                Terdaftar
                                            </HdBadge>
                                        </span>
                                    )}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {e.lines}
                                </td>
                                <td>{e.note ?? '-'}</td>
                                <td>{e.by ?? '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            <div className="flex items-end justify-between gap-4">
                {entries ? (
                    <HdPagination
                        links={toPageLinks(entries.links, page.url)}
                        from={entries.from}
                        to={entries.to}
                        total={entries.total}
                    />
                ) : (
                    <span />
                )}
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

PenerimaanIndex.layout = hdPageLayout([
    { title: 'Barang masuk', href: StockReceiptController.index() },
]);
