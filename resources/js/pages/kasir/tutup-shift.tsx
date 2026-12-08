import { Head, Link, router } from '@inertiajs/react';
import ApiShiftController from '@/actions/App/Http/Controllers/Api/Pos/ShiftController';
import ShiftController from '@/actions/App/Http/Controllers/Pos/ShiftController';
import HdButton from '@/components/hd2d/button';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdGuardCorner from '@/components/hd2d/halaman/guard-corner';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { formatNumber, formatRupiah, formatWaktu } from '@/lib/format';
import { KASIR_HREF } from '@/lib/kasir-href';

type Summary = {
    id: number;
    opened_at: string;
    opening_cash: number;
    sales_count: number;
    cash_sales: number;
    voided_count: number;
};

/**
 * Tutup shift. Sejak Tahap 11C halaman ini kerangka: ringkasan dari
 * `GET /api/v1/kasir/shift/tutup`, tutup lewat `POST /api/v1/kasir/shift/tutup`
 * (aturan tetap di CloseShift), lalu pindah ke halaman hasil shift.
 * Tahap B6b: tampilan HD-2D; selisih tetap dihitung server.
 */
export default function TutupShift() {
    const { data, error, reload } = useApi<{ data: Summary }>(
        ApiShiftController.closing.url(),
    );

    if (!data) {
        return (
            <>
                <Head title="Tutup shift" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat ringkasan shift" />
                )}
            </>
        );
    }

    return <TutupShiftForm shift={data.data} />;
}

function TutupShiftForm({ shift }: { shift: Summary }) {
    const form = useApiForm({ counted_cash: '', closing_note: '' });
    const rows: [string, string][] = [
        ['Dibuka', formatWaktu(shift.opened_at)],
        ['Kas awal', formatRupiah(shift.opening_cash)],
        ['Penjualan (tidak dibatalkan)', formatNumber(shift.sales_count)],
        ['Penjualan tunai', formatRupiah(shift.cash_sales)],
        ['Dibatalkan', formatNumber(shift.voided_count)],
    ];

    return (
        <>
            <Head title="Tutup shift" />

            <HdPanel
                className="max-w-xl"
                title="Tutup shift"
                description="Hitung uang di laci, isi jumlahnya, lalu sistem membandingkannya dengan yang seharusnya ada."
            >
                <dl className="hd-rincian">
                    {rows.map(([label, value]) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd className="hd-angka">{value}</dd>
                        </div>
                    ))}
                </dl>

                <form
                    className="hd-formulir mt-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.submit<{ data: { id: number } }>(
                            'POST',
                            ApiShiftController.close.url(),
                            {
                                onSuccess: (body) =>
                                    router.visit(
                                        ShiftController.show.url(body.data.id),
                                    ),
                            },
                        );
                    }}
                >
                    <HdInput
                        id="counted_cash"
                        type="number"
                        min={0}
                        autoFocus
                        label="Uang di laci setelah dihitung (Rp)"
                        leading="Rp"
                        numeric
                        value={form.data.counted_cash}
                        error={form.errors.counted_cash}
                        onChange={(e) =>
                            form.setData('counted_cash', e.target.value)
                        }
                    />

                    <HdInput
                        id="closing_note"
                        label="Catatan (wajib bila ada selisih)"
                        value={form.data.closing_note}
                        error={form.errors.closing_note}
                        onChange={(e) =>
                            form.setData('closing_note', e.target.value)
                        }
                    />

                    <HdFormErrors errors={form.errors} />

                    <div className="hd-formulir__kaki">
                        <HdButton
                            submit
                            disabled={
                                form.processing || form.data.counted_cash === ''
                            }
                        >
                            Tutup shift
                        </HdButton>
                        <Link
                            href={KASIR_HREF}
                            className="hd-tombol hd-tombol--sekunder"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </HdPanel>

            <div className="flex justify-end">
                <HdGuardCorner post="kasir" />
            </div>
        </>
    );
}

TutupShift.layout = hdPageLayout([
    { title: 'Kasir', href: KASIR_HREF },
    { title: 'Tutup shift', href: ShiftController.closing() },
]);
