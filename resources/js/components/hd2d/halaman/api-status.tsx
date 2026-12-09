import HdButton from '@/components/hd2d/button';
import { HdCorners } from '@/components/hd2d/panel';
import type { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

/** Kotak "sedang memuat" HD-2D (Tahap B6), pengganti ApiLoading lama. */
export function HdApiLoading({ label }: { label: string }) {
    return (
        <div role="status" className="hd-panel hd-status-api">
            <HdCorners />
            <span aria-hidden="true" className="hd-status-api__berlian" />
            <span className="hd-judul text-base">{label}…</span>
        </div>
    );
}

/** Pesan galat memuat data dengan tombol Coba lagi (kecuali 403). */
export function HdApiError({
    error,
    onRetry,
    className,
}: {
    error: ApiError;
    onRetry?: () => void;
    className?: string;
}) {
    return (
        <div role="alert" className={cn('hd-panel hd-status-api', className)}>
            <HdCorners />
            <span className="hd-status-api__galat">{error.message}</span>
            {onRetry && error.status !== 403 && (
                <HdButton variant="sekunder" size="kecil" onClick={onRetry}>
                    Coba lagi
                </HdButton>
            )}
        </div>
    );
}
