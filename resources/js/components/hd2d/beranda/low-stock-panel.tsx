import { Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import ApiProductController from '@/actions/App/Http/Controllers/Api/Inventory/ProductController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge, { STOCK_BADGE } from '@/components/hd2d/halaman/badge';
import HdProductThumb from '@/components/hd2d/halaman/product-thumb';
import HdPanel from '@/components/hd2d/panel';
import { stockStatus } from '@/components/pos/catalog';
import { useApi } from '@/hooks/use-api';
import { formatNumber } from '@/lib/format';
import type { Paginated } from '@/types';
import { RECENT_MAX } from './feed-logic';

type Row = {
    id: number;
    name: string;
    image_url: string | null;
    stock: number;
    min_stock: number;
    base_unit: string | null;
};

/**
 * Panel "Stok menipis" (kasir dan admin, hak sama dengan Daftar Barang):
 * lima barang pertama dari `GET /api/v1/inventaris/produk?menipis=1`,
 * dimuat ulang saat angka stok menipis di "Hari Ini" berubah.
 */
export default function LowStockPanel({ lowCount }: { lowCount: number }) {
    const { data, error, loading, reload } = useApi<Paginated<Row>>(
        ApiProductController.index.url(),
        { menipis: 1 },
    );

    // Muat ulang hanya bila angkanya berubah (bukan saat pertama dipasang).
    const lastCount = useRef(lowCount);

    useEffect(() => {
        if (lowCount !== lastCount.current) {
            lastCount.current = lowCount;
            reload();
        }
    }, [lowCount, reload]);

    const rows = data?.data.slice(0, RECENT_MAX) ?? [];

    return (
        <HdPanel
            title="Stok menipis"
            description="Sama atau di bawah minimum"
            className="hd-beranda__stok"
        >
            {error && !data && <HdApiError error={error} onRetry={reload} />}
            {!data && !error && <HdApiLoading label="Memuat stok" />}

            {data &&
                (rows.length === 0 ? (
                    <p className="hd-ringkas__kosong">
                        Semua stok di atas minimum.
                    </p>
                ) : (
                    <ul
                        className="hd-ringkas"
                        aria-label="Barang stok menipis"
                        aria-busy={loading || undefined}
                    >
                        {rows.map((p) => {
                            const badge =
                                STOCK_BADGE[stockStatus(p.stock, p.min_stock)];

                            return (
                                <li key={p.id} className="hd-ringkas__baris">
                                    <div className="hd-ringkas__barang">
                                        <HdProductThumb
                                            name={p.name}
                                            url={p.image_url}
                                        />
                                        <div className="min-w-0">
                                            <p className="hd-ringkas__judul">
                                                {p.name}
                                            </p>
                                            <p className="hd-ringkas__ket">
                                                Minimum{' '}
                                                {formatNumber(p.min_stock)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="hd-ringkas__kanan">
                                        <span className="hd-angka hd-ringkas__nilai">
                                            {formatNumber(p.stock)}{' '}
                                            <span className="hd-ringkas__satuan">
                                                {p.base_unit}
                                            </span>
                                        </span>
                                        <HdBadge tone={badge.tone}>
                                            {badge.label}
                                        </HdBadge>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                ))}

            <div className="hd-ringkas__kaki">
                <Link
                    href={ProductController.index({ query: { menipis: 1 } })}
                    className="hd-tautan"
                >
                    Lihat semua stok menipis
                    {data ? ` (${formatNumber(data.total)})` : ''}
                </Link>
            </div>
        </HdPanel>
    );
}
