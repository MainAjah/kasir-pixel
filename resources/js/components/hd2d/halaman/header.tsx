import { usePage } from '@inertiajs/react';
import { PanelLeft } from 'lucide-react';
import { activeLink, menuFor } from '@/components/layout/menu';
import { useSidebar } from '@/components/ui/sidebar';
import { useNow } from '@/hooks/use-now';
import { formatHeaderJam, formatHeaderTanggal } from '@/lib/format';
import type { BreadcrumbItem } from '@/types';

/**
 * Header halaman HD-2D (Tahap B6): tombol menu, judul Cinzel emas dari
 * breadcrumb terakhir, keterangan dari menu, serta tanggal dan jam WITA.
 * Isinya sama dengan header piksel lama.
 */
export default function HdPageHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItem[];
}) {
    const page = usePage();
    const path = page.url.split('?')[0];
    const active = activeLink(menuFor(page.props.auth.roles), path);
    const title =
        breadcrumbs.at(-1)?.title ??
        active?.link?.title ??
        active?.group.title ??
        '';
    const subtitle =
        active?.link?.subtitle ??
        active?.group.subtitle ??
        breadcrumbs
            .slice(0, -1)
            .map((b) => b.title)
            .join(' / ');
    const now = useNow();
    const { toggleSidebar, isMobile, openMobile, open } = useSidebar();

    return (
        <header className="hd-kepala">
            <button
                type="button"
                className="hd-tombol-ikon"
                onClick={toggleSidebar}
                aria-label="Menu samping"
                aria-expanded={isMobile ? openMobile : open}
                title="Buka atau ciutkan menu (Ctrl+B)"
            >
                <PanelLeft aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
                <h1 className="hd-judul hd-kepala__judul">{title}</h1>
                {subtitle && (
                    <p className="hd-kepala__keterangan">{subtitle}</p>
                )}
            </div>

            <time
                dateTime={now?.toISOString()}
                className="hd-kepala__jam"
                aria-live="off"
            >
                {now ? (
                    <>
                        <span className="hd-kepala__tanggal">
                            {formatHeaderTanggal(now)}
                        </span>
                        <span className="hd-kepala__pukul">
                            {formatHeaderJam(now)}
                        </span>
                    </>
                ) : (
                    <span className="hd-kepala__tanggal">&nbsp;</span>
                )}
            </time>
        </header>
    );
}
