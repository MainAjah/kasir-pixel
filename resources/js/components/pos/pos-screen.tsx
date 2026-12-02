import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import LookupController from '@/actions/App/Http/Controllers/Api/Pos/LookupController';
import KasirCart from '@/components/hd2d/kasir/cart';
import KasirProductList from '@/components/hd2d/kasir/product-list';
import { KASIR_LINES, decideEnter } from '@/components/hd2d/kasir-logic';
import type { KasirLine, KasirRow } from '@/components/hd2d/kasir-logic';
import { checkout } from '@/lib/checkout';
import { emitStoreEvent } from '@/lib/store-events';
import type { MemberHit } from '@/types';
import { cartCount, filterCatalog } from './catalog';
import type { CartLine, CatalogProduct, UnitHit } from './catalog';

export type { PosShift } from './catalog';

async function getJson<T>(url: string): Promise<{ ok: boolean; data: T }> {
    const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
    });

    return { ok: res.ok, data: (await res.json()) as T };
}

/**
 * Layar jual kasir (Tahap 5E-1, tampilan HD-2D sejak Tahap B4): daftar barang
 * di atas, keranjang dan pembayaran di bawah, di dalam panel kerja halaman
 * kasir. Logika jual tidak berubah: yang dikirim hanya satuan dan jumlah,
 * harga dihitung ulang server. Tahap 10: bayar lewat REST API
 * (POST /api/v1/penjualan); bila satu barang gagal, seluruh transaksi
 * dibatalkan dan baris barang itu ditandai. Kabar untuk kasir (tambah, habis,
 * tidak ditemukan) lewat dialog penjaga toko (`say`), yang juga diumumkan ke
 * pembaca layar.
 */
export default function PosScreen({
    cashier,
    catalog,
    say,
}: {
    cashier: { id: number; name: string };
    catalog: CatalogProduct[];
    say: (line: KasirLine) => void;
}) {
    const [cart, setCart] = useState<CartLine[]>([]);
    const [query, setQuery] = useState('');
    const [tab, setTab] = useState('Semua');
    const [tendered, setTendered] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [paying, setPaying] = useState(false);
    const [member, setMember] = useState<MemberHit | null>(null);
    // Produk yang membuat checkout terakhir gagal (409), untuk menandai barisnya.
    const [failedProductId, setFailedProductId] = useState<number | null>(null);

    const scanRef = useRef<HTMLInputElement>(null);
    const cartEmptyRef = useRef(true);

    const total = cart.reduce((sum, l) => sum + l.qty * l.price, 0);
    const count = cartCount(cart);
    const change = (Number(tendered) || 0) - total;
    const canPay = cart.length > 0 && total > 0 && change >= 0 && !paying;

    useEffect(() => {
        cartEmptyRef.current = cart.length === 0;
    }, [cart]);

    // preventScroll: kembali siap untuk scanner tanpa menggulir layar ke kolom
    // cari (revisi pemilik: setelah klik barang, layar tetap di tempatnya).
    const focusScan = useCallback(
        () => scanRef.current?.focus({ preventScroll: true }),
        [],
    );

    // Kolom cari/scan selalu fokus: saat dibuka, setelah klik di area kosong
    // atau tab kategori, dan saat scanner mulai mengetik ketika fokus sedang
    // tidak di kolom isian mana pun.
    useEffect(() => {
        focusScan();

        const isField = (el: Element | null) =>
            !!el && /^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(el.tagName);

        const onKeyDown = (e: KeyboardEvent) => {
            if (
                !isField(document.activeElement) &&
                e.key.length === 1 &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey
            ) {
                focusScan();
            }
        };
        const onClick = (e: MouseEvent) => {
            const target = e.target as Element | null;

            // Tab kategori tetap tombol, tetapi setelah diklik scanner harus
            // langsung bisa mengetik lagi (sama dengan tab lama).
            if (
                !target?.closest('input, select, textarea, button, a') ||
                target.closest('[role="tab"]')
            ) {
                focusScan();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('click', onClick);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('click', onClick);
        };
    }, [focusScan]);

    function addUnit(unit: UnitHit, qty = 1) {
        if (cartEmptyRef.current) {
            emitStoreEvent('sale.opened', { cashier: cashier.name });
            cartEmptyRef.current = false;
        }

        emitStoreEvent('item.scanned', {
            product: unit.product_name,
            unit: unit.unit_name,
            qty,
        });

        const found = cart.find(
            (l) => l.product_unit_id === unit.product_unit_id,
        );
        say(
            KASIR_LINES.tambah(
                unit,
                (found?.qty ?? 0) + qty,
                total + unit.price * qty,
            ),
        );

        setError(null);
        setFailedProductId(null);
        setCart((prev) => {
            const line = prev.find(
                (l) => l.product_unit_id === unit.product_unit_id,
            );

            return line
                ? prev.map((l) => (l === line ? { ...l, qty: l.qty + qty } : l))
                : [...prev, { ...unit, qty }];
        });
    }

    function clearQuery() {
        setQuery('');
        focusScan();
    }

    /** Klik baris: tambah satuannya, atau jelaskan bila stoknya habis. */
    function pick(row: KasirRow) {
        if (row.out) {
            say(KASIR_LINES.habis(row.product, row.unit));
        } else {
            addUnit(row.unit);
        }

        focusScan();
    }

    /**
     * Enter di kolom cari: baris pilihan panah, barcode persis dari katalog,
     * atau satu-satunya barang yang cocok. Bila tidak ada di katalog (misalnya
     * barang baru setelah halaman dibuka) atau katalog menyebut habis, tanya
     * server seperti scan biasa.
     */
    async function submitSearch(picked: KasirRow | null) {
        const action = decideEnter({ catalog, query, tab, picked });

        switch (action.type) {
            case 'diam': {
                const shown = filterCatalog(catalog, query, tab).length;

                if (shown > 1) {
                    say(KASIR_LINES.beberapa(shown));
                }

                return;
            }

            case 'tambah':
                addUnit(action.unit);
                clearQuery();

                return;

            case 'habis':
                say(KASIR_LINES.habis(action.product, action.unit));

                return;

            case 'periksa':
                break;
        }

        const code = action.code;

        try {
            // Tahap 11C: GET /api/v1/kasir/barcode/{kode} menjawab { data: satuan }.
            const { ok, data } = await getJson<{
                data?: UnitHit;
                message?: string;
            }>(LookupController.barcode.url(code));

            if (ok && data.data) {
                const unit = data.data;

                if (unit.stock_units > 0) {
                    addUnit(unit);
                    setQuery('');
                } else {
                    say(
                        KASIR_LINES.habis(
                            { name: unit.product_name, stock: unit.stock_base },
                            unit,
                        ),
                    );
                }
            } else {
                say(
                    KASIR_LINES.tidakDitemukan(
                        data.message ?? `Barcode ${code} tidak ditemukan.`,
                    ),
                );
            }
        } catch {
            say(
                KASIR_LINES.tidakDitemukan(
                    'Gagal menghubungi server. Coba pindai lagi.',
                ),
            );
        }

        focusScan();
    }

    function setQty(unitId: number, qty: number) {
        setFailedProductId(null);
        setCart((prev) =>
            prev.map((l) =>
                l.product_unit_id === unitId
                    ? { ...l, qty: Math.max(1, Math.floor(qty) || 1) }
                    : l,
            ),
        );
    }

    function removeLine(unitId: number) {
        setFailedProductId(null);
        setCart((prev) => prev.filter((l) => l.product_unit_id !== unitId));
        focusScan();
    }

    function clearCart() {
        setCart([]);
        setTendered('');
        setError(null);
        setFailedProductId(null);
        say(KASIR_LINES.batal());
        focusScan();
    }

    async function pay() {
        if (!canPay) {
            return;
        }

        setPaying(true);
        setError(null);
        setFailedProductId(null);

        const result = await checkout({
            // Hanya satuan dan jumlah; harga dihitung ulang oleh server.
            items: cart.map((l) => ({
                product_unit_id: l.product_unit_id,
                qty: l.qty,
            })),
            tendered: Number(tendered) || 0,
            member_id: member?.id ?? null,
        });

        if (result.ok) {
            const { sale } = result;

            // Struk lalu kartu "Transaksi Berhasil" dan diorama, lewat flash yang
            // sama dengan alur lama (StoreEventBridge dan halaman struk).
            router.visit(sale.receipt_url, {
                onSuccess: () =>
                    router.flash('store_event', {
                        name: 'sale.completed',
                        detail: {
                            number: sale.number,
                            total: sale.total,
                            items: sale.items.map((i) => ({
                                name: i.name,
                                unit: i.unit,
                                qty: i.qty,
                            })),
                        },
                    }),
            });

            return;
        }

        // Gagal: seluruh transaksi sudah dibatalkan server, keranjang tetap utuh.
        setError(result.message);
        setFailedProductId(result.failedProductId);
        say(KASIR_LINES.bayarGagal(result.message));
        setPaying(false);
        focusScan();
    }

    return (
        <>
            <KasirProductList
                catalog={catalog}
                query={query}
                onQueryChange={setQuery}
                onSubmit={(picked) => void submitSearch(picked)}
                onPick={pick}
                onClear={clearQuery}
                inputRef={scanRef}
                tab={tab}
                onTabChange={setTab}
            />

            <KasirCart
                cart={cart}
                count={count}
                total={total}
                onQty={setQty}
                onRemove={removeLine}
                onCancel={clearCart}
                member={member}
                onMemberChange={setMember}
                tendered={tendered}
                onTenderedChange={setTendered}
                error={error}
                failedProductId={failedProductId}
                canPay={canPay}
                paying={paying}
                onPay={() => void pay()}
            />
        </>
    );
}
