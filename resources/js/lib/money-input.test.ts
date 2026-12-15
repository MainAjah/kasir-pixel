import { describe, expect, it } from 'vitest';
import {
    MONEY_MAX_DIGITS,
    caretAfterDigits,
    deleteAcrossSeparator,
    editMoneyInput,
    formatMoneyInput,
    moneyDigits,
} from './money-input';

describe('isian uang bertitik ribuan', () => {
    it('menampilkan titik tiap tiga digit', () => {
        expect(formatMoneyInput('')).toBe('');
        expect(formatMoneyInput('0')).toBe('0');
        expect(formatMoneyInput('500')).toBe('500');
        expect(formatMoneyInput('1000')).toBe('1.000');
        expect(formatMoneyInput('10000')).toBe('10.000');
        expect(formatMoneyInput('22000')).toBe('22.000');
        expect(formatMoneyInput('1000000')).toBe('1.000.000');
        expect(formatMoneyInput(150000)).toBe('150.000');
        expect(formatMoneyInput(null)).toBe('');
        expect(formatMoneyInput(undefined)).toBe('');
    });

    it('nilai formulir tetap angka polos tanpa titik dan tanpa nol di depan', () => {
        expect(moneyDigits('Rp 22.000')).toBe('22000');
        expect(moneyDigits('007')).toBe('7');
        expect(moneyDigits('000')).toBe('0');
        expect(moneyDigits(22000)).toBe('22000');
        expect(moneyDigits('')).toBe('');
    });

    it('mengetik di ujung menggeser titik dan kursor tetap di ujung', () => {
        const edit = editMoneyInput('1.0000', 6);
        expect(edit).toEqual({ digits: '10000', digitsBeforeCaret: 5 });
        const shown = formatMoneyInput(edit!.digits);
        expect(shown).toBe('10.000');
        expect(caretAfterDigits(shown, edit!.digitsBeforeCaret)).toBe(6);
    });

    it('mengetik di tengah menjaga kursor setelah digit yang sama', () => {
        // "1|.000", ketik 5 → "15|.000"
        const edit = editMoneyInput('15.000', 2);
        expect(edit).toEqual({ digits: '15000', digitsBeforeCaret: 2 });
        expect(caretAfterDigits('15.000', 2)).toBe(2);
    });

    it('teks tempelan dan huruf dibuang, nol di depan dihapus', () => {
        expect(editMoneyInput('Rp 50.000', 9)?.digits).toBe('50000');
        expect(editMoneyInput('12a', 3)).toEqual({
            digits: '12',
            digitsBeforeCaret: 2,
        });
        expect(editMoneyInput('05.000', 1)).toEqual({
            digits: '5000',
            digitsBeforeCaret: 0,
        });
        expect(editMoneyInput('', 0)).toEqual({
            digits: '',
            digitsBeforeCaret: 0,
        });
    });

    it('menolak ketikan yang melebihi batas digit', () => {
        const atLimit = '9'.repeat(MONEY_MAX_DIGITS);
        expect(editMoneyInput(atLimit, MONEY_MAX_DIGITS)?.digits).toBe(atLimit);
        expect(editMoneyInput(`${atLimit}9`, MONEY_MAX_DIGITS + 1)).toBeNull();
        expect(Number(atLimit)).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER);
    });

    it('Backspace tepat setelah titik menghapus digit sebelum titik', () => {
        // "12.|345" → "1|.345"
        const edit = deleteAcrossSeparator('12.345', 3, 'Backspace');
        expect(edit).toEqual({ digits: '1345', digitsBeforeCaret: 1 });
        expect(caretAfterDigits(formatMoneyInput('1345'), 1)).toBe(1);
    });

    it('Delete tepat sebelum titik menghapus digit setelah titik', () => {
        // "12|.345" → "12|.45" → "1.245", kursor setelah "12"
        const edit = deleteAcrossSeparator('12.345', 2, 'Delete');
        expect(edit).toEqual({ digits: '1245', digitsBeforeCaret: 2 });
        expect(caretAfterDigits('1.245', 2)).toBe(3);
    });

    it('tombol lain atau kursor jauh dari titik diserahkan ke peramban', () => {
        expect(deleteAcrossSeparator('12.345', 4, 'Backspace')).toBeNull();
        expect(deleteAcrossSeparator('12.345', 3, 'Delete')).toBeNull();
        expect(deleteAcrossSeparator('12.345', 3, 'a')).toBeNull();
        expect(deleteAcrossSeparator('.', 1, 'Backspace')).toBeNull();
    });

    it('posisi kursor setelah digit ke-n melompati titik', () => {
        expect(caretAfterDigits('1.000.000', 0)).toBe(0);
        expect(caretAfterDigits('1.000.000', 1)).toBe(1);
        expect(caretAfterDigits('1.000.000', 2)).toBe(3);
        expect(caretAfterDigits('1.000.000', 4)).toBe(5);
        expect(caretAfterDigits('1.000.000', 7)).toBe(9);
        expect(caretAfterDigits('1.000.000', 99)).toBe(9);
    });
});
