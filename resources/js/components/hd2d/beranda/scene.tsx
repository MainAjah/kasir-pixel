import { useEffect, useState } from 'react';
import type { Ref, RefObject } from 'react';
import {
    KASIR_PANEL,
    kasirShiftFrame,
    kasirViewFrame,
} from '@/components/hd2d/kasir-logic';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import type { ScreenRect } from '@/hd2d/scene/critter';
import type { HD2DScene, ViewFrame } from '@/hd2d/scene/hd2d-scene';
import { berandaSceneShift } from './scene-logic';

/** Gambar senja yang sama dengan latar cadangan login. */
const LATAR_CADANGAN = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Bingkai adegan untuk kasir di Beranda. Kotak kerja di kanan (mulai 768 px):
 * adegan layar penuh, digeser ke kiri bila kotak menutupi lapak (null tanpa
 * geseran). Layar kecil: seluruh toko di pita atas dialog penjaga. Kotak
 * bertumpuk di layar lebar (isi halaman terlalu sempit, mis. menu samping
 * terbuka di 900 px) dan tanpa kotak kasir (bendahara): null, layar penuh.
 */
function measureFrame(): ViewFrame | null {
    const content = document.querySelector('.hd-halaman__konten');
    const panel = document.querySelector('.hd-kasir__panel');
    const guard = document.querySelector('.hd-kasir__penjaga');

    if (!content || !panel) {
        return null;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const left = content.getBoundingClientRect().left;

    if (width >= KASIR_PANEL.sideLayoutMin) {
        // Kotak di samping = diposisikan absolut (lihat @container kasir-isi).
        if (getComputedStyle(panel).position !== 'absolute') {
            return null;
        }

        return kasirShiftFrame(
            width,
            height,
            berandaSceneShift({
                width,
                height,
                left,
                right: panel.getBoundingClientRect().left,
            }),
        );
    }

    // Layar kecil: dialog penjaga bertumpuk di atas kotak, lapak di atasnya.
    const limit = Math.min(
        panel.getBoundingClientRect().top,
        guard?.getBoundingClientRect().top ?? Infinity,
    );

    return kasirViewFrame(width, limit);
}

/**
 * Area tempat greepy boleh terlihat (px kanvas adegan, Tahap G): di dalam isi
 * halaman (kanan menu samping, bawah kepala halaman). Kotak kasir di samping
 * (mulai 768 px): di kiri kotak dan di atas dialog penjaga. Kotak bertumpuk
 * (layar kecil, atau menu terbuka di layar sempit): di atas dialog dan kotak.
 * Greepy memakai potongan jalurnya yang utuh di dalam area (HD2DScene).
 */
function measureCritterArea(): ScreenRect | null {
    const host = document.querySelector('.hd-beranda__adegan');
    const content = document.querySelector('.hd-halaman__konten');

    if (!host || !content) {
        return null;
    }

    const origin = host.getBoundingClientRect();
    const box = content.getBoundingClientRect();
    const panel = document.querySelector('.hd-kasir__panel');
    const guard = document.querySelector('.hd-kasir__penjaga');
    let right = box.right;
    let bottom = box.bottom;

    if (panel) {
        const panelBox = panel.getBoundingClientRect();
        const guardTop = guard?.getBoundingClientRect().top ?? Infinity;

        if (getComputedStyle(panel).position === 'absolute') {
            right = Math.min(right, panelBox.left);
            bottom = Math.min(bottom, guardTop);
        } else {
            bottom = Math.min(bottom, panelBox.top, guardTop);
        }
    }

    return {
        left: box.left - origin.left,
        top: box.top - origin.top,
        right: right - origin.left,
        bottom: bottom - origin.top,
    };
}

type Props = {
    /** Adegan siap (atau null lagi saat dibuang). */
    onScene?: (scene: HD2DScene | null) => void;
    /** Kotak adegan di halaman (asal efek kasir di lapak). */
    stageRef?: Ref<HTMLDivElement>;
    /** Bingkai gambar saat ini, untuk efek kasir. */
    frameRef?: RefObject<ViewFrame | null>;
    /** Ada kotak kasir di depan adegan: lapak digeser keluar dari kotak. */
    kasir?: boolean;
};

/**
 * Latar adegan Beranda (Tahap B6): adegan HD-2D B2/B2b yang sama dengan
 * login, tetap di tempat memenuhi layar. three.js dimuat dengan import()
 * hanya bila WebGL2 ada; tingkat mutu 0–4 otomatis, berhenti merender saat
 * gerak dikurangi, dan `dispose()` saat halaman ditinggalkan (semuanya di
 * HdSceneBackdrop). Untuk kasir (7 Des 2026) zoom-nya sama dengan halaman
 * kasir lama: gambar digeser ke kiri bila kotak kerja di kanan menutupi
 * lapak; di layar kecil seluruh toko di pita atas dialog penjaga. Bila adegan
 * gagal, gambar senja tampil. Hanya hiasan.
 */
export default function BerandaScene({
    onScene,
    stageRef,
    frameRef,
    kasir = false,
}: Props) {
    const [status, setStatus] = useState<BackdropStatus>('memuat');
    const [scene, setScene] = useState<HD2DScene | null>(null);
    const failed = status !== 'memuat' && status !== 'siap';

    useEffect(() => {
        onScene?.(scene);
    }, [scene, onScene]);

    useEffect(() => {
        if (!scene) {
            return;
        }

        const apply = () => {
            const frame = kasir ? measureFrame() : null;

            if (frameRef) {
                frameRef.current = frame;
            }

            scene.setViewFrame(frame);
            scene.setCritterArea(measureCritterArea());
        };
        // Ukuran isi dan kotak berubah saat jendela berubah, saat menu
        // diciutkan, dan saat kotak kasir selesai dimuat.
        const observer = new ResizeObserver(apply);

        for (const selector of [
            '.hd-halaman__konten',
            '.hd-kasir__panel',
            '.hd-kasir__penjaga',
        ]) {
            const el = document.querySelector(selector);

            if (el) {
                observer.observe(el);
            }
        }

        window.addEventListener('resize', apply);
        apply();

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', apply);
        };
    }, [scene, kasir, frameRef]);

    return (
        <div
            className="hd-beranda__adegan"
            aria-hidden="true"
            data-status={status}
            ref={stageRef}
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
