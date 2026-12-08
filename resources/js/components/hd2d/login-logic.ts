/**
 * Logika murni halaman login HD-2D (Tahap B3), dites Vitest.
 *
 * Halaman login hanya mengganti tampilan: form, validasi, batas percobaan, dan
 * pesan galat tetap dari server. Berkas ini menyimpan urutan animasi masuk,
 * kalimat penjaga toko, dan ukuran panel (dipakai tes agar panel tidak
 * menutupi hewan yang berlari di adegan).
 */
import type { HdTone } from './shopkeeper-dialog';

/**
 * Animasi masuk: tirai gelap memudar, panel bergeser masuk, judul berpendar,
 * lalu dialog penjaga toko. Nilainya sama dengan hd2d-login.css (dicek tes).
 */
export const LOGIN_INTRO_STEPS = [
    { name: 'tirai', delay: 0, duration: 900 },
    { name: 'panel', delay: 120, duration: 520 },
    { name: 'judul', delay: 300, duration: 700 },
    { name: 'dialog', delay: 560, duration: 520 },
] as const;

/** Batas dari pemilik: animasi masuk paling lama 1,2 detik. */
export const LOGIN_INTRO_MAX_MS = 1200;

/** Saat semua langkah animasi masuk selesai. */
export function introEndMs(
    steps: readonly { delay: number; duration: number }[] = LOGIN_INTRO_STEPS,
): number {
    return Math.max(0, ...steps.map((s) => s.delay + s.duration));
}

export type IntroState = 'main' | 'selesai';

/** Teks tetap halaman login (bahasa Indonesia). */
export const LOGIN_TEXT = {
    judulHalaman: 'Masuk',
    keterangan: 'Masuk dengan akun petugas untuk membuka toko.',
    sapaan: 'Selamat datang. Silakan masuk dulu, tokonya sudah kubuka.',
    memeriksa: 'Sebentar, kuperiksa dulu…',
    tombol: 'Masuk',
    tombolMemuat: 'Memeriksa…',
} as const;

/** Urutan isian: galat email dulu, lalu kata sandi, lalu sisanya. */
const FIELD_ORDER = ['email', 'password'];

export function firstLoginError(
    errors: Partial<Record<string, string>>,
): string | undefined {
    const keys = [
        ...FIELD_ORDER,
        ...Object.keys(errors).filter((key) => !FIELD_ORDER.includes(key)),
    ];

    return keys.map((key) => errors[key]).find((message) => !!message);
}

/**
 * Kalimat dialog penjaga toko. Pesan galat dan status ditampilkan apa adanya
 * dari server (tidak diubah); hanya sapaan dan teks memuat yang milik halaman.
 * Halaman auth lain (Tahap B6b) memberi sapaan sendiri lewat `sapaan`.
 */
export function loginDialogLine(input: {
    processing: boolean;
    errors: Partial<Record<string, string>>;
    status?: string | null;
    sapaan?: string;
}): { message: string; tone: HdTone } {
    if (input.processing) {
        return { message: LOGIN_TEXT.memeriksa, tone: 'normal' };
    }

    const error = firstLoginError(input.errors);

    if (error) {
        return { message: error, tone: 'galat' };
    }

    if (input.status) {
        return { message: input.status, tone: 'sukses' };
    }

    return { message: input.sapaan ?? LOGIN_TEXT.sapaan, tone: 'normal' };
}

/**
 * Tata letak: mulai lebar 1024 px panel di kanan (lebar 420 px, jarak kanan
 * clamp(24px, 6vw, 112px)); di bawahnya adegan di atas dan panel di bawah.
 * Nilainya sama dengan hd2d-login.css (dicek tes).
 */
export const LOGIN_PANEL = {
    width: 420,
    sideLayoutMin: 1024,
    offsetMin: 24,
    offsetVw: 6,
    offsetMax: 112,
} as const;

/** Sisi kiri dan kanan panel (px layar), atau null bila panel di bawah adegan. */
export function loginPanelSpan(
    viewportWidth: number,
): { left: number; right: number } | null {
    if (viewportWidth < LOGIN_PANEL.sideLayoutMin) {
        return null;
    }

    const offset = Math.min(
        LOGIN_PANEL.offsetMax,
        Math.max(
            LOGIN_PANEL.offsetMin,
            (viewportWidth * LOGIN_PANEL.offsetVw) / 100,
        ),
    );
    const right = viewportWidth - offset;

    return { left: right - LOGIN_PANEL.width, right };
}
