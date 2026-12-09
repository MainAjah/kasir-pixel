import { Head } from '@inertiajs/react';
import { useState } from 'react';
import ApiCategoryController from '@/actions/App/Http/Controllers/Api/Inventory/CategoryController';
import CategoryController from '@/actions/App/Http/Controllers/Inventory/CategoryController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';

type Category = { id: number; name: string; products_count: number };

/**
 * Kategori produk (admin). Sejak Tahap 11B daftar dari `GET /api/v1/kategori`
 * dan tambah, ubah, hapus lewat REST API; daftar dimuat ulang setelah berhasil.
 * Tahap B6: tampilan HD-2D; galat diumumkan lewat ringkasan `role="alert"`.
 */
export default function KategoriIndex() {
    const { data, error, loading, reload } = useApi<{ data: Category[] }>(
        ApiCategoryController.index.url(),
    );
    const categories = data?.data ?? [];
    const create = useApiForm({ name: '' });
    const edit = useApiForm({ name: '' });
    const remove = useApiForm({});
    const [editingId, setEditingId] = useState<number | null>(null);

    return (
        <>
            <Head title="Kategori" />

            <HdPanel
                className="max-w-2xl"
                title="Kategori"
                description="Pengelompokan produk. Kategori yang masih dipakai produk tidak bisa dihapus."
            >
                <div className="hd-formulir">
                    <form
                        className="flex flex-wrap items-start gap-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            void create.submit(
                                'POST',
                                ApiCategoryController.store.url(),
                                {
                                    onSuccess: () => {
                                        create.reset();
                                        reload();
                                    },
                                },
                            );
                        }}
                    >
                        <HdInput
                            label="Nama kategori baru"
                            hideLabel
                            className="min-w-0 flex-1 basis-56"
                            placeholder="Nama kategori baru"
                            value={create.data.name}
                            error={create.errors.name}
                            onChange={(e) =>
                                create.setData('name', e.target.value)
                            }
                        />
                        <HdButton submit disabled={create.processing}>
                            Tambah
                        </HdButton>
                    </form>

                    {/* Galat tambah, ubah, dan hapus (mis. kategori masih dipakai produk). */}
                    <HdFormErrors
                        errors={{
                            tambah: create.errors.name,
                            ubah: edit.errors.name,
                            hapus: remove.errors.name,
                        }}
                    />

                    {error && <HdApiError error={error} onRetry={reload} />}
                    {!data && loading && (
                        <HdApiLoading label="Memuat kategori" />
                    )}

                    {data && (
                        <ul className="hd-kelola" aria-label="Daftar kategori">
                            {categories.length === 0 && (
                                <li className="hd-kelola__kosong">
                                    Belum ada kategori.
                                </li>
                            )}
                            {categories.map((c) => (
                                <li key={c.id}>
                                    {editingId === c.id ? (
                                        <form
                                            className="flex flex-1 flex-wrap items-start gap-2"
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                void edit.submit(
                                                    'PUT',
                                                    ApiCategoryController.update.url(
                                                        c.id,
                                                    ),
                                                    {
                                                        onSuccess: () => {
                                                            setEditingId(null);
                                                            reload();
                                                        },
                                                    },
                                                );
                                            }}
                                        >
                                            <HdInput
                                                label={`Nama kategori ${c.name}`}
                                                hideLabel
                                                autoFocus
                                                className="min-w-0 flex-1 basis-48"
                                                value={edit.data.name}
                                                error={edit.errors.name}
                                                onChange={(e) =>
                                                    edit.setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <HdButton
                                                submit
                                                size="kecil"
                                                disabled={edit.processing}
                                            >
                                                Simpan
                                            </HdButton>
                                            <HdButton
                                                variant="sekunder"
                                                size="kecil"
                                                onClick={() =>
                                                    setEditingId(null)
                                                }
                                            >
                                                Batal
                                            </HdButton>
                                        </form>
                                    ) : (
                                        <>
                                            <span className="hd-kelola__nama">
                                                {c.name}
                                                <span className="hd-tabel__redup ml-2 font-normal">
                                                    ({c.products_count} produk)
                                                </span>
                                            </span>
                                            <HdButton
                                                variant="sekunder"
                                                size="kecil"
                                                aria-label={`Ubah ${c.name}`}
                                                onClick={() => {
                                                    edit.clearErrors();
                                                    edit.setData(
                                                        'name',
                                                        c.name,
                                                    );
                                                    setEditingId(c.id);
                                                }}
                                            >
                                                Ubah
                                            </HdButton>
                                            <HdButton
                                                variant="sekunder"
                                                size="kecil"
                                                aria-label={`Hapus ${c.name}`}
                                                disabled={
                                                    c.products_count > 0 ||
                                                    remove.processing
                                                }
                                                onClick={() => {
                                                    if (
                                                        confirm(
                                                            `Hapus kategori "${c.name}"?`,
                                                        )
                                                    ) {
                                                        void remove.submit(
                                                            'DELETE',
                                                            ApiCategoryController.destroy.url(
                                                                c.id,
                                                            ),
                                                            {
                                                                onSuccess:
                                                                    reload,
                                                            },
                                                        );
                                                    }
                                                }}
                                            >
                                                Hapus
                                            </HdButton>
                                        </>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </HdPanel>
        </>
    );
}

KategoriIndex.layout = hdPageLayout([
    { title: 'Kategori', href: CategoryController.index() },
]);
