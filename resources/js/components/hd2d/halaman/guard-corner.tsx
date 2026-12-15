import BigPortrait from '@/components/beranda/big-portrait';
import type { PostKey } from '@/lib/post-key';

/**
 * Penjaga pos di pojok halaman HD-2D (Tahap B6): potret yang sama dengan di
 * kasir dan Beranda (tidak digambar ulang), dicerminkan agar menghadap isi
 * halaman, di atas pendar emas tipis. Hanya hiasan; tersembunyi di layar sempit.
 * Sejak 15 Des 2026 (permintaan pemilik) hanya dipakai halaman kasir dan
 * laporan penjualan (zombie); gurita biru dihapus dari halaman inventaris.
 */
export default function HdGuardCorner({ post }: { post: PostKey }) {
    return (
        <div className="hd-penjaga-pojok" aria-hidden="true">
            <BigPortrait post={post} size={130} capHeight={150} flip />
        </div>
    );
}
