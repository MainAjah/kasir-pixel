import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import HdButton from '@/components/hd2d/button';
import HdPanel from '@/components/hd2d/panel';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import HdShopkeeperDialog from '@/components/hd2d/shopkeeper-dialog';
import HdTabs from '@/components/hd2d/tabs';
import type { CritterMotion, RunLength } from '@/hd2d/scene/critter';
import type { HD2DScene, HD2DStats } from '@/hd2d/scene/hd2d-scene';
import type { DripLevel, QualityMode } from '@/hd2d/scene/logic';
import { ALL_POST } from '@/hd2d/scene/post';
import type { PostSwitches } from '@/hd2d/scene/post';
import { cn } from '@/lib/utils';

/**
 * Lab adegan HD-2D (Tahap B2, B2b): HD2DScene penuh layar dengan panel
 * kendali untuk menilai sebelum disambungkan ke halaman kasir. Hanya admin;
 * tidak membaca atau menulis data. Tombol mutu, tingkat, dan hujan di sini
 * hanya untuk pengujian; halaman kasir memakai mutu otomatis tanpa tombol.
 *
 * Alamat: ?bersih=1 (tanpa panel), ?mutu=tinggi|ringan|otomatis,
 * ?tingkat=0…4, ?tetes=mati|ringan|normal, ?beku=1, ?cadangan=1,
 * ?kasir=1 (panel kasir contoh).
 */

const QUALITIES: { value: QualityMode; label: string }[] = [
    { value: 'otomatis', label: 'Otomatis' },
    { value: 'tinggi', label: 'Tinggi' },
    { value: 'ringan', label: 'Ringan' },
];

const DRIPS: { value: DripLevel; label: string }[] = [
    { value: 'mati', label: 'Mati' },
    { value: 'ringan', label: 'Ringan' },
    { value: 'normal', label: 'Normal' },
];

/** Tingkat mutu paksa untuk melihat tiap langkah penurunan. */
const TIERS: { value: string; label: string }[] = [
    { value: 'ikut', label: 'Ikut mode' },
    { value: '0', label: '0' },
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
];

const TIER_TEXT = [
    'penuh',
    'riak dan percikan mati',
    'genangan statis',
    'tetesan dikurangi',
    'tanpa post-processing dan bayangan',
];

const PASSES: { key: keyof PostSwitches; label: string }[] = [
    { key: 'clamp', label: 'Clamp' },
    { key: 'bloom', label: 'Bloom' },
    { key: 'tilt', label: 'Tilt-shift' },
    { key: 'grade', label: 'Grading' },
];

/** Tombol paksa gerak greepy (Tahap G): satu gerak sekarang, lalu acak lagi. */
const CRITTER_MOVES: {
    label: string;
    motion: CritterMotion;
    run?: RunLength;
}[] = [
    { label: 'Diam', motion: 'diam' },
    { label: 'Lari pendek', motion: 'lari', run: 'pendek' },
    { label: 'Lari sedang', motion: 'lari', run: 'sedang' },
    { label: 'Lari jauh', motion: 'lari', run: 'jauh' },
    { label: 'Loncat', motion: 'loncat' },
    { label: 'Gelinding', motion: 'gelinding' },
    { label: 'Putar', motion: 'putar' },
];

const STATUS_TEXT: Record<BackdropStatus, string> = {
    memuat: 'Memuat adegan…',
    siap: 'Adegan berjalan.',
    'tidak-didukung': 'Latar cadangan: WebGL2 tidak tersedia atau dipaksa.',
    gagal: 'Latar cadangan: adegan gagal dimuat.',
    hilang: 'Latar cadangan: konteks grafis hilang.',
    lambat: 'Latar cadangan: adegan terlalu lambat di perangkat ini.',
};

function query(): URLSearchParams {
    return new URLSearchParams(
        typeof window === 'undefined' ? '' : window.location.search,
    );
}

export default function Hd2dSceneLab() {
    const [params] = useState(query);
    const [quality, setQuality] = useState<QualityMode>(
        (QUALITIES.find((q) => q.value === params.get('mutu'))?.value ??
            'otomatis') as QualityMode,
    );
    const [drips, setDrips] = useState<DripLevel>(
        DRIPS.find((r) => r.value === params.get('tetes'))?.value ?? 'ringan',
    );
    const [forced, setForced] = useState<string>(
        TIERS.find((t) => t.value === params.get('tingkat'))?.value ?? 'ikut',
    );
    const [post, setPost] = useState<PostSwitches>(ALL_POST);
    const [frozen, setFrozen] = useState(params.get('beku') === '1');
    const [fallback, setFallback] = useState(params.get('cadangan') === '1');
    const [showPanel, setShowPanel] = useState(params.get('bersih') !== '1');
    const [showKasir, setShowKasir] = useState(params.get('kasir') === '1');
    const [scene, setScene] = useState<HD2DScene | null>(null);
    const [status, setStatus] = useState<BackdropStatus>('memuat');
    const [stats, setStats] = useState<HD2DStats | null>(null);
    const [memory, setMemory] = useState<string | null>(null);
    const [testing, setTesting] = useState(false);

    useEffect(() => {
        if (!scene) {
            return;
        }

        const timer = window.setInterval(() => setStats(scene.getStats()), 500);

        return () => window.clearInterval(timer);
    }, [scene]);

    // Tetesan dan tingkat paksa diterapkan langsung ke adegan (hanya lab).
    useEffect(() => {
        scene?.setDrips(drips);
    }, [scene, drips]);

    useEffect(() => {
        scene?.setTier(
            forced === 'ikut' ? null : (Number(forced) as 0 | 1 | 2 | 3 | 4),
        );
    }, [scene, forced, quality]);

    const runMemoryTest = async () => {
        setTesting(true);
        setMemory('Menguji…');
        const { HD2DScene: Scene } = await import('@/hd2d/scene/hd2d-scene');
        const host = document.createElement('div');
        host.style.cssText =
            'position:fixed;left:-9999px;top:0;width:480px;height:270px';
        document.body.appendChild(host);
        let worst = { geometries: 0, textures: 0 };

        try {
            for (let i = 0; i < 20; i++) {
                const s = await Scene.create(host);
                await new Promise((r) => requestAnimationFrame(() => r(null)));
                const left = s.dispose();
                worst = {
                    geometries: Math.max(worst.geometries, left.geometries),
                    textures: Math.max(worst.textures, left.textures),
                };
            }

            const heap = (
                performance as Performance & {
                    memory?: { usedJSHeapSize: number };
                }
            ).memory?.usedJSHeapSize;
            setMemory(
                `20× pasang/lepas selesai. Sisa paling banyak: ${worst.geometries} geometri, ${worst.textures} tekstur` +
                    (heap
                        ? `. Heap JS ${(heap / 1048576).toFixed(1)} MB.`
                        : '.'),
            );
        } catch {
            setMemory('Uji gagal: adegan tidak bisa dibuat di perangkat ini.');
        } finally {
            host.remove();
            setTesting(false);
        }
    };

    return (
        <>
            <Head title="Lab adegan HD-2D" />
            <div className="hd-akar relative h-dvh overflow-hidden bg-[#121331]">
                <HdSceneBackdrop
                    quality={quality}
                    post={post}
                    frozen={frozen}
                    forceFallback={fallback}
                    onScene={setScene}
                    onStatus={setStatus}
                />

                {showKasir && <KasirPreview />}

                {showPanel ? (
                    <HdPanel
                        solid
                        titleAs="h1"
                        title="Lab adegan HD-2D"
                        description="Tahap B2b: senja sehabis hujan. Hanya tampilan, tanpa data."
                        className="absolute top-4 left-4 z-10 flex max-h-[calc(100dvh-2rem)] w-[min(360px,calc(100vw-2rem))] flex-col"
                        actions={
                            <HdButton
                                variant="sekunder"
                                size="kecil"
                                onClick={() => setShowPanel(false)}
                            >
                                Sembunyikan
                            </HdButton>
                        }
                    >
                        {/* Tahap B7b: yang bergulir hanya isi di dalam bingkai, jadi
                            teks tidak pernah lewat di bawah garis emas panel. */}
                        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1">
                            <p role="status" className="mb-3 text-sm">
                                {STATUS_TEXT[status]}
                            </p>

                            <Section title="Mutu efek">
                                <HdTabs
                                    id="lab-mutu"
                                    label="Mutu efek"
                                    items={QUALITIES}
                                    value={quality}
                                    onValueChange={(v) => {
                                        setQuality(v as QualityMode);
                                        setForced('ikut');
                                    }}
                                />
                                <HdTabs
                                    id="lab-tingkat"
                                    label="Tingkat mutu paksa"
                                    items={TIERS}
                                    value={forced}
                                    onValueChange={setForced}
                                />
                            </Section>

                            <Section title="Tetesan">
                                <HdTabs
                                    id="lab-tetes"
                                    label="Tingkat tetesan"
                                    items={DRIPS}
                                    value={drips}
                                    onValueChange={(v) =>
                                        setDrips(v as DripLevel)
                                    }
                                />
                            </Section>

                            <Section title="Pass efek">
                                <div className="flex flex-wrap gap-2">
                                    {PASSES.map(({ key, label }) => (
                                        <Toggle
                                            key={key}
                                            pressed={post[key]}
                                            disabled={quality === 'ringan'}
                                            onClick={() =>
                                                setPost((p) => ({
                                                    ...p,
                                                    [key]: !p[key],
                                                }))
                                            }
                                        >
                                            {label}
                                        </Toggle>
                                    ))}
                                </div>
                                {quality === 'ringan' && (
                                    <p className="hd-pesan mt-2">
                                        Mode Ringan melewati semua pass dan
                                        mematikan bayangan.
                                    </p>
                                )}
                            </Section>

                            <Section title="Uji">
                                <div className="flex flex-wrap gap-2">
                                    <Toggle
                                        pressed={frozen}
                                        onClick={() => setFrozen((f) => !f)}
                                    >
                                        Bekukan waktu
                                    </Toggle>
                                    <HdButton
                                        variant="sekunder"
                                        size="kecil"
                                        disabled={!scene}
                                        onClick={() => scene?.flash()}
                                    >
                                        Kilatan transaksi
                                    </HdButton>
                                    <HdButton
                                        variant="sekunder"
                                        size="kecil"
                                        disabled={!scene}
                                        onClick={() => scene?.reactToCheckout()}
                                    >
                                        Greepy senang
                                    </HdButton>
                                    <Toggle
                                        pressed={fallback}
                                        onClick={() => setFallback((f) => !f)}
                                    >
                                        Latar cadangan
                                    </Toggle>
                                    <Toggle
                                        pressed={showKasir}
                                        onClick={() => setShowKasir((k) => !k)}
                                    >
                                        Panel kasir contoh
                                    </Toggle>
                                    <HdButton
                                        variant="sekunder"
                                        size="kecil"
                                        disabled={testing}
                                        onClick={() => void runMemoryTest()}
                                    >
                                        Pasang/lepas 20×
                                    </HdButton>
                                </div>
                                {memory && (
                                    <p className="hd-pesan mt-2" role="status">
                                        {memory}
                                    </p>
                                )}
                            </Section>

                            <Section title="Gerak Greepy">
                                <div className="flex flex-wrap gap-2">
                                    {CRITTER_MOVES.map(
                                        ({ label, motion, run }) => (
                                            <HdButton
                                                key={label}
                                                variant="sekunder"
                                                size="kecil"
                                                disabled={!scene}
                                                onClick={() =>
                                                    scene?.forceCritter(
                                                        motion,
                                                        run,
                                                    )
                                                }
                                            >
                                                {label}
                                            </HdButton>
                                        ),
                                    )}
                                </div>
                            </Section>

                            {stats && <Hud stats={stats} />}
                        </div>
                    </HdPanel>
                ) : (
                    <button
                        type="button"
                        className="hd-tombol hd-tombol--sekunder hd-tombol--kecil absolute top-4 left-4 z-10 opacity-60 hover:opacity-100 focus-visible:opacity-100"
                        onClick={() => setShowPanel(true)}
                    >
                        Tampilkan panel
                    </button>
                )}
            </div>
        </>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-4 space-y-2">
            <h3 className="hd-judul text-sm">{title}</h3>
            {children}
        </section>
    );
}

function Toggle({
    pressed,
    disabled,
    onClick,
    children,
}: {
    pressed: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <HdButton
            variant={pressed ? 'primer' : 'sekunder'}
            size="kecil"
            aria-pressed={pressed}
            disabled={disabled}
            onClick={onClick}
        >
            {children}
        </HdButton>
    );
}

function Hud({ stats }: { stats: HD2DStats }) {
    const rows: [string, string][] = [
        ['FPS', stats.fps.toFixed(1)],
        [
            'CPU p50 / p90',
            `${stats.cpuP50.toFixed(1)} / ${stats.cpuP90.toFixed(1)} ms`,
        ],
        ['Draw call', String(stats.drawCalls)],
        ['Segitiga', stats.triangles.toLocaleString('id-ID')],
        ['Geometri / tekstur', `${stats.geometries} / ${stats.textures}`],
        ['Resolusi', `${stats.width}×${stats.height} (×${stats.pixelRatio})`],
        [
            'Tingkat mutu',
            `${stats.tier} (${TIER_TEXT[stats.tier]})${stats.locked ? ', terkunci' : ''}`,
        ],
        ['Tetesan', `${stats.drips}, ${stats.fallingDrops} jatuh`],
        ['Riak hidup', String(stats.ripples)],
        ['Greepy', stats.critter ?? '-'],
        ['Gerak dikurangi', stats.reducedMotion ? 'Ya' : 'Tidak'],
    ];

    return (
        <section className="mt-4 space-y-1">
            <h3 className="hd-judul text-sm">Beban</h3>
            <dl className="hd-angka grid grid-cols-[auto_1fr] gap-x-3 text-xs">
                {rows.map(([k, v]) => (
                    <div key={k} className="contents">
                        <dt className="text-[var(--hd-krem-redup)]">{k}</dt>
                        <dd className="text-right">{v}</dd>
                    </div>
                ))}
            </dl>
            {stats.missingAssets.length > 0 && (
                <p className="hd-pesan hd-pesan--galat">
                    Memakai cadangan untuk: {stats.missingAssets.join(', ')}
                </p>
            )}
        </section>
    );
}

/** Susunan kasir nanti (B4), untuk menilai keterbacaan panel di atas adegan. */
function KasirPreview() {
    return (
        <>
            <HdPanel
                title="Daftar Barang"
                className={cn(
                    'absolute top-4 right-4 bottom-4 z-[5] hidden w-[420px] lg:block',
                )}
            >
                <p className="text-sm text-[var(--hd-krem-redup)]">
                    Tempat daftar barang dan keranjang (Tahap B4).
                </p>
            </HdPanel>
            <HdShopkeeperDialog
                message="Selamat datang di toko. Silakan pilih barang."
                className="absolute bottom-4 left-4 z-[5] w-[min(520px,calc(100vw-2rem))]"
            />
        </>
    );
}

// Layar penuh tanpa menu samping: adegan adalah latar halaman ini.
Hd2dSceneLab.layout = (page: ReactNode) => <>{page}</>;
