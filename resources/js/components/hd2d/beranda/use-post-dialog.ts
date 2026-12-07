import { useCallback, useRef, useState } from 'react';
import DashboardController from '@/actions/App/Http/Controllers/Api/DashboardController';
import { MESSAGES, readPostAccess } from '@/lib/post-access';
import type { PostKey, PostOption } from '@/lib/post-access';
import { POSTS } from './posts';
import type { PostInfo } from './posts';

export type PostDialog = { post: PostInfo; options: PostOption[] };

/**
 * Membuka pos lewat server, sama dengan Beranda lama: dialog hanya dibuka bila
 * server mengizinkan (Gate `open-post`) dan pilihannya datang dari jawaban
 * server. Bila ditolak, pesannya tampil di kartu pos (wilayah `aria-live`)
 * sampai pos dibuka lagi; tidak hilang sendiri, jadi sempat dibaca.
 */
export function usePostDialog() {
    const [dialog, setDialog] = useState<PostDialog | null>(null);
    const [notice, setNotice] = useState<{
        key: PostKey;
        message: string;
    } | null>(null);
    const [busy, setBusy] = useState<PostKey | null>(null);
    const busyRef = useRef(false);

    const open = useCallback(async (key: PostKey) => {
        if (busyRef.current) {
            return;
        }

        busyRef.current = true;
        setBusy(key);
        setNotice(null);

        try {
            const response = await fetch(DashboardController.post.url(key), {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' },
            });
            const body: unknown = await response.json().catch(() => null);
            const access = readPostAccess(key, response.status, body);

            if (access.type === 'open') {
                setDialog({ post: POSTS[key], options: access.options });
            } else {
                setNotice({ key, message: access.message });
            }
        } catch {
            setNotice({ key, message: MESSAGES.failed });
        } finally {
            busyRef.current = false;
            setBusy(null);
        }
    }, []);

    const close = useCallback(() => setDialog(null), []);

    return { dialog, notice, busy, open, close };
}
