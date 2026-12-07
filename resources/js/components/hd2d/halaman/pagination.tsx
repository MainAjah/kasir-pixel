import { Link } from '@inertiajs/react';
import { formatNumber } from '@/lib/format';
import type { PaginationLink } from '@/types';

/**
 * Navigasi halaman HD-2D (Tahap B6). Isi dan perilakunya sama dengan
 * Pagination lama: tautan dari server, halaman aktif `aria-current`, dan
 * keterangan "Menampilkan x–y dari z".
 */
export default function HdPagination({
    links,
    from,
    to,
    total,
}: {
    links: PaginationLink[];
    from?: number | null;
    to?: number | null;
    total?: number;
}) {
    const summary =
        total !== undefined && total > 0 && from && to
            ? `Menampilkan ${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(total)}`
            : null;

    if (links.length <= 3 && summary === null) {
        return null;
    }

    return (
        <div className="hd-halaman-nav">
            {summary && <p className="hd-halaman-nav__ringkas">{summary}</p>}
            {links.length > 3 && (
                <nav className="hd-halaman-nav__daftar" aria-label="Halaman">
                    {links.map((link, i) => {
                        const previous = link.label.includes('Previous');
                        const next = link.label.includes('Next');
                        const label = previous ? '‹' : next ? '›' : link.label;
                        const name = previous
                            ? 'Halaman sebelumnya'
                            : next
                              ? 'Halaman berikutnya'
                              : undefined;

                        return link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                className="hd-halaman-nav__item"
                                aria-current={link.active ? 'page' : undefined}
                                aria-label={name}
                                preserveScroll
                            >
                                {label}
                            </Link>
                        ) : (
                            <span
                                key={i}
                                className="hd-halaman-nav__item"
                                data-nonaktif=""
                                aria-hidden={name ? 'true' : undefined}
                            >
                                {label}
                            </span>
                        );
                    })}
                </nav>
            )}
        </div>
    );
}
