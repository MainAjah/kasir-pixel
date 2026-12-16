import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ApiProductController from '@/actions/App/Http/Controllers/Api/Inventory/ProductController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockCardController from '@/actions/App/Http/Controllers/Inventory/StockCardController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge, { STOCK_BADGE } from '@/components/hd2d/halaman/badge';
import HdCheckbox from '@/components/hd2d/halaman/checkbox';
import HdDeleteButton from '@/components/hd2d/halaman/delete-button';
import HdInventoryHeader from '@/components/hd2d/halaman/inventory-header';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import HdInput from '@/components/hd2d/input';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { stockStatus } from '@/components/pos/catalog';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatNumber, formatRupiah } from '@/lib/format';
import type { Paginated } from '@/types';

type Row = {
    id: number;
    sku: string;
    name: string;
    image_url: string | null;
    category: string | null;
    stock: number;
    min_stock: number;
    is_active: boolean;
    base_unit: string | null;
    base_price: number | null;
    is_low: boolean;
};

const STATUS_ORDER = { habis: 0, menipis: 1, aman: 2 } as const;

/** Akibat menghapus produk, untuk modal konfirmasi (hapus lunak, 16 Des 2026). */
function deleteDetail(p: Row): string {
    const leftover =
        p.stock > 0
            ? ` Stok tersisa ${formatNumber(p.stock)} ${p.base_unit ?? ''} ikut hilang dari daftar.`
            : '';

    return `Produk hilang dari daftar, kasir, dan laporan inventaris.${leftover} Riwayat penjualan, struk, dan penerimaan lama tetap tersimpan.`;
}

/** Kolom yang bisa diurutkan (di browser, baris halaman ini saja). */
const COLUMNS: SortColumns<Row> = {
    barang: { label: 'Barang', value: (p) => p.name },
    kategori: { label: 'Kategori', value: (p) => p.category },
    stok: { label: 'Stok', value: (p) => p.stock },
    status: {
        label: 'Status',
        value: (p) => STATUS_ORDER[stockStatus(p.stock, p.min_stock)],
    },
    minimum: { label: 'Minimum', value: (p) => p.min_stock },
    harga: { label: 'Harga jual', value: (p) => p.base_price },
};

/**
 * Inventaris, tab Daftar Barang. Tahap B6: tampilan HD-2D (kerangka buram,
 * kartu angka, tab bagian, tabel padat yang bisa diurutkan; penjaga
 * Inventaris di pojok dihapus 15 Des 2026). Data dan perilaku tetap sejak
 * Tahap 11B: daftar dari
 * `GET /api/v1/inventaris/produk` dengan pencarian dan halaman dari query
 * alamat halaman. Kasir hanya membaca; ikon aksi khusus admin. Sejak 16 Des 2026
 * ada ikon Hapus (hapus lunak lewat `DELETE /api/v1/inventaris/produk/{id}`).
 */
export default function ProdukIndex() {
    // Kasir hanya membaca; mengelola produk khusus admin.
    const page = usePage();
    const isAdmin = page.props.auth.roles.includes('admin');
    const query = pageQuery(page.url);
    const filters = {
        q: query.q ?? '',
        menipis: query.menipis === '1' || query.menipis === 'true',
    };
    const {
        data: products,
        error,
        loading,
        reload,
    } = useApi<Paginated<Row>>(ApiProductController.index.url(), {
        q: filters.q,
        menipis: filters.menipis ? 1 : null,
        page: query.page,
    });
    const [q, setQ] = useState(filters.q);
    const [low, setLow] = useState(filters.menipis);
    // Naik setiap kali produk dihapus, supaya kartu angka di kepala ikut dimuat ulang.
    const [changes, setChanges] = useState(0);
    const sort = useTableSort(products?.data ?? [], COLUMNS);

    function search(nextQ = q, nextLow = low) {
        router.get(
            ProductController.index.url({
                query: {
                    q: nextQ || undefined,
                    menipis: nextLow ? 1 : undefined,
                },
            }),
            {},
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Produk" />

            <HdInventoryHeader active="barang" refresh={changes} />

            <div className="hd-alat">
                <form
                    className="hd-alat__kiri"
                    onSubmit={(e) => {
                        e.preventDefault();
                        search();
                    }}
                >
                    <HdInput
                        label="Cari nama, SKU, atau barcode"
                        hideLabel
                        className="w-72 max-w-full"
                        placeholder="Cari nama, SKU, atau barcode"
                        leading={<PixelGlyph rows={GLYPHS.cari} />}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <HdCheckbox
                        label="Hanya stok menipis"
                        className="h-[42px]"
                        checked={low}
                        onChange={(e) => {
                            setLow(e.target.checked);
                            search(q, e.target.checked);
                        }}
                    />
                    <HdButton variant="sekunder" submit>
                        Cari
                    </HdButton>
                </form>

                {isAdmin && (
                    <Link
                        href={ProductController.create()}
                        className="hd-tombol hd-tombol--primer"
                    >
                        <PixelGlyph rows={GLYPHS.tambah} />
                        Tambah Produk
                    </Link>
                )}
            </div>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!products && loading && (
                <HdApiLoading label="Memuat daftar barang" />
            )}

            {products && (
                <HdTable
                    caption="Daftar barang"
                    note={products.data.length > 1 ? PAGE_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="barang" sort={sort}>
                                Barang
                            </HdTh>
                            <HdTh col="kategori" sort={sort}>
                                Kategori
                            </HdTh>
                            <HdTh col="stok" sort={sort} align="kanan">
                                Stok
                            </HdTh>
                            <HdTh col="status" sort={sort}>
                                Status
                            </HdTh>
                            <HdTh col="minimum" sort={sort} align="kanan">
                                Minimum
                            </HdTh>
                            <HdTh col="harga" sort={sort} align="kanan">
                                Harga jual
                            </HdTh>
                            {isAdmin && <HdTh align="kanan">Aksi</HdTh>}
                        </tr>
                    </thead>
                    <tbody>
                        {products.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={isAdmin ? 7 : 6}
                                    className="hd-tabel__kosong"
                                >
                                    {filters.q || filters.menipis
                                        ? 'Tidak ada barang yang cocok dengan pencarian.'
                                        : 'Belum ada produk. Tambahkan barang pertama.'}
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((p) => {
                            const status =
                                STOCK_BADGE[stockStatus(p.stock, p.min_stock)];

                            return (
                                <tr key={p.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <HdProductThumb
                                                name={p.name}
                                                url={p.image_url}
                                            />
                                            <div className="min-w-0">
                                                <div className="font-semibold">
                                                    {p.name}
                                                    {!p.is_active && (
                                                        <span className="ml-2 align-middle">
                                                            <HdBadge tone="redup">
                                                                Nonaktif
                                                            </HdBadge>
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="hd-tabel__redup font-mono">
                                                    {p.sku}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{p.category ?? '-'}</td>
                                    <td className="hd-tabel__kanan hd-tabel__angka">
                                        <span className="font-semibold">
                                            {formatNumber(p.stock)}
                                        </span>{' '}
                                        <span className="hd-tabel__redup">
                                            {p.base_unit}
                                        </span>
                                    </td>
                                    <td>
                                        <HdBadge tone={status.tone}>
                                            {status.label}
                                        </HdBadge>
                                    </td>
                                    <td className="hd-tabel__kanan hd-tabel__angka">
                                        {formatNumber(p.min_stock)}
                                    </td>
                                    <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                        {formatRupiah(p.base_price)}
                                    </td>
                                    {isAdmin && (
                                        <td className="hd-tabel__kanan">
                                            <span className="inline-flex gap-1.5">
                                                <Link
                                                    href={StockCardController.show(
                                                        p.id,
                                                    )}
                                                    className="hd-tombol-ikon"
                                                    aria-label={`Kartu stok ${p.name}`}
                                                    title="Kartu stok"
                                                >
                                                    <PixelGlyph
                                                        rows={GLYPHS.kartu}
                                                    />
                                                </Link>
                                                <Link
                                                    href={ProductController.edit(
                                                        p.id,
                                                    )}
                                                    className="hd-tombol-ikon"
                                                    aria-label={`Ubah ${p.name}`}
                                                    title="Ubah"
                                                >
                                                    <PixelGlyph
                                                        rows={GLYPHS.ubah}
                                                    />
                                                </Link>
                                                <HdDeleteButton
                                                    name={p.name}
                                                    kind="produk"
                                                    url={ApiProductController.destroy.url(
                                                        p.id,
                                                    )}
                                                    detail={deleteDetail(p)}
                                                    onDeleted={() => {
                                                        reload();
                                                        setChanges(
                                                            (n) => n + 1,
                                                        );
                                                    }}
                                                />
                                            </span>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </HdTable>
            )}

            <div className="flex items-end justify-between gap-4">
                {products ? (
                    <HdPagination
                        links={toPageLinks(products.links, page.url)}
                        from={products.from}
                        to={products.to}
                        total={products.total}
                    />
                ) : (
                    <span />
                )}
            </div>
        </>
    );
}

ProdukIndex.layout = hdPageLayout([
    { title: 'Produk', href: ProductController.index() },
]);
