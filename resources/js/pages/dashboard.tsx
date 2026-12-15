import { Head, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import BerandaKasir, { canUseKasir } from '@/components/hd2d/beranda/kasir';
import BerandaScene from '@/components/hd2d/beranda/scene';
import type { HD2DScene, ViewFrame } from '@/hd2d/scene/hd2d-scene';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { dashboard } from '@/routes';
import '../../css/hd2d-beranda.css';

/**
 * Beranda (Tahap B6, diubah 7 Des 2026): adegan HD-2D memenuhi layar di
 * belakang kepala halaman. Atas permintaan pemilik halaman kasir dihapus dan
 * layar jual pindah ke sini: kasir dan admin melihat satu kotak kerja di
 * kanan setinggi layar dan dialog penjaga toko di kiri bawah, dengan zoom
 * adegan sama dengan halaman kasir lama. Pengguna tanpa peran kasir atau admin
 * hanya melihat adegan layar penuh (dulu bendahara, dihapus 15 Des 2026). Data
 * kasir dari REST API yang dijaga peran di server.
 */
export default function Dashboard() {
    const kasir = canUseKasir(usePage().props.auth.roles);
    const [scene, setScene] = useState<HD2DScene | null>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<ViewFrame | null>(null);

    return (
        <>
            <Head title="Beranda" />
            <BerandaScene
                onScene={setScene}
                stageRef={stageRef}
                frameRef={frameRef}
                kasir={kasir}
            />
            {kasir && (
                <BerandaKasir
                    scene={scene}
                    stageRef={stageRef}
                    frameRef={frameRef}
                />
            )}
        </>
    );
}

Dashboard.layout = hdPageLayout(
    [{ title: 'Beranda', href: dashboard() }],
    'adegan',
);
