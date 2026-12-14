import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { formatRupiah } from '../../lib/format';
import type { CatalogProduct, UnitHit } from '../pos/catalog';
import {
    STALL,
    TEXELS_PER_UNIT,
    ZOMBIE,
    focusPoint,
    projectNdc,
    spriteWorldSize,
} from '../../hd2d/scene/layout';
import type { Vec3 } from '../../hd2d/scene/layout';
import {
    FALLBACK_ICON,
    HD_ICON_KEYS,
    KASIR_EFFECTS,
    KASIR_LINES,
    KASIR_PANEL,
    KASIR_XP,
    STALL_NDC,
    STALL_PANEL_MARGIN,
    STALL_SPAN_NDC,
    STALL_SPAN_NDC_Y,
    catalogRows,
    coinArc,
    cursorIndex,
    decideEnter,
    effectEndMs,
    formatShiftSejak,
    formatTanggalPendek,
    hdIconKey,
    kasirPanelWidth,
    kasirShiftFrame,
    kasirViewFrame,
    productIcon,
    receiptFromSale,
    shiftStatus,
    slugify,
    stallScreenPoint,
    xpProgress,
} from './kasir-logic';
import { berandaSceneShift } from './beranda/scene-logic';
import { HD_ICON_ALIASES, hdIconUrl, productIconSource } from './product-icon';

/*
 * Tahap B4: halaman kasir HD-2D. Hanya logika tampilan; jual, stok, dan
 * shift sendiri tetap dicek Pest (tests/Feature/Pos, tests/Feature/Api).
 */

const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), 'utf8');
const css = read('../../../css/hd2d-kasir.css');
// Sejak 7 Des 2026 kasir ada di Beranda (halaman /kasir dihapus).
const page = read('./beranda/kasir.tsx');
const dashboard = read('../../pages/dashboard.tsx');
const berandaScene = read('./beranda/scene.tsx');

function unit(over: Partial<UnitHit> = {}): UnitHit {
    return {
        product_unit_id: 1,
        product_id: 1,
        sku: 'AIR-600',
        product_name: 'Air mineral 600 ml',
        unit_name: 'botol',
        conversion: 1,
        price: 4000,
        barcode: '8990000100081',
        stock_base: 57,
        stock_units: 57,
        ...over,
    };
}

function product(over: Partial<CatalogProduct> = {}): CatalogProduct {
    return {
        id: 1,
        sku: 'AIR-600',
        name: 'Air mineral 600 ml',
        image_url: null,
        category: 'Minuman',
        stock: 57,
        min_stock: 10,
        units: [unit()],
        ...over,
    };
}

// Data uji sama dengan seeder: air (botol dan dus isi 24), biskuit, keripik habis.
const air = product({
    units: [
        unit(),
        unit({
            product_unit_id: 2,
            unit_name: 'dus',
            conversion: 24,
            price: 90000,
            barcode: '8990000100082',
            stock_units: 2,
        }),
    ],
});
const biskuit = product({
    id: 2,
    sku: 'BIS-KLP',
    name: 'Biskuit kelapa',
    category: 'Makanan',
    stock: 22,
    min_stock: 5,
    units: [
        unit({
            product_unit_id: 3,
            product_id: 2,
            sku: 'BIS-KLP',
            product_name: 'Biskuit kelapa',
            unit_name: 'pak',
            price: 8500,
            barcode: '8990000200011',
            stock_base: 22,
            stock_units: 22,
        }),
    ],
});
const keripik = product({
    id: 4,
    sku: 'KRP-SGK',
    name: 'Keripik singkong',
    category: 'Makanan',
    stock: 0,
    min_stock: 5,
    units: [
        unit({
            product_unit_id: 6,
            product_id: 4,
            sku: 'KRP-SGK',
            product_name: 'Keripik singkong',
            unit_name: 'bungkus',
            price: 6000,
            barcode: '8990000400019',
            stock_base: 0,
            stock_units: 0,
        }),
    ],
});
const catalog = [air, biskuit, keripik];

describe('tata letak', () => {
    it('ukuran kotak kerja di CSS sama dengan KASIR_PANEL', () => {
        const { sideLayoutMin, width, penjaga } = KASIR_PANEL;
        const flat = css.replace(/\s+/g, ' ');

        expect(css).toContain(`@media (min-width: ${sideLayoutMin}px)`);
        // Lebar seperti panel halaman kasir lama, dibulatkan, paling lebar isi.
        expect(flat).toContain(
            `--hd-kotak-lebar: min( round(down, clamp(${width.min}px, calc(${width.vw}vw + ${width.base}px), ${width.max}px), 1px), 100% );`,
        );
        expect(css).toContain('width: var(--hd-kotak-lebar);');
        // Dialog penjaga di kiri bawah, tidak pernah menutupi kotak.
        expect(flat).toContain(
            `width: min(${penjaga.maxWidth}px, calc(100% - var(--hd-kotak-lebar) - ${penjaga.gap}px));`,
        );
        // Isi halaman mengisi sisa layar di bawah kepala (tanpa angka kepala).
        expect(css).toContain('.hd-halaman__konten:has(> .hd-kasir) {');
        expect(css).toContain('grid-template-rows: minmax(0, 1fr);');
        expect(css).not.toContain('100svh - 64px');
        // Isi halaman terlalu sempit (menu samping terbuka): ditumpuk.
        expect(css).toContain('container: kasir-isi / inline-size;');
        expect(css).toContain(
            `@container kasir-isi (width < ${KASIR_PANEL.stackBelow}px) {`,
        );
        expect(KASIR_PANEL.stackBelow).toBeGreaterThanOrEqual(
            width.min + penjaga.gap + 220,
        );
        expect(berandaScene).toContain(
            "getComputedStyle(panel).position !== 'absolute'",
        );
    });

    it('lebar kotak dijepit 400 sampai 640 px dan tidak lebih lebar dari isi', () => {
        expect(kasirPanelWidth(390)).toBeNull();
        expect(kasirPanelWidth(767)).toBeNull();
        // round(down, clamp(400px, calc(24vw + 220px), 640px), 1px).
        expect(kasirPanelWidth(768)).toBe(404);
        expect(kasirPanelWidth(900)).toBe(436);
        expect(kasirPanelWidth(1366)).toBe(547);
        expect(kasirPanelWidth(1920)).toBe(640);
        expect(kasirPanelWidth(4000)).toBe(640);
        // Menu samping terbuka di layar sempit: paling lebar isi halaman.
        expect(kasirPanelWidth(768, 380)).toBe(380);
    });

    it('bingkai adegan: layar penuh, hanya digeser; layar kecil: pita di atas dialog', () => {
        // Tanpa geseran: adegan biasa (zoom halaman kasir lama).
        expect(kasirShiftFrame(1366, 768, 0)).toBeNull();
        expect(kasirShiftFrame(1366, 768, 0.4)).toBeNull();
        // Geser ke kiri = x negatif; ukuran gambar sama dengan layar.
        expect(kasirShiftFrame(900, 700, 40.4)).toEqual({
            x: -40,
            y: 0,
            width: 900,
            height: 700,
        });
        // Layar kecil: pita dari tepi atas sampai 12 px di atas dialog penjaga.
        expect(kasirViewFrame(390, 217)).toEqual({
            x: 0,
            y: 0,
            width: 390,
            height: 217 - KASIR_PANEL.above,
        });
    });

    it('STALL_NDC sama dengan proyeksi titik fokus lapak', () => {
        for (const aspect of [16 / 9, 4 / 3, 16 / 10, 21 / 9]) {
            const [x, y] = projectNdc(focusPoint(), aspect);
            expect(x * aspect).toBeCloseTo(STALL_NDC.xTimesAspect, 4);
            expect(y).toBeCloseTo(STALL_NDC.y, 4);
        }
    });

    // ---- Lapak dan zombie di kiri kotak kerja (7 Des 2026) -------------------

    const [stallW, stallH] = spriteWorldSize(STALL.key, STALL.scale);
    const stallCorners: Vec3[] = [-1, 1].flatMap((side) =>
        [0, stallH].map((y): Vec3 => [
            STALL.x + (side * stallW) / 2,
            y,
            STALL.z,
        ]),
    );
    // Lebar bingkai zombie dari gambar pemilik (kepala PNG: lebar di bait 16).
    const zombiePng = readFileSync(
        new URL(
            '../../diorama/sprites/referensi/8-zombie.png',
            import.meta.url,
        ),
    );
    const zombieHalf =
        (zombiePng.readUInt32BE(16) * ZOMBIE.scale) / TEXELS_PER_UNIT / 2;
    // Puncak bingkai zombie: kaki di ZOMBIE.lift, tinggi PNG (bait 20).
    const zombieTopY =
        ZOMBIE.lift +
        (zombiePng.readUInt32BE(20) * ZOMBIE.scale) / TEXELS_PER_UNIT;
    const zombieCorners: Vec3[] = [-1, 1].flatMap((side) =>
        [ZOMBIE.lift, zombieTopY].map((y): Vec3 => [
            ZOMBIE.x + side * zombieHalf,
            y,
            ZOMBIE.z,
        ]),
    );

    /** Kotak layar (px) titik-titik dunia dalam bingkai pandangan dasar. */
    const screenSpan = (
        points: Vec3[],
        frame: { x: number; y: number; width: number; height: number },
    ) => {
        const ndc = points.map((p) =>
            projectNdc(p, frame.width / frame.height),
        );
        const xs = ndc.map(([x]) => frame.x + ((x + 1) / 2) * frame.width);
        const ys = ndc.map(([, y]) => frame.y + ((1 - y) / 2) * frame.height);

        return {
            left: Math.min(...xs),
            right: Math.max(...xs),
            top: Math.min(...ys),
            bottom: Math.max(...ys),
        };
    };

    it('STALL_SPAN_NDC sama dengan proyeksi tepi meja lapak', () => {
        for (const aspect of [16 / 9, 4 / 3, 3 / 4, 21 / 9]) {
            const xs = stallCorners.map(
                (p) => projectNdc(p, aspect)[0] * aspect,
            );
            const ys = stallCorners.map((p) => projectNdc(p, aspect)[1]);
            expect(Math.min(...xs)).toBeCloseTo(STALL_SPAN_NDC.left, 4);
            expect(Math.max(...xs)).toBeCloseTo(STALL_SPAN_NDC.right, 4);
            expect(Math.max(...ys)).toBeCloseTo(STALL_SPAN_NDC_Y.top, 4);
            expect(Math.min(...ys)).toBeCloseTo(STALL_SPAN_NDC_Y.bottom, 4);
        }
    });

    it.each([
        [2560, 1440],
        [1920, 1080],
        [1440, 900],
        [1366, 768],
        [1280, 800],
        [1246, 674],
        [1200, 700],
        [1024, 768],
        [900, 700],
        [900, 1200],
        [768, 1024],
        [768, 600],
    ])(
        'zoom halaman kasir lama: lapak dan zombie di kiri kotak kerja, tidak tertutup (%i×%i)',
        (w, h) => {
            // Menu samping ciut (3,75 rem = 60 px), bantalan isi 20 px; kepala
            // halaman terukur 66 px.
            const [sidebar, gap, header] = [60, 20, 66];
            const panelLeft =
                w - gap - kasirPanelWidth(w, w - sidebar - gap * 2)!;
            const shift = berandaSceneShift({
                width: w,
                height: h,
                left: sidebar,
                right: panelLeft,
            });
            const frame = kasirShiftFrame(w, h, shift) ?? {
                x: 0,
                y: 0,
                width: w,
                height: h,
            };

            // Pandangan dasar layar penuh (tanpa zoom keluar), hanya digeser.
            expect(frame.width).toBe(w);
            expect(frame.height).toBe(h);

            const stall = screenSpan(stallCorners, frame);
            const zombie = screenSpan(zombieCorners, frame);

            // Zombie utuh di ruang terbuka, berjarak dari kotak kerja.
            expect(zombie.left).toBeGreaterThanOrEqual(sidebar);
            expect(zombie.right).toBeLessThanOrEqual(
                panelLeft - STALL_PANEL_MARGIN + 0.5,
            );
            expect(zombie.top).toBeGreaterThanOrEqual(header);
            expect(zombie.bottom).toBeLessThanOrEqual(h);
            // Lapak tidak tertutup kotak kerja. Bila muat di ruang terbuka, ia
            // utuh di sana dan berjarak dari kotak; bila lebih lebar (layar
            // tegak, mis. 768 × 1024), ia di tengah ruang dan paling banyak 8%
            // lebarnya di bawah kotak.
            const width = stall.right - stall.left;
            const room = panelLeft - STALL_PANEL_MARGIN - sidebar;

            if (width <= room) {
                expect(stall.left).toBeGreaterThanOrEqual(sidebar - 0.5);
                expect(stall.right).toBeLessThanOrEqual(
                    panelLeft - STALL_PANEL_MARGIN + 0.5,
                );
            } else {
                expect(Math.max(0, stall.right - panelLeft)).toBeLessThan(
                    width * 0.08,
                );
            }
        },
    );

    it('geseran adegan 0 bila lapak sudah terlihat di kiri kotak', () => {
        for (const [w, h] of [
            [1366, 768],
            [1920, 1080],
            [2560, 1440],
        ]) {
            const panelLeft = w - 20 - kasirPanelWidth(w)!;

            expect(
                berandaSceneShift({
                    width: w,
                    height: h,
                    left: 60,
                    right: panelLeft,
                }),
            ).toBe(0);
        }
    });

    it('layar kecil: seluruh lapak di pita adegan antara kepala halaman dan dialog penjaga', () => {
        // 390 × 844 terukur: kepala halaman 66 px, dialog penjaga mulai 217 px.
        const [w, header, limit] = [390, 66, 217];
        const frame = kasirViewFrame(w, limit);

        for (const span of [
            screenSpan(stallCorners, frame),
            screenSpan(zombieCorners, frame),
        ]) {
            expect(span.left).toBeGreaterThanOrEqual(0);
            expect(span.right).toBeLessThanOrEqual(w);
            expect(span.top).toBeGreaterThanOrEqual(header);
            expect(span.bottom).toBeLessThanOrEqual(
                limit - KASIR_PANEL.above + 1,
            );
        }
    });

    it('titik asal efek lapak di dalam kotak adegan, ikut bingkai gambar', () => {
        const box = { left: 0, top: 0, width: 900, height: 322 };
        const [ndcX, ndcY] = projectNdc(focusPoint(), 900 / 322);

        expect(stallScreenPoint(box).x).toBeCloseTo(((ndcX + 1) / 2) * 900, 1);
        expect(stallScreenPoint(box).y).toBeCloseTo(((1 - ndcY) / 2) * 322, 1);

        // Adegan 900 × 700 digeser 30 px ke kiri: titik ikut bergeser.
        const screen = { left: 0, top: 0, width: 900, height: 700 };
        const shifted = stallScreenPoint(screen, kasirShiftFrame(900, 700, 30));
        const [fx, fy] = projectNdc(focusPoint(), 900 / 700);
        expect(shifted.x).toBeCloseTo(-30 + ((fx + 1) / 2) * 900, 1);
        expect(shifted.y).toBeCloseTo(((1 - fy) / 2) * 700, 1);

        // Layar kecil: pita 390 × 205 di kanvas 390 × 844.
        const phone = { left: 0, top: 0, width: 390, height: 844 };
        const band = stallScreenPoint(phone, kasirViewFrame(390, 217));
        const [bx, by] = projectNdc(focusPoint(), 390 / 205);
        expect(band.x).toBeCloseTo(((bx + 1) / 2) * 390, 1);
        expect(band.y).toBeCloseTo(((1 - by) / 2) * 205, 1);
    });

    it('bingkai lewat view offset, langit ditata menurut bingkai, pantulan genangan ikut', () => {
        const scene = read('../../hd2d/scene/hd2d-scene.ts');
        const puddles = read('../../hd2d/scene/puddles.ts');

        expect(scene).toContain('setViewFrame(frame: ViewFrame | null): void');
        expect(scene).toContain('this.camera.setViewOffset(');
        expect(scene).toContain('this.moon?.place(this.camera);');
        expect(puddles).toContain(
            'view.fullHeight - view.offsetY - view.height,',
        );
        // Tahap G2: Beranda memberi calon bingkai (geseran B6 lebih dulu);
        // adegan memilih satu lewat setCritterSpace lalu setViewFrame.
        expect(berandaScene).toContain('scene.setCritterSpace(');
        expect(berandaScene).toContain('berandaFrames({');
        expect(read('./beranda/scene-logic.ts')).toContain(
            'const first = kasirShiftFrame(width, height, base);',
        );
        expect(scene).toContain('this.setViewFrame(options[index]);');
        expect(page).not.toContain('setViewFrame(');
    });

    it('Beranda memuat adegan hanya lewat HdSceneBackdrop (import dinamis)', () => {
        const sources = [
            page,
            dashboard,
            berandaScene,
            read('./kasir-logic.ts'),
            ...readdirSync(new URL('./kasir/', import.meta.url)).map((f) =>
                read(`./kasir/${f}`),
            ),
        ];

        for (const source of sources) {
            expect(source).not.toMatch(/from 'three'/);
            expect(source).not.toMatch(
                /^import [^t].*hd2d\/scene\/hd2d-scene/m,
            );
        }

        expect(berandaScene).toContain('HdSceneBackdrop');
        expect(page).toContain("'../../../../css/hd2d-kasir.css'");
    });

    it('halaman kasir sendiri dihapus: kasir di Beranda untuk kasir dan admin', () => {
        expect(
            existsSync(new URL('../../pages/kasir/index.tsx', import.meta.url)),
        ).toBe(false);
        expect(page).toContain("['admin', 'kasir']");
        expect(dashboard).toContain('{kasir && (');
        // Satu kotak kerja; di dalam layout Beranda (ada <main> sendiri).
        expect(page).not.toContain('<main');
    });
});

describe('bilah atas', () => {
    it('status shift: memuat, tutup, buka', () => {
        expect(shiftStatus(false, null)).toEqual({ state: 'memuat' });
        expect(shiftStatus(true, null)).toEqual({ state: 'tutup' });
        expect(
            shiftStatus(true, {
                id: 2,
                opened_at: '2026-12-02T00:10:00Z',
                opening_cash: 100000,
                sales_count: 3,
            }),
        ).toEqual({ state: 'buka', since: '2026-12-02T00:10:00Z', sales: 3 });
    });

    it('waktu buka shift ringkas di zona toko', () => {
        expect(formatShiftSejak('2026-11-23T05:42:00Z')).toBe('23 Nov, 13.42');
        expect(formatShiftSejak('bukan tanggal')).toBe('');
    });

    it('XP hiasan dari jumlah transaksi shift', () => {
        expect(KASIR_XP).toEqual({ perSale: 10, perLevel: 100 });
        expect(xpProgress(0)).toEqual({
            level: 1,
            xp: 0,
            inLevel: 0,
            perLevel: 100,
            fraction: 0,
        });
        expect(xpProgress(3)).toMatchObject({ level: 1, inLevel: 30 });
        expect(xpProgress(10)).toMatchObject({ level: 2, inLevel: 0 });
        expect(xpProgress(27)).toMatchObject({ level: 3, inLevel: 70 });
        expect(xpProgress(-5)).toMatchObject({ level: 1, xp: 0 });
        expect(xpProgress(Number.NaN)).toMatchObject({ level: 1, xp: 0 });
    });

    it('tanggal pendek memakai zona toko (WITA)', () => {
        // 16.30 UTC = 00.30 WITA keesokan harinya.
        expect(formatTanggalPendek(new Date('2026-12-02T16:30:00Z'))).toMatch(
            /3 Des/,
        );
    });
});

describe('daftar barang', () => {
    it('satu baris per satuan, satuan dasar lebih dulu', () => {
        const rows = catalogRows(catalog, 'brg');

        expect(rows.map((r) => r.id)).toEqual([
            'brg-s1',
            'brg-s2',
            'brg-s3',
            'brg-s6',
        ]);
        expect(rows.map((r) => r.base)).toEqual([true, false, true, true]);
        expect(rows.find((r) => r.id === 'brg-s6')?.out).toBe(true);
        expect(rows.find((r) => r.id === 'brg-s2')?.out).toBe(false);
    });

    it('satuan besar habis bila stok dasar tidak cukup satu satuan', () => {
        const sisa = product({
            stock: 10,
            units: [
                unit({ stock_base: 10, stock_units: 10 }),
                unit({
                    product_unit_id: 2,
                    unit_name: 'dus',
                    conversion: 24,
                    stock_base: 10,
                    stock_units: 0,
                }),
            ],
        });
        const [botol, dus] = catalogRows([sisa], 'x');

        expect(botol.out).toBe(false);
        expect(botol.low).toBe(true);
        expect(dus.out).toBe(true);
    });

    it('kursor: pilihan panah, atau satu-satunya barang yang cocok', () => {
        const rows = catalogRows(catalog, 'brg');

        expect(cursorIndex(rows, 2, '')).toBe(2);
        expect(cursorIndex(rows, -1, '')).toBe(-1);
        expect(cursorIndex(rows.slice(0, 2), -1, 'air')).toBe(0);
        expect(cursorIndex(rows, -1, 'a')).toBe(-1);
        expect(cursorIndex(rows, 9, '')).toBe(-1);
    });
});

describe('tombol Enter di kolom pindai', () => {
    const decide = (query: string, tab = 'Semua', picked = null) =>
        decideEnter({ catalog, query, tab, picked });

    it('kosong: diam', () => {
        expect(decide('  ')).toEqual({ type: 'diam' });
    });

    it('barcode persis: tambah satuan itu', () => {
        expect(decide('8990000100082')).toEqual({
            type: 'tambah',
            unit: air.units[1],
        });
    });

    it('barcode barang habis di katalog: tanya server dulu', () => {
        expect(decide('8990000400019')).toEqual({
            type: 'periksa',
            code: '8990000400019',
        });
    });

    it('satu barang cocok: tambah satuan dasar, atau jelaskan bila habis', () => {
        expect(decide('biskuit')).toEqual({
            type: 'tambah',
            unit: biskuit.units[0],
        });
        expect(decide('keripik')).toEqual({
            type: 'habis',
            product: keripik,
            unit: keripik.units[0],
        });
    });

    it('beberapa cocok: diam; tidak ada yang cocok: tanya server', () => {
        expect(decide('k')).toEqual({ type: 'diam' });
        expect(decide('9999')).toEqual({ type: 'periksa', code: '9999' });
        // Tab ikut menyaring: "k" di Minuman tidak cocok apa pun.
        expect(decide('kelapa', 'Minuman')).toEqual({
            type: 'periksa',
            code: 'kelapa',
        });
    });

    it('baris pilihan panah menang', () => {
        const rows = catalogRows(catalog, 'brg');

        expect(
            decideEnter({ catalog, query: 'k', tab: 'Semua', picked: rows[1] }),
        ).toEqual({ type: 'tambah', unit: air.units[1] });
        expect(
            decideEnter({ catalog, query: '', tab: 'Semua', picked: rows[3] }),
        ).toEqual({ type: 'habis', product: keripik, unit: keripik.units[0] });
    });
});

describe('ikon barang', () => {
    it('semua kunci ikon punya berkas', () => {
        for (const key of HD_ICON_KEYS) {
            expect(
                existsSync(
                    new URL(
                        `../../../../public/assets/hd2d/ikon/${key}.png`,
                        import.meta.url,
                    ),
                ),
            ).toBe(true);
        }

        expect(
            existsSync(
                new URL(`../../../../public${FALLBACK_ICON}`, import.meta.url),
            ),
        ).toBe(true);
    });

    it('cocok dengan awal nama, kunci terpanjang menang', () => {
        expect(slugify('Air Mineral 600 ml')).toBe('air-mineral-600-ml');
        expect(hdIconKey('Air mineral 600 ml')).toBe('air-mineral');
        expect(hdIconKey('Sabun cuci piring jeruk')).toBe('sabun-cuci-piring');
        expect(hdIconKey('Sabun mandi')).toBe('sabun');
        expect(hdIconKey('Kopi')).toBe('kopi');
        expect(hdIconKey('Kopiko')).toBeNull();
        expect(hdIconKey('Cokelat batang')).toBe('cokelat');
    });

    it('urutan: ikon HD-2D, gambar unggahan, lalu peti', () => {
        expect(
            productIcon({ name: 'Keripik singkong', image_url: '/x.png' }),
        ).toBe('/assets/hd2d/ikon/keripik.png');
        expect(productIcon({ name: 'Lampu', image_url: '/x.png' })).toBe(
            '/x.png',
        );
        expect(productIcon({ name: 'Lampu', image_url: null })).toBe(
            FALLBACK_ICON,
        );
    });
});

describe('alias nama barang ke ikon HD-2D (Tahap H)', () => {
    it.each([
        ['Mie instan', 'mi-instan'],
        ['Mie instan goreng 85 g', 'mi-instan'],
        ['Mi goreng', 'mi-instan'],
        ['Indomie', 'mi-instan'],
        ['INDOMIE Soto', 'mi-instan'],
        ['Coklat', 'cokelat'],
        ['Coklat batang', 'cokelat'],
        ['Susu UHT', 'susu-kotak'],
        ['susu uht cokelat 200 ml', 'susu-kotak'],
        ['Minyak 2 L', 'minyak-goreng'],
        ['Minyak goreng 2 L', 'minyak-goreng'],
        ['Aqua', 'air-mineral'],
        ['AQUA 600 ml', 'air-mineral'],
        ['Aqua galon 19 L', 'air-galon'],
        ['Telor ayam', 'telur'],
        ['Rinso 800 g', 'deterjen'],
        ['Sunlight jeruk nipis', 'sabun-cuci-piring'],
        ['Pepsodent 190 g', 'pasta-gigi'],
        ['Shampoo sachet', 'sampo'],
        ['Tissue wajah', 'tisu'],
        ['Kapal Api 165 g', 'kopi'],
        ['Teh Pucuk Harum', 'teh-botol'],
        ['Coca-Cola kaleng', 'minuman-kaleng'],
    ])('"%s" → %s', (name, key) => {
        expect(hdIconKey(name)).toBe(key);
        expect(productIcon({ name, image_url: '/unggahan.png' })).toBe(
            `/assets/hd2d/ikon/${key}.png`,
        );
    });

    it('tidak peka huruf besar-kecil, spasi, dan tanda baca', () => {
        expect(hdIconKey('  mIe   INSTAN  ')).toBe('mi-instan');
        expect(hdIconKey('Susu-UHT, 1 L')).toBe('susu-kotak');
        expect(hdIconKey('Cokelat')).toBe('cokelat');
    });

    it('utuh per kata dan hanya di awal nama', () => {
        // Bukan awalan kata: "Milo" bukan mi, "Aquarium" bukan Aqua.
        expect(hdIconKey('Milo 200 ml')).toBeNull();
        expect(hdIconKey('Aquarium mini')).toBeNull();
        // Nama ikon di tengah nama tidak dicocokkan.
        expect(hdIconKey('Biskuit coklat')).toBe('biskuit');
        expect(hdIconKey('Gelas susu')).toBeNull();
    });

    it('pengecualian: nama yang mirip tetapi bukan barang itu', () => {
        expect(hdIconKey('Minyak kayu putih 60 ml')).toBeNull();
        expect(hdIconKey('Minyak tanah')).toBeNull();
        expect(hdIconKey('Soda kue')).toBeNull();
    });

    it('nama yang tidak cocok: gambar unggahan, lalu peti kayu', () => {
        expect(productIcon({ name: 'Obat nyamuk', image_url: '/o.png' })).toBe(
            '/o.png',
        );
        expect(productIcon({ name: 'Obat nyamuk', image_url: null })).toBe(
            FALLBACK_ICON,
        );
        expect(
            productIconSource({ name: 'Obat nyamuk', image_url: null }),
        ).toBe('peti');
        expect(
            productIconSource({ name: 'Obat nyamuk', image_url: '/o.png' }),
        ).toBe('unggahan');
        expect(
            productIconSource({ name: 'Indomie', image_url: '/o.png' }),
        ).toBe('ikon');
    });

    it('produk contoh (DemoProductSeeder) mencakup semua ikon, satu nama satu ikon', () => {
        const seeder = read(
            '../../../../database/seeders/DemoProductSeeder.php',
        );
        const names = [...seeder.matchAll(/\['DM-[\w]+', '([^']+)'/g)].map(
            (m) => m[1],
        );
        const keys = names.map((name) => hdIconKey(name));

        expect(names).toHaveLength(HD_ICON_KEYS.length);
        expect(keys).not.toContain(null);
        expect(new Set(keys)).toEqual(new Set(HD_ICON_KEYS));
    });

    it('setiap alias menunjuk ke ikon yang ada (atau null) dan ditulis seperti slugify', () => {
        for (const [alias, key] of Object.entries(HD_ICON_ALIASES)) {
            expect(slugify(alias)).toBe(alias);

            if (key !== null) {
                expect(HD_ICON_KEYS).toContain(key);
                expect(hdIconKey(alias)).toBe(key);
                expect(hdIconUrl(key)).toBe(`/assets/hd2d/ikon/${key}.png`);
            }
        }
    });
});

describe('kalimat penjaga toko', () => {
    it('stok habis dan stok tidak cukup untuk satuan besar', () => {
        expect(KASIR_LINES.habis(keripik, keripik.units[0])).toEqual({
            message:
                'Maaf, Keripik singkong sedang habis. Belum bisa ditambah ke keranjang.',
            tone: 'galat',
        });
        expect(
            KASIR_LINES.habis({ name: 'Air mineral', stock: 10 }, air.units[1])
                .message,
        ).toBe(
            'Stok Air mineral tidak cukup untuk satu dus. Tersisa 10 satuan dasar.',
        );
    });

    it('tambah menyebut satuan, jumlah di keranjang, dan total', () => {
        expect(KASIR_LINES.tambah(air.units[1], 2, 180000).message).toBe(
            `Air mineral 600 ml (dus isi 24) masuk keranjang, jadi 2. Total ${formatRupiah(180000)}.`,
        );
    });

    it('nada: galat merah, sukses hijau', () => {
        expect(KASIR_LINES.bayarGagal('Stok kurang').tone).toBe('galat');
        expect(
            KASIR_LINES.bayarBerhasil({
                number: 'PJ-1',
                total: 4000,
                change: 1000,
            }).tone,
        ).toBe('sukses');
        expect(KASIR_LINES.batal().tone).toBe('normal');
    });
});

describe('struk setelah bayar', () => {
    const sale = {
        id: 7,
        number: 'PJ-20261202-0007',
        total: 16000,
        tendered: 20000,
        change: 4000,
        receipt_url: '/kasir/penjualan/7',
        items: [
            {
                product_id: 2,
                product_unit_id: 3,
                name: 'Biskuit kelapa',
                unit: 'bungkus',
                qty: 1,
                unit_price: 9000,
                line_total: 9000,
            },
        ],
    };

    it('isi kertas dari jawaban checkout, tanpa pindah halaman', () => {
        const receipt = receiptFromSale(sale, {
            cashier: 'Kasir Satu',
            member: null,
            time: '02/12/2026 22:50',
        });

        expect(receipt).toEqual({
            number: 'PJ-20261202-0007',
            time: '02/12/2026 22:50',
            cashier: 'Kasir Satu',
            member: null,
            total: 16000,
            tendered: 20000,
            change: 4000,
            method: 'Tunai',
            is_voided: false,
            void_reason: null,
            items: [
                {
                    name: 'Biskuit kelapa',
                    unit: 'bungkus',
                    qty: 1,
                    unit_price: 9000,
                    line_total: 9000,
                },
            ],
        });
    });

    it('uang kurang diumumkan merah dengan selisihnya', () => {
        const line = KASIR_LINES.uangKurang(1000);

        expect(line.tone).toBe('galat');
        expect(line.message).toContain(formatRupiah(1000));
    });

    it('halaman struk dan layar kasir memakai kertas cetak yang sama', () => {
        const struk = read('../../pages/kasir/struk.tsx');
        const pos = read('../pos/pos-screen.tsx');

        for (const source of [struk, pos]) {
            expect(source).toMatch(
                /import ReceiptPaper, \{[\s\S]*ReceiptPrintStyle,?[\s\S]*\} from/,
            );
        }

        expect(pos).toContain('className="hd-kertas-cetak"');
        expect(css).toMatch(/\.hd-kertas-cetak \{\s+display: none;/);
    });
});

describe('efek adegan', () => {
    const effects = read('./kasir/effects.tsx');

    it('singkat: semua efek selesai dalam 1,3 detik', () => {
        expect(effectEndMs()).toBeLessThanOrEqual(1300);
        expect(KASIR_EFFECTS.maxNodes).toBeGreaterThanOrEqual(
            KASIR_EFFECTS.coins + 3,
        );
    });

    it('lengkung koin tetap dan menyebar ke dua sisi', () => {
        const arcs = Array.from({ length: KASIR_EFFECTS.coins }, (_, i) =>
            coinArc(i),
        );

        expect(arcs).toEqual(
            Array.from({ length: KASIR_EFFECTS.coins }, (_, i) => coinArc(i)),
        );
        expect(arcs[0].dx).toBe(-60);
        expect(arcs.at(-1)!.dx).toBe(60);
        expect(Math.min(...arcs.map((a) => a.lift))).toBeGreaterThanOrEqual(70);
        expect(coinArc(0, 1)).toEqual({ dx: 0, lift: 70 });
    });

    it('lapisan efek tidak menangkap klik dan mati saat gerak dikurangi', () => {
        expect(css).toMatch(
            /\.hd-kasir__efek \{[^}]*pointer-events: none;[^}]*\}/,
        );
        expect(css).toMatch(
            /@media \(prefers-reduced-motion: reduce\) \{\s+\.hd-kasir__efek \{\s+display: none;/,
        );
        expect(effects).toContain('if (reducedMotion || document.hidden)');
    });

    it('hanya transform dan opacity yang dianimasikan, adegan lewat API B4', () => {
        expect(effects).not.toMatch(/\{\s*(left|top|width|height|margin):/);
        expect(effects).toContain('scene?.flash()');
        expect(effects).toContain('scene?.reactToCheckout()');
        expect(effects).toContain("onStoreEvent('item.scanned'");
        expect(effects).toContain("onStoreEvent('sale.completed'");
    });

    it('efek dimulai sesudah keranjang dicat dan dibatalkan saat keluar', () => {
        expect(effects).toContain('afterPaint(() => onItem(detail.product))');
        expect(effects).toContain('afterPaint(() => onSale())');
        expect(effects).toContain('cancelAnimationFrame');
        expect(effects).toContain('window.clearTimeout');
        expect(KASIR_EFFECTS.staleMs).toBeLessThanOrEqual(500);
    });
});

describe('layar kecil', () => {
    const cart = read('./kasir/cart.tsx');
    const pos = read('../pos/pos-screen.tsx');

    it('di bawah batas tata letak samping keranjang jadi bilah yang bisa dibuka', () => {
        const below = `@media (max-width: ${KASIR_PANEL.sideLayoutMin - 0.02}px)`;
        expect(css).toContain(below);

        const mobile = css.slice(css.indexOf(below));
        expect(mobile).toMatch(/\.hd-kasir__keranjang-isi \{\s+display: none;/);
        expect(mobile).toMatch(
            /\.hd-kasir__keranjang\[data-terbuka\] \{[^}]*position: fixed;/,
        );
        // Layar lebar: pembungkus isi tidak mengubah kolom flex keranjang.
        expect(css).toMatch(
            /\.hd-kasir__keranjang-isi \{\s+display: contents;/,
        );
        // Halaman tidak pernah melebar karena teks satu baris.
        expect(css).toContain('grid-template-columns: minmax(0, 1fr);');
    });

    it('tombol buka memberi tahu keadaannya dan menunjuk isi keranjang', () => {
        expect(cart).toContain('aria-expanded={open}');
        expect(cart).toContain('aria-controls="keranjang-isi"');
        expect(cart).toContain('id="keranjang-isi"');
        // Total tetap terlihat walau keranjang tertutup.
        expect(cart).toContain('hd-kasir__total-ringkas');
    });

    it('F8 membuka keranjang sebelum fokus ke uang, Esc menutupnya', () => {
        expect(pos).toContain('flushSync(() => setCartOpen(true));');
        expect(pos.indexOf('flushSync(() => setCartOpen(true));')).toBeLessThan(
            pos.indexOf('field?.focus();'),
        );
        expect(pos).toContain('closeCartOnEscape(e);');
    });
});
