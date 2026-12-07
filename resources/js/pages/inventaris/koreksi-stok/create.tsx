import { Head, Link, router, usePage } from '@inertiajs/react';
import InventoryOptionsController from '@/actions/App/Http/Controllers/Api/Inventory/InventoryOptionsController';
import ApiStockAdjustmentController from '@/actions/App/Http/Controllers/Api/Inventory/StockAdjustmentController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockAdjustmentController from '@/actions/App/Http/Controllers/Inventory/StockAdjustmentController';
import StockCardController from '@/actions/App/Http/Controllers/Inventory/StockCardController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors, HdSelect } from '@/components/hd2d/halaman/form';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { pageQuery } from '@/lib/api';
import type { ProductOption } from '@/types';

/**
 * Penyesuaian stok: saldo awal, koreksi tambah, atau koreksi kurang. Sejak
 * Tahap 11B pilihan produk dari `GET /api/v1/inventaris/opsi`, produk terpilih
 * dari `?produk=` di alamat halaman, dan simpan lewat `POST /api/v1/koreksi-stok`.
 * Tahap B6: tampilan HD-2D; isi dan aturan form tidak berubah.
 */
export default function KoreksiStokCreate() {
    const page = usePage();
    const selected = Number(pageQuery(page.url).produk) || null;
    const { data, error, reload } = useApi<{
        data: { products: ProductOption[] };
    }>(InventoryOptionsController.url());

    if (!data) {
        return (
            <>
                <Head title="Koreksi stok" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat pilihan produk" />
                )}
            </>
        );
    }

    return (
        <KoreksiStokForm
            products={data.data.products}
            selectedProductId={selected}
        />
    );
}

function KoreksiStokForm({
    products,
    selectedProductId,
}: {
    products: ProductOption[];
    selectedProductId: number | null;
}) {
    const initial = products.find((p) => p.id === selectedProductId);

    const form = useApiForm({
        product_id: initial ? String(initial.id) : '',
        product_unit_id: initial ? String(initial.units[0]?.id ?? '') : '',
        kind: 'decrease',
        qty: '',
        note: '',
        cost_total: '',
    });

    const product = products.find((p) => String(p.id) === form.data.product_id);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const data = form.data;
        void form.submit('POST', ApiStockAdjustmentController.store.url(), {
            body: {
                ...data,
                cost_total:
                    data.kind === 'opening' && data.cost_total !== ''
                        ? data.cost_total
                        : null,
            },
            onSuccess: () =>
                router.visit(
                    StockCardController.show.url(Number(data.product_id)),
                ),
        });
    }

    return (
        <>
            <Head title="Koreksi stok" />

            <div className="flex flex-wrap items-end justify-between gap-4">
                <HdPanel
                    className="w-full max-w-xl"
                    title="Penyesuaian stok"
                    description="Mutasi baru ditambahkan ke ledger; baris lama tidak diubah. Saldo tidak boleh menjadi minus."
                >
                    <form onSubmit={submit} className="hd-formulir">
                        <HdSelect
                            id="product"
                            label="Produk"
                            value={form.data.product_id}
                            error={form.errors.product_id}
                            onChange={(e) => {
                                const p = products.find(
                                    (x) => String(x.id) === e.target.value,
                                );
                                form.setAll((d) => ({
                                    ...d,
                                    product_id: e.target.value,
                                    product_unit_id: p
                                        ? String(p.units[0]?.id ?? '')
                                        : '',
                                }));
                            }}
                        >
                            <option value="">Pilih produk</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.sku} · {p.name}
                                </option>
                            ))}
                        </HdSelect>

                        <HdSelect
                            id="kind"
                            label="Jenis"
                            value={form.data.kind}
                            error={form.errors.kind}
                            onChange={(e) =>
                                form.setData('kind', e.target.value)
                            }
                        >
                            <option value="decrease">
                                Koreksi kurang (rusak, hilang)
                            </option>
                            <option value="increase">
                                Koreksi tambah (selisih lebih)
                            </option>
                            <option value="opening">
                                Saldo awal (hanya produk tanpa mutasi)
                            </option>
                        </HdSelect>

                        <div className="hd-formulir__baris">
                            <HdInput
                                id="qty"
                                label="Jumlah"
                                type="number"
                                min={1}
                                numeric
                                value={form.data.qty}
                                error={form.errors.qty}
                                onChange={(e) =>
                                    form.setData('qty', e.target.value)
                                }
                            />
                            <HdSelect
                                id="unit"
                                label="Satuan"
                                value={form.data.product_unit_id}
                                error={form.errors.product_unit_id}
                                onChange={(e) =>
                                    form.setData(
                                        'product_unit_id',
                                        e.target.value,
                                    )
                                }
                            >
                                {(product?.units ?? []).map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                        {u.conversion > 1
                                            ? ` (isi ${u.conversion})`
                                            : ''}
                                    </option>
                                ))}
                            </HdSelect>
                        </div>

                        {form.data.kind === 'opening' && (
                            <HdInput
                                id="cost"
                                label="Harga beli total (Rp, opsional)"
                                type="number"
                                min={0}
                                numeric
                                leading="Rp"
                                value={form.data.cost_total}
                                error={form.errors.cost_total}
                                onChange={(e) =>
                                    form.setData('cost_total', e.target.value)
                                }
                            />
                        )}

                        <HdInput
                            id="note"
                            label={`Alasan${form.data.kind === 'opening' ? ' (opsional)' : ''}`}
                            value={form.data.note}
                            error={form.errors.note}
                            onChange={(e) =>
                                form.setData('note', e.target.value)
                            }
                        />

                        <HdFormErrors errors={form.errors} />

                        <div className="hd-formulir__kaki">
                            <HdButton submit disabled={form.processing}>
                                Simpan
                            </HdButton>
                            <Link
                                href={ProductController.index()}
                                className="hd-tombol hd-tombol--sekunder"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </HdPanel>
                <HdGuardCorner post="inventaris" />
            </div>
        </>
    );
}

KoreksiStokCreate.layout = hdPageLayout([
    { title: 'Produk', href: ProductController.index() },
    { title: 'Penyesuaian stok', href: StockAdjustmentController.create() },
]);
