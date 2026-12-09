import HdStat from '@/components/hd2d/halaman/stat';
import { formatRupiah } from '@/lib/format';
import { SAVINGS_TYPES } from '@/lib/savings';
import type { Balances } from '@/types';

/** Saldo per jenis simpanan. Hanya tampilan. Tahap B6b: kartu angka HD-2D. */
export default function SaldoCards({ balances }: { balances: Balances }) {
    const total = balances.pokok + balances.wajib + balances.sukarela;

    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {SAVINGS_TYPES.map((t) => (
                <HdStat
                    key={t.value}
                    label={t.label}
                    value={formatRupiah(balances[t.value])}
                />
            ))}
            <HdStat
                label="Total simpanan"
                value={formatRupiah(total)}
                tone="hijau"
            />
        </div>
    );
}
