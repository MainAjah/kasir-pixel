import { Head, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import PosController from '@/actions/App/Http/Controllers/Api/Pos/PosController';
import HdButton from '@/components/hd2d/button';
import {
    KASIR_LINES,
    kasirSceneShift,
    shiftStatus,
} from '@/components/hd2d/kasir-logic';
import type { KasirLine } from '@/components/hd2d/kasir-logic';
import KasirEffects from '@/components/hd2d/kasir/effects';
import KasirOpenShift from '@/components/hd2d/kasir/open-shift';
import KasirTopBar from '@/components/hd2d/kasir/top-bar';
import { HdCorners } from '@/components/hd2d/panel';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import HdShopkeeperDialog from '@/components/hd2d/shopkeeper-dialog';
import type { CatalogProduct, PosShift } from '@/components/pos/catalog';
import PosScreen from '@/components/pos/pos-screen';
import type { HD2DScene } from '@/hd2d/scene/hd2d-scene';
import { useApi } from '@/hooks/use-api';
import '../../../css/hd2d-kasir.css';

type PosData = {
    shift: PosShift | null;
    cashier: { id: number; name: string };
    catalog: CatalogProduct[];
};

/** Concept art senja (Tahap A), latar statis bila adegan 3D tidak bisa jalan. */
const LATAR_CADANGAN = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Layar kasir HD-2D (Tahap B4). Data tetap dari `GET /api/v1/kasir`, buka
 * shift lewat `POST /api/v1/kasir/shift`, dan bayar lewat
 * `POST /api/v1/penjualan` (di PosScreen). Yang berubah hanya tampilan:
 * adegan toko senja sebagai latar penuh, bilah atas, panel kerja di kanan, dan
 * dialog penjaga toko di kiri bawah. three.js hanya dimuat lewat import().
 */
export default function KasirIndex() {
    const { name } = usePage().props;
    const { data, error, reload } = useApi<{ data: PosData }>(
        PosController.url(),
    );
    const pos = data?.data ?? null;
    const [sceneStatus, setSceneStatus] = useState<BackdropStatus>('memuat');
    const [line, setLine] = useState<KasirLine | null>(null);
    const [scene, setScene] = useState<HD2DScene | null>(null);
    const xpRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const sceneFailed = sceneStatus !== 'memuat' && sceneStatus !== 'siap';
    const status = shiftStatus(pos !== null, pos?.shift ?? null);

    // Tahap B5: adegan digeser ke kiri bila panel kerja menutupi lapak
    // (layar 768–1023 px). Geseran dihitung dari ukuran kotak adegan.
    useEffect(() => {
        const stage = stageRef.current;

        if (!scene || !stage) {
            return;
        }

        const apply = () =>
            scene.setViewShift(
                kasirSceneShift(stage.clientWidth, stage.clientHeight),
            );
        apply();
        const observer = new ResizeObserver(apply);
        observer.observe(stage);

        return () => observer.disconnect();
    }, [scene]);

    // Kalimat bawaan menurut keadaan; aksi kasir menggantinya.
    const shown: KasirLine =
        status.state === 'memuat'
            ? error
                ? KASIR_LINES.tidakDitemukan(error.message)
                : KASIR_LINES.memuat()
            : status.state === 'tutup'
              ? KASIR_LINES.shiftTutup()
              : (line ?? KASIR_LINES.sapaan(pos?.cashier.name ?? 'kasir'));

    return (
        <div className="hd-akar hd-kasir">
            <Head title="Kasir" />

            <div className="hd-kasir__adegan" aria-hidden="true" ref={stageRef}>
                <HdSceneBackdrop onScene={setScene} onStatus={setSceneStatus} />
                {sceneFailed && (
                    <img
                        src={LATAR_CADANGAN}
                        alt=""
                        className="hd-kasir__cadangan"
                        decoding="async"
                    />
                )}
            </div>

            <KasirTopBar
                storeName={name}
                cashier={pos?.cashier.name ?? null}
                status={status}
                xpRef={xpRef}
            />

            <HdShopkeeperDialog
                className="hd-kasir__penjaga"
                message={shown.message}
                tone={shown.tone}
            />

            <main className="hd-panel hd-kasir__panel">
                <HdCorners />
                {pos?.shift ? (
                    <PosScreen
                        cashier={pos.cashier}
                        catalog={pos.catalog}
                        say={setLine}
                        onSaleCompleted={reload}
                    />
                ) : pos ? (
                    <div className="hd-kasir__isi">
                        <KasirOpenShift onOpened={reload} />
                    </div>
                ) : (
                    <div
                        className="hd-kasir__isi hd-kasir__tunggu"
                        role={error ? 'alert' : 'status'}
                    >
                        <h1 className="hd-judul hd-panel__judul">
                            {error
                                ? 'Layar kasir gagal dimuat'
                                : 'Memuat layar kasir…'}
                        </h1>
                        {error && (
                            <>
                                <p className="hd-pesan hd-pesan--galat">
                                    {error.message}
                                </p>
                                {error.status !== 403 && (
                                    <div>
                                        <HdButton
                                            variant="sekunder"
                                            onClick={reload}
                                        >
                                            Coba lagi
                                        </HdButton>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </main>

            <KasirEffects scene={scene} stageRef={stageRef} xpRef={xpRef} />
        </div>
    );
}

// Layar penuh tanpa menu samping: adegan adalah latar halaman ini.
KasirIndex.layout = (page: ReactNode) => <>{page}</>;
