/**
 * HD2DScene (Tahap B2): adegan luar ruangan saat senja sebagai latar penuh
 * di belakang antarmuka kasir. Fasad toko HD-2D di belakang, meja lapak dengan
 * zombie (gambar pemilik) di depannya, jalan berbatu, dua lampu jalan, langit
 * senja dengan bintang dan bulan sabit, kota jauh, kabut tipis, kunang-kunang.
 *
 * - Benda bercahaya (jendela, halo lampu, bulan) memakai MeshBasicMaterial
 *   dengan warna di atas 1,0, bukan emissive.
 * - Post-processing dari three/addons (post.ts): clamp → bloom → tilt-shift
 *   berfokus di meja lapak → grading → OutputPass (ACES Filmic).
 * - pixelRatio paling besar 1,5; loop 30 FPS yang ada (startLoop), berhenti
 *   saat tab tersembunyi atau adegan tidak terlihat.
 * - Mutu Ringan: tanpa post-processing dan tanpa bayangan.
 * - prefers-reduced-motion: tanpa parallax, kedip lampu, kunang-kunang,
 *   napas zombie, kelip bintang, dan grain bergerak. Tahap B3b: loop berhenti
 *   setelah satu bingkai penuh dan menggambar ulang hanya saat ukuran berubah
 *   (render-loop.ts).
 * - dispose() membuang semua geometri, material, tekstur, target render, dan
 *   konteks WebGL; mengembalikan sisa memori GPU (harus 0).
 *
 * Adegan hanya menampilkan; tidak membaca atau menulis data.
 */
import {
    ACESFilmicToneMapping,
    Color,
    DirectionalLight,
    DoubleSide,
    Fog,
    HemisphereLight,
    Mesh,
    MeshLambertMaterial,
    PCFShadowMap,
    PerspectiveCamera,
    PlaneGeometry,
    PointLight,
    SRGBColorSpace,
    Scene,
    Vector3,
    WebGLRenderer,
} from 'three';
import type {
    Group,
    MeshBasicMaterial,
    Points,
    ShaderMaterial,
    SphereGeometry,
    Texture,
} from 'three';
import { startLoop } from '@/diorama/engine/loop';
import { FRAME_COUNT, frameAt } from '@/diorama/sprites/customer-sprite';
import {
    loadReferences,
    referenceMatrix,
} from '@/diorama/sprites/reference-loader';
import {
    motionFrame,
    referenceByKey,
    referenceFrameSize,
    transformFrame,
} from '@/diorama/sprites/reference-sprite';
import { FrameStats } from '@/diorama/three/perf';
import {
    Bag,
    buildClouds,
    buildContactShadow,
    buildFacade,
    buildFireflies,
    buildGround,
    buildCroppedSprite,
    buildDecor,
    buildHalo,
    buildLayeredSprite,
    buildMoon,
    buildSky,
    buildSpill,
    buildSprite,
    buildStars,
    buildTown,
    imageLuminance,
    loadAssets,
    loadCritterTexture,
    matrixCanvas,
    pixelTexture,
    softDotTexture,
} from './build';
import { CRITTER_SPRITE, SPRITES, critterCell } from './assets';
import { DECOR, decorIndex, decorVisible } from './decor';
import type { Luminance, SkyLayer } from './build';
import {
    CAMERA,
    FACADE,
    LAMPS,
    LAMP_BULB_PX,
    LAYER_NO_REFLECTION,
    LANTERN_ROWS,
    PROPS,
    STALL,
    STALL_BACK_BAND,
    STALL_BACK_DEPTH,
    STALL_LIGHT,
    TEXELS_PER_UNIT,
    WALL_LANTERN_SCALE,
    ZOMBIE,
    bulbPosition,
    focusPoint,
} from './layout';
import {
    approach,
    cappedPixelRatio,
    flashLevel,
    focusLine,
    horizonDrift,
    lampFlicker,
    motionSettings,
    parallaxTarget,
} from './logic';
import type { DripLevel, MotionSettings, QualityMode } from './logic';
import { AMBIENT, FOG, HORIZON_DRIFT_PERIOD, SKY, SPILL } from './palette';
import {
    Critter,
    CRITTER_LOOP,
    CRITTER_PX,
    critterVisibility,
} from './critter';
import type { CritterMotion, CritterPose, RunLength } from './critter';
import { LOOP_CLEAR, critterRoute, pickCritterFrame } from './critter-floor';
import type { CritterSpace } from './critter-floor';
import { ALL_POST, HdPost } from './post';
import type { PostSwitches } from './post';
import { Puddles } from './puddles';
import { MAX_TIER, QualityLadder, tierSettings } from './quality';
import type { QualityTier } from './quality';
import { RenderLoop } from './render-loop';
import { Weather } from './weather';

export type FallbackReason = 'tidak-didukung' | 'gagal' | 'hilang' | 'lambat';

/**
 * Kotak di kanvas adegan (px CSS) tempat pandangan dasar kamera digambar.
 * Di luar kotak adegan berlanjut (lantai, langit). Lihat `setViewFrame`.
 */
export type ViewFrame = { x: number; y: number; width: number; height: number };

export type HD2DSceneOptions = {
    /**
     * Mutu: otomatis (bawaan untuk halaman kasir, tanpa tombol), atau dipaksa
     * Tinggi (tingkat 0) / Ringan (tingkat 4) untuk pengujian di lab.
     */
    quality?: QualityMode;
    /** Tingkat tetesan sehabis hujan (Tahap B2b), bawaan Ringan. */
    drips?: DripLevel;
    post?: PostSwitches;
    /** Dipanggil bila adegan tidak bisa lanjut; pemakai menampilkan latar cadangan. */
    onFallback?: (reason: FallbackReason) => void;
    onQualityChange?: (tier: QualityTier) => void;
};

export type HD2DStats = {
    fps: number;
    cpuP50: number;
    cpuP90: number;
    drawCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
    pixelRatio: number;
    width: number;
    height: number;
    /** Tingkat mutu 0 (penuh) … 4 (tanpa post-processing). */
    tier: QualityTier;
    qualityMode: QualityMode;
    /** Mutu otomatis terkunci (sempat berayun). */
    locked: boolean;
    drips: DripLevel;
    /** Tetesan yang sedang jatuh. */
    fallingDrops: number;
    ripples: number;
    /** Gerak greepy, mis. "lari sedang" atau "tersembunyi". */
    critter: string | null;
    reducedMotion: boolean;
    /** Loop render berjalan (false saat gerak dikurangi dan adegan diam). */
    loopRunning: boolean;
    missingAssets: string[];
};

/** Warna lampu minyak (linear) dan kekuatannya (candela, redaman fisik). */
const LAMP_COLOR = new Color('#ffad5e');
const LAMP_INTENSITY = 26;
const LANTERN_INTENSITY = 5;
/** Cahaya lapak: cukup untuk membaca wajah zombie, tanpa bayangan. */
const STALL_LIGHT_INTENSITY = 9;
/** Halo lampu: di atas 1,0 agar bloom menangkapnya, tetapi tidak sampai putih. */
const HALO_COLOR = new Color(1.25, 0.72, 0.28);
const LAMP_HALO_SIZE = 1.5;
const LANTERN_HALO_SIZE = 0.9;
/** Kekuatan kilatan transaksi di grading (dikurangi saat gerak dikurangi). */
const FLASH_STRENGTH = 0.32;

type Lamp = {
    light: PointLight;
    halo: Mesh<PlaneGeometry, MeshBasicMaterial>;
    /** Kekuatan dasar sebelum kedip. */
    base: number;
    seed: number;
    castShadow: boolean;
};

export class HD2DScene {
    private readonly renderer: WebGLRenderer;
    private readonly canvas: HTMLCanvasElement;
    private readonly scene = new Scene();
    private readonly camera: PerspectiveCamera;
    private readonly post: HdPost;
    private readonly bag = new Bag();
    private readonly lamps: Lamp[] = [];
    private readonly extraLights: PointLight[] = [];
    private readonly spills: {
        mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
        lamp: Lamp | null;
    }[] = [];
    /** Kecerahan tekstur batu: peta kilau jalan dan bentuk genangan. */
    private cobble: Luminance | null = null;
    private puddles: Puddles | null = null;
    private weather: Weather | null = null;
    private readonly billboards: Mesh[] = [];
    private readonly stats = new FrameStats();
    private ladder = new QualityLadder(0);
    private ladderLocked = false;
    private readonly focus = new Vector3(...focusPoint());
    private readonly baseCamera = new Vector3(...CAMERA.position);
    private readonly baseTarget = new Vector3(...CAMERA.target);
    private readonly offset = { x: 0, y: 0 };
    private readonly pointer = { x: 0, y: 0 };
    private readonly cleanups: (() => void)[] = [];

    /** Loop 30 FPS; saat gerak dikurangi berhenti setelah satu bingkai penuh. */
    private readonly loop = new RenderLoop(
        (step) => {
            this.lastFrameAt = performance.now();

            return startLoop(step);
        },
        (dt) => this.frame(dt),
    );
    private stars: SkyLayer<{
        points: Points;
        material: ShaderMaterial;
    }> | null = null;
    private moon: SkyLayer<{ group: Group }> | null = null;
    private sky: Mesh<SphereGeometry, ShaderMaterial> | null = null;
    private clouds: SkyLayer<{
        group: Group;
        update: (dt: number) => void;
    }> | null = null;
    private fireflies: { points: Points; material: ShaderMaterial } | null =
        null;
    private zombie: Mesh | null = null;
    /** Dekor barang dagangan (Tahap H): satu mesh untuk semua ikon. */
    private decor: Mesh | null = null;
    /** Ikon dekor yang barangnya habis (rak mengikuti stok, Beranda). */
    private decorEmpty: ReadonlySet<string> = new Set();
    private zombieFrames: Texture[] = [];
    private missing: string[] = [];
    private readonly critter = new Critter(5);
    private critterMesh: Mesh<PlaneGeometry, MeshLambertMaterial> | null = null;
    private critterShadow: Mesh<PlaneGeometry, MeshBasicMaterial> | null = null;
    /** Tekstur greepy adalah atlas (bukan gumpalan cadangan satu bingkai). */
    private critterAtlas = false;
    /**
     * Ruang terbuka greepy di Beranda (px CSS kanvas, Tahap G2); null = jalur
     * angka delapan di seluruh kanvas (login, lab).
     */
    private critterSpace: CritterSpace | null = null;
    /** Masukan `setCritterSpace` terakhir, supaya pemanggilan sama dilewati. */
    private critterKey = '';
    /**
     * Ruang terbuka Beranda menunggu diukur ulang (Tahap G3): greepy
     * disembunyikan dan jalurnya tidak dihitung sampai `setCritterSpace`.
     */
    private critterHeld = false;
    private critterLabel: string | null = null;

    private qualityMode: QualityMode;
    /** Tingkat mutu yang berlaku (0 penuh … 4 tanpa post-processing). */
    private tier: QualityTier = 0;
    /** Tingkat dipaksa dari lab (null = ikut mode). */
    private forcedTier: QualityTier | null = null;
    private dripLevel: DripLevel;
    private switches: PostSwitches;
    private reducedMotion = false;
    private finePointer = true;
    private motion: MotionSettings = motionSettings(false);
    private visible = true;
    private lost = false;
    private frozen = false;
    /** Peta bayangan perlu digambar ulang (benda diam: tidak tiap bingkai). */
    private shadowsDirty = true;
    private disposed = false;
    private time = 0;
    private flashAt = -Infinity;
    private lastFrameAt = 0;
    private lastGovernorAt = 0;
    private width = 1;
    private height = 1;
    private pixelRatio = 1;
    /** Bingkai pandangan dasar di kanvas; null = seluruh kanvas. */
    private viewFrame: ViewFrame | null = null;

    private constructor(
        renderer: WebGLRenderer,
        private readonly options: HD2DSceneOptions,
    ) {
        this.renderer = renderer;
        this.canvas = renderer.domElement;
        this.qualityMode = options.quality ?? 'otomatis';
        this.tier = this.qualityMode === 'ringan' ? MAX_TIER : 0;
        this.dripLevel = options.drips ?? 'ringan';
        this.switches = { ...(options.post ?? ALL_POST) };
        this.camera = new PerspectiveCamera(
            CAMERA.fov,
            1,
            CAMERA.near,
            CAMERA.far,
        );
        this.camera.position.copy(this.baseCamera);
        this.camera.lookAt(this.baseTarget);
        // Kamera utama melihat semua; kamera pantulan hanya lapisan 0.
        this.camera.layers.enable(LAYER_NO_REFLECTION);
        this.post = new HdPost(renderer, this.scene, this.camera);
        this.post.setSwitches(this.switches);
    }

    /**
     * Membuat adegan di dalam `host`. Melempar galat bila WebGL2 tidak bisa
     * dibuat; pemakai lalu menampilkan latar cadangan.
     */
    static async create(
        host: HTMLElement,
        options: HD2DSceneOptions = {},
    ): Promise<HD2DScene> {
        const renderer = new WebGLRenderer({
            antialias: false,
            alpha: false,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: true,
        });
        renderer.outputColorSpace = SRGBColorSpace;
        renderer.toneMapping = ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.0;
        renderer.shadowMap.enabled = true;
        // PCFSoftShadowMap sudah dihapus di three 0.187; PCF + shadow.radius = lembut.
        renderer.shadowMap.type = PCFShadowMap;
        // Hampir semua benda diam: peta bayangan digambar ulang hanya bila perlu
        // (awal, ganti mutu, bingkai napas zombie), bukan 6 sisi × 2 lampu tiap bingkai.
        renderer.shadowMap.autoUpdate = false;
        renderer.info.autoReset = false;

        const scene = new HD2DScene(renderer, options);

        try {
            await scene.build();
        } catch (error) {
            scene.dispose();
            throw error;
        }

        if (scene.disposed) {
            return scene;
        }

        scene.attach(host);

        return scene;
    }

    // ---- Membangun adegan ------------------------------------------------------

    private async build(): Promise<void> {
        const anisotropy = Math.min(
            4,
            this.renderer.capabilities.getMaxAnisotropy(),
        );
        const [assets, , decor] = await Promise.all([
            loadAssets(this.bag, anisotropy),
            loadReferences().catch(() => undefined),
            buildDecor(
                [this.baseCamera.x, this.baseCamera.y, this.baseCamera.z],
                this.bag,
            ),
        ]);
        this.missing = [...assets.missing, ...decor.missing];
        const dot = softDotTexture(this.bag);
        const scene = this.scene;

        scene.background = new Color(SKY.top);
        scene.fog = new Fog(FOG.color, FOG.near, FOG.far);

        this.sky = buildSky(this.bag);
        scene.add(this.sky);
        scene.add(buildTown(this.bag));
        this.moon = buildMoon(dot, this.bag);
        scene.add(this.moon.group);
        this.stars = buildStars(this.bag);
        scene.add(this.stars.points);
        this.clouds = buildClouds(this.bag);
        scene.add(this.clouds.group);

        // Jalan basah: kilau Phong hanya di texel tepi batu.
        this.cobble = imageLuminance(assets.textures.jalan);
        const ground = buildGround(
            assets.textures.jalan,
            this.cobble,
            this.bag,
        );
        ground.layers.set(LAYER_NO_REFLECTION);
        scene.add(ground);

        // Genangan yang memantulkan langit, lampu, jendela, lapak, dan zombie.
        this.puddles = new Puddles(this.cobble, this.bag);

        for (const mesh of this.puddles.meshes) {
            mesh.layers.set(LAYER_NO_REFLECTION);
            scene.add(mesh);
        }
        // Etalase (Tahap A+): gambar rak ramuan, atau rak dari kode bila gagal dimuat.
        const shopDisplay = assets.missing.includes(SPRITES.etalase.url)
            ? null
            : (assets.sprites.etalase.image as HTMLImageElement);
        const facade = buildFacade(assets.textures, this.bag, shopDisplay);
        scene.add(facade.group);

        // Sehabis hujan: cahaya langit biru-ungu di sisi gelap, kontras dengan
        // kolam cahaya lentera oranye. Cukup terang agar zombie tetap terbaca.
        scene.add(
            new HemisphereLight(AMBIENT.sky, AMBIENT.ground, AMBIENT.intensity),
        );
        const fill = new DirectionalLight(AMBIENT.fill, AMBIENT.fillIntensity);
        fill.position.set(8, 12, 20);
        scene.add(fill);

        // Meja lapak dua lapis: zombie berdiri di antara palang belakang dan meja.
        const stall = buildLayeredSprite(
            assets.sprites[STALL.key],
            STALL,
            STALL_BACK_BAND,
            STALL_BACK_DEPTH,
            this.baseCamera,
            this.bag,
        );
        this.addBillboard(stall.front, dot, true);
        this.addBillboard(stall.back, dot, false);

        // Sprite properti dan lampu jalan.
        for (const placement of PROPS) {
            const mesh = buildSprite(
                assets.sprites[placement.key],
                placement,
                this.bag,
            );

            if (placement.reflect === false) {
                mesh.layers.set(LAYER_NO_REFLECTION);
            }

            this.addBillboard(
                mesh,
                dot,
                placement.y === undefined && placement.contact !== false,
            );
        }

        for (const lamp of LAMPS) {
            this.addBillboard(
                buildSprite(assets.sprites[lamp.key], lamp, this.bag),
                dot,
                true,
            );
            const [x, y, z] = bulbPosition(lamp);
            const light = new PointLight(LAMP_COLOR, LAMP_INTENSITY, 0, 2);
            light.position.set(x, y, z + 0.25);
            light.shadow.mapSize.set(512, 512);
            light.shadow.bias = -0.004;
            light.shadow.normalBias = 0.03;
            light.shadow.radius = 4;
            light.shadow.camera.near = 0.3;
            light.shadow.camera.far = 30;
            const halo = buildHalo(LAMP_HALO_SIZE, HALO_COLOR, dot, this.bag);
            halo.position.set(x, y, z + 0.3);
            scene.add(light, halo);
            this.billboards.push(halo);
            this.lamps.push({
                light,
                halo,
                base: LAMP_INTENSITY,
                seed: lamp.seed,
                castShadow: lamp.castShadow,
            });
        }

        // Lentera dinding di samping pintu: kepala lentera lampu jalan, cahaya
        // kecil tanpa bayangan. Bola lampunya tepat di posisi cahaya.
        const lanternBody = buildCroppedSprite(
            assets.sprites.lampuJalan,
            'lampuJalan',
            LANTERN_ROWS,
            WALL_LANTERN_SCALE,
            facade.lantern
                .clone()
                .setY(
                    facade.lantern.y +
                        ((LAMP_BULB_PX[1] -
                            (LANTERN_ROWS[0] + LANTERN_ROWS[1]) / 2) /
                            TEXELS_PER_UNIT) *
                            WALL_LANTERN_SCALE,
                ),
            this.bag,
        );
        scene.add(lanternBody);
        this.billboards.push(lanternBody);
        const lantern = new PointLight(LAMP_COLOR, LANTERN_INTENSITY, 0, 2);
        lantern.position.copy(facade.lantern).setZ(facade.lantern.z + 0.2);
        const lanternHalo = buildHalo(
            LANTERN_HALO_SIZE,
            HALO_COLOR,
            dot,
            this.bag,
        );
        lanternHalo.position.copy(facade.lantern);
        scene.add(lantern, lanternHalo);
        this.billboards.push(lanternHalo);
        this.lamps.push({
            light: lantern,
            halo: lanternHalo,
            base: LANTERN_INTENSITY,
            seed: 13,
            castShadow: false,
        });

        // Cahaya hangat lapak (tanpa halo: sumbernya tersembunyi di bawah kanopi).
        const stallLight = new PointLight(
            LAMP_COLOR,
            STALL_LIGHT_INTENSITY,
            0,
            2,
        );
        stallLight.position.set(...STALL_LIGHT);
        scene.add(stallLight);
        this.extraLights.push(stallLight);

        // Cahaya "tumpah" di jalan basah: garis kilau memanjang ke arah kamera
        // di bawah tiap lampu jalan, lentera dinding, dan lentera lapak.
        const spills: [number, number, number, Lamp | null][] = [
            ...LAMPS.map((lamp, i): [number, number, number, Lamp | null] => {
                const [x, , z] = bulbPosition(lamp);

                return [x, z + 0.3, 1, this.lamps[i]];
            }),
            [
                facade.lantern.x,
                facade.lantern.z + 0.2,
                0.55,
                this.lamps[LAMPS.length],
            ],
            [STALL_LIGHT[0], STALL.z + 0.45, 0.75, null],
        ];

        for (const [x, z, strength, lamp] of spills) {
            const spill = buildSpill(x, z, this.baseCamera, strength, this.bag);
            spill.layers.set(LAYER_NO_REFLECTION);
            scene.add(spill);
            this.spills.push({ mesh: spill, lamp });
        }

        this.buildZombie(dot);

        // Dekor barang dagangan di meja lapak, peti, tong, dan bangku.
        this.decor = decor.mesh;
        this.applyDecorEmpty();
        scene.add(this.decor);

        // Sehabis hujan (tidak ada hujan turun): tetesan lambat yang menimbulkan
        // riak, percikan kecil, dan titik air bercahaya di sekitar cahaya.
        if (this.puddles) {
            const lights: [number, number, number][] = [
                ...LAMPS.map(
                    (lamp) =>
                        [...bulbPosition(lamp)] as [number, number, number],
                ),
                [facade.lantern.x, facade.lantern.y, facade.lantern.z],
                [...STALL_LIGHT],
            ];
            const glowSpots: [number, number, number][] = [
                ...lights.slice(0, LAMPS.length + 1),
                ...FACADE.windows.map((w): [number, number, number] => [
                    w.x,
                    w.y + w.height / 2,
                    w.front,
                ]),
            ];
            this.weather = new Weather(this.bag, glowSpots, lights);
            this.weather.setLevel(this.dripLevel, 1);

            for (const object of this.weather.objects) {
                scene.add(object);
            }
        }
        // Greepy (Tahap G): satu bidang dengan atlas gerak, sel 44×47 px = 32
        // texel per satuan (sama dengan properti); bingkai dipilih lewat UV,
        // jadi tetap satu draw call. Bayangan lembut lewat bayangan kontak
        // (bukan peta bayangan lampu, agar peta bayangan tidak digambar ulang
        // tiap bingkai).
        const critterTexture = await loadCritterTexture(this.bag);

        if (critterTexture.missing) {
            this.missing.push(critterTexture.missing);
        }

        this.critterAtlas = critterTexture.atlas;

        if (this.critterAtlas) {
            const [cellW, cellH] = CRITTER_SPRITE.cell;
            critterTexture.texture.repeat.set(
                cellW / CRITTER_SPRITE.size[0],
                cellH / CRITTER_SPRITE.size[1],
            );
        }

        const cw = CRITTER_PX[0] / TEXELS_PER_UNIT;
        const ch = CRITTER_PX[1] / TEXELS_PER_UNIT;
        const critterGeometry = this.bag.add(new PlaneGeometry(cw, ch));
        critterGeometry.translate(0, ch / 2, 0);
        this.critterMesh = new Mesh(
            critterGeometry,
            this.bag.add(
                new MeshLambertMaterial({
                    map: critterTexture.texture,
                    alphaTest: 0.5,
                    side: DoubleSide,
                }),
            ),
        );
        this.critterMesh.rotation.order = 'YXZ';
        this.critterMesh.name = 'greepy';
        scene.add(this.critterMesh);
        // Selebar badan (±36 px), bukan selebar sel.
        this.critterShadow = buildContactShadow(
            (36 / TEXELS_PER_UNIT) * 0.9,
            0,
            0,
            dot,
            this.bag,
        ) as Mesh<PlaneGeometry, MeshBasicMaterial>;
        scene.add(this.critterShadow);
        this.updateCritterArea();

        this.fireflies = buildFireflies(this.bag);
        scene.add(this.fireflies.points);

        this.faceCamera();
        this.applyTier();
    }

    private addBillboard(mesh: Mesh, dot: Texture, grounded: boolean): void {
        this.scene.add(mesh);
        this.billboards.push(mesh);

        if (grounded) {
            const width = Math.abs(
                (mesh.geometry as PlaneGeometry).parameters.width,
            );
            this.scene.add(
                buildContactShadow(
                    Math.min(width, 3),
                    mesh.position.x,
                    mesh.position.z,
                    dot,
                    this.bag,
                ),
            );
        }
    }

    /** Zombie dari gambar pemilik: gerak "diam" 2 bingkai yang sudah ada. */
    private buildZombie(dot: Texture): void {
        const character = referenceByKey('zombie');
        const src = referenceMatrix('zombie');

        if (!character || !src) {
            this.missing.push('zombie (gambar pemilik belum termuat)');

            return;
        }

        const size = referenceFrameSize(src);
        this.zombieFrames = Array.from({ length: FRAME_COUNT.diam }, (_, f) =>
            pixelTexture(
                matrixCanvas(
                    transformFrame(src, motionFrame(character, 'diam', f)),
                ),
                this.bag,
            ),
        );

        const unit = ZOMBIE.scale / TEXELS_PER_UNIT;
        const w = size.width * unit;
        const h = size.height * unit;
        const geometry = this.bag.add(new PlaneGeometry(w, h));
        // Titik pijak (kaki) di titik asal.
        geometry.translate(
            w / 2 - (size.footX + 0.5) * unit,
            h / 2 - (size.height - 1 - size.footY) * unit,
            0,
        );
        const material = this.bag.add(
            new MeshLambertMaterial({
                map: this.zombieFrames[0],
                alphaTest: 0.5,
                side: DoubleSide,
            }),
        );
        const zombie = new Mesh(geometry, material);
        zombie.position.set(ZOMBIE.x, ZOMBIE.lift, ZOMBIE.z);
        zombie.castShadow = true;
        zombie.name = 'zombie';
        this.scene.add(zombie);
        this.billboards.push(zombie);
        this.zombie = zombie;
        this.scene.add(
            buildContactShadow(w * 0.7, ZOMBIE.x, ZOMBIE.z, dot, this.bag),
        );
    }

    /** Sprite menghadap kamera (putar sumbu y saja agar tetap tegak). */
    private faceCamera(): void {
        const cam = this.camera.position;

        for (const mesh of this.billboards) {
            mesh.rotation.y = Math.atan2(
                cam.x - mesh.position.x,
                cam.z - mesh.position.z,
            );
        }
    }

    // ---- Memasang ke halaman -------------------------------------------------

    private attach(host: HTMLElement): void {
        this.canvas.style.display = 'block';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.setAttribute('aria-hidden', 'true');
        host.appendChild(this.canvas);

        const onLost = (event: Event) => {
            event.preventDefault();
            this.lost = true;
            this.loop.dispose();
            this.options.onFallback?.('hilang');
        };
        this.canvas.addEventListener('webglcontextlost', onLost);
        this.cleanups.push(() =>
            this.canvas.removeEventListener('webglcontextlost', onLost),
        );

        const resize = new ResizeObserver(([entry]) => {
            this.resize(entry.contentRect.width, entry.contentRect.height);
        });
        resize.observe(host);
        this.cleanups.push(() => resize.disconnect());
        const rect = host.getBoundingClientRect();
        this.resize(rect.width, rect.height);

        const seen = new IntersectionObserver(([entry]) => {
            this.visible = entry.isIntersecting;
        });
        seen.observe(host);
        this.cleanups.push(() => seen.disconnect());

        const onPointer = (event: PointerEvent) => {
            const r = host.getBoundingClientRect();
            this.pointer.x = ((event.clientX - r.left) / r.width) * 2 - 1;
            this.pointer.y = -(((event.clientY - r.top) / r.height) * 2 - 1);
        };
        const onLeave = () => {
            this.pointer.x = 0;
            this.pointer.y = 0;
        };
        window.addEventListener('pointermove', onPointer, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
        this.cleanups.push(() => {
            window.removeEventListener('pointermove', onPointer);
            document.documentElement.removeEventListener(
                'pointerleave',
                onLeave,
            );
        });

        this.watchMedia('(prefers-reduced-motion: reduce)', (matches) => {
            this.reducedMotion = matches;
            this.motion = motionSettings(matches, this.finePointer);
            // Tetesan, percikan, dan riak ikut mati/hidup.
            this.applyTier();
            // Gerak dikurangi: satu bingkai penuh lalu diam; dimatikan: jalan lagi.
            this.loop.setReducedMotion(matches);
        });
        this.watchMedia('(pointer: fine)', (matches) => {
            this.finePointer = matches;
            this.motion = motionSettings(this.reducedMotion, matches);
        });

        this.loop.enable();
    }

    private watchMedia(query: string, apply: (matches: boolean) => void): void {
        if (typeof window.matchMedia !== 'function') {
            return;
        }

        const media = window.matchMedia(query);
        const onChange = () => apply(media.matches);
        apply(media.matches);
        media.addEventListener('change', onChange);
        this.cleanups.push(() => media.removeEventListener('change', onChange));
    }

    resize(width: number, height: number): void {
        if (this.disposed || width <= 0 || height <= 0) {
            return;
        }

        const resized = width !== this.width || height !== this.height;
        this.width = width;
        this.height = height;

        // Beranda: ruang terbuka greepy diukur dalam px kanvas lama, jadi
        // greepy menunggu ruang baru (setCritterSpace) di tempat tersembunyi.
        if (resized) {
            this.holdCritter();
        }

        this.pixelRatio = cappedPixelRatio(window.devicePixelRatio);
        this.renderer.setPixelRatio(this.pixelRatio);
        this.renderer.setSize(width, height, false);
        this.post.setSize(width, height, this.pixelRatio);
        this.puddles?.setSize(width, height, this.pixelRatio);
        this.weather?.setPixelRatio(this.pixelRatio);

        for (const points of [this.stars, this.fireflies]) {
            if (points) {
                points.material.uniforms.pixelRatio.value = this.pixelRatio;
            }
        }

        this.placeView();

        // setSize mengosongkan kanvas: adegan diam digambar ulang satu bingkai.
        this.loop.invalidate();
    }

    /**
     * Atur proyeksi kamera menurut ukuran kanvas dan bingkai pandangan, lalu
     * tata bulan, bintang, dan awan menurut pandangan dasar (aspek bingkai),
     * dari posisi kamera dasar.
     */
    private placeView(): void {
        const frame = this.viewFrame;

        this.camera.clearViewOffset();
        this.camera.aspect = frame
            ? frame.width / frame.height
            : this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.camera.position.copy(this.baseCamera);
        this.camera.lookAt(this.baseTarget);
        this.camera.updateMatrixWorld();
        this.moon?.place(this.camera);
        this.stars?.place(this.camera);
        this.clouds?.place(this.camera);
        this.updateCritterArea();

        if (frame) {
            // Kanvas lebih besar dari bingkai: view offset negatif dan lebih
            // lebar dari "gambar penuh" = pandangan dasar diperkecil ke bingkai.
            // setViewOffset juga mengatur aspek = lebar/tinggi bingkai.
            this.camera.setViewOffset(
                frame.width,
                frame.height,
                -frame.x,
                -frame.y,
                this.width,
                this.height,
            );
        }
    }

    // ---- Bingkai ----------------------------------------------------------------

    private frame(dt: number): void {
        if (this.disposed || this.lost || !this.visible) {
            return;
        }

        const started = performance.now();
        const step = this.frozen ? 0 : dt;
        this.time += step;
        const t = this.time;
        const motion = this.motion;

        // Parallax halus mengikuti kursor (pegas ±0,3 detik).
        const target = parallaxTarget(
            this.pointer.x,
            this.pointer.y,
            motion.parallax,
        );
        this.offset.x = approach(this.offset.x, target.x, dt, 0.3);
        this.offset.y = approach(this.offset.y, target.y, dt, 0.3);
        this.camera.position.set(
            this.baseCamera.x + this.offset.x,
            this.baseCamera.y + this.offset.y,
            this.baseCamera.z,
        );
        this.camera.lookAt(
            this.baseTarget.x + this.offset.x * 0.35,
            this.baseTarget.y + this.offset.y * 0.35,
            this.baseTarget.z,
        );

        // Garis fokus tilt-shift mengikuti meja lapak di layar.
        const ndc = this.focus.clone().project(this.camera);
        this.post.setFocus(focusLine(ndc.y));

        for (const lamp of this.lamps) {
            const k = motion.flicker ? lampFlicker(t, lamp.seed) : 1;
            lamp.light.intensity = lamp.base * k;
            lamp.halo.material.opacity = 0.55 + 0.45 * k;
        }

        // Kilau tumpah ikut berkedip bersama lampunya.
        for (const spill of this.spills) {
            const k = spill.lamp
                ? spill.lamp.light.intensity / spill.lamp.base
                : 1;
            spill.mesh.material.opacity = SPILL.opacity * k;
        }

        if (this.zombie && this.zombieFrames.length > 0) {
            const f = motion.breathing ? frameAt('diam', t) : 0;
            const material = this.zombie.material as MeshLambertMaterial;
            const next = this.zombieFrames[f % this.zombieFrames.length];

            if (material.map !== next) {
                material.map = next;
                // Siluet zombie berubah: bayangannya ikut diperbarui.
                this.shadowsDirty = true;
            }
        }

        if (motion.clouds) {
            this.clouds?.update(step);

            if (this.sky) {
                this.sky.material.uniforms.drift.value = horizonDrift(
                    t,
                    HORIZON_DRIFT_PERIOD,
                );
            }
        }

        if (this.stars) {
            this.stars.material.uniforms.time.value = t;
            this.stars.material.uniforms.twinkle.value = motion.twinkle ? 1 : 0;
        }

        if (this.fireflies) {
            this.fireflies.points.visible = motion.fireflies;
            this.fireflies.material.uniforms.time.value = t;
        }

        this.updateCritter(step);

        const flash =
            flashLevel(t - this.flashAt) *
            FLASH_STRENGTH *
            (this.reducedMotion ? 0.5 : 1);
        this.post.setGrade({ flash, time: t, grain: motion.grain });

        this.renderer.info.reset();

        if (this.shadowsDirty) {
            this.renderer.shadowMap.needsUpdate = true;
            this.shadowsDirty = false;
        }

        // Pantulan genangan (buffer kecil, paling sering tiap 3 bingkai).
        if (this.puddles) {
            this.weather?.update(step, t, this.puddles);
            this.puddles.update(this.renderer, this.scene, this.camera, t);
        }

        if (tierSettings(this.tier).post) {
            this.post.render(dt);
        } else {
            this.renderer.render(this.scene, this.camera);
        }

        const now = performance.now();
        this.stats.push({
            interval: now - this.lastFrameAt,
            cpu: now - started,
        });
        this.lastFrameAt = now;
        this.updateGovernor(now / 1000);
        // Bingkai penuh tergambar (gerak dikurangi: loop berhenti di sini).
        this.loop.rendered();
    }

    /**
     * Greepy: mesin keadaan murni (critter.ts) → sel atlas, posisi, bayangan,
     * percikan. Tingkat mutu 3–4: hanya diam, lari, dan loncat.
     */
    private updateCritter(dt: number): void {
        const mesh = this.critterMesh;

        if (!mesh) {
            return;
        }

        const puddles = this.puddles;
        const { pose, events } = this.critter.update(dt, {
            motion: this.motion.critter,
            lite: this.tier >= 3,
            isWet: (x, z) => puddles?.isWet(x, z) ?? false,
        });
        this.critterLabel = critterLabel(pose);
        mesh.visible = pose.visible;
        mesh.position.set(pose.x, pose.y, pose.z);
        const cam = this.camera.position;
        mesh.rotation.y = Math.atan2(cam.x - pose.x, cam.z - pose.z);
        mesh.scale.set(pose.facing * pose.scaleX, pose.scaleY, 1);

        if (this.critterAtlas && mesh.material.map) {
            const cell = critterCell(pose.row, pose.col);
            mesh.material.map.offset.set(
                cell.x / CRITTER_SPRITE.size[0],
                1 - (cell.y + cell.height) / CRITTER_SPRITE.size[1],
            );
        }

        if (this.critterShadow) {
            const lift = Math.min(1, pose.y / 0.6);
            this.critterShadow.visible = pose.visible;
            this.critterShadow.position.set(pose.x, 0.025, pose.z);
            this.critterShadow.scale.setScalar(1 - lift * 0.45);
            this.critterShadow.material.opacity = 0.5 * (1 - lift * 0.6);
        }

        for (const event of events) {
            if (puddles && this.weather) {
                this.weather.impact(
                    event.x,
                    event.z,
                    this.time,
                    event.strength,
                    puddles,
                );
            }
        }
    }

    private updateGovernor(nowSec: number): void {
        if (
            this.qualityMode !== 'otomatis' ||
            this.forcedTier !== null ||
            nowSec - this.lastGovernorAt < 0.5
        ) {
            return;
        }

        this.lastGovernorAt = nowSec;
        const state = this.ladder.update(nowSec, this.stats);
        this.ladderLocked = state.locked;

        if (state.tier !== this.tier) {
            this.tier = state.tier;
            this.applyTier();
            this.options.onQualityChange?.(state.tier);
        }

        if (state.fallback) {
            this.options.onFallback?.('lambat');
        }
    }

    /**
     * Terapkan tingkat mutu dan pengaturan gerak: bayangan, pantulan, riak,
     * percikan, laju tetesan. Post-processing dibaca tiap bingkai.
     */
    private applyTier(): void {
        const settings = tierSettings(this.tier);

        for (const lamp of this.lamps) {
            lamp.light.castShadow = settings.shadows && lamp.castShadow;
        }

        const ripples = settings.ripples && this.motion.drips;
        this.puddles?.setFlags({
            reflections: settings.reflections,
            ripples,
        });
        this.puddles?.invalidate();
        this.weather?.setLevel(this.dripLevel, settings.dripScale);
        this.weather?.setFlags({
            motion: this.motion.drips,
            splashes: ripples,
        });

        if (this.decor) {
            this.decor.visible = decorVisible(this.tier);
        }

        this.shadowsDirty = true;
    }

    /** Isi buffer indeks dekor yang sama diperbarui (tanpa buffer GPU baru). */
    private applyDecorEmpty(): void {
        const index = this.decor?.geometry.getIndex();

        if (index) {
            (index.array as Uint16Array | Uint32Array).set(
                decorIndex(DECOR, this.decorEmpty),
            );
            index.needsUpdate = true;
        }
    }

    // ---- API untuk halaman --------------------------------------------------------

    /**
     * Mutu: "otomatis" (penjaga mutu, mulai dari penuh), "tinggi" (tingkat 0
     * tetap) atau "ringan" (tingkat 4 tetap). Halaman kasir memakai otomatis
     * tanpa tombol; Tinggi/Ringan hanya untuk lab.
     */
    setQuality(mode: QualityMode): void {
        this.qualityMode = mode;
        this.forcedTier = null;
        this.tier = mode === 'ringan' ? MAX_TIER : 0;
        this.ladder = new QualityLadder(0);
        this.ladderLocked = false;
        this.applyTier();
        this.options.onQualityChange?.(this.tier);
        this.loop.invalidate();
    }

    /** Lab: paksa satu tingkat mutu (0…4) untuk melihat tiap langkah turun. */
    setTier(tier: QualityTier | null): void {
        this.forcedTier = tier;

        if (tier !== null) {
            this.tier = tier;
        } else {
            this.tier = this.qualityMode === 'ringan' ? MAX_TIER : 0;
        }

        this.applyTier();
        this.loop.invalidate();
    }

    /** Tingkat tetesan sehabis hujan: Mati, Ringan (bawaan), Normal. */
    setDrips(level: DripLevel): void {
        this.dripLevel = level;
        this.weather?.setLevel(level, tierSettings(this.tier).dripScale);
    }

    /**
     * Greepy senang: loncat tinggi di tempat lalu berputar. Dipanggil efek
     * transaksi kasir; di lab dipicu tombol "Greepy senang".
     */
    reactToCheckout(): void {
        this.critter.reactToCheckout();
    }

    /** Lab: paksa satu gerak greepy sekarang (lalu kembali acak). */
    forceCritter(motion: CritterMotion, run?: RunLength): void {
        this.critter.force(motion, run);
    }

    /**
     * Rak mengikuti stok (Tahap H): ikon dekor yang barangnya habis
     * dikosongkan (lihat `decorEmptyIcons`). Daftar kosong = semua tampil.
     * Hanya tampilan; datanya dari katalog kasir yang sudah dimuat halaman.
     */
    setDecorEmpty(icons: readonly string[]): void {
        const next = new Set(icons);

        if (
            next.size === this.decorEmpty.size &&
            [...next].every((icon) => this.decorEmpty.has(icon))
        ) {
            return;
        }

        this.decorEmpty = next;
        this.applyDecorEmpty();
        // Gerak dikurangi: adegan diam digambar ulang satu bingkai. Dekor tidak
        // terpantul di genangan, jadi pantulan tidak perlu digambar ulang.
        this.loop.invalidate();
    }

    /**
     * Beranda (Tahap G2): ruang terbuka untuk greepy (px CSS kanvas: isi
     * halaman, dikurangi panel kerja dan dialog penjaga) dan calon bingkai
     * pandangan, urut dari yang paling disukai (null = seluruh kanvas). Adegan
     * memakai calon pertama yang memberi greepy lintasan cukup
     * (`pickCritterFrame`), lalu jalur lantai terpanjang di ruang itu
     * (`critterRoute`); tanpa lintasan yang cukup greepy disembunyikan.
     * Mengembalikan bingkai yang dipakai. `space` null = jalur angka delapan
     * di seluruh kanvas.
     */
    setCritterSpace(
        space: CritterSpace | null,
        frames: readonly (ViewFrame | null)[] = [this.viewFrame],
    ): ViewFrame | null {
        const round = (r: {
            left: number;
            top: number;
            right: number;
            bottom: number;
        }) => ({
            left: Math.round(r.left),
            top: Math.round(r.top),
            right: Math.round(r.right),
            bottom: Math.round(r.bottom),
        });
        const next =
            space &&
            [space.bounds, ...space.blocked].every((r) =>
                [r.left, r.top, r.right, r.bottom].every(Number.isFinite),
            )
                ? {
                      bounds: round(space.bounds),
                      blocked: space.blocked.map(round),
                  }
                : null;
        const options = frames.length > 0 ? frames : [null];
        const key = JSON.stringify([next, options, this.width, this.height]);

        if (this.disposed || key === this.critterKey) {
            return this.viewFrame;
        }

        this.critterKey = key;
        this.critterSpace = next;
        this.critterHeld = false;
        let index = 0;

        if (next && options.length > 1) {
            const whole = {
                x: 0,
                y: 0,
                width: this.width,
                height: this.height,
            };
            index = pickCritterFrame(
                options.map((f) => f ?? whole),
                next,
            ).index;
        }

        const before = this.viewFrame;
        this.setViewFrame(options[index]);

        // setViewFrame menghitung ulang jalur bila bingkainya berubah.
        if (this.viewFrame === before) {
            this.updateCritterArea();
        }

        this.loop.invalidate();

        return this.viewFrame;
    }

    /**
     * Beranda (Tahap G3): tata letak sedang berubah (jendela ditarik, menu
     * beranimasi), jadi jalur greepy yang lama tidak sah lagi. Greepy
     * disembunyikan dan jalurnya tidak dihitung sampai `setCritterSpace`
     * berikutnya (selalu dihitung ulang), lalu mulai lagi di jalur baru.
     * Gerak dikurangi: satu bingkai diam digambar ulang tanpa greepy. Login
     * dan lab (tanpa ruang terbuka): tidak berpengaruh.
     */
    holdCritter(): void {
        if (this.disposed || !this.critterSpace || this.critterHeld) {
            return;
        }

        this.critterHeld = true;
        this.critterKey = '';
        this.critter.setPath(null);
        this.loop.invalidate();
    }

    /**
     * Hitung ulang jalur greepy (ukuran, bingkai, ruang terbuka): jalur lantai
     * di Beranda, potongan angka delapan yang terlihat di tempat lain.
     */
    private updateCritterArea(): void {
        const frame = this.viewFrame ?? {
            x: 0,
            y: 0,
            width: this.width,
            height: this.height,
        };

        if (this.critterSpace) {
            if (this.critterHeld) {
                return;
            }

            const route = critterRoute(frame, this.critterSpace);
            this.critter.setPath(route?.path ?? null, route?.flags ?? null);

            return;
        }

        // Login dan lab: potongan angka delapan yang terlihat utuh dan tidak
        // menembus tapak properti (Tahap H).
        this.critter.setArea(
            critterVisibility(CRITTER_LOOP.points, frame, {
                left: 0,
                top: 0,
                right: this.width,
                bottom: this.height,
            }).map((visible, i) => visible && LOOP_CLEAR[i]),
        );
    }

    setPostSwitches(switches: PostSwitches): void {
        this.switches = { ...switches };
        this.post.setSwitches(this.switches);
        this.loop.invalidate();
    }

    /**
     * Gambar pandangan dasar kamera di kotak `frame` kanvas (px CSS), lewat
     * view offset: perspektif, cahaya, dan pantulan tetap. Kotak yang lebih
     * kecil dari kanvas memperkecil adegan (zoom keluar) dan di luarnya adegan
     * berlanjut; x negatif menggeser gambar ke kiri (Tahap B5, misalnya agar
     * lapak tidak tertutup panel). Kasir di Beranda (7 Des 2026): seluruh
     * toko di pita atas, lantai berlanjut di belakang kotak kerja. null =
     * seluruh kanvas (bawaan).
     */
    setViewFrame(frame: ViewFrame | null): void {
        const values = frame && [frame.x, frame.y, frame.width, frame.height];
        const next =
            frame &&
            values?.every(Number.isFinite) &&
            frame.width >= 1 &&
            frame.height >= 1
                ? {
                      x: Math.round(frame.x),
                      y: Math.round(frame.y),
                      width: Math.round(frame.width),
                      height: Math.round(frame.height),
                  }
                : null;
        const prev = this.viewFrame;
        const same =
            next === null || prev === null
                ? next === prev
                : next.x === prev.x &&
                  next.y === prev.y &&
                  next.width === prev.width &&
                  next.height === prev.height;

        if (this.disposed || same) {
            return;
        }

        this.viewFrame = next;
        this.placeView();
        this.puddles?.invalidate();
        this.loop.invalidate();
    }

    /** Hentikan waktu adegan (untuk tangkapan layar dan pembanding). */
    setFrozen(frozen: boolean): void {
        this.frozen = frozen;
    }

    /** Kilatan hangat singkat (dipakai saat transaksi selesai di B4). */
    flash(): void {
        this.flashAt = this.time;
    }

    getStats(): HD2DStats {
        const info = this.renderer.info;

        return {
            fps: this.stats.fps(),
            cpuP50: this.stats.cpu(50),
            cpuP90: this.stats.cpu(90),
            drawCalls: info.render.calls,
            triangles: info.render.triangles,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
            pixelRatio: this.pixelRatio,
            width: Math.round(this.width * this.pixelRatio),
            height: Math.round(this.height * this.pixelRatio),
            tier: this.tier,
            qualityMode: this.qualityMode,
            locked: this.ladderLocked,
            drips: this.dripLevel,
            fallingDrops: this.weather?.activeDrops ?? 0,
            ripples: this.puddles?.ripples.active(this.time) ?? 0,
            critter: this.critterLabel,
            reducedMotion: this.reducedMotion,
            loopRunning: this.loop.running,
            missingAssets: [...this.missing],
        };
    }

    /**
     * Buang semuanya. Mengembalikan sisa geometri dan tekstur di GPU setelah
     * pembuangan (harus 0) untuk uji pasang/lepas di lab.
     */
    dispose(): { geometries: number; textures: number } {
        if (this.disposed) {
            return { geometries: 0, textures: 0 };
        }

        this.disposed = true;
        this.loop.dispose();

        for (const cleanup of this.cleanups.splice(0)) {
            cleanup();
        }

        for (const lamp of this.lamps) {
            lamp.light.dispose();
        }

        for (const light of this.extraLights) {
            light.dispose();
        }

        this.post.dispose();
        this.bag.dispose();
        this.scene.clear();
        const left = {
            geometries: this.renderer.info.memory.geometries,
            textures: this.renderer.info.memory.textures,
        };
        this.renderer.dispose();

        // Konteks yang sudah hilang tidak perlu (dan tidak bisa) dilepas lagi.
        if (!this.lost) {
            this.renderer.forceContextLoss();
        }
        this.canvas.remove();

        return left;
    }
}

/** Nama gerak greepy untuk HUD lab. */
function critterLabel(pose: CritterPose): string {
    if (!pose.visible) {
        return 'tersembunyi';
    }

    return pose.run ? `${pose.state} ${pose.run}` : pose.state;
}
