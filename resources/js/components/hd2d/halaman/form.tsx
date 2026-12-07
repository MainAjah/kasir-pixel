import { useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type FieldProps = {
    label: ReactNode;
    /** Sembunyikan label secara visual (tetap dibaca pembaca layar). */
    hideLabel?: boolean;
    hint?: ReactNode;
    error?: ReactNode;
    className?: string;
};

/** Id petunjuk dan galat yang dihubungkan ke isian lewat aria-describedby. */
function useFieldIds(id: string | undefined, hint: unknown, error: unknown) {
    const auto = useId();
    const fieldId = id ?? `${auto}-isian`;
    const hintId = hint ? `${fieldId}-petunjuk` : undefined;
    const errorId = error ? `${fieldId}-galat` : undefined;

    return {
        fieldId,
        hintId,
        errorId,
        describedBy: [hintId, errorId].filter(Boolean).join(' ') || undefined,
    };
}

function FieldMessages({
    hint,
    hintId,
    error,
    errorId,
}: {
    hint: ReactNode;
    hintId?: string;
    error: ReactNode;
    errorId?: string;
}) {
    return (
        <>
            {hint && (
                <p id={hintId} className="hd-pesan">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="hd-pesan hd-pesan--galat">
                    {error}
                </p>
            )}
        </>
    );
}

/**
 * Pilihan HD-2D (Tahap B6): `<select>` bawaan browser di dalam kolom gelap
 * bergaris emas yang sama dengan HdInput, jadi papan ketik dan pembaca layar
 * tetap bekerja seperti biasa.
 */
export function HdSelect({
    label,
    hideLabel = false,
    hint,
    error,
    className,
    id,
    disabled,
    children,
    ...rest
}: FieldProps & Omit<ComponentPropsWithRef<'select'>, 'className'>) {
    const ids = useFieldIds(id, hint, error);

    return (
        <div className={cn('hd-isian', className)}>
            <label
                htmlFor={ids.fieldId}
                className={cn('hd-label', hideLabel && 'sr-only')}
            >
                {label}
            </label>
            <div
                className="hd-kolom hd-kolom--pilihan"
                data-galat={error ? '' : undefined}
                data-nonaktif={disabled ? '' : undefined}
            >
                <select
                    id={ids.fieldId}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={ids.describedBy}
                    {...rest}
                >
                    {children}
                </select>
            </div>
            <FieldMessages hint={hint} error={error} {...ids} />
        </div>
    );
}

/** Pesan galat 422 yang tampil, tanpa duplikat dan tanpa yang kosong. */
export function errorMessages(
    errors: Record<string, string | undefined>,
): string[] {
    return [...new Set(Object.values(errors).filter((m): m is string => !!m))];
}

/**
 * Ringkasan galat form (Tahap B6). Wadahnya selalu ada dengan
 * `role="alert"`, jadi pembaca layar mengumumkan galat begitu server menolak
 * isian; tiap galat tetap tampil juga di bawah isiannya. Kosong = tidak terlihat.
 */
export function HdFormErrors({
    errors,
    title = 'Periksa isian berikut',
    className,
}: {
    errors: Record<string, string | undefined>;
    title?: string;
    className?: string;
}) {
    const messages = errorMessages(errors);

    return (
        <div
            role="alert"
            className={cn(messages.length > 0 && 'hd-galat-ringkas', className)}
        >
            {messages.length > 0 && (
                <>
                    <p className="hd-galat-ringkas__judul">{title}</p>
                    <ul>
                        {messages.map((m) => (
                            <li key={m}>{m}</li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}
