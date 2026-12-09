// Tahap G: lembar sprite greepy dari Higgsfield -> atlas 32 texel per satuan.
// Tanpa paket tambahan. Jalankan dari akar proyek:
//
//   node docs/referensi-karakter/alat/greepy-anim.cjs --varian [--zoom 6]
//       lembar kontak dan pratinjau untuk SEMUA varian yang ada, untuk memilih;
//   node docs/referensi-karakter/alat/greepy-anim.cjs --pilih diam=c,lari=a,loncat=a,gelinding=a,putar=b
//       atlas final public/assets/hd2d/char/greepy-anim.png, lembar kontak, APNG pratinjau,
//       dan laporan mutu (tmp/greepy-anim/).
//
// Masukan (tidak di-commit): tmp/greepy_raw/<gerak>_<huruf>.png (lembar satu baris, latar
// transparan), public/assets/hd2d/char/greepy.png (gambar asli pemilik, hanya dibaca untuk
// palet) dan char/greepy-40.png (sel pose asli dan pembanding mutu).
//
// Langkah: alpha biner (ambang 128) -> potong bingkai dari celah kolom kosong -> palet 24
// warna (median cut lalu k-means) dari gambar asli -> perkecil dengan suara warna per blok
// (warna gelap berbobot lebih), fase blok dipilih yang paling sejajar dengan piksel seni,
// skala sama dengan greepy-40 (tinggi pose netral 41 px) -> kontur 1 px dari tepi gelap ->
// buang serpih -> kaki di garis dasar sel, pusat massa di tengah sel.
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// png.js ditulis CommonJS, sedangkan package.json proyek "type": "module".
function loadPng() {
    const file = path.join(__dirname, 'png.js');
    const mod = { exports: {} };
    new Function('require', 'module', 'exports', fs.readFileSync(file, 'utf8'))(require, mod, mod.exports);
    return mod.exports;
}
const { decode } = loadPng();

const ROOT = process.cwd();
const RAW = path.join(ROOT, 'tmp/greepy_raw');
const OUT_DIR = path.join(ROOT, 'tmp/greepy-anim');
const CHAR = path.join(ROOT, 'public/assets/hd2d/char');
const ATLAS = path.join(CHAR, 'greepy-anim.png');

/** Urutan baris atlas, jumlah bingkai, dan bingkai acuan skala. */
const MOTIONS = [
    { key: 'diam', frames: 3, ref: 0, delay: [260], order: [0, 1, 2, 1] },
    { key: 'lari', frames: 8, ref: 'median', delay: [80] },
    { key: 'loncat', frames: 7, ref: 6, delay: [140, 90, 90, 120, 90, 90, 160] },
    { key: 'gelinding', frames: 8, ref: 0, delay: [70] },
    { key: 'putar', frames: 8, ref: 'median', delay: [100] },
];
const TARGET_H = 41; // tinggi greepy-40
const MIN_CELL = [40, 41];
const PALETTE_SIZE = 24;
const GUTTER = 1;
const BG = [29, 26, 46];

// ---- Alat dasar --------------------------------------------------------------------

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

function seeded(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

const CRC = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
});
function crc32(buf) {
    let c = -1;
    for (const x of buf) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
}
function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
}
function ihdr(w, h) {
    const b = Buffer.alloc(13);
    b.writeUInt32BE(w, 0);
    b.writeUInt32BE(h, 4);
    b[8] = 8;
    b[9] = 6;
    return chunk('IHDR', b);
}
function scanlines(w, h, px) {
    const raw = Buffer.alloc((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) {
        raw[y * (w * 4 + 1)] = 0;
        px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
    }
    return zlib.deflateSync(raw, { level: 9 });
}
const SIG = Buffer.from('89504e470d0a1a0a', 'hex');
function writePng(file, w, h, px) {
    fs.writeFileSync(file, Buffer.concat([SIG, ihdr(w, h), chunk('IDAT', scanlines(w, h, px)), chunk('IEND', Buffer.alloc(0))]));
}
/** APNG berulang: frames = [{px, delay}] berukuran sama. */
function writeApng(file, w, h, frames) {
    const parts = [SIG, ihdr(w, h)];
    const actl = Buffer.alloc(8);
    actl.writeUInt32BE(frames.length, 0);
    actl.writeUInt32BE(0, 4);
    parts.push(chunk('acTL', actl));
    let seq = 0;
    frames.forEach((f, i) => {
        const fc = Buffer.alloc(26);
        fc.writeUInt32BE(seq++, 0);
        fc.writeUInt32BE(w, 4);
        fc.writeUInt32BE(h, 8);
        fc.writeUInt32BE(0, 12);
        fc.writeUInt32BE(0, 16);
        fc.writeUInt16BE(f.delay, 20);
        fc.writeUInt16BE(1000, 22);
        fc[24] = 0;
        fc[25] = 0;
        parts.push(chunk('fcTL', fc));
        const data = scanlines(w, h, f.px);
        if (i === 0) {
            parts.push(chunk('IDAT', data));
        } else {
            const sq = Buffer.alloc(4);
            sq.writeUInt32BE(seq++);
            parts.push(chunk('fdAT', Buffer.concat([sq, data])));
        }
    });
    parts.push(chunk('IEND', Buffer.alloc(0)));
    fs.writeFileSync(file, Buffer.concat(parts));
}

// ---- Palet ---------------------------------------------------------------------------

function buildPalette(img, k) {
    const rand = seeded(7);
    const all = [];
    for (let i = 0; i < img.w * img.h; i++) {
        if (img.px[i * 4 + 3] >= 128) all.push([img.px[i * 4], img.px[i * 4 + 1], img.px[i * 4 + 2]]);
    }
    const step = Math.max(1, Math.floor(all.length / 60000));
    const pts = all.filter((_, i) => i % step === 0);
    // Median cut sebagai awal.
    let boxes = [pts];
    while (boxes.length < k) {
        let best = -1;
        let bestRange = -1;
        let bestCh = 0;
        boxes.forEach((b, i) => {
            if (b.length < 2) return;
            for (let c = 0; c < 3; c++) {
                let lo = 255;
                let hi = 0;
                for (const p of b) {
                    lo = Math.min(lo, p[c]);
                    hi = Math.max(hi, p[c]);
                }
                if (hi - lo > bestRange) {
                    bestRange = hi - lo;
                    best = i;
                    bestCh = c;
                }
            }
        });
        if (best < 0) break;
        const b = boxes[best].slice().sort((p, q) => p[bestCh] - q[bestCh]);
        boxes.splice(best, 1, b.slice(0, b.length >> 1), b.slice(b.length >> 1));
    }
    let centers = boxes.map((b) => [0, 1, 2].map((c) => b.reduce((s, p) => s + p[c], 0) / b.length));
    // K-means.
    for (let it = 0; it < 12; it++) {
        const sum = centers.map(() => [0, 0, 0, 0]);
        for (const p of pts) {
            const j = nearest(centers, p[0], p[1], p[2]);
            sum[j][0] += p[0];
            sum[j][1] += p[1];
            sum[j][2] += p[2];
            sum[j][3]++;
        }
        centers = centers.map((c, j) => (sum[j][3] ? [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]] : pts[Math.floor(rand() * pts.length)]));
    }
    return centers.map((c) => c.map((v) => Math.round(v))).sort((a, b) => lum(...a) - lum(...b));
}

function nearest(pal, r, g, b) {
    let best = 0;
    let bd = Infinity;
    for (let j = 0; j < pal.length; j++) {
        const dr = pal[j][0] - r;
        const dg = pal[j][1] - g;
        const db = pal[j][2] - b;
        const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (d < bd) {
            bd = d;
            best = j;
        }
    }
    return best;
}

// ---- Bingkai -------------------------------------------------------------------------

/** Rentang kolom bingkai dari celah kolom kosong; jatuh ke kisi sama lebar bila jumlahnya lain. */
function findFrames(img, n) {
    const { w, h, px } = img;
    const col = new Int32Array(w);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] >= 128) col[x]++;
    let segs = [];
    let start = -1;
    for (let x = 0; x <= w; x++) {
        const on = x < w && col[x] > 0;
        if (on && start < 0) start = x;
        if (!on && start >= 0) {
            segs.push([start, x - 1]);
            start = -1;
        }
    }
    // Gabung celah sempit (< 6 px), lalu buang serpih.
    segs = segs.reduce((acc, s) => {
        const last = acc[acc.length - 1];
        if (last && s[0] - last[1] < 6) last[1] = s[1];
        else acc.push([...s]);
        return acc;
    }, []);
    const mass = (s) => {
        let m = 0;
        for (let x = s[0]; x <= s[1]; x++) m += col[x];
        return m;
    };
    const maxMass = Math.max(...segs.map(mass));
    segs = segs.filter((s) => mass(s) > maxMass * 0.05);
    if (segs.length === n) return { segs, fallback: false };
    const cw = w / n;
    return { segs: Array.from({ length: n }, (_, i) => [Math.round(i * cw), Math.round((i + 1) * cw) - 1]), fallback: true };
}

/** Kotak batas isi bingkai dalam rentang kolom. */
function bbox(img, [x0, x1]) {
    const { w, h, px } = img;
    let top = h;
    let bottom = -1;
    let left = w;
    let right = -1;
    for (let y = 0; y < h; y++) {
        for (let x = x0; x <= x1; x++) {
            if (px[(y * w + x) * 4 + 3] >= 128) {
                top = Math.min(top, y);
                bottom = Math.max(bottom, y);
                left = Math.min(left, x);
                right = Math.max(right, x);
            }
        }
    }
    return { left, right, top, bottom, width: right - left + 1, height: bottom - top + 1 };
}

/** Indeks palet tiap piksel sumber di kotak (-1 = transparan), dihitung sekali per bingkai. */
function quantize(img, box, pal) {
    const q = new Int16Array(box.width * box.height).fill(-1);
    let err = 0;
    let errN = 0;
    for (let y = box.top; y <= box.bottom; y++) {
        for (let x = box.left; x <= box.right; x++) {
            const p = (y * img.w + x) * 4;
            if (img.px[p + 3] < 128) continue;
            const r = img.px[p];
            const g = img.px[p + 1];
            const b = img.px[p + 2];
            const k = nearest(pal, r, g, b);
            q[(y - box.top) * box.width + x - box.left] = k;
            err += Math.hypot(pal[k][0] - r, pal[k][1] - g, pal[k][2] - b);
            errN++;
        }
    }
    return { q, err: errN ? err / errN : 0 };
}

/**
 * Satu kali penyusutan dengan fase (fx, fy) piksel sumber. Pemungutan suara per blok:
 * warna gelap (pupil, kontur, rongga mulut) berbobot DARK_WEIGHT agar detail kecil tidak
 * hilang. `purity` = rata-rata bagian suara warna pemenang (makin tinggi, blok makin
 * sejajar dengan piksel seni).
 */
const DARK_WEIGHT = 1.6;
function sample(src, box, scale, pal, fx, fy) {
    const bs = 1 / scale;
    const ow = Math.max(1, Math.round(box.width * scale));
    const oh = Math.max(1, Math.round(box.height * scale));
    const idx = new Int16Array(ow * oh).fill(-1);
    const dark = new Float32Array(ow * oh);
    const votes = new Float64Array(pal.length);
    const isDark = pal.map((c) => lum(...c) < 55);
    let purity = 0;
    let n = 0;
    for (let j = 0; j < oh; j++) {
        // Ditambat dari bawah supaya baris kaki utuh.
        const sy1 = box.height - (oh - 1 - j) * bs + fy;
        const sy0 = sy1 - bs;
        for (let i = 0; i < ow; i++) {
            const sx0 = i * bs + fx;
            const sx1 = sx0 + bs;
            votes.fill(0);
            let opaque = 0;
            let total = 0;
            let darkN = 0;
            for (let y = Math.max(0, Math.floor(sy0)); y < Math.min(box.height, Math.ceil(sy1)); y++) {
                for (let x = Math.max(0, Math.floor(sx0)); x < Math.min(box.width, Math.ceil(sx1)); x++) {
                    total++;
                    const k = src[y * box.width + x];
                    if (k < 0) continue;
                    opaque++;
                    votes[k] += isDark[k] ? DARK_WEIGHT : 1;
                    if (isDark[k]) darkN++;
                }
            }
            if (opaque === 0 || opaque < Math.max(total, bs * bs) * 0.5) continue;
            let best = 0;
            let sum = 0;
            for (let k = 0; k < pal.length; k++) {
                sum += votes[k];
                if (votes[k] > votes[best]) best = k;
            }
            idx[j * ow + i] = best;
            dark[j * ow + i] = darkN / opaque;
            purity += votes[best] / sum;
            n++;
        }
    }
    return { w: ow, h: oh, idx, dark, purity: n ? purity / n : 0 };
}

/**
 * Perkecil satu bingkai: suara warna per blok (indeks palet), alpha bila >= 50% blok buram,
 * kontur dari tepi gelap. Hasil: { w, h, idx: Int16Array (-1 = transparan), err, purity }.
 */
function downscale(img, box, scale, pal, outline) {
    const { q, err } = quantize(img, box, pal);
    const bs = 1 / scale;
    // Fase terbaik dari kisi 5×5 di dalam satu blok.
    let best = null;
    for (let a = 0; a < 5; a++) {
        for (let b = 0; b < 5; b++) {
            const s = sample(q, box, scale, pal, ((a - 2) / 5) * bs, ((b - 2) / 5) * bs);
            if (!best || s.purity > best.purity) best = s;
        }
    }
    const { w: ow, h: oh, idx, dark } = best;
    const out = { w: ow, h: oh, idx, err, purity: best.purity };
    removeSpecks(out, 4);
    // Kontur 1 px: piksel tepi siluet yang bloknya cukup gelap.
    const isEdge = (i, j) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const x = i + dx;
        const y = j + dy;
        return x < 0 || y < 0 || x >= ow || y >= oh || idx[y * ow + x] < 0;
    });
    for (let j = 0; j < oh; j++) {
        for (let i = 0; i < ow; i++) {
            if (idx[j * ow + i] >= 0 && isEdge(i, j) && dark[j * ow + i] >= 0.2) idx[j * ow + i] = outline;
        }
    }
    return out;
}

/** Buang kelompok piksel buram yang lebih kecil dari `min` (8 arah). */
function removeSpecks(f, min) {
    const seen = new Uint8Array(f.w * f.h);
    for (let s = 0; s < f.w * f.h; s++) {
        if (seen[s] || f.idx[s] < 0) continue;
        const comp = [s];
        seen[s] = 1;
        for (let q = 0; q < comp.length; q++) {
            const x = comp[q] % f.w;
            const y = (comp[q] / f.w) | 0;
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx < 0 || ny < 0 || nx >= f.w || ny >= f.h) continue;
                    const t = ny * f.w + nx;
                    if (!seen[t] && f.idx[t] >= 0) {
                        seen[t] = 1;
                        comp.push(t);
                    }
                }
            }
        }
        if (comp.length < min) for (const t of comp) f.idx[t] = -1;
    }
}

/** Bingkai RGBA lepas (greepy-40) -> indeks palet tidak dipakai; disimpan RGBA apa adanya. */
function rgbaFrame(img) {
    return { w: img.w, h: img.h, rgba: img.px };
}

function frameRgba(f, pal) {
    if (f.rgba) return f.rgba;
    const px = Buffer.alloc(f.w * f.h * 4);
    for (let i = 0; i < f.w * f.h; i++) {
        if (f.idx[i] < 0) continue;
        const c = pal[f.idx[i]];
        px[i * 4] = c[0];
        px[i * 4 + 1] = c[1];
        px[i * 4 + 2] = c[2];
        px[i * 4 + 3] = 255;
    }
    return px;
}

/** Pusat massa x dan baris terbawah yang buram. */
function anchor(f, px) {
    let sx = 0;
    let n = 0;
    let bottom = -1;
    let top = f.h;
    let left = f.w;
    let right = -1;
    for (let y = 0; y < f.h; y++) {
        for (let x = 0; x < f.w; x++) {
            if (px[(y * f.w + x) * 4 + 3] >= 128) {
                sx += x + 0.5;
                n++;
                bottom = Math.max(bottom, y);
                top = Math.min(top, y);
                left = Math.min(left, x);
                right = Math.max(right, x);
            }
        }
    }
    return { cx: n ? sx / n : f.w / 2, bottom, top, left, right, area: n };
}

// ---- Mutu ----------------------------------------------------------------------------

/** Pecahan kelas warna: hijau, putih (mata dan gigi), merah (mulut dan lidah), gelap. */
function classes(px, w, h) {
    const c = { hijau: 0, putih: 0, merah: 0, gelap: 0, lain: 0, n: 0 };
    for (let i = 0; i < w * h; i++) {
        if (px[i * 4 + 3] < 128) continue;
        c.n++;
        const r = px[i * 4];
        const g = px[i * 4 + 1];
        const b = px[i * 4 + 2];
        const l = lum(r, g, b);
        if (l < 55) c.gelap++;
        else if (l > 185 && Math.max(r, g, b) - Math.min(r, g, b) < 60) c.putih++;
        else if (r > g * 1.3 && r > b * 1.2) c.merah++;
        else if (g >= r * 0.85 && g > b) c.hijau++;
        else c.lain++;
    }
    for (const k of ['hijau', 'putih', 'merah', 'gelap', 'lain']) c[k] = c.n ? c[k] / c.n : 0;
    return c;
}

// ---- Tata letak ----------------------------------------------------------------------

function place(frames, pal, cell) {
    return frames.map((f) => {
        const src = frameRgba(f, pal);
        const a = anchor(f, src);
        const px = Buffer.alloc(cell[0] * cell[1] * 4);
        const ox = Math.round(cell[0] / 2 - a.cx);
        const oy = cell[1] - 1 - a.bottom;
        for (let y = 0; y < f.h; y++) {
            for (let x = 0; x < f.w; x++) {
                const s = (y * f.w + x) * 4;
                if (src[s + 3] < 128) continue;
                const tx = x + ox;
                const ty = y + oy;
                if (tx < 0 || ty < 0 || tx >= cell[0] || ty >= cell[1]) throw new Error('bingkai keluar sel');
                src.copy(px, (ty * cell[0] + tx) * 4, s, s + 3);
                px[(ty * cell[0] + tx) * 4 + 3] = 255;
            }
        }
        return px;
    });
}

/** Ukuran sel minimum agar semua bingkai muat dengan pusat massa di tengah. */
function cellFor(allFrames, pal) {
    let half = MIN_CELL[0] / 2;
    let hgt = MIN_CELL[1];
    for (const f of allFrames) {
        const a = anchor(f, frameRgba(f, pal));
        half = Math.max(half, Math.ceil(a.cx - a.left), Math.ceil(a.right + 1 - a.cx));
        hgt = Math.max(hgt, a.bottom - a.top + 1);
    }
    return [half * 2, hgt];
}

/** Skala nearest bilangan bulat di atas latar gelap, dengan garis dasar dan kisi. */
function sheet(cells, cell, scale, cols) {
    const pw = cell[0] * scale + 2;
    const ph = cell[1] * scale + 2;
    const rows = Math.ceil(cells.length / cols);
    const W = pw * cols;
    const H = ph * rows;
    const px = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) {
        px[i * 4] = BG[0];
        px[i * 4 + 1] = BG[1];
        px[i * 4 + 2] = BG[2];
        px[i * 4 + 3] = 255;
    }
    cells.forEach((c, n) => {
        const bx = (n % cols) * pw + 1;
        const by = Math.floor(n / cols) * ph + 1;
        for (let y = 0; y < cell[1] * scale; y++) {
            for (let x = 0; x < cell[0] * scale; x++) {
                const s = (Math.floor(y / scale) * cell[0] + Math.floor(x / scale)) * 4;
                const t = ((by + y) * W + bx + x) * 4;
                if (c && c[s + 3] >= 128) {
                    c.copy(px, t, s, s + 3);
                } else if (y === cell[1] * scale - 1 || x === 0 || y === 0) {
                    px[t] = 70;
                    px[t + 1] = 64;
                    px[t + 2] = 96;
                }
            }
        }
    });
    return { w: W, h: H, px };
}

// ---- Utama ---------------------------------------------------------------------------

function processSheet(file, motion, pal, outline) {
    const img = decode(file);
    const { segs, fallback } = findFrames(img, motion.frames);
    const boxes = segs.map((s) => bbox(img, s));
    const heights = boxes.map((b) => b.height).sort((a, b) => a - b);
    const refH = motion.ref === 'median' ? heights[heights.length >> 1] : boxes[motion.ref].height;
    const scale = TARGET_H / refH;
    const frames = boxes.map((b) => downscale(img, b, scale, pal, outline));
    return { frames, scale, fallback, sheet: `${img.w}x${img.h}` };
}

function main() {
    const args = process.argv.slice(2);
    const allVariants = args.includes('--varian');
    const pickArg = args[args.indexOf('--pilih') + 1] || '';
    const pick = Object.fromEntries(pickArg.split(',').filter(Boolean).map((p) => p.split('=')));
    const zoom = args.includes('--zoom') ? Number(args[args.indexOf('--zoom') + 1]) : 4;
    fs.mkdirSync(OUT_DIR, { recursive: true });

    const originalFile = fs.existsSync(path.join(CHAR, 'greepy.png')) ? path.join(CHAR, 'greepy.png') : path.join(CHAR, 'greepy-40.png');
    const pal = buildPalette(decode(originalFile), PALETTE_SIZE);
    const outline = 0; // palet diurutkan dari yang tergelap
    const ref40 = decode(path.join(CHAR, 'greepy-40.png'));
    const refFrame = rgbaFrame(ref40);
    const refClasses = classes(ref40.px, ref40.w, ref40.h);
    const refArea = anchor(refFrame, ref40.px).area;

    const jobs = [];
    for (const m of MOTIONS) {
        const variants = allVariants
            ? fs
                  .readdirSync(RAW)
                  .map((f) => f.match(new RegExp(`^${m.key}_([a-z])\\.png$`)))
                  .filter(Boolean)
                  .map((r) => r[1])
            : [pick[m.key] || 'a'];
        for (const v of variants) {
            const file = path.join(RAW, `${m.key}_${v}.png`);
            if (!fs.existsSync(file)) continue;
            jobs.push({ m, v, ...processSheet(file, m, pal, outline) });
        }
    }

    const cell = cellFor([refFrame, ...jobs.flatMap((j) => j.frames)], pal);
    const report = {
        palet: pal.map((c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')),
        sel: cell,
        acuan: { area: refArea, ...round(refClasses) },
        gerak: [],
    };
    const refCell = place([refFrame], pal, cell)[0];

    for (const j of jobs) {
        const cells = place(j.frames, pal, cell);
        const name = `${j.m.key}_${j.v}`;
        const qc = cells.map((px, i) => {
            const a = anchor({ w: cell[0], h: cell[1] }, px);
            const c = classes(px, cell[0], cell[1]);
            return {
                bingkai: i + 1,
                ukuran: `${a.right - a.left + 1}x${a.bottom - a.top + 1}`,
                luas: +(a.area / refArea).toFixed(2),
                ...round(c),
                galatPalet: +j.frames[i].err.toFixed(1),
                kemurnian: +j.frames[i].purity.toFixed(3),
            };
        });
        report.gerak.push({ gerak: name, lembar: j.sheet, skala: +j.scale.toFixed(4), kisiCadangan: j.fallback, bingkai: qc });
        const s = sheet([refCell, ...cells], cell, zoom, cells.length + 1);
        writePng(path.join(OUT_DIR, `kontak-${name}.png`), s.w, s.h, s.px);
        const order = j.m.order || cells.map((_, i) => i);
        const frames = order.map((i) => {
            const one = sheet([cells[i]], cell, 4, 1);
            return { px: one.px, delay: j.m.delay[i] ?? j.m.delay[0], w: one.w, h: one.h };
        });
        writeApng(path.join(OUT_DIR, `pratinjau-${name}.png`), frames[0].w, frames[0].h, frames);
        j.cells = cells;
    }

    if (!allVariants) {
        // Atlas: 5 baris gerak + 1 baris pose asli (gerak dikurangi), 8 kolom, celah 1 px.
        const cols = 8;
        const rows = MOTIONS.length + 1;
        const pw = cell[0] + GUTTER * 2;
        const ph = cell[1] + GUTTER * 2;
        const W = cols * pw;
        const H = rows * ph;
        const px = Buffer.alloc(W * H * 4);
        const put = (c, col, row) => {
            for (let y = 0; y < cell[1]; y++) {
                c.copy(px, ((row * ph + GUTTER + y) * W + col * pw + GUTTER) * 4, y * cell[0] * 4, (y + 1) * cell[0] * 4);
            }
        };
        jobs.forEach((j, row) => j.cells.forEach((c, col) => put(c, col, row)));
        put(refCell, 0, MOTIONS.length);
        writePng(ATLAS, W, H, px);
        const all = sheet([...jobs.flatMap((j) => [...j.cells, ...Array(cols - j.cells.length).fill(null)]), refCell], cell, 4, cols);
        writePng(path.join(OUT_DIR, 'kontak-atlas.png'), all.w, all.h, all.px);
        report.atlas = { berkas: path.relative(ROOT, ATLAS).replace(/\\/g, '/'), ukuran: `${W}x${H}`, byte: fs.statSync(ATLAS).size, pilihan: pick };
    }

    fs.writeFileSync(path.join(OUT_DIR, allVariants ? 'laporan-varian.json' : 'laporan.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`sel ${cell.join('x')}, palet ${pal.length} warna`);
    for (const g of report.gerak) {
        console.log(`${g.gerak.padEnd(12)} skala ${g.skala} ${g.kisiCadangan ? 'KISI CADANGAN' : ''}`);
        for (const b of g.bingkai) {
            console.log(`  ${b.bingkai} ${b.ukuran.padEnd(6)} luas ${b.luas} hijau ${b.hijau} putih ${b.putih} merah ${b.merah} gelap ${b.gelap} lain ${b.lain} galat ${b.galatPalet} murni ${b.kemurnian}`);
        }
    }
    if (report.atlas) console.log('atlas', report.atlas);
}

function round(c) {
    return { hijau: +c.hijau.toFixed(2), putih: +c.putih.toFixed(2), merah: +c.merah.toFixed(2), gelap: +c.gelap.toFixed(2), lain: +c.lain.toFixed(2) };
}

main();
