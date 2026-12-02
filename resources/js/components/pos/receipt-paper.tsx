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

/*
 * Ukuran kertas termal 80 mm. Saat mencetak, hanya kertas struk yang tampil
 * (kerangka aplikasi, adegan, dan panel disembunyikan).
 */
export const PRINT_CSS = `
@page { size: 80mm auto; margin: 4mm; }
@media print {
    body * { visibility: hidden !important; }
    #struk, #struk * { visibility: visible !important; }
    #struk { position: absolute; inset: 0 auto auto 0; width: 100%; max-width: none; box-shadow: none; border: 0; padding: 0; }
}`;

/**
 * Kertas struk (Tahap 5E-1, dipindah dari halaman struk di Tahap B4 supaya
 * layar kasir bisa mencetak tanpa pindah halaman): tampil di layar dengan
 * warna palet, dicetak hitam di atas putih.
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
                'w-full max-w-[80mm] border-2 border-px-lantai bg-px-sorotan p-4 font-mono text-xs leading-5 text-px-tinta shadow-[3px_3px_0_var(--color-px-lantai)] print:bg-white print:text-black' +
                (className ? ` ${className}` : '')
            }
        >
            <div className="text-center">
                <div className="text-sm font-bold">{store}</div>
                <div>{sale.number}</div>
                <div>{sale.time}</div>
                <div>Kasir: {sale.cashier ?? '-'}</div>
                {sale.member && (
                    <div>
                        Anggota: {sale.member.name} ({sale.member.number})
                    </div>
                )}
            </div>

            {sale.is_voided && (
                <div className="my-2 border border-current p-1 text-center font-bold">
                    DIBATALKAN
                    {sale.void_reason && (
                        <div className="font-normal">{sale.void_reason}</div>
                    )}
                </div>
            )}

            <hr className="my-2 border-dashed border-current" />

            {sale.items.map((item, i) => (
                <div key={i} className="mb-1">
                    <div>{item.name}</div>
                    <div className="flex justify-between">
                        <span>
                            {formatNumber(item.qty)} {item.unit} ×{' '}
                            {formatNumber(item.unit_price)}
                        </span>
                        <span>{formatRupiah(item.line_total)}</span>
                    </div>
                </div>
            ))}

            <hr className="my-2 border-dashed border-current" />

            <div className="flex justify-between font-bold">
                <span>TOTAL</span>
                <span>{formatRupiah(sale.total)}</span>
            </div>
            <div className="flex justify-between">
                <span>{sale.method ?? 'Bayar'}</span>
                <span>{formatRupiah(sale.tendered)}</span>
            </div>
            <div className="flex justify-between">
                <span>Kembali</span>
                <span>{formatRupiah(sale.change)}</span>
            </div>

            <hr className="my-2 border-dashed border-current" />
            <div className="text-center">Terima kasih</div>
        </div>
    );
}
