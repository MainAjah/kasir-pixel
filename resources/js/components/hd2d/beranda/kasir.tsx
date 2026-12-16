import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import PosController from '@/actions/App/Http/Controllers/Api/Pos/PosController';
import HdButton from '@/components/hd2d/button';
import {
    KASIR_LINES,
    hdIconKey,
    kasirAnnouncement,
    productIcon,
    shiftStatus,
} from '@/components/hd2d/kasir-logic';
import type { KasirLine } from '@/components/hd2d/kasir-logic';
import KasirEffects from '@/components/hd2d/kasir/effects';
import KasirOpenShift from '@/components/hd2d/kasir/open-shift';
import KasirRejection from '@/components/hd2d/kasir/rejection';
import KasirTopBar from '@/components/hd2d/kasir/top-bar';
import { HdCorners } from '@/components/hd2d/panel';
import HdShopkeeperDialog from '@/components/hd2d/shopkeeper-dialog';
import type { CatalogProduct, PosShift } from '@/components/pos/catalog';
import PosScreen from '@/components/pos/pos-screen';
import { decorEmptyIcons } from '@/hd2d/scene/decor-items';
import type { HD2DScene, ViewFrame } from '@/hd2d/scene/hd2d-scene';
import { useApi } from '@/hooks/use-api';
import '../../../../css/hd2d-kasir.css';

/** Peran yang melihat kotak kasir di Beranda (sama dengan penjaga API kasir). */
export const KASIR_ROLES = ['admin', 'kasir'] as const;

export function canUseKasir(roles: readonly string[]): boolean {
    return KASIR_ROLES.some((role) => roles.includes(role));
}

type PosData = {
    shift: PosShift | null;
    cashier: { id: number; name: string };
    catalog: CatalogProduct[];
};

type Props = {
    /** Adegan Beranda (null saat memuat atau di latar cadangan). */
    scene: HD2DScene | null;
    /** Kotak adegan Beranda: asal efek di lapak. */
    stageRef: RefObject<HTMLElement | null>;
    /** Bingkai gambar adegan saat ini (`setViewFrame`). */
    frameRef: RefObject<ViewFrame | null>;
};

/**
 * Kasir di Beranda (7 Des 2026; sebelumnya halaman /kasir sendiri, Tahap B4):
 * satu kotak kerja di kanan dan dialog penjaga toko di kiri bawah, di depan
 * adegan Beranda (letak dan zoom sama dengan halaman kasir lama). Data tetap
 * dari `GET /api/v1/kasir`, buka shift lewat `POST /api/v1/kasir/shift`, dan
 * bayar lewat `POST /api/v1/penjualan` (di PosScreen); server tetap menjaga
 * peran. Isi kotak satu kolom: bilah status, cari dan daftar barang, lalu
 * keranjang dan pembayaran (di layar kecil bilah keranjang yang membuka
 * lembar bawah).
 */
export default function BerandaKasir({ scene, stageRef, frameRef }: Props) {
    const { data, error, reload } = useApi<{ data: PosData }>(
        PosController.url(),
    );
    const pos = data?.data ?? null;
    const [line, setLine] = useState<KasirLine | null>(null);
    const xpRef = useRef<HTMLDivElement>(null);
    const status = shiftStatus(pos !== null, pos?.shift ?? null);
    const catalog = pos?.catalog;

    // Rak mengikuti stok (Tahap H): dekor barang yang semua barangnya habis di
    // katalog kasir dikosongkan. Tanpa katalog (belum dimuat), semua tampil.
    useEffect(() => {
        scene?.setDecorEmpty(
            catalog ? decorEmptyIcons(catalog, hdIconKey) : [],
        );
    }, [scene, catalog]);

    // Ikon yang terbang ke keranjang sama dengan ikon di daftar barang.
    const iconFor = (name: string) =>
        productIcon({
            name,
            image_url:
                pos?.catalog.find((p) => p.name === name)?.image_url ?? null,
        });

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
            <HdShopkeeperDialog
                className="hd-kasir__penjaga"
                message={shown.message}
                tone={shown.tone}
                announce={kasirAnnouncement(shown)}
            >
                {shown.rejection && <KasirRejection {...shown.rejection} />}
            </HdShopkeeperDialog>

            <section
                id="kasir"
                aria-label="Layar kasir"
                className="hd-panel hd-kasir__panel"
            >
                <HdCorners />
                <KasirTopBar
                    cashier={pos?.cashier.name ?? null}
                    status={status}
                    xpRef={xpRef}
                />
                {pos?.shift ? (
                    <PosScreen
                        cashier={pos.cashier}
                        catalog={pos.catalog}
                        say={setLine}
                        onSaleCompleted={reload}
                        onStockStale={reload}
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
                        <h2 className="hd-judul hd-panel__judul">
                            {error
                                ? 'Layar kasir gagal dimuat'
                                : 'Memuat layar kasir…'}
                        </h2>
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
            </section>

            <KasirEffects
                scene={scene}
                stageRef={stageRef}
                frameRef={frameRef}
                xpRef={xpRef}
                iconFor={iconFor}
            />
        </div>
    );
}
