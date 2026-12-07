import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import scrollCss from '../../../css/hd2d-struk.css?raw';
import { cn } from '@/lib/utils';
import {
    SCROLL_UNROLL,
    scrollUnrollFrames,
    shouldUnroll,
} from './scroll-logic';

/**
 * Gaya gulungan (resources/css/hd2d-struk.css) sebagai <style> React: dipasang
 * sekali di <head> (href sama, tidak digandakan) dan hanya oleh halaman yang
 * memakai gulungan, tanpa berkas CSS baru di peta muat chunk utama.
 */
export const SCROLL_CSS: string = scrollCss;

type Props = {
    children: ReactNode;
    /** Nama untuk pembaca layar, misalnya "Isi struk INV-...". */
    label: string;
    /**
     * Kertas dibatasi tingginya lalu digulir di dalam (modal). Tanpa ini
     * kertas setinggi isinya.
     */
    scrollable?: boolean;
    /** Ringkas: jarak dalam lebih kecil (panel kasir). */
    compact?: boolean;
    className?: string;
};

/**
 * Gulungan perkamen HD-2D (Tahap B5) untuk struk di layar: kertas krem di
 * antara dua rol kayu. Saat muncul, gulungan terbuka dari atas ke bawah
 * dalam 0,48 detik (batas 0,6 detik). Klik gulungan, tombol apa pun, atau
 * mulai mencetak langsung menyelesaikannya; saat gerak dikurangi gulungan
 * langsung terbuka. Isi selalu ada di DOM sejak awal (pembaca layar tidak
 * menunggu), dan tombol di luar gulungan bisa dipakai kapan saja. Hanya
 * untuk layar: lembar gaya cetak menyembunyikan `.struk-layar`.
 */
export default function HdScroll({
    children,
    label,
    scrollable = false,
    compact = false,
    className,
}: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const paperRef = useRef<HTMLDivElement>(null);
    const rollerRef = useRef<HTMLSpanElement>(null);

    // Sebelum dicat pertama: tanpa kedip kertas penuh lalu tertutup.
    useLayoutEffect(() => {
        const root = rootRef.current;
        const paper = paperRef.current;
        const roller = rollerRef.current;

        if (!root || !paper || !roller) {
            return;
        }

        const reduced =
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
            false;

        if (
            !shouldUnroll({
                reduced,
                canAnimate: typeof paper.animate === 'function',
            })
        ) {
            root.dataset.keadaan = 'terbuka';

            return;
        }

        const frames = scrollUnrollFrames(paper.getBoundingClientRect().height);
        const timing: KeyframeAnimationOptions = {
            duration: SCROLL_UNROLL.ms,
            easing: SCROLL_UNROLL.easing,
        };
        const animations = [
            paper.animate(frames.paper, timing),
            roller.animate(frames.roller, timing),
        ];
        root.dataset.keadaan = 'membuka';

        const skip = () => animations.forEach((a) => a.finish());
        const stopListening = () => {
            root.removeEventListener('pointerdown', skip);
            window.removeEventListener('keydown', skip, true);
            window.removeEventListener('beforeprint', skip);
        };

        root.addEventListener('pointerdown', skip);
        window.addEventListener('keydown', skip, true);
        window.addEventListener('beforeprint', skip);
        animations[0].finished.then(
            () => {
                root.dataset.keadaan = 'terbuka';
                stopListening();
            },
            // Dibatalkan saat dilepas: tidak ada yang perlu dirapikan.
            () => {},
        );

        return () => {
            stopListening();
            animations.forEach((a) => a.cancel());
        };
    }, []);

    return (
        <>
            <style href="hd2d-struk" precedence="hd2d">
                {SCROLL_CSS}
            </style>
            <div
                ref={rootRef}
                className={cn(
                    'hd-gulungan struk-layar',
                    scrollable && 'hd-gulungan--gulir',
                    compact && 'hd-gulungan--ringkas',
                    className,
                )}
            >
                <span
                    aria-hidden="true"
                    className="hd-gulungan__rol hd-gulungan__rol--atas"
                />
                <div
                    ref={paperRef}
                    className="hd-gulungan__kertas"
                    {...(scrollable
                        ? { role: 'region', tabIndex: 0, 'aria-label': label }
                        : { role: 'group', 'aria-label': label })}
                >
                    {children}
                </div>
                <span
                    ref={rollerRef}
                    aria-hidden="true"
                    className="hd-gulungan__rol hd-gulungan__rol--bawah"
                />
            </div>
        </>
    );
}
