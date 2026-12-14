import { usePage } from '@inertiajs/react';
import {
    useCallback,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import LookupController from '@/actions/App/Http/Controllers/Api/Pos/LookupController';
import ApiSaleController from '@/actions/App/Http/Controllers/Api/SaleController';
import KasirCart from '@/components/hd2d/kasir/cart';
import KasirConfirmDialog from '@/components/hd2d/kasir/confirm-dialog';
import KasirProductList from '@/components/hd2d/kasir/product-list';
import KasirReceipt from '@/components/hd2d/kasir/receipt';
import {
    KASIR_LINES,
    decideEnter,
    productIcon,
    receiptFromSale,
} from '@/components/hd2d/kasir-logic';
import type { KasirLine, KasirRow } from '@/components/hd2d/kasir-logic';
import { apiGet } from '@/lib/api';
import { checkout } from '@/lib/checkout';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { emitStoreEvent } from '@/lib/store-events';
import type { MemberHit } from '@/types';
import { cartCount, filterCatalog } from './catalog';
import type { CartLine, CatalogProduct, UnitHit } from './catalog';
import ReceiptPaper, { ReceiptPrintStyle } from './receipt-paper';
import type { Receipt } from './receipt-paper';

export type { PosShift } from './catalog';

/** Nota lengkap dari `GET /api/v1/penjualan/{id}` (hanya yang dipakai struk). */
type ApiSale = {
    created_at: string;
    cashier: string | null;
    member: { number: string; name: string } | null;
    method_label: string | null;
};

/** Transaksi terakhir yang berhasil: panel struk dan kertas cetak. */
type LastSale = { id: number; receipt: Receipt };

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
 * tidak ditemukan, bayar) lewat dialog penjaga toko (`say`), yang juga
 * diumumkan ke pembaca layar. Sejak B4 bayar berhasil tidak pindah halaman:
 * panel struk tampil di keranjang dan struk bisa langsung dicetak.
 */
export default function PosScreen({
    cashier,
    catalog,
    say,
    onSaleCompleted,
}: {
    cashier: { id: number; name: string };
    catalog: CatalogProduct[];
    say: (line: KasirLine) => void;
    /** Penjualan tersimpan: muat ulang stok katalog dan jumlah transaksi shift. */
    onSaleCompleted?: () => void;
}) {
    const storeName = usePage().props.name;
    const [cart, setCart] = useState<CartLine[]>([]);
    const [query, setQuery] = useState('');
    const [tab, setTab] = useState('Semua');
    const [tendered, setTendered] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [paying, setPaying] = useState(false);
    const [member, setMember] = useState<MemberHit | null>(null);
    // Produk yang membuat checkout terakhir gagal (409), untuk menandai barisnya.
    const [failedProductId, setFailedProductId] = useState<number | null>(null);
    const [lastSale, setLastSale] = useState<LastSale | null>(null);
    const [confirmCancel, setConfirmCancel] = useState(false);
    // Layar kecil: keranjang dan pembayaran dibuka dari bilah bawah.
    const [cartOpen, setCartOpen] = useState(false);

    const scanRef = useRef<HTMLInputElement>(null);
    const tenderedRef = useRef<HTMLInputElement>(null);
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

    /**
     * F8: langsung ke "Uang diterima" (isinya terpilih, tinggal ketik). Bila
     * keranjang kosong, penjaga toko yang menjawab.
     */
    const goToPayment = useEffectEvent(() => {
        if (confirmCancel) {
            return;
        }

        if (cart.length === 0) {
            say(KASIR_LINES.keranjangKosong());
            focusScan();

            return;
        }

        // Layar kecil: buka keranjang dulu supaya kolom uang terlihat.
        flushSync(() => setCartOpen(true));
        const field = tenderedRef.current;
        field?.focus();
        field?.select();
    });

    /** Esc di luar kolom isian menutup keranjang yang terbuka (layar kecil). */
    const closeCartOnEscape = useEffectEvent((e: KeyboardEvent) => {
        if (
            e.key === 'Escape' &&
            !e.defaultPrevented &&
            cartOpen &&
            !confirmCancel
        ) {
            setCartOpen(false);
        }
    });

    // Kolom cari/scan selalu fokus: saat dibuka, setelah klik di area kosong
    // atau tab kategori, dan saat scanner mulai mengetik ketika fokus sedang
    // tidak di kolom isian mana pun.
    useEffect(() => {
        focusScan();

        const isField = (el: Element | null) =>
            !!el && /^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(el.tagName);

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F8') {
                e.preventDefault();
                goToPayment();

                return;
            }

            closeCartOnEscape(e);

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
        setLastSale(null);
        setCartOpen(false);
        say(KASIR_LINES.batal());
        focusScan();
    }

    async function pay() {
        if (!canPay) {
            if (paying) {
                return;
            }

            if (cart.length === 0) {
                say(KASIR_LINES.keranjangKosong());
            } else if (change < 0) {
                say(KASIR_LINES.uangKurang(-change));
            }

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

            // Tetap di layar kasir (Tahap B4): panel struk menggantikan bagian
            // bayar, keranjang kosong dan siap untuk pembeli berikutnya.
            setLastSale({
                id: sale.id,
                receipt: receiptFromSale(sale, {
                    cashier: cashier.name,
                    member,
                    time: formatWaktu(new Date().toISOString()),
                }),
            });
            setCart([]);
            setTendered('');
            setMember(null);
            setPaying(false);
            setCartOpen(false);
            say(KASIR_LINES.bayarBerhasil(sale));
            // Sama dengan flash halaman struk dulu: diorama dan efek adegan.
            emitStoreEvent('sale.completed', {
                number: sale.number,
                total: sale.total,
                items: sale.items.map((i) => ({
                    name: i.name,
                    unit: i.unit,
                    qty: i.qty,
                })),
            });
            onSaleCompleted?.();
            focusScan();

            // Waktu, kasir, anggota, dan cara bayar persis dari nota server.
            apiGet<{ data: ApiSale }>(ApiSaleController.show.url(sale.id))
                .then(({ data }) =>
                    setLastSale((prev) =>
                        prev?.id === sale.id
                            ? {
                                  ...prev,
                                  receipt: {
                                      ...prev.receipt,
                                      time: formatWaktu(data.created_at),
                                      cashier: data.cashier,
                                      member: data.member,
                                      method:
                                          data.method_label ??
                                          prev.receipt.method,
                                  },
                              }
                            : prev,
                    ),
                )
                .catch(() => {
                    // Struk dari jawaban checkout tetap bisa dicetak.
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

    const receipt = lastSale
        ? (compact: boolean) => (
              <KasirReceipt
                  store={storeName}
                  sale={lastSale.receipt}
                  onPrint={() => window.print()}
                  compact={compact}
              />
          )
        : null;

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
                iconFor={(line) =>
                    productIcon({
                        name: line.product_name,
                        image_url:
                            catalog.find((p) => p.id === line.product_id)
                                ?.image_url ?? null,
                    })
                }
                count={count}
                total={total}
                onQty={setQty}
                onRemove={removeLine}
                onCancel={() => setConfirmCancel(true)}
                member={member}
                onMemberChange={setMember}
                tendered={tendered}
                onTenderedChange={setTendered}
                tenderedRef={tenderedRef}
                onTenderedEscape={() => {
                    setCartOpen(false);
                    focusScan();
                }}
                error={error}
                failedProductId={failedProductId}
                canPay={canPay}
                paying={paying}
                onPay={() => void pay()}
                receipt={receipt}
                open={cartOpen}
                onOpenChange={setCartOpen}
            />

            <KasirConfirmDialog
                open={confirmCancel}
                onOpenChange={setConfirmCancel}
                title="Batalkan transaksi ini?"
                message={`Keranjang berisi ${count} barang, total ${formatRupiah(total)}. Semua barang dikeluarkan dan tidak ada yang tersimpan.`}
                cancelLabel="Tidak, lanjutkan"
                confirmLabel="Ya, batalkan"
                onConfirm={() => {
                    setConfirmCancel(false);
                    clearCart();
                }}
                onClosed={focusScan}
            />

            {/* Kertas struk transaksi terakhir: tersembunyi di layar, hanya dicetak. */}
            {lastSale &&
                createPortal(
                    <>
                        <ReceiptPrintStyle />
                        <ReceiptPaper
                            store={storeName}
                            sale={lastSale.receipt}
                            className="hd-kertas-cetak"
                        />
                    </>,
                    document.body,
                )}
        </>
    );
}
