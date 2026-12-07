import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ApiSaleController from '@/actions/App/Http/Controllers/Api/SaleController';
import SimulateSaleController from '@/actions/App/Http/Controllers/Api/SimulateSaleController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { ApiError, apiSend } from '@/lib/api';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { index as salesIndex, receipt } from '@/routes/pos/sales';
import type { Paginated } from '@/types';
import { RECENT_MAX, itemsSummary } from './feed-logic';
import type { LiveSale } from './feed-logic';

type SaleRow = {
    id: number;
    number: string;
    created_at: string;
    total: number;
    items_count: number;
    cashier: string | null;
    is_voided: boolean;
};

type Props = {
    /** Kasir dan admin: daftar dari `GET /api/v1/penjualan` (hak sama dengan Riwayat). */
    canSell: boolean;
    isAdmin: boolean;
    /** Penjualan yang masuk lewat polling sejak Beranda dibuka. */
    live: LiveSale[];
    /** Naik tiap ada penjualan atau pembatalan baru: daftar dimuat ulang. */
    changes: number;
};

/** Hanya waktunya ("10.12"); tanggal sudah ada di header. */
function jam(value: string): string {
    return formatWaktu(value).split(' ')[1]?.replace(':', '.') ?? '';
}

/**
 * Panel "Penjualan terbaru". Kasir melihat penjualannya sendiri dan admin
 * penjualan di shift yang masih buka, sama seperti Riwayat transaksi.
 * Bendahara tidak punya akses Riwayat, jadi melihat penjualan yang masuk sejak
 * Beranda dibuka (data polling yang dulu diputar diorama untuk semua peran).
 * Admin punya tombol "Simulasi pesanan" (pindahan dari diorama lab).
 */
export default function RecentSalesPanel({
    canSell,
    isAdmin,
    live,
    changes,
}: Props) {
    return (
        <HdPanel
            title="Penjualan terbaru"
            description={
                canSell
                    ? isAdmin
                        ? 'Shift yang masih buka'
                        : 'Penjualan Anda'
                    : 'Sejak Beranda dibuka'
            }
            className="hd-beranda__penjualan"
        >
            {canSell ? (
                <ApiSales isAdmin={isAdmin} changes={changes} />
            ) : (
                <LiveSales live={live} />
            )}
        </HdPanel>
    );
}

function ApiSales({ isAdmin, changes }: { isAdmin: boolean; changes: number }) {
    const { data, error, loading, reload } = useApi<Paginated<SaleRow>>(
        ApiSaleController.index.url(),
    );
    const [simulating, setSimulating] = useState(false);
    const [result, setResult] = useState<{
        ok: boolean;
        message: string;
    } | null>(null);

    // Polling melaporkan penjualan atau pembatalan baru: muat ulang daftarnya.
    useEffect(() => {
        if (changes > 0) {
            reload();
        }
    }, [changes, reload]);

    async function simulate() {
        // Tombol tidak `disabled` (fokus papan ketik tetap di sana); klik ganda diabaikan.
        if (simulating) {
            return;
        }

        setSimulating(true);
        setResult(null);

        try {
            const body = await apiSend<{ message: string }>(
                'POST',
                SimulateSaleController.store.url(),
            );

            setResult({ ok: true, message: body.message });
            reload();
        } catch (e) {
            setResult({
                ok: false,
                message:
                    e instanceof ApiError
                        ? e.message
                        : 'Simulasi gagal. Coba lagi.',
            });
        } finally {
            setSimulating(false);
        }
    }

    const rows = data?.data.slice(0, RECENT_MAX) ?? [];

    return (
        <>
            {error && !data && <HdApiError error={error} onRetry={reload} />}
            {!data && !error && <HdApiLoading label="Memuat penjualan" />}

            {data &&
                (rows.length === 0 ? (
                    <p className="hd-ringkas__kosong">
                        Belum ada penjualan untuk ditampilkan.
                    </p>
                ) : (
                    <ul
                        className="hd-ringkas"
                        aria-label="Penjualan terbaru"
                        aria-busy={loading || undefined}
                    >
                        {rows.map((sale) => (
                            <li key={sale.id} className="hd-ringkas__baris">
                                <div className="min-w-0">
                                    <Link
                                        href={receipt(sale.id)}
                                        className="hd-ringkas__judul hd-tautan"
                                        aria-label={`Struk ${sale.number}`}
                                    >
                                        {sale.number}
                                    </Link>
                                    <p className="hd-ringkas__ket">
                                        {jam(sale.created_at)}
                                        {isAdmin && sale.cashier
                                            ? ` · ${sale.cashier}`
                                            : ''}
                                        {` · ${sale.items_count} barang`}
                                    </p>
                                </div>
                                <div className="hd-ringkas__kanan">
                                    <span className="hd-angka hd-ringkas__nilai">
                                        {formatRupiah(sale.total)}
                                    </span>
                                    <HdBadge
                                        tone={
                                            sale.is_voided ? 'merah' : 'hijau'
                                        }
                                    >
                                        {sale.is_voided ? 'Batal' : 'Selesai'}
                                    </HdBadge>
                                </div>
                            </li>
                        ))}
                    </ul>
                ))}

            <div className="hd-ringkas__kaki">
                <Link href={salesIndex()} className="hd-tautan">
                    Riwayat transaksi
                </Link>
                {isAdmin && (
                    <HdButton
                        variant="sekunder"
                        size="kecil"
                        onClick={() => void simulate()}
                        aria-busy={simulating || undefined}
                    >
                        Simulasi pesanan
                    </HdButton>
                )}
            </div>

            {isAdmin && (
                <>
                    <p className="hd-ringkas__catatan">
                        Simulasi membuat penjualan sungguhan (tercatat, stok
                        berkurang) atas nama kasir contoh.
                    </p>
                    <p
                        className="hd-ringkas__hasil"
                        role="status"
                        data-nada={result?.ok ? 'hijau' : undefined}
                    >
                        {result?.ok ? result.message : ''}
                    </p>
                    <p
                        className="hd-ringkas__hasil"
                        role="alert"
                        data-nada="merah"
                    >
                        {result && !result.ok ? result.message : ''}
                    </p>
                </>
            )}
        </>
    );
}

function LiveSales({ live }: { live: LiveSale[] }) {
    if (live.length === 0) {
        return (
            <p className="hd-ringkas__kosong">
                Belum ada penjualan sejak Beranda dibuka. Daftar ini diperbarui
                tiap 5 detik.
            </p>
        );
    }

    return (
        <ul className="hd-ringkas" aria-label="Penjualan terbaru">
            {live.map((sale) => (
                <li key={sale.number} className="hd-ringkas__baris">
                    <div className="min-w-0">
                        <p className="hd-ringkas__judul">{sale.number}</p>
                        <p className="hd-ringkas__ket">
                            {itemsSummary(sale.items)}
                        </p>
                    </div>
                    <div className="hd-ringkas__kanan">
                        <span className="hd-angka hd-ringkas__nilai">
                            {formatRupiah(sale.total)}
                        </span>
                        <HdBadge tone={sale.voided ? 'merah' : 'hijau'}>
                            {sale.voided ? 'Batal' : 'Selesai'}
                        </HdBadge>
                    </div>
                </li>
            ))}
        </ul>
    );
}
