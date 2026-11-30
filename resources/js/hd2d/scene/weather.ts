/**
 * Suasana sehabis hujan (Tahap B2b, direvisi): tidak ada hujan yang turun.
 * Yang ada hanya tetesan lambat dari tepi kanopi, lisplang atap, kepala lampu,
 * daun tanaman, dan tepi tong, yang jatuh ke genangan dan menimbulkan riak;
 * sesekali tetesan besar yang berkilau saat dekat cahaya lampu; percikan kecil
 * saat air menyentuh jalan; dan titik air bercahaya di sekitar halo dan
 * jendela. Irama tiap sumber acak dan tidak serempak.
 *
 * Semua di lapisan tanpa pantulan, aditif, kecil (1–3 piksel), tidak
 * menutupi panel. Draw call: tetesan 1, percikan 1, titik air 1.
 */
import {
    AdditiveBlending,
    BufferAttribute,
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    Points,
    ShaderMaterial,
} from 'three';
import type { Object3D } from 'three';
import type { Bag } from './build';
import { DRIP_SOURCES, LAYER_NO_REFLECTION } from './layout';
import type { DripSource, Vec3 } from './layout';
import {
    BIG_DROP_CHANCE,
    DRIP_RATE,
    dropGlow,
    fallTime,
    nextDripDelay,
    seededRandom,
} from './logic';
import type { DripLevel } from './logic';
import { BURST_SHADER, DROP_SHADER, MIST_SHADER } from './shaders';

const SPLASH_SLOTS = 24;
const DROP_SLOTS = 20;
const SPLASH_LIFE = 0.28;
/** Titik air bercahaya per sumber cahaya (diperkuat dari 10). */
const MIST_PER_SPOT = 14;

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
    big: boolean;
    glow: number;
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

const points = (
    bag: Bag,
    attributes: Record<string, BufferAttribute>,
    material: ShaderMaterial,
) => {
    const geometry = bag.add(new BufferGeometry());

    for (const [name, attribute] of Object.entries(attributes)) {
        geometry.setAttribute(name, attribute);
    }

    const object = new Points(geometry, material);
    object.frustumCulled = false;

    return object;
};

export class Weather {
    readonly objects: Object3D[] = [];
    private readonly bursts: Points<BufferGeometry, ShaderMaterial>;
    private readonly drops: Points<BufferGeometry, ShaderMaterial>;
    private readonly mist: Points<BufferGeometry, ShaderMaterial>;
    private readonly rand = seededRandom(97);
    private readonly nextDrip: number[];
    private readonly falling: Drop[] = [];
    private burstSlot = 0;
    private level: DripLevel = 'ringan';
    private scale = 1;
    private motion = true;
    private splashes = true;

    constructor(
        bag: Bag,
        glowSpots: readonly Vec3[],
        /** Sumber cahaya untuk kilau tetesan (bola lampu, lentera). */
        private readonly lights: readonly Vec3[],
        private readonly sources: readonly DripSource[] = DRIP_SOURCES,
    ) {
        const filled = (n: number, v: number) =>
            new BufferAttribute(new Float32Array(n).fill(v), 1);

        this.drops = points(
            bag,
            {
                position: new BufferAttribute(
                    new Float32Array(DROP_SLOTS * 3),
                    3,
                ),
                start: filled(DROP_SLOTS, -10),
                life: filled(DROP_SLOTS, 1),
                size: filled(DROP_SLOTS, 2),
                glow: filled(DROP_SLOTS, 0),
            },
            additive(bag, DROP_SHADER, {
                time: { value: 0 },
                pixelRatio: { value: 1 },
                cool: { value: new Color(0.62, 0.72, 0.95) },
                warm: { value: new Color(1.5, 1.05, 0.55) },
            }),
        );

        this.bursts = points(
            bag,
            {
                position: new BufferAttribute(
                    new Float32Array(SPLASH_SLOTS * 3),
                    3,
                ),
                start: filled(SPLASH_SLOTS, -10),
                life: filled(SPLASH_SLOTS, SPLASH_LIFE),
            },
            additive(bag, BURST_SHADER, {
                time: { value: 0 },
                pixelRatio: { value: 1 },
                color: { value: new Color(0.75, 0.85, 1.1) },
            }),
        );

        // Titik air bercahaya di sekitar halo lampu dan jendela.
        const mistPositions: number[] = [];
        const mistSeeds: number[] = [];
        const mrand = seededRandom(77);

        for (const [cx, cy, cz] of glowSpots) {
            for (let i = 0; i < MIST_PER_SPOT; i++) {
                mistPositions.push(
                    cx + (mrand() - 0.5) * 2,
                    cy + (mrand() - 0.5) * 1.6,
                    cz + 0.3 + mrand() * 0.7,
                );
                mistSeeds.push(mrand(), mrand(), mrand());
            }
        }

        this.mist = points(
            bag,
            {
                position: new Float32BufferAttribute(mistPositions, 3),
                seed: new Float32BufferAttribute(mistSeeds, 3),
            },
            additive(bag, MIST_SHADER, {
                time: { value: 0 },
                pixelRatio: { value: 1 },
                motion: { value: 1 },
                color: { value: new Color(1.55, 1.18, 0.78) },
            }),
        );

        // Awal tiap sumber diacak agar tidak menetes serempak.
        this.nextDrip = this.sources.map((s) => this.rand() * s.every[1]);
        this.objects.push(this.drops, this.bursts, this.mist);

        for (const object of this.objects) {
            object.layers.set(LAYER_NO_REFLECTION);
        }
    }

    /** Tingkat tetesan dan skala mutu (penjaga mutu mengurangi tetesan). */
    setLevel(level: DripLevel, scale = this.scale): void {
        this.level = level;
        this.scale = scale;
        this.applyVisibility();
        this.wake();
    }

    /** Sumber yang berhenti (tingkat Mati) mulai lagi di waktu acak masing-masing. */
    private wake(): void {
        this.nextDrip.forEach((delay, i) => {
            if (!Number.isFinite(delay)) {
                this.nextDrip[i] = this.rand() * this.sources[i].every[1];
            }
        });
    }

    get dripLevel(): DripLevel {
        return this.level;
    }

    /** Laju tetesan yang berlaku (0 = tidak menetes). */
    get rate(): number {
        return this.motion ? DRIP_RATE[this.level] * this.scale : 0;
    }

    /** Jumlah tetesan yang sedang jatuh. */
    get activeDrops(): number {
        return this.falling.length;
    }

    /**
     * Gerak diizinkan (prefers-reduced-motion menghentikan tetesan dan
     * percikan) dan percikan/riak diizinkan penjaga mutu.
     */
    setFlags(flags: { motion: boolean; splashes: boolean }): void {
        this.motion = flags.motion;
        this.splashes = flags.splashes;
        this.mist.material.uniforms.motion.value = flags.motion ? 1 : 0;
        this.applyVisibility();

        if (!flags.motion) {
            this.falling.length = 0;
        } else {
            this.wake();
        }
    }

    setPixelRatio(ratio: number): void {
        for (const object of [this.bursts, this.drops, this.mist]) {
            object.material.uniforms.pixelRatio.value = ratio;
        }
    }

    private applyVisibility(): void {
        this.drops.visible = this.rate > 0;
        this.bursts.visible = this.motion && this.splashes;
    }

    update(dt: number, time: number, water: WaterSurface): void {
        for (const object of [this.bursts, this.drops, this.mist]) {
            object.material.uniforms.time.value = time;
        }

        if (!this.motion || dt <= 0) {
            return;
        }

        const rate = this.rate;

        // Tiap sumber menetes dengan iramanya sendiri.
        this.sources.forEach((source, i) => {
            this.nextDrip[i] -= dt;

            if (this.nextDrip[i] > 0) {
                return;
            }

            this.nextDrip[i] = nextDripDelay(
                source.every,
                rate,
                this.rand(),
                this.rand(),
            );

            if (rate <= 0 || this.falling.length >= DROP_SLOTS) {
                return;
            }

            const [x, y, z] = source.position;
            const big = this.rand() < BIG_DROP_CHANCE;
            this.falling.push({
                x,
                y0: y,
                z,
                start: time,
                duration: fallTime(y),
                big,
                // Tetesan besar berkilau saat dekat lampu; kecil hanya sedikit.
                glow: dropGlow(source.position, this.lights) * (big ? 1 : 0.35),
                landed: false,
            });
        });

        const geometry = this.drops.geometry;
        const positions = geometry.getAttribute('position');
        const starts = geometry.getAttribute('start');
        const lives = geometry.getAttribute('life');
        const sizes = geometry.getAttribute('size');
        const glows = geometry.getAttribute('glow');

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
            sizes.setX(i, drop.big ? 3 : 2);
            glows.setX(i, drop.glow);

            if (age >= drop.duration && !drop.landed) {
                drop.landed = true;
                this.impact(drop.x, drop.z, time, drop.big ? 1.35 : 1, water);
            }
        }

        for (const attribute of [positions, starts, lives, sizes, glows]) {
            attribute.needsUpdate = true;
        }

        // Buang tetesan yang sudah mendarat.
        for (let i = this.falling.length - 1; i >= 0; i--) {
            if (this.falling[i].landed) {
                this.falling.splice(i, 1);
            }
        }
    }

    /** Air menyentuh jalan di (x, z): riak bila di genangan, percikan kecil. */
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
