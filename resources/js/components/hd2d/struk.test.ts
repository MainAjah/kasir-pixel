import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';
import ReceiptPaper, {
    RECEIPT_PRINT_CSS,
    ReceiptLines,
    ReceiptPrintStyle,
} from '../pos/receipt-paper';
import type { Receipt } from '../pos/receipt-paper';
import { blend, contrastRatio } from './logic';
import HdScroll, { SCROLL_CSS } from './scroll';
import {
    SCROLL_UNROLL,
    SCROLL_UNROLL_MAX_MS,
    scrollUnrollFrames,
    shouldUnroll,
} from './scroll-logic';
import { HD_COLORS } from './tokens';

/*
 * Tahap B5: struk perkamen. Isi struk satu sumber (ReceiptLines) untuk kertas
 * cetak dan gulungan layar, lembar gaya cetak terpisah, gulungan ≤ 0,6 detik
 * yang bisa dilewati dan mati saat gerak dikurangi, kontras tinta di atas
 * perkamen, dan gulungan hanya dimuat halaman kasir dan halaman struk.
 */

const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), 'utf8');
const strukCss = read('../../../css/hd2d-struk.css');
const kasirCss = read('../../../css/hd2d-kasir.css');
const printFile = read('../../../css/struk-cetak.css');
const scrollSource = read('./scroll.tsx');
const receiptSource = read('./kasir/receipt.tsx');
const strukPage = read('../../pages/kasir/struk.tsx');
const posScreen = read('../pos/pos-screen.tsx');

const BASE: Receipt = {
    number: 'INV-20261207-0001',
    time: '07/12/2026 09:30',
    cashier: 'Kasir Satu',
    member: null,
    total: 56000,
    tendered: 60000,
    change: 4000,
    method: 'Tunai',
    is_voided: false,
    void_reason: null,
    items: [
        {
            name: 'Biskuit kelapa',
            unit: 'bungkus',
            qty: 3,
            unit_price: 9000,
            line_total: 27000,
        },
        {
            name: 'Air mineral 600 ml',
            unit: 'botol',
            qty: 1,
            unit_price: 3500,
            line_total: 3500,
        },
        {
            name: 'Keripik singkong',
            unit: 'bungkus',
            qty: 3,
            unit_price: 8500,
            line_total: 25500,
        },
    ],
};

const CASES: Record<string, Receipt> = {
    biasa: BASE,
    anggota: {
        ...BASE,
        member: { number: 'A-0007', name: 'Siti Aminah' },
        method: 'Simpanan anggota',
    },
    batal: {
        ...BASE,
        is_voided: true,
        void_reason: 'Salah input jumlah',
    },
    'batal tanpa alasan': { ...BASE, is_voided: true },
    'tanpa kasir dan bayar': {
        ...BASE,
        cashier: null,
        method: null,
        tendered: null,
        change: null,
    },
    panjang: {
        ...BASE,
        items: Array.from({ length: 30 }, (_, i) => ({
            name: `Barang uji ${i + 1}`,
            unit: 'botol',
            qty: (i % 3) + 1,
            unit_price: 3500,
            line_total: 3500 * ((i % 3) + 1),
        })),
        total: 210000,
        tendered: 250000,
        change: 40000,
    },
};

const render = (el: ReturnType<typeof createElement>) =>
    renderToStaticMarkup(el);
const textOf = (html: string) =>
    html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
const lines = (sale: Receipt, look: 'kertas' | 'gulungan') =>
    render(
        createElement(ReceiptLines, { store: 'Kasir Koperasi', sale, look }),
    );

/** Warna `color-mix(in srgb, var(--hd-a) N%, var(--hd-b))` di hd2d-struk.css. */
function mixFromCss(name: string): { a: string; pct: number; b: string } {
    const m = strukCss.match(
        new RegExp(
            `--hd-${name}: color-mix\\(\\s*in srgb,\\s*var\\(--hd-([a-z-]+)\\) (\\d+)%,\\s*var\\(--hd-([a-z-]+)\\)\\s*\\)`,
        ),
    );

    if (!m) {
        throw new Error(`--hd-${name} tidak ditemukan`);
    }

    return { a: m[1], pct: Number(m[2]), b: m[3] };
}

const TOKEN: Record<string, string> = {
    emas: HD_COLORS.emas,
    'emas-tua': HD_COLORS.emasTua,
    krem: HD_COLORS.krem,
    merah: HD_COLORS.merah,
    hijau: HD_COLORS.hijau,
    tinta: HD_COLORS.tinta,
};

const toHex = (rgb: readonly number[]) =>
    '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');

/** Hasil campuran sRGB sebuah variabel gulungan, sebagai hex. */
function mixed(name: string): string {
    const { a, pct, b } = mixFromCss(name);

    return toHex(blend(TOKEN[a], pct / 100, TOKEN[b]));
}

describe('isi struk satu sumber', () => {
    it.each(Object.entries(CASES))(
        'teks kertas cetak dan gulungan sama persis (%s)',
        (_, sale) => {
            expect(textOf(lines(sale, 'gulungan'))).toBe(
                textOf(lines(sale, 'kertas')),
            );
        },
    );

    it('urutan bagian sama: tiga garis, satu baris per barang, total di akhir', () => {
        const sale = CASES.panjang;

        for (const look of ['kertas', 'gulungan'] as const) {
            const html = lines(sale, look);

            expect(html.match(/<hr/g)).toHaveLength(3);
            expect(textOf(html)).toMatch(
                /^Kasir Koperasi INV-20261207-0001 07\/12\/2026 09:30 Kasir: Kasir Satu Barang uji 1 1 botol × 3\.500 Rp\s3\.500 /,
            );
            expect(textOf(html)).toMatch(
                /TOTAL Rp\s210\.000 Tunai Rp\s250\.000 Kembali Rp\s40\.000 Terima kasih$/,
            );
        }
    });

    it('kertas cetak tetap memakai kelas lama dan tanpa kelas gulungan', () => {
        const html = render(
            createElement(ReceiptPaper, {
                store: 'Kasir Koperasi',
                sale: CASES.batal,
            }),
        );

        expect(html).toMatch(
            /^<div id="struk" class="w-full max-w-\[80mm\] border-2 border-px-lantai bg-px-sorotan p-4 font-mono text-xs leading-5 text-px-tinta /,
        );
        expect(html).toContain(
            '<div class="text-center"><div class="text-sm font-bold">Kasir Koperasi</div><div>INV-20261207-0001</div>',
        );
        expect(html).toContain(
            '<div class="my-2 border border-current p-1 text-center font-bold">DIBATALKAN<div class="font-normal">Salah input jumlah</div></div>',
        );
        expect(html).toContain(
            '<hr class="my-2 border-dashed border-current"/>',
        );
        expect(html).toContain(
            '<div class="flex justify-between font-bold"><span>TOTAL</span><span>',
        );
        expect(html).not.toContain('hd-');
        expect(html).not.toContain('class=""');
    });

    it('kertas cetak bisa diberi kelas tambahan (hanya cetak)', () => {
        const html = render(
            createElement(ReceiptPaper, {
                store: 'Toko',
                sale: BASE,
                className: 'hidden print:block',
            }),
        );

        expect(html).toMatch(/print:text-black hidden print:block"/);
    });
});

describe('lembar gaya cetak terpisah', () => {
    // Vitest mengosongkan impor CSS (termasuk ?raw), jadi isi lembar gaya
    // dites dari berkasnya; build memuat teks utuhnya (dicek Playwright).
    it('dimuat dari struk-cetak.css dan dipasang sebagai <style media="print">', () => {
        expect(typeof RECEIPT_PRINT_CSS).toBe('string');
        expect(read('../pos/receipt-paper.tsx')).toContain(
            'export const RECEIPT_PRINT_CSS: string = printCss;',
        );
        expect(render(createElement(ReceiptPrintStyle))).toMatch(
            /^<style media="print">/,
        );
    });

    it('kertas 80 mm seperti sebelumnya, hanya #struk yang tercetak', () => {
        const css = printFile.replace(/\/\*[\s\S]*?\*\//g, '');

        expect(css).toMatch(/@page \{\s+size: 80mm auto;\s+margin: 4mm;\s+\}/);
        expect(css).toMatch(/body \* \{\s+visibility: hidden !important;\s+\}/);
        expect(css).toMatch(
            /#struk,\s+#struk \* \{\s+visibility: visible !important;\s+\}/,
        );
        expect(css).toMatch(/position: absolute;\s+inset: 0 auto auto 0;/);
        // Tidak dibungkus @media: media diatur atribut <style>.
        expect(css).not.toContain('@media');
    });

    it('hitam putih, tanpa gambar latar, bayangan, atau gerak', () => {
        const css = printFile.replace(/\/\*[\s\S]*?\*\//g, '');

        expect(css).toMatch(/color: #000 !important;/);
        expect(css).toMatch(/background: #fff !important;/);
        expect(css).toMatch(/background: none !important;/);
        expect(css).toMatch(/box-shadow: none !important;/);
        expect(css).toMatch(/animation: none !important;/);
        expect(css).not.toMatch(/url\(|gradient|var\(--hd/);
        // Warna selain hitam dan putih tidak ada.
        const colors = css.match(/#[0-9a-f]{3,6}\b/gi) ?? [];

        expect(new Set(colors.map((c) => c.toLowerCase()))).toEqual(
            new Set(['#000', '#fff']),
        );
    });

    it('gulungan layar tidak ikut tercetak dan tidak memakan tinggi halaman', () => {
        expect(printFile).toMatch(
            /\.struk-layar \{\s+display: none !important;\s+\}/,
        );
        expect(
            render(createElement(HdScroll, { label: 'x', children: 'y' })),
        ).toMatch(/<div class="hd-gulungan struk-layar">/);
    });

    it('PRINT_CSS lama tidak dipakai lagi; halaman struk dan kasir memakai lembar yang sama', () => {
        for (const source of [strukPage, posScreen]) {
            expect(source).not.toContain('PRINT_CSS');
            expect(source).toContain('<ReceiptPrintStyle />');
        }

        expect(read('../pos/receipt-paper.tsx')).toContain(
            "import printCss from '../../../css/struk-cetak.css?raw';",
        );
    });
});

describe('gulungan perkamen', () => {
    it('buka gulungan paling lama 0,6 detik', () => {
        expect(SCROLL_UNROLL_MAX_MS).toBe(600);
        expect(SCROLL_UNROLL.ms).toBeGreaterThan(0);
        expect(SCROLL_UNROLL.ms).toBeLessThanOrEqual(SCROLL_UNROLL_MAX_MS);
        expect(SCROLL_UNROLL.easing).toBe('cubic-bezier(0.2, 0.8, 0.2, 1)');
    });

    it('mati saat gerak dikurangi atau peramban tanpa Web Animations', () => {
        expect(shouldUnroll({ reduced: false, canAnimate: true })).toBe(true);
        expect(shouldUnroll({ reduced: true, canAnimate: true })).toBe(false);
        expect(shouldUnroll({ reduced: false, canAnimate: false })).toBe(false);
    });

    it('kertas terbuka dari atas, rol bawah turun dari bawah rol atas', () => {
        const f = scrollUnrollFrames(240.4);

        expect(f.paper).toEqual([
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0 0)' },
        ]);
        expect(f.roller).toEqual([
            { transform: 'translateY(-240px)' },
            { transform: 'translateY(0)' },
        ]);
        expect(scrollUnrollFrames(Number.NaN).roller[0]).toEqual({
            transform: 'translateY(0px)',
        });
        expect(scrollUnrollFrames(-5).roller[0]).toEqual({
            transform: 'translateY(0px)',
        });
    });

    it('bisa dilewati: klik, tombol apa pun, atau mulai mencetak menyelesaikan animasi', () => {
        expect(scrollSource).toContain(
            "root.addEventListener('pointerdown', skip);",
        );
        expect(scrollSource).toContain(
            "window.addEventListener('keydown', skip, true);",
        );
        expect(scrollSource).toContain(
            "window.addEventListener('beforeprint', skip);",
        );
        expect(scrollSource).toContain('animations.forEach((a) => a.finish())');
        // Pendengar dilepas saat selesai dan saat dilepas.
        expect(scrollSource.match(/removeEventListener/g)).toHaveLength(3);
        expect(scrollSource).toContain('animations.forEach((a) => a.cancel())');
    });

    it('saat gerak dikurangi gulungan langsung terbuka, tanpa animasi CSS', () => {
        expect(scrollSource).toContain('(prefers-reduced-motion: reduce)');
        expect(scrollSource).toContain('useLayoutEffect(');
        expect(strukCss).not.toMatch(/animation|transition/);
    });

    it('isi ada di DOM sejak awal; rol hiasan disembunyikan dari pembaca layar', () => {
        const html = render(
            createElement(HdScroll, {
                label: 'Isi struk INV-1',
                scrollable: true,
                children: createElement('p', null, 'Rp 9.000'),
            }),
        );

        expect(html).toContain('<p>Rp 9.000</p>');
        expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
        // Kertas bergulir bisa difokus keyboard untuk menggulir.
        expect(html).toContain(
            'role="region" tabindex="0" aria-label="Isi struk INV-1"',
        );
        expect(html).toContain('hd-gulungan--gulir');

        const group = render(
            createElement(HdScroll, {
                label: 'Ringkasan nota INV-1',
                compact: true,
                children: 'x',
            }),
        );

        expect(group).toContain(
            'role="group" aria-label="Ringkasan nota INV-1"',
        );
        expect(group).not.toContain('tabindex');
        expect(group).toContain('hd-gulungan--ringkas');
    });
});

describe('kontras tinta di atas perkamen', () => {
    const kertas = HD_COLORS.krem;
    const tepi = mixed('perkamen-tepi');

    it('campuran warna di CSS sesuai yang dites', () => {
        expect(mixFromCss('tinta-redup')).toEqual({
            a: 'tinta',
            pct: 78,
            b: 'emas-tua',
        });
        expect(mixFromCss('segel')).toEqual({
            a: 'merah',
            pct: 45,
            b: 'tinta',
        });
        expect(mixFromCss('daun')).toEqual({ a: 'hijau', pct: 35, b: 'tinta' });
        expect(mixFromCss('perkamen-tepi')).toEqual({
            a: 'emas',
            pct: 40,
            b: 'krem',
        });
    });

    it.each([
        ['tinta (isi, angka)', HD_COLORS.tinta],
        ['tinta redup (jam, rincian)', mixed('tinta-redup')],
        ['segel (DIBATALKAN)', mixed('segel')],
        ['daun (kembalian)', mixed('daun')],
    ])('%s ≥ 4,5:1 di kertas krem dan di tepi kertas', (_, color) => {
        expect(contrastRatio(color, kertas)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(color, tepi)).toBeGreaterThanOrEqual(4.5);
    });

    it('ringkasan kasir di gulungan memakai tinta, bukan krem panel', () => {
        const block = (selector: string) =>
            kasirCss.match(
                new RegExp(`${selector.replace(/\./g, '\\.')} \\{[^}]*\\}`),
            )?.[0] ?? '';

        expect(block('.hd-kasir__struk-nota')).toContain(
            'color: var(--hd-tinta-redup);',
        );
        expect(block('.hd-kasir__struk-rincian dt')).toContain(
            'color: var(--hd-tinta-redup);',
        );
        expect(block('.hd-kasir__struk-rincian dd')).toContain(
            'color: var(--hd-tinta);',
        );
        expect(block('.hd-kasir__struk-kembali dd')).toContain(
            'color: var(--hd-daun);',
        );
    });

    it('angka struk tabular dan lurus (mudah dibandingkan)', () => {
        expect(strukCss).toMatch(
            /\.hd-struk \{[^}]*font-variant-numeric: lining-nums tabular-nums;/,
        );
        expect(strukCss).toMatch(
            /\.hd-struk__angka \{[^}]*white-space: nowrap;/,
        );
    });

    it('hanya warna token: hex hanya di blok token, sama dengan tokens.ts dan hd2d.css', () => {
        const noComments = strukCss.replace(/\/\*[\s\S]*?\*\//g, '');
        const declared = [
            ...noComments.matchAll(/--hd-([a-z-]+): (#[0-9a-f]{6});/g),
        ].map((m) => [m[1], m[2]] as const);

        expect(Object.fromEntries(declared)).toEqual({
            emas: HD_COLORS.emas,
            'emas-tua': HD_COLORS.emasTua,
            krem: HD_COLORS.krem,
            merah: HD_COLORS.merah,
            hijau: HD_COLORS.hijau,
            tinta: HD_COLORS.tinta,
        });
        // Selain enam token itu tidak ada hex lain.
        expect(noComments.match(/#[0-9a-f]{3,6}\b/gi)).toHaveLength(6);

        // Huruf sama dengan hd2d.css.
        const hd2d = read('../../../css/hd2d.css');

        for (const name of ['font-judul', 'font-isi']) {
            const re = new RegExp(`--hd-${name}: ([^;]+);`);

            expect(strukCss.match(re)?.[1]).toBe(hd2d.match(re)?.[1]);
        }
    });

    it('gaya gulungan dipasang lewat <style> React sekali di head, bukan berkas CSS baru', () => {
        expect(typeof SCROLL_CSS).toBe('string');
        expect(scrollSource).toContain(
            "import scrollCss from '../../../css/hd2d-struk.css?raw';",
        );
        expect(scrollSource).toContain(
            '<style href="hd2d-struk" precedence="hd2d">',
        );
        // <style> React masuk paling awal di <head>: urutan lapisan Tailwind
        // harus dinyatakan sebelum @layer components (kalau tidak, preflight menang).
        const firstLayer = strukCss
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .match(/@layer [^{;]+[{;]/)?.[0];

        expect(firstLayer).toBe(
            '@layer properties, theme, base, components, utilities;',
        );
        // Tidak ada impor CSS biasa (yang menambah berkas di peta muat chunk utama).
        expect(scrollSource).not.toMatch(/^import '[^']+\.css';/m);
    });
});

describe('pemasangan di kasir dan halaman struk', () => {
    it('panel kasir: ringkasan di gulungan, Lihat struk membuka modal dengan Tutup dan Cetak Struk', () => {
        expect(receiptSource).toContain(
            '<HdScroll\n                key={sale.number}',
        );
        // Radix Dialog: Trigger memberi aria-haspopup/aria-expanded dan
        // mengembalikan fokus ke "Lihat struk" saat ditutup.
        expect(receiptSource).toMatch(
            /<Dialog\.Trigger className="hd-tombol hd-tombol--sekunder">\s+Lihat struk/,
        );
        expect(receiptSource).toContain(
            'className="hd-panel hd-panel--pekat hd-modal hd-akar hd-modal--struk"',
        );
        expect(receiptSource).toMatch(
            /hd-modal__kaki">\s+<Dialog\.Close className="hd-tombol hd-tombol--sekunder">\s+Tutup\s+<\/Dialog\.Close>\s+<button[\s\S]*?onClick=\{onPrint\}\s+>\s+Cetak Struk/,
        );
        // Tanpa HdModal/HdButton: chunk halaman lain (hd2d-lab) tidak dipecah ulang.
        expect(receiptSource).not.toMatch(/hd2d\/(modal|button)'/);
        expect(receiptSource).toContain('look="gulungan"');
        // Tidak pindah halaman lagi untuk melihat struk.
        expect(receiptSource).not.toContain('@inertiajs/react');
    });

    it('halaman struk: gulungan di layar, kertas biasa hanya saat cetak, struk yang tiba diumumkan', () => {
        expect(strukPage).toContain('<HdScroll');
        expect(strukPage).toContain('className="hidden print:block"');
        expect(strukPage).toContain('<p role="status" className="sr-only">');
        expect(strukPage.match(/<StrukGulungan /g)).toHaveLength(2);
        expect(strukPage).not.toMatch(/<ReceiptPaper store=\{store_name\}/);
    });

    it('gulungan hanya diimpor panel kasir dan halaman struk (bundel halaman lain tetap)', () => {
        const root = fileURLToPath(new URL('../../', import.meta.url));
        const users: string[] = [];
        const walk = (dir: string) => {
            for (const name of readdirSync(dir)) {
                const path = join(dir, name);

                if (statSync(path).isDirectory()) {
                    walk(path);
                } else if (
                    /\.tsx?$/.test(name) &&
                    !name.endsWith('.test.ts') &&
                    /^import [^;]*'(?:[^']*hd2d\/scroll|\.\/scroll|[^']*hd2d-struk\.css(?:\?raw)?)';/m.test(
                        readFileSync(path, 'utf8'),
                    )
                ) {
                    users.push(path.slice(root.length).replace(/\\/g, '/'));
                }
            }
        };
        walk(root);

        expect(users.sort()).toEqual([
            'components/hd2d/kasir/receipt.tsx',
            'components/hd2d/scroll.tsx',
            'pages/kasir/struk.tsx',
        ]);
    });
});
