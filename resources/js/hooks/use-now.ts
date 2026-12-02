import { useEffect, useState } from 'react';

/**
 * Saat ini menurut jam browser, diformat dalam zona toko (WITA) lewat
 * lib/format; dimulai setelah halaman aktif supaya sama dengan hasil render server.
 * Dipindah dari header aplikasi (Tahap B4) agar dipakai juga bilah atas kasir.
 */
export function useNow(intervalMs = 15_000): Date | null {
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), intervalMs);

        return () => window.clearInterval(timer);
    }, [intervalMs]);

    return now;
}
