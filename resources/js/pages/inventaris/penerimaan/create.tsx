import { Head, Link, router } from '@inertiajs/react';
import InventoryOptionsController from '@/actions/App/Http/Controllers/Api/Inventory/InventoryOptionsController';
import ApiStockReceiptController from '@/actions/App/Http/Controllers/Api/Inventory/StockReceiptController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors, HdSelect } from '@/components/hd2d/halaman/form';
import HdTable, { HdTh } from '@/components/hd2d/halaman/table';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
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
 * Tahap B6: tampilan HD-2D; isian tiap baris kini berlabel nomor barisnya.
 */
export default function PenerimaanCreate() {
    const { data, error, reload } = useApi<{
        data: { products: ProductOption[]; suppliers: SupplierOption[] };
    }>(InventoryOptionsController.url());

    if (!data) {
        return (
            <>
                <Head title="Catat penerimaan barang" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat pilihan barang" />
                )}
            </>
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

            <HdPanel
                className="max-w-4xl"
                title="Catat penerimaan barang"
                description="Jumlah diisi dalam satuan yang dipilih (misalnya 2 dus); sistem mengubahnya ke satuan dasar."
            >
                <form onSubmit={submit} className="hd-formulir">
                    <div className="hd-formulir__baris">
                        <HdSelect
                            id="supplier_id"
                            label="Supplier (opsional)"
                            value={form.data.supplier_id}
                            error={form.errors.supplier_id}
                            onChange={(e) =>
                                form.setData('supplier_id', e.target.value)
                            }
                        >
                            <option value="">Tanpa supplier terdaftar</option>
                            {suppliers.map((s) => (
                                <option key={s.id} value={String(s.id)}>
                                    {s.name}
                                </option>
                            ))}
                        </HdSelect>
                        <HdInput
                            id="supplier"
                            label="atau tulis nama pemasok"
                            value={form.data.supplier_name}
                            disabled={form.data.supplier_id !== ''}
                            placeholder={
                                form.data.supplier_id !== ''
                                    ? 'Memakai supplier yang dipilih'
                                    : 'Misalnya: Toko Pak Budi'
                            }
                            error={form.errors.supplier_name}
                            onChange={(e) =>
                                form.setData('supplier_name', e.target.value)
                            }
                        />
                    </div>

                    <div className="hd-formulir__baris">
                        <HdInput
                            id="occurred_at"
                            label="Tanggal terima"
                            type="datetime-local"
                            value={form.data.occurred_at}
                            error={form.errors.occurred_at}
                            onChange={(e) =>
                                form.setData('occurred_at', e.target.value)
                            }
                        />
                        <HdInput
                            id="note"
                            label="Catatan"
                            value={form.data.note}
                            error={form.errors.note}
                            onChange={(e) =>
                                form.setData('note', e.target.value)
                            }
                        />
                    </div>

                    <section
                        className="hd-formulir__bagian"
                        aria-labelledby="judul-baris"
                    >
                        <h3 id="judul-baris" className="hd-formulir__judul">
                            Barang yang diterima
                        </h3>
                        {form.errors.lines && (
                            <p className="hd-pesan hd-pesan--galat">
                                {form.errors.lines}
                            </p>
                        )}

                        <HdTable
                            caption="Barang yang diterima"
                            className="hd-tabel-isian"
                        >
                            <thead>
                                <tr>
                                    <HdTh>Produk</HdTh>
                                    <HdTh>Satuan</HdTh>
                                    <HdTh align="kanan">Jumlah</HdTh>
                                    <HdTh align="kanan">
                                        Harga beli total (Rp)
                                    </HdTh>
                                    <HdTh>
                                        <span className="sr-only">Aksi</span>
                                    </HdTh>
                                </tr>
                            </thead>
                            <tbody>
                                {form.data.lines.map((l, i) => {
                                    const product = products.find(
                                        (p) => String(p.id) === l.product_id,
                                    );
                                    const row = i + 1;

                                    return (
                                        <tr key={i}>
                                            <td className="min-w-56">
                                                <HdSelect
                                                    label={`Produk baris ${row}`}
                                                    hideLabel
                                                    value={l.product_id}
                                                    error={err(
                                                        `lines.${i}.product_id`,
                                                    )}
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
                                                            {p.sku} · {p.name}
                                                        </option>
                                                    ))}
                                                </HdSelect>
                                            </td>
                                            <td className="min-w-36">
                                                <HdSelect
                                                    label={`Satuan baris ${row}`}
                                                    hideLabel
                                                    value={l.product_unit_id}
                                                    error={err(
                                                        `lines.${i}.product_unit_id`,
                                                    )}
                                                    onChange={(e) =>
                                                        setLine(i, {
                                                            product_unit_id:
                                                                e.target.value,
                                                        })
                                                    }
                                                >
                                                    {(product?.units ?? []).map(
                                                        (u) => (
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
                                                        ),
                                                    )}
                                                </HdSelect>
                                            </td>
                                            <td>
                                                <HdInput
                                                    label={`Jumlah baris ${row}`}
                                                    hideLabel
                                                    type="number"
                                                    min={1}
                                                    numeric
                                                    className="w-28"
                                                    value={l.qty}
                                                    error={err(
                                                        `lines.${i}.qty`,
                                                    )}
                                                    onChange={(e) =>
                                                        setLine(i, {
                                                            qty: e.target.value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <HdInput
                                                    label={`Harga beli total baris ${row}`}
                                                    hideLabel
                                                    type="number"
                                                    min={0}
                                                    numeric
                                                    leading="Rp"
                                                    className="w-44"
                                                    value={l.cost_total}
                                                    error={err(
                                                        `lines.${i}.cost_total`,
                                                    )}
                                                    onChange={(e) =>
                                                        setLine(i, {
                                                            cost_total:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <HdButton
                                                    variant="sekunder"
                                                    size="kecil"
                                                    aria-label={`Hapus baris ${row}`}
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
                                                </HdButton>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </HdTable>

                        <div>
                            <HdButton
                                variant="sekunder"
                                onClick={() =>
                                    form.setData('lines', [
                                        ...form.data.lines,
                                        emptyLine(),
                                    ])
                                }
                            >
                                Tambah baris
                            </HdButton>
                        </div>
                    </section>

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-formulir__kaki">
                        <HdButton submit disabled={form.processing}>
                            Simpan penerimaan
                        </HdButton>
                        <Link
                            href={StockReceiptController.index()}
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

PenerimaanCreate.layout = hdPageLayout([
    { title: 'Penerimaan barang', href: StockReceiptController.index() },
    { title: 'Baru', href: StockReceiptController.create() },
]);
