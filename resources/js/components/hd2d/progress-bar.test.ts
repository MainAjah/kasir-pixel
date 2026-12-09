import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { contrastRatio } from './logic';
import { HD_COLORS } from './tokens';

/*
 * Tahap B3b: bilah kemajuan Inertia. Bilah emas (app.tsx) terlihat di latar
 * gelap; tepi emas gelap 1 px (app.css) membuatnya terlihat di latar terang.
 * Syarat: di tiap latar yang muncul di tepi atas layar, salah satu dari
 * keduanya ≥ 3:1 (WCAG 1.4.11, objek non-teks).
 */
const appCss = readFileSync(
    new URL('../../../css/app.css', import.meta.url),
    'utf8',
);
const appTsx = readFileSync(new URL('../../app.tsx', import.meta.url), 'utf8');

function edgeColor(): string {
    const rule =
        /#nprogress \.bar \{\s*box-shadow: 0 1px 0 (#[0-9a-f]{6});\s*\}/i.exec(
            appCss,
        );
    expect(rule).not.toBeNull();

    return rule![1];
}

/*
 * Warna latar uji. Sejak Tahap B6b token palet piksel lama dihapus dari app.css,
 * jadi nilainya ditulis di sini (sama dengan token lama).
 */
const PALETTE: Record<string, string> = {
    krem: '#f7f1e3',
    sorotan: '#fdf8f0',
    dinding: '#efe2c4',
    lampu: '#ffe9a8',
    langit: '#9fd3e6',
    kayu: '#7a5c4b',
    tinta: '#2b2a33',
    malam: '#3a3d6b',
};

function paletteColor(name: string): string {
    return PALETTE[name];
}

/** Latar terang: halaman biasa (krem), kepala halaman, auth, langit siang diorama. */
const LIGHT = ['krem', 'sorotan', 'dinding', 'lampu', 'langit'];
/** Latar gelap: menu samping kayu, tinta, langit malam diorama, adegan HD-2D. */
const DARK = ['kayu', 'tinta', 'malam'];

describe('bilah kemajuan Inertia', () => {
    it('warna bilah dari token emas HD-2D, lewat konfigurasi global app.tsx', () => {
        expect(appTsx).toMatch(/progress:\s*\{\s*color: HD_COLORS\.emas,/);
    });

    it('tepi emas gelap 1 px tanpa mengubah tinggi bilah', () => {
        expect(edgeColor()).toBe('#85672f');
        expect(appCss).not.toMatch(/#nprogress \.bar \{[^}]*height/);
    });

    it('tepi ≥ 3:1 di latar terang', () => {
        const edge = edgeColor();

        for (const back of [...LIGHT.map(paletteColor), '#ffffff']) {
            expect(contrastRatio(edge, back)).toBeGreaterThanOrEqual(3);
        }
    });

    it('bilah emas ≥ 3:1 di latar gelap', () => {
        for (const back of [...DARK.map(paletteColor), HD_COLORS.panel]) {
            expect(contrastRatio(HD_COLORS.emas, back)).toBeGreaterThanOrEqual(
                3,
            );
        }
    });

    it('tepi tetap terbedakan dari bilah emas', () => {
        expect(
            contrastRatio(edgeColor(), HD_COLORS.emas),
        ).toBeGreaterThanOrEqual(3);
    });
});
