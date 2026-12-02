import * as Dialog from '@radix-ui/react-dialog';
import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import BigPortrait from '@/components/beranda/big-portrait';
import { HdCorners } from '../panel';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    message: ReactNode;
    /** Pilihan berbahaya (mis. "Ya, batalkan"). */
    confirmLabel: string;
    /** Pilihan aman, fokus pertama (mis. "Tidak, lanjutkan"). */
    cancelLabel: string;
    onConfirm: () => void;
    /** Setelah dialog tertutup, ke mana pun jawabannya (mis. fokus ke kolom pindai). */
    onClosed?: () => void;
};

/**
 * Dialog konfirmasi bergaya JRPG (Tahap B4): potret penjaga toko, pertanyaan,
 * lalu menu pilihan dengan kursor berlian. Di atas Radix Dialog (fokus
 * terkunci, Esc = pilihan aman) dengan kelas modal HD-2D B1. Fokus pertama di
 * pilihan aman; panah atas/bawah (atau kiri/kanan) berpindah pilihan, Enter
 * atau Spasi memilih. Tanpa animasi saat gerak dikurangi (aturan hd2d.css).
 */
export default function KasirConfirmDialog({
    open,
    onOpenChange,
    title,
    message,
    confirmLabel,
    cancelLabel,
    onConfirm,
    onClosed,
}: Props) {
    const choices = useRef<(HTMLButtonElement | null)[]>([]);

    const move = (event: KeyboardEvent, index: number) => {
        const delta =
            event.key === 'ArrowDown' || event.key === 'ArrowRight'
                ? 1
                : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
                  ? -1
                  : 0;

        if (delta !== 0) {
            event.preventDefault();
            const count = choices.current.length;
            choices.current[(index + delta + count) % count]?.focus();
        }
    };

    const options = [
        { label: cancelLabel, danger: false, run: () => onOpenChange(false) },
        { label: confirmLabel, danger: true, run: onConfirm },
    ];

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="hd-tirai" />
                <Dialog.Content
                    className="hd-panel hd-panel--pekat hd-modal hd-akar hd-tanya"
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        choices.current[0]?.focus();
                    }}
                    onCloseAutoFocus={(event) => {
                        if (onClosed) {
                            event.preventDefault();
                            onClosed();
                        }
                    }}
                >
                    <HdCorners />
                    <div className="hd-penjaga">
                        <div className="hd-penjaga__potret" aria-hidden="true">
                            <BigPortrait
                                post="kasir"
                                size={60}
                                capHeight={84}
                                flip
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="hd-judul hd-penjaga__nama">
                                Penjaga Toko
                            </p>
                            <Dialog.Title className="hd-judul hd-tanya__judul">
                                {title}
                            </Dialog.Title>
                            <Dialog.Description className="hd-penjaga__teks">
                                {message}
                            </Dialog.Description>
                        </div>
                    </div>

                    <div className="hd-tanya__pilihan">
                        {options.map((option, index) => (
                            <button
                                key={option.label}
                                ref={(el) => {
                                    choices.current[index] = el;
                                }}
                                type="button"
                                className="hd-tanya__opsi"
                                data-bahaya={option.danger ? '' : undefined}
                                onClick={option.run}
                                onKeyDown={(event) => move(event, index)}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
