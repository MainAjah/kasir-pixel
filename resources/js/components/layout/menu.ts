/**
 * Susunan menu samping (Tahap 5E-1, disetujui pemilik): Beranda; Inventaris;
 * Laporan; Anggota; Admin. Grup Kasir dihapus 7 Des 2026: layar jual ada di
 * Beranda, dan Riwayat dibuka dari kotak kasir. Tiap peran hanya melihat yang
 * boleh dibukanya; penjaga sebenarnya tetap middleware di server.
 */
import AccessController from '@/actions/App/Http/Controllers/Admin/AccessController';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import CategoryController from '@/actions/App/Http/Controllers/Inventory/CategoryController';
import ProductController from '@/actions/App/Http/Controllers/Inventory/ProductController';
import StockAdjustmentController from '@/actions/App/Http/Controllers/Inventory/StockAdjustmentController';
import StockReceiptController from '@/actions/App/Http/Controllers/Inventory/StockReceiptController';
import SupplierController from '@/actions/App/Http/Controllers/Inventory/SupplierController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import InventoryReportController from '@/actions/App/Http/Controllers/Reports/InventoryReportController';
import SalesReportController from '@/actions/App/Http/Controllers/Reports/SalesReportController';
import { dashboard } from '@/routes';
// Ikon gambar pemilik (latar dibuang, kisi paling besar 36 piksel), dipakai menu samping.
import berandaImage from '../../../images/menu/beranda.png';
import inventarisImage from '../../../images/menu/inventaris.png';
import laporanImage from '../../../images/menu/laporan.png';

export type Role = 'admin' | 'kasir' | 'bendahara';

/**
 * Nama ikon grup menu. Dipindah dari `beranda/pixel-icons.ts` di Tahap B6b
 * saat ikon pixel menu kopi lama dihapus; menu HD-2D memakai gambar pemilik
 * (`image`) atau ikon lucide untuk Anggota dan Hak akses.
 */
export type MenuIconName =
    | 'produk'
    | 'stok'
    | 'laporan'
    | 'pengguna'
    | 'kasir'
    | 'anggota'
    | 'keluar'
    | 'hak-akses'
    | 'beranda'
    | 'toko';

/** Nama peran di layar (dipindah dari admin/pixel-table.tsx di Tahap B6). */
export const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    kasir: 'Kasir',
    bendahara: 'Bendahara',
};

export type MenuLink = {
    title: string;
    /** Keterangan singkat di bawah judul halaman pada header. */
    subtitle: string;
    href: string;
    roles: Role[];
};

export type MenuGroup = {
    title: string;
    icon: MenuIconName;
    /** Ikon gambar dari pemilik; bila ada, dipakai menggantikan ikon bawaan. */
    image?: string;
    /** Grup satu tautan (Beranda, Anggota) memakai `href`; grup lain punya `items`. */
    href?: string;
    subtitle?: string;
    roles: Role[];
    items?: MenuLink[];
    /** Jalur lain yang termasuk grup ini tanpa tautan sendiri (mis. tab Stok Keluar). */
    paths?: string[];
};

const ALL: Role[] = ['admin', 'kasir', 'bendahara'];
const ADMIN: Role[] = ['admin'];

export const MENU: MenuGroup[] = [
    {
        title: 'Beranda',
        icon: 'beranda',
        image: berandaImage,
        href: dashboard.url(),
        subtitle: 'Suasana toko hari ini',
        roles: ALL,
    },
    {
        title: 'Inventaris',
        icon: 'stok',
        image: inventarisImage,
        roles: ['admin', 'kasir'],
        // Tahap 5E-2: tab Stok Keluar hanya dibuka lewat kepala Inventaris.
        paths: ['/stok-keluar'],
        items: [
            {
                title: 'Produk',
                subtitle: 'Data barang dan stok',
                href: ProductController.index.url(),
                roles: ['admin', 'kasir'],
            },
            {
                title: 'Barang masuk',
                subtitle: 'Penerimaan barang dari pemasok',
                href: StockReceiptController.index.url(),
                roles: ADMIN,
            },
            {
                title: 'Penyesuaian stok',
                subtitle: 'Koreksi stok lewat ledger',
                href: StockAdjustmentController.create.url(),
                roles: ADMIN,
            },
            {
                title: 'Supplier',
                subtitle: 'Pemasok barang',
                href: SupplierController.index.url(),
                roles: ADMIN,
            },
            {
                title: 'Kategori',
                subtitle: 'Pengelompokan produk',
                href: CategoryController.index.url(),
                roles: ADMIN,
            },
        ],
    },
    {
        title: 'Laporan',
        icon: 'laporan',
        image: laporanImage,
        roles: ADMIN,
        items: [
            {
                title: 'Penjualan',
                subtitle: 'Laporan penjualan',
                href: SalesReportController.index.url(),
                roles: ADMIN,
            },
            {
                title: 'Inventaris',
                subtitle: 'Laporan stok dan mutasi',
                href: InventoryReportController.index.url(),
                roles: ADMIN,
            },
        ],
    },
    {
        title: 'Anggota',
        icon: 'anggota',
        href: MemberController.index.url(),
        subtitle: 'Anggota dan simpanan',
        roles: ['admin', 'bendahara'],
    },
    {
        title: 'Admin',
        icon: 'hak-akses',
        roles: ADMIN,
        items: [
            {
                title: 'Pengguna',
                subtitle: 'Akun yang bisa masuk',
                href: UserController.index.url(),
                roles: ADMIN,
            },
            {
                title: 'Hak akses',
                subtitle: 'Halaman yang bisa dibuka tiap peran',
                href: AccessController.index.url(),
                roles: ADMIN,
            },
        ],
    },
];

/** Menu yang boleh dilihat peran-peran ini (grup kosong dibuang). */
export function menuFor(roles: readonly string[]): MenuGroup[] {
    const can = (allowed: Role[]) => allowed.some((r) => roles.includes(r));

    return MENU.filter((g) => can(g.roles))
        .map((g) => ({
            ...g,
            items: g.items?.filter((i) => can(i.roles)),
        }))
        .filter((g) => g.href !== undefined || (g.items?.length ?? 0) > 0);
}

/**
 * Tautan menu yang cocok dengan alamat sekarang: yang awalan jalurnya paling
 * panjang (misalnya /produk/3/ubah → Produk). null bila tidak ada.
 */
export function activeLink(
    groups: MenuGroup[],
    path: string,
): { group: MenuGroup; link: MenuLink | null } | null {
    let best: { group: MenuGroup; link: MenuLink | null; len: number } | null =
        null;

    const consider = (
        group: MenuGroup,
        href: string,
        link: MenuLink | null,
    ) => {
        const base = new URL(href, 'http://x').pathname.replace(/\/$/, '');
        const hit =
            base === ''
                ? path === '/'
                : path === base || path.startsWith(`${base}/`);

        if (hit && (best === null || base.length > best.len)) {
            best = { group, link, len: base.length };
        }
    };

    for (const group of groups) {
        if (group.href) {
            consider(group, group.href, null);
        }

        for (const extra of group.paths ?? []) {
            consider(group, extra, null);
        }

        for (const link of group.items ?? []) {
            consider(group, link.href, link);
        }
    }

    if (best === null) {
        return null;
    }

    const { group, link } = best;

    return { group, link };
}
