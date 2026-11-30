/**
 * Rantai post-processing adegan HD-2D (Tahap B2), dari pass three/addons:
 *
 *   RenderPass → clamp (NaN dan nilai ekstrem) → UnrealBloomPass
 *   → tilt-shift horizontal → tilt-shift vertikal (fokus di meja lapak)
 *   → grading (saturasi, split-toning, vinyet, kilatan, grain) → OutputPass
 *
 * OutputPass menerapkan tone mapping ACES Filmic dan konversi sRGB dari
 * renderer. Target render memakai HalfFloat (bawaan EffectComposer) sehingga
 * warna di atas 1,0 (jendela, lampu) sampai ke bloom.
 */
import { Vector2 } from 'three';
import type { Camera, Scene, WebGLRenderer } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { HorizontalTiltShiftShader } from 'three/addons/shaders/HorizontalTiltShiftShader.js';
import { VerticalTiltShiftShader } from 'three/addons/shaders/VerticalTiltShiftShader.js';
import { tiltStep } from './logic';
import { CLAMP_SHADER, GRADE_SHADER } from './shaders';

export type PostSwitches = {
    clamp: boolean;
    bloom: boolean;
    tilt: boolean;
    grade: boolean;
};

export const ALL_POST: PostSwitches = {
    clamp: true,
    bloom: true,
    tilt: true,
    grade: true,
};

/** Bloom lembut: hanya yang benar-benar terang (jendela, lampu, bulan). */
export const BLOOM = { strength: 0.5, radius: 0.42, threshold: 0.85 } as const;

/** Kekuatan blur tilt-shift (lihat tiltStep): tepi kabur, tekstur fasad tetap terbaca. */
export const TILT_STRENGTH = 1.5;

export class HdPost {
    readonly composer: EffectComposer;
    private readonly renderPass: RenderPass;
    private readonly clampPass: ShaderPass;
    private readonly bloomPass: UnrealBloomPass;
    private readonly tiltH: ShaderPass;
    private readonly tiltV: ShaderPass;
    private readonly gradePass: ShaderPass;
    private readonly outputPass: OutputPass;

    constructor(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
        this.composer = new EffectComposer(renderer);
        this.renderPass = new RenderPass(scene, camera);
        this.clampPass = new ShaderPass(CLAMP_SHADER);
        this.bloomPass = new UnrealBloomPass(
            new Vector2(256, 256),
            BLOOM.strength,
            BLOOM.radius,
            BLOOM.threshold,
        );
        this.tiltH = new ShaderPass(HorizontalTiltShiftShader);
        this.tiltV = new ShaderPass(VerticalTiltShiftShader);
        this.gradePass = new ShaderPass(GRADE_SHADER);
        this.outputPass = new OutputPass();

        for (const pass of [
            this.renderPass,
            this.clampPass,
            this.bloomPass,
            this.tiltH,
            this.tiltV,
            this.gradePass,
            this.outputPass,
        ]) {
            this.composer.addPass(pass);
        }
    }

    setSize(width: number, height: number, pixelRatio: number): void {
        this.composer.setPixelRatio(pixelRatio);
        this.composer.setSize(width, height);
        this.tiltH.uniforms.h.value = tiltStep(
            TILT_STRENGTH,
            width * pixelRatio,
        );
        this.tiltV.uniforms.v.value = tiltStep(
            TILT_STRENGTH,
            height * pixelRatio,
        );
    }

    /** Garis fokus tilt-shift (0 bawah layar … 1 atas). */
    setFocus(line: number): void {
        this.tiltH.uniforms.r.value = line;
        this.tiltV.uniforms.r.value = line;
    }

    setSwitches(switches: PostSwitches): void {
        this.clampPass.enabled = switches.clamp;
        this.bloomPass.enabled = switches.bloom;
        this.tiltH.enabled = switches.tilt;
        this.tiltV.enabled = switches.tilt;
        this.gradePass.enabled = switches.grade;
    }

    setGrade(values: { flash: number; time: number; grain: boolean }): void {
        const u = this.gradePass.uniforms;
        u.flash.value = values.flash;
        u.time.value = values.time;
        u.grain.value = values.grain ? GRADE_SHADER.uniforms.grain.value : 0;
    }

    render(dt: number): void {
        this.composer.render(dt);
    }

    dispose(): void {
        for (const pass of [
            this.renderPass,
            this.clampPass,
            this.bloomPass,
            this.tiltH,
            this.tiltV,
            this.gradePass,
            this.outputPass,
        ]) {
            pass.dispose();
        }

        this.composer.dispose();
    }
}
