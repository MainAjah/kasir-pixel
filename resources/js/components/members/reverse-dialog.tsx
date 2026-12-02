import SavingsController from '@/actions/App/Http/Controllers/Api/Members/SavingsController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApiForm } from '@/hooks/use-api-form';
import { formatRupiah } from '@/lib/format';
import type { LedgerEntry } from '@/types';

/**
 * Dialog alasan pembalikan. Aturan (sekali, saldo tidak minus) dijaga server.
 * Tahap 11D: `POST /api/v1/simpanan/{id}/balik`.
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
        <Dialog open={open} onOpenChange={(o) => !o && close()}>
            <DialogContent>
                <form
                    className="space-y-4"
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
                    <DialogHeader>
                        <DialogTitle>Balik {entry?.number}?</DialogTitle>
                        <DialogDescription>
                            {entry &&
                                `${entry.entry_label} ${entry.type_label} ${formatRupiah(entry.amount)}. `}
                            Baris lama tidak diubah; baris pembalik ditambahkan.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="reverse_reason">Alasan</Label>
                        <Input
                            id="reverse_reason"
                            autoFocus
                            value={form.data.reason}
                            onChange={(e) =>
                                form.setData('reason', e.target.value)
                            }
                        />
                        <InputError message={form.errors.reason} />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={close}>
                            Tidak jadi
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={
                                form.processing ||
                                form.data.reason.trim() === ''
                            }
                        >
                            Balik transaksi
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
