import SavingsController from '@/actions/App/Http/Controllers/Api/Members/SavingsController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdModal from '@/components/hd2d/modal';
import { useApiForm } from '@/hooks/use-api-form';
import { formatRupiah } from '@/lib/format';
import type { LedgerEntry } from '@/types';

/**
 * Dialog alasan pembalikan. Aturan (sekali, saldo tidak minus) dijaga server.
 * Tahap 11D: `POST /api/v1/simpanan/{id}/balik`. Tahap B6b: modal HD-2D
 * (fokus terkunci, Esc menutup, fokus kembali ke tombol Balik).
 */
export default function ReverseDialog({
    entry,
    open,
    onClose,
    onDone,
}: {
    entry: LedgerEntry | null;
    open: boolean;
    onClose: () => void;
    onDone: () => void;
}) {
    const form = useApiForm({ reason: '' });

    function close() {
        form.reset();
        form.clearErrors();
        onClose();
    }

    return (
        <HdModal
            open={open}
            onOpenChange={(o) => !o && close()}
            title={`Balik ${entry?.number ?? ''}?`}
            description={
                <>
                    {entry &&
                        `${entry.entry_label} ${entry.type_label} ${formatRupiah(entry.amount)}. `}
                    Baris lama tidak diubah; baris pembalik ditambahkan.
                </>
            }
            className="max-w-md"
            initialFocus="#reverse_reason"
        >
            <form
                className="hd-formulir"
                onSubmit={(e) => {
                    e.preventDefault();

                    if (!entry) {
                        return;
                    }

                    void form.submit(
                        'POST',
                        SavingsController.reverse.url(entry.id),
                        {
                            onSuccess: () => {
                                close();
                                onDone();
                            },
                        },
                    );
                }}
            >
                <HdInput
                    id="reverse_reason"
                    label="Alasan"
                    value={form.data.reason}
                    error={form.errors.reason}
                    onChange={(e) => form.setData('reason', e.target.value)}
                />

                <HdFormErrors errors={form.errors} />

                <div className="hd-modal__kaki">
                    <HdButton variant="sekunder" onClick={close}>
                        Tidak jadi
                    </HdButton>
                    <HdButton
                        submit
                        disabled={
                            form.processing || form.data.reason.trim() === ''
                        }
                    >
                        Balik transaksi
                    </HdButton>
                </div>
            </form>
        </HdModal>
    );
}
