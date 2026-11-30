/**
 * Gambar piksel kecil untuk adegan HD-2D yang digambar dari kode (Tahap B2):
 * bulan sabit, isi etalase toko, dan siluet kota jauh. Murni (matriks piksel),
 * dites di Node, dilukis ke kanvas saat adegan dibuat.
 */
import { createMatrix, setPixel } from '@/diorama/sprites/pixels';
import type { PixelMatrix } from '@/diorama/sprites/pixels';
import { seededRandom } from './logic';

/** Bulan sabit 24×24: piringan dikurangi piringan bergeser. */
export function moonMatrix(): PixelMatrix {
    const size = 24;
    const m = createMatrix(size, size);
    const c = (size - 1) / 2;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const inDisk = (x - c) ** 2 + (y - c) ** 2 <= 10.5 ** 2;
            const inBite = (x - c - 5.5) ** 2 + (y - c + 3) ** 2 <= 9.5 ** 2;

            if (inDisk && !inBite) {
                const edge = (x - c - 5.5) ** 2 + (y - c + 3) ** 2 <= 11 ** 2;
                setPixel(m, x, y, edge ? '#e9cf94' : '#fff1c9');
            }
        }
    }

    return m;
}

/**
 * Isi etalase toko 46×26: cahaya hangat, tiga rak gelap, botol ramuan
 * berwarna di atas tiap rak (siluet sederhana, bukan salinan gambar lain).
 */
export function shopWindowMatrix(seed = 3): PixelMatrix {
    const w = 46;
    const h = 26;
    const m = createMatrix(w, h);
    const rand = seededRandom(seed);
    const bottles = ['#d9534f', '#5b7fd6', '#6fbf5a', '#a86fd6', '#e0a042'];

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            // Terang di tengah, sedikit lebih gelap di tepi bawah.
            setPixel(m, x, y, y > h - 4 ? '#e8a95a' : '#ffd58a');
        }
    }

    for (const shelfY of [8, 16, 24]) {
        for (let x = 0; x < w; x++) {
            setPixel(m, x, shelfY, '#6b3a1f');
            setPixel(m, x, shelfY + 1, '#4a2614');
        }

        let x = 1 + Math.floor(rand() * 3);

        while (x < w - 3) {
            const bw = 2 + Math.floor(rand() * 2);
            const bh = 3 + Math.floor(rand() * 3);
            const color = bottles[Math.floor(rand() * bottles.length)];

            for (let by = shelfY - bh; by < shelfY; by++) {
                for (let bx = x; bx < x + bw; bx++) {
                    setPixel(m, bx, by, color);
                }
            }

            // Leher botol.
            setPixel(m, x + Math.floor(bw / 2), shelfY - bh - 1, '#3a2a20');
            x += bw + 1 + Math.floor(rand() * 3);
        }
    }

    return m;
}

/**
 * Siluet kota dan bukit jauh 320×48 beserta lapisan jendela menyala terpisah
 * (agar hanya jendela yang ikut bloom).
 */
export function townMatrices(seed = 11): {
    silhouette: PixelMatrix;
    lights: PixelMatrix;
} {
    const w = 320;
    const h = 48;
    const rand = seededRandom(seed);
    const silhouette = createMatrix(w, h);
    const lights = createMatrix(w, h);
    const hill = '#2c2243';
    const town = '#211a36';

    // Bukit bergelombang di belakang.
    for (let x = 0; x < w; x++) {
        const top = Math.round(
            30 + Math.sin(x / 37) * 5 + Math.sin(x / 13 + 1) * 2,
        );

        for (let y = top; y < h; y++) {
            setPixel(silhouette, x, y, hill);
        }
    }

    // Deretan rumah beratap runcing.
    let x = 0;

    while (x < w) {
        const bw = 6 + Math.floor(rand() * 10);
        const bh = 6 + Math.floor(rand() * 10);
        const base = 40 + Math.floor(rand() * 4);
        const top = base - bh;

        for (let bx = x; bx < Math.min(w, x + bw); bx++) {
            const roof = Math.abs(bx - (x + bw / 2)) * 0.9;

            for (let y = Math.round(top - bw / 2 + roof); y < h; y++) {
                setPixel(silhouette, bx, y, town);
            }
        }

        for (let wy = top + 2; wy < base - 1; wy += 3) {
            for (let wx = x + 2; wx < x + bw - 2; wx += 3) {
                if (rand() < 0.28) {
                    setPixel(lights, wx, wy, '#ffd27a');
                }
            }
        }

        x += bw + Math.floor(rand() * 3);
    }

    // Menara kastel di bukit kanan.
    const cx = Math.round(w * 0.78);

    for (let y = 6; y < 34; y++) {
        for (let tx = cx - 3; tx <= cx + 3; tx++) {
            setPixel(silhouette, tx, y, town);
        }
    }

    for (let y = 0; y < 6; y++) {
        for (let tx = cx - (6 - y) / 2; tx <= cx + (6 - y) / 2; tx++) {
            setPixel(silhouette, Math.round(tx), y + 2, town);
        }
    }

    setPixel(lights, cx, 14, '#ffd27a');
    setPixel(lights, cx, 20, '#ffd27a');

    return { silhouette, lights };
}

/**
 * Strip awan piksel yang bisa diulang mendatar (Tahap B2b): badan ungu gelap,
 * tepi bawah terkena cahaya senja (oranye lalu merah muda), tepi atas lebih
 * gelap. Derau nilai berkala di sumbu x sehingga sambungannya mulus saat
 * teksturnya digeser.
 */
export function cloudStripMatrix(
    seed: number,
    width = 192,
    height = 40,
    coverage = 0.5,
    colors: { body: string; shade: string; rim: string; rimSoft: string } = {
        body: '#3b2d63',
        shade: '#2c2250',
        rim: '#f4a070',
        rimSoft: '#c4708a',
    },
): PixelMatrix {
    const rand = seededRandom(seed);
    const cell = 16;
    const gw = Math.max(1, Math.round(width / cell));
    const gh = Math.ceil(height / cell) + 2;
    const lattice = Array.from({ length: gw * gh }, () => rand());
    const at = (gx: number, gy: number) =>
        lattice[(((gy % gh) + gh) % gh) * gw + (((gx % gw) + gw) % gw)];
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const noise = (x: number, y: number) => {
        const gx = Math.floor(x);
        const gy = Math.floor(y);
        const fx = smooth(x - gx);
        const fy = smooth(y - gy);
        const top = at(gx, gy) * (1 - fx) + at(gx + 1, gy) * fx;
        const bottom = at(gx, gy + 1) * (1 - fx) + at(gx + 1, gy + 1) * fx;

        return top * (1 - fy) + bottom * fy;
    };
    const filled = (x: number, y: number) => {
        if (y < 0 || y >= height) {
            return false;
        }

        const xx = ((x % width) + width) % width;
        // Lebih tebal di tengah pita, tipis di atas dan bawah.
        const profile = Math.sin((Math.PI * (y + 0.5)) / height);
        const d =
            noise(xx / cell, y / cell) * 0.65 +
            noise((xx * 2) / cell, (y * 2) / cell + 7) * 0.35;

        return d * profile > 1 - coverage;
    };
    const m = createMatrix(width, height);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!filled(x, y)) {
                continue;
            }

            const color = !filled(x, y + 1)
                ? colors.rim
                : !filled(x, y + 2)
                  ? colors.rimSoft
                  : !filled(x, y - 1)
                    ? colors.shade
                    : colors.body;
            setPixel(m, x, y, color);
        }
    }

    return m;
}

/**
 * Garis kilau cahaya yang "tumpah" di jalan basah (Tahap B2b): paling terang
 * di dekat sumber (baris atas), memudar ke arah kamera dengan dither Bayer 4×4,
 * putus-putus mengikuti batu. Ukuran dalam texel dunia (32 per satuan) agar
 * pikselnya seragam dengan jalan.
 */
export function spillStreakMatrix(
    width = 22,
    length = 134,
    seed = 17,
): PixelMatrix {
    const m = createMatrix(width, length);
    const rand = seededRandom(seed);
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const gaps = Array.from({ length }, () => rand() < 0.12);

    for (let y = 0; y < length; y++) {
        const along = y / (length - 1);
        // Terang di dekat lampu, ekor panjang ke arah kamera.
        const fade = (1 - along) ** 1.6;

        for (let x = 0; x < width; x++) {
            const across = Math.abs((x + 0.5) / width - 0.5) * 2;
            const core = Math.max(0, 1 - across ** 1.5);
            const level = fade * core;
            const threshold = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

            if (level > threshold && !(gaps[y] && across > 0.3)) {
                setPixel(m, x, y, level > 0.55 ? '#ffffff' : '#c8c8c8');
            }
        }
    }

    return m;
}

/**
 * Peta kilau jalan basah (Tahap B2b) dari kecerahan tekstur batu: texel di
 * tepi batu (beda kecerahan tajam dengan tetangga) berkilau penuh, sisa batu
 * sedikit, celah gelap hampir tidak. Tetangga dibungkus agar tetap berulang.
 */
export function edgeMask(
    luminance: Float32Array,
    width: number,
    height: number,
    threshold = 0.09,
): Uint8Array {
    const out = new Uint8Array(width * height);
    const at = (x: number, y: number) =>
        luminance[((y + height) % height) * width + ((x + width) % width)];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const c = at(x, y);
            const edge =
                Math.max(
                    Math.abs(c - at(x + 1, y)),
                    Math.abs(c - at(x, y + 1)),
                    Math.abs(c - at(x - 1, y)),
                    Math.abs(c - at(x, y - 1)),
                ) > threshold;
            // Tepi batu yang terang (bukan celah gelap) memantulkan cahaya.
            out[y * width + x] = edge
                ? c > 0.3
                    ? 255
                    : 120
                : c > 0.42
                  ? 70
                  : 22;
        }
    }

    return out;
}

/** Titik bintang dalam NDC layar (berbenih) di pita langit atas. */
export function starPoints(
    count: number,
    seed = 5,
): { x: number; y: number; size: number; phase: number }[] {
    const rand = seededRandom(seed);

    return Array.from({ length: count }, () => ({
        x: rand() * 2.4 - 1.2,
        y: 0.35 + rand() * 0.75,
        size: rand() < 0.15 ? 2 : 1,
        phase: rand(),
    }));
}
