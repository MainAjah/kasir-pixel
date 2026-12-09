import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronsUpDown,
    LogOut,
    Settings,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { activeLink, menuFor, ROLE_LABELS } from '@/components/layout/menu';
import type { MenuGroup } from '@/components/layout/menu';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useInitials } from '@/hooks/use-initials';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { dashboard, logout } from '@/routes';
import { edit } from '@/routes/profile';

/**
 * Ikon grup: gambar pemilik (Beranda, Kasir, Inventaris, Laporan) tetap
 * dipakai; grup tanpa gambar memakai ikon garis emas.
 */
function GroupIcon({ group }: { group: MenuGroup }) {
    if (group.image) {
        return <img src={group.image} alt="" />;
    }

    return group.icon === 'anggota' ? <Users /> : <ShieldCheck />;
}

/** Tooltip nama grup, hanya saat menu diciutkan jadi ikon. */
function CollapsedTip({
    label,
    show,
    children,
}: {
    label: string;
    show: boolean;
    children: ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent side="right" align="center" hidden={!show}>
                {label}
            </TooltipContent>
        </Tooltip>
    );
}

function HdNavUser({ collapsed }: { collapsed: boolean }) {
    const { auth } = usePage().props;
    const { isMobile } = useSidebar();
    const getInitials = useInitials();
    const cleanup = useMobileNavigation();

    if (!auth.user) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="hd-menu__pengguna"
                    data-test="sidebar-menu-button"
                >
                    <span className="hd-menu__inisial" aria-hidden="true">
                        {getInitials(auth.user.name)}
                    </span>
                    <span className="hd-menu__teks grid min-w-0">
                        <span className="truncate font-semibold">
                            {auth.user.name}
                        </span>
                        <span className="hd-menu__peran">
                            {auth.user.email}
                        </span>
                    </span>
                    <ChevronsUpDown
                        className="hd-menu__panah"
                        aria-hidden="true"
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="hd-menu-pop w-(--radix-dropdown-menu-trigger-width)"
                align="end"
                side={isMobile ? 'bottom' : collapsed ? 'right' : 'top'}
            >
                <DropdownMenuLabel className="px-2.5 py-1.5 font-normal">
                    <span className="block truncate font-semibold">
                        {auth.user.name}
                    </span>
                    <span className="hd-menu-pop__surel block truncate">
                        {auth.user.email}
                    </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-(--hd-garis-dalam)" />
                <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                        <Link
                            className="flex w-full cursor-pointer"
                            href={edit()}
                            prefetch
                            onClick={cleanup}
                        >
                            <Settings aria-hidden="true" />
                            Pengaturan
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="bg-(--hd-garis-dalam)" />
                <DropdownMenuItem asChild>
                    <Link
                        className="flex w-full cursor-pointer"
                        href={logout()}
                        as="button"
                        onClick={() => {
                            cleanup();
                            router.flushAll();
                        }}
                        data-test="logout-button"
                    >
                        <LogOut aria-hidden="true" />
                        Keluar
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/**
 * Menu samping HD-2D (Tahap B6): panel gelap bergaris emas, judul grup
 * Cinzel, grup aktif bertanda berlian emas. Susunan dan hak tiap peran tetap
 * dari components/layout/menu.ts (penjaga sebenarnya middleware di server).
 * Di atas komponen Sidebar shadcn: Ctrl+B menciutkan, di HP jadi laci.
 */
export default function HdSidebar() {
    const page = usePage();
    const roles = page.props.auth.roles;
    const groups = menuFor(roles);
    const active = activeLink(groups, page.url.split('?')[0]);
    const roleLabel = roles.map((r) => ROLE_LABELS[r] ?? r).join(', ');
    const { state, isMobile } = useSidebar();
    const collapsed = state === 'collapsed' && !isMobile;

    return (
        <Sidebar collapsible="icon" className="hd-menu">
            <SidebarHeader className="p-2 pb-0">
                <CollapsedTip label="Beranda" show={collapsed}>
                    <Link
                        href={dashboard()}
                        prefetch
                        className="hd-menu__merek"
                    >
                        <span className="hd-menu__lambang" aria-hidden="true" />
                        <span className="hd-menu__teks grid min-w-0">
                            <span className="hd-menu__nama">
                                Kasir Koperasi
                            </span>
                            {roleLabel && (
                                <span className="hd-menu__peran">
                                    Masuk sebagai {roleLabel}
                                </span>
                            )}
                        </span>
                    </Link>
                </CollapsedTip>
            </SidebarHeader>

            <hr className="hd-menu__garis" />

            <SidebarContent className="[scrollbar-width:thin] [scrollbar-color:var(--hd-emas-tua)_transparent]">
                <nav aria-label="Menu utama">
                    <ul className="hd-menu__daftar">
                        {groups.map((group) => {
                            const groupActive =
                                active?.group.title === group.title;
                            const first =
                                group.href ?? group.items?.[0]?.href ?? '#';

                            return (
                                <li key={group.title}>
                                    <CollapsedTip
                                        label={group.title}
                                        show={collapsed}
                                    >
                                        <Link
                                            href={first}
                                            prefetch
                                            className="hd-menu__grup"
                                            data-aktif={
                                                groupActive ? '' : undefined
                                            }
                                            aria-current={
                                                groupActive && !active?.link
                                                    ? 'page'
                                                    : undefined
                                            }
                                        >
                                            <span
                                                className="hd-menu__ikon"
                                                aria-hidden="true"
                                            >
                                                <GroupIcon group={group} />
                                            </span>
                                            <span className="hd-menu__label">
                                                {group.title}
                                            </span>
                                        </Link>
                                    </CollapsedTip>

                                    {group.items && group.items.length > 0 && (
                                        <ul className="hd-menu__anak">
                                            {group.items.map((item) => (
                                                <li key={item.href}>
                                                    <Link
                                                        href={item.href}
                                                        prefetch
                                                        className="hd-menu__sub"
                                                        aria-current={
                                                            active?.link
                                                                ?.href ===
                                                            item.href
                                                                ? 'page'
                                                                : undefined
                                                        }
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </SidebarContent>

            <hr className="hd-menu__garis" />

            <SidebarFooter className="hd-menu__kaki">
                <HdNavUser collapsed={collapsed} />
            </SidebarFooter>
        </Sidebar>
    );
}
