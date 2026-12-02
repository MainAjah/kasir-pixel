import ShiftController from '@/actions/App/Http/Controllers/Api/Pos/ShiftController';
import { useApiForm } from '@/hooks/use-api-form';
import HdButton from '../button';
import HdInput from '../input';

/**
 * Buka shift bergaya HD-2D (Tahap B4). Alurnya sama dengan form lama:
 * `POST /api/v1/kasir/shift` dengan kas awal, aturan uang tetap di OpenShift,
 * galat 422 tampil di bawah isian, lalu layar kasir dimuat ulang.
 */
export default function KasirOpenShift({ onOpened }: { onOpened: () => void }) {
    const form = useApiForm({ opening_cash: '' });

    return (
        <form
            className="hd-kasir__buka"
            aria-labelledby="buka-shift-judul"
            onSubmit={(e) => {
                e.preventDefault();
                void form.submit('POST', ShiftController.store.url(), {
                    onSuccess: onOpened,
                });
            }}
        >
            <header className="hd-panel__kepala">
                <div className="min-w-0">
                    <h2
                        id="buka-shift-judul"
                        className="hd-judul hd-panel__judul"
                    >
                        Buka shift
                    </h2>
                    <p className="hd-panel__keterangan">
                        Hitung uang di laci, lalu isi kas awal sebelum mulai
                        menjual.
                    </p>
                </div>
            </header>

            <HdInput
                id="opening_cash"
                label="Kas awal (Rp)"
                leading="Rp"
                numeric
                type="number"
                min={0}
                autoFocus
                placeholder="0"
                value={form.data.opening_cash}
                onChange={(e) => form.setData('opening_cash', e.target.value)}
                error={form.errors.opening_cash}
            />

            <HdButton
                submit
                size="besar"
                block
                disabled={form.processing || form.data.opening_cash === ''}
                aria-busy={form.processing || undefined}
            >
                {form.processing ? 'Membuka…' : 'Buka shift'}
            </HdButton>
        </form>
    );
}
