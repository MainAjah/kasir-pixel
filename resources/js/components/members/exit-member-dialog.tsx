import { useState } from 'react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdModal from '@/components/hd2d/modal';
import { useApiForm } from '@/hooks/use-api-form';
import { formatRupiah } from '@/lib/format';

/**
 * Konfirmasi keluar anggota. Penarikan semua saldo dilakukan server dalam satu
 * transaksi (Tahap 11D: `POST /api/v1/anggota/{id}/keluar`). Tahap B6b: modal
 * HD-2D; fokus awal di "Tidak jadi" agar Enter tidak langsung mengeluarkan.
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

    function change(next: boolean) {
        setOpen(next);
        form.clearErrors();
    }

    return (
        <>
            <HdButton variant="sekunder" onClick={() => change(true)}>
                Keluar anggota
            </HdButton>

            <HdModal
                open={open}
                onOpenChange={change}
                title={`Keluarkan ${memberName}?`}
                description={`Seluruh saldo simpanan (${formatRupiah(total)}) ditarik dan keanggotaan ditutup. Setelah itu tidak ada setoran atau penarikan baru, dan anggota tidak bisa bergabung kembali.`}
                className="max-w-md"
                initialFocus="[data-batal]"
            >
                <form
                    className="hd-formulir"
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
                    <HdFormErrors errors={form.errors} />

                    <div className="hd-modal__kaki">
                        <HdButton
                            variant="sekunder"
                            data-batal=""
                            onClick={() => change(false)}
                        >
                            Tidak jadi
                        </HdButton>
                        <HdButton submit disabled={form.processing}>
                            Ya, keluarkan
                        </HdButton>
                    </div>
                </form>
            </HdModal>
        </>
    );
}
