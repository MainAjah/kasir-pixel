import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
    label: ReactNode;
};

/** Centang HD-2D (Tahap B6): kotak bergaris emas, berlian emas saat dicentang. */
export default function HdCheckbox({ label, className, ...rest }: Props) {
    return (
        <label className={cn('hd-centang', className)}>
            <input type="checkbox" {...rest} />
            <span>{label}</span>
        </label>
    );
}
