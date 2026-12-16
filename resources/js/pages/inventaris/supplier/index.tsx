import { Head, Link, usePage } from '@inertiajs/react';
import ApiSupplierController from '@/actions/App/Http/Controllers/Api/Inventory/SupplierController';
import SupplierController from '@/actions/App/Http/Controllers/Inventory/SupplierController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdDeleteButton from '@/components/hd2d/halaman/delete-button';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import type { Paginated } from '@/types';

type SupplierRow = {
    id: number;
    name: string;
    contact: string | null;
    address: string | null;
    note: string | null;
    is_active: boolean;
    entries: number;
};

const COLUMNS: SortColumns<SupplierRow> = {
    nama: { label: 'Nama', value: (s) => s.name },
    kontak: { label: 'Kontak', value: (s) => s.contact },
    alamat: { label: 'Alamat', value: (s) => s.address },
    penerimaan: { label: 'Penerimaan', value: (s) => s.entries },
    status: { label: 'Status', value: (s) => s.is_active },
};

/**
 * Supplier (Tahap 6B, admin): data master. Sejak Tahap 11B datanya dari
 * `GET /api/v1/supplier`, dan aktif/nonaktif lewat REST API. Tahap B6: tampilan
 * HD-2D. Sejak 16 Des 2026 bisa juga dihapus lunak (ikon Hapus).
 */
export default function SupplierIndex() {
    const page = usePage();
    const {
        data: suppliers,
        error,
        loading,
        reload,
    } = useApi<Paginated<SupplierRow>>(ApiSupplierController.index.url(), {
        page: pageQuery(page.url).page,
    });
    const toggle = useApiForm({});
    const sort = useTableSort(suppliers?.data ?? [], COLUMNS);

    return (
        <>
            <Head title="Supplier" />

            <div className="hd-alat">
                <p className="hd-pengantar">
                    Pemasok barang. Supplier aktif bisa dipilih saat mencatat
                    barang masuk; yang nonaktif atau dihapus tetap tercatat di
                    penerimaan lama.
                </p>
                <Link
                    href={SupplierController.create()}
                    className="hd-tombol hd-tombol--primer"
                >
                    <PixelGlyph rows={GLYPHS.tambah} />
                    Tambah supplier
                </Link>
            </div>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!suppliers && loading && <HdApiLoading label="Memuat supplier" />}

            {suppliers && (
                <HdTable
                    caption="Daftar supplier"
                    note={
                        suppliers.data.length > 1 ? PAGE_SORT_NOTE : undefined
                    }
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="nama" sort={sort}>
                                Nama
                            </HdTh>
                            <HdTh col="kontak" sort={sort}>
                                Kontak
                            </HdTh>
                            <HdTh col="alamat" sort={sort}>
                                Alamat
                            </HdTh>
                            <HdTh col="penerimaan" sort={sort} align="kanan">
                                Penerimaan
                            </HdTh>
                            <HdTh col="status" sort={sort}>
                                Status
                            </HdTh>
                            <HdTh align="kanan">Aksi</HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="hd-tabel__kosong">
                                    Belum ada supplier. Tambahkan pemasok
                                    pertama.
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((s) => (
                            <tr key={s.id}>
                                <td className="font-semibold">
                                    {s.name}
                                    {s.note && (
                                        <span className="hd-tabel__redup block font-normal">
                                            {s.note}
                                        </span>
                                    )}
                                </td>
                                <td>{s.contact ?? '-'}</td>
                                <td>{s.address ?? '-'}</td>
                                <td className="hd-tabel__kanan hd-tabel__angka font-semibold">
                                    {s.entries}
                                </td>
                                <td>
                                    <HdBadge
                                        tone={s.is_active ? 'hijau' : 'redup'}
                                    >
                                        {s.is_active ? 'Aktif' : 'Nonaktif'}
                                    </HdBadge>
                                </td>
                                <td className="hd-tabel__kanan">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Link
                                            href={SupplierController.edit(s.id)}
                                            className="hd-tombol-ikon"
                                            aria-label={`Ubah ${s.name}`}
                                            title="Ubah"
                                        >
                                            <PixelGlyph rows={GLYPHS.ubah} />
                                        </Link>
                                        <HdButton
                                            variant="sekunder"
                                            size="kecil"
                                            aria-label={`${s.is_active ? 'Nonaktifkan' : 'Aktifkan'} ${s.name}`}
                                            disabled={toggle.processing}
                                            onClick={() =>
                                                toggle.submit(
                                                    'POST',
                                                    s.is_active
                                                        ? ApiSupplierController.deactivate.url(
                                                              s.id,
                                                          )
                                                        : ApiSupplierController.activate.url(
                                                              s.id,
                                                          ),
                                                    { onSuccess: reload },
                                                )
                                            }
                                        >
                                            {s.is_active
                                                ? 'Nonaktifkan'
                                                : 'Aktifkan'}
                                        </HdButton>
                                        <HdDeleteButton
                                            name={s.name}
                                            kind="supplier"
                                            url={ApiSupplierController.destroy.url(
                                                s.id,
                                            )}
                                            detail="Supplier hilang dari daftar dan dari pilihan Barang masuk. Penerimaan lama tetap menampilkan nama dan kontaknya. Untuk menyembunyikan sementara, pakai Nonaktifkan."
                                            onDeleted={reload}
                                        />
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            <div className="flex items-end justify-between gap-4">
                {suppliers ? (
                    <HdPagination
                        links={toPageLinks(suppliers.links, page.url)}
                        from={suppliers.from}
                        to={suppliers.to}
                        total={suppliers.total}
                    />
                ) : (
                    <span />
                )}
            </div>
        </>
    );
}

SupplierIndex.layout = hdPageLayout([
    { title: 'Supplier', href: SupplierController.index() },
]);
