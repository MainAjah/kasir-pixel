import { usePage } from '@inertiajs/react';
import type { CSSProperties, ReactNode } from 'react';
import HdPageHeader from '@/components/hd2d/halaman/header';
import HdSidebar from '@/components/hd2d/halaman/sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';
import '../../../css/hd2d.css';
import '../../../css/hd2d-halaman.css';

/** Gambar senja yang sama dengan latar cadangan login dan kasir. */
const LATAR = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Latar halaman: `buram` = gambar senja buram tanpa adegan 3D (halaman tabel);
 * `adegan` = halaman memasang adegan HD-2D sendiri (hanya Beranda), jadi
 * kerangka tidak memasang gambar buram.
 */
export type HdLatar = 'buram' | 'adegan';

/**
 * Kerangka halaman HD-2D (Tahap B6): menu samping dan header HD-2D, lalu isi
 * halaman. Kerangka ini sendiri tidak memuat three.js.
 *
 * Dipasang per halaman lewat `hdPageLayout()`, sehingga CSS-nya hanya ikut
 * halaman HD-2D; halaman kelompok B tetap memakai kerangka lama sampai B6b.
 */
export default function HdPageLayout({
    breadcrumbs = [],
    latar = 'buram',
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    latar?: HdLatar;
    children: ReactNode;
}) {
    const isOpen = usePage().props.sidebarOpen;

    return (
        <SidebarProvider
            defaultOpen={isOpen}
            className={cn(
                'hd-halaman',
                latar === 'adegan' && 'hd-halaman--adegan',
            )}
            style={
                {
                    '--sidebar-width': '17rem',
                    '--sidebar-width-icon': '3.75rem',
                } as CSSProperties
            }
        >
            <a href="#isi-halaman" className="hd-lewati">
                Lewati ke isi halaman
            </a>
            {latar === 'buram' && (
                <div
                    className="hd-halaman__latar"
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${LATAR})` }}
                />
            )}
            <HdSidebar />
            <SidebarInset className="hd-halaman__isi">
                <HdPageHeader breadcrumbs={breadcrumbs} />
                <div
                    id="isi-halaman"
                    tabIndex={-1}
                    className="hd-halaman__konten"
                >
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}

/** `Halaman.layout = hdPageLayout([...breadcrumbs])` untuk halaman HD-2D. */
export function hdPageLayout(
    breadcrumbs: BreadcrumbItem[],
    latar: HdLatar = 'buram',
) {
    return (page: ReactNode) => (
        <HdPageLayout breadcrumbs={breadcrumbs} latar={latar}>
            {page}
        </HdPageLayout>
    );
}
