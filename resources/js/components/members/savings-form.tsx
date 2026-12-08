import SavingsController from '@/actions/App/Http/Controllers/Api/Members/SavingsController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors, HdSelect } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApiForm } from '@/hooks/use-api-form';
import { formatRupiah } from '@/lib/format';
import { canWithdraw, fixedAmount, SAVINGS_TYPES } from '@/lib/savings';
import type { MonthOption, Rates, SavingsType } from '@/types';

/**
 * Form setor/tarik. Aturan sebenarnya ada di server (PostSaving); form ini hanya
 * mengisi nominal tarif otomatis dan menyembunyikan pilihan yang pasti ditolak.
 * Tahap 11D: simpan lewat `POST /api/v1/anggota/{id}/simpanan`.
 * Tahap B6b: panel dan isian HD-2D; isi, aturan, dan permintaannya sama.
 */
export default function SavingsForm({
    memberId,
    rates,
    months,
    onSaved,
}: {
    memberId: number;
    rates: Rates;
    months: MonthOption[];
    onSaved: () => void;
}) {
    const firstUnpaid = months.find((m) => !m.paid);
    const form = useApiForm({
        kind: 'deposit',
        savings_type: 'sukarela' as SavingsType,
        amount: '',
        period: firstUnpaid?.value ?? months[0]?.value ?? '',
        note: '',
    });

    const type = form.data.savings_type;
    const fixed = fixedAmount(type, rates);
    const withdrawBlocked =
        form.data.kind === 'withdrawal' && !canWithdraw(type);

    function setType(next: SavingsType) {
        const nominal = fixedAmount(next, rates);

        form.setAll((d) => ({
            ...d,
            savings_type: next,
            // Pokok dan wajib tidak bisa ditarik: kembali ke setoran.
            kind: canWithdraw(next) ? d.kind : 'deposit',
            amount: nominal === null ? '' : String(nominal),
        }));
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const d = form.data;
        void form.submit('POST', SavingsController.store.url(memberId), {
            body: {
                ...d,
                period:
                    d.savings_type === 'wajib' && d.kind === 'deposit'
                        ? d.period
                        : null,
            },
            onSuccess: () => {
                form.setAll((x) => ({ ...x, amount: '', note: '' }));
                onSaved();
            },
        });
    }

    const amountHint =
        fixed !== null
            ? `Tarif ${formatRupiah(fixed)}${type === 'wajib' ? ' per bulan' : ', dibayar sekali'}.`
            : type === 'sukarela' && form.data.kind === 'deposit'
              ? `Minimal ${formatRupiah(rates.sukarela_min)}.`
              : undefined;

    return (
        <HdPanel title="Setor atau tarik">
            <form onSubmit={submit} className="hd-formulir">
                <div className="hd-formulir__baris">
                    <HdSelect
                        id="savings_type"
                        label="Jenis simpanan"
                        value={type}
                        error={form.errors.savings_type}
                        onChange={(e) => setType(e.target.value as SavingsType)}
                    >
                        {SAVINGS_TYPES.map((t) => (
                            <option key={t.value} value={t.value}>
                                {t.label}
                            </option>
                        ))}
                    </HdSelect>

                    <HdSelect
                        id="kind"
                        label="Transaksi"
                        value={form.data.kind}
                        error={form.errors.kind}
                        onChange={(e) => form.setData('kind', e.target.value)}
                    >
                        <option value="deposit">Setor</option>
                        <option
                            value="withdrawal"
                            disabled={!canWithdraw(type)}
                        >
                            Tarik
                            {!canWithdraw(type) ? ' (hanya saat keluar)' : ''}
                        </option>
                    </HdSelect>
                </div>

                {type === 'wajib' && form.data.kind === 'deposit' && (
                    <HdSelect
                        id="period"
                        label="Bulan yang dibayar"
                        value={form.data.period}
                        error={form.errors.period}
                        onChange={(e) => form.setData('period', e.target.value)}
                    >
                        {months.map((m) => (
                            <option
                                key={m.value}
                                value={m.value}
                                disabled={m.paid}
                            >
                                {m.label}
                                {m.paid ? ' (sudah dibayar)' : ''}
                            </option>
                        ))}
                    </HdSelect>
                )}

                <div className="hd-formulir__baris">
                    <HdInput
                        id="amount"
                        type="number"
                        min={1}
                        label="Jumlah (Rp)"
                        leading="Rp"
                        numeric
                        hint={amountHint}
                        value={form.data.amount}
                        error={form.errors.amount}
                        onChange={(e) => form.setData('amount', e.target.value)}
                    />

                    <HdInput
                        id="note"
                        label="Catatan (opsional)"
                        value={form.data.note}
                        error={form.errors.note}
                        onChange={(e) => form.setData('note', e.target.value)}
                    />
                </div>

                <HdFormErrors errors={form.errors} />

                <div className="hd-formulir__kaki">
                    <HdButton
                        submit
                        disabled={
                            form.processing ||
                            form.data.amount === '' ||
                            withdrawBlocked
                        }
                    >
                        {form.data.kind === 'deposit'
                            ? 'Catat setoran'
                            : 'Catat penarikan'}
                    </HdButton>
                </div>
            </form>
        </HdPanel>
    );
}
