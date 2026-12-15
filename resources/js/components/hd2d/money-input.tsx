import { useCallback, useLayoutEffect, useRef } from 'react';
import type { ChangeEvent, ComponentProps, KeyboardEvent, Ref } from 'react';
import {
    caretAfterDigits,
    deleteAcrossSeparator,
    editMoneyInput,
    formatMoneyInput,
    moneyDigits,
} from '@/lib/money-input';
import HdInput from './input';

type Props = Omit<
    ComponentProps<typeof HdInput>,
    | 'type'
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'numeric'
    | 'min'
    | 'max'
    | 'step'
    | 'ref'
> & {
    /** Angka polos ("22000"), angka, atau kosong. */
    value: string | number | null | undefined;
    /** Dipanggil dengan angka polos tanpa titik ("22000", atau "" bila kosong). */
    onValueChange: (digits: string) => void;
    ref?: Ref<HTMLInputElement>;
};

/**
 * Isian uang HD-2D (revisi akhir, 15 Des 2026): HdInput yang menampilkan titik
 * ribuan saat diketik ("22.000"), sedangkan nilai formulir tetap angka polos
 * sehingga yang dikirim ke server tidak berubah. Kursor dijaga di antara digit
 * yang sama setelah titik bergeser; Backspace atau Delete di samping titik
 * menghapus digit di seberangnya.
 */
export default function HdMoneyInput({
    value,
    onValueChange,
    onKeyDown,
    ref,
    ...rest
}: Props) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    /** Digit di kiri kursor setelah suntingan, dipasang setelah render. */
    const pendingCaret = useRef<number | null>(null);
    const shown = formatMoneyInput(value);
    const current = moneyDigits(value);

    const setRefs = useCallback(
        (node: HTMLInputElement | null) => {
            inputRef.current = node;

            if (typeof ref === 'function') {
                ref(node);
            } else if (ref) {
                ref.current = node;
            }
        },
        [ref],
    );

    useLayoutEffect(() => {
        const input = inputRef.current;
        const digits = pendingCaret.current;
        pendingCaret.current = null;

        if (input && digits !== null && document.activeElement === input) {
            const at = caretAfterDigits(shown, digits);
            input.setSelectionRange(at, at);
        }
    }, [shown]);

    const apply = (input: HTMLInputElement, digits: string, before: number) => {
        if (digits === current) {
            // Tidak ada digit yang berubah (mis. huruf diketik): kembalikan
            // tampilan dan kursor sekarang juga, karena tidak ada render baru.
            input.value = shown;
            const at = caretAfterDigits(shown, before);
            input.setSelectionRange(at, at);

            return;
        }

        pendingCaret.current = before;
        onValueChange(digits);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const next = editMoneyInput(
            input.value,
            input.selectionStart ?? input.value.length,
        );

        if (next === null) {
            // Melebihi batas digit: ketikan ditolak.
            input.value = shown;

            return;
        }

        apply(input, next.digits, next.digitsBeforeCaret);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(e);

        const input = e.currentTarget;
        const caret = input.selectionStart;

        if (
            e.defaultPrevented ||
            caret === null ||
            caret !== input.selectionEnd
        ) {
            return;
        }

        const next = deleteAcrossSeparator(input.value, caret, e.key);

        if (next !== null) {
            e.preventDefault();
            apply(input, next.digits, next.digitsBeforeCaret);
        }
    };

    return (
        <HdInput
            autoComplete="off"
            {...rest}
            ref={setRefs}
            type="text"
            numeric
            value={shown}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
        />
    );
}
