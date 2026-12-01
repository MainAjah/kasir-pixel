import { Head } from '@inertiajs/react';
import PosController from '@/actions/App/Http/Controllers/Api/Pos/PosController';
import ShiftController from '@/actions/App/Http/Controllers/Api/Pos/ShiftController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import InputError from '@/components/input-error';
import type { CatalogProduct, PosShift } from '@/components/pos/catalog';
import PosScreen from '@/components/pos/pos-screen';
import { Input } from '@/components/ui/input';
import { useApi } from '@/hooks/use-api';
import { useApiForm } from '@/hooks/use-api-form';
import { formatWaktu } from '@/lib/format';

type PosData = {
    shift: PosShift | null;
    cashier: { id: number; name: string };
    catalog: CatalogProduct[];
};

/**
 * Layar kasir. Sejak Tahap 11C halaman ini kerangka: shift aktif, kasir, dan
 * katalog dari `GET /api/v1/kasir`; buka shift lewat `POST /api/v1/kasir/shift`.
 * Tampilan layar kasir (PosScreen) tidak berubah.
 */
export default function KasirIndex() {
    const { data, error, reload } = useApi<{ data: PosData }>(
        PosController.url(),
    );
    const pos = data?.data ?? null;

    return (
        <>
            <Head title="Kasir" />
            {!pos && (
                <div className="p-4">
                    {error ? (
                        <ApiErrorPanel error={error} onRetry={reload} />
                    ) : (
                        <ApiLoading label="Memuat layar kasir" />
                    )}
                </div>
            )}
            {pos &&
                (pos.shift ? (
                    <PosScreen
                        shift={{
                            ...pos.shift,
                            opened_at: formatWaktu(pos.shift.opened_at),
                        }}
                        cashier={pos.cashier}
                        catalog={pos.catalog}
                    />
                ) : (
                    <OpenShiftForm onOpened={reload} />
                ))}
        </>
    );
}

function OpenShiftForm({ onOpened }: { onOpened: () => void }) {
    const form = useApiForm({ opening_cash: '' });

    return (
        <div className="p-4">
            <form
                className="max-w-md space-y-5 bg-px-sorotan p-6 pixel-frame"
                onSubmit={(e) => {
                    e.preventDefault();
                    void form.submit('POST', ShiftController.store.url(), {
                        onSuccess: onOpened,
                    });
                }}
            >
                <div className="space-y-1">
                    <h2 className="font-pixel text-2xl text-px-tinta">
                        Buka shift
                    </h2>
                    <p className="text-sm text-px-bayangan">
                        Hitung uang di laci, lalu isi kas awal sebelum mulai
                        menjual.
                    </p>
                </div>
                <div className="grid gap-2">
                    <label
                        htmlFor="opening_cash"
                        className="text-sm font-semibold text-px-tinta"
                    >
                        Kas awal (Rp)
                    </label>
                    <Input
                        id="opening_cash"
                        type="number"
                        min={0}
                        autoFocus
                        value={form.data.opening_cash}
                        onChange={(e) =>
                            form.setData('opening_cash', e.target.value)
                        }
                        className="h-11 border-2 border-px-tinta bg-px-sorotan font-pixel text-lg"
                    />
                    <InputError message={form.errors.opening_cash} />
                </div>
                <button
                    disabled={form.processing || form.data.opening_cash === ''}
                    className="h-12 w-full bg-px-kunyit font-pixel text-lg text-px-tinta pixel-frame hover:bg-px-kunyit-tua focus-visible:ring-2 focus-visible:ring-px-biru-tua focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-px-dinding disabled:text-px-bayangan disabled:shadow-none"
                >
                    Buka shift
                </button>
            </form>
        </div>
    );
}

KasirIndex.layout = {
    breadcrumbs: [{ title: 'Kasir', href: '/kasir' }],
};
