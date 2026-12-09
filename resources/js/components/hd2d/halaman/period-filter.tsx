import { router } from '@inertiajs/react';
import { useState } from 'react';
import HdButton from '@/components/hd2d/button';
import { HdSelect } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';

export type ReportFilters = {
    preset: string;
    from: string;
    to: string;
    kasir?: number | null;
};

const ERROR_ID = 'saring-periode-galat';

const PRESETS = [
    { value: 'hari-ini', label: 'Hari ini' },
    { value: '7-hari', label: '7 hari' },
    { value: 'bulan-ini', label: 'Bulan ini' },
    { value: 'rentang', label: 'Rentang' },
];

type Props = {
    /** Alamat halaman laporan (tanpa query). */
    url: string;
    /** Alamat ekspor CSV di REST API (tanpa query). */
    csvUrl: string;
    filters: ReportFilters;
    cashiers?: { id: number; name: string }[];
    errors?: Record<string, string | undefined>;
};

/** Query string filter laporan, sama untuk halaman dan CSV. */
export function filterQuery(f: {
    preset: string;
    from?: string;
    to?: string;
    kasir?: number | string | null;
}): Record<string, string> {
    const q: Record<string, string> = { periode: f.preset };

    if (f.preset === 'rentang') {
        q.dari = f.from ?? '';
        q.sampai = f.to ?? '';
    }

    if (f.kasir) {
        q.kasir = String(f.kasir);
    }

    return q;
}

/**
 * Filter dari query alamat halaman, dipakai selama data API belum ada
 * (mis. tautan langsung dengan rentang yang ditolak 422).
 */
export function filtersFromQuery(q: Record<string, string>): ReportFilters {
    return {
        preset: q.periode ?? 'hari-ini',
        from: q.dari ?? '',
        to: q.sampai ?? '',
        kasir: q.kasir ? Number(q.kasir) : null,
    };
}

/**
 * Filter periode laporan HD-2D (Tahap B6; perilaku sama dengan filter 6C yang
 * digantikannya): Hari ini, 7 hari, Bulan ini, atau rentang bebas; pilihan
 * kasir (opsional); dan Ekspor CSV dengan filter yang sama. Filter hanya
 * mengganti query alamat halaman; halaman lalu membaca ulang dari REST API.
 */
export default function HdPeriodFilter({
    url,
    csvUrl,
    filters,
    cashiers,
    errors = {},
}: Props) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);
    const [rangeOpen, setRangeOpen] = useState(filters.preset === 'rentang');
    const kasir = filters.kasir ? String(filters.kasir) : '';
    const message = errors.dari ?? errors.sampai ?? errors.periode;

    const go = (next: { preset: string; kasir?: string }) =>
        router.get(
            url,
            filterQuery({
                preset: next.preset,
                from,
                to,
                kasir: next.kasir ?? kasir,
            }),
            { preserveScroll: true, preserveState: true },
        );

    const csvHref = `${csvUrl}?${new URLSearchParams(filterQuery({ ...filters, kasir }))}`;

    return (
        <div className="hd-saring">
            <div className="hd-alat">
                <div className="hd-alat__kiri">
                    <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label="Periode"
                    >
                        {PRESETS.map((p) => {
                            const active =
                                p.value === 'rentang'
                                    ? rangeOpen
                                    : !rangeOpen && filters.preset === p.value;

                            return (
                                <HdButton
                                    key={p.value}
                                    variant={active ? 'primer' : 'sekunder'}
                                    size="kecil"
                                    aria-pressed={active}
                                    onClick={() => {
                                        if (p.value === 'rentang') {
                                            setRangeOpen(true);

                                            return;
                                        }

                                        setRangeOpen(false);
                                        go({ preset: p.value });
                                    }}
                                >
                                    {p.label}
                                </HdButton>
                            );
                        })}
                    </div>

                    {cashiers && (
                        <HdSelect
                            id="kasir"
                            label="Kasir"
                            className="w-48"
                            value={kasir}
                            onChange={(e) =>
                                go({
                                    preset: rangeOpen
                                        ? 'rentang'
                                        : filters.preset,
                                    kasir: e.target.value,
                                })
                            }
                        >
                            <option value="">Semua kasir</option>
                            {cashiers.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.name}
                                </option>
                            ))}
                        </HdSelect>
                    )}
                </div>

                <a
                    href={csvHref}
                    download
                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                >
                    Ekspor CSV
                </a>
            </div>

            {rangeOpen && (
                <div className="hd-alat__kiri">
                    <HdInput
                        id="dari"
                        label="Dari"
                        type="date"
                        className="w-44"
                        value={from}
                        aria-invalid={errors.dari ? true : undefined}
                        aria-describedby={errors.dari ? ERROR_ID : undefined}
                        onChange={(e) => setFrom(e.target.value)}
                    />
                    <HdInput
                        id="sampai"
                        label="Sampai"
                        type="date"
                        className="w-44"
                        value={to}
                        aria-invalid={errors.sampai ? true : undefined}
                        aria-describedby={errors.sampai ? ERROR_ID : undefined}
                        onChange={(e) => setTo(e.target.value)}
                    />
                    <HdButton onClick={() => go({ preset: 'rentang' })}>
                        Terapkan
                    </HdButton>
                </div>
            )}

            {/* Galat rentang (422) diumumkan dan dihubungkan ke isian yang salah. */}
            <p id={ERROR_ID} role="alert" className="hd-pesan hd-pesan--galat">
                {message}
            </p>
        </div>
    );
}
