import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import AccessController from '@/actions/App/Http/Controllers/Admin/AccessController';
import ApiAccessController from '@/actions/App/Http/Controllers/Api/Admin/AccessController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import { HdSelect } from '@/components/hd2d/halaman/form';
import HdSection from '@/components/hd2d/halaman/section';
import HdStat from '@/components/hd2d/halaman/stat';
import HdTable, { HdTh, useTableSort } from '@/components/hd2d/halaman/table';
import type { SortColumns } from '@/components/hd2d/halaman/table';
import { FULL_SORT_NOTE } from '@/components/hd2d/halaman/table-logic';
import { ROLE_LABELS } from '@/components/layout/menu';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { ApiError, apiSend } from '@/lib/api';
import { formatNumber } from '@/lib/format';

type RoleCard = {
    value: string;
    label: string;
    users: number;
    active_users: number;
};

type AccessRow = { key: string; label: string; roles: string[] };

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    is_active: boolean;
    is_self: boolean;
};

const USERS: SortColumns<UserRow> = {
    nama: { label: 'Nama', value: (u) => u.name },
    email: { label: 'Email', value: (u) => u.email },
    status: { label: 'Status', value: (u) => u.is_active },
};

function RoleSelect({
    user,
    onChanged,
}: {
    user: UserRow;
    onChanged: () => void;
}) {
    const [role, setRole] = useState(user.role ?? '');
    const [saving, setSaving] = useState(false);
    const changed = role !== (user.role ?? '');

    return (
        <div className="flex items-center justify-end gap-2">
            <HdSelect
                id={`peran-${user.id}`}
                label={`Peran ${user.name}`}
                hideLabel
                className="w-40 text-left"
                value={role}
                disabled={user.is_self}
                onChange={(e) => setRole(e.target.value)}
            >
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                        {label}
                    </option>
                ))}
            </HdSelect>
            <HdButton
                size="kecil"
                aria-label={`Simpan peran ${user.name}`}
                disabled={!changed || saving || user.is_self}
                onClick={async () => {
                    // Tahap 11E: PUT /api/v1/hak-akses/pengguna/{id} (ChangeUserRole).
                    setSaving(true);

                    try {
                        const body = await apiSend<{ message: string }>(
                            'PUT',
                            ApiAccessController.update.url(user.id),
                            { role },
                        );
                        toast.success(body.message);
                        onChanged();
                    } catch (e) {
                        // Ditolak server: kembalikan pilihan ke peran semula.
                        toast.error(
                            e instanceof ApiError
                                ? (e.errors.role ?? e.message)
                                : 'Gagal mengganti peran.',
                        );
                        setRole(user.role ?? '');
                    } finally {
                        setSaving(false);
                    }
                }}
            >
                Simpan
            </HdButton>
        </div>
    );
}

/**
 * Hak akses (Tahap 6B, admin): peran yang ada, peta apa yang bisa dibuka tiap
 * peran (hanya baca, dari kode), dan mengganti peran pengguna. Sejak Tahap 11E
 * halaman ini kerangka: datanya dari `GET /api/v1/hak-akses`. Tahap B6: HD-2D.
 */
export default function HakAksesIndex() {
    const { data, error, reload } = useApi<{
        data: { roles: RoleCard[]; rows: AccessRow[]; users: UserRow[] };
    }>(ApiAccessController.index.url());

    if (!data) {
        return (
            <>
                <Head title="Hak akses" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat hak akses" />
                )}
            </>
        );
    }

    return <HakAksesBody {...data.data} onChanged={reload} />;
}

function HakAksesBody({
    roles,
    rows,
    users,
    onChanged,
}: {
    roles: RoleCard[];
    rows: AccessRow[];
    users: UserRow[];
    onChanged: () => void;
}) {
    const sort = useTableSort(users, USERS);

    return (
        <>
            <Head title="Hak akses" />

            <p className="hd-pengantar">
                Tiga peran tetap: Admin, Kasir, Bendahara. Tabel di bawah
                menunjukkan halaman yang bisa dibuka tiap peran; penjagaannya
                ada di server.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
                {roles.map((r) => (
                    <HdStat
                        key={r.value}
                        label={r.label}
                        value={formatNumber(r.users)}
                        hint={`pengguna (${r.active_users} aktif)`}
                    />
                ))}
            </div>

            <HdSection title="Apa yang bisa dibuka">
                <HdTable caption="Halaman yang bisa dibuka tiap peran">
                    <thead>
                        <tr>
                            <HdTh>Fitur</HdTh>
                            {roles.map((r) => (
                                <HdTh key={r.value} align="tengah">
                                    {r.label}
                                </HdTh>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.key}>
                                <td>{row.label}</td>
                                {roles.map((r) => {
                                    const ok = row.roles.includes(r.value);

                                    return (
                                        <td
                                            key={r.value}
                                            className="hd-tabel__tengah"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={
                                                    ok
                                                        ? 'hd-tanda-boleh'
                                                        : 'hd-tabel__redup'
                                                }
                                            >
                                                {ok ? '✓' : '–'}
                                            </span>
                                            <span className="sr-only">
                                                {ok ? 'Boleh' : 'Tidak'}
                                            </span>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>

            <HdSection
                title="Peran tiap pengguna"
                description="Anda tidak bisa mengubah peran sendiri, dan harus selalu ada minimal satu admin aktif."
            >
                <HdTable
                    caption="Peran tiap pengguna"
                    note={users.length > 1 ? FULL_SORT_NOTE : undefined}
                    sortMessage={sort.message}
                >
                    <thead>
                        <tr>
                            <HdTh col="nama" sort={sort}>
                                Nama
                            </HdTh>
                            <HdTh col="email" sort={sort}>
                                Email
                            </HdTh>
                            <HdTh col="status" sort={sort}>
                                Status
                            </HdTh>
                            <HdTh align="kanan">Peran</HdTh>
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
                                    <HdBadge
                                        tone={u.is_active ? 'hijau' : 'redup'}
                                    >
                                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                                    </HdBadge>
                                </td>
                                <td className="hd-tabel__kanan">
                                    <RoleSelect
                                        key={`${u.id}-${u.role}`}
                                        user={u}
                                        onChanged={onChanged}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </HdTable>
            </HdSection>
        </>
    );
}

HakAksesIndex.layout = hdPageLayout([
    { title: 'Hak akses', href: AccessController.index() },
]);
