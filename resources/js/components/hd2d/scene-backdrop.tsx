import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { FallbackReason, HD2DScene } from '@/hd2d/scene/hd2d-scene';
import type { QualityMode } from '@/hd2d/scene/logic';
import type { PostSwitches } from '@/hd2d/scene/post';
import { supportsHd2dScene } from '@/hd2d/scene/support';
import { cn } from '@/lib/utils';
import '../../../css/hd2d.css';

export type BackdropStatus = 'memuat' | 'siap' | FallbackReason;

type Props = {
    quality?: QualityMode;
    post?: PostSwitches;
    frozen?: boolean;
    /** Paksa latar cadangan (pratinjau di lab). */
    forceFallback?: boolean;
    onScene?: (scene: HD2DScene | null) => void;
    onStatus?: (status: BackdropStatus) => void;
    className?: string;
};

/**
 * Latar adegan HD-2D penuh (Tahap B2). three.js dimuat dengan import() hanya
 * bila WebGL2 tersedia. Bila WebGL tidak ada, gagal dimuat, konteksnya hilang,
 * atau terlalu lambat, yang tampil latar gradien gelap dan halaman tetap bisa
 * dipakai. Hanya hiasan: disembunyikan dari pembaca layar dan tidak menangkap klik.
 */
export default function HdSceneBackdrop({
    quality = 'otomatis',
    post,
    frozen = false,
    forceFallback = false,
    onScene,
    onStatus,
    className,
}: Props) {
    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<HD2DScene | null>(null);
    const [supported] = useState(() => supportsHd2dScene());
    const [status, setStatus] = useState<BackdropStatus>('memuat');
    const enabled = supported && !forceFallback;
    const shown: BackdropStatus = enabled ? status : 'tidak-didukung';

    const notifyScene = useEffectEvent((scene: HD2DScene | null) =>
        onScene?.(scene),
    );
    const notifyStatus = useEffectEvent((value: BackdropStatus) =>
        onStatus?.(value),
    );
    const initial = useEffectEvent(() => ({ quality, post }));

    useEffect(() => {
        notifyStatus(shown);
    }, [shown]);

    useEffect(() => {
        const host = hostRef.current;

        if (!enabled || !host) {
            return;
        }

        let disposed = false;
        let scene: HD2DScene | null = null;
        const settings = initial();

        void import('@/hd2d/scene/hd2d-scene')
            .then(({ HD2DScene: Scene }) =>
                Scene.create(host, {
                    quality: settings.quality,
                    post: settings.post,
                    onFallback: (reason) => {
                        if (disposed) {
                            return;
                        }

                        setStatus(reason);
                        scene?.dispose();
                        scene = null;
                        sceneRef.current = null;
                        notifyScene(null);
                    },
                }),
            )
            .then((created) => {
                if (disposed) {
                    created.dispose();

                    return;
                }

                scene = created;
                sceneRef.current = created;
                setStatus('siap');
                notifyScene(created);
            })
            .catch(() => {
                if (!disposed) {
                    setStatus('gagal');
                }
            });

        return () => {
            disposed = true;
            scene?.dispose();
            sceneRef.current = null;
            notifyScene(null);
        };
    }, [enabled]);

    useEffect(() => {
        sceneRef.current?.setQuality(quality);
    }, [quality, status]);

    useEffect(() => {
        if (post) {
            sceneRef.current?.setPostSwitches(post);
        }
    }, [post, status]);

    useEffect(() => {
        sceneRef.current?.setFrozen(frozen);
    }, [frozen, status]);

    const failed = shown !== 'memuat' && shown !== 'siap';

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute inset-0 overflow-hidden',
                className,
            )}
            data-status={shown}
        >
            <div className="hd-latar-cadangan absolute inset-0" />
            {!failed && <div ref={hostRef} className="absolute inset-0" />}
        </div>
    );
}
