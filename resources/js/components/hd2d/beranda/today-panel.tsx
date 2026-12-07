import HdPanel from '@/components/hd2d/panel';
import { formatNumber, formatRupiah } from '@/lib/format';
import type { TodayNumbers } from './feed-logic';

/**
 * Kartu "Hari Ini" (semua peran): penjualan, transaksi, dan stok menipis
 * dari `GET /api/v1/beranda`, diperbarui polling tiap 5 detik.
 */
export default function TodayPanel({ today }: { today: TodayNumbers }) {
    const low = today.low_stock;

    return (
        <HdPanel title="Hari Ini" className="hd-hari-ini">
            <dl className="hd-hari-ini__daftar">
                <div className="hd-hari-ini__utama">
                    <dt>Penjualan</dt>
                    <dd className="hd-angka hd-hari-ini__nilai">
                        {formatRupiah(today.sales_total)}
                    </dd>
                </div>
                <div>
                    <dt>Transaksi</dt>
                    <dd className="hd-angka hd-hari-ini__nilai">
                        {formatNumber(today.sales_count)}
                    </dd>
                </div>
                <div>
                    <dt>Stok menipis</dt>
                    <dd
                        className="hd-angka hd-hari-ini__nilai"
                        data-nada={low > 0 ? 'merah' : 'hijau'}
                    >
                        {formatNumber(low)}
                    </dd>
                </div>
            </dl>
        </HdPanel>
    );
}
