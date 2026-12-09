import { Head, Link, usePage } from '@inertiajs/react';
import StockMovementController from '@/actions/App/Http/Controllers/Api/StockMovementController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockAdjustmentController from '@/actions/App/Http/Controllers/Inventory/StockAdjustmentController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge, { STOCK_BADGE } from '@/components/hd2d/halaman/badge';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdTable, { HdTh } from '@/components/hd2d/halaman/table';
import HdPanel from '@/components/hd2d/panel';
import { stockStatus } from '@/components/pos/catalog';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatNumber, formatWaktu } from '@/lib/format';
import type { Paginated } from '@/types';

type Movement = {
    id: number;
    occurred_at: string;
    type: string;
    type_label: string;
    qty: number;
    input_qty: number;
    input_unit: string | null;
    balance_after: number;
    note: string | null;
    document: string | null;
    by: string | null;
    is_reversal: boolean;
    is_reversed: boolean;
};

type Product = {
    id: number;
    sku: string;
    name: string;
    image_url: string | null;
    min_stock: number;
    stock: number;
    base_unit: string | null;
};

/**
 * Kartu stok satu barang: semua mutasi ledger, terbaru di atas. Sejak Tahap
 * 11B datanya dari `GET /api/v1/produk/{id}/mutasi` dengan halaman dari query
 * alamat halaman. Tahap B6: tampilan HD-2D. Tabel ini sengaja tidak bisa
 * diurutkan: urutan waktu dibutuhkan untuk membaca kolom Saldo.
 */
export default function KartuStok({ productId }: { productId: number }) {
    const page = usePage();
    const { data, error, loading, reload } = useApi<{
        product: Product;
        movements: Paginated<Movement>;
    }>(StockMovementController.index.url(productId), {
        page: pageQuery(page.url).page,
    });

    if (!data) {
        return (
            <>
                <Head title="Kartu stok" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    loading && <HdApiLoading label="Memuat kartu stok" />
                )}
            </>
        );
    }

    return (
        <KartuStokBody
            product={data.product}
            busy={loading}
            movements={{
                ...data.movements,
                links: toPageLinks(data.movements.links, page.url),
            }}
        />
    );
}

function KartuStokBody({
    product,
    movements,
    busy,
}: {
    product: Product;
    movements: Paginated<Movement>;
    busy: boolean;
}) {
    const status = STOCK_BADGE[stockStatus(product.stock, product.min_stock)];

    return (
        <>
            <Head title={`Kartu stok ${product.name}`} />

            <HdPanel
                title={
                    <span className="flex flex-wrap items-center gap-3">
                        <HdProductThumb
                            name={product.name}
                            url={product.image_url}
                        />
                        {product.name}
                        <HdBadge tone={status.tone}>{status.label}</HdBadge>
                    </span>
                }
                description={`SKU ${product.sku}. Stok dihitung dari ledger; koreksi menambah mutasi baru.`}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={ProductController.index()}
                            className="hd-tombol hd-tombol--sekunder"
                        >
                            Daftar barang
                        </Link>
                        <Link
                            href={StockAdjustmentController.create({
                                query: { produk: product.id },
                            })}
                            className="hd-tombol hd-tombol--primer"
                        >
                            Koreksi stok
                        </Link>
                    </div>
                }
            >
                <dl className="hd-rincian hd-rincian--besar">
                    <div>
                        <dt>Stok sekarang</dt>
                        <dd>
                            {formatNumber(product.stock)}{' '}
                            <span className="hd-tabel__redup font-normal">
                                {product.base_unit}
                            </span>
                        </dd>
                    </div>
                    <div>
                        <dt>Stok minimum</dt>
                        <dd>{formatNumber(product.min_stock)}</dd>
                    </div>
                    <div>
                        <dt>Jumlah mutasi</dt>
                        <dd>{formatNumber(movements.total)}</dd>
                    </div>
                </dl>
            </HdPanel>

            <HdTable caption={`Mutasi stok ${product.name}`} busy={busy}>
                <thead>
                    <tr>
                        <HdTh>Waktu</HdTh>
                        <HdTh>Jenis</HdTh>
                        <HdTh align="kanan">Jumlah</HdTh>
                        <HdTh align="kanan">Saldo</HdTh>
                        <HdTh>Keterangan</HdTh>
                        <HdTh>Oleh</HdTh>
                    </tr>
                </thead>
                <tbody>
                    {movements.data.length === 0 && (
                        <tr>
                            <td colSpan={6} className="hd-tabel__kosong">
                                Belum ada mutasi.
                            </td>
                        </tr>
                    )}
                    {movements.data.map((m) => (
                        <tr key={m.id}>
                            <td className="whitespace-nowrap">
                                {formatWaktu(m.occurred_at)}
                            </td>
                            <td>
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                    {m.type_label}
                                    {m.is_reversal && (
                                        <HdBadge tone="ungu">Pembalik</HdBadge>
                                    )}
                                    {m.is_reversed && (
                                        <HdBadge tone="merah">
                                            Sudah dibalik
                                        </HdBadge>
                                    )}
                                </span>
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka">
                                <span className="font-semibold">
                                    {m.qty > 0 ? '+' : ''}
                                    {formatNumber(m.qty)}
                                </span>
                                {m.input_unit && m.input_qty !== m.qty && (
                                    <span className="hd-tabel__redup block">
                                        ({m.input_qty > 0 ? '+' : ''}
                                        {formatNumber(m.input_qty)}{' '}
                                        {m.input_unit})
                                    </span>
                                )}
                            </td>
                            <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                {formatNumber(m.balance_after)}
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

            <div className="flex items-end justify-between gap-4">
                <HdPagination
                    links={movements.links}
                    from={movements.from}
                    to={movements.to}
                    total={movements.total}
                />
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

KartuStok.layout = hdPageLayout([
    { title: 'Produk', href: ProductController.index() },
    { title: 'Kartu stok', href: ProductController.index() },
]);
