import { Head, Link, usePage } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import ApiUserController from '@/actions/App/Http/Controllers/Api/Admin/UserController';
import PixelTable, {
    ActiveBadge,
    RoleBadge,
} from '@/components/admin/pixel-table';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import Pagination from '@/components/pagination';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import {
    ICON_BUTTON,
    PRIMARY_BUTTON,
    ROW,
    TBODY,
    THEAD,
    TOGGLE_BUTTON,
} from '@/components/pixel/styles';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { pageQuery, toPageLinks } from '@/lib/api';
import { cn } from '@/lib/utils';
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

/**
 * Kelola pengguna (Tahap 6B, admin; gaya pixel 5E-2). Pengguna dinonaktifkan,
 * tidak dihapus. Sejak Tahap 11E halaman ini kerangka: daftar dari
 * `GET /api/v1/pengguna`, aktif/nonaktif lewat REST API (aturan di SetUserActive).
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

            <div className="space-y-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-prose text-sm text-px-bayangan">
                        Akun yang bisa masuk ke aplikasi. Pengguna
                        dinonaktifkan, tidak dihapus; selalu harus ada minimal
                        satu admin aktif.
                    </p>
                    <Link
                        href={UserController.create()}
                        className={PRIMARY_BUTTON}
                    >
                        <PixelGlyph rows={GLYPHS.tambah} />
                        Tambah pengguna
                    </Link>
                </div>

                {error && <ApiErrorPanel error={error} onRetry={reload} />}
                {!users && loading && <ApiLoading label="Memuat pengguna" />}
                {active.errors.is_active && (
                    <p role="alert" className="text-sm text-px-bata">
                        {active.errors.is_active}
                    </p>
                )}

                {users && (
                    <PixelTable>
                        <thead className={THEAD}>
                            <tr>
                                <th className="p-3">Nama</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Peran</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className={TBODY}>
                            {users.data.map((u) => (
                                <tr key={u.id} className={ROW}>
                                    <td className="p-3 font-semibold">
                                        {u.name}
                                        {u.is_self && (
                                            <span className="ml-2 text-xs font-normal text-px-bayangan">
                                                (Anda)
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-3">{u.email}</td>
                                    <td className="p-3">
                                        <RoleBadge
                                            role={u.role}
                                            label={u.role_label}
                                        />
                                    </td>
                                    <td className="p-3">
                                        <ActiveBadge active={u.is_active} />
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-1.5">
                                            <Link
                                                href={UserController.edit(u.id)}
                                                className={ICON_BUTTON}
                                                aria-label={`Ubah ${u.name}`}
                                                title="Ubah"
                                            >
                                                <PixelGlyph
                                                    rows={GLYPHS.ubah}
                                                />
                                            </Link>
                                            <button
                                                type="button"
                                                className={cn(
                                                    TOGGLE_BUTTON,
                                                    u.is_active
                                                        ? 'bg-px-sorotan hover:bg-px-bata'
                                                        : 'bg-px-daun hover:bg-px-lampu',
                                                )}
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
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </PixelTable>
                )}

                {users && (
                    <Pagination
                        links={toPageLinks(users.links, page.url)}
                        from={users.from}
                        to={users.to}
                        total={users.total}
                    />
                )}
            </div>
        </>
    );
}

PenggunaIndex.layout = {
    breadcrumbs: [{ title: 'Pengguna', href: UserController.index() }],
};
