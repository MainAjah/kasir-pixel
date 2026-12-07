import { Link } from '@inertiajs/react';
import type { Ref } from 'react';
import SaleController from '@/actions/App/Http/Controllers/Pos/SaleController';
import ShiftController from '@/actions/App/Http/Controllers/Pos/ShiftController';
import { formatNumber } from '@/lib/format';
import { formatShiftSejak, xpProgress } from '../kasir-logic';
import type { ShiftStatus } from '../kasir-logic';

type Props = {
    cashier: string | null;
    status: ShiftStatus;
    /** Kotak level dan XP: tujuan efek koin setelah bayar. */
    xpRef?: Ref<HTMLDivElement>;
};

/**
 * Bilah status di kepala kotak kasir (Tahap B4; sejak 7 Des 2026 di Beranda,
 * di dalam kotak kerja yang sama): status shift, nama kasir, dan level dan XP
 * (hiasan dari jumlah transaksi shift) yang dipisah garis tegak tipis, lalu
 * tautan Riwayat dan Tutup shift. Nama toko, tanggal, dan jam sudah ada di
 * menu samping dan kepala halaman. Elemen XP diberi ref supaya efek koin tahu
 * tujuannya.
 */
export default function KasirTopBar({ cashier, status, xpRef }: Props) {
    const sales = status.state === 'buka' ? status.sales : 0;
    const xp = xpProgress(sales);

    return (
        <header className="hd-kasir__bilah">
            <dl className="hd-kasir__statistik">
                <div className="hd-kasir__stat" data-shift={status.state}>
                    <dt>Shift</dt>
                    <dd>
                        <span className="hd-kasir__lampu" aria-hidden="true" />
                        {status.state === 'buka' && (
                            <>
                                Buka{' '}
                                <span className="hd-kasir__redup">
                                    sejak {formatShiftSejak(status.since)}
                                </span>
                            </>
                        )}
                        {status.state === 'tutup' && 'Tutup'}
                        {status.state === 'memuat' && 'Memuat…'}
                    </dd>
                </div>

                <div className="hd-kasir__stat hd-kasir__stat--kasir">
                    <dt>Kasir</dt>
                    <dd className="truncate">{cashier ?? '…'}</dd>
                </div>

                <div
                    className="hd-kasir__stat hd-kasir__stat--level"
                    ref={xpRef}
                >
                    <dt>
                        Level {xp.level} · {formatNumber(sales)} transaksi
                    </dt>
                    <dd>
                        <span
                            className="hd-kasir__xp"
                            role="meter"
                            aria-label={`XP level ${xp.level}`}
                            aria-valuemin={0}
                            aria-valuemax={xp.perLevel}
                            aria-valuenow={xp.inLevel}
                        >
                            <span
                                className="hd-kasir__xp-isi"
                                style={{ width: `${xp.fraction * 100}%` }}
                            />
                        </span>
                        <span className="hd-kasir__redup hd-angka">
                            {xp.inLevel}/{xp.perLevel} XP
                        </span>
                    </dd>
                </div>
            </dl>

            <nav aria-label="Menu kasir" className="hd-kasir__nav">
                <Link
                    href={SaleController.index()}
                    className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                >
                    Riwayat
                </Link>
                {status.state === 'buka' && (
                    <Link
                        href={ShiftController.closing()}
                        className="hd-tombol hd-tombol--sekunder hd-tombol--kecil"
                    >
                        Tutup shift
                    </Link>
                )}
            </nav>
        </header>
    );
}
