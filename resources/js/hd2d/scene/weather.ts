/**
 * Cuaca sehabis hujan (Tahap B2b): gerimis tipis, percikan di genangan,
 * tetesan lambat dari kanopi, atap, dan lampu, serta titik air bercahaya di
 * sekitar halo dan jendela. Semua di lapisan tanpa pantulan, aditif, dan
 * tidak menutupi panel (garis 1 piksel, titik 1–2 piksel).
 *
 * Draw call: gerimis 1, percikan 1, tetesan 1, titik air 1.
 */
import {
    AdditiveBlending,
    BufferAttribute,
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    LineSegments,
    Points,
    ShaderMaterial,
    Vector2,
} from 'three';
import type { Object3D } from 'three';
import type { Bag } from './build';
import { DRIP_SOURCES, LAYER_NO_REFLECTION } from './layout';
import type { DripSource, Vec3 } from './layout';
import {
    RAIN_STREAKS,
    fallTime,
    rainCount,
    seededRandom,
    splashRate,
} from './logic';
import type { RainLevel } from './logic';
import { BURST_SHADER, MIST_SHADER, RAIN_SHADER } from './shaders';

/** Daerah gerimis (dunia): cukup menutup yang terlihat kamera. */
const RAIN_BOX = { x0: -15, x1: 15, z0: -3.5, z1: 11, height: 13 } as const;
const SPLASH_SLOTS = 32;
const DROP_SLOTS = 16;
const SPLASH_LIFE = 0.28;

/** Penerima air: genangan (riak) dan cek basah. */
export type WaterSurface = {
    isWet: (x: number, z: number) => boolean;
    addRipple: (
        x: number,
        z: number,
        time: number,
        strength?: number,
    ) => boolean;
};

type Drop = {
    x: number;
    y0: number;
    z: number;
    start: number;
    duration: number;
    landed: boolean;
};

const additive = (
    bag: Bag,
    shader: { vertexShader: string; fragmentShader: string },
    uniforms: Record<string, { value: unknown }>,
) =>
    bag.add(
        new ShaderMaterial({
            uniforms,
            vertexShader: shader.vertexShader,
            fragmentShader: shader.fragmentShader,
            transparent: true,
            blending: AdditiveBlending,
            depthWrite: false,
        }),
    );

export class Weather {
    readonly objects: Object3D[] = [];
    private readonly rain: LineSegments<BufferGeometry, ShaderMaterial>;
    private readonly bursts: Points<BufferGeometry, ShaderMaterial>;
    private readonly drops: Points<BufferGeometry, ShaderMaterial>;
    private readonly mist: Points<BufferGeometry, ShaderMaterial>;
    private readonly rand = seededRandom(97);
    private readonly nextDrip: number[];
    private readonly falling: Drop[] = [];
    private nextSplash = 0;
    private burstSlot = 0;
    private level: RainLevel = 'ringan';
    private scale = 1;
    private motion = true;
    private splashes = true;

    constructor(
        bag: Bag,
        private readonly wetSpots: readonly [number, number][],
        glowSpots: readonly Vec3[],
        private readonly sources: readonly DripSource[] = DRIP_SOURCES,
    ) {
        // Gerimis: dua titik per garis, posisi dari benih (shader).
        const max = RAIN_STREAKS.normal;
        const seeds = new Float32Array(max * 2 * 4);
        const ends = new Float32Array(max * 2);
        const rand = seededRandom(41);

        for (let i = 0; i < max; i++) {
            const s = [
                RAIN_BOX.x0 + rand() * (RAIN_BOX.x1 - RAIN_BOX.x0),
                RAIN_BOX.z0 + rand() * (RAIN_BOX.z1 - RAIN_BOX.z0),
                rand(),
                7 + rand() * 3,
            ];
            seeds.set(s, i * 8);
            seeds.set(s, i * 8 + 4);
            ends[i * 2 + 1] = 1;
        }

        const rainGeometry = bag.add(new BufferGeometry());
        // Posisi diisi shader; atribut wajib tetap ada untuk three.
        rainGeometry.setAttribute(
            'position',
            new BufferAttribute(new Float32Array(max * 2 * 3), 3),
        );
        rainGeometry.setAttribute('seed', new BufferAttribute(seeds, 4));
        rainGeometry.setAttribute('endpoint', new BufferAttribute(ends, 1));
        this.rain = new LineSegments(
            rainGeometry,
            additive(bag, RAIN_SHADER, {
                time: { value: 0 },
                height: { value: RAIN_BOX.height },
                streak: { value: 0.32 },
                wind: { value: new Vector2(-0.18, 0.06) },
                color: { value: new Color(0.34, 0.42, 0.62) },
            }),
        );
        this.rain.frustumCulled = false;

        // Percikan dan tetesan: kolam titik yang diisi CPU sesekali.
        const pool = (slots: number, color: Color) => {
            const geometry = bag.add(new BufferGeometry());
            geometry.setAttribute(
                'position',
                new BufferAttribute(new Float32Array(slots * 3), 3),
            );
            geometry.setAttribute(
                'start',
                new BufferAttribute(new Float32Array(slots).fill(-10), 1),
            );
            geometry.setAttribute(
                'life',
                new BufferAttribute(
                    new Float32Array(slots).fill(SPLASH_LIFE),
                    1,
                ),
            );
            const points = new Points(
                geometry,
                additive(bag, BURST_SHADER, {
                    time: { value: 0 },
                    pixelRatio: { value: 1 },
                    color: { value: color },
                }),
            );
            points.frustumCulled = false;

            return points;
        };
        this.bursts = pool(SPLASH_SLOTS, new Color(0.75, 0.85, 1.1));
        this.drops = pool(DROP_SLOTS, new Color(0.9, 1.0, 1.3));

        // Titik air bercahaya di sekitar halo lampu dan jendela.
        const mistPositions: number[] = [];
        const mistSeeds: number[] = [];
        const mrand = seededRandom(77);

        for (const [cx, cy, cz] of glowSpots) {
            for (let i = 0; i < 10; i++) {
                mistPositions.push(
                    cx + (mrand() - 0.5) * 1.8,
                    cy + (mrand() - 0.5) * 1.4,
                    cz + 0.3 + mrand() * 0.6,
                );
                mistSeeds.push(mrand(), mrand(), mrand());
            }
        }

        const mistGeometry = bag.add(new BufferGeometry());
        mistGeometry.setAttribute(
            'position',
            new Float32BufferAttribute(mistPositions, 3),
        );
        mistGeometry.setAttribute(
            'seed',
            new Float32BufferAttribute(mistSeeds, 3),
        );
        this.mist = new Points(
            mistGeometry,
            additive(bag, MIST_SHADER, {
                time: { value: 0 },
                pixelRatio: { value: 1 },
                motion: { value: 1 },
                color: { value: new Color(1.35, 1.05, 0.7) },
            }),
        );

        this.nextDrip = this.sources.map(() => this.rand() * 2);
        this.objects.push(this.rain, this.bursts, this.drops, this.mist);

        for (const object of this.objects) {
            object.layers.set(LAYER_NO_REFLECTION);
        }

        this.setRain('ringan', 1);
    }

    /** Tingkat gerimis dan skala mutu (penjaga mutu mengurangi hujan). */
    setRain(level: RainLevel, scale = this.scale): void {
        this.level = level;
        this.scale = scale;
        this.applyCount();
    }

    get rainLevel(): RainLevel {
        return this.level;
    }

    /** Jumlah garis hujan yang sedang digambar. */
    get streaks(): number {
        return this.motion ? rainCount(this.level, this.scale) : 0;
    }

    /**
     * Gerak diizinkan (prefers-reduced-motion mematikan hujan, tetesan,
     * percikan) dan percikan/riak diizinkan penjaga mutu.
     */
    setFlags(flags: { motion: boolean; splashes: boolean }): void {
        this.motion = flags.motion;
        this.splashes = flags.splashes;
        this.applyCount();
        this.mist.material.uniforms.motion.value = flags.motion ? 1 : 0;
    }

    setPixelRatio(ratio: number): void {
        for (const points of [this.bursts, this.drops, this.mist]) {
            points.material.uniforms.pixelRatio.value = ratio;
        }
    }

    private applyCount(): void {
        const count = this.streaks;
        this.rain.geometry.setDrawRange(0, count * 2);
        this.rain.visible = count > 0;
        this.drops.visible = this.motion;
        this.bursts.visible = this.motion && this.splashes;
    }

    update(dt: number, time: number, water: WaterSurface): void {
        for (const object of [this.rain, this.bursts, this.drops, this.mist]) {
            object.material.uniforms.time.value = time;
        }

        if (!this.motion || dt <= 0) {
            return;
        }

        // Percikan gerimis: sebagian besar di genangan (dengan riak), sisanya di jalan.
        const rate = splashRate(this.streaks);
        this.nextSplash -= dt;

        while (rate > 0 && this.nextSplash <= 0) {
            this.nextSplash += (0.5 + this.rand()) / rate;

            if (this.rand() < 0.7 && this.wetSpots.length > 0) {
                const [x, z] =
                    this.wetSpots[
                        Math.floor(this.rand() * this.wetSpots.length)
                    ];
                this.impact(x, z, time, 0.55, water);
            } else {
                this.impact(
                    RAIN_BOX.x0 +
                        3 +
                        this.rand() * (RAIN_BOX.x1 - RAIN_BOX.x0 - 6),
                    -2 + this.rand() * 9,
                    time,
                    0,
                    water,
                );
            }
        }

        // Tetesan lambat: jatuh bebas lalu menimbulkan riak di genangan.
        this.sources.forEach((source, i) => {
            this.nextDrip[i] -= dt;

            if (this.nextDrip[i] > 0) {
                return;
            }

            const [lo, hi] = source.every;
            this.nextDrip[i] = lo + this.rand() * (hi - lo);
            const [x, y, z] = source.position;

            if (this.falling.length < DROP_SLOTS) {
                this.falling.push({
                    x,
                    y0: y,
                    z,
                    start: time,
                    duration: fallTime(y),
                    landed: false,
                });
            }
        });

        const positions = this.drops.geometry.getAttribute('position');
        const starts = this.drops.geometry.getAttribute('start');
        const lives = this.drops.geometry.getAttribute('life');

        for (let i = 0; i < DROP_SLOTS; i++) {
            const drop = this.falling[i];

            if (!drop) {
                starts.setX(i, -10);
                continue;
            }

            const age = time - drop.start;
            const y = Math.max(0.02, drop.y0 - 0.5 * 9.8 * age * age);
            positions.setXYZ(i, drop.x, y, drop.z);
            starts.setX(i, drop.start);
            lives.setX(i, drop.duration + 0.05);

            if (age >= drop.duration && !drop.landed) {
                drop.landed = true;
                this.impact(drop.x, drop.z, time, 1, water);
            }
        }

        positions.needsUpdate = true;
        starts.needsUpdate = true;
        lives.needsUpdate = true;

        // Buang tetesan yang sudah mendarat.
        for (let i = this.falling.length - 1; i >= 0; i--) {
            if (this.falling[i].landed) {
                this.falling.splice(i, 1);
            }
        }
    }

    /** Air jatuh di (x, z): riak bila di genangan, percikan kecil di mana pun. */
    impact(
        x: number,
        z: number,
        time: number,
        strength: number,
        water: WaterSurface,
    ): void {
        if (!this.splashes) {
            return;
        }

        if (strength > 0) {
            water.addRipple(x, z, time, strength);
        }

        const slot = this.burstSlot;
        this.burstSlot = (this.burstSlot + 1) % SPLASH_SLOTS;
        const positions = this.bursts.geometry.getAttribute('position');
        const starts = this.bursts.geometry.getAttribute('start');
        positions.setXYZ(slot, x, 0.04, z);
        starts.setX(slot, time);
        positions.needsUpdate = true;
        starts.needsUpdate = true;
    }
}
