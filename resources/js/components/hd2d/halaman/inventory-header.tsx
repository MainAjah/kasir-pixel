import { Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import InventorySummaryController from '@/actions/App/Http/Controllers/Api/Inventory/InventorySummaryController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockOutController from '@/actions/App/Http/Controllers/Inventory/StockOutController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApi } from '@/hooks/use-api';
import { formatNumber } from '@/lib/format';
import HdStat from './stat';

export type InventoryStats = {
    products: number;
    units: number;
    low: number;
    empty: number;
};

export type InventoryTab = 'barang' | 'masuk' | 'keluar';

/**
 * Kepala halaman Inventaris HD-2D (Tahap B6): empat kartu angka dari
 * `GET /api/v1/inventaris/ringkasan` dan tab bagian Daftar Barang, Stok Masuk,
 * Stok Keluar. Sama dengan kepala lama: Stok Masuk dan Stok Keluar hanya untuk
 * admin (halamannya dijaga role:admin di server).
 */
export default function HdInventoryHeader({
    active,
    refresh = 0,
}: {
    active: InventoryTab;
    /** Naikkan setelah data berubah di halaman (mis. produk dihapus) agar kartu angka dimuat ulang. */
    refresh?: number;
}) {
    const isAdmin = usePage().props.auth.roles.includes('admin');
    const { data, reload } = useApi<{ data: InventoryStats }>(
        InventorySummaryController.url(),
    );

    useEffect(() => {
        if (refresh > 0) {
            reload();
        }
    }, [refresh, reload]);
    const stats = data?.data ?? null;
    const angka = (key: keyof InventoryStats) =>
        stats ? formatNumber(stats[key]) : '…';

    const tabs: { key: InventoryTab; label: string; href: string }[] = [
        {
            key: 'barang',
            label: 'Daftar Barang',
            href: ProductController.index.url(),
        },
        ...(isAdmin
            ? [
                  {
                      key: 'masuk' as const,
                      label: 'Stok Masuk',
                      href: StockReceiptController.index.url(),
                  },
                  {
                      key: 'keluar' as const,
                      label: 'Stok Keluar',
                      href: StockOutController.index.url(),
                  },
              ]
            : []),
    ];

    return (
        <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <HdStat
                    label="Total produk"
                    value={angka('products')}
                    hint="produk aktif"
                    icon={<img src="/assets/hd2d/properti/peti.png" alt="" />}
                />
                <HdStat
                    label="Stok tersedia"
                    value={angka('units')}
                    hint="satuan dasar"
                    tone="hijau"
                    icon={
                        <img src="/assets/hd2d/properti/keranjang.png" alt="" />
                    }
                />
                <HdStat
                    label="Stok menipis"
                    value={angka('low')}
                    hint="sama atau di bawah minimum"
                    icon={<PixelGlyph rows={GLYPHS.awas} scale={3} />}
                />
                <HdStat
                    label="Stok habis"
                    value={angka('empty')}
                    hint="stok 0"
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

            <nav aria-label="Bagian inventaris" className="hd-tab-daftar">
                {tabs.map((t) => (
                    <Link
                        key={t.key}
                        href={t.href}
                        aria-current={t.key === active ? 'page' : undefined}
                        className="hd-tab"
                    >
                        {t.label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
