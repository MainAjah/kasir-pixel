import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Bagian halaman HD-2D (Tahap B6): judul Cinzel emas (h2, di bawah judul
 * halaman di header), keterangan redup bila ada, lalu isinya.
 */
export default function HdSection({
    title,
    description,
    children,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={cn('hd-bagian', className)}>
            <h2 className="hd-bagian__judul">{title}</h2>
            {description && <p className="hd-pengantar">{description}</p>}
            {children}
        </section>
    );
}
