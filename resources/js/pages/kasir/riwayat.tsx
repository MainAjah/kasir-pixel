import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ApiSaleController from '@/actions/App/Http/Controllers/Api/SaleController';
import SaleController from '@/actions/App/Http/Controllers/Pos/SaleController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import HdInput from '@/components/hd2d/input';
import HdModal from '@/components/hd2d/modal';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { KASIR_HREF } from '@/lib/kasir-href';
import { relayServerEvent } from '@/lib/store-events';
import type { ServerStoreEvent } from '@/lib/store-events';
import type { Paginated } from '@/types';

type Row = {
    id: number;
    number: string;
    created_at: string;
    total: number;
    items_count: number;
    cashier: string | null;
    is_voided: boolean;
    void_reason: string | null;
    can_void: boolean;
};

type Period = 'semua' | 'hari-ini' | '7-hari' | 'bulan-ini';

const TABS: { value: Period; label: string; empty: string }[] = [
    { value: 'semua', label: 'Semua', empty: 'Belum ada penjualan.' },
    {
        value: 'hari-ini',
        label: 'Hari Ini',
        empty: 'Belum ada penjualan hari ini.',
    },
    {
        value: '7-hari',
        label: '7 Hari',
        empty: 'Tidak ada penjualan dalam 7 hari terakhir.',
    },
    {
        value: 'bulan-ini',
        label: 'Bulanan',
        empty: 'Belum ada penjualan bulan ini.',
    },
];

const COLUMNS: SortColumns<Row> = {
    transaksi: { label: 'Transaksi', value: (s) => s.created_at },
    kasir: { label: 'Kasir', value: (s) => s.cashier },
    barang: { label: 'Barang', value: (s) => s.items_count },
    total: { label: 'Total', value: (s) => s.total },
    status: { label: 'Status', value: (s) => s.is_voided },
};

/**
 * Riwayat transaksi bertema pixel (Tahap 5E-1): tab periode, tabel dengan
 * lencana Selesai/Batal, dan pembatalan khusus admin di shift yang masih
 * terbuka (aturan tidak berubah). Sejak Tahap 11C halaman ini kerangka: daftar
 * dari `GET /api/v1/penjualan` (periode dan halaman dari query alamat), dan
 * pembatalan lewat `POST /api/v1/penjualan/{id}/batal` (aturan tetap di VoidSale).
 * Tahap B6b: tampilan HD-2D (tab, tabel, lencana, dialog batal); tautan "Ke
 * kasir" langsung ke kotak kasir di Beranda.
 */
export default function Riwayat() {
    const page = usePage();
    const query = pageQuery(page.url);
    const {
        data: sales,
        error,
        loading,
        reload,
    } = useApi<Paginated<Row> & { scope: 'admin' | 'kasir'; period: Period }>(
        ApiSaleController.index.url(),
        { periode: query.periode, page: query.page },
    );
    const scope =
        sales?.scope ??
        (page.props.auth.roles.includes('admin') ? 'admin' : 'kasir');
    const period =
        sales?.period ??
        TABS.find((t) => t.value === query.periode)?.value ??
        'semua';
    const [target, setTarget] = useState<Row | null>(null);
    const [open, setOpen] = useState(false);
    const form = useApiForm({ reason: '' });
    const current = TABS.find((t) => t.value === period) ?? TABS[0];
    const sort = useTableSort(sales?.data ?? [], COLUMNS);

    function close() {
        // target dibiarkan agar judul tidak kosong selama animasi menutup.
        setOpen(false);
        form.reset();
        form.clearErrors();
    }

    return (
        <>
            <Head title="Riwayat transaksi" />

            <div className="hd-alat">
                <p className="hd-pengantar">
                    {scope === 'admin'
                        ? 'Penjualan di shift yang masih terbuka. Pembatalan hanya bisa selama shift belum ditutup.'
                        : 'Penjualan yang Anda layani.'}
                </p>
                <Link href={KASIR_HREF} className="hd-tombol hd-tombol--primer">
                    Ke kasir
                </Link>
            </div>

            <nav aria-label="Periode" className="hd-tab-daftar">
                {TABS.map((t) => (
                    <Link
                        key={t.value}
                        href={SaleController.index({
                            query:
                                t.value === 'semua' ? {} : { periode: t.value },
                        })}
                        preserveScroll
                        aria-current={t.value === period ? 'page' : undefined}
                        className="hd-tab"
                    >
                        {t.label}
                    </Link>
                ))}
            </nav>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!sales && loading && (
                <HdApiLoading label="Memuat riwayat transaksi" />
            )}

            {sales && (
                <HdTable
                    caption={`Riwayat transaksi, ${current.label}`}
                    note={sales.data.length > 1 ? PAGE_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="transaksi" sort={sort}>
                                Transaksi
                            </HdTh>
                            <HdTh col="kasir" sort={sort}>
                                Kasir
                            </HdTh>
                            <HdTh col="barang" sort={sort} align="kanan">
                                Barang
                            </HdTh>
                            <HdTh col="total" sort={sort} align="kanan">
                                Total
                            </HdTh>
                            <HdTh col="status" sort={sort}>
                                Status
                            </HdTh>
                            <HdTh align="kanan">Aksi</HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="hd-tabel__kosong">
                                    {current.empty}
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((s) => (
                            <tr key={s.id}>
                                <td>
                                    <div className="font-mono font-semibold">
                                        {s.number}
                                    </div>
                                    <div className="hd-tabel__redup whitespace-nowrap">
                                        {formatWaktu(s.created_at)}
                                    </div>
                                </td>
                                <td>{s.cashier ?? '-'}</td>
                                <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                    {s.items_count} item
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold whitespace-nowrap">
                                    {formatRupiah(s.total)}
                                </td>
                                <td>
                                    {s.is_voided ? (
                                        <HdBadge tone="merah">Batal</HdBadge>
                                    ) : (
                                        <HdBadge tone="hijau">Selesai</HdBadge>
                                    )}
                                    {s.void_reason && (
                                        <span className="hd-tabel__redup mt-1 block">
                                            {s.void_reason}
                                        </span>
                                    )}
                                </td>
                                <td className="hd-tabel__kanan whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Link
                                            className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                                            href={SaleController.receipt(s.id)}
                                            aria-label={`Struk ${s.number}`}
                                        >
                                            Struk
                                        </Link>
                                        {s.can_void && (
                                            <HdButton
                                                variant="sekunder"
                                                size="kecil"
                                                aria-label={`Batalkan ${s.number}`}
                                                onClick={() => {
                                                    setTarget(s);
                                                    setOpen(true);
                                                }}
                                            >
                                                Batalkan
                                            </HdButton>
                                        )}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            <div className="flex items-end justify-between gap-4">
                {sales ? (
                    <HdPagination
                        links={toPageLinks(sales.links, page.url)}
                        from={sales.from}
                        to={sales.to}
                        total={sales.total}
                    />
                ) : (
                    <span />
                )}
                <HdGuardCorner post="kasir" />
            </div>

            <HdModal
                open={open}
                onOpenChange={(o) => !o && close()}
                title={`Batalkan ${target?.number ?? ''}?`}
                description="Stok barang dikembalikan lewat mutasi pembalik. Penjualan asli tidak diubah."
                className="max-w-md"
                initialFocus="#reason"
            >
                <form
                    className="hd-formulir"
                    onSubmit={(e) => {
                        e.preventDefault();

                        if (!target) {
                            return;
                        }

                        void form.submit<{
                            store_event?: ServerStoreEvent;
                        }>('POST', ApiSaleController.void.url(target.id), {
                            onSuccess: (body) => {
                                close();
                                // Peristiwa "batal" disusun server setelah VoidSale
                                // berhasil; browser hanya meneruskannya ke adegan.
                                relayServerEvent(body.store_event);
                                reload();
                            },
                        });
                    }}
                >
                    <HdInput
                        id="reason"
                        label="Alasan"
                        value={form.data.reason}
                        error={form.errors.reason}
                        onChange={(e) => form.setData('reason', e.target.value)}
                    />

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-modal__kaki">
                        <HdButton variant="sekunder" onClick={close}>
                            Tidak jadi
                        </HdButton>
                        <HdButton
                            submit
                            disabled={
                                form.processing ||
                                form.data.reason.trim() === ''
                            }
                        >
                            Batalkan penjualan
                        </HdButton>
                    </div>
                </form>
            </HdModal>
        </>
    );
}

Riwayat.layout = hdPageLayout([
    { title: 'Kasir', href: KASIR_HREF },
    { title: 'Riwayat transaksi', href: SaleController.index() },
]);
