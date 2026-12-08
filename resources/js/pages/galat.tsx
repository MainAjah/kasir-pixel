import { Head } from '@inertiajs/react';
import { errorPageText } from '@/components/hd2d/galat-logic';
import {
    HdAuthDialog,
    HdAuthPanel,
    hdAuthLayout,
} from '@/layouts/hd2d/auth-layout';

type Props = {
    status: number;
    /** Judul baku kode status dari server, sudah berbahasa Indonesia. */
    judul: string;
    /** null: alamat tanpa rute, sesi tidak terbaca (lihat `errorPageText`). */
    masuk: boolean | null;
    tunggu?: number | null;
};

/**
 * Halaman galat 403, 404, 419, 429, 500, dan 503 (Tahap B7). Memakai kerangka
 * auth HD-2D: latar gambar statis tanpa three.js, panel, dan dialog penjaga
 * toko. Tombolnya tautan biasa (muat ulang penuh) agar sesi dan token CSRF
 * baru ikut terbaca, misalnya setelah 419.
 */
export default function Galat({ status, judul, masuk, tunggu }: Props) {
    const text = errorPageText({ status, masuk, tunggu });

    return (
        <>
            <Head title={judul} />

            <div className="hd-login__kolom">
                <HdAuthPanel title={judul} description={text.keterangan}>
                    <p className="hd-login__keterangan">Kode {status}</p>

                    <a
                        href={text.tombol.href}
                        className="hd-tombol hd-tombol--primer hd-tombol--besar hd-tombol--penuh hd-login__tombol"
                    >
                        {text.tombol.label}
                    </a>
                </HdAuthPanel>

                <HdAuthDialog message={text.kalimat} tone="galat" />
            </div>
        </>
    );
}

Galat.layout = hdAuthLayout;
