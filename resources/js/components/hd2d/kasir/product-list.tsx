import { useEffect, useState } from 'react';
import type { FormEvent, Ref } from 'react';
import { categoryTabs, filterCatalog } from '@/components/pos/catalog';
import type { CatalogProduct } from '@/components/pos/catalog';
import { formatNumber, formatRupiah } from '@/lib/format';
import HdInput from '../input';
import {
    FALLBACK_ICON,
    KASIR_KEYS_HINT,
    catalogRows,
    cursorIndex,
    productIcon,
} from '../kasir-logic';
import type { KasirRow } from '../kasir-logic';
import HdListRow, { HdList } from '../list-row';
import { moveActive } from '../logic';
import HdTabs, { hdTabId, hdTabPanelId } from '../tabs';

const LIST_ID = 'kasir-barang';
const TABS_ID = 'kasir-kategori';

/** Kaca pembesar 8 × 8 piksel (warna emas lewat currentColor). */
const LOUPE = [
    '.####...',
    '#....#..',
    '#....#..',
    '#....#..',
    '#....#..',
    '.####...',
    '.....##.',
    '......##',
];

function Loupe() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 8 8"
            width={16}
            height={16}
            shapeRendering="crispEdges"
        >
            {LOUPE.flatMap((row, y) =>
                row
                    .split('')
                    .map((ch, x) =>
                        ch === '#' ? (
                            <rect
                                key={`${x},${y}`}
                                x={x}
                                y={y}
                                width={1}
                                height={1}
                                fill="currentColor"
                            />
                        ) : null,
                    ),
            )}
        </svg>
    );
}

function stockText(row: KasirRow): string {
    const { product, unit, base, out, low } = row;

    if (!base) {
        return out
            ? 'Tidak cukup'
            : `Stok ${formatNumber(unit.stock_units)} ${unit.unit_name}`;
    }

    if (out) {
        return 'Habis';
    }

    return low
        ? `Menipis · ${formatNumber(product.stock)}`
        : `Stok ${formatNumber(product.stock)}`;
}

function RowIcon({ product }: { product: CatalogProduct }) {
    return (
        <img
            src={productIcon(product)}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            onError={(e) => {
                // Gambar unggahan hilang: peti kayu, sekali saja.
                if (!e.currentTarget.src.endsWith(FALLBACK_ICON)) {
                    e.currentTarget.src = FALLBACK_ICON;
                }
            }}
        />
    );
}

type Props = {
    catalog: CatalogProduct[];
    query: string;
    onQueryChange: (value: string) => void;
    /** Enter di kolom pindai, dengan baris pilihan panah (bila ada). */
    onSubmit: (picked: KasirRow | null) => void;
    /** Klik baris: tambah, atau jelaskan bila habis (diputuskan layar kasir). */
    onPick: (row: KasirRow) => void;
    onClear: () => void;
    inputRef: Ref<HTMLInputElement>;
    tab: string;
    onTabChange: (tab: string) => void;
};

/**
 * Daftar barang kasir HD-2D (Tahap B4): kolom pindai (juga tempat scanner USB
 * mengetik lalu Enter), tab kategori, dan daftar satu baris per satuan jual.
 * Fokus tetap di kolom pindai: panah atas/bawah memindah kursor berlian lewat
 * aria-activedescendant, Enter menambah, Esc menghapus pencarian. Arahkan
 * tetikus tidak memindah kursor, supaya Enter tidak menambah barang lain.
 */
export default function KasirProductList({
    catalog,
    query,
    onQueryChange,
    onSubmit,
    onPick,
    onClear,
    inputRef,
    tab,
    onTabChange,
}: Props) {
    const [picked, setPicked] = useState({ index: -1, query, tab });

    // Pilihan panah berlaku untuk pencarian dan tab yang sama saja.
    if (picked.query !== query || picked.tab !== tab) {
        setPicked({ index: -1, query, tab });
    }

    const shown = filterCatalog(catalog, query, tab);
    const rows = catalogRows(shown, LIST_ID);
    const cursor = cursorIndex(rows, picked.index, query);
    const activeId = cursor >= 0 ? rows[cursor].id : undefined;
    const tabs = categoryTabs(catalog).map((value) => ({
        value,
        label: value,
        count: filterCatalog(catalog, query, value).length,
    }));

    useEffect(() => {
        if (activeId) {
            document
                .getElementById(activeId)
                ?.scrollIntoView({ block: 'nearest' });
        }
    }, [activeId]);

    function submit(e: FormEvent) {
        e.preventDefault();
        onSubmit(picked.index >= 0 ? (rows[picked.index] ?? null) : null);
    }

    return (
        <section aria-label="Pilih barang" className="hd-kasir__barang">
            <form onSubmit={submit} className="hd-kasir__cari" role="search">
                <HdInput
                    id="scan"
                    ref={inputRef}
                    label="Cari barang atau pindai barcode"
                    hideLabel
                    hint={KASIR_KEYS_HINT}
                    leading={<Loupe />}
                    role="combobox"
                    aria-expanded={rows.length > 0}
                    aria-controls={rows.length > 0 ? LIST_ID : undefined}
                    aria-autocomplete="list"
                    aria-activedescendant={activeId}
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            onClear();
                        } else if (
                            e.key === 'ArrowDown' ||
                            e.key === 'ArrowUp'
                        ) {
                            e.preventDefault();
                            setPicked({
                                index: moveActive(
                                    cursor,
                                    e.key === 'ArrowDown' ? 1 : -1,
                                    rows.length,
                                ),
                                query,
                                tab,
                            });
                        }
                    }}
                    autoComplete="off"
                    spellCheck={false}
                    autoFocus
                    placeholder="Cari nama atau SKU, atau pindai barcode"
                />
            </form>

            <HdTabs
                id={TABS_ID}
                label="Kategori barang"
                items={tabs}
                value={tab}
                onValueChange={onTabChange}
            />

            <div
                id={hdTabPanelId(TABS_ID)}
                role="tabpanel"
                aria-labelledby={hdTabId(TABS_ID, tab)}
                className="hd-kasir__gulir"
            >
                {rows.length > 0 ? (
                    <HdList id={LIST_ID} label="Daftar barang">
                        {rows.map((row) => (
                            <HdListRow
                                key={row.id}
                                id={row.id}
                                className={
                                    row.base ? undefined : 'hd-kasir__satuan'
                                }
                                name={row.product.name}
                                detail={
                                    row.base
                                        ? `${row.unit.unit_name} · ${row.product.sku}`
                                        : `${row.unit.unit_name} isi ${formatNumber(row.unit.conversion)}`
                                }
                                price={formatRupiah(row.unit.price)}
                                stock={stockText(row)}
                                stockOut={row.out}
                                icon={<RowIcon product={row.product} />}
                                selected={row.id === activeId}
                                disabled={row.out}
                                onActivate={() => onPick(row)}
                            />
                        ))}
                    </HdList>
                ) : (
                    <div className="hd-kasir__kosong">
                        <p>
                            {query.trim() === ''
                                ? 'Belum ada barang di kategori ini.'
                                : `Tidak ada barang yang cocok dengan "${query.trim()}". Tekan Enter untuk menanyakan barcode ke server.`}
                        </p>
                        {query.trim() !== '' && (
                            <button
                                type="button"
                                className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                                onClick={onClear}
                            >
                                Hapus pencarian
                            </button>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
