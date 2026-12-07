import { FALLBACK_ICON, productIcon } from '@/components/hd2d/product-icon';

/**
 * Gambar barang di baris tabel HD-2D (Tahap B6), sama dengan daftar kasir B4:
 * ikon HD-2D bila nama cocok, lalu gambar unggahan, lalu peti kayu.
 */
export default function HdProductThumb({
    name,
    url,
}: {
    name: string;
    url: string | null;
}) {
    return (
        <span className="hd-gambar-barang">
            <img
                src={productIcon({ name, image_url: url })}
                alt=""
                aria-hidden="true"
                loading="lazy"
                onError={(e) => {
                    if (!e.currentTarget.src.endsWith(FALLBACK_ICON)) {
                        e.currentTarget.src = FALLBACK_ICON;
                    }
                }}
            />
        </span>
    );
}
