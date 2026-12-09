import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import {
    CRITTER_PATH,
    CRITTER_PX,
    CRITTER_SIT,
} from '../../hd2d/scene/critter';
import { TEXELS_PER_UNIT, ZOMBIE, projectNdc } from '../../hd2d/scene/layout';
import type { Vec3 } from '../../hd2d/scene/layout';
import { blend, contrastRatio } from './logic';
import {
    LOGIN_INTRO_MAX_MS,
    LOGIN_INTRO_STEPS,
    LOGIN_PANEL,
    LOGIN_TEXT,
    firstLoginError,
    introEndMs,
    loginDialogLine,
    loginPanelSpan,
} from './login-logic';
import { HD_COLORS, HD_PANEL_STOPS } from './tokens';

/*
 * Tahap B3: halaman login HD-2D. Hanya logika tampilan; alur login sendiri
 * dicek Pest (tests/Feature/Auth).
 */

const css = readFileSync(
    new URL('../../../css/hd2d-login.css', import.meta.url),
    'utf8',
);
const page = readFileSync(
    new URL('../../pages/auth/login.tsx', import.meta.url),
    'utf8',
);

describe('animasi masuk', () => {
    it('selesai paling lama 1,2 detik', () => {
        expect(introEndMs()).toBeLessThanOrEqual(LOGIN_INTRO_MAX_MS);
        expect(LOGIN_INTRO_MAX_MS).toBe(1200);

        for (const step of LOGIN_INTRO_STEPS) {
            expect(step.duration).toBeGreaterThan(0);
            expect(step.delay).toBeGreaterThanOrEqual(0);
        }
    });

    it('introEndMs memakai langkah terakhir yang selesai', () => {
        expect(
            introEndMs([
                { delay: 0, duration: 300 },
                { delay: 500, duration: 200 },
            ]),
        ).toBe(700);
        expect(introEndMs([])).toBe(0);
    });

    it('durasi dan jeda di CSS sama dengan login-logic.ts', () => {
        for (const { name, delay, duration } of LOGIN_INTRO_STEPS) {
            expect(css).toMatch(
                new RegExp(
                    `animation: hd-login-${name} ${duration}ms [^;]* ${delay}ms both;`,
                ),
            );
        }
    });

    it('hanya berjalan saat data-intro="main" dan mati saat gerak dikurangi', () => {
        const reduced = css.slice(
            css.indexOf('@media (prefers-reduced-motion: reduce)'),
        );

        for (const { name } of LOGIN_INTRO_STEPS) {
            expect(css).toContain(
                `.hd-login[data-intro='main'] .hd-login__${name} {`,
            );
            expect(reduced).toContain(`.hd-login .hd-login__${name}`);
        }

        expect(reduced).toContain('animation: none;');
    });
});

describe('kalimat dialog penjaga toko', () => {
    it('urutan: memuat, galat, status, lalu sapaan', () => {
        const errors = { email: 'Galat dari server.' };

        expect(
            loginDialogLine({ processing: true, errors, status: 'Status' }),
        ).toEqual({ message: LOGIN_TEXT.memeriksa, tone: 'normal' });
        expect(
            loginDialogLine({ processing: false, errors, status: 'Status' }),
        ).toEqual({ message: 'Galat dari server.', tone: 'galat' });
        expect(
            loginDialogLine({ processing: false, errors: {}, status: 'Oke.' }),
        ).toEqual({ message: 'Oke.', tone: 'sukses' });
        expect(loginDialogLine({ processing: false, errors: {} })).toEqual({
            message: LOGIN_TEXT.sapaan,
            tone: 'normal',
        });
    });

    it('halaman auth lain (B6b) memberi sapaan sendiri; galat dan status tetap didahulukan', () => {
        const sapaan = 'Sapaan halaman lain.';

        expect(
            loginDialogLine({ processing: false, errors: {}, sapaan }),
        ).toEqual({ message: sapaan, tone: 'normal' });
        expect(
            loginDialogLine({
                processing: false,
                errors: { code: 'Kode salah.' },
                sapaan,
            }),
        ).toEqual({ message: 'Kode salah.', tone: 'galat' });
        expect(
            loginDialogLine({
                processing: false,
                errors: {},
                status: 'Tautan terkirim.',
                sapaan,
            }),
        ).toEqual({ message: 'Tautan terkirim.', tone: 'sukses' });
    });

    it('pesan galat server ditampilkan apa adanya: email dulu, lalu kata sandi, lalu sisanya', () => {
        expect(
            firstLoginError({ password: 'sandi', email: 'email', lain: 'x' }),
        ).toBe('email');
        expect(firstLoginError({ lain: 'x', password: 'sandi' })).toBe('sandi');
        expect(firstLoginError({ lain: 'x' })).toBe('x');
        expect(firstLoginError({ email: '' })).toBeUndefined();
        expect(firstLoginError({})).toBeUndefined();
    });
});

describe('tata letak panel', () => {
    it('ukuran di CSS sama dengan LOGIN_PANEL', () => {
        expect(css).toContain(`width: min(${LOGIN_PANEL.width}px, 100%);`);
        expect(css).toContain(
            `@media (min-width: ${LOGIN_PANEL.sideLayoutMin}px)`,
        );
        expect(css).toContain(
            `clamp(${LOGIN_PANEL.offsetMin}px, ${LOGIN_PANEL.offsetVw}vw, ${LOGIN_PANEL.offsetMax}px)`,
        );
    });

    it('panel di kanan mulai 1024 px, di bawah adegan pada layar sempit', () => {
        expect(loginPanelSpan(390)).toBeNull();
        expect(loginPanelSpan(1023)).toBeNull();
        expect(loginPanelSpan(1366)).toEqual({
            left: 1366 - 81.96 - 420,
            right: 1366 - 81.96,
        });
        expect(loginPanelSpan(1024)?.right).toBeCloseTo(1024 - 61.44);
        expect(loginPanelSpan(2560)?.right).toBe(2560 - 112);
    });

    /** Kotak layar (px) hewan pada titik jalan (x, z), selebar sprite. */
    function critterBox(x: number, z: number, w: number, h: number) {
        const [sw, sh] = [
            CRITTER_PX[0] / TEXELS_PER_UNIT,
            CRITTER_PX[1] / TEXELS_PER_UNIT,
        ];
        const corners: Vec3[] = [
            [x - sw / 2, 0, z],
            [x + sw / 2, 0, z],
            [x - sw / 2, sh * 1.4, z],
            [x + sw / 2, sh * 1.4, z],
        ];
        const xs = corners.map((p) => ((projectNdc(p, w / h)[0] + 1) / 2) * w);

        return { left: Math.min(...xs), right: Math.max(...xs) };
    }

    it.each([
        [1920, 1080],
        [1366, 768],
        [1440, 900],
        [1280, 800],
        [1024, 768],
        [2560, 1440],
    ])('Greepy berlari di latar tanpa tertutup panel (%i×%i)', (w, h) => {
        const panel = loginPanelSpan(w);
        expect(panel).not.toBeNull();

        // Jarak aman 24 px untuk parallax kamera dan pantulan langkah.
        for (const [x, z] of [...CRITTER_PATH, CRITTER_SIT]) {
            expect(critterBox(x, z, w, h).right).toBeLessThan(panel!.left - 24);
        }

        // Zombie di lapak juga tetap terlihat.
        const zombieX =
            ((projectNdc([ZOMBIE.x, 2, ZOMBIE.z], w / h)[0] + 1) / 2) * w;
        expect(zombieX).toBeLessThan(panel!.left);
    });
});

describe('kontras warna khusus login (kasus terburuk: latar putih)', () => {
    const panels = HD_PANEL_STOPS.map((stop) =>
        blend(stop.hex, stop.alpha, '#ffffff'),
    );

    it('tautan, label, keterangan, dan teks centang ≥ 4,5:1 di semua titik gradasi panel', () => {
        for (const panel of panels) {
            for (const color of [
                HD_COLORS.emas,
                HD_COLORS.kremRedup,
                HD_COLORS.krem,
                '#f3dca6', // tautan saat hover
            ]) {
                expect(contrastRatio(color, panel)).toBeGreaterThanOrEqual(4.5);
            }
        }
    });

    it('teks tombol saat memuat tetap ≥ 4,5:1 di semua titik gradasinya', () => {
        for (const stop of ['#e9cf94', '#cfae6a', '#a88645']) {
            expect(contrastRatio(HD_COLORS.tinta, stop)).toBeGreaterThanOrEqual(
                4.5,
            );
            expect(css).toContain(stop);
        }
    });
});

describe('halaman login hanya mengganti tampilan', () => {
    it('form, nama isian, dan penanda tes tetap', () => {
        for (const kept of [
            '{...store.form()}',
            "resetOnSuccess={['password']}",
            'name="email"',
            'name="password"',
            'name="remember"',
            'id="email"',
            'id="password"',
            'id="remember"',
            'autoComplete="current-password"',
            'data-test="login-button"',
            'disabled={processing}',
            '<PasskeyVerify',
            'href={request()}',
        ]) {
            expect(page).toContain(kept);
        }
    });

    it('three.js tidak diimpor langsung (hanya lewat import() di latar adegan)', () => {
        expect(page).not.toMatch(/from 'three'/);
        expect(page).not.toContain('@/hd2d/scene/hd2d-scene');
    });
});
