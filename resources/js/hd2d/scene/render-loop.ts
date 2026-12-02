/**
 * Pengendali loop render adegan HD-2D (Tahap B3b).
 *
 * - Gerak normal: loop berjalan terus (startLoop, 30 FPS).
 * - Gerak dikurangi (prefers-reduced-motion): loop berjalan sampai satu
 *   bingkai penuh benar-benar tergambar (bayangan, pantulan genangan, dan
 *   post-processing ikut tergambar di bingkai itu), lalu berhenti. Adegan
 *   diam: tanpa partikel dan tanpa kamera bergerak.
 * - Bingkai diam digambar ulang saat ukuran berubah (setSize mengosongkan
 *   kanvas), atau saat pengaturan mutu diganti dari lab.
 * - Gerak dikurangi dimatikan: loop kembali berjalan terus.
 * - Setelah dispose(), loop berhenti dan tidak pernah mulai lagi.
 *
 * Tanpa three.js dan tanpa DOM: fungsi yang memulai loop disuntikkan agar
 * logika ini dites Vitest.
 */
import type { LoopHandle } from '@/diorama/engine/loop';

/** Bingkai penuh yang digambar sebelum loop berhenti saat gerak dikurangi. */
export const STILL_FRAMES = 1;

export type StartLoop = (step: (dt: number) => void) => LoopHandle;

export class RenderLoop {
    private handle: LoopHandle | null = null;
    private enabled = false;
    private still = false;
    private remaining = 0;
    private disposed = false;

    constructor(
        private readonly start: StartLoop,
        private readonly step: (dt: number) => void,
    ) {}

    /** Loop sedang berjalan (requestAnimationFrame aktif). */
    get running(): boolean {
        return this.handle !== null;
    }

    /** Adegan sudah terpasang di halaman: loop boleh mulai. */
    enable(): void {
        this.enabled = true;
        this.sync();
    }

    /** prefers-reduced-motion berubah (juga dipanggil sekali saat pasang). */
    setReducedMotion(reduced: boolean): void {
        this.still = reduced;
        this.remaining = reduced ? STILL_FRAMES : 0;
        this.sync();
    }

    /** Gambar ulang satu bingkai penuh (ukuran atau pengaturan berubah). */
    invalidate(): void {
        if (this.still) {
            this.remaining = STILL_FRAMES;
        }

        this.sync();
    }

    /**
     * Dipanggil adegan setelah satu bingkai benar-benar tergambar (bukan saat
     * bingkai dilewati karena tidak terlihat).
     */
    rendered(): void {
        if (!this.still) {
            return;
        }

        this.remaining = Math.max(0, this.remaining - 1);
        this.sync();
    }

    /** Adegan dibuang atau konteks WebGL hilang: berhenti untuk selamanya. */
    dispose(): void {
        this.disposed = true;
        this.sync();
    }

    private sync(): void {
        const wanted =
            this.enabled &&
            !this.disposed &&
            (!this.still || this.remaining > 0);

        if (wanted && this.handle === null) {
            this.handle = this.start(this.step);
        } else if (!wanted && this.handle !== null) {
            this.handle.stop();
            this.handle = null;
        }
    }
}
