import { Head, Link } from '@inertiajs/react';
import ApiStockReceiptController from '@/actions/App/Http/Controllers/Api/Inventory/StockReceiptController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdTable, { HdTh } from '@/components/hd2d/halaman/table';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { formatNumber, formatRupiah, formatWaktu } from '@/lib/format';

type Line = {
    id: number;
    product: string | null;
    sku: string | null;
    image_url: string | null;
    input_qty: number;
    input_unit: string | null;
    conversion: number | null;
    qty: number;
    base_unit: string | null;
    cost_total: number | null;
};

type Entry = {
    id: number;
    number: string;
    occurred_at: string;
    supplier_name: string | null;
    supplier: {
        name: string;
        contact: string | null;
        address: string | null;
    } | null;
    note: string | null;
    by: string | null;
    lines: Line[];
    total_cost: number;
    has_missing_cost: boolean;
};

/**
 * Detail penerimaan barang (Tahap 5E-2): pemasok, tanggal, catatan, lalu
 * daftar barang yang diterima. Hanya membaca dokumen dan mutasinya. Sejak
 * Tahap 11B datanya dari `GET /api/v1/penerimaan/{id}`. Tahap B6: HD-2D.
 */
export default function PenerimaanShow({ entryId }: { entryId: number }) {
    const { data, error, loading, reload } = useApi<{ data: Entry }>(
        ApiStockReceiptController.show.url(entryId),
    );

    if (!data) {
        return (
            <>
                <Head title="Penerimaan barang" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    loading && <HdApiLoading label="Memuat penerimaan" />
                )}
            </>
        );
    }

    return <PenerimaanShowBody entry={data.data} />;
}

function PenerimaanShowBody({ entry }: { entry: Entry }) {
    const info: [string, string][] = [
        ['Pemasok', entry.supplier?.name ?? entry.supplier_name ?? '-'],
        ['Tanggal terima', formatWaktu(entry.occurred_at)],
        ['Jenis barang', formatNumber(entry.lines.length)],
        [
            'Nilai pembelian',
            entry.total_cost > 0 ? formatRupiah(entry.total_cost) : '-',
        ],
    ];

    return (
        <>
            <Head title={`Penerimaan ${entry.number}`} />

            <HdPanel
                title={
                    <span className="flex flex-wrap items-center gap-3">
                        Penerimaan {entry.number}
                        <HdBadge tone="hijau">Diterima</HdBadge>
                    </span>
                }
                description={`Dicatat oleh ${entry.by ?? '-'}.`}
                actions={
                    <Link
                        href={StockReceiptController.index()}
                        className="hd-tombol hd-tombol--sekunder"
                    >
                        Kembali ke Stok Masuk
                    </Link>
                }
            >
                <dl className="hd-rincian hd-rincian--besar">
                    {info.map(([label, value]) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>

                {(entry.supplier?.contact ||
                    entry.supplier?.address ||
                    entry.note) && (
                    <dl className="hd-rincian mt-4">
                        {entry.supplier?.contact && (
                            <div>
                                <dt>Kontak pemasok</dt>
                                <dd>{entry.supplier.contact}</dd>
                            </div>
                        )}
                        {entry.supplier?.address && (
                            <div>
                                <dt>Alamat pemasok</dt>
                                <dd>{entry.supplier.address}</dd>
                            </div>
                        )}
                        {entry.note && (
                            <div>
                                <dt>Catatan</dt>
                                <dd>{entry.note}</dd>
                            </div>
                        )}
                    </dl>
                )}
            </HdPanel>

            <HdTable caption={`Barang diterima di ${entry.number}`}>
                <thead>
                    <tr>
                        <HdTh>Barang</HdTh>
                        <HdTh align="kanan">Jumlah diterima</HdTh>
                        <HdTh align="kanan">Masuk stok (satuan dasar)</HdTh>
                        <HdTh align="kanan">Harga beli</HdTh>
                    </tr>
                </thead>
                <tbody>
                    {entry.lines.map((l) => (
                        <tr key={l.id}>
                            <td>
                                <div className="flex items-center gap-3">
                                    <HdProductThumb
                                        name={l.product ?? ''}
                                        url={l.image_url}
                                    />
                                    <div className="min-w-0">
                                        <div className="font-semibold">
                                            {l.product ?? '-'}
                                        </div>
                                        <div className="hd-tabel__redup font-mono">
                                            {l.sku}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                <span className="font-semibold">
                                    {formatNumber(l.input_qty)}
                                </span>{' '}
                                <span className="hd-tabel__redup">
                                    {l.input_unit}
                                    {l.conversion && l.conversion > 1
                                        ? ` (isi ${l.conversion})`
                                        : ''}
                                </span>
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                <span className="font-semibold">
                                    +{formatNumber(l.qty)}
                                </span>{' '}
                                <span className="hd-tabel__redup">
                                    {l.base_unit}
                                </span>
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka font-semibold whitespace-nowrap">
                                {l.cost_total === null
                                    ? '-'
                                    : formatRupiah(l.cost_total)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </HdTable>

            <div className="flex items-end justify-between gap-4">
                <p className="hd-pengantar">
                    {entry.has_missing_cost
                        ? 'Baris tanpa harga beli tidak dihitung di nilai pembelian.'
                        : ''}
                </p>
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

PenerimaanShow.layout = hdPageLayout([
    { title: 'Barang masuk', href: StockReceiptController.index() },
    { title: 'Detail penerimaan', href: StockReceiptController.index() },
]);
