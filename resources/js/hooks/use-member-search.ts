import { useEffect, useState } from 'react';
import LookupController from '@/actions/App/Http/Controllers/Api/Pos/LookupController';
import type { MemberHit } from '@/types';

/**
 * Pencarian anggota untuk layar kasir (nomor atau nama), dengan jeda singkat
 * agar server tidak ditembak tiap ketukan. Tanpa tampilan; hanya data.
 * Sejak Tahap 11C lewat `GET /api/v1/kasir/anggota/cari`.
 */
export function useMemberSearch(query: string, delayMs = 250): MemberHit[] {
    const [results, setResults] = useState<MemberHit[]>([]);

    useEffect(() => {
        const q = query.trim();

        if (q === '') {
            setResults([]);

            return;
        }

        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    LookupController.members.url({ query: { q } }),
                    {
                        headers: { Accept: 'application/json' },
                        credentials: 'same-origin',
                    },
                );
                setResults(
                    res.ok
                        ? ((await res.json()) as { data: MemberHit[] }).data
                        : [],
                );
            } catch {
                setResults([]);
            }
        }, delayMs);

        return () => clearTimeout(timer);
    }, [query, delayMs]);

    return results;
}
