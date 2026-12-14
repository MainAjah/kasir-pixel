import type { ReactNode, Ref } from 'react';
import type { CartLine } from '@/components/pos/catalog';
import { formatNumber, formatRupiah } from '@/lib/format';
import type { MemberHit } from '@/types';
import HdButton from '../button';
import HdInput from '../input';
import { productIcon } from '../product-icon';
import KasirMemberField from './member-field';

const QUICK_AMOUNTS = [20000, 50000, 100000];

/** Tempat sampah 8 × 8 piksel (currentColor). */
const TRASH = [
    '...##...',
    '.######.',
    '........',
    '.######.',
    '.#.##.#.',
    '.#.##.#.',
    '.#.##.#.',
    '.######.',
];

function TrashIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 8 8"
            width={16}
            height={16}
            shapeRendering="crispEdges"
        >
            {TRASH.flatMap((row, y) =>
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

function CartRow({
    line,
    icon,
    failed,
    onQty,
    onRemove,
}: {
    line: CartLine;
    /** Ikon barang (sama dengan daftar barang), 40 px; nama tetap tertulis. */
    icon: string;
    failed: boolean;
    onQty: (qty: number) => void;
    onRemove: () => void;
}) {
    const short = line.qty * line.conversion > line.stock_base;

    return (
        <li className="hd-kasir__item" data-gagal={failed ? '' : undefined}>
            <span className="hd-kasir__item-ikon" aria-hidden="true">
                <img src={icon} alt="" />
            </span>
            <div className="min-w-0">
                <p className="hd-kasir__item-nama">{line.product_name}</p>
                <p className="hd-kasir__item-detail hd-angka">
                    {formatRupiah(line.price)} / {line.unit_name}
                    {line.conversion > 1
                        ? ` isi ${formatNumber(line.conversion)}`
                        : ''}
                </p>
            </div>

            <div className="hd-kasir__jumlah">
                {/* Pada jumlah 1, minus mengeluarkan barang dari keranjang. */}
                <button
                    type="button"
                    className="hd-kasir__mini"
                    aria-label={
                        line.qty <= 1
                            ? `Hapus ${line.product_name} dari keranjang`
                            : `Kurangi ${line.product_name}`
                    }
                    title={line.qty <= 1 ? 'Hapus dari keranjang' : undefined}
                    onClick={() =>
                        line.qty <= 1 ? onRemove() : onQty(line.qty - 1)
                    }
                >
                    −
                </button>
                <input
                    type="number"
                    min={1}
                    inputMode="numeric"
                    aria-label={`Jumlah ${line.product_name}`}
                    value={line.qty}
                    onChange={(e) => onQty(Number(e.target.value))}
                    className="hd-kasir__qty hd-angka"
                />
                <button
                    type="button"
                    className="hd-kasir__mini"
                    aria-label={`Tambah ${line.product_name}`}
                    onClick={() => onQty(line.qty + 1)}
                >
                    +
                </button>
            </div>

            <span className="hd-kasir__item-subtotal hd-angka">
                {formatRupiah(line.qty * line.price)}
            </span>

            <button
                type="button"
                className="hd-kasir__mini hd-kasir__hapus"
                aria-label={`Hapus ${line.product_name} dari keranjang`}
                title="Hapus dari keranjang"
                onClick={onRemove}
            >
                <TrashIcon />
            </button>

            {failed ? (
                <p className="hd-kasir__peringatan">
                    Barang ini membatalkan transaksi: stoknya tidak cukup.
                </p>
            ) : (
                short && (
                    <p className="hd-kasir__peringatan">
                        Stok tinggal {formatNumber(line.stock_base)} (satuan
                        dasar)
                    </p>
                )
            )}
        </li>
    );
}

type Props = {
    cart: CartLine[];
    /**
     * Ikon tiap baris keranjang (Tahap H), mis. dari katalog kasir. Tanpa ini:
     * ikon HD-2D bila namanya cocok, selain itu peti kayu.
     */
    iconFor?: (line: CartLine) => string;
    count: number;
    total: number;
    onQty: (unitId: number, qty: number) => void;
    onRemove: (unitId: number) => void;
    /** Batalkan transaksi yang sedang dibuat (keranjang dikosongkan). */
    onCancel: () => void;
    member: MemberHit | null;
    onMemberChange: (member: MemberHit | null) => void;
    tendered: string;
    onTenderedChange: (value: string) => void;
    tenderedRef?: Ref<HTMLInputElement>;
    /** Esc di kolom uang: kembali ke kolom pindai. */
    onTenderedEscape?: () => void;
    error: string | null;
    /** Produk yang membuat checkout gagal (409); barisnya ditandai. */
    failedProductId?: number | null;
    canPay: boolean;
    paying: boolean;
    onPay: () => void;
    /**
     * Panel struk transaksi terakhir (`compact` = satu baris). Saat keranjang
     * kosong ia menggantikan bagian bayar; begitu barang baru masuk, ia tampil
     * ringkas di atas baris barang.
     */
    receipt?: ((compact: boolean) => ReactNode) | null;
    /** Layar kecil: keranjang dibuka dari bilah bawah (lihat CSS). */
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

/**
 * Keranjang dan pembayaran kasir HD-2D (Tahap B4): baris barang dengan plus
 * dan minus, anggota opsional, total besar, cara bayar, uang diterima dengan
 * nominal cepat, kembalian, lalu Proses Pembayaran. Hanya tampilan; semua
 * aksi dari layar kasir (PosScreen), harga dihitung ulang server.
 */
export default function KasirCart({
    cart,
    iconFor,
    count,
    total,
    onQty,
    onRemove,
    onCancel,
    member,
    onMemberChange,
    tendered,
    onTenderedChange,
    tenderedRef,
    onTenderedEscape,
    error,
    failedProductId = null,
    canPay,
    paying,
    onPay,
    receipt = null,
    open,
    onOpenChange,
}: Props) {
    const change = (Number(tendered) || 0) - total;
    const short = change < 0 && tendered !== '';
    // Sehabis bayar dan belum ada barang baru: panel struk menggantikan bayar.
    const resting = cart.length === 0 && receipt !== null;

    return (
        <section
            aria-labelledby="keranjang-judul"
            className="hd-kasir__keranjang"
            data-terbuka={open ? '' : undefined}
        >
            <header className="hd-kasir__keranjang-kepala">
                <h2
                    id="keranjang-judul"
                    className="hd-judul hd-kasir__keranjang-judul"
                    data-efek-keranjang=""
                >
                    Keranjang{' '}
                    <span className="hd-kasir__lencana hd-angka">
                        {formatNumber(count)}
                    </span>
                    <span className="sr-only"> barang</span>
                </h2>
                {/* Layar kecil: total tetap terlihat di bilah bawah. */}
                <p className="hd-kasir__total-ringkas hd-angka">
                    <span className="sr-only">Total </span>
                    {formatRupiah(total)}
                </p>
                <button
                    type="button"
                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil hd-kasir__batal"
                    disabled={cart.length === 0}
                    onClick={onCancel}
                    aria-label="Batalkan transaksi"
                >
                    Batalkan
                </button>
                <button
                    type="button"
                    className="hd-tombol hd-tombol--primer hd-tombol--kecil hd-kasir__buka-keranjang"
                    aria-expanded={open}
                    aria-controls="keranjang-isi"
                    aria-label={
                        open
                            ? 'Tutup keranjang'
                            : 'Buka keranjang dan pembayaran'
                    }
                    onClick={() => onOpenChange(!open)}
                >
                    {open ? 'Tutup' : 'Bayar'}
                </button>
            </header>

            {/* Layar kecil: hasil bayar tetap terlihat walau keranjang tertutup. */}
            {resting && !open && (
                <div className="hd-kasir__hanya-hp">{receipt(true)}</div>
            )}

            <div id="keranjang-isi" className="hd-kasir__keranjang-isi">
                {resting && receipt(false)}

                {!resting && cart.length === 0 && (
                    <p className="hd-kasir__kosong-keranjang">
                        Keranjang kosong. Pindai barcode atau pilih barang.
                    </p>
                )}

                {cart.length > 0 && receipt?.(true)}

                {cart.length > 0 && (
                    <ul className="hd-kasir__isi-keranjang">
                        {cart.map((l) => (
                            <CartRow
                                key={l.product_unit_id}
                                line={l}
                                icon={
                                    iconFor?.(l) ??
                                    productIcon({
                                        name: l.product_name,
                                        image_url: null,
                                    })
                                }
                                failed={l.product_id === failedProductId}
                                onQty={(qty) => onQty(l.product_unit_id, qty)}
                                onRemove={() => onRemove(l.product_unit_id)}
                            />
                        ))}
                    </ul>
                )}

                {!resting && (
                    <>
                        <div className="hd-kasir__baris-anggota">
                            <KasirMemberField
                                member={member}
                                onChange={onMemberChange}
                            />
                            <fieldset className="hd-kasir__cara">
                                <legend className="sr-only">Cara bayar</legend>
                                <button
                                    type="button"
                                    aria-pressed="true"
                                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil hd-kasir__pilihan"
                                >
                                    Tunai
                                </button>
                                <button
                                    type="button"
                                    disabled
                                    title="Bayar dengan simpanan anggota segera hadir"
                                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil hd-kasir__pilihan"
                                >
                                    Simpanan
                                    <span className="hd-kasir__segera">
                                        segera hadir
                                    </span>
                                </button>
                            </fieldset>
                        </div>

                        <div className="hd-kasir__total">
                            <span className="hd-judul hd-kasir__total-label">
                                Total
                            </span>
                            <span className="hd-kasir__total-angka hd-angka">
                                {formatRupiah(total)}
                            </span>
                        </div>

                        <div className="hd-kasir__uang">
                            <HdInput
                                id="tendered"
                                ref={tenderedRef}
                                label="Uang diterima (Rp)"
                                hideLabel
                                leading="Uang diterima"
                                numeric
                                type="number"
                                min={0}
                                placeholder="0"
                                value={tendered}
                                onChange={(e) =>
                                    onTenderedChange(e.target.value)
                                }
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        onPay();
                                    } else if (
                                        e.key === 'Escape' &&
                                        onTenderedEscape
                                    ) {
                                        e.preventDefault();
                                        onTenderedEscape();
                                    }
                                }}
                                className="hd-kasir__uang-isian"
                            />
                            <div
                                role="group"
                                aria-label="Nominal cepat"
                                className="hd-kasir__cepat"
                            >
                                <button
                                    type="button"
                                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                                    disabled={total === 0}
                                    onClick={() =>
                                        onTenderedChange(String(total))
                                    }
                                    aria-label="Uang pas"
                                >
                                    Pas
                                </button>
                                {QUICK_AMOUNTS.map((amount) => (
                                    <button
                                        key={amount}
                                        type="button"
                                        className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                                        onClick={() =>
                                            onTenderedChange(String(amount))
                                        }
                                        // Nama aksesibel diawali teks yang terlihat ("20rb"), agar
                                        // pengguna perintah suara bisa menyebutnya (WCAG 2.5.3, Tahap B7).
                                        aria-label={`${formatNumber(amount / 1000)}rb, uang ${formatRupiah(amount)}`}
                                    >
                                        {formatNumber(amount / 1000)}rb
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Diumumkan lewat dialog penjaga toko, di sini cukup terlihat. */}
                        {error && (
                            <p className="hd-pesan hd-pesan--galat">{error}</p>
                        )}

                        <div className="hd-kasir__bayar">
                            <div
                                className="hd-kasir__kembalian"
                                data-kurang={short ? '' : undefined}
                            >
                                <span className="hd-kasir__label-kecil">
                                    {change < 0 ? 'Kurang' : 'Kembalian'}
                                </span>
                                <span className="hd-kasir__kembalian-angka hd-angka">
                                    {formatRupiah(Math.abs(change))}
                                </span>
                            </div>
                            <HdButton
                                size="besar"
                                disabled={!canPay}
                                aria-busy={paying || undefined}
                                onClick={onPay}
                                className="hd-kasir__proses"
                            >
                                {paying ? 'Memproses…' : 'Proses Pembayaran'}
                            </HdButton>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
