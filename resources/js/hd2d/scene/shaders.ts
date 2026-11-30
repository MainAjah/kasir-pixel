/**
 * Shader adegan HD-2D (Tahap B2). Bentuknya sama dengan shader addons three
 * ({ uniforms, vertexShader, fragmentShader }) sehingga bisa dipakai ShaderPass.
 * Tanpa impor three agar bisa dites di Node.
 */

const FULLSCREEN_VERTEX = /* glsl */ `
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/**
 * Pembatas nilai piksel sebelum bloom: NaN menjadi 0, tak hingga menjadi
 * besar lalu dijepit, dan semua nilai dijepit ke [0, maxValue]. Tanpa ini satu piksel NaN atau sangat terang bisa melebar
 * menjadi kotak hitam atau silau di rantai blur bloom.
 */
export const CLAMP_SHADER = {
    name: 'Hd2dClampShader',
    uniforms: {
        tDiffuse: { value: null },
        maxValue: { value: 12 },
    },
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform float maxValue;
varying vec2 vUv;

// Cek bit eksponen dan mantisa. Kompiler D3D (ANGLE di Windows) menganggap
// nilai tidak pernah NaN dan boleh membuang pemeriksaan bawaan; cek bit tidak.
float finiteOr(float x, float replacement) {
    uint bits = floatBitsToUint(x);
    bool special = (bits & 0x7f800000u) == 0x7f800000u;
    bool nan = special && (bits & 0x007fffffu) != 0u;
    return nan ? replacement : (special ? (x > 0.0 ? 1e4 : 0.0) : x);
}

void main() {
    vec4 c = texture2D(tDiffuse, vUv);
    vec3 rgb = vec3(finiteOr(c.r, 0.0), finiteOr(c.g, 0.0), finiteOr(c.b, 0.0));
    gl_FragColor = vec4(clamp(rgb, 0.0, maxValue), clamp(c.a, 0.0, 1.0));
}`,
};

/**
 * Olah warna akhir (sebelum OutputPass/ACES): saturasi, split-toning senja
 * (bayangan ungu, terang jingga), vinyet, kilatan hangat transaksi, grain halus.
 */
export const GRADE_SHADER = {
    name: 'Hd2dGradeShader',
    uniforms: {
        tDiffuse: { value: null },
        saturation: { value: 1.08 },
        vignette: { value: 0.42 },
        grain: { value: 0.025 },
        flash: { value: 0 },
        time: { value: 0 },
    },
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform float saturation;
uniform float vignette;
uniform float grain;
uniform float flash;
uniform float time;
varying vec2 vUv;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
    vec4 c = texture2D(tDiffuse, vUv);
    vec3 col = c.rgb;
    float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(l), col, saturation);

    float t = clamp(l, 0.0, 1.0);
    // Bayangan biru-ungu, terang jingga (kontras hangat-dingin sehabis hujan).
    col += (1.0 - t) * vec3(0.010, 0.008, 0.046) + t * vec3(0.030, 0.010, -0.014);

    vec2 d = (vUv - 0.5) * vec2(1.2, 1.0);
    col *= 1.0 - vignette * smoothstep(0.32, 0.82, length(d) * 1.35);

    col += flash * vec3(0.95, 0.62, 0.28);

    float n = hash(floor(gl_FragCoord.xy) + fract(time) * 97.0) - 0.5;
    col += n * grain * (0.4 + t);

    gl_FragColor = vec4(max(col, 0.0), c.a);
}`,
};

/**
 * Langit senja: gradasi dari cakrawala jingga ke ungu lalu biru malam, dengan
 * dither berpola 4×4 per blok 3 px agar gradasinya bertangga seperti piksel.
 */
export const SKY_SHADER = {
    vertexShader: /* glsl */ `
varying vec3 vDir;

void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 horizon;
uniform vec3 horizonAlt;
uniform float drift;
uniform vec3 low;
uniform vec3 mid;
uniform vec3 top;
uniform float steps;
uniform float span;
varying vec3 vDir;

float bayer4(vec2 p) {
    vec2 q = mod(floor(p), 4.0);
    int i = int(q.x) + int(q.y) * 4;
    int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
    return (float(m[i]) + 0.5) / 16.0;
}

void main() {
    // Kamera hanya melihat pita langit rendah: gradasi penuh dalam span.
    float h = clamp(vDir.y / span, 0.0, 1.0);
    float k = pow(h, 0.8);
    k = floor(k * steps + bayer4(gl_FragCoord.xy / 3.0)) / steps;
    vec3 col = mix(mix(horizon, horizonAlt, drift), low, smoothstep(0.0, 0.22, k));
    col = mix(col, mid, smoothstep(0.18, 0.5, k));
    col = mix(col, top, smoothstep(0.45, 1.0, k));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/**
 * Genangan (Tahap B2b): pantulan dari buffer kamera cermin beresolusi rendah
 * (NearestFilter), dibaca per texel dunia (32 per satuan) agar berpiksel.
 * Riak lingkaran dihitung dari daftar titik jatuh, juga per texel. Tanpa
 * pantulan (mutu turun): gradasi gelap berkilau statis.
 */
export const PUDDLE_SHADER = {
    vertexShader: /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;

void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
#define RIPPLES 16
#define RIPPLE_LIFE 1.4
uniform sampler2D mask;
uniform vec2 maskTexel;
uniform sampler2D reflectionMap;
uniform mat4 mirrorMatrix;
uniform float reflections;
uniform float rippleOn;
uniform float time;
uniform vec4 ripples[RIPPLES];
uniform vec3 tint;
uniform vec3 glint;
uniform vec3 rim;
uniform vec3 staticNear;
uniform vec3 staticFar;
uniform vec3 skyHorizon;
uniform vec3 skyMid;
uniform vec3 skyTop;
uniform float skyMix;
varying vec2 vUv;
varying vec3 vWorld;

// Hash tanpa sin (tidak membentuk pola teratur pada koordinat besar).
float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

// Warna langit pada arah pantul: sudut pantul = sudut tunduk pandangan.
vec3 skyAt(vec3 world) {
    vec3 view = normalize(world - cameraPosition);
    float elevation = clamp(-view.y, 0.0, 1.0);
    vec3 col = mix(skyHorizon, skyMid, smoothstep(0.12, 0.3, elevation));
    return mix(col, skyTop, smoothstep(0.28, 0.6, elevation));
}

void main() {
    if (texture2D(mask, vUv).r < 0.5) discard;

    // Grid piksel dunia: semua efek air dikunci ke texel 1/32 satuan.
    vec2 cell = (floor(vWorld.xz * 32.0) + 0.5) / 32.0;
    vec2 push = vec2(0.0);
    float ring = 0.0;

    for (int i = 0; i < RIPPLES; i++) {
        vec4 r = ripples[i];
        float age = time - r.z;
        if (r.w <= 0.0 || age < 0.0 || age > RIPPLE_LIFE) continue;
        vec2 d = cell - r.xy;
        float dist = length(d);
        float k = exp(-pow((dist - age * 0.7) * 11.0, 2.0)) * (1.0 - age / RIPPLE_LIFE) * r.w;
        ring += k;
        push += d / max(dist, 0.001) * k;
    }

    ring *= rippleOn;
    push *= rippleOn;

    vec3 col;
    if (reflections > 0.5) {
        vec2 at = cell + push * 0.06;
        vec4 p = mirrorMatrix * vec4(at.x, 0.0, at.y, 1.0);
        vec2 ruv = clamp(p.xy / p.w * 0.5 + 0.5, 0.0, 1.0);
        col = texture2D(reflectionMap, ruv).rgb * tint;
        // Langit senja ikut terpantul (lebih kuat di sudut landai, seperti Fresnel).
        vec3 view = normalize(vec3(at.x, 0.0, at.y) - cameraPosition);
        float fresnel = 0.55 + 0.45 * pow(1.0 - clamp(-view.y, 0.0, 1.0), 3.0);
        col = mix(col, skyAt(vec3(at.x, 0.0, at.y)) * 0.7, skyMix * fresnel);
    } else {
        // vUv.y = 0 di sisi jauh genangan.
        float far = clamp((0.9 - vUv.y) * 1.2, 0.0, 1.0);
        col = mix(staticNear, staticFar, far);
        col += glint * step(0.992, hash(floor(vWorld.xz * 32.0))) * 0.5;
    }

    // Tepi air satu texel: lebih gelap, seperti air dangkal di sela batu.
    float edge = 0.0;
    edge += 1.0 - step(0.5, texture2D(mask, vUv + vec2(maskTexel.x, 0.0)).r);
    edge += 1.0 - step(0.5, texture2D(mask, vUv - vec2(maskTexel.x, 0.0)).r);
    edge += 1.0 - step(0.5, texture2D(mask, vUv + vec2(0.0, maskTexel.y)).r);
    edge += 1.0 - step(0.5, texture2D(mask, vUv - vec2(0.0, maskTexel.y)).r);
    col = mix(col, rim, min(edge, 1.0) * 0.55);

    col += glint * clamp(ring, 0.0, 1.5);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/**
 * Tetesan yang sedang jatuh (revisi B2b): titik persegi 2 piksel, tetesan
 * besar 3 piksel. Dekat lampu, tetesan berkilau hangat (glow 0…1,5) dan
 * ikut ditangkap bloom; jauh dari lampu, tetesan dingin pucat.
 */
export const DROP_SHADER = {
    vertexShader: /* glsl */ `
attribute float start;
attribute float life;
attribute float size;
attribute float glow;
uniform float time;
uniform float pixelRatio;
varying float vAlpha;
varying float vGlow;

void main() {
    float age = time - start;
    float alive = step(0.0, age) * step(age, life);
    vAlpha = alive;
    vGlow = glow;
    gl_PointSize = size * pixelRatio * alive;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 cool;
uniform vec3 warm;
varying float vAlpha;
varying float vGlow;

void main() {
    if (vAlpha <= 0.0) discard;
    vec3 col = mix(cool, warm, clamp(vGlow, 0.0, 1.0)) * (0.8 + vGlow);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/**
 * Percikan singkat saat tetesan atau greepy menyentuh air: titik persegi
 * 2 piksel, muncul pada `start`, memantul kecil, hilang setelah `life` detik.
 */
export const BURST_SHADER = {
    vertexShader: /* glsl */ `
attribute float start;
attribute float life;
uniform float time;
uniform float pixelRatio;
varying float vAlpha;

void main() {
    float age = time - start;
    float alive = step(0.0, age) * step(age, life);
    vAlpha = alive * (1.0 - age / max(life, 0.001));
    vec3 p = position + vec3(0.0, sin(clamp(age / max(life, 0.001), 0.0, 1.0) * 3.1416) * 0.07, 0.0);
    gl_PointSize = 2.0 * pixelRatio * alive;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 color;
varying float vAlpha;

void main() {
    if (vAlpha <= 0.0) discard;
    gl_FragColor = vec4(color * vAlpha, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/** Titik air bercahaya di sekitar halo dan jendela: melayang pelan, berkelip. */
export const MIST_SHADER = {
    vertexShader: /* glsl */ `
attribute vec3 seed;
uniform float time;
uniform float pixelRatio;
uniform float motion;
varying float vGlow;

void main() {
    float t = time * motion;
    vec3 p = position + vec3(sin(t * 0.4 + seed.x * 6.28) * 0.18, sin(t * 0.3 + seed.y * 6.28) * 0.12, cos(t * 0.35 + seed.z * 6.28) * 0.18);
    vGlow = mix(0.7, 0.25 + 0.75 * pow(max(0.0, sin(t * (0.8 + seed.z) + seed.x * 9.0)), 2.0), motion);
    gl_PointSize = (seed.y > 0.7 ? 2.0 : 1.0) * pixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 color;
varying float vGlow;

void main() {
    gl_FragColor = vec4(color * vGlow, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/** Bintang: titik persegi (piksel), berkelip pelan bila gerak diizinkan. */
export const STAR_SHADER = {
    vertexShader: /* glsl */ `
attribute float phase;
attribute float size;
uniform float time;
uniform float twinkle;
uniform float pixelRatio;
varying float vGlow;

void main() {
    vGlow = mix(1.0, 0.55 + 0.45 * sin(time * 1.6 + phase * 6.2831), twinkle);
    gl_PointSize = size * pixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 color;
varying float vGlow;

void main() {
    gl_FragColor = vec4(color * vGlow, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};

/** Kunang-kunang: titik hangat yang melayang dan berdenyut (aditif). */
export const FIREFLY_SHADER = {
    vertexShader: /* glsl */ `
attribute vec3 seed;
uniform float time;
uniform float pixelRatio;
varying float vPulse;

void main() {
    float t = time * (0.35 + seed.y * 0.3) + seed.x * 6.2831;
    vec3 p = position + vec3(sin(t) * 0.6, sin(t * 1.3 + seed.z * 3.0) * 0.35, cos(t * 0.8) * 0.5);
    vPulse = pow(max(0.0, sin(time * (1.2 + seed.z) + seed.x * 12.0)), 3.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = 3.0 * pixelRatio;
    gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 color;
varying float vPulse;

void main() {
    if (vPulse < 0.02) discard;
    gl_FragColor = vec4(color * vPulse, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`,
};
