import { Head, usePage } from '@inertiajs/react';
import ApiStockOutController from '@/actions/App/Http/Controllers/Api/Inventory/StockOutController';
import StockOutController from '@/actions/App/Http/Controllers/Inventory/StockOutController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdInventoryHeader from '@/components/hd2d/halaman/inventory-header';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatNumber, formatWaktu } from '@/lib/format';
import type { Paginated } from '@/types';

type Movement = {
    id: number;
    occurred_at: string;
    type: 'sale' | 'adjustment';
    type_label: string;
    product: string | null;
    sku: string | null;
    image_url: string | null;
    qty: number;
    base_unit: string | null;
    input_qty: number;
    input_unit: string | null;
    document: string | null;
    note: string | null;
    by: string | null;
    is_reversed: boolean;
};

const COLUMNS: SortColumns<Movement> = {
    waktu: { label: 'Waktu', value: (m) => m.occurred_at },
    barang: { label: 'Barang', value: (m) => m.product },
    jenis: { label: 'Jenis', value: (m) => m.type_label },
    jumlah: { label: 'Jumlah', value: (m) => m.qty },
    oleh: { label: 'Oleh', value: (m) => m.by },
};

/**
 * Inventaris, tab Stok Keluar (Tahap 5E-2): mutasi ledger yang mengurangi
 * stok (penjualan dan koreksi minus). Hanya membaca, khusus admin. Sejak
 * Tahap 11B datanya dari `GET /api/v1/stok-keluar`. Tahap B6: tampilan HD-2D.
 */
export default function StokKeluar() {
    const page = usePage();
    const {
        data: movements,
        error,
        loading,
        reload,
    } = useApi<Paginated<Movement>>(ApiStockOutController.index.url(), {
        page: pageQuery(page.url).page,
    });
    const sort = useTableSort(movements?.data ?? [], COLUMNS);

    return (
        <>
            <Head title="Stok keluar" />

            <HdInventoryHeader active="keluar" />

            <p className="hd-pengantar">
                Barang yang keluar dari stok: penjualan dan koreksi minus.
                Penjualan yang dibatalkan tetap tercatat, stoknya sudah
                dikembalikan lewat mutasi pembalik.
            </p>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!movements && loading && (
                <HdApiLoading label="Memuat stok keluar" />
            )}

            {movements && (
                <HdTable
                    caption="Stok keluar"
                    note={
                        movements.data.length > 1 ? PAGE_SORT_NOTE : undefined
                    }
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="waktu" sort={sort}>
                                Waktu
                            </HdTh>
                            <HdTh col="barang" sort={sort}>
                                Barang
                            </HdTh>
                            <HdTh col="jenis" sort={sort}>
                                Jenis
                            </HdTh>
                            <HdTh col="jumlah" sort={sort} align="kanan">
                                Jumlah
                            </HdTh>
                            <HdTh>Keterangan</HdTh>
                            <HdTh col="oleh" sort={sort}>
                                Oleh
                            </HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {movements.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="hd-tabel__kosong">
                                    Belum ada barang keluar.
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((m) => (
                            <tr key={m.id}>
                                <td className="whitespace-nowrap">
                                    {formatWaktu(m.occurred_at)}
                                </td>
                                <td>
                                    <div className="flex items-center gap-3">
                                        <HdProductThumb
                                            name={m.product ?? ''}
                                            url={m.image_url}
                                        />
                                        <div className="min-w-0">
                                            <div className="font-semibold">
                                                {m.product ?? '-'}
                                            </div>
                                            <div className="hd-tabel__redup font-mono">
                                                {m.sku}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className="inline-flex flex-wrap gap-1.5">
                                        <HdBadge
                                            tone={
                                                m.type === 'sale'
                                                    ? 'biru'
                                                    : 'emas'
                                            }
                                        >
                                            {m.type_label}
                                        </HdBadge>
                                        {m.is_reversed && (
                                            <HdBadge tone="merah">
                                                Batal
                                            </HdBadge>
                                        )}
                                    </span>
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                    <span className="font-semibold">
                                        {formatNumber(m.qty)}
                                    </span>{' '}
                                    <span className="hd-tabel__redup">
                                        {m.base_unit}
                                    </span>
                                    {m.input_unit &&
                                        m.input_unit !== m.base_unit && (
                                            <div className="hd-tabel__redup">
                                                ({formatNumber(m.input_qty)}{' '}
                                                {m.input_unit})
                                            </div>
                                        )}
                                </td>
                                <td>
                                    {m.document && (
                                        <span className="font-mono">
                                            {m.document}
                                        </span>
                                    )}
                                    {m.note && (
                                        <span className="hd-tabel__redup block">
                                            {m.note}
                                        </span>
                                    )}
                                    {!m.document && !m.note && '-'}
                                </td>
                                <td>{m.by ?? '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            <div className="flex items-end justify-between gap-4">
                {movements ? (
                    <HdPagination
                        links={toPageLinks(movements.links, page.url)}
                        from={movements.from}
                        to={movements.to}
                        total={movements.total}
                    />
                ) : (
                    <span />
                )}
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

StokKeluar.layout = hdPageLayout([
    { title: 'Stok keluar', href: StockOutController.index() },
]);
