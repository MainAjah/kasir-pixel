import { Head, Link, router } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import ApiUserController from '@/actions/App/Http/Controllers/Api/Admin/UserController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors, HdSelect } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';

type UserData = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    is_self: boolean;
};

type RoleOption = { value: string; label: string };

/**
 * Tambah atau ubah pengguna (Tahap 6B, admin). Sejak Tahap 11E isi lama dan
 * pilihan peran dari REST API (`/api/v1/pengguna`), simpan lewat `POST`/`PUT`.
 * Tahap B6: tampilan HD-2D.
 */
export default function PenggunaForm({ userId }: { userId: number | null }) {
    const { data, error, reload } = useApi<{
        data?: UserData;
        roles: RoleOption[];
    }>(
        userId
            ? ApiUserController.show.url(userId)
            : ApiUserController.index.url(),
    );

    if (!data) {
        return (
            <>
                <Head title={userId ? 'Ubah pengguna' : 'Tambah pengguna'} />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat formulir pengguna" />
                )}
            </>
        );
    }

    return (
        <PenggunaFormBody
            user={userId ? (data.data ?? null) : null}
            roles={data.roles}
        />
    );
}

function PenggunaFormBody({
    user,
    roles,
}: {
    user: UserData | null;
    roles: RoleOption[];
}) {
    const form = useApiForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'kasir',
        password: '',
        password_confirmation: '',
    });

    return (
        <>
            <Head title={user ? 'Ubah pengguna' : 'Tambah pengguna'} />

            <HdPanel
                className="max-w-xl"
                title={user ? `Ubah ${user.name}` : 'Tambah pengguna'}
                description={
                    user
                        ? 'Kosongkan kata sandi bila tidak ingin menggantinya.'
                        : 'Pengguna baru langsung aktif dan bisa masuk dengan email dan kata sandi ini.'
                }
            >
                <form
                    className="hd-formulir"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.submit(
                            user ? 'PUT' : 'POST',
                            user
                                ? ApiUserController.update.url(user.id)
                                : ApiUserController.store.url(),
                            {
                                onSuccess: () =>
                                    router.visit(UserController.index.url()),
                            },
                        );
                    }}
                >
                    <HdInput
                        id="name"
                        label="Nama"
                        autoFocus
                        value={form.data.name}
                        error={form.errors.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                    <HdInput
                        id="email"
                        label="Email"
                        type="email"
                        value={form.data.email}
                        error={form.errors.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                    />
                    <HdSelect
                        id="role"
                        label="Peran"
                        value={form.data.role}
                        disabled={user?.is_self}
                        hint={
                            user?.is_self
                                ? 'Anda tidak bisa mengubah peran sendiri.'
                                : undefined
                        }
                        error={form.errors.role}
                        onChange={(e) => form.setData('role', e.target.value)}
                    >
                        {roles.map((r) => (
                            <option key={r.value} value={r.value}>
                                {r.label}
                            </option>
                        ))}
                    </HdSelect>

                    <div className="hd-formulir__baris">
                        <HdInput
                            id="password"
                            label={user ? 'Kata sandi baru' : 'Kata sandi'}
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password}
                            error={form.errors.password}
                            onChange={(e) =>
                                form.setData('password', e.target.value)
                            }
                        />
                        <HdInput
                            id="password_confirmation"
                            label="Ulangi kata sandi"
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            error={form.errors.password_confirmation}
                            onChange={(e) =>
                                form.setData(
                                    'password_confirmation',
                                    e.target.value,
                                )
                            }
                        />
                    </div>

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-formulir__kaki">
                        <HdButton submit disabled={form.processing}>
                            Simpan
                        </HdButton>
                        <Link
                            href={UserController.index()}
                            className="hd-tombol hd-tombol--sekunder"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </HdPanel>
        </>
    );
}

PenggunaForm.layout = hdPageLayout([
    { title: 'Pengguna', href: UserController.index() },
    { title: 'Formulir', href: UserController.index() },
]);
