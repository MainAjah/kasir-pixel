import { Head, Link, router } from '@inertiajs/react';
import ApiSupplierController from '@/actions/App/Http/Controllers/Api/Inventory/SupplierController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import PixelPanel from '@/components/pixel/pixel-panel';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '@/components/pixel/styles';
import SupplierController from '@/actions/App/Http/Controllers/Inventory/SupplierController';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';

type SupplierData = {
    id: number;
    name: string;
    contact: string | null;
    address: string | null;
    note: string | null;
};

/**
 * Tambah atau ubah supplier (Tahap 6B, admin). Sejak Tahap 11B isi lama dari
 * `GET /api/v1/supplier/{id}` dan simpan lewat REST API.
 */
export default function SupplierForm({
    supplierId,
}: {
    supplierId: number | null;
}) {
    const { data, error, reload } = useApi<{ data: SupplierData }>(
        supplierId ? ApiSupplierController.show.url(supplierId) : null,
    );

    if (supplierId && !data) {
        return (
            <div className="p-4">
                <Head title="Ubah supplier" />
                {error ? (
                    <ApiErrorPanel error={error} onRetry={reload} />
                ) : (
                    <ApiLoading label="Memuat supplier" />
                )}
            </div>
        );
    }

    return <SupplierFormBody supplier={data?.data ?? null} />;
}

function SupplierFormBody({ supplier }: { supplier: SupplierData | null }) {
    const form = useApiForm({
        name: supplier?.name ?? '',
        contact: supplier?.contact ?? '',
        address: supplier?.address ?? '',
        note: supplier?.note ?? '',
    });

    return (
        <>
            <Head title={supplier ? 'Ubah supplier' : 'Tambah supplier'} />

            <div className="p-4">
                <PixelPanel
                    className="max-w-xl"
                    title={
                        supplier ? `Ubah ${supplier.name}` : 'Tambah supplier'
                    }
                    description="Nama wajib; kontak, alamat, dan catatan boleh dikosongkan."
                >
                    <form
                        className="pixel-form space-y-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            void form.submit(
                                supplier ? 'PUT' : 'POST',
                                supplier
                                    ? ApiSupplierController.update.url(
                                          supplier.id,
                                      )
                                    : ApiSupplierController.store.url(),
                                {
                                    onSuccess: () =>
                                        router.visit(
                                            SupplierController.index.url(),
                                        ),
                                },
                            );
                        }}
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
                            <Label htmlFor="contact">Kontak</Label>
                            <Input
                                id="contact"
                                placeholder="Telepon atau nama orang yang dihubungi"
                                value={form.data.contact}
                                onChange={(e) =>
                                    form.setData('contact', e.target.value)
                                }
                            />
                            <InputError message={form.errors.contact} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="address">Alamat</Label>
                            <Input
                                id="address"
                                value={form.data.address}
                                onChange={(e) =>
                                    form.setData('address', e.target.value)
                                }
                            />
                            <InputError message={form.errors.address} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="note">Catatan</Label>
                            <Input
                                id="note"
                                value={form.data.note}
                                onChange={(e) =>
                                    form.setData('note', e.target.value)
                                }
                            />
                            <InputError message={form.errors.note} />
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                className={PRIMARY_BUTTON}
                                disabled={form.processing}
                            >
                                Simpan
                            </button>
                            <Link
                                href={SupplierController.index()}
                                className={SECONDARY_BUTTON}
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </PixelPanel>
            </div>
        </>
    );
}

SupplierForm.layout = {
    breadcrumbs: [
        { title: 'Supplier', href: SupplierController.index() },
        { title: 'Formulir', href: SupplierController.index() },
    ],
};
