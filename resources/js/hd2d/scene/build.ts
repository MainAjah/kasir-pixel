/**
 * Pembangun objek three.js untuk adegan HD-2D (Tahap B2). Setiap geometri,
 * material, dan tekstur dicatat di `Bag` agar `dispose()` adegan lengkap.
 */
import {
    AdditiveBlending,
    BackSide,
    BoxGeometry,
    BufferGeometry,
    CanvasTexture,
    Color,
    DoubleSide,
    Float32BufferAttribute,
    Group,
    LinearFilter,
    LinearMipmapLinearFilter,
    Mesh,
    MeshBasicMaterial,
    MeshLambertMaterial,
    MeshPhongMaterial,
    NearestFilter,
    NoColorSpace,
    PlaneGeometry,
    Points,
    RepeatWrapping,
    SRGBColorSpace,
    ShaderMaterial,
    SphereGeometry,
    Texture,
    Vector3,
} from 'three';
import type { PerspectiveCamera } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintMatrix } from '@/diorama/sprites/sprite-cache';
import type { PixelMatrix } from '@/diorama/sprites/pixels';
import {
    CRITTER_SPRITE,
    SPRITES,
    TEXTURES,
    fallbackCritter,
    fallbackSprite,
    fallbackTexture,
} from './assets';
import type { SpriteKey, TextureKey } from './assets';
import {
    DECOR,
    DECOR_ICON_PX,
    decorAtlasLayout,
    decorGeometry,
    decorIconUrl,
    decorIcons,
    decorIndex,
} from './decor';
import {
    FACADE,
    GROUND,
    LAYER_NO_REFLECTION,
    TEXELS_PER_UNIT,
    WINDOW_GLOW,
    spriteWorldSize,
} from './layout';
import type { Placement, Vec3 } from './layout';
import { seededRandom } from './logic';
import { CLOUD, SKY, SPILL, WET_STREET } from './palette';
import {
    cloudStripMatrix,
    edgeMask,
    moonMatrix,
    shopWindowMatrix,
    spillStreakMatrix,
    starPoints,
    townMatrices,
} from './pixel-art';
import { FIREFLY_SHADER, SKY_SHADER, STAR_SHADER } from './shaders';

type Disposable = { dispose(): void };

/** Kumpulan sumber daya GPU yang harus dibuang bersama adegan. */
export class Bag {
    private items: Disposable[] = [];

    add<T extends Disposable>(item: T): T {
        this.items.push(item);

        return item;
    }

    get size(): number {
        return this.items.length;
    }

    dispose(): void {
        for (const item of this.items.splice(0)) {
            item.dispose();
        }
    }
}

// ---- Tekstur ------------------------------------------------------------------

export function matrixCanvas(m: PixelMatrix): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = m.width;
    canvas.height = m.height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
        paintMatrix(ctx, m);
    }

    return canvas;
}

/**
 * Tekstur piksel: diperbesar nearest (piksel tetap tajam). Permukaan berulang
 * memakai mipmap saat mengecil agar jalan jauh tidak berkilau.
 */
export function pixelTexture(
    source: HTMLCanvasElement | HTMLImageElement,
    bag: Bag,
    options: { repeat?: boolean; mipmaps?: boolean; anisotropy?: number } = {},
): Texture {
    const texture = bag.add(
        source instanceof HTMLCanvasElement
            ? new CanvasTexture(source)
            : new Texture(source),
    );
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = NearestFilter;

    if (options.mipmaps) {
        texture.minFilter = LinearMipmapLinearFilter;
        texture.generateMipmaps = true;
        texture.anisotropy = options.anisotropy ?? 1;
    } else {
        texture.minFilter = NearestFilter;
        texture.generateMipmaps = false;
    }

    if (options.repeat) {
        texture.wrapS = RepeatWrapping;
        texture.wrapT = RepeatWrapping;
    }

    texture.needsUpdate = true;

    return texture;
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = url;
    });
}

export type LoadedAssets = {
    textures: Record<TextureKey, Texture>;
    sprites: Record<SpriteKey, Texture>;
    /** Url yang gagal dimuat dan diganti cadangan dari kode. */
    missing: string[];
};

export async function loadAssets(
    bag: Bag,
    anisotropy: number,
): Promise<LoadedAssets> {
    const missing: string[] = [];
    const textureKeys = Object.keys(TEXTURES) as TextureKey[];
    const spriteKeys = Object.keys(SPRITES) as SpriteKey[];

    const [textureImages, spriteImages] = await Promise.all([
        Promise.all(textureKeys.map((k) => loadImage(TEXTURES[k].url))),
        Promise.all(spriteKeys.map((k) => loadImage(SPRITES[k].url))),
    ]);

    const textures = {} as Record<TextureKey, Texture>;
    textureKeys.forEach((key, i) => {
        const image = textureImages[i];

        if (!image) {
            missing.push(TEXTURES[key].url);
        }

        textures[key] = pixelTexture(
            image ?? matrixCanvas(fallbackTexture(key)),
            bag,
            { repeat: true, mipmaps: true, anisotropy },
        );
    });

    const sprites = {} as Record<SpriteKey, Texture>;
    spriteKeys.forEach((key, i) => {
        const image = spriteImages[i];

        if (!image) {
            missing.push(SPRITES[key].url);
        }

        sprites[key] = pixelTexture(
            image ?? matrixCanvas(fallbackSprite(key)),
            bag,
        );
    });

    return { textures, sprites, missing };
}

/**
 * Atlas gerak greepy (satu tekstur untuk semua bingkai: sel dipilih lewat
 * offset/repeat UV, tanpa draw call tambahan). Bila gagal dimuat, gumpalan
 * hijau dari kode (satu bingkai, `atlas: false`); `missing` berisi url yang
 * gagal.
 */
export async function loadCritterTexture(
    bag: Bag,
): Promise<{ texture: Texture; missing: string | null; atlas: boolean }> {
    const image = await loadImage(CRITTER_SPRITE.url);

    return {
        texture: pixelTexture(image ?? matrixCanvas(fallbackCritter()), bag),
        missing: image ? null : CRITTER_SPRITE.url,
        atlas: image !== null,
    };
}

/** Gradasi bulat halus (halo lampu, bayangan kontak). Bukan piksel: ini cahaya. */
export function softDotTexture(bag: Bag): Texture {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
    }

    const texture = bag.add(new CanvasTexture(canvas));
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.generateMipmaps = false;

    return texture;
}

// ---- Geometri --------------------------------------------------------------------

/** Bidang dengan UV diulang per `tile` satuan (tekstur 256 px = 8 satuan). */
function tiledPlane(
    width: number,
    height: number,
    tileW: number,
    tileH: number,
    bag: Bag,
): PlaneGeometry {
    const geometry = bag.add(new PlaneGeometry(width, height));
    const uv = geometry.getAttribute('uv');

    for (let i = 0; i < uv.count; i++) {
        uv.setXY(
            i,
            (uv.getX(i) * width) / tileW,
            (uv.getY(i) * height) / tileH,
        );
    }

    return geometry;
}

const TILE = 256 / TEXELS_PER_UNIT;
/** Ubin plester (Tahap A+: tidak persegi, lihat TEXTURES.dinding.size). */
const WALL_TILE_W = TEXTURES.dinding.size[0] / TEXELS_PER_UNIT;
const WALL_TILE_H = TEXTURES.dinding.size[1] / TEXELS_PER_UNIT;

// ---- Jalan ---------------------------------------------------------------------

/** Kecerahan tiap texel gambar (0…1), untuk peta kilau dan bentuk genangan. */
export type Luminance = { width: number; height: number; values: Float32Array };

export function imageLuminance(texture: Texture): Luminance | null {
    const source = texture.image as HTMLImageElement | HTMLCanvasElement;
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
        return null;
    }

    ctx.drawImage(source, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const values = new Float32Array(canvas.width * canvas.height);

    for (let i = 0; i < values.length; i++) {
        values[i] =
            (0.2126 * data[i * 4] +
                0.7152 * data[i * 4 + 1] +
                0.0722 * data[i * 4 + 2]) /
            255;
    }

    return { width: canvas.width, height: canvas.height, values };
}

/**
 * Jalan basah (Tahap B2b): batu lebih gelap kebiruan, kilau Phong hanya di
 * texel tepi batu (peta kilau dari tepi tekstur), sehingga kilau lampu di
 * jalan tetap berupa piksel, bukan bercak halus 3D.
 */
export function buildGround(
    texture: Texture,
    luminance: Luminance | null,
    bag: Bag,
): Mesh {
    const width = GROUND.x1 - GROUND.x0;
    const depth = GROUND.z1 - GROUND.z0;
    let specularMap: Texture | null = null;

    if (luminance) {
        const mask = edgeMask(
            luminance.values,
            luminance.width,
            luminance.height,
        );
        const canvas = document.createElement('canvas');
        canvas.width = luminance.width;
        canvas.height = luminance.height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            const image = ctx.createImageData(canvas.width, canvas.height);

            for (let i = 0; i < mask.length; i++) {
                image.data.set([mask[i], mask[i], mask[i], 255], i * 4);
            }

            ctx.putImageData(image, 0, 0);
            specularMap = pixelTexture(canvas, bag, {
                repeat: true,
                mipmaps: true,
            });
            // Peta kilau berisi data, bukan warna.
            specularMap.colorSpace = NoColorSpace;
        }
    }

    const mesh = new Mesh(
        tiledPlane(width, depth, TILE, TILE, bag),
        bag.add(
            new MeshPhongMaterial({
                map: texture,
                color: WET_STREET.tint,
                specular: WET_STREET.specular,
                shininess: WET_STREET.shininess,
                specularMap,
            }),
        ),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(
        (GROUND.x0 + GROUND.x1) / 2,
        0,
        (GROUND.z0 + GROUND.z1) / 2,
    );
    mesh.receiveShadow = true;

    return mesh;
}

/**
 * Garis kilau cahaya tumpah di jalan basah (Tahap B2b): bidang aditif rebah
 * di jalan, mulai dari kaki sumber cahaya memanjang ke arah kamera, seperti
 * pantulan lampu di aspal basah. Tekstur 32 texel per satuan (piksel seragam).
 */
export function buildSpill(
    x: number,
    z: number,
    camera: Vector3,
    strength: number,
    bag: Bag,
): Mesh<PlaneGeometry, MeshBasicMaterial> {
    const widthPx = 22;
    const lengthPx = 134;
    const width = widthPx / TEXELS_PER_UNIT;
    const length = lengthPx / TEXELS_PER_UNIT;
    const geometry = bag.add(new PlaneGeometry(width, length));
    // Rebah di jalan, ujung "atas" tekstur di kaki lampu, ekor ke arah kamera.
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, 0, length / 2);
    const mesh = new Mesh(
        geometry,
        bag.add(
            new MeshBasicMaterial({
                map: pixelTexture(
                    matrixCanvas(spillStreakMatrix(widthPx, lengthPx)),
                    bag,
                ),
                color: new Color(
                    SPILL.color[0] * strength,
                    SPILL.color[1] * strength,
                    SPILL.color[2] * strength,
                ),
                transparent: true,
                opacity: SPILL.opacity,
                blending: AdditiveBlending,
                depthWrite: false,
                fog: false,
            }),
        ),
    );
    mesh.position.set(x, 0.015, z);
    mesh.rotation.y = Math.atan2(camera.x - x, camera.z - z);

    return mesh;
}

// ---- Fasad toko -----------------------------------------------------------------

export type FacadeParts = {
    group: Group;
    /** Material kaca menyala (warna di atas 1,0) untuk lab. */
    glass: MeshBasicMaterial[];
    /** Posisi lentera dinding (dunia). */
    lantern: Vector3;
};

/**
 * Isi jendela toko (Tahap A+): sprite etalase (rak ramuan) di atas latar
 * ruangan hangat, 32 texel per satuan, rata tengah dan rata bawah. Tanpa
 * gambar (gagal dimuat), rak sederhana dari kode seperti sebelumnya.
 */
export function shopDisplayCanvas(
    display: HTMLImageElement | null,
    width: number,
    height: number,
): HTMLCanvasElement {
    if (!display) {
        return matrixCanvas(shopWindowMatrix());
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * TEXELS_PER_UNIT);
    canvas.height = Math.round(height * TEXELS_PER_UNIT);
    const ctx = canvas.getContext('2d');

    if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = SHOP_INTERIOR;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(
            display,
            Math.floor((canvas.width - display.width) / 2),
            canvas.height - display.height,
        );
    }

    return canvas;
}

/** Warna ruangan di balik etalase (cahaya lampu toko). */
const SHOP_INTERIOR = '#f0b45e';
/** Pengali warna etalase (linear): hangat, sedikit di atas 1 agar ikut bloom. */
const SHOP_DISPLAY_TINT = [1.05, 0.82, 0.6] as const;

export function buildFacade(
    textures: Record<TextureKey, Texture>,
    bag: Bag,
    /** Gambar etalase (Tahap A+); null = rak dari kode. */
    shopDisplay: HTMLImageElement | null = null,
): FacadeParts {
    const group = new Group();
    const plaster = bag.add(new MeshLambertMaterial({ map: textures.dinding }));
    const roof = bag.add(
        new MeshLambertMaterial({ map: textures.atap, side: DoubleSide }),
    );
    const wood = bag.add(
        new MeshLambertMaterial({ map: textures.kayu, color: '#c9a58a' }),
    );
    const darkWood = bag.add(new MeshLambertMaterial({ color: '#3a2418' }));
    const glass: MeshBasicMaterial[] = [];
    const wallW = WALL_TILE_W;
    const wallH = WALL_TILE_H;
    // Bagian sebahan digabung menjadi satu geometri per bahan (Tahap B2b):
    // fasad dari ±45 draw call menjadi ±9, memberi ruang untuk pantulan dan tetesan.
    const plasterParts: BufferGeometry[] = [];
    const roofParts: BufferGeometry[] = [];
    const woodParts: BufferGeometry[] = [];
    const darkParts: BufferGeometry[] = [];
    const box = (
        list: BufferGeometry[],
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
        z: number,
    ) => list.push(new BoxGeometry(w, h, d).translate(x, y, z));

    for (const v of FACADE.volumes) {
        const width = v.x1 - v.x0;
        const cx = (v.x0 + v.x1) / 2;

        // Dinding depan bertekstur plester + balok.
        const front = new PlaneGeometry(width, v.height);
        scaleUv(front, width / wallW, v.height / wallH);
        front.translate(cx, v.height / 2, v.front);
        plasterParts.push(front);

        // Sisi kanan (terlihat untuk bangunan utama karena sayap mundur).
        const side = new PlaneGeometry(v.depth, v.height);
        scaleUv(side, v.depth / wallW, v.height / wallH);
        side.rotateY(Math.PI / 2);
        side.translate(v.x1, v.height / 2, v.front - v.depth / 2);
        plasterParts.push(side);

        // Segitiga gunungan di atas sisi kanan.
        const back = v.front - v.depth;
        const mid = v.front - v.depth / 2;
        plasterParts.push(
            rawQuad(
                [
                    [v.x1, v.height, v.front],
                    [v.x1, v.height, back],
                    [v.x1, v.ridge, mid],
                    [v.x1, v.ridge, mid],
                ],
                [
                    [0, 0],
                    [v.depth / wallW, 0],
                    [v.depth / 2 / wallW, (v.ridge - v.height) / wallH],
                    [v.depth / 2 / wallW, (v.ridge - v.height) / wallH],
                ],
            ),
        );

        // Atap depan miring dari lisplang ke bubungan.
        const o = FACADE.roof.overhang;
        const slope = Math.hypot(v.ridge - v.height, v.depth / 2 + o);
        roofParts.push(
            rawQuad(
                [
                    [v.x0 - o, v.height - 0.15, v.front + o],
                    [v.x1 + o, v.height - 0.15, v.front + o],
                    [v.x1 + o, v.ridge, mid],
                    [v.x0 - o, v.ridge, mid],
                ],
                [
                    [0, 0],
                    [(width + 2 * o) / TILE, 0],
                    [(width + 2 * o) / TILE, slope / TILE],
                    [0, slope / TILE],
                ],
            ),
        );

        // Alas papan kayu, balok tengah, dan tiang sudut.
        box(
            woodParts,
            width,
            FACADE.plinth,
            0.2,
            cx,
            FACADE.plinth / 2,
            v.front + 0.1,
        );

        if (v.height > FACADE.beltY + 1) {
            box(
                darkParts,
                width + 0.2,
                0.32,
                0.24,
                cx,
                FACADE.beltY,
                v.front + 0.12,
            );
        }

        for (const px of [v.x0 + 0.15, v.x1 - 0.15]) {
            box(
                darkParts,
                0.3,
                v.height,
                0.26,
                px,
                v.height / 2,
                v.front + 0.13,
            );
        }
    }

    // Pintu kayu berbingkai.
    const main = FACADE.volumes[0];
    const door = new Mesh(
        tiledPlane(
            FACADE.door.width,
            FACADE.door.height,
            TILE / 2,
            TILE / 2,
            bag,
        ),
        bag.add(
            new MeshLambertMaterial({ map: textures.kayu, color: '#8f6a52' }),
        ),
    );
    door.position.set(FACADE.door.x, FACADE.door.height / 2, main.front + 0.03);
    group.add(door);
    addFrame(
        darkParts,
        FACADE.door.x,
        0,
        FACADE.door.width,
        FACADE.door.height,
        main.front,
    );

    // Jendela menyala: MeshBasicMaterial dengan warna di atas 1,0 (bukan emissive).
    const shopWindow = FACADE.windows.find((w) => w.shop);
    const shopTexture = pixelTexture(
        shopDisplayCanvas(
            shopDisplay,
            shopWindow?.width ?? 4.6,
            shopWindow?.height ?? 2.6,
        ),
        bag,
    );

    for (const w of FACADE.windows) {
        const color = new Color(
            WINDOW_GLOW[0] * w.glow,
            WINDOW_GLOW[1] * w.glow,
            WINDOW_GLOW[2] * w.glow,
        );
        const material = bag.add(
            new MeshBasicMaterial(
                w.shop
                    ? {
                          map: shopTexture,
                          // Rak etalase berwarna asli: hanya dihangatkan sedikit.
                          color: shopDisplay
                              ? new Color(...SHOP_DISPLAY_TINT)
                              : color.multiplyScalar(0.62),
                      }
                    : { color },
            ),
        );
        glass.push(material);
        const pane = new Mesh(
            bag.add(new PlaneGeometry(w.width, w.height)),
            material,
        );
        pane.position.set(w.x, w.y + w.height / 2, w.front + 0.02);
        group.add(pane);
        addFrame(darkParts, w.x, w.y, w.width, w.height, w.front);

        // Kusen silang.
        const bar = 0.09;
        box(
            darkParts,
            bar,
            w.height,
            0.08,
            w.x,
            w.y + w.height / 2,
            w.front + 0.06,
        );
        box(
            darkParts,
            w.width,
            bar,
            0.08,
            w.x,
            w.y + w.height * (w.shop ? 0.72 : 0.5),
            w.front + 0.06,
        );

        // Ambang jendela.
        box(
            darkParts,
            w.width + 0.4,
            0.14,
            0.35,
            w.x,
            w.y - 0.07,
            w.front + 0.17,
        );
    }

    const merged = (
        parts: BufferGeometry[],
        material: MeshLambertMaterial,
        shadows: boolean,
    ) => {
        const geometry = bag.add(mergeGeometries(parts));

        for (const part of parts) {
            part.dispose();
        }

        const mesh = new Mesh(geometry, material);
        mesh.castShadow = shadows;
        mesh.receiveShadow = true;
        group.add(mesh);
    };
    merged(plasterParts, plaster, false);
    merged(roofParts, roof, true);
    merged(woodParts, wood, false);
    merged(darkParts, darkWood, true);

    const lantern = new Vector3(
        FACADE.wallLantern.x,
        FACADE.wallLantern.y,
        main.front + 0.35,
    );

    return { group, glass, lantern };
}

/** Bingkai atas, kiri, kanan (kayu gelap) untuk pintu dan jendela. */
function addFrame(
    parts: BufferGeometry[],
    x: number,
    y: number,
    width: number,
    height: number,
    front: number,
): void {
    const t = 0.16;
    const z = front + 0.08;
    const frame: [number, number, number, number][] = [
        [x, y + height + t / 2, width + 2 * t, t],
        [x - width / 2 - t / 2, y + height / 2, t, height],
        [x + width / 2 + t / 2, y + height / 2, t, height],
    ];

    for (const [px, py, w, h] of frame) {
        parts.push(new BoxGeometry(w, h, 0.16).translate(px, py, z));
    }
}

/** Kalikan UV geometri (agar tekstur berulang per ukuran dunia). */
function scaleUv(geometry: BufferGeometry, su: number, sv: number): void {
    const uv = geometry.getAttribute('uv');

    for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    }
}

/** Segi empat tanpa pencatatan (untuk digabung); urut kiri-bawah berlawanan jam. */
function rawQuad(
    points: readonly (readonly [number, number, number])[],
    uvs: readonly (readonly [number, number])[],
): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
        'position',
        new Float32BufferAttribute(points.flat(), 3),
    );
    geometry.setAttribute('uv', new Float32BufferAttribute(uvs.flat(), 2));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();

    return geometry;
}

// ---- Sprite (properti, lampu, meja lapak) ------------------------------------------

/**
 * Sprite tegak berpijak di tanah (titik asal di tengah bawah). alphaTest 0,5:
 * tepi tegas, dan three otomatis memakai peta + alphaTest untuk bayangannya
 * sehingga bayangan mengikuti bentuk sprite.
 */
export function buildSprite(
    texture: Texture,
    placement: Placement,
    bag: Bag,
): Mesh {
    const [w, h] = spriteWorldSize(placement.key, placement.scale);
    const geometry = bag.add(new PlaneGeometry(w, h));
    geometry.translate(0, h / 2, 0);
    const mesh = new Mesh(
        geometry,
        bag.add(
            new MeshLambertMaterial({
                map: texture,
                alphaTest: 0.5,
                side: DoubleSide,
            }),
        ),
    );
    mesh.position.set(placement.x, placement.y ?? 0, placement.z);
    mesh.scale.x = placement.flip ? -1 : 1;
    mesh.castShadow = !!placement.shadow;
    mesh.receiveShadow = true;
    mesh.name = placement.id;

    return mesh;
}

/**
 * Meja lapak dua lapis agar zombie bisa berdiri di dalamnya: pita baris
 * `band` (palang belakang, botol, peti) dipindah ke lapisan belakang, sisanya
 * (kanopi, badan meja) tetap di depan. Lapisan belakang digeser menjauh
 * sepanjang sinar dari kamera dan diperbesar sebanding, sehingga di layar
 * kedua lapis tetap menyambung tepat.
 */
export function buildLayeredSprite(
    texture: Texture,
    placement: Placement,
    band: readonly [number, number],
    depth: number,
    camera: Vector3,
    bag: Bag,
): { front: Mesh; back: Mesh } {
    const source = texture.image as HTMLImageElement | HTMLCanvasElement;
    const w = source.width;
    const h = source.height;
    const fileH = SPRITES[placement.key].size[1];
    const y0 = Math.round((band[0] / fileH) * h);
    const y1 = Math.round((band[1] / fileH) * h);
    const layer = (draw: (ctx: CanvasRenderingContext2D) => void) => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            ctx.imageSmoothingEnabled = false;
            draw(ctx);
        }

        return pixelTexture(canvas, bag);
    };
    const frontTexture = layer((ctx) => {
        ctx.drawImage(source, 0, 0);
        ctx.clearRect(0, y0, w, y1 - y0);
    });
    const backTexture = layer((ctx) =>
        ctx.drawImage(source, 0, y0, w, y1 - y0, 0, y0, w, y1 - y0),
    );

    const front = buildSprite(frontTexture, placement, bag);
    const back = buildSprite(
        backTexture,
        { ...placement, id: `${placement.id}-belakang` },
        bag,
    );
    const toPlane = back.position.clone().sub(camera);
    const k = 1 + depth / toPlane.length();
    back.position.copy(camera).add(toPlane.multiplyScalar(k));
    back.scale.multiplyScalar(k);

    return { front, back };
}

/**
 * Potongan baris sprite sebagai benda sendiri, berpusat di `center`. Dipakai
 * untuk lentera dinding: kepala lentera dari sprite lampu jalan yang sama
 * (aset Tahap A, tidak ada gambar baru).
 */
export function buildCroppedSprite(
    texture: Texture,
    key: SpriteKey,
    rows: readonly [number, number],
    scale: number,
    center: Vector3,
    bag: Bag,
): Mesh {
    const source = texture.image as HTMLImageElement | HTMLCanvasElement;
    const fileH = SPRITES[key].size[1];
    const y0 = Math.round((rows[0] / fileH) * source.height);
    const y1 = Math.round((rows[1] / fileH) * source.height);
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = y1 - y0;
    const ctx = canvas.getContext('2d');

    if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            source,
            0,
            y0,
            source.width,
            y1 - y0,
            0,
            0,
            source.width,
            y1 - y0,
        );
    }

    const unit = scale / TEXELS_PER_UNIT;
    const mesh = new Mesh(
        bag.add(
            new PlaneGeometry(
                SPRITES[key].size[0] * unit,
                (rows[1] - rows[0]) * unit,
            ),
        ),
        bag.add(
            new MeshLambertMaterial({
                map: pixelTexture(canvas, bag),
                alphaTest: 0.5,
                side: DoubleSide,
            }),
        ),
    );
    mesh.position.copy(center);

    return mesh;
}

/**
 * Dekor barang dagangan (Tahap H, lihat decor.ts): ikon HD-2D yang dipakai
 * digambar ke satu atlas kanvas (satu tekstur), lalu semua persegi digabung
 * jadi satu mesh (satu draw call). Tidak berbayangan dan tidak dipantulkan
 * genangan, jadi tidak menambah draw call di peta bayangan atau pantulan.
 * Ikon yang gagal dimuat dibiarkan kosong di atlas (persegi tak terlihat).
 */
export async function buildDecor(
    camera: Vec3,
    bag: Bag,
): Promise<{ mesh: Mesh; missing: string[] }> {
    const icons = decorIcons(DECOR);
    const images = await Promise.all(
        icons.map((icon) => loadImage(decorIconUrl(icon))),
    );
    const atlas = decorAtlasLayout(icons);
    const canvas = document.createElement('canvas');
    canvas.width = atlas.width;
    canvas.height = atlas.height;
    const ctx = canvas.getContext('2d');
    const missing: string[] = [];

    icons.forEach((icon, i) => {
        const image = images[i];

        if (!image) {
            missing.push(decorIconUrl(icon));

            return;
        }

        if (ctx) {
            ctx.imageSmoothingEnabled = false;
            const cell = atlas.cells[icon];
            ctx.drawImage(image, cell.x, cell.y, DECOR_ICON_PX, DECOR_ICON_PX);
        }
    });

    const data = decorGeometry(DECOR, camera);
    const geometry = bag.add(new BufferGeometry());
    geometry.setAttribute(
        'position',
        new Float32BufferAttribute(data.positions, 3),
    );
    geometry.setAttribute(
        'normal',
        new Float32BufferAttribute(data.normals, 3),
    );
    geometry.setAttribute('uv', new Float32BufferAttribute(data.uvs, 2));
    geometry.setIndex(decorIndex(DECOR));
    geometry.computeBoundingSphere();

    const mesh = new Mesh(
        geometry,
        bag.add(
            new MeshLambertMaterial({
                map: pixelTexture(canvas, bag),
                alphaTest: 0.5,
                side: DoubleSide,
            }),
        ),
    );
    mesh.name = 'dekor-barang';
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.layers.set(LAYER_NO_REFLECTION);

    return { mesh, missing };
}

/** Bayangan kontak lonjong di kaki sprite agar menapak. */
export function buildContactShadow(
    width: number,
    x: number,
    z: number,
    dot: Texture,
    bag: Bag,
): Mesh {
    const geometry = bag.add(new PlaneGeometry(width * 0.9, width * 0.32));
    const mesh = new Mesh(
        geometry,
        bag.add(
            new MeshBasicMaterial({
                map: dot,
                color: '#0c0a14',
                transparent: true,
                opacity: 0.55,
                depthWrite: false,
            }),
        ),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.02, z);
    mesh.layers.set(LAYER_NO_REFLECTION);

    return mesh;
}

/** Halo lampu aditif (warna di atas 1,0 agar ditangkap bloom). */
export function buildHalo(
    size: number,
    color: Color,
    dot: Texture,
    bag: Bag,
): Mesh<PlaneGeometry, MeshBasicMaterial> {
    return new Mesh(
        bag.add(new PlaneGeometry(size, size)),
        bag.add(
            new MeshBasicMaterial({
                map: dot,
                color,
                transparent: true,
                blending: AdditiveBlending,
                depthWrite: false,
                fog: false,
            }),
        ),
    );
}

// ---- Langit, bintang, bulan, kota jauh, kunang-kunang -----------------------------

export function buildSky(bag: Bag): Mesh<SphereGeometry, ShaderMaterial> {
    const material = bag.add(
        new ShaderMaterial({
            uniforms: {
                horizon: { value: new Color(SKY.horizon) },
                horizonAlt: { value: new Color(SKY.horizonAlt) },
                low: { value: new Color(SKY.low) },
                mid: { value: new Color(SKY.mid) },
                top: { value: new Color(SKY.top) },
                steps: { value: 18 },
                span: { value: 0.2 },
                /** 0…1: geser cakrawala yang sangat pelan. */
                drift: { value: 0 },
            },
            vertexShader: SKY_SHADER.vertexShader,
            fragmentShader: SKY_SHADER.fragmentShader,
            side: BackSide,
            depthWrite: false,
            fog: false,
        }),
    );

    const sky = new Mesh(bag.add(new SphereGeometry(300, 32, 16)), material);
    // Digambar paling awal: langit tidak menulis kedalaman, jadi bintang dan
    // bulan yang digambar sesudahnya tidak tertimpa.
    sky.renderOrder = -10;

    return sky;
}

/**
 * Titik dunia di arah NDC (x, y) dari kamera, sejauh `distance`. Kamera harus
 * sudah berukuran benar (aspek) dan matriksnya diperbarui.
 */
function alongNdc(
    camera: PerspectiveCamera,
    x: number,
    y: number,
    distance: number,
): Vector3 {
    const dir = new Vector3(x, y, 0.5).unproject(camera).sub(camera.position);

    return camera.position
        .clone()
        .add(dir.normalize().multiplyScalar(distance));
}

export type SkyLayer<T> = T & {
    /** Atur ulang posisi menurut kamera (dipanggil saat ukuran layar berubah). */
    place: (camera: PerspectiveCamera) => void;
};

export function buildStars(
    bag: Bag,
): SkyLayer<{ points: Points; material: ShaderMaterial }> {
    const stars = starPoints(220);
    const geometry = bag.add(new BufferGeometry());
    geometry.setAttribute(
        'position',
        new Float32BufferAttribute(new Float32Array(stars.length * 3), 3),
    );
    geometry.setAttribute(
        'phase',
        new Float32BufferAttribute(
            stars.map((s) => s.phase),
            1,
        ),
    );
    // 2–3 px: cukup besar agar tetap tampak setelah blur tilt-shift di tepi atas.
    geometry.setAttribute(
        'size',
        new Float32BufferAttribute(
            stars.map((s) => s.size + 1),
            1,
        ),
    );
    const material = bag.add(
        new ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                twinkle: { value: 1 },
                pixelRatio: { value: 1 },
                color: { value: new Color(2.2, 2.05, 1.7) },
            },
            vertexShader: STAR_SHADER.vertexShader,
            fragmentShader: STAR_SHADER.fragmentShader,
            depthWrite: false,
            fog: false,
        }),
    );
    const points = new Points(geometry, material);
    points.frustumCulled = false;

    return {
        points,
        material,
        place(camera) {
            const position = geometry.getAttribute('position');
            stars.forEach((s, i) => {
                const p = alongNdc(camera, s.x, s.y, 260);
                position.setXYZ(i, p.x, p.y, p.z);
            });
            position.needsUpdate = true;
        },
    };
}

/** Jumlah kunang-kunang (Tahap B2b: 16, sebelumnya 38). */
export const FIREFLY_COUNT = 16;

/** Lapisan awan: jarak, pita NDC yang ditutup, kecepatan geser (uv per detik). */
export const CLOUD_LAYERS = [
    {
        seed: 3,
        distance: 232,
        y0: 0.5,
        y1: 1.08,
        speed: 0.0016,
        coverage: 0.42,
        tint: 0.8,
    },
    // Lapisan dekat melewati pita bulan (NDC y ±0,74): sesekali menutupinya.
    {
        seed: 9,
        distance: 212,
        y0: 0.6,
        y1: 0.9,
        speed: 0.0042,
        coverage: 0.46,
        tint: 1,
    },
] as const;

/**
 * Awan piksel berlapis yang bergerak sangat pelan (Tahap B2b). Tiap lapis satu
 * bidang menghadap kamera di pita langit atas; teksturnya diulang dan digeser.
 * Awan menulis kedalaman, sehingga bulan dan bintang di belakangnya tertutup.
 */
export function buildClouds(bag: Bag): SkyLayer<{
    group: Group;
    update: (dt: number) => void;
}> {
    const group = new Group();
    const layers = CLOUD_LAYERS.map((layer) => {
        const texture = pixelTexture(
            matrixCanvas(
                cloudStripMatrix(layer.seed, 192, 40, layer.coverage, CLOUD),
            ),
            bag,
            { repeat: true },
        );
        texture.repeat.set(2, 1);
        const mesh = new Mesh(
            bag.add(new PlaneGeometry(1, 1)),
            bag.add(
                new MeshBasicMaterial({
                    map: texture,
                    color: new Color(layer.tint, layer.tint, layer.tint * 1.05),
                    alphaTest: 0.5,
                    fog: false,
                }),
            ),
        );
        group.add(mesh);

        return { layer, mesh, texture };
    });

    return {
        group,
        update(dt) {
            for (const { layer, texture } of layers) {
                texture.offset.x = (texture.offset.x + layer.speed * dt) % 1;
            }
        },
        place(camera) {
            const tanY = Math.tan(((camera.fov / 2) * Math.PI) / 180);

            for (const { layer, mesh } of layers) {
                const cy = (layer.y0 + layer.y1) / 2;
                mesh.position.copy(alongNdc(camera, 0, cy, layer.distance));
                mesh.lookAt(camera.position);
                const height = (layer.y1 - layer.y0) * tanY * layer.distance;
                const width = 2.8 * tanY * camera.aspect * layer.distance;
                mesh.scale.set(width, height, 1);
            }
        },
    };
}

export function buildMoon(dot: Texture, bag: Bag): SkyLayer<{ group: Group }> {
    const group = new Group();
    const texture = pixelTexture(matrixCanvas(moonMatrix()), bag);
    const size = 10;
    const moon = new Mesh(
        bag.add(new PlaneGeometry(size, size)),
        bag.add(
            new MeshBasicMaterial({
                map: texture,
                color: new Color(2.1, 1.95, 1.6),
                alphaTest: 0.5,
                fog: false,
            }),
        ),
    );
    const halo = buildHalo(size * 3.2, new Color(0.5, 0.45, 0.65), dot, bag);
    group.add(halo, moon);

    return {
        group,
        place(camera) {
            // Langit kiri atas: bagian langit yang tidak tertutup atap di semua aspek.
            group.position.copy(alongNdc(camera, -0.84, 0.74, 240));
            group.lookAt(camera.position);
        },
    };
}

export function buildTown(bag: Bag): Group {
    const { silhouette, lights } = townMatrices();
    const group = new Group();
    const width = 190;
    const height = width * (silhouette.height / silhouette.width);
    const geometry = bag.add(new PlaneGeometry(width, height));
    const base = new Mesh(
        geometry,
        bag.add(
            new MeshBasicMaterial({
                map: pixelTexture(matrixCanvas(silhouette), bag),
                alphaTest: 0.5,
            }),
        ),
    );
    const glow = new Mesh(
        geometry,
        bag.add(
            new MeshBasicMaterial({
                map: pixelTexture(matrixCanvas(lights), bag),
                color: new Color(1.9, 1.35, 0.7),
                alphaTest: 0.5,
                fog: false,
            }),
        ),
    );
    glow.position.z = 0.05;
    group.add(base, glow);
    group.position.set(0, height / 2 - 9, -78);

    return group;
}

export function buildFireflies(bag: Bag): {
    points: Points;
    material: ShaderMaterial;
} {
    const rand = seededRandom(23);
    // Tahap B2b: dikurangi dari 38 agar tidak ramai bersama tetesan dan titik air.
    const count = FIREFLY_COUNT;
    const positions: number[] = [];
    const seeds: number[] = [];

    for (let i = 0; i < count; i++) {
        positions.push(rand() * 24 - 12, 0.6 + rand() * 4, -3 + rand() * 13);
        seeds.push(rand(), rand(), rand());
    }

    const geometry = bag.add(new BufferGeometry());
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 3));
    const material = bag.add(
        new ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: 1 },
                color: { value: new Color(1.5, 1.9, 0.65) },
            },
            vertexShader: FIREFLY_SHADER.vertexShader,
            fragmentShader: FIREFLY_SHADER.fragmentShader,
            blending: AdditiveBlending,
            depthWrite: false,
            transparent: true,
        }),
    );

    const points = new Points(geometry, material);
    points.layers.set(LAYER_NO_REFLECTION);

    return { points, material };
}
