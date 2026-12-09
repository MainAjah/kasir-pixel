import type { ReactNode } from 'react';
import HdPanel from '@/components/hd2d/panel';
import HdShopkeeperDialog from '@/components/hd2d/shopkeeper-dialog';
import type { HdTone } from '@/components/hd2d/shopkeeper-dialog';
import '../../../css/hd2d-login.css';
import '../../../css/hd2d-halaman.css';

/** Concept art senja (Tahap A), sama dengan latar cadangan login. */
const LATAR = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Kerangka halaman auth selain login (Tahap B6b): lupa sandi, atur ulang
 * sandi, konfirmasi sandi, dan kode dua langkah. Mengikuti login B3 (panel di
 * kanan mulai 1024 px, dialog penjaga toko di bawahnya), tetapi latarnya
 * gambar statis: halaman ini tidak memuat three.js dan tidak punya animasi
 * masuk. Panel dan dialog dipasang halaman (`HdAuthPanel`, `HdAuthDialog`)
 * di dalam form-nya, seperti login, karena kalimat dialog bergantung pada
 * galat dan status form.
 */
export default function HdAuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="hd-akar hd-login">
            <div className="hd-login__adegan" aria-hidden="true">
                <img
                    src={LATAR}
                    alt=""
                    className="hd-login__cadangan"
                    decoding="async"
                />
            </div>

            <main className="hd-login__isi">{children}</main>
        </div>
    );
}

/**
 * Dipasang sebagai `Halaman.layout` oleh tiap halaman auth, bukan di app.tsx,
 * agar CSS login dan halaman HD-2D tidak ikut ke bundel utama.
 */
export const hdAuthLayout = (page: ReactNode) => (
    <HdAuthLayout>{page}</HdAuthLayout>
);

/** Panel auth: judul berpendar dan keterangan seperti login B3. */
export function HdAuthPanel({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <HdPanel className="hd-login__panel" aria-labelledby="auth-judul">
            <header className="hd-login__kepala">
                <h1 id="auth-judul" className="hd-judul hd-login__judul">
                    {title}
                </h1>
                <p className="hd-login__keterangan">{description}</p>
            </header>
            <div className="hd-login__isian">{children}</div>
        </HdPanel>
    );
}

/** Dialog penjaga toko di bawah panel; kalimatnya dari `authDialogLine`. */
export function HdAuthDialog({
    message,
    tone,
}: {
    message: string;
    tone: HdTone;
}) {
    return (
        <HdShopkeeperDialog
            className="hd-login__dialog"
            message={message}
            tone={tone}
        />
    );
}
