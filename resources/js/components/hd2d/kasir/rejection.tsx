import { useEffect, useRef } from 'react';
import type { KasirRejection as Rejection } from '@/components/hd2d/kasir-logic';
import { formatNumber } from '@/lib/format';
import HdButton from '../button';

/**
 * Isi dialog penjaga toko saat checkout ditolak karena stok (Tahap T): daftar
 * barang yang gagal dengan stok tersedia dan jumlah diminta (satuan dasar),
 * lalu tombol kembali ke keranjang. Panel statis, jadi tetap terlihat saat
 * gerak dikurangi; kalimat utuhnya diumumkan wilayah status dialog. Fokus
 * pindah ke tombol supaya kasir bisa langsung menekan Enter.
 */
export default function KasirRejection({ items, onBack }: Rejection) {
    const backRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        backRef.current?.focus({ preventScroll: true });
    }, [items]);

    return (
        <div className="hd-kasir__tolak">
            <p className="hd-kasir__tolak-judul" id="kasir-tolak-judul">
                Stok tidak cukup (satuan dasar):
            </p>
            <ul
                className="hd-kasir__tolak-daftar"
                aria-labelledby="kasir-tolak-judul"
            >
                {items.map((item) => (
                    <li key={item.product_id}>
                        <span className="hd-kasir__tolak-nama">
                            {item.product_name}
                        </span>
                        {/* Pemisah untuk pembaca layar (di layar: dua kolom). */}
                        <span className="sr-only">: </span>
                        <span className="hd-kasir__tolak-angka hd-angka">
                            tersedia {formatNumber(item.available)}, diminta{' '}
                            {formatNumber(item.requested)}
                        </span>
                    </li>
                ))}
            </ul>
            <HdButton
                ref={backRef}
                size="kecil"
                onClick={onBack}
                className="hd-kasir__tolak-kembali"
            >
                Kembali ke keranjang
            </HdButton>
        </div>
    );
}
