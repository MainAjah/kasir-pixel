import BigPortrait from '@/components/beranda/big-portrait';
import HdButton from '@/components/hd2d/button';
import { HdCorners } from '@/components/hd2d/panel';
import type { PostInfo } from './posts';

type Props = {
    post: PostInfo;
    busy: boolean;
    /** Pesan penolakan dari server untuk pos ini (null = tidak ada). */
    notice: string | null;
    onOpen: () => void;
};

/**
 * Pos di Beranda HD-2D: penjaga pos (gambar pemilik, tidak digambar ulang),
 * tombol berlabel di bawahnya, dan wilayah pesan untuk penolakan. Tombol biasa,
 * jadi bisa dipakai dengan papan ketik; hak membuka pos diputuskan server.
 */
export default function PostCard({ post, busy, notice, onOpen }: Props) {
    const noticeId = `pos-${post.key}-pesan`;

    return (
        <section className="hd-panel hd-pos" aria-label={`Pos ${post.title}`}>
            <HdCorners />
            <div className="hd-pos__potret" aria-hidden="true">
                <BigPortrait
                    post={post.key}
                    size={88}
                    capHeight={112}
                    flip={post.key === 'inventaris'}
                />
            </div>
            <HdButton
                variant="sekunder"
                block
                className="hd-pos__tombol"
                onClick={onOpen}
                // Tidak `disabled`: fokus papan ketik tetap di tombol selama menunggu.
                aria-busy={busy || undefined}
                aria-describedby={notice ? noticeId : undefined}
            >
                <span className="grid">
                    <span>{post.title}</span>
                    <span className="hd-pos__sub">{post.subtitle}</span>
                </span>
            </HdButton>
            <p id={noticeId} className="hd-pos__pesan" aria-live="polite">
                {notice}
            </p>
        </section>
    );
}
