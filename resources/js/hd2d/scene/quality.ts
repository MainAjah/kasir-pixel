/**
 * Penjaga mutu otomatis adegan HD-2D (Tahap B2b), murni dan dites.
 *
 * Memakai ukuran bingkai (FrameStats) dan ambang penjaga performa yang sudah
 * ada (GOVERNOR di diorama/three/perf.ts): turun bila p90 beban > 28 ms atau
 * bingkai terlewat > 25% selama 3 detik, paling cepat satu langkah per 5 detik.
 * Tanpa tombol dan tanpa pemberitahuan. Urutan turun (permintaan pemilik):
 *   1. riak dan percikan mati
 *   2. genangan tanpa pantulan (gelap berkilau statis)
 *   3. tetesan dikurangi separuh (revisi B2b: tidak ada hujan turun)
 *   4. post-processing berat dan bayangan mati
 *   lalu latar cadangan bila tingkat 4 masih berat 5 detik.
 *
 * Histeresis agar tidak naik-turun berulang: naik hanya setelah 30 detik
 * ringan (bukan 10 seperti a3), dan bila turun lagi dalam 60 detik sesudah
 * naik, mutu dikunci (tidak naik lagi selama adegan hidup).
 */
import { GOVERNOR } from '@/diorama/three/perf';
import type { FrameStats } from '@/diorama/three/perf';

export type QualityTier = 0 | 1 | 2 | 3 | 4;
export const MAX_TIER: QualityTier = 4;

export type TierSettings = {
    ripples: boolean;
    reflections: boolean;
    /** Pengali laju tetesan. */
    dripScale: number;
    post: boolean;
    shadows: boolean;
};

export function tierSettings(tier: QualityTier): TierSettings {
    return {
        ripples: tier < 1,
        reflections: tier < 2,
        dripScale: tier < 3 ? 1 : 0.5,
        post: tier < 4,
        shadows: tier < 4,
    };
}

export const LADDER = {
    /** Detik ringan sebelum boleh naik satu tingkat. */
    upAfter: 30,
    /** Turun lagi dalam jendela ini sesudah naik = berayun → kunci. */
    flapWindow: 60,
} as const;

export type LadderState = {
    tier: QualityTier;
    fallback: boolean;
    locked: boolean;
};

export class QualityLadder {
    private tier: QualityTier;
    private heavySince: number | null = null;
    private lightSince: number | null = null;
    private lastChange = -Infinity;
    private lastUp = -Infinity;
    private locked = false;
    private fallback = false;

    constructor(initial: QualityTier = 0) {
        this.tier = initial;
    }

    /** Panggil berkala (mis. tiap 0,5 detik) dengan waktu sekarang (detik). */
    update(
        now: number,
        stats: Pick<FrameStats, 'cost' | 'missedRatio'>,
    ): LadderState {
        const cost = stats.cost(90);
        const missed = stats.missedRatio();
        const heavy = cost > GOVERNOR.heavyMs || missed > GOVERNOR.missedHeavy;
        const light = cost < GOVERNOR.lightMs && missed < GOVERNOR.missedLight;

        this.heavySince = heavy ? (this.heavySince ?? now) : null;
        this.lightSince = light ? (this.lightSince ?? now) : null;
        const cooled = now - this.lastChange >= GOVERNOR.cooldown;

        if (heavy && this.heavySince !== null) {
            if (
                this.tier < MAX_TIER &&
                cooled &&
                now - this.heavySince >= GOVERNOR.heavyFor
            ) {
                if (now - this.lastUp < LADDER.flapWindow) {
                    this.locked = true;
                }

                this.tier = (this.tier + 1) as QualityTier;
                this.lastChange = now;
                this.heavySince = now;
            } else if (
                this.tier === MAX_TIER &&
                now - this.heavySince >= GOVERNOR.fallbackFor
            ) {
                this.fallback = true;
            }
        } else if (
            light &&
            this.lightSince !== null &&
            !this.locked &&
            this.tier > 0 &&
            now - this.lastChange >= LADDER.upAfter &&
            now - this.lightSince >= LADDER.upAfter
        ) {
            this.tier = (this.tier - 1) as QualityTier;
            this.lastChange = now;
            this.lastUp = now;
            this.lightSince = now;
        }

        return {
            tier: this.tier,
            fallback: this.fallback,
            locked: this.locked,
        };
    }
}
