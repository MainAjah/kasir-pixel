import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import InventoryOptionsController from '@/actions/App/Http/Controllers/Api/Inventory/InventoryOptionsController';
import ApiProductController from '@/actions/App/Http/Controllers/Api/Inventory/ProductController';
import ProductImageController from '@/actions/App/Http/Controllers/Api/Inventory/ProductImageController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockAdjustmentController from '@/actions/App/Http/Controllers/Inventory/StockAdjustmentController';
import StockCardController from '@/actions/App/Http/Controllers/Inventory/StockCardController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdCheckbox from '@/components/hd2d/halaman/checkbox';
import { HdFormErrors, HdSelect } from '@/components/hd2d/halaman/form';
import HdTable, { HdTh } from '@/components/hd2d/halaman/table';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { productIcon, productIconSource } from '@/components/hd2d/product-icon';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { toFormData } from '@/lib/api';

type UnitRow = {
    id: number | null;
    name: string;
    conversion: number | string;
    sell_price: number | string;
    barcode: string;
    is_base: boolean;
    in_use?: boolean;
};

type ProductData = {
    id: number;
    sku: string;
    name: string;
    category_id: number | null;
    min_stock: number;
    is_active: boolean;
    image_url: string | null;
    has_movements: boolean;
    units: (Omit<UnitRow, 'barcode'> & { barcode: string | null })[];
};

type Category = { id: number; name: string };

const IMAGE_TYPES = 'image/png,image/webp,image/gif,image/jpeg';

const ICON_SOURCE_TEXT = {
    ikon: 'Ikon HD-2D (nama cocok)',
    unggahan: 'Gambar unggahan',
    peti: 'Peti kayu (tanpa ikon dan gambar)',
} as const;

const ICON_HELP =
    'Tampil di kasir dan tabel barang. Nama yang cocok dengan ikon HD-2D (mis. Air mineral, Indomie, Susu UHT) memakai ikon itu; selain itu gambar unggahan, lalu peti kayu. Pakai PNG berlatar transparan, paling besar 2 MB.';

/**
 * Pratinjau ikon barang (Tahap H): sama dengan yang tampil di kasir dan tabel
 * (`productIcon`), mengikuti nama yang sedang diketik. Ikon HD-2D 20×20
 * tampil tepat 4× (80 px). Nama barang sudah tertulis di isian, jadi alt
 * kosong; asal ikon ditulis di bawahnya.
 */
function ImagePreview({
    name,
    imageUrl,
}: {
    name: string;
    imageUrl: string | null;
}) {
    const product = { name, image_url: imageUrl };
    const source = productIconSource(product);

    return (
        <figure className="hd-pratinjau">
            <div className="hd-pratinjau-gambar" data-asal={source}>
                <img src={productIcon(product)} alt="" />
            </div>
            <figcaption className="hd-pratinjau__asal">
                {ICON_SOURCE_TEXT[source]}
            </figcaption>
        </figure>
    );
}

/** Gambar unggahan ada, tetapi kalah oleh ikon HD-2D yang cocok dengan nama. */
function UploadShadowed({
    name,
    imageUrl,
}: {
    name: string;
    imageUrl: string | null;
}) {
    if (
        !imageUrl ||
        productIconSource({ name, image_url: imageUrl }) !== 'ikon'
    ) {
        return null;
    }

    return (
        <p className="hd-pesan">
            Gambar unggahan tetap tersimpan, tetapi kasir memakai ikon HD-2D
            karena namanya cocok.
        </p>
    );
}

/**
 * Gambar barang untuk kartu kasir. Disimpan terpisah dari form
 * utama (unggah langsung), jadi data produk dan satuan tidak ikut terkirim.
 */
function ProductImageSection({
    product,
    name,
    onChange,
}: {
    product: ProductData;
    /** Nama yang sedang diketik (pratinjau mengikutinya). */
    name: string;
    onChange: (imageUrl: string | null) => void;
}) {
    const form = useApiForm<{ image: File | null }>({ image: null });
    const remove = useApiForm({});
    const [inputKey, setInputKey] = useState(0);

    return (
        <section className="hd-formulir__bagian" aria-labelledby="judul-gambar">
            <h3 id="judul-gambar" className="hd-formulir__judul">
                Gambar barang
            </h3>
            <p className="hd-pesan">{ICON_HELP}</p>
            <div className="flex flex-wrap items-start gap-4">
                <ImagePreview name={name} imageUrl={product.image_url} />
                <div className="grid min-w-0 flex-1 gap-2">
                    <UploadShadowed name={name} imageUrl={product.image_url} />
                    <HdInput
                        key={inputKey}
                        label="Pilih gambar barang"
                        hideLabel
                        type="file"
                        accept={IMAGE_TYPES}
                        error={form.errors.image}
                        onChange={(e) =>
                            form.setData('image', e.target.files?.[0] ?? null)
                        }
                    />
                    <div className="flex flex-wrap gap-2">
                        <HdButton
                            size="kecil"
                            disabled={
                                form.processing || form.data.image === null
                            }
                            onClick={() =>
                                form.submit<{
                                    data: { image_url: string | null };
                                }>(
                                    'POST',
                                    ProductImageController.store.url(
                                        product.id,
                                    ),
                                    {
                                        body: toFormData(form.data),
                                        onSuccess: (body) => {
                                            form.reset();
                                            setInputKey((k) => k + 1);
                                            onChange(body.data.image_url);
                                        },
                                    },
                                )
                            }
                        >
                            Unggah gambar
                        </HdButton>
                        {product.image_url && (
                            <HdButton
                                variant="sekunder"
                                size="kecil"
                                disabled={remove.processing}
                                onClick={() =>
                                    remove.submit(
                                        'DELETE',
                                        ProductImageController.destroy.url(
                                            product.id,
                                        ),
                                        { onSuccess: () => onChange(null) },
                                    )
                                }
                            >
                                Lepas gambar
                            </HdButton>
                        )}
                    </div>
                    <HdFormErrors
                        errors={form.errors}
                        title="Gambar belum terunggah"
                    />
                </div>
            </div>
        </section>
    );
}

/**
 * Pemilih gambar untuk produk baru (Tahap 6D): dikirim bersama form, lalu
 * dipasang server setelah produk tersimpan. Pratinjau dari berkas lokal.
 */
function NewImagePicker({
    name,
    file,
    onChange,
    error,
}: {
    /** Nama yang sedang diketik (pratinjau mengikutinya). */
    name: string;
    file: File | null;
    onChange: (file: File | null) => void;
    error?: string;
}) {
    const [preview, setPreview] = useState<string | null>(null);
    const [inputKey, setInputKey] = useState(0);

    useEffect(() => {
        if (!file) {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return (
        <section className="hd-formulir__bagian" aria-labelledby="judul-gambar">
            <h3 id="judul-gambar" className="hd-formulir__judul">
                Gambar barang
            </h3>
            <p className="hd-pesan">Opsional. {ICON_HELP}</p>
            <div className="flex flex-wrap items-start gap-4">
                <ImagePreview name={name} imageUrl={preview} />
                <div className="grid min-w-0 flex-1 gap-2">
                    <UploadShadowed name={name} imageUrl={preview} />
                    <HdInput
                        key={inputKey}
                        label="Pilih gambar barang"
                        hideLabel
                        type="file"
                        accept={IMAGE_TYPES}
                        error={error}
                        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                    />
                    {file && (
                        <HdButton
                            variant="sekunder"
                            size="kecil"
                            className="justify-self-start"
                            onClick={() => {
                                onChange(null);
                                setInputKey((k) => k + 1);
                            }}
                        >
                            Batal pilih gambar
                        </HdButton>
                    )}
                </div>
            </div>
        </section>
    );
}

const emptyUnit = (isBase: boolean): UnitRow => ({
    id: null,
    name: isBase ? 'pcs' : '',
    conversion: isBase ? 1 : '',
    sell_price: '',
    barcode: '',
    is_base: isBase,
});

/**
 * Formulir tambah dan ubah produk. Sejak Tahap 11B halaman ini kerangka:
 * kategori dari `GET /api/v1/inventaris/opsi`, isi produk dari
 * `GET /api/v1/inventaris/produk/{id}`, dan simpan lewat REST API.
 * Tahap B6: tampilan HD-2D; isian tiap satuan kini berlabel nomor barisnya.
 */
export default function ProdukForm({
    productId,
}: {
    productId: number | null;
}) {
    const title = productId ? 'Ubah produk' : 'Produk baru';
    const options = useApi<{ data: { categories: Category[] } }>(
        InventoryOptionsController.url(),
    );
    const loaded = useApi<{ data: ProductData } | null>(
        productId ? ApiProductController.show.url(productId) : null,
    );
    // Hasil simpan terakhir (satuan baru sudah ber-id) menggantikan isi awal.
    const [saved, setSaved] = useState<ProductData | null>(null);
    const product = productId ? (saved ?? loaded.data?.data ?? null) : null;
    const categories = options.data?.data.categories ?? null;
    const error = options.error ?? (productId ? loaded.error : null);

    if (error) {
        return (
            <>
                <Head title={title} />
                <HdApiError
                    error={error}
                    onRetry={() => {
                        options.reload();
                        loaded.reload();
                    }}
                />
            </>
        );
    }

    if (!categories || (productId && !product)) {
        return (
            <>
                <Head title={title} />
                <HdApiLoading label="Memuat formulir produk" />
            </>
        );
    }

    return (
        <ProductFormBody
            key={product ? product.units.map((u) => u.id).join('-') : 'baru'}
            product={product}
            categories={categories}
            onSaved={setSaved}
        />
    );
}

function ProductFormBody({
    product,
    categories,
    onSaved,
}: {
    product: ProductData | null;
    categories: Category[];
    onSaved: (product: ProductData) => void;
}) {
    const [imageUrl, setImageUrl] = useState(product?.image_url ?? null);
    const form = useApiForm({
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        category_id: product?.category_id ? String(product.category_id) : '',
        min_stock: product?.min_stock ?? 0,
        is_active: product?.is_active ?? true,
        units: (product?.units.map((u) => ({
            ...u,
            barcode: u.barcode ?? '',
        })) ?? [emptyUnit(true)]) as UnitRow[],
        // Tahap 6D: gambar bisa dipilih langsung saat menambah produk.
        image: null as File | null,
    });

    const locked = product?.has_movements ?? false;
    const err = (key: string) => form.errors[key];

    function setUnit(index: number, patch: Partial<UnitRow>) {
        form.setData(
            'units',
            form.data.units.map((u, i) =>
                i === index ? { ...u, ...patch } : u,
            ),
        );
    }

    function chooseBase(index: number) {
        form.setData(
            'units',
            form.data.units.map((u, i) =>
                i === index
                    ? { ...u, is_base: true, conversion: 1 }
                    : { ...u, is_base: false },
            ),
        );
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const { image, ...data } = form.data;
        const payload = { ...data, category_id: data.category_id || null };

        if (product) {
            // Saat mengubah, gambar lewat bagian "Gambar barang" tersendiri.
            void form.submit<{ data: ProductData }>(
                'PUT',
                ApiProductController.update.url(product.id),
                { body: payload, onSuccess: (body) => onSaved(body.data) },
            );

            return;
        }

        void form.submit<{ data: ProductData }>(
            'POST',
            ApiProductController.store.url(),
            {
                // Tahap 6D: gambar ikut dikirim (multipart) bila dipilih.
                body: image ? toFormData({ ...payload, image }) : payload,
                onSuccess: (body) =>
                    router.visit(ProductController.edit.url(body.data.id)),
            },
        );
    }

    return (
        <>
            <Head title={product ? 'Ubah produk' : 'Produk baru'} />

            <HdPanel
                className="max-w-4xl"
                title={product ? `Ubah ${product.name}` : 'Produk baru'}
                description="Stok tidak diisi di sini: gunakan Penerimaan barang atau Koreksi stok."
                actions={
                    product && (
                        <div className="flex flex-wrap gap-2">
                            <Link
                                className="hd-tombol hd-tombol--sekunder"
                                href={StockCardController.show(product.id)}
                            >
                                Kartu stok
                            </Link>
                            <Link
                                className="hd-tombol hd-tombol--sekunder"
                                href={StockAdjustmentController.create({
                                    query: { produk: product.id },
                                })}
                            >
                                Koreksi stok
                            </Link>
                        </div>
                    )
                }
            >
                <form onSubmit={submit} className="hd-formulir">
                    <div className="hd-formulir__baris">
                        <HdInput
                            id="sku"
                            label="SKU"
                            value={form.data.sku}
                            error={form.errors.sku}
                            onChange={(e) =>
                                form.setData('sku', e.target.value)
                            }
                        />
                        <HdInput
                            id="name"
                            label="Nama"
                            value={form.data.name}
                            error={form.errors.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                        <HdSelect
                            id="category"
                            label="Kategori"
                            value={form.data.category_id}
                            error={form.errors.category_id}
                            onChange={(e) =>
                                form.setData('category_id', e.target.value)
                            }
                        >
                            <option value="">Tanpa kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </HdSelect>
                        <HdInput
                            id="min_stock"
                            label="Stok minimum (satuan dasar)"
                            type="number"
                            min={0}
                            numeric
                            value={form.data.min_stock}
                            error={form.errors.min_stock}
                            onChange={(e) =>
                                form.setData(
                                    'min_stock',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </div>

                    <HdCheckbox
                        label="Aktif (muncul di kasir)"
                        className="justify-self-start"
                        checked={form.data.is_active}
                        onChange={(e) =>
                            form.setData('is_active', e.target.checked)
                        }
                    />

                    {product ? (
                        <ProductImageSection
                            product={{ ...product, image_url: imageUrl }}
                            name={form.data.name}
                            onChange={setImageUrl}
                        />
                    ) : (
                        <NewImagePicker
                            name={form.data.name}
                            file={form.data.image}
                            onChange={(file) => form.setData('image', file)}
                            error={form.errors.image}
                        />
                    )}

                    <section
                        className="hd-formulir__bagian"
                        aria-labelledby="judul-satuan"
                    >
                        <h3 id="judul-satuan" className="hd-formulir__judul">
                            Satuan
                        </h3>
                        <p className="hd-pesan">
                            Satu satuan dasar berisi 1. Satuan lain berisi
                            jumlah satuan dasar (dus = 24 pcs). Isi satuan yang
                            sudah dipakai di mutasi tidak bisa diubah, dan
                            satuan dasar tidak bisa diganti setelah ada mutasi.
                        </p>
                        {form.errors.units && (
                            <p className="hd-pesan hd-pesan--galat">
                                {form.errors.units}
                            </p>
                        )}

                        <HdTable
                            caption="Satuan produk"
                            className="hd-tabel-isian"
                        >
                            <thead>
                                <tr>
                                    <HdTh align="tengah">Dasar</HdTh>
                                    <HdTh>Nama</HdTh>
                                    <HdTh align="kanan">Isi</HdTh>
                                    <HdTh align="kanan">Harga jual (Rp)</HdTh>
                                    <HdTh>Barcode</HdTh>
                                    <HdTh>
                                        <span className="sr-only">Aksi</span>
                                    </HdTh>
                                </tr>
                            </thead>
                            <tbody>
                                {form.data.units.map((u, i) => {
                                    const row = i + 1;

                                    return (
                                        <tr key={u.id ?? `baru-${i}`}>
                                            <td className="hd-tabel__tengah">
                                                <input
                                                    type="radio"
                                                    name="base"
                                                    className="hd-radio mx-auto mt-2.5"
                                                    aria-label={`Satuan dasar baris ${row}`}
                                                    checked={u.is_base}
                                                    disabled={locked}
                                                    onChange={() =>
                                                        chooseBase(i)
                                                    }
                                                />
                                            </td>
                                            <td className="min-w-36">
                                                <HdInput
                                                    label={`Nama satuan baris ${row}`}
                                                    hideLabel
                                                    value={u.name}
                                                    error={err(
                                                        `units.${i}.name`,
                                                    )}
                                                    onChange={(e) =>
                                                        setUnit(i, {
                                                            name: e.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <HdInput
                                                    label={`Isi satuan baris ${row}`}
                                                    hideLabel
                                                    type="number"
                                                    min={1}
                                                    numeric
                                                    className="w-24"
                                                    value={u.conversion}
                                                    disabled={
                                                        u.is_base || u.in_use
                                                    }
                                                    error={err(
                                                        `units.${i}.conversion`,
                                                    )}
                                                    onChange={(e) =>
                                                        setUnit(i, {
                                                            conversion:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <HdInput
                                                    label={`Harga jual baris ${row}`}
                                                    hideLabel
                                                    type="number"
                                                    min={0}
                                                    numeric
                                                    leading="Rp"
                                                    className="w-40"
                                                    value={u.sell_price}
                                                    error={err(
                                                        `units.${i}.sell_price`,
                                                    )}
                                                    onChange={(e) =>
                                                        setUnit(i, {
                                                            sell_price:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td className="min-w-40">
                                                <HdInput
                                                    label={`Barcode baris ${row}`}
                                                    hideLabel
                                                    value={u.barcode}
                                                    error={err(
                                                        `units.${i}.barcode`,
                                                    )}
                                                    onChange={(e) =>
                                                        setUnit(i, {
                                                            barcode:
                                                                e.target.value,
                                                        })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <HdButton
                                                    variant="sekunder"
                                                    size="kecil"
                                                    aria-label={`Hapus satuan baris ${row}`}
                                                    disabled={
                                                        form.data.units
                                                            .length === 1 ||
                                                        u.in_use ||
                                                        (u.is_base && locked)
                                                    }
                                                    onClick={() =>
                                                        form.setData(
                                                            'units',
                                                            form.data.units.filter(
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
                                size="kecil"
                                onClick={() =>
                                    form.setData('units', [
                                        ...form.data.units,
                                        emptyUnit(false),
                                    ])
                                }
                            >
                                Tambah satuan
                            </HdButton>
                        </div>
                    </section>

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-formulir__kaki">
                        <HdButton submit disabled={form.processing}>
                            Simpan
                        </HdButton>
                        <Link
                            href={ProductController.index()}
                            className="hd-tombol hd-tombol--sekunder"
                        >
                            Kembali
                        </Link>
                    </div>
                </form>
            </HdPanel>
        </>
    );
}

ProdukForm.layout = hdPageLayout([
    { title: 'Produk', href: ProductController.index() },
    { title: 'Formulir', href: ProductController.index() },
]);
