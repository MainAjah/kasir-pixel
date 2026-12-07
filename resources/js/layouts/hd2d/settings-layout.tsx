import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import HdPageLayout from '@/layouts/hd2d/page-layout';
import { toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { BreadcrumbItem } from '@/types';

const SECTIONS = [
    { title: 'Profil', href: editProfile() },
    { title: 'Keamanan', href: editSecurity() },
    { title: 'Tampilan', href: editAppearance() },
];

/** Tab bagian pengaturan: tautan biasa, yang aktif `aria-current="page"`. */
function HdSettingsNav() {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <nav aria-label="Bagian pengaturan" className="hd-tab-daftar">
            {SECTIONS.map((s) => (
                <Link
                    key={toUrl(s.href)}
                    href={s.href}
                    aria-current={
                        isCurrentOrParentUrl(s.href) ? 'page' : undefined
                    }
                    className="hd-tab"
                >
                    {s.title}
                </Link>
            ))}
        </nav>
    );
}

/**
 * Kerangka pengaturan HD-2D (Tahap B6, pengganti `layouts/settings/layout`):
 * kerangka halaman HD-2D, tab Profil, Keamanan, Tampilan, lalu isi halaman.
 */
export function hdSettingsLayout(
    section: string,
    href: BreadcrumbItem['href'],
) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pengaturan', href: editProfile() },
        { title: section, href },
    ];

    return (page: ReactNode) => (
        <HdPageLayout breadcrumbs={breadcrumbs}>
            <HdSettingsNav />
            <div className="hd-pengaturan">{page}</div>
        </HdPageLayout>
    );
}
