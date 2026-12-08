import printCss from '../../../css/struk-cetak.css?raw';
import { formatNumber, formatRupiah } from '@/lib/format';

export type ReceiptItem = {
    name: string;
    unit: string;
    qty: number;
    unit_price: number;
    line_total: number;
};

/** Isi struk yang dicetak (halaman struk dan layar kasir). */
export type Receipt = {
    number: string;
    time: string;
    cashier: string | null;
    member: { number: string; name: string } | null;
    total: number;
    tendered: number | null;
    change: number | null;
    method: string | null;
    is_voided: boolean;
    void_reason: string | null;
    items: ReceiptItem[];
};

/**
 * Lembar gaya cetak struk (resources/css/struk-cetak.css, Tahap B5): kertas
 * termal 80 mm, hanya kertas struk (#struk) yang tercetak, hitam di atas
 * putih. Terpisah dari gaya layar dan hanya aktif selama struk terpasang.
 */
export const RECEIPT_PRINT_CSS: string = printCss;

/** Pasang lembar gaya cetak struk selama komponen ini terpasang. */
export function ReceiptPrintStyle() {
    return <style media="print">{RECEIPT_PRINT_CSS}</style>;
}

/** Kelas tiap bagian isi struk; bagian tanpa kelas tidak diberi atribut. */
type Look = {
    kepala: string;
    toko: string;
    nomor?: string;
    meta?: string;
    batal: string;
    alasan: string;
    garis: string;
    barang: string;
    nama?: string;
    baris: string;
    rincian?: string;
    angka?: string;
    total: string;
    penutup: string;
};

const LOOKS: Record<'kertas' | 'gulungan', Look> = {
    // Kertas struk sejak Tahap 5E-1 (juga hasil cetak): kelas tidak berubah.
    kertas: {
        kepala: 'text-center',
        toko: 'text-sm font-bold',
        batal: 'my-2 border border-current p-1 text-center font-bold',
        alasan: 'font-normal',
        garis: 'my-2 border-dashed border-current',
        barang: 'mb-1',
        baris: 'flex justify-between',
        total: 'flex justify-between font-bold',
        penutup: 'text-center',
    },
    // Gulungan perkamen di layar (Tahap B5, resources/css/hd2d-struk.css).
    gulungan: {
        kepala: 'hd-struk__kepala',
        toko: 'hd-struk__toko',
        nomor: 'hd-struk__nomor',
        meta: 'hd-struk__meta',
        batal: 'hd-struk__batal',
        alasan: 'hd-struk__alasan',
        garis: 'hd-struk__garis',
        barang: 'hd-struk__barang',
        nama: 'hd-struk__nama',
        baris: 'hd-struk__baris',
        rincian: 'hd-struk__rincian',
        angka: 'hd-struk__angka',
        total: 'hd-struk__baris hd-struk__total',
        penutup: 'hd-struk__penutup',
    },
};

/**
 * Isi struk (Tahap B5): satu sumber untuk kertas cetak dan gulungan perkamen,
 * jadi teks, urutan, dan format uang keduanya selalu sama. Yang berbeda hanya
 * kelasnya.
 */
export function ReceiptLines({
    store,
    sale,
    look,
}: {
    store: string;
    sale: Receipt;
    look: keyof typeof LOOKS;
}) {
    const k = LOOKS[look];

    return (
        <>
            <div className={k.kepala}>
                <div className={k.toko}>{store}</div>
                <div className={k.nomor}>{sale.number}</div>
                <div className={k.meta}>{sale.time}</div>
                <div className={k.meta}>Kasir: {sale.cashier ?? '-'}</div>
                {sale.member && (
                    <div className={k.meta}>
                        Anggota: {sale.member.name} ({sale.member.number})
                    </div>
                )}
            </div>

            {sale.is_voided && (
                <div className={k.batal}>
                    DIBATALKAN
                    {sale.void_reason && (
                        <div className={k.alasan}>{sale.void_reason}</div>
                    )}
                </div>
            )}

            <hr className={k.garis} />

            {sale.items.map((item, i) => (
                <div key={i} className={k.barang}>
                    <div className={k.nama}>{item.name}</div>
                    <div className={k.baris}>
                        <span className={k.rincian}>
                            {formatNumber(item.qty)} {item.unit} ×{' '}
                            {formatNumber(item.unit_price)}
                        </span>
                        <span className={k.angka}>
                            {formatRupiah(item.line_total)}
                        </span>
                    </div>
                </div>
            ))}

            <hr className={k.garis} />

            <div className={k.total}>
                <span>TOTAL</span>
                <span className={k.angka}>{formatRupiah(sale.total)}</span>
            </div>
            <div className={k.baris}>
                <span>{sale.method ?? 'Bayar'}</span>
                <span className={k.angka}>{formatRupiah(sale.tendered)}</span>
            </div>
            <div className={k.baris}>
                <span>Kembali</span>
                <span className={k.angka}>{formatRupiah(sale.change)}</span>
            </div>

            <hr className={k.garis} />
            <div className={k.penutup}>Terima kasih</div>
        </>
    );
}

/**
 * Kertas struk (Tahap 5E-1, dipindah dari halaman struk di Tahap B4 supaya
 * layar kasir bisa mencetak tanpa pindah halaman). Sejak Tahap B5 kertas ini
 * hanya untuk printer: di layar struk tampil sebagai gulungan perkamen.
 */
export default function ReceiptPaper({
    store,
    sale,
    className,
}: {
    store: string;
    sale: Receipt;
    className?: string;
}) {
    return (
        <div
            id="struk"
            className={
                // Tahap B6b: warna, bingkai, dan bayangan token px- lama dibuang.
                // Kertas ini hanya tampil saat cetak, dan struk-cetak.css sudah
                // menimpa bingkai, isi tepi, warna, dan latarnya (#struk).
                'w-full max-w-[80mm] font-mono text-xs leading-5 print:bg-white print:text-black' +
                (className ? ` ${className}` : '')
            }
        >
            <ReceiptLines store={store} sale={sale} look="kertas" />
        </div>
    );
}
