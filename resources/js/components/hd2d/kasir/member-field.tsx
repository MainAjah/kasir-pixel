import { useState } from 'react';
import { useMemberSearch } from '@/hooks/use-member-search';
import type { MemberHit } from '@/types';
import HdInput from '../input';

/**
 * Anggota opsional di keranjang kasir HD-2D (Tahap B4). Sama dengan pemilih
 * lama: hanya mencari (`GET /api/v1/kasir/anggota/cari`), memilih, dan
 * melepas. Server memutuskan apakah anggota sah saat bayar.
 */
export default function KasirMemberField({
    member,
    onChange,
}: {
    member: MemberHit | null;
    onChange: (member: MemberHit | null) => void;
}) {
    const [query, setQuery] = useState('');
    const results = useMemberSearch(query);

    if (member) {
        return (
            <div className="hd-kasir__anggota hd-kasir__anggota--terpilih">
                <span className="hd-kasir__label-kecil">Anggota</span>
                <span className="min-w-0 flex-1 truncate">
                    {member.name}{' '}
                    <span className="hd-kasir__redup">{member.number}</span>
                </span>
                <button
                    type="button"
                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                    aria-label={`Lepas anggota ${member.name}`}
                    onClick={() => onChange(null)}
                >
                    Lepas
                </button>
            </div>
        );
    }

    return (
        <div className="hd-kasir__anggota">
            <HdInput
                id="anggota"
                label="Anggota"
                hideLabel
                leading="Anggota"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && query !== '') {
                        e.preventDefault();
                        setQuery('');
                    }
                }}
                autoComplete="off"
                placeholder="Opsional: nomor/nama"
                className="flex-1"
            />
            {results.length > 0 && (
                <ul
                    className="hd-panel hd-panel--pekat hd-kasir__hasil"
                    aria-label="Hasil pencarian anggota"
                >
                    {results.map((m) => (
                        <li key={m.id}>
                            <button
                                type="button"
                                className="hd-kasir__hasil-pilih"
                                onClick={() => {
                                    onChange(m);
                                    setQuery('');
                                }}
                            >
                                {m.name}{' '}
                                <span className="hd-kasir__redup">
                                    {m.number}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
