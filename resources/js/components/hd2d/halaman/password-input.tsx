import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import HdInput from '@/components/hd2d/input';

type Props = Omit<ComponentProps<typeof HdInput>, 'type' | 'trailing'> & {
    id: string;
    label: string;
};

/**
 * Isian kata sandi HD-2D (Tahap B6) dengan tombol tampilkan/sembunyikan di
 * dalam kolom. Tombolnya bisa dicapai papan ketik (`aria-pressed`), dan namanya
 * menyebut isiannya agar tiga tombol di satu form tidak bernama sama.
 */
export default function HdPasswordInput({ id, label, ...rest }: Props) {
    const [shown, setShown] = useState(false);

    return (
        <HdInput
            id={id}
            label={label}
            type={shown ? 'text' : 'password'}
            trailing={
                <button
                    type="button"
                    className="hd-kolom__tombol"
                    aria-label={`Tampilkan ${label.toLowerCase()}`}
                    aria-pressed={shown}
                    aria-controls={id}
                    onClick={() => setShown((s) => !s)}
                >
                    {shown ? (
                        <EyeOff aria-hidden="true" />
                    ) : (
                        <Eye aria-hidden="true" />
                    )}
                </button>
            }
            {...rest}
        />
    );
}
