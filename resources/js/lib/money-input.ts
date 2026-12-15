/*
 * Isian uang bertitik ribuan (revisi akhir, 15 Des 2026): kolom uang
 * menampilkan "22.000" saat diketik, tetapi nilai yang disimpan formulir dan
 * dikirim ke server tetap angka polos tanpa titik ("22000"). Fungsi di sini
 * murni (tanpa DOM) agar bisa diuji Vitest; komponennya HdMoneyInput.
 */

/** Batas digit agar tetap di bawah Number.MAX_SAFE_INTEGER (16 digit). */
export const MONEY_MAX_DIGITS = 15;

/** Hasil satu suntingan: digit baru dan berapa digit di kiri kursor. */
export type MoneyEdit = {
    digits: string;
    digitsBeforeCaret: number;
};

function countDigits(text: string): number {
    return text.replace(/\D/g, '').length;
}

/** Angka polos dari nilai apa pun ("Rp 22.000", 22000, "") tanpa nol di depan. */
export function moneyDigits(value: string | number | null | undefined): string {
    return String(value ?? '')
        .replace(/\D/g, '')
        .replace(/^0+(?=\d)/, '');
}

/** Tampilan isian: titik tiap tiga digit, mis. "1000000" menjadi "1.000.000". */
export function formatMoneyInput(
    value: string | number | null | undefined,
): string {
    return moneyDigits(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Posisi kursor tepat setelah digit ke-n di teks bertitik. */
export function caretAfterDigits(formatted: string, count: number): number {
    if (count <= 0) {
        return 0;
    }

    let seen = 0;

    for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i]) && ++seen === count) {
            return i + 1;
        }
    }

    return formatted.length;
}

/**
 * Baca teks yang baru diketik atau ditempel (bisa berisi titik lama, huruf,
 * atau "Rp"), lalu kembalikan digitnya. Null bila melebihi batas digit, agar
 * ketikan itu ditolak.
 */
export function editMoneyInput(text: string, caret: number): MoneyEdit | null {
    const raw = text.replace(/\D/g, '');
    const digits = raw.replace(/^0+(?=\d)/, '');

    if (digits.length > MONEY_MAX_DIGITS) {
        return null;
    }

    const removed = raw.length - digits.length;

    return {
        digits,
        digitsBeforeCaret: Math.max(
            0,
            countDigits(text.slice(0, caret)) - removed,
        ),
    };
}

/**
 * Backspace tepat setelah titik, atau Delete tepat sebelum titik: hapus digit
 * di seberang titik itu (titiknya sendiri hanya tampilan). Null bila kursor
 * tidak di samping titik, agar peramban menangani tombolnya seperti biasa.
 */
export function deleteAcrossSeparator(
    text: string,
    caret: number,
    key: string,
): MoneyEdit | null {
    if (key === 'Backspace' && caret >= 2 && text[caret - 1] === '.') {
        return editMoneyInput(
            text.slice(0, caret - 2) + text.slice(caret - 1),
            caret - 2,
        );
    }

    if (key === 'Delete' && text[caret] === '.' && caret + 1 < text.length) {
        return editMoneyInput(
            text.slice(0, caret + 1) + text.slice(caret + 2),
            caret,
        );
    }

    return null;
}
