import { Head, Link } from '@inertiajs/react';
import ApiShiftController from '@/actions/App/Http/Controllers/Api/Pos/ShiftController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { KASIR_HREF } from '@/lib/kasir-href';

type ShiftData = {
    id: number;
    cashier: string;
    opened_at: string;
    closed_at: string | null;
    opening_cash: number;
    expected_cash: number | null;
    counted_cash: number | null;
    difference: number | null;
    closing_note: string | null;
};

/**
 * Hasil shift (setelah ditutup, atau shift yang masih berjalan). Sejak Tahap 11C
 * halaman ini kerangka; datanya dari `GET /api/v1/kasir/shift/{id}`.
 * Tahap B6b: tampilan HD-2D; angka dan selisih tetap dari server.
 */
export default function ShiftHasil({ shiftId }: { shiftId: number }) {
    const { data, error, reload } = useApi<{ data: ShiftData }>(
        ApiShiftController.show.url(shiftId),
    );

    if (!data) {
        return (
            <>
                <Head title="Hasil shift" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat hasil shift" />
                )}
            </>
        );
    }

    return <ShiftHasilBody shift={data.data} />;
}

function ShiftHasilBody({ shift }: { shift: ShiftData }) {
    const closed = shift.closed_at !== null;
    const diff = shift.difference ?? 0;
    const rows: [string, string][] = [
        ['Dibuka', formatWaktu(shift.opened_at)],
        ['Ditutup', formatWaktu(shift.closed_at)],
        ['Kas awal', formatRupiah(shift.opening_cash)],
        ['Seharusnya ada', formatRupiah(shift.expected_cash)],
        ['Dihitung', formatRupiah(shift.counted_cash)],
    ];

    return (
        <>
            <Head title="Hasil shift" />

            <HdPanel
                className="max-w-xl"
                title={
                    <span className="flex flex-wrap items-center gap-3">
                        {closed ? 'Shift ditutup' : 'Shift berjalan'}
                        <HdBadge tone={closed ? 'redup' : 'hijau'}>
                            {closed ? 'Ditutup' : 'Buka'}
                        </HdBadge>
                    </span>
                }
                description={`Kasir ${shift.cashier}`}
            >
                <dl className="hd-rincian">
                    {rows.map(([label, value]) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd className="hd-angka">{value}</dd>
                        </div>
                    ))}
                    <div>
                        <dt>Selisih</dt>
                        <dd>
                            {closed ? (
                                <HdBadge tone={diff === 0 ? 'hijau' : 'merah'}>
                                    {/* Selisih = dihitung − seharusnya (CloseShift). */}
                                    {diff === 0
                                        ? 'Pas '
                                        : diff > 0
                                          ? 'Lebih '
                                          : 'Kurang '}
                                    {diff > 0 ? '+' : ''}
                                    {formatRupiah(diff)}
                                </HdBadge>
                            ) : (
                                '-'
                            )}
                        </dd>
                    </div>
                    <div>
                        <dt>Catatan</dt>
                        <dd>{shift.closing_note ?? '-'}</dd>
                    </div>
                </dl>

                <div className="hd-formulir__kaki mt-5">
                    <Link
                        href={KASIR_HREF}
                        className="hd-tombol hd-tombol--primer"
                    >
                        Kembali ke kasir
                    </Link>
                </div>
            </HdPanel>

            <div className="flex justify-end">
                <HdGuardCorner post="kasir" />
            </div>
        </>
    );
}

ShiftHasil.layout = hdPageLayout([
    { title: 'Kasir', href: KASIR_HREF },
    { title: 'Hasil shift', href: KASIR_HREF },
]);
