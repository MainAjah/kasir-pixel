import { Head, Link, router } from '@inertiajs/react';
import ApiSupplierController from '@/actions/App/Http/Controllers/Api/Inventory/SupplierController';
import SupplierController from '@/actions/App/Http/Controllers/Inventory/SupplierController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';

type SupplierData = {
    id: number;
    name: string;
    contact: string | null;
    address: string | null;
    note: string | null;
};

/**
 * Tambah atau ubah supplier (Tahap 6B, admin). Sejak Tahap 11B isi lama dari
 * `GET /api/v1/supplier/{id}` dan simpan lewat REST API. Tahap B6: HD-2D.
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
            <>
                <Head title="Ubah supplier" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat supplier" />
                )}
            </>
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

            <HdPanel
                className="max-w-xl"
                title={supplier ? `Ubah ${supplier.name}` : 'Tambah supplier'}
                description="Nama wajib; kontak, alamat, dan catatan boleh dikosongkan."
            >
                <form
                    className="hd-formulir"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.submit(
                            supplier ? 'PUT' : 'POST',
                            supplier
                                ? ApiSupplierController.update.url(supplier.id)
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
                    <HdInput
                        id="name"
                        label="Nama"
                        autoFocus
                        value={form.data.name}
                        error={form.errors.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                    <HdInput
                        id="contact"
                        label="Kontak"
                        placeholder="Telepon atau nama orang yang dihubungi"
                        value={form.data.contact}
                        error={form.errors.contact}
                        onChange={(e) =>
                            form.setData('contact', e.target.value)
                        }
                    />
                    <HdInput
                        id="address"
                        label="Alamat"
                        value={form.data.address}
                        error={form.errors.address}
                        onChange={(e) =>
                            form.setData('address', e.target.value)
                        }
                    />
                    <HdInput
                        id="note"
                        label="Catatan"
                        value={form.data.note}
                        error={form.errors.note}
                        onChange={(e) => form.setData('note', e.target.value)}
                    />

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-formulir__kaki">
                        <HdButton submit disabled={form.processing}>
                            Simpan
                        </HdButton>
                        <Link
                            href={SupplierController.index()}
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

SupplierForm.layout = hdPageLayout([
    { title: 'Supplier', href: SupplierController.index() },
    { title: 'Formulir', href: SupplierController.index() },
]);
