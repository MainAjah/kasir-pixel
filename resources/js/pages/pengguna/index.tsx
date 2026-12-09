import { Head, Link, usePage } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import ApiUserController from '@/actions/App/Http/Controllers/Api/Admin/UserController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge, { roleTone } from '@/components/hd2d/halaman/badge';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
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

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    role_label: string;
    is_active: boolean;
    is_self: boolean;
};

const COLUMNS: SortColumns<UserRow> = {
    nama: { label: 'Nama', value: (u) => u.name },
    email: { label: 'Email', value: (u) => u.email },
    peran: { label: 'Peran', value: (u) => u.role_label },
    status: { label: 'Status', value: (u) => u.is_active },
};

/**
 * Kelola pengguna (Tahap 6B, admin). Pengguna dinonaktifkan, tidak dihapus.
 * Sejak Tahap 11E halaman ini kerangka: daftar dari `GET /api/v1/pengguna`,
 * aktif/nonaktif lewat REST API (aturan di SetUserActive). Tahap B6: HD-2D.
 */
export default function PenggunaIndex() {
    const page = usePage();
    const {
        data: users,
        error,
        loading,
        reload,
    } = useApi<Paginated<UserRow>>(ApiUserController.index.url(), {
        page: pageQuery(page.url).page,
    });
    // Penolakan server (akun sendiri, admin terakhir) tampil sebagai toast.
    const active = useApiForm({});
    const sort = useTableSort(users?.data ?? [], COLUMNS);

    function toggle(user: UserRow) {
        if (
            user.is_active &&
            !window.confirm(
                `Nonaktifkan ${user.name}? Ia tidak bisa masuk sampai diaktifkan lagi.`,
            )
        ) {
            return;
        }

        void active.submit(
            'POST',
            user.is_active
                ? ApiUserController.deactivate.url(user.id)
                : ApiUserController.activate.url(user.id),
            { onSuccess: reload },
        );
    }

    return (
        <>
            <Head title="Pengguna" />

            <div className="hd-alat">
                <p className="hd-pengantar">
                    Akun yang bisa masuk ke aplikasi. Pengguna dinonaktifkan,
                    tidak dihapus; selalu harus ada minimal satu admin aktif.
                </p>
                <Link
                    href={UserController.create()}
                    className="hd-tombol hd-tombol--primer"
                >
                    <PixelGlyph rows={GLYPHS.tambah} />
                    Tambah pengguna
                </Link>
            </div>

            {error && <HdApiError error={error} onRetry={reload} />}
            {!users && loading && <HdApiLoading label="Memuat pengguna" />}
            <HdFormErrors
                errors={{ is_active: active.errors.is_active }}
                title="Status tidak diubah"
            />

            {users && (
                <HdTable
                    caption="Daftar pengguna"
                    note={users.data.length > 1 ? PAGE_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                    busy={loading}
                >
                    <thead>
                        <tr>
                            <HdTh col="nama" sort={sort}>
                                Nama
                            </HdTh>
                            <HdTh col="email" sort={sort}>
                                Email
                            </HdTh>
                            <HdTh col="peran" sort={sort}>
                                Peran
                            </HdTh>
                            <HdTh col="status" sort={sort}>
                                Status
                            </HdTh>
                            <HdTh align="kanan">Aksi</HdTh>
                        </tr>
                    </thead>
                    <tbody>
                        {sort.rows.map((u) => (
                            <tr key={u.id}>
                                <td className="font-semibold">
                                    {u.name}
                                    {u.is_self && (
                                        <span className="hd-tabel__redup ml-2 font-normal">
                                            (Anda)
                                        </span>
                                    )}
                                </td>
                                <td>{u.email}</td>
                                <td>
                                    <HdBadge tone={roleTone(u.role)}>
                                        {u.role_label}
                                    </HdBadge>
                                </td>
                                <td>
                                    <HdBadge
                                        tone={u.is_active ? 'hijau' : 'redup'}
                                    >
                                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                                    </HdBadge>
                                </td>
                                <td className="hd-tabel__kanan">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Link
                                            href={UserController.edit(u.id)}
                                            className="hd-tombol-ikon"
                                            aria-label={`Ubah ${u.name}`}
                                            title="Ubah"
                                        >
                                            <PixelGlyph rows={GLYPHS.ubah} />
                                        </Link>
                                        <HdButton
                                            variant="sekunder"
                                            size="kecil"
                                            aria-label={`${u.is_active ? 'Nonaktifkan' : 'Aktifkan'} ${u.name}`}
                                            disabled={u.is_self}
                                            title={
                                                u.is_self
                                                    ? 'Anda tidak bisa menonaktifkan akun sendiri.'
                                                    : undefined
                                            }
                                            onClick={() => toggle(u)}
                                        >
                                            {u.is_active
                                                ? 'Nonaktifkan'
                                                : 'Aktifkan'}
                                        </HdButton>
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            )}

            {users && (
                <HdPagination
                    links={toPageLinks(users.links, page.url)}
                    from={users.from}
                    to={users.to}
                    total={users.total}
                />
            )}
        </>
    );
}

PenggunaIndex.layout = hdPageLayout([
    { title: 'Pengguna', href: UserController.index() },
]);
