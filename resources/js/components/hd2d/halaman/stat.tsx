import type { ReactNode } from 'react';
import { HdCorners } from '@/components/hd2d/panel';
import { cn } from '@/lib/utils';

/**
 * Kartu angka HD-2D (Tahap B6): panel kecil bergaris emas ganda, label,
 * angka besar Cinzel, petunjuk, dan ikon piksel di kanan.
 */
export default function HdStat({
    label,
    value,
    hint,
    icon,
    tone = 'emas',
}: {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    icon?: ReactNode;
    tone?: 'emas' | 'hijau' | 'merah';
}) {
    return (
        <div
            className={cn(
                'hd-panel hd-kartu-angka',
                tone !== 'emas' && `hd-kartu-angka--${tone}`,
            )}
        >
            <HdCorners />
            <p className="hd-kartu-angka__label">{label}</p>
            {icon && (
                <span className="hd-kartu-angka__ikon" aria-hidden="true">
                    {icon}
                </span>
            )}
            <p className="hd-kartu-angka__nilai">{value}</p>
            {hint && <p className="hd-kartu-angka__petunjuk">{hint}</p>}
        </div>
    );
}
