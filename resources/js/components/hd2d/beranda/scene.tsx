import { useEffect, useState } from 'react';
import type { Ref, RefObject } from 'react';
import { KASIR_PANEL, kasirViewFrame } from '@/components/hd2d/kasir-logic';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import type { ScreenRect } from '@/hd2d/scene/critter';
import type { CritterSpace } from '@/hd2d/scene/critter-floor';
import type { HD2DScene, ViewFrame } from '@/hd2d/scene/hd2d-scene';
import { berandaFrames, critterRecalc } from './scene-logic';

/** Gambar senja yang sama dengan latar cadangan login. */
const LATAR_CADANGAN = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Calon bingkai adegan untuk kasir di Beranda, urut dari yang paling disukai
 * (adegan memilih yang memberi greepy lantai cukup, Tahap G2). Kotak kerja di
 * kanan (mulai 768 px): adegan layar penuh, digeser ke kiri bila kotak
 * menutupi lapak (null tanpa geseran), lalu calon geseran lain yang tetap
 * memperlihatkan lapak dan zombie (`berandaFrames`). Layar kecil: seluruh toko
 * di pita atas dialog penjaga. Kotak bertumpuk di layar lebar (isi halaman
 * terlalu sempit, mis. menu samping terbuka di 900 px) dan tanpa kotak kasir
 * (pengguna tanpa peran kasir atau admin): null, layar penuh.
 */
function measureFrames(): (ViewFrame | null)[] {
    const content = document.querySelector('.hd-halaman__konten');
    const panel = document.querySelector('.hd-kasir__panel');
    const guard = document.querySelector('.hd-kasir__penjaga');

    if (!content || !panel) {
        return [null];
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const box = content.getBoundingClientRect();

    if (width >= KASIR_PANEL.sideLayoutMin) {
        // Kotak di samping = diposisikan absolut (lihat @container kasir-isi).
        if (getComputedStyle(panel).position !== 'absolute') {
            return [null];
        }

        return berandaFrames({
            width,
            height,
            left: box.left,
            top: box.top,
            right: panel.getBoundingClientRect().left,
        });
    }

    // Layar kecil: dialog penjaga bertumpuk di atas kotak, lapak di atasnya.
    const limit = Math.min(
        panel.getBoundingClientRect().top,
        guard?.getBoundingClientRect().top ?? Infinity,
    );

    return [kasirViewFrame(width, limit)];
}

/**
 * Ruang terbuka untuk greepy (px kanvas adegan, Tahap G2): isi halaman (kanan
 * menu samping, bawah kepala halaman), dikurangi kotak kasir dan dialog
 * penjaga di mana pun letaknya (di samping mulai 768 px, bertumpuk di layar
 * kecil). Greepy berlari di lantai yang terlihat utuh di ruang ini (HD2DScene).
 */
function measureCritterSpace(): CritterSpace | null {
    const host = document.querySelector('.hd-beranda__adegan');
    const content = document.querySelector('.hd-halaman__konten');

    if (!host || !content) {
        return null;
    }

    const origin = host.getBoundingClientRect();
    const local = (el: Element): ScreenRect => {
        const r = el.getBoundingClientRect();

        return {
            left: r.left - origin.left,
            top: r.top - origin.top,
            right: r.right - origin.left,
            bottom: r.bottom - origin.top,
        };
    };

    return {
        bounds: local(content),
        blocked: ['.hd-kasir__panel', '.hd-kasir__penjaga'].flatMap((q) => {
            const el = document.querySelector(q);

            return el ? [local(el)] : [];
        }),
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
 * lapak; di layar kecil seluruh toko di pita atas dialog penjaga. Tahap G2:
 * bila greepy tidak punya lantai yang cukup, gambar sedikit digeser atau
 * dinaikkan (lapak dan zombie tetap terlihat). Tahap G3: saat jendela ditarik
 * atau menu beranimasi, greepy disembunyikan dan jalur serta bingkai dihitung
 * sekali setelah ukuran tenang (`critterRecalc`). Bila adegan gagal, gambar
 * senja tampil. Hanya hiasan.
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
            const frame = scene.setCritterSpace(
                measureCritterSpace(),
                kasir ? measureFrames() : [null],
            );

            if (frameRef) {
                frameRef.current = frame;
            }
        };
        // Tahap G3: hitung ulang (26–36 ms) tidak di tiap bingkai saat jendela
        // ditarik atau menu beranimasi; greepy disembunyikan sampai tenang.
        const recalc = critterRecalc(apply, () => scene.holdCritter(), [
            window.innerWidth,
            window.innerHeight,
        ]);
        const onChange = () =>
            recalc.change(window.innerWidth, window.innerHeight);
        // Ukuran isi dan kotak berubah saat jendela berubah, saat menu
        // diciutkan, dan saat kotak kasir selesai dimuat.
        const observer = new ResizeObserver(onChange);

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

        window.addEventListener('resize', onChange);
        apply();

        return () => {
            recalc.cancel();
            observer.disconnect();
            window.removeEventListener('resize', onChange);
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
