/**
 * Logika murni gulungan perkamen struk (Tahap B5), dipisah dari komponen
 * supaya bisa dites tanpa DOM.
 */

/** Batas aturan B5: buka gulungan paling lama 0,6 detik. */
export const SCROLL_UNROLL_MAX_MS = 600;

/** Buka gulungan: 0,48 detik dengan kurva pegas tema (--hd-pegas). */
export const SCROLL_UNROLL = {
    ms: 480,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
} as const;

/** Animasi hanya bila peramban mendukung dan gerak tidak dikurangi. */
export function shouldUnroll({
    reduced,
    canAnimate,
}: {
    reduced: boolean;
    canAnimate: boolean;
}): boolean {
    return canAnimate && !reduced;
}

/**
 * Bingkai kunci buka gulungan: kertas terbuka dari atas ke bawah (clip-path),
 * rol bawah turun mengikuti tepi kertas dari tepat di bawah rol atas.
 */
export function scrollUnrollFrames(paperHeight: number): {
    paper: Keyframe[];
    roller: Keyframe[];
} {
    const h = Number.isFinite(paperHeight)
        ? Math.max(0, Math.round(paperHeight))
        : 0;

    return {
        paper: [
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0 0)' },
        ],
        roller: [
            { transform: `translateY(${-h}px)` },
            { transform: 'translateY(0)' },
        ],
    };
}
