import { useEffect, useState } from 'react';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import type { HD2DScene } from '@/hd2d/scene/hd2d-scene';
import { berandaSceneShift } from './scene-logic';

/** Gambar senja yang sama dengan latar cadangan login dan kasir. */
const LATAR_CADANGAN = '/assets/hd2d/latar/konsep-senja.png';

/** Ruang terbuka di layar: kanan menu samping sampai panel pertama. */
function measureRoom() {
    const content = document.querySelector('.hd-halaman__konten');
    const panel = document.querySelector('.hd-beranda > .hd-hari-ini');

    if (!content || !panel) {
        return null;
    }

    return {
        width: window.innerWidth,
        height: window.innerHeight,
        left: content.getBoundingClientRect().left,
        right: panel.getBoundingClientRect().left,
    };
}

/**
 * Latar adegan Beranda (Tahap B6): adegan HD-2D B2/B2b yang sama dengan login
 * dan kasir, tetap di tempat di belakang panel. three.js dimuat dengan
 * import() hanya bila WebGL2 ada; tingkat mutu 0–4 otomatis, berhenti merender
 * saat gerak dikurangi, dan `dispose()` saat halaman ditinggalkan (semuanya di
 * HdSceneBackdrop). Lapak digeser ke ruang terbuka di kiri panel. Bila adegan
 * gagal, gambar senja tampil. Hanya hiasan.
 */
export default function BerandaScene() {
    const [status, setStatus] = useState<BackdropStatus>('memuat');
    const [scene, setScene] = useState<HD2DScene | null>(null);
    const failed = status !== 'memuat' && status !== 'siap';

    useEffect(() => {
        if (!scene) {
            return;
        }

        const apply = () => {
            const room = measureRoom();

            scene.setViewShift(room ? berandaSceneShift(room) : 0);
        };
        const content = document.querySelector('.hd-halaman__konten');
        const observer = new ResizeObserver(apply);

        // Ukuran isi berubah saat jendela berubah dan saat menu diciutkan.
        if (content) {
            observer.observe(content);
        }

        window.addEventListener('resize', apply);
        apply();

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', apply);
        };
    }, [scene]);

    return (
        <div
            className="hd-beranda__adegan"
            aria-hidden="true"
            data-status={status}
        >
            <HdSceneBackdrop onScene={setScene} onStatus={setStatus} />
            {failed && (
                <img
                    src={LATAR_CADANGAN}
                    alt=""
                    className="hd-beranda__cadangan"
                    decoding="async"
                />
            )}
            <div className="hd-beranda__tirai" />
        </div>
    );
}
