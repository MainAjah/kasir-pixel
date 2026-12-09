/**
 * Genangan yang memantulkan langit, lampu, jendela, kanopi, dan zombie
 * (Tahap B2b).
 *
 * Cara pantulan: kamera cermin (posisi kamera utama dicerminkan terhadap
 * jalan, y = 0) merender lapisan 0 adegan ke buffer kecil (¼ resolusi layar,
 * NearestFilter). Shader genangan membaca buffer itu lewat matriks proyeksi
 * kamera cermin per texel dunia, sehingga pantulannya berpiksel dan benar
 * secara geometri. Buffer diperbarui paling sering tiap 3 bingkai (±10 Hz),
 * bukan tiap bingkai, dan tidak digambar sama sekali saat pantulan dimatikan
 * penjaga mutu. Jalan, genangan, tetesan, dan partikel kecil ada di lapisan 1
 * sehingga tidak ikut terpantul.
 */
import {
    Color,
    DataTexture,
    HalfFloatType,
    Matrix4,
    Mesh,
    NearestFilter,
    PerspectiveCamera,
    PlaneGeometry,
    RedFormat,
    ShaderMaterial,
    Vector2,
    Vector3,
    Vector4,
    WebGLRenderTarget,
} from 'three';
import type { Scene, WebGLRenderer } from 'three';
import type { Bag } from './build';
import { PUDDLES, WATER_TEXELS } from './layout';
import { PUDDLE, SKY } from './palette';
import { PUDDLE_SHADER } from './shaders';
import { RippleBuffer, isWet, puddleMask } from './water';
import type { PuddleMask, StoneLuminance } from './water';

/** Buffer pantulan = layar / REFLECTION_DIVISOR (per sisi). */
export const REFLECTION_DIVISOR = 4;
/** Pantulan digambar ulang paling sering tiap N bingkai. */
export const REFLECTION_EVERY = 3;

export class Puddles {
    readonly meshes: Mesh<PlaneGeometry, ShaderMaterial>[] = [];
    readonly masks: PuddleMask[];
    readonly ripples = new RippleBuffer();
    private readonly target: WebGLRenderTarget;
    private readonly mirror = new PerspectiveCamera();
    private readonly mirrorMatrix = new Matrix4();
    private readonly rippleUniform: Vector4[];
    private readonly direction = new Vector3();
    private frame = 0;
    private reflections = true;
    private ripplesOn = true;

    constructor(lum: StoneLuminance | null, bag: Bag) {
        this.target = bag.add(
            new WebGLRenderTarget(64, 64, {
                type: HalfFloatType,
                minFilter: NearestFilter,
                magFilter: NearestFilter,
                generateMipmaps: false,
                depthBuffer: true,
            }),
        );
        this.mirror.layers.set(0);
        this.masks = PUDDLES.map((p) => puddleMask(p, lum));
        this.rippleUniform = this.ripples.slots.map(
            () => new Vector4(0, 0, -10, 0),
        );
        const color = (c: readonly number[]) => new Color(c[0], c[1], c[2]);

        for (const mask of this.masks) {
            const p = mask.puddle;
            const texture = bag.add(
                new DataTexture(mask.data, mask.width, mask.height, RedFormat),
            );
            texture.magFilter = NearestFilter;
            texture.minFilter = NearestFilter;
            texture.generateMipmaps = false;
            // Baris 0 data = sisi jauh (z kecil) = v tinggi pada bidang rebah.
            texture.flipY = false;
            texture.needsUpdate = true;

            const geometry = bag.add(new PlaneGeometry(p.w, p.d));
            // Rebah di jalan; balik v agar baris 0 (jauh) ada di z kecil.
            const uv = geometry.getAttribute('uv');

            for (let i = 0; i < uv.count; i++) {
                uv.setY(i, 1 - uv.getY(i));
            }

            geometry.rotateX(-Math.PI / 2);
            const material = bag.add(
                new ShaderMaterial({
                    uniforms: {
                        mask: { value: texture },
                        maskTexel: {
                            value: new Vector2(1 / mask.width, 1 / mask.height),
                        },
                        reflectionMap: { value: this.target.texture },
                        mirrorMatrix: { value: this.mirrorMatrix },
                        reflections: { value: 1 },
                        rippleOn: { value: 1 },
                        time: { value: 0 },
                        ripples: { value: this.rippleUniform },
                        tint: { value: color(PUDDLE.tint) },
                        glint: { value: color(PUDDLE.glint) },
                        rim: { value: color(PUDDLE.rim) },
                        staticNear: { value: new Color(PUDDLE.staticNear) },
                        staticFar: { value: new Color(PUDDLE.staticFar) },
                        skyHorizon: { value: new Color(SKY.horizon) },
                        skyMid: { value: new Color(SKY.mid) },
                        skyTop: { value: new Color(SKY.top) },
                        skyMix: { value: PUDDLE.skyMix },
                    },
                    vertexShader: PUDDLE_SHADER.vertexShader,
                    fragmentShader: PUDDLE_SHADER.fragmentShader,
                }),
            );
            const mesh = new Mesh(geometry, material);
            mesh.position.set(p.x, 0.02, p.z);
            mesh.name = `genangan-${p.id}`;
            this.meshes.push(mesh);
        }
    }

    setSize(width: number, height: number, pixelRatio: number): void {
        this.target.setSize(
            Math.max(16, Math.round((width * pixelRatio) / REFLECTION_DIVISOR)),
            Math.max(
                16,
                Math.round((height * pixelRatio) / REFLECTION_DIVISOR),
            ),
        );
        // Ukuran berubah: gambar ulang pantulan di bingkai berikutnya.
        this.frame = 0;
    }

    setFlags(flags: { reflections: boolean; ripples: boolean }): void {
        this.reflections = flags.reflections;
        this.ripplesOn = flags.ripples;

        for (const mesh of this.meshes) {
            mesh.material.uniforms.reflections.value = flags.reflections
                ? 1
                : 0;
            mesh.material.uniforms.rippleOn.value = flags.ripples ? 1 : 0;
        }

        if (!flags.ripples) {
            this.ripples.clear();
        }
    }

    /** Titik basah? (untuk riak, percikan, dan hewan yang lewat). */
    isWet(x: number, z: number): boolean {
        return isWet(this.masks, x, z);
    }

    /** Tambah riak bila titiknya di air dan riak aktif. */
    addRipple(x: number, z: number, time: number, strength = 1): boolean {
        if (!this.ripplesOn || !this.isWet(x, z)) {
            return false;
        }

        // Pusat dikunci ke grid texel air.
        this.ripples.add(
            (Math.floor(x * WATER_TEXELS) + 0.5) / WATER_TEXELS,
            (Math.floor(z * WATER_TEXELS) + 0.5) / WATER_TEXELS,
            time,
            strength,
        );

        return true;
    }

    /**
     * Perbarui waktu, riak, dan (paling sering tiap REFLECTION_EVERY bingkai)
     * buffer pantulan dari kamera cermin.
     */
    update(
        renderer: WebGLRenderer,
        scene: Scene,
        camera: PerspectiveCamera,
        time: number,
    ): void {
        this.ripples.slots.forEach((r, i) =>
            this.rippleUniform[i].set(r.x, r.z, r.start, r.strength),
        );

        for (const mesh of this.meshes) {
            mesh.material.uniforms.time.value = time;
        }

        if (!this.reflections || this.frame++ % REFLECTION_EVERY !== 0) {
            return;
        }

        // Kamera cermin: posisi dan arah pandang kamera utama dicerminkan di y = 0.
        this.mirror.fov = camera.fov;
        this.mirror.aspect = camera.aspect;
        this.mirror.near = camera.near;
        this.mirror.far = camera.far;
        // Geseran gambar (view offset, Tahap B5) ikut: cermin di y = 0 hanya
        // membalik arah tegak, jadi geseran mendatar tetap sama dan geseran
        // tegak dibalik (jendela cermin menutupi titik genangan yang tampil).
        const view = camera.view;

        if (view?.enabled) {
            this.mirror.setViewOffset(
                view.fullWidth,
                view.fullHeight,
                view.offsetX,
                view.fullHeight - view.offsetY - view.height,
                view.width,
                view.height,
            );
        } else if (this.mirror.view) {
            this.mirror.clearViewOffset();
        }

        this.mirror.updateProjectionMatrix();
        camera.getWorldDirection(this.direction);
        this.mirror.position.set(
            camera.position.x,
            -camera.position.y,
            camera.position.z,
        );
        this.mirror.up.set(0, 1, 0);
        this.mirror.lookAt(
            this.mirror.position.x + this.direction.x,
            this.mirror.position.y - this.direction.y,
            this.mirror.position.z + this.direction.z,
        );
        this.mirror.updateMatrixWorld();
        this.mirrorMatrix.multiplyMatrices(
            this.mirror.projectionMatrix,
            this.mirror.matrixWorldInverse,
        );

        const previous = renderer.getRenderTarget();
        renderer.setRenderTarget(this.target);
        renderer.clear();
        renderer.render(scene, this.mirror);
        renderer.setRenderTarget(previous);
    }

    /** Paksa pantulan digambar ulang pada pembaruan berikutnya. */
    invalidate(): void {
        this.frame = 0;
    }
}
