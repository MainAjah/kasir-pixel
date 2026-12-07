import { useEffect, useRef } from 'react';
import DashboardController from '@/actions/App/Http/Controllers/Api/DashboardController';
import { POLL_SECONDS, nextCursor } from './feed-logic';
import type { FeedCursor, FeedPayload } from './feed-logic';

/**
 * Polling Beranda tiap 5 detik (hanya membaca), sama dengan Beranda lama:
 * `GET /api/v1/beranda/peristiwa` dengan kursor penjualan dan pembatalan.
 * Berhenti saat tab tersembunyi dan langsung menyusul saat tab tampil lagi.
 * Kegagalan diabaikan; percobaan berikutnya 5 detik kemudian.
 */
export function useBerandaFeed(
    cursor: FeedCursor,
    onData: (payload: FeedPayload) => void,
) {
    const cursorRef = useRef(cursor);
    const onDataRef = useRef(onData);

    useEffect(() => {
        onDataRef.current = onData;
    }, [onData]);

    useEffect(() => {
        let busy = false;
        let stopped = false;

        const poll = async () => {
            if (busy || stopped || document.hidden) {
                return;
            }

            busy = true;

            try {
                const response = await fetch(
                    DashboardController.feed.url({
                        query: { ...cursorRef.current },
                    }),
                    {
                        credentials: 'same-origin',
                        headers: { Accept: 'application/json' },
                    },
                );

                if (!response.ok || stopped) {
                    return;
                }

                const payload = (await response.json()) as FeedPayload;

                cursorRef.current = nextCursor(
                    cursorRef.current,
                    payload.cursor,
                );
                onDataRef.current(payload);
            } catch {
                // Jaringan putus: diam saja, coba lagi nanti.
            } finally {
                busy = false;
            }
        };

        const timer = window.setInterval(
            () => void poll(),
            POLL_SECONDS * 1000,
        );
        const onVisible = () => {
            if (!document.hidden) {
                void poll();
            }
        };

        document.addEventListener('visibilitychange', onVisible);

        return () => {
            stopped = true;
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, []);
}
