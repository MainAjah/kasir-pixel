import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blend, contrastRatio } from '../logic';
import { HD_COLORS } from '../tokens';
import {
    ariaSort,
    compareValues,
    isEmptyValue,
    nextSort,
    sortAnnouncement,
    sortRows,
} from './table-logic';
import type { SortState } from './table-logic';
import {
    HD_BADGE_ALPHA,
    HD_BADGE_BASE,
    HD_HALAMAN_BACKDROP,
    HD_HALAMAN_COLORS,
    HD_TABLE_ROWS,
    HD_TABLE_STOPS,
} from './tokens';

const css = readFileSync(
    new URL('../../../../css/hd2d-halaman.css', import.meta.url),
    'utf8',
);

const hex = (rgb: readonly number[]) =>
    `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

describe('pengurutan tabel', () => {
    it('angka dibandingkan sebagai angka', () => {
        expect(compareValues(2, 10)).toBeLessThan(0);
        expect(sortRows([10, 2, 33, 1], (v) => v, 'naik')).toEqual([
            1, 2, 10, 33,
        ]);
        expect(sortRows([10, 2, 33, 1], (v) => v, 'turun')).toEqual([
            33, 10, 2, 1,
        ]);
    });

    it('teks berbahasa Indonesia tanpa beda huruf besar-kecil, angka di dalam teks', () => {
        expect(
            sortRows(
                ['beras', 'Air mineral', 'Barang 10', 'barang 2', 'Cokelat'],
                (v) => v,
                'naik',
            ),
        ).toEqual(['Air mineral', 'barang 2', 'Barang 10', 'beras', 'Cokelat']);
    });

    it('nilai kosong selalu di akhir, naik maupun turun', () => {
        const rows = [null, 5, '', 1, undefined, 3];

        expect(sortRows(rows, (v) => v, 'naik')).toEqual([
            1,
            3,
            5,
            null,
            '',
            undefined,
        ]);
        expect(sortRows(rows, (v) => v, 'turun')).toEqual([
            5,
            3,
            1,
            null,
            '',
            undefined,
        ]);
        expect(isEmptyValue('  ')).toBe(true);
        expect(isEmptyValue(0)).toBe(false);
        expect(isEmptyValue(Number.NaN)).toBe(true);
    });

    it('stabil: baris seri tetap pada urutan asal di kedua arah', () => {
        const rows = [
            { id: 1, stok: 5 },
            { id: 2, stok: 3 },
            { id: 3, stok: 5 },
            { id: 4, stok: 3 },
        ];

        expect(sortRows(rows, (r) => r.stok, 'naik').map((r) => r.id)).toEqual([
            2, 4, 1, 3,
        ]);
        expect(sortRows(rows, (r) => r.stok, 'turun').map((r) => r.id)).toEqual(
            [1, 3, 2, 4],
        );
    });

    it('tidak mengubah larik asal', () => {
        const rows = [3, 1, 2];

        sortRows(rows, (v) => v, 'naik');
        expect(rows).toEqual([3, 1, 2]);
    });

    it('klik judul kolom: naik, turun, lalu urutan asal; kolom lain mulai naik', () => {
        let state: SortState = null;

        state = nextSort(state, 'stok');
        expect(state).toEqual({ key: 'stok', dir: 'naik' });
        state = nextSort(state, 'stok');
        expect(state).toEqual({ key: 'stok', dir: 'turun' });
        expect(nextSort(state, 'harga')).toEqual({ key: 'harga', dir: 'naik' });
        state = nextSort(state, 'stok');
        expect(state).toBeNull();
    });

    it('aria-sort hanya pada kolom yang sedang mengurutkan', () => {
        const state: SortState = { key: 'stok', dir: 'turun' };

        expect(ariaSort(state, 'stok')).toBe('descending');
        expect(ariaSort({ key: 'stok', dir: 'naik' }, 'stok')).toBe(
            'ascending',
        );
        expect(ariaSort(state, 'harga')).toBeUndefined();
        expect(ariaSort(null, 'stok')).toBeUndefined();
    });

    it('pengumuman wilayah status', () => {
        expect(sortAnnouncement({ key: 'stok', dir: 'naik' }, 'Stok')).toBe(
            'Diurutkan menurut Stok, naik.',
        );
        expect(
            sortAnnouncement({ key: 'harga', dir: 'turun' }, 'Harga jual'),
        ).toBe('Diurutkan menurut Harga jual, turun.');
        expect(sortAnnouncement(null, 'Stok')).toBe('Urutan asal dipulihkan.');
    });
});

describe('token halaman HD-2D sama dengan CSS', () => {
    it('warna baru', () => {
        expect(css).toContain(`--hd-biru: ${HD_HALAMAN_COLORS.biru};`);
        expect(css).toContain(`--hd-ungu: ${HD_HALAMAN_COLORS.ungu};`);
        expect(css).toContain(
            `--hd-latar-halaman: ${HD_HALAMAN_COLORS.latarHalaman};`,
        );
    });

    it('latar buram, bingkai tabel, baris, dan lencana', () => {
        expect(css).toContain(`brightness(${HD_HALAMAN_BACKDROP.brightness})`);
        expect(css).toContain(
            `rgb(8 9 20 / ${HD_HALAMAN_BACKDROP.overlayAlpha})`,
        );
        expect(css).toContain('rgb(18 19 40 / 0.92)');
        expect(css).toContain('rgb(12 13 28 / 0.9) 40%');
        expect(css).toContain('rgb(9 10 22 / 0.92)');
        expect(css).toContain(
            `rgb(255 255 255 / ${HD_TABLE_ROWS.zebra.alpha})`,
        );
        expect(css).toContain(
            `rgb(227 194 122 / ${HD_TABLE_ROWS.hover.alpha})`,
        );
        expect(css).toContain(`rgb(227 194 122 / ${HD_TABLE_ROWS.head.alpha})`);
        expect(css).toContain(
            `var(--hd-lencana-warna) ${HD_BADGE_ALPHA * 100}%, ${HD_BADGE_BASE})`,
        );
    });

    it('halaman tabel tidak memuat adegan 3D', () => {
        const layout = readFileSync(
            new URL('../../../layouts/hd2d/page-layout.tsx', import.meta.url),
            'utf8',
        );

        expect(layout).not.toMatch(
            /from '[^']*(scene-backdrop|hd2d\/scene|three)[^']*'/,
        );
    });
});

describe('kontras teks halaman HD-2D (≥ 4,5:1)', () => {
    // Piksel latar paling terang yang mungkin: putih × kecerahan, lalu lapisan gelap.
    const brightest = (() => {
        const v = 255 * HD_HALAMAN_BACKDROP.brightness;
        const lit = hex([v, v, v]);

        return hex(
            blend(
                HD_HALAMAN_BACKDROP.overlay,
                HD_HALAMAN_BACKDROP.overlayAlpha,
                lit,
            ),
        );
    })();

    // Semua kemungkinan latar baris: tiap titik bingkai, polos/genap/hover.
    const rowBacks = HD_TABLE_STOPS.flatMap((stop) => {
        const base = hex(blend(stop.hex, stop.alpha, brightest));

        return [
            base,
            hex(
                blend(HD_TABLE_ROWS.zebra.hex, HD_TABLE_ROWS.zebra.alpha, base),
            ),
            hex(
                blend(
                    HD_TABLE_ROWS.hover.hex,
                    HD_TABLE_ROWS.hover.alpha,
                    hex(
                        blend(
                            HD_TABLE_ROWS.zebra.hex,
                            HD_TABLE_ROWS.zebra.alpha,
                            base,
                        ),
                    ),
                ),
            ),
        ];
    });

    it('isi tabel krem, redup, dan angka', () => {
        for (const back of rowBacks) {
            expect(contrastRatio(HD_COLORS.krem, back)).toBeGreaterThanOrEqual(
                7,
            );
            expect(
                contrastRatio(HD_COLORS.kremRedup, back),
            ).toBeGreaterThanOrEqual(4.5);
        }
    });

    it('judul kolom emas di atas latar kepala tabel', () => {
        for (const stop of HD_TABLE_STOPS) {
            const base = hex(blend(stop.hex, stop.alpha, brightest));
            const head = blend(
                HD_TABLE_ROWS.head.hex,
                HD_TABLE_ROWS.head.alpha,
                base,
            );

            expect(contrastRatio(HD_COLORS.emas, head)).toBeGreaterThanOrEqual(
                4.5,
            );
        }
    });

    it('teks lencana di atas latar lencana yang pekat', () => {
        const tones = [
            HD_COLORS.hijau,
            HD_COLORS.emas,
            HD_COLORS.merah,
            HD_COLORS.kremRedup,
            HD_HALAMAN_COLORS.biru,
            HD_HALAMAN_COLORS.ungu,
        ];

        for (const tone of tones) {
            const badge = blend(tone, HD_BADGE_ALPHA, HD_BADGE_BASE);

            expect(contrastRatio(tone, badge)).toBeGreaterThanOrEqual(4.5);
        }
    });
});
