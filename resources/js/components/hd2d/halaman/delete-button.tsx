import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import HdButton from '@/components/hd2d/button';
import HdModal from '@/components/hd2d/modal';
import PixelGlyph, { GLYPHS } from '@/components/pixel/pixel-glyph';
import { useApiForm } from '@/hooks/use-api-form';

type Props = {
    /** Nama data yang dihapus, untuk label tombol dan pertanyaan. */
    name: string;
    /** Jenis data dalam huruf kecil, mis. "produk" atau "supplier". */
    kind: string;
    /** Alamat API DELETE. */
    url: string;
    /** Akibat penghapusan, tampil di bawah pertanyaan. */
    detail: ReactNode;
    /** Setelah server menjawab sukses (mis. muat ulang daftar). */
    onDeleted: () => void;
};

/**
 * Tombol ikon hapus di kolom Aksi tabel (16 Des 2026), dengan modal konfirmasi.
 * Fokus pertama di "Batal" (pilihan aman). Penolakan server (422) tampil di
 * dalam modal dan diumumkan (`role="alert"`); pesan sukses dari server tampil
 * sebagai toast lewat useApiForm.
 */
export default function HdDeleteButton({
    name,
    kind,
    url,
    detail,
    onDeleted,
}: Props) {
    const [open, setOpen] = useState(false);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const form = useApiForm({});
    const refusal = Object.values(form.errors)[0];

    function openDialog() {
        form.clearErrors();
        setOpen(true);
    }

    async function confirm() {
        const body = await form.submit('DELETE', url, {
            onSuccess: () => {
                setOpen(false);
                onDeleted();
            },
        });

        // Ditolak: tombol Hapus sempat nonaktif sehingga fokus lepas ke body.
        // Kembalikan ke Batal, pilihan aman, agar keyboard tetap di dalam modal.
        if (body === null) {
            cancelRef.current?.focus();
        }
    }

    return (
        <>
            <button
                type="button"
                className="hd-tombol-ikon hd-tombol-ikon--hapus"
                aria-label={`Hapus ${name}`}
                title="Hapus"
                onClick={openDialog}
            >
                <PixelGlyph rows={GLYPHS.hapus} />
            </button>

            <HdModal
                open={open}
                onOpenChange={setOpen}
                title={`Hapus ${kind}`}
                description={`Yakin menghapus ${kind} "${name}"?`}
                className="max-w-md"
                initialFocus="[data-batal]"
                footer={
                    <>
                        <HdButton
                            ref={cancelRef}
                            variant="sekunder"
                            data-batal=""
                            onClick={() => setOpen(false)}
                        >
                            Batal
                        </HdButton>
                        <HdButton
                            disabled={form.processing}
                            onClick={() => void confirm()}
                        >
                            {form.processing ? 'Menghapus…' : `Hapus ${kind}`}
                        </HdButton>
                    </>
                }
            >
                <div className="hd-formulir">
                    <p className="hd-pesan">{detail}</p>
                    {refusal && (
                        <p role="alert" className="hd-galat-ringkas">
                            {refusal}
                        </p>
                    )}
                </div>
            </HdModal>
        </>
    );
}
