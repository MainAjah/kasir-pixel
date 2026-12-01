import { Head } from '@inertiajs/react';
import { useState } from 'react';
import ApiCategoryController from '@/actions/App/Http/Controllers/Api/Inventory/CategoryController';
import CategoryController from '@/actions/App/Http/Controllers/Inventory/CategoryController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import InputError from '@/components/input-error';
import PixelPanel from '@/components/pixel/pixel-panel';
import { PRIMARY_BUTTON } from '@/components/pixel/styles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';

type Category = { id: number; name: string; products_count: number };

/**
 * Kategori produk (admin). Sejak Tahap 11B daftar dari `GET /api/v1/kategori`
 * dan tambah, ubah, hapus lewat REST API; daftar dimuat ulang setelah berhasil.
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

            <div className="max-w-2xl p-4">
                <PixelPanel
                    className="pixel-form"
                    title="Kategori"
                    description="Pengelompokan produk. Kategori yang masih dipakai produk tidak bisa dihapus."
                >
                    <form
                        className="flex items-start gap-3"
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
                        <div className="grid flex-1 gap-2">
                            <Input
                                placeholder="Nama kategori baru"
                                aria-label="Nama kategori baru"
                                value={create.data.name}
                                onChange={(e) =>
                                    create.setData('name', e.target.value)
                                }
                            />
                            <InputError message={create.errors.name} />
                        </div>
                        <button
                            className={PRIMARY_BUTTON}
                            disabled={create.processing}
                        >
                            Tambah
                        </button>
                    </form>

                    {error && <ApiErrorPanel error={error} onRetry={reload} />}
                    {/* Galat hapus (mis. kategori masih dipakai produk). */}
                    <InputError message={remove.errors.name} />
                    {!data && loading && <ApiLoading label="Memuat kategori" />}

                    {data && (
                        <ul className="border-2 border-px-tinta bg-px-krem">
                            {categories.length === 0 && (
                                <li className="p-4 text-center text-sm text-px-bayangan">
                                    Belum ada kategori.
                                </li>
                            )}
                            {categories.map((c) => (
                                <li
                                    key={c.id}
                                    className="flex items-start gap-3 border-t-2 border-dashed border-px-lantai p-3 first:border-t-0"
                                >
                                    {editingId === c.id ? (
                                        <form
                                            className="flex flex-1 items-start gap-3"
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
                                            <div className="grid flex-1 gap-2">
                                                <Input
                                                    aria-label="Nama kategori"
                                                    value={edit.data.name}
                                                    onChange={(e) =>
                                                        edit.setData(
                                                            'name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={edit.errors.name}
                                                />
                                            </div>
                                            <Button
                                                size="sm"
                                                disabled={edit.processing}
                                            >
                                                Simpan
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                    setEditingId(null)
                                                }
                                            >
                                                Batal
                                            </Button>
                                        </form>
                                    ) : (
                                        <>
                                            <span className="flex-1 py-1 text-sm font-semibold text-px-tinta">
                                                {c.name}
                                                <span className="ml-2 font-normal text-px-bayangan">
                                                    ({c.products_count} produk)
                                                </span>
                                            </span>
                                            <Button
                                                size="sm"
                                                variant="ghost"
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
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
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
                                            </Button>
                                        </>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </PixelPanel>
            </div>
        </>
    );
}

KategoriIndex.layout = {
    breadcrumbs: [{ title: 'Kategori', href: CategoryController.index() }],
};
