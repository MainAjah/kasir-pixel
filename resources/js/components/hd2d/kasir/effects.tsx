import { useEffect, useEffectEvent, useRef } from 'react';
import type { RefObject } from 'react';
import type { HD2DScene, ViewFrame } from '@/hd2d/scene/hd2d-scene';
import { onStoreEvent } from '@/lib/store-events';
import {
    KASIR_EFFECTS,
    KASIR_XP,
    coinArc,
    productIcon,
    stallScreenPoint,
} from '../kasir-logic';
import { useReducedMotion } from '../use-reduced-motion';

type Point = { x: number; y: number };

const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const EASE_ARC = 'cubic-bezier(0.3, 0.7, 0.4, 1)';

/** Titik tengah elemen pertama yang terlihat (lebar dan tinggi > 0). */
function visibleCenter(elements: (Element | null | undefined)[]): Point | null {
    for (const el of elements) {
        const box = el?.getBoundingClientRect();

        if (box && box.width > 0 && box.height > 0) {
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        }
    }

    return null;
}

const at = ({ x, y }: Point, scale = 1, extra = '') =>
    `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${scale})${extra}`;

type Props = {
    /** Adegan 3D (null saat memuat atau di latar cadangan). */
    scene: HD2DScene | null;
    /** Kotak adegan di halaman: asal efek di lapak. */
    stageRef: RefObject<HTMLElement | null>;
    /** Bingkai gambar adegan saat ini (`setViewFrame`), null = layar penuh. */
    frameRef?: RefObject<ViewFrame | null>;
    /** Kotak level dan XP di bilah status: tujuan koin. */
    xpRef: RefObject<HTMLElement | null>;
    /**
     * Ikon barang yang terbang ke keranjang, dari nama di peristiwa
     * `item.scanned` (Tahap H: sama dengan ikon di daftar barang). Tanpa ini:
     * ikon HD-2D bila namanya cocok, selain itu peti kayu.
     */
    iconFor?: (product: string) => string;
};

/**
 * Lapisan efek kasir HD-2D (Tahap B4). Hanya membaca peristiwa toko
 * (`item.scanned`, `sale.completed`), tidak pernah mengubah data, dan tidak
 * menangkap klik, jadi kasir bisa langsung memproses transaksi berikutnya.
 * Elemen efek dibuat langsung di DOM dan dianimasikan dengan WAAPI (transform
 * dan opacity saja), supaya panel tidak ikut dirender ulang. Gerak dikurangi:
 * tidak ada efek, dan adegan tidak disentuh.
 */
export default function KasirEffects({
    scene,
    stageRef,
    frameRef,
    xpRef,
    iconFor,
}: Props) {
    const layerRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();

    /** Pasang satu elemen efek, buang begitu animasinya selesai. */
    const spawn = (
        className: string,
        keyframes: Keyframe[],
        options: KeyframeAnimationOptions,
        setup?: (el: HTMLElement) => void,
    ) => {
        const layer = layerRef.current;

        if (!layer || layer.childElementCount >= KASIR_EFFECTS.maxNodes) {
            return;
        }

        const el = document.createElement('div');
        el.className = className;
        setup?.(el);
        layer.append(el);
        const animation = el.animate(keyframes, { fill: 'both', ...options });
        animation.onfinish = () => el.remove();
        animation.oncancel = () => el.remove();
    };

    const stallPoint = (): Point | null => {
        const box = stageRef.current?.getBoundingClientRect();

        return box && box.width > 0 && box.height > 0
            ? stallScreenPoint(box, frameRef?.current ?? null)
            : null;
    };

    const cartPoint = () =>
        visibleCenter([...document.querySelectorAll('[data-efek-keranjang]')]);

    const onItem = useEffectEvent((product: string) => {
        if (reducedMotion || document.hidden) {
            return;
        }

        const from = stallPoint();

        if (!from) {
            return;
        }

        // Kilau empat sudut di atas meja lapak.
        spawn(
            'hd-efek hd-efek-kilau',
            [
                { transform: at(from, 0.3, ' rotate(0deg)'), opacity: 0 },
                {
                    transform: at(from, 1.15, ' rotate(25deg)'),
                    opacity: 1,
                    offset: 0.3,
                },
                {
                    transform: at(from, 1, ' rotate(40deg)'),
                    opacity: 0.9,
                    offset: 0.6,
                },
                { transform: at(from, 0.2, ' rotate(60deg)'), opacity: 0 },
            ],
            { duration: KASIR_EFFECTS.sparkleMs, easing: EASE_OUT },
        );

        // Ikon barang terbang melengkung ke keranjang.
        const to = cartPoint();

        if (!to) {
            return;
        }

        const apex = {
            x: (from.x + to.x) / 2,
            y: Math.min(from.y, to.y) - 90,
        };

        spawn(
            'hd-efek hd-efek-barang',
            [
                // Ikon 40 px (20×20 tepat 2×): 1× di awal dan akhir, 2× di puncak.
                { transform: at(from, 0.5), opacity: 0 },
                { transform: at(apex, 1), opacity: 1, offset: 0.5 },
                { transform: at(to, 0.5), opacity: 0.2 },
            ],
            { duration: KASIR_EFFECTS.flyMs, easing: EASE_ARC },
            (el) => {
                const img = document.createElement('img');
                img.src =
                    iconFor?.(product) ??
                    productIcon({ name: product, image_url: null });
                img.alt = '';
                el.append(img);
            },
        );
    });

    const onSale = useEffectEvent(() => {
        if (reducedMotion || document.hidden) {
            return;
        }

        // Kilatan hangat dan Greepy melompat senang (API adegan untuk B4).
        scene?.flash();
        scene?.reactToCheckout();

        const from = stallPoint();
        const xpBox = xpRef.current;
        const to = visibleCenter([xpBox]) ?? cartPoint();

        if (!from || !to) {
            return;
        }

        for (let i = 0; i < KASIR_EFFECTS.coins; i++) {
            const { dx, lift } = coinArc(i);
            const start = { x: from.x + dx * 0.4, y: from.y };
            const apex = {
                x: (start.x + to.x) / 2 + dx,
                y: Math.min(start.y, to.y) - lift,
            };

            spawn(
                'hd-efek hd-efek-koin',
                [
                    { transform: at(start, 0.4), opacity: 0 },
                    { transform: at(apex, 1), opacity: 1, offset: 0.45 },
                    { transform: at(to, 0.55), opacity: 0.1 },
                ],
                {
                    duration: KASIR_EFFECTS.coinMs,
                    delay: i * KASIR_EFFECTS.coinStaggerMs,
                    easing: EASE_ARC,
                },
            );
        }

        // "+XP" naik dari kotak level.
        spawn(
            'hd-efek hd-efek-xp',
            [
                { transform: at({ x: to.x, y: to.y + 14 }), opacity: 0 },
                {
                    transform: at({ x: to.x, y: to.y + 4 }),
                    opacity: 1,
                    offset: 0.25,
                },
                { transform: at({ x: to.x, y: to.y - 16 }), opacity: 0 },
            ],
            {
                duration: KASIR_EFFECTS.xpMs,
                delay: KASIR_EFFECTS.xpDelayMs,
                easing: EASE_OUT,
            },
            (el) => {
                el.textContent = `+${KASIR_XP.perSale} XP`;
            },
        );
    });

    useEffect(() => {
        const layer = layerRef.current;
        const frames = new Set<number>();
        const timers = new Set<number>();

        /**
         * Efek dimulai sesudah bingkai berikutnya dicat, jadi perubahan
         * keranjang tampil lebih dulu (klik→cat sama dengan tanpa efek).
         * Efek yang tertunda lebih dari KASIR_EFFECTS.staleMs (mis. tab
         * tersembunyi) dibuang.
         */
        const afterPaint = (run: () => void) => {
            const queuedAt = performance.now();
            const frame = requestAnimationFrame(() => {
                frames.delete(frame);
                const timer = window.setTimeout(() => {
                    timers.delete(timer);

                    if (performance.now() - queuedAt <= KASIR_EFFECTS.staleMs) {
                        run();
                    }
                }, 0);
                timers.add(timer);
            });
            frames.add(frame);
        };

        const offItem = onStoreEvent('item.scanned', (detail) =>
            afterPaint(() => onItem(detail.product)),
        );
        const offSale = onStoreEvent('sale.completed', () =>
            afterPaint(() => onSale()),
        );

        return () => {
            offItem();
            offSale();
            frames.forEach((id) => cancelAnimationFrame(id));
            timers.forEach((id) => window.clearTimeout(id));
            layer?.replaceChildren();
        };
    }, []);

    return <div ref={layerRef} className="hd-kasir__efek" aria-hidden="true" />;
}
