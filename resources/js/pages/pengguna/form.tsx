import { Head, Link, router } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import ApiUserController from '@/actions/App/Http/Controllers/Api/Admin/UserController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import InputError from '@/components/input-error';
import NativeSelect from '@/components/native-select';
import PixelPanel from '@/components/pixel/pixel-panel';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '@/components/pixel/styles';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';

type UserData = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    is_self: boolean;
};

type RoleOption = { value: string; label: string };

/**
 * Tambah atau ubah pengguna (Tahap 6B, admin). Sejak Tahap 11E isi lama dan pilihan
 * peran dari REST API (`/api/v1/pengguna`), simpan lewat `POST`/`PUT`.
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
            <div className="max-w-xl p-4">
                <Head title={userId ? 'Ubah pengguna' : 'Tambah pengguna'} />
                {error ? (
                    <ApiErrorPanel error={error} onRetry={reload} />
                ) : (
                    <ApiLoading label="Memuat formulir pengguna" />
                )}
            </div>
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

            <div className="max-w-xl p-4">
                <form
                    className="pixel-form"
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
                    <PixelPanel
                        title={user ? `Ubah ${user.name}` : 'Tambah pengguna'}
                        description={
                            user
                                ? 'Kosongkan kata sandi bila tidak ingin menggantinya.'
                                : 'Pengguna baru langsung aktif dan bisa masuk dengan email dan kata sandi ini.'
                        }
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nama</Label>
                            <Input
                                id="name"
                                autoFocus
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                            />
                            <InputError message={form.errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="role">Peran</Label>
                            <NativeSelect
                                id="role"
                                value={form.data.role}
                                disabled={user?.is_self}
                                onChange={(e) =>
                                    form.setData('role', e.target.value)
                                }
                            >
                                {roles.map((r) => (
                                    <option key={r.value} value={r.value}>
                                        {r.label}
                                    </option>
                                ))}
                            </NativeSelect>
                            {user?.is_self && (
                                <p className="text-xs text-px-bayangan">
                                    Anda tidak bisa mengubah peran sendiri.
                                </p>
                            )}
                            <InputError message={form.errors.role} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="password">
                                    {user ? 'Kata sandi baru' : 'Kata sandi'}
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData('password', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.password} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Ulangi kata sandi
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    value={form.data.password_confirmation}
                                    onChange={(e) =>
                                        form.setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                className={PRIMARY_BUTTON}
                                disabled={form.processing}
                            >
                                Simpan
                            </button>
                            <Link
                                href={UserController.index()}
                                className={SECONDARY_BUTTON}
                            >
                                Batal
                            </Link>
                        </div>
                    </PixelPanel>
                </form>
            </div>
        </>
    );
}

PenggunaForm.layout = {
    breadcrumbs: [
        { title: 'Pengguna', href: UserController.index() },
        { title: 'Formulir', href: UserController.index() },
    ],
};
