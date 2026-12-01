import { Head, Link, router } from '@inertiajs/react';
import InventoryOptionsController from '@/actions/App/Http/Controllers/Api/Inventory/InventoryOptionsController';
import ApiStockReceiptController from '@/actions/App/Http/Controllers/Api/Inventory/StockReceiptController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import PixelPanel from '@/components/pixel/pixel-panel';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '@/components/pixel/styles';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import InputError from '@/components/input-error';
import NativeSelect from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import type { ProductOption } from '@/types';

type Line = {
    product_id: string;
    product_unit_id: string;
    qty: string;
    cost_total: string;
};

const emptyLine = (): Line => ({
    product_id: '',
    product_unit_id: '',
    qty: '',
    cost_total: '',
});

type SupplierOption = { id: number; name: string };

/**
 * Catat barang masuk. Sejak Tahap 11B produk dan supplier aktif dari
 * `GET /api/v1/inventaris/opsi`, simpan lewat `POST /api/v1/penerimaan`.
 */
export default function PenerimaanCreate() {
    const { data, error, reload } = useApi<{
        data: { products: ProductOption[]; suppliers: SupplierOption[] };
    }>(InventoryOptionsController.url());

    if (!data) {
        return (
            <div className="max-w-4xl p-4">
                <Head title="Catat penerimaan barang" />
                {error ? (
                    <ApiErrorPanel error={error} onRetry={reload} />
                ) : (
                    <ApiLoading label="Memuat pilihan barang" />
                )}
            </div>
        );
    }

    return (
        <PenerimaanForm
            products={data.data.products}
            suppliers={data.data.suppliers}
        />
    );
}

function PenerimaanForm({
    products,
    suppliers,
}: {
    products: ProductOption[];
    suppliers: SupplierOption[];
}) {
    const form = useApiForm({
        supplier_id: '',
        supplier_name: '',
        note: '',
        occurred_at: '',
        lines: [emptyLine()] as Line[],
    });

    const err = (key: string) => form.errors[key];

    function setLine(index: number, patch: Partial<Line>) {
        form.setData(
            'lines',
            form.data.lines.map((l, i) =>
                i === index ? { ...l, ...patch } : l,
            ),
        );
    }

    function chooseProduct(index: number, productId: string) {
        const product = products.find((p) => String(p.id) === productId);
        setLine(index, {
            product_id: productId,
            // Satuan dasar ada di urutan pertama.
            product_unit_id: product ? String(product.units[0]?.id ?? '') : '',
        });
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const data = form.data;
        void form.submit('POST', ApiStockReceiptController.store.url(), {
            body: {
                ...data,
                // Supplier dipilih: nama teks bebas tidak dikirim (server menyalin nama supplier).
                supplier_id: data.supplier_id === '' ? null : data.supplier_id,
                supplier_name:
                    data.supplier_id === '' ? data.supplier_name : null,
                occurred_at: data.occurred_at || null,
                lines: data.lines.map((l) => ({
                    ...l,
                    cost_total: l.cost_total === '' ? null : l.cost_total,
                })),
            },
            onSuccess: () => router.visit(StockReceiptController.index.url()),
        });
    }

    return (
        <>
            <Head title="Catat penerimaan barang" />

            <form onSubmit={submit} className="pixel-form max-w-4xl p-4">
                <PixelPanel
                    title="Catat penerimaan barang"
                    description="Jumlah diisi dalam satuan yang dipilih (misalnya 2 dus); sistem mengubahnya ke satuan dasar."
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="supplier_id">
                                Supplier (opsional)
                            </Label>
                            <NativeSelect
                                id="supplier_id"
                                value={form.data.supplier_id}
                                onChange={(e) =>
                                    form.setData('supplier_id', e.target.value)
                                }
                            >
                                <option value="">
                                    Tanpa supplier terdaftar
                                </option>
                                {suppliers.map((s) => (
                                    <option key={s.id} value={String(s.id)}>
                                        {s.name}
                                    </option>
                                ))}
                            </NativeSelect>
                            <InputError message={form.errors.supplier_id} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="supplier">
                                atau tulis nama pemasok
                            </Label>
                            <Input
                                id="supplier"
                                value={form.data.supplier_name}
                                disabled={form.data.supplier_id !== ''}
                                placeholder={
                                    form.data.supplier_id !== ''
                                        ? 'Memakai supplier yang dipilih'
                                        : 'Misalnya: Toko Pak Budi'
                                }
                                onChange={(e) =>
                                    form.setData(
                                        'supplier_name',
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError message={form.errors.supplier_name} />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="occurred_at">Tanggal terima</Label>
                            <Input
                                id="occurred_at"
                                type="datetime-local"
                                value={form.data.occurred_at}
                                onChange={(e) =>
                                    form.setData('occurred_at', e.target.value)
                                }
                            />
                            <InputError message={form.errors.occurred_at} />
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
                    </div>

                    <section className="space-y-3">
                        <InputError message={form.errors.lines} />

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead className="text-left">
                                    <tr>
                                        <th className="p-2">Produk</th>
                                        <th className="p-2">Satuan</th>
                                        <th className="p-2">Jumlah</th>
                                        <th className="p-2">
                                            Harga beli total (Rp)
                                        </th>
                                        <th className="p-2" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {form.data.lines.map((l, i) => {
                                        const product = products.find(
                                            (p) =>
                                                String(p.id) === l.product_id,
                                        );

                                        return (
                                            <tr key={i} className="align-top">
                                                <td className="p-2">
                                                    <NativeSelect
                                                        aria-label="Produk"
                                                        value={l.product_id}
                                                        onChange={(e) =>
                                                            chooseProduct(
                                                                i,
                                                                e.target.value,
                                                            )
                                                        }
                                                    >
                                                        <option value="">
                                                            Pilih produk
                                                        </option>
                                                        {products.map((p) => (
                                                            <option
                                                                key={p.id}
                                                                value={p.id}
                                                            >
                                                                {p.sku} ·{' '}
                                                                {p.name}
                                                            </option>
                                                        ))}
                                                    </NativeSelect>
                                                    <InputError
                                                        message={err(
                                                            `lines.${i}.product_id`,
                                                        )}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <NativeSelect
                                                        aria-label="Satuan"
                                                        value={
                                                            l.product_unit_id
                                                        }
                                                        onChange={(e) =>
                                                            setLine(i, {
                                                                product_unit_id:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    >
                                                        {(
                                                            product?.units ?? []
                                                        ).map((u) => (
                                                            <option
                                                                key={u.id}
                                                                value={u.id}
                                                            >
                                                                {u.name}
                                                                {u.conversion >
                                                                1
                                                                    ? ` (isi ${u.conversion})`
                                                                    : ''}
                                                            </option>
                                                        ))}
                                                    </NativeSelect>
                                                    <InputError
                                                        message={err(
                                                            `lines.${i}.product_unit_id`,
                                                        )}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        min={1}
                                                        className="w-28"
                                                        aria-label="Jumlah"
                                                        value={l.qty}
                                                        onChange={(e) =>
                                                            setLine(i, {
                                                                qty: e.target
                                                                    .value,
                                                            })
                                                        }
                                                    />
                                                    <InputError
                                                        message={err(
                                                            `lines.${i}.qty`,
                                                        )}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        className="w-40"
                                                        aria-label="Harga beli total"
                                                        value={l.cost_total}
                                                        onChange={(e) =>
                                                            setLine(i, {
                                                                cost_total:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                    <InputError
                                                        message={err(
                                                            `lines.${i}.cost_total`,
                                                        )}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={
                                                            form.data.lines
                                                                .length === 1
                                                        }
                                                        onClick={() =>
                                                            form.setData(
                                                                'lines',
                                                                form.data.lines.filter(
                                                                    (_, j) =>
                                                                        j !== i,
                                                                ),
                                                            )
                                                        }
                                                    >
                                                        Hapus
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <button
                            type="button"
                            className={SECONDARY_BUTTON}
                            onClick={() =>
                                form.setData('lines', [
                                    ...form.data.lines,
                                    emptyLine(),
                                ])
                            }
                        >
                            Tambah baris
                        </button>
                    </section>

                    <div className="flex items-center gap-3">
                        <button
                            className={PRIMARY_BUTTON}
                            disabled={form.processing}
                        >
                            Simpan penerimaan
                        </button>
                        <Link
                            href={StockReceiptController.index()}
                            className={SECONDARY_BUTTON}
                        >
                            Batal
                        </Link>
                    </div>
                </PixelPanel>
            </form>
        </>
    );
}

PenerimaanCreate.layout = {
    breadcrumbs: [
        { title: 'Penerimaan barang', href: StockReceiptController.index() },
        { title: 'Baru', href: StockReceiptController.create() },
    ],
};
