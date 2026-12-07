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
    catalogRows,
    coinArc,
    cursorIndex,
    decideEnter,
    effectEndMs,
    formatTanggalPendek,
    hdIconKey,
    kasirPanelSpan,
    kasirPanelWidth,
    kasirSceneShift,
    productIcon,
    receiptFromSale,
    shiftStatus,
    slugify,
    stallScreenPoint,
    xpProgress,
} from './kasir-logic';

/*
 * Tahap B4: halaman kasir HD-2D. Hanya logika tampilan; jual, stok, dan
 * shift sendiri tetap dicek Pest (tests/Feature/Pos, tests/Feature/Api).
 */

const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), 'utf8');
const css = read('../../../css/hd2d-kasir.css');
const page = read('../../pages/kasir/index.tsx');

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
    it('ukuran panel di CSS sama dengan KASIR_PANEL', () => {
        const { min, vw, base, max, gap, topBar, sideLayoutMin } = KASIR_PANEL;
        const clamp = `clamp(${min}px, calc(${vw}vw + ${base}px), ${max}px)`;

        expect(css).toContain(`width: ${clamp};`);
        expect(css).toContain(`@media (min-width: ${sideLayoutMin}px)`);
        expect(css).toContain(`height: ${topBar}px;`);
        expect(css).toContain(`top: calc(${topBar}px + 12px);`);
        expect(css).toContain(`right: ${gap}px;`);
    });

    it('lebar panel dijepit 400 sampai 640 px', () => {
        expect(kasirPanelWidth(768)).toBeCloseTo(404.32);
        expect(kasirPanelWidth(1366)).toBeCloseTo(547.84);
        expect(kasirPanelWidth(1920)).toBe(640);
        expect(kasirPanelWidth(500)).toBe(400);
        expect(kasirPanelWidth(4000)).toBe(640);
    });

    it('di bawah 768 px panel tidak di samping', () => {
        expect(kasirPanelSpan(390)).toBeNull();
        expect(kasirPanelSpan(767)).toBeNull();
        expect(kasirPanelSpan(1366)).toEqual({
            left: 1366 - 16 - kasirPanelWidth(1366),
            right: 1350,
        });
    });

    it('STALL_NDC sama dengan proyeksi titik fokus lapak', () => {
        for (const aspect of [16 / 9, 4 / 3, 16 / 10, 21 / 9]) {
            const [x, y] = projectNdc(focusPoint(), aspect);
            expect(x * aspect).toBeCloseTo(STALL_NDC.xTimesAspect, 4);
            expect(y).toBeCloseTo(STALL_NDC.y, 4);
        }
    });

    it.each([
        [1920, 1080],
        [1366, 768],
        [1440, 900],
        [1280, 800],
        [1024, 768],
        [2560, 1440],
    ])('lapak dan zombie tidak tertutup panel (%i×%i)', (w, h) => {
        const panel = kasirPanelSpan(w)!;
        const stall = stallScreenPoint({
            left: 0,
            top: 0,
            width: w,
            height: h,
        });
        const zombieX =
            ((projectNdc([ZOMBIE.x, 2, ZOMBIE.z], w / h)[0] + 1) / 2) * w;

        expect(zombieX).toBeLessThan(panel.left - 24);
        expect(stall.x).toBeLessThan(panel.left - 24);
        // Titik lapak di separuh bawah layar, di atas tepi bawah.
        expect(stall.y).toBeGreaterThan(h / 2);
        expect(stall.y).toBeLessThan(h);
    });

    // ---- Tahap B5: layar 768–1023 px -----------------------------------------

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

    /** Rentang x layar (px) titik-titik dunia sesudah geseran adegan. */
    const screenSpan = (points: Vec3[], w: number, h: number) => {
        const shift = kasirSceneShift(w, h);
        const xs = points.map(
            (p) => ((projectNdc(p, w / h)[0] + 1) / 2) * w - shift,
        );

        return { left: Math.min(...xs), right: Math.max(...xs) };
    };

    it('STALL_SPAN_NDC sama dengan proyeksi tepi meja lapak', () => {
        for (const aspect of [16 / 9, 4 / 3, 3 / 4, 21 / 9]) {
            const xs = stallCorners.map(
                (p) => projectNdc(p, aspect)[0] * aspect,
            );
            expect(Math.min(...xs)).toBeCloseTo(STALL_SPAN_NDC.left, 4);
            expect(Math.max(...xs)).toBeCloseTo(STALL_SPAN_NDC.right, 4);
        }
    });

    it.each([
        [768, 1024],
        [768, 600],
        [900, 700],
        [900, 1200],
        [1023, 768],
        [1023, 600],
    ])(
        'lebar 768–1023: lapak dan zombie terlihat di kiri panel (%i×%i)',
        (w, h) => {
            const panel = kasirPanelSpan(w)!;
            const room = panel.left - STALL_PANEL_MARGIN;
            const stall = screenSpan(stallCorners, w, h);
            const zombie = screenSpan(
                [-1, 1].flatMap((side) =>
                    [ZOMBIE.lift, 2].map((y): Vec3 => [
                        ZOMBIE.x + side * zombieHalf,
                        y,
                        ZOMBIE.z,
                    ]),
                ),
                w,
                h,
            );

            // Tanpa geseran panel menutupi lapak di semua ukuran ini.
            expect(kasirSceneShift(w, h)).toBeGreaterThan(0);
            // Zombie utuh di ruang kiri, berjarak dari panel.
            expect(zombie.left).toBeGreaterThanOrEqual(0);
            expect(zombie.right).toBeLessThanOrEqual(room);
            // Lapak tidak tertutup panel. Bila lapak muat di ruang kiri, tepi
            // kanannya berjarak STALL_PANEL_MARGIN dari panel; bila lebih lebar
            // (768×1024), lapak di tengah dan paling banyak 6% lebarnya keluar
            // tepi kiri layar.
            const width = stall.right - stall.left;
            expect(stall.right).toBeLessThanOrEqual(panel.left);

            if (width <= room) {
                expect(stall.right).toBeLessThanOrEqual(room + 0.5);
                expect(stall.left).toBeGreaterThanOrEqual(0);
            } else {
                expect(Math.max(0, -stall.left)).toBeLessThanOrEqual(
                    width * 0.06,
                );
            }
        },
    );

    it('geseran adegan 0 bila lapak sudah terlihat atau panel di bawah', () => {
        expect(kasirSceneShift(1366, 768)).toBe(0);
        expect(kasirSceneShift(1920, 1080)).toBe(0);
        expect(kasirSceneShift(2560, 1440)).toBe(0);
        expect(kasirSceneShift(390, 844)).toBe(0);
        expect(kasirSceneShift(767, 1024)).toBe(0);
    });

    it('titik asal efek lapak ikut geseran adegan', () => {
        const box = { left: 0, top: 0, width: 900, height: 700 };
        const [ndcX] = projectNdc(focusPoint(), 900 / 700);

        expect(stallScreenPoint(box).x).toBeCloseTo(
            ((ndcX + 1) / 2) * 900 - kasirSceneShift(900, 700),
            1,
        );
    });

    it('adegan memakai geseran lewat view offset, termasuk cermin genangan', () => {
        const scene = read('../../hd2d/scene/hd2d-scene.ts');
        const puddles = read('../../hd2d/scene/puddles.ts');

        expect(scene).toContain('setViewShift(px: number): void');
        expect(scene).toContain('this.camera.setViewOffset(');
        expect(puddles).toContain('this.mirror.setViewOffset(');
        expect(page).toContain(
            'kasirSceneShift(stage.clientWidth, stage.clientHeight)',
        );
        expect(page).toContain('scene.setViewShift(');
    });

    it('halaman memuat adegan hanya lewat HdSceneBackdrop (import dinamis)', () => {
        const sources = [
            page,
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

        expect(page).toContain('HdSceneBackdrop');
        expect(page).toContain("'../../../css/hd2d-kasir.css'");
    });

    it('layar penuh tanpa layout menu samping', () => {
        expect(page).toContain(
            'KasirIndex.layout = (page: ReactNode) => <>{page}</>;',
        );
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
