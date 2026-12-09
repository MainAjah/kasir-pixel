# Kredit aset HD-2D

Semua gambar di folder `latar/`, `tekstur/`, `properti/`, dan `ikon/` dibuat untuk proyek ini dengan **Higgsfield, model GPT Image 2.6** (`gpt_image_2_6`), dibayar dengan kredit akun Plus pemilik proyek. Tidak ada aset dari game atau karya lain yang disalin, dan prompt menyebut gaya "original HD-2D-inspired pixel art" tanpa nama game atau studio. Semua aset memakai concept v2 (`68dd4edb-921c-4e1b-bb5c-c441df8afb4f`) sebagai gambar referensi gaya.

Prompt lengkap, job, dan kredit tiap aset ada di `docs/hd2d-prompts.txt`. Berkas mentah beresolusi besar tidak disimpan di repo; bila perlu, unduh ulang dari Higgsfield lewat job di tabel.

## Tahap A+ (30 November 2026): aset yang dipakai sekarang

Dibuat ulang dengan **quality xhigh, resolusi 2k** (2048 px; concept **4k**, 3840×2160), lalu diperkecil ke kerapatan piksel adegan. Resolusi tinggi hanya untuk kebersihan hasil, bukan untuk merapatkan piksel.

**Kerapatan piksel** (1 satuan dunia = 32 texel, lihat `resources/js/hd2d/scene/layout.ts`):

- Properti: 32 texel per satuan pada skala 1, **1 piksel seni = 1 texel**, sama dengan greepy.
- Tekstur: berkas 32 texel per satuan, tetapi AI menggambar dengan grid ±16 px sumber, sehingga **1 piksel seni = tepat 2×2 texel** (16 per satuan, mendekati zombie 16,8).
- Ikon: **20×20**, ditampilkan tepat 2× di kotak 40 px.
- Latar judul: **960×540**, tampil tepat 2× di 1080p.

**Pasca-proses** (skrip Node tanpa paket tambahan, pembaca PNG `docs/referensi-karakter/alat/png.js`):

1. Palet 32 warna per gambar atau lembar (median cut lalu k-means) dari gambar sumber.
2. Diperkecil dengan **warna mayoritas per blok** (bukan satu piksel tengah), sehingga tiap piksel hasil satu warna rata dan tepinya bersih. Tekstur: blok 16 px → 128 lalu 2× nearest → 256. Properti: ukuran target = luas dunia × 32² dengan rasio aspek gambar AI (lampu dan lapak: tinggi tetap). Ikon: muat 20 px. Latar: blok 4 px.
3. Alpha biner (ambang 128; ikon 64 agar kaca dan plastik tetap terlihat).
4. Lembar dipotong per komponen (properti) atau per sel 3×3 (ikon); serpih < 4 px dan potongan properti tetangga di tepi dibuang.
5. Tekstur diuji dengan susunan 3×3. Plester punya balok ganda di tepi ubin; satu balok tepi dibuang sehingga ukurannya 244×252.

| Folder | Isi | Ukuran | Job Higgsfield |
| --- | --- | --- | --- |
| `latar/` | `konsep-senja.png`, latar layar judul (ruang logo di tengah atas) | 960×540 | `213395e5-4b8a-42a2-934c-4079c380e182` |
| `tekstur/` | `jalan-batu.png` | 256×256 | `ad4f0b46-82ec-4b23-8533-00f21b430c8f` |
| `tekstur/` | `dinding-plester.png` (satu balok tepi dibuang) | 244×252 | `78561b13-b624-46e6-9e44-8654efc9a86c` |
| `tekstur/` | `atap-genteng.png` | 256×256 | `f2f3f16c-4168-43e9-8cb8-33b01a2c3974` |
| `tekstur/` | `papan-kayu.png` | 256×256 | `eace8b71-f045-4d86-b6b1-c0a6f2f4239a` |
| `properti/` | `lampu-jalan` 49×221, `pohon-kecil` 192×173, `semak` 69×55, `tanaman-pot` 49×52 | beragam | `0ed58dbc-943c-4a02-a6b8-77afea10e878` |
| `properti/` | `meja-lapak` 117×127, `papan-nama-ramuan` 64×83, `bangku` 84×61, `karung` 67×55, `tong` 52×66, `peti` 47×49 | beragam | `7a3a4191-ce77-4aa5-98e6-218825a0ef45` |
| `properti/` | tambahan: `tong-air-hujan` 49×82, `papan-petunjuk` 48×79, `payung` 48×47, `lampion` 56×39, `ember` 23×33 | beragam | `a320e318-c593-4f01-8a64-d3848d2f4882` |
| `properti/` | tambahan: `etalase` 133×83, `kotak-bunga` 58×31, `keranjang` 34×32, `pot-kecil` 22×29, `pagar` 100×31 | beragam | `e008f101-3034-445f-a63a-fc88cf3ae0fa` |
| `ikon/` | minuman: `air-mineral`, `teh-botol`, `kopi`, `susu-kotak`, `jus-jeruk`, `minuman-kaleng`, `teh-kotak`, `sirup`, `air-galon` | 20×20 | `38781b1f-9c8e-42e6-b7b2-5eb494723aa4` |
| `ikon/` | makanan ringan: `biskuit`, `keripik`, `cokelat`, `kacang`, `wafer`, `permen`, `roti`, `kerupuk`, `jeli` | 20×20 | `d3df0d2f-8967-475b-aac0-cd1e87167c0b` |
| `ikon/` | sembako: `beras`, `mi-instan`, `gula`, `minyak-goreng`, `telur`, `tepung`, `garam`, `kecap`, `sarden` | 20×20 | `5e59d2ad-5d37-49a2-a358-5b2b28727092` |
| `ikon/` | kebutuhan rumah: `sabun`, `sampo`, `pasta-gigi`, `sikat-gigi`, `deterjen`, `sabun-cuci-piring`, `tisu`, `pembersih-lantai`, `korek-api` | 20×20 | `f6f49b64-3ca1-4d53-a985-b210721bfb74` |

### Dipakai di halaman kasir (Tahap B4, 2 Desember 2026)

Tidak ada aset baru dan tidak ada pemanggilan Higgsfield. Halaman kasir memakai ulang aset A+ di atas:

- `ikon/*.png`: ikon baris barang, bila nama produk cocok, dan ikon yang terbang ke keranjang;
- `properti/peti.png`: ikon cadangan bila tidak ada ikon atau gambar unggahan;
- `latar/konsep-senja.png`: latar cadangan saat WebGL tidak tersedia.

Koin, kilau, dan "+XP" digambar dengan CSS. Potret penjaga adalah karakter zombie milik pemilik (lihat di bawah).

### Struk perkamen (Tahap B5, 7 Desember 2026)

Tidak ada aset baru dan tidak ada pemanggilan Higgsfield. Gulungan perkamen (kertas, rol kayu, ujung kuningan, cap DIBATALKAN) digambar seluruhnya dengan CSS dari warna token HD-2D (`resources/css/hd2d-struk.css`).

## Tahap A (27 November 2026): diganti oleh A+

Versi pertama (resolusi 1k, quality high, diperkecil 4× dengan piksel tengah) memakai nama berkas yang sama. Berkasnya disimpan di luar repo (`tmp/hd2d_lama/`) sampai pemilik menyetujui versi A+. Job: concept v2 `68dd4edb-…`, tekstur `90a28ba0-…`, `d607aa5b-…`, `15c6bf09-…`, `c2616cfd-…`, properti `2d00815b-…`, `e621cd39-…`, ikon `21140b76-…` (lengkap di `docs/hd2d-prompts.txt`).

## Bukan buatan Higgsfield

Karakter penjaga toko (zombie) **bukan** buatan Higgsfield. Itu karakter gambar pemilik di `resources/js/diorama/sprites/referensi/`.

### Greepy (Tahap B2b, 30 November 2026)

`char/greepy-40.png` (40×41 px) adalah salinan kecil dari `char/greepy.png` (2048×2048, satu bingkai) milik pemilik proyek. Pada 30 November 2026 pemilik menyatakan gambar ini buatannya sendiri atau berlisensi untuk dipakai di proyek ini. Gambar ini bukan buatan Higgsfield.

- **Pasca-proses:** konten diperkecil nearest ke 40×41 px (faktor ±41,35, piksel tengah tiap blok) dan alpha dibuat biner (ambang 128). Hasilnya 32 texel per satuan dunia, sama dengan properti.
- **Isi gambar:** tidak digambar ulang, warnanya tidak diubah, dan tidak ada bingkai baru. Semua gerak di adegan dibuat dari transformasi bingkai yang sama.
- **Berkas asli:** `char/greepy.png` (4,1 MB) tidak dimuat di halaman dan tidak di-commit.
