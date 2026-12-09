import { describe, expect, it } from 'vite-plus/test';
import { RenderLoop, STILL_FRAMES } from './render-loop';

/**
 * Loop palsu: mencatat berapa kali dimulai dan dihentikan. `tick()` memanggil
 * langkah loop yang sedang berjalan, seperti satu requestAnimationFrame.
 */
function fakeLoop() {
    const log = { starts: 0, stops: 0, active: 0 };
    let current: ((dt: number) => void) | null = null;

    const start = (step: (dt: number) => void) => {
        log.starts++;
        log.active++;
        current = step;
        let stopped = false;

        return {
            stop() {
                if (stopped) {
                    return;
                }

                stopped = true;
                log.stops++;
                log.active--;
                current = null;
            },
        };
    };

    return {
        log,
        start,
        tick(dt = 1 / 30) {
            current?.(dt);
        },
    };
}

/** Adegan palsu: tiap bingkai "tergambar" dilaporkan ke pengendali loop. */
function setup(options: { reduced: boolean; visible?: () => boolean }) {
    const fake = fakeLoop();
    const frames: number[] = [];
    const loop: RenderLoop = new RenderLoop(fake.start, (dt) => {
        if (options.visible && !options.visible()) {
            return;
        }

        frames.push(dt);
        loop.rendered();
    });
    loop.setReducedMotion(options.reduced);
    loop.enable();

    return { fake, frames, loop };
}

describe('RenderLoop: gerak normal', () => {
    it('loop berjalan terus selama gerak tidak dikurangi', () => {
        const { fake, frames, loop } = setup({ reduced: false });

        for (let i = 0; i < 10; i++) {
            fake.tick();
        }

        expect(frames).toHaveLength(10);
        expect(loop.running).toBe(true);
        expect(fake.log.starts).toBe(1);
    });

    it('belum mulai sebelum adegan terpasang (enable)', () => {
        const fake = fakeLoop();
        const loop = new RenderLoop(fake.start, () => {});
        loop.setReducedMotion(false);
        loop.invalidate();

        expect(loop.running).toBe(false);
        expect(fake.log.starts).toBe(0);
    });

    it('ukuran berubah tidak memulai loop kedua', () => {
        const { fake, loop } = setup({ reduced: false });
        loop.invalidate();
        loop.invalidate();

        expect(fake.log.starts).toBe(1);
        expect(fake.log.active).toBe(1);
    });
});

describe('RenderLoop: gerak dikurangi', () => {
    it('berhenti setelah satu bingkai penuh', () => {
        const { fake, frames, loop } = setup({ reduced: true });
        expect(loop.running).toBe(true);

        for (let i = 0; i < 10; i++) {
            fake.tick();
        }

        expect(STILL_FRAMES).toBe(1);
        expect(frames).toHaveLength(STILL_FRAMES);
        expect(loop.running).toBe(false);
        expect(fake.log.active).toBe(0);
    });

    it('bingkai yang dilewati (adegan tidak terlihat) tidak dihitung', () => {
        let visible = false;
        const { fake, frames, loop } = setup({
            reduced: true,
            visible: () => visible,
        });

        fake.tick();
        fake.tick();
        expect(frames).toHaveLength(0);
        expect(loop.running).toBe(true);

        visible = true;
        fake.tick();
        fake.tick();
        expect(frames).toHaveLength(1);
        expect(loop.running).toBe(false);
    });

    it('ukuran berubah: tepat satu bingkai lagi, lalu diam', () => {
        const { fake, frames, loop } = setup({ reduced: true });
        fake.tick();
        expect(loop.running).toBe(false);

        loop.invalidate();
        expect(loop.running).toBe(true);
        fake.tick();
        fake.tick();
        fake.tick();

        expect(frames).toHaveLength(2);
        expect(loop.running).toBe(false);
        expect(fake.log.starts).toBe(2);
        expect(fake.log.active).toBe(0);
    });

    it('beberapa perubahan ukuran sebelum bingkai tergambar: tetap satu bingkai', () => {
        const { fake, frames, loop } = setup({ reduced: true });
        fake.tick();

        loop.invalidate();
        loop.invalidate();
        loop.invalidate();
        fake.tick();
        fake.tick();

        expect(frames).toHaveLength(2);
        expect(fake.log.active).toBe(0);
    });

    it('gerak dikurangi dimatikan: loop kembali berjalan terus', () => {
        const { fake, frames, loop } = setup({ reduced: true });
        fake.tick();
        expect(loop.running).toBe(false);

        loop.setReducedMotion(false);
        expect(loop.running).toBe(true);

        for (let i = 0; i < 5; i++) {
            fake.tick();
        }

        expect(frames).toHaveLength(6);
        expect(loop.running).toBe(true);
    });

    it('gerak dikurangi dinyalakan saat loop berjalan: satu bingkai lagi, lalu berhenti', () => {
        const { fake, frames, loop } = setup({ reduced: false });
        fake.tick();
        fake.tick();

        loop.setReducedMotion(true);
        expect(loop.running).toBe(true);
        fake.tick();
        fake.tick();

        expect(frames).toHaveLength(3);
        expect(loop.running).toBe(false);
        expect(fake.log.starts).toBe(1);
        expect(fake.log.stops).toBe(1);
    });
});

describe('RenderLoop: dispose', () => {
    it('menghentikan loop yang berjalan', () => {
        const { fake, loop } = setup({ reduced: false });
        loop.dispose();

        expect(loop.running).toBe(false);
        expect(fake.log.stops).toBe(1);
        expect(fake.log.active).toBe(0);
    });

    it('aman saat loop sudah berhenti (gerak dikurangi) dan saat dipanggil dua kali', () => {
        const { fake, loop } = setup({ reduced: true });
        fake.tick();
        expect(loop.running).toBe(false);

        loop.dispose();
        loop.dispose();

        expect(fake.log.starts).toBe(1);
        expect(fake.log.stops).toBe(1);
    });

    it('tidak mulai lagi setelah dispose: ukuran, gerak, dan enable diabaikan', () => {
        const { fake, frames, loop } = setup({ reduced: true });
        fake.tick();
        loop.dispose();

        loop.invalidate();
        loop.setReducedMotion(false);
        loop.setReducedMotion(true);
        loop.enable();
        fake.tick();

        expect(loop.running).toBe(false);
        expect(fake.log.starts).toBe(1);
        expect(frames).toHaveLength(1);
    });

    it('dispose dari dalam langkah loop (konteks hilang) juga berhenti', () => {
        const fake = fakeLoop();
        let calls = 0;
        const loop: RenderLoop = new RenderLoop(fake.start, () => {
            calls++;
            loop.dispose();
        });
        loop.setReducedMotion(false);
        loop.enable();
        fake.tick();
        fake.tick();

        expect(calls).toBe(1);
        expect(loop.running).toBe(false);
        expect(fake.log.active).toBe(0);
    });
});
