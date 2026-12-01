import { Head, Link, usePage } from '@inertiajs/react';
import ApiStockReceiptController from '@/actions/App/Http/Controllers/Api/Inventory/StockReceiptController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import PixelTable, { Badge } from '@/components/admin/pixel-table';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import InventoryHeader from '@/components/inventory/inventory-header';
import Pagination from '@/components/pagination';
import GuardCorner from '@/components/pixel/guard-corner';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { PRIMARY_BUTTON, ROW, TBODY, THEAD } from '@/components/pixel/styles';
import { useApi } from '@/hooks/use-api';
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

/**
 * Inventaris, tab Stok Masuk (Tahap 5E-2): daftar penerimaan barang dari
 * pemasok. Hanya admin (rute dijaga role:admin). Sejak Tahap 11B datanya dari
 * `GET /api/v1/penerimaan`.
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

    return (
        <>
            <Head title="Penerimaan barang" />

            <div className="space-y-4 p-4">
                <InventoryHeader active="masuk" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-prose text-sm text-px-bayangan">
                        Barang masuk dari pemasok. Stok tiap barang ada di kartu
                        stoknya.
                    </p>
                    <Link
                        href={StockReceiptController.create()}
                        className={PRIMARY_BUTTON}
                    >
                        <PixelGlyph rows={GLYPHS.tambah} />
                        Catat penerimaan
                    </Link>
                </div>

                {error && <ApiErrorPanel error={error} onRetry={reload} />}
                {!entries && loading && (
                    <ApiLoading label="Memuat barang masuk" />
                )}

                {entries && (
                    <PixelTable>
                        <thead className={THEAD}>
                            <tr>
                                <th className="p-3">Nomor</th>
                                <th className="p-3">Tanggal</th>
                                <th className="p-3">Pemasok</th>
                                <th className="p-3 text-right">Jenis barang</th>
                                <th className="p-3">Catatan</th>
                                <th className="p-3">Oleh</th>
                            </tr>
                        </thead>
                        <tbody className={TBODY}>
                            {entries.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-px-bayangan"
                                    >
                                        Belum ada penerimaan. Catat barang masuk
                                        pertama.
                                    </td>
                                </tr>
                            )}
                            {entries.data.map((e) => (
                                <tr key={e.id} className={ROW}>
                                    <td className="p-3 font-mono font-semibold">
                                        <Link
                                            href={StockReceiptController.show(
                                                e.id,
                                            )}
                                            className="underline decoration-2 underline-offset-2 hover:text-px-bayangan"
                                        >
                                            {e.number}
                                        </Link>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                        {formatWaktu(e.occurred_at)}
                                    </td>
                                    <td className="p-3">
                                        {e.supplier_name ?? '-'}
                                        {e.from_master && (
                                            <span className="ml-2 align-middle">
                                                <Badge tone="biru">
                                                    Terdaftar
                                                </Badge>
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-3 text-right font-pixel">
                                        {e.lines}
                                    </td>
                                    <td className="p-3">{e.note ?? '-'}</td>
                                    <td className="p-3">{e.by ?? '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </PixelTable>
                )}

                <div className="flex items-end justify-between gap-4">
                    {entries ? (
                        <Pagination
                            links={toPageLinks(entries.links, page.url)}
                            from={entries.from}
                            to={entries.to}
                            total={entries.total}
                        />
                    ) : (
                        <span />
                    )}
                    <GuardCorner post="inventaris" />
                </div>
            </div>
        </>
    );
}

PenerimaanIndex.layout = {
    breadcrumbs: [
        { title: 'Barang masuk', href: StockReceiptController.index() },
    ],
};
