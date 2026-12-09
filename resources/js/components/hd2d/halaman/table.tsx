import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, ThHTMLAttributes } from 'react';
import { HdCorners } from '@/components/hd2d/panel';
import { cn } from '@/lib/utils';
import { ariaSort, nextSort, sortAnnouncement, sortRows } from './table-logic';
import type { SortState, SortValue } from './table-logic';

export type SortColumns<T> = Record<
    string,
    { label: string; value: (row: T) => SortValue }
>;

export type TableSort<T> = {
    rows: T[];
    state: SortState;
    message: string;
    toggle: (key: string) => void;
};

/**
 * Pengurutan tabel di browser (Tahap B6). `columns` sebaiknya konstanta di
 * luar komponen. Klik judul kolom: naik → turun → urutan asal.
 */
export function useTableSort<T>(
    rows: readonly T[],
    columns: SortColumns<T>,
): TableSort<T> {
    const [state, setState] = useState<SortState>(null);
    const [message, setMessage] = useState('');
    const sorted = useMemo(() => {
        const column = state ? columns[state.key] : undefined;

        return state && column
            ? sortRows(rows, column.value, state.dir)
            : [...rows];
    }, [rows, columns, state]);

    return {
        rows: sorted,
        state,
        message,
        toggle: (key) => {
            const next = nextSort(state, key);

            setState(next);
            setMessage(sortAnnouncement(next, columns[key]?.label ?? key));
        },
    };
}

type ThProps = Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> & {
    align?: 'kiri' | 'kanan' | 'tengah';
    /** Kunci kolom di `useTableSort`; tanpa ini judul kolom biasa. */
    col?: string;
    sort?: Pick<TableSort<unknown>, 'state' | 'toggle'>;
};

/**
 * Judul kolom. Bila bisa diurutkan, isinya tombol dan `aria-sort` dipasang
 * hanya pada kolom yang sedang mengurutkan.
 */
export function HdTh({
    align = 'kiri',
    col,
    sort,
    className,
    children,
    ...rest
}: ThProps) {
    const alignClass =
        align === 'kanan'
            ? 'hd-tabel__kanan'
            : align === 'tengah'
              ? 'hd-tabel__tengah'
              : undefined;

    if (!col || !sort) {
        return (
            <th scope="col" className={cn(alignClass, className)} {...rest}>
                {children}
            </th>
        );
    }

    const active = sort.state?.key === col ? sort.state.dir : undefined;

    return (
        <th
            scope="col"
            aria-sort={ariaSort(sort.state, col)}
            data-urut=""
            className={cn(alignClass, className)}
            {...rest}
        >
            <button
                type="button"
                className="hd-urut"
                data-arah={active}
                onClick={() => sort.toggle(col)}
            >
                <span>{children}</span>
                <span className="hd-urut__panah" aria-hidden="true" />
            </button>
        </th>
    );
}

/** Wadah bergulir mendatar yang hanya bisa difokus bila memang bergulir. */
function useScrollable() {
    const ref = useRef<HTMLDivElement>(null);
    const [scrollable, setScrollable] = useState(false);

    useLayoutEffect(() => {
        const el = ref.current;

        if (!el) {
            return;
        }

        const check = () => setScrollable(el.scrollWidth > el.clientWidth + 1);
        const observer = new ResizeObserver(check);

        observer.observe(el);

        if (el.firstElementChild) {
            observer.observe(el.firstElementChild);
        }

        check();

        return () => observer.disconnect();
    }, []);

    return { ref, scrollable };
}

type TableProps = {
    /** Nama tabel untuk pembaca layar (caption tersembunyi). */
    caption: string;
    /** Keterangan kecil di bawah tabel, mis. cara mengurutkan. */
    note?: ReactNode;
    /** Pesan wilayah status dari `useTableSort`. */
    sortMessage?: string;
    busy?: boolean;
    className?: string;
    children: ReactNode;
};

/**
 * Tabel padat HD-2D (Tahap B6): bingkai garis emas ganda dengan berlian
 * sudut, judul kolom Cinzel emas, isi Spectral 14 px, angka tabular.
 */
export default function HdTable({
    caption,
    note,
    sortMessage,
    busy = false,
    className,
    children,
}: TableProps) {
    const { ref, scrollable } = useScrollable();

    return (
        <div className={className}>
            <div className="hd-tabel-bingkai">
                <HdCorners />
                <div
                    ref={ref}
                    className="hd-tabel-gulir"
                    tabIndex={scrollable ? 0 : undefined}
                    role={scrollable ? 'region' : undefined}
                    aria-label={scrollable ? caption : undefined}
                >
                    <table className="hd-tabel" aria-busy={busy || undefined}>
                        <caption className="sr-only">{caption}</caption>
                        {children}
                    </table>
                </div>
            </div>
            {note && <p className="hd-tabel__catatan">{note}</p>}
            {sortMessage !== undefined && (
                <p role="status" className="sr-only">
                    {sortMessage}
                </p>
            )}
        </div>
    );
}
