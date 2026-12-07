import BigPortrait from '@/components/beranda/big-portrait';
import type { PostKey } from '@/diorama/scenes/store-scene';

/**
 * Penjaga pos di pojok halaman HD-2D (Tahap B6): potret yang sama dengan di
 * kasir dan Beranda (tidak digambar ulang), dicerminkan agar menghadap isi
 * halaman, di atas pendar emas tipis. Hanya hiasan; tersembunyi di layar sempit.
 */
export default function HdGuardCorner({ post }: { post: PostKey }) {
    return (
        <div className="hd-penjaga-pojok" aria-hidden="true">
            <BigPortrait post={post} size={130} capHeight={150} flip />
        </div>
    );
}
