import { useState } from 'react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useApiForm } from '@/hooks/use-api-form';
import { formatRupiah } from '@/lib/format';

/**
 * Konfirmasi keluar anggota. Penarikan semua saldo dilakukan server dalam satu
 * transaksi (Tahap 11D: `POST /api/v1/anggota/{id}/keluar`).
 */
export default function ExitMemberDialog({
    memberId,
    memberName,
    total,
    onDone,
}: {
    memberId: number;
    memberName: string;
    total: number;
    onDone: () => void;
}) {
    const form = useApiForm({});
    const [open, setOpen] = useState(false);

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => {
                setOpen(o);
                form.clearErrors();
            }}
        >
            <DialogTrigger asChild>
                <Button variant="outline">Keluar anggota</Button>
            </DialogTrigger>
            <DialogContent>
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.submit(
                            'POST',
                            ApiMemberController.exit.url(memberId),
                            {
                                onSuccess: () => {
                                    setOpen(false);
                                    onDone();
                                },
                            },
                        );
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Keluarkan {memberName}?</DialogTitle>
                        <DialogDescription>
                            Seluruh saldo simpanan ({formatRupiah(total)})
                            ditarik dan keanggotaan ditutup. Setelah itu tidak
                            ada setoran atau penarikan baru, dan anggota tidak
                            bisa bergabung kembali.
                        </DialogDescription>
                    </DialogHeader>
                    <InputError message={form.errors.exit} />
                    <DialogFooter>
                        <Button
                            variant="destructive"
                            disabled={form.processing}
                        >
                            Ya, keluarkan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
