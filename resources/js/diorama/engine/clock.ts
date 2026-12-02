/**
 * Waktu diorama menurut jam toko (Tahap 5D-1; sejak Tahap Z dibaca dalam WITA
 * lewat lib/format, bukan zona komputer), memakai lapisan malam 5C.
 *
 * - siang: 06.00 sampai 16.59;
 * - senja: 17.00 sampai 18.59, juga fajar 05.00 sampai 05.59;
 * - malam: 19.00 sampai 04.59.
 */
import { storeHour } from '../../lib/format';
import type { TimeOfDay } from '../sprites/decor-sprite';

const TIMES: readonly TimeOfDay[] = ['siang', 'senja', 'malam'];

/** Waktu diorama untuk suatu saat, menurut jam toko (WITA). */
export function timeOfDayAt(date: Date): TimeOfDay {
    const hour = storeHour(date);

    if (hour >= 6 && hour < 17) {
        return 'siang';
    }

    if (hour === 5 || (hour >= 17 && hour < 19)) {
        return 'senja';
    }

    return 'malam';
}

/**
 * Pilihan waktu lewat alamat (`?waktu=malam`) untuk demo dan presentasi; null
 * bila tidak ada atau tidak dikenal, sehingga jam browser yang dipakai.
 */
export function timeOverride(search: string): TimeOfDay | null {
    const value = new URLSearchParams(search).get('waktu');

    return TIMES.find((t) => t === value) ?? null;
}
