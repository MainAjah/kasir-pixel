import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import { HdSelect } from '@/components/hd2d/halaman/form';
import HdPagination from '@/components/hd2d/halaman/pagination';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { PAGE_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import HdInput from '@/components/hd2d/input';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatRupiah, formatTanggal } from '@/lib/format';
import type { Balances, Paginated } from '@/types';

type Row = {
    id: number;
    number: string;
    name: string;
    phone: string | null;
    status: 'active' | 'exited';
    status_label: string;
    joined_at: string;
    balances: Balances;
    pokok_unpaid: boolean;
};

const COLUMNS: SortColumns<Row> = {
    nomor: { label: 'Nomor', value: (m) => m.number },
    nama: { label: 'Nama', value: (m) => m.name },
    gabung: { label: 'Bergabung', value: (m) => m.joined_at },
    pokok: { label: 'Pokok', value: (m) => m.balances.pokok },
    wajib: { label: 'Wajib', value: (m) => m.balances.wajib },
    sukarela: { label: 'Sukarela', value: (m) => m.balances.sukarela },
};

/**
 * Daftar anggota. Sejak Tahap 11D halaman ini kerangka: data dari
 * `GET /api/v1/anggota` dengan pencarian, status, dan halaman dari query alamat.
 * Tahap B6b: tampilan HD-2D.
 */
export default function AnggotaIndex() {
    const page = usePage();
    const query = pageQuery(page.url);
    const filters = {
        q: query.q ?? '',
        status:
            query.status === 'active' || query.status === 'exited'
                ? query.status
                : 'all',
    };
    const {
        data: members,
        error,
        loading,
        reload,
    } = useApi<Paginated<Row>>(ApiMemberController.index.url(), {
        q: filters.q,
        status: filters.status === 'all' ? null : filters.status,
        page: query.page,
    });
    const [q, setQ] = useState(filters.q);
    const [status, setStatus] = useState(filters.status);
    const sort = useTableSort(members?.data ?? [], COLUMNS);

    function search(nextQ = q, nextStatus = status) {
        router.get(
            MemberController.index.url({
                query: {
                    q: nextQ || undefined,
                    status: nextStatus === 'all' ? undefined : nextStatus,
                },
            }),
            {},
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Anggota" />

            <div className="hd-alat">
                <form
                    className="hd-alat__kiri"
                    onSubmit={(e) => {
                        e.preventDefault();
                        search();
                    }}
                >
                    <HdInput
                        label="Cari nomor atau nama"
                        hideLabel
                        className="w-72 max-w-full"
                        placeholder="Cari nomor atau nama"
                        leading={<PixelGlyph rows={GLYPHS.cari} />}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <HdSelect
                        label="Status"
                        hideLabel
                        className="w-44"
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            search(q, e.target.value);
                        }}
                    >
                        <option value="all">Semua status</option>
                        <option value="active">Aktif</option>
                        <option value="exited">Keluar</option>
                    </HdSelect>
                    <HdButton variant="sekunder" submit>
                        Cari
                    </HdButton>
                </form>

                <Link
                    href={MemberController.create()}
                    className="hd-tombol hd-tombol--primer"
                >
                    <PixelGlyph rows={GLYPHS.tambah} />
                    Daftarkan anggota
                </Link>
            </div>

            <p className="hd-pengantar">
                Saldo simpanan dihitung dari ledger, bukan kolom yang ditimpa.
            </p>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!members && loading && <HdApiLoading label="Memuat anggota" />}

            {members && (
                <HdTable
                    caption="Daftar anggota"
                    note={members.data.length > 1 ? PAGE_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="nomor" sort={sort}>
                                Nomor
                            </HdTh>
                            <HdTh col="nama" sort={sort}>
                                Nama
                            </HdTh>
                            <HdTh col="gabung" sort={sort}>
                                Bergabung
                            </HdTh>
                            <HdTh col="pokok" sort={sort} align="kanan">
                                Pokok
                            </HdTh>
                            <HdTh col="wajib" sort={sort} align="kanan">
                                Wajib
                            </HdTh>
                            <HdTh col="sukarela" sort={sort} align="kanan">
                                Sukarela
                            </HdTh>
                            <HdTh align="kanan">Aksi</HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {members.data.length === 0 && (
                            <tr>
                                <td colSpan={7} className="hd-tabel__kosong">
                                    Belum ada anggota.
                                </td>
                            </tr>
                        )}
                        {sort.rows.map((m) => (
                            <tr key={m.id}>
                                <td className="font-mono whitespace-nowrap">
                                    {m.number}
                                </td>
                                <td>
                                    <span className="font-semibold">
                                        {m.name}
                                    </span>
                                    {(m.status === 'exited' ||
                                        m.pokok_unpaid) && (
                                        <span className="mt-1 flex flex-wrap gap-1.5">
                                            {m.status === 'exited' && (
                                                <HdBadge tone="redup">
                                                    {m.status_label}
                                                </HdBadge>
                                            )}
                                            {m.pokok_unpaid && (
                                                <HdBadge tone="emas">
                                                    Pokok belum dibayar
                                                </HdBadge>
                                            )}
                                        </span>
                                    )}
                                </td>
                                <td className="whitespace-nowrap">
                                    {formatTanggal(m.joined_at)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                    {formatRupiah(m.balances.pokok)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                    {formatRupiah(m.balances.wajib)}
                                </td>
                                <td className="hd-tabel__kanan hd-tabel__angka whitespace-nowrap">
                                    {formatRupiah(m.balances.sukarela)}
                                </td>
                                <td className="hd-tabel__kanan">
                                    <Link
                                        href={MemberController.show(m.id)}
                                        className="hd-tautan whitespace-nowrap"
                                        aria-label={`Buku simpanan ${m.name}`}
                                    >
                                        Buku
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            {members && (
                <HdPagination
                    links={toPageLinks(members.links, page.url)}
                    from={members.from}
                    to={members.to}
                    total={members.total}
                />
            )}
        </>
    );
}

AnggotaIndex.layout = hdPageLayout([
    { title: 'Anggota', href: MemberController.index() },
]);
