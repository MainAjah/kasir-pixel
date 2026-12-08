# Ringkasan tampilan HD-2D

Ringkasan pergantian tampilan dari tema pixel 24 warna ke tema **HD-2D** (Tahap B1 sampai B7, 27 November sampai 8 Desember 2026). Catatan rinci per tahap ada di bagian arsip `PROGRESS.md`.

Pergantian ini hanya mengubah tampilan. Logika bisnis, Action, database, REST API, dan hak akses tidak berubah, dan tidak ada migration baru untuk tema ini.

## Konsep

- **Gaya:** toko kecil di desa fantasi pada senja dan malam, digambar sebagai adegan 3D berisi sprite pixel art (gaya "HD-2D": piksel datar di ruang 3D dengan cahaya, bayangan, kabut, dan efek kamera). Semua aset dibuat untuk proyek ini; tidak ada aset game lain yang disalin.
- **Penjaga toko:** karakter zombie gambar pemilik berdiri di lapak dan menyapa lewat kotak dialog di kiri bawah. Gambarnya tidak digambar ulang.
- **Panel:** latar gelap dengan garis emas tipis ganda dan berlian kecil di sudut. Judul memakai huruf Cinzel, isi memakai Spectral, dan teks biasa atau isian memakai Instrument Sans.
- **Data lebih dulu, efek mengikuti data.** Hasil transaksi (bayar berhasil, stok habis, void) selalu tampil di panel dan diumumkan lewat `aria-live`. Efek adegan (kilatan, koin, "+XP") hanya hiasan, dan adegan diam bila pengguna memilih gerak dikurangi.

## Halaman

| Halaman | Peran | Isi |
| --- | --- | --- |
| Login dan halaman auth lain | tamu | Layar judul: adegan HD-2D di login, latar gambar statis di lupa sandi, atur ulang sandi, 2FA, dan konfirmasi sandi |
| Beranda (`/dashboard`) | semua | Adegan penuh layar. Admin dan kasir melihat kotak kasir di kanan (cari, daftar barang, keranjang, bayar) dan dialog penjaga di kiri bawah. Bendahara hanya melihat adegan. |
| Riwayat, struk, shift, tutup shift | admin, kasir | Tabel riwayat dengan tab periode, struk berbentuk gulungan perkamen, ringkasan dan penutupan shift |
| Inventaris | admin (produk juga kasir) | Produk, kartu stok, barang masuk, penyesuaian stok, stok keluar, supplier, kategori |
| Laporan | admin | Penjualan dan inventaris, dengan filter periode dan ekspor CSV |
| Anggota dan simpanan | admin, bendahara | Daftar anggota, buku simpanan, setor, tarik, koreksi, anggota keluar |
| Pengguna dan hak akses | admin | Kelola akun dan peran |
| Pengaturan | semua | Profil, keamanan, tampilan |
| Halaman galat | semua | 403, 404, 419, 429, dan (tanpa mode debug) 500 dan 503, dengan latar statis dan dialog penjaga |
| `hd2d-lab`, `hd2d-scene-lab` | admin | Lab komponen dan lab adegan untuk pengujian, tidak membaca atau menulis data |

`/` mengalihkan tamu ke login dan pengguna yang sudah masuk ke Beranda. Halaman kasir sendiri sudah tidak ada: `/kasir` mengarah ke Beranda.

## Teknologi

- **three.js 0.187** untuk adegan (`resources/js/hd2d/scene/`). Sprite pixel di bidang datar, tekstur dengan filter *nearest*, dan kerapatan 32 texel per satuan dunia.
- **Post-processing** dari `three/addons` (`post.ts`): RenderPass, lalu clamp, UnrealBloomPass, tilt-shift horizontal dan vertikal (fokus di meja lapak), dan grading (saturasi, split-toning, vinyet, kilatan, grain), lalu OutputPass dengan tone mapping ACES Filmic. Target render HalfFloat agar cahaya terang sampai ke bloom.
- **Cuaca dan air:** genangan dengan pantulan, riak, dan tetesan (`puddles.ts`, `water.ts`, `weather.ts`).
- **Penjaga mutu otomatis** (`quality.ts`): lima tingkat. Bila beban bingkai berat, efek dimatikan bertahap: riak dan percikan, pantulan genangan, separuh tetesan, lalu post-processing dan bayangan. Bila tingkat terakhir masih berat, adegan diganti gambar latar statis.
- **Batas beban:** loop 30 FPS, `pixelRatio` paling besar 1,5. Bila WebGL2 tidak ada, three.js tidak diunduh sama sekali dan latar statis `konsep-senja.png` dipakai.
- **Aset gambar:** dibuat dengan Higgsfield (model GPT Image 2.6), lalu diolah dengan skrip Node menjadi palet 32 warna, piksel rata per blok, dan alpha biner. Total 149,75 kredit dari anggaran 300. Rinciannya di [`CREDITS.md`](../CREDITS.md).
- **Halaman:** Inertia + React 19, CSS tema di `resources/css/hd2d*.css`.

## Keputusan desain

- **Kasir di Beranda** (keputusan pemilik, 7 Desember 2026): satu kotak kerja di kanan setinggi layar, dengan zoom adegan sama dengan halaman kasir lama. Di bawah 768 px, adegan menjadi pita di atas dan keranjang menjadi lembar bawah.
- **Batas percobaan login tetap halaman 429 penuh**, tidak dipindah ke dialog di login.
- **Halaman galat tanpa WebGL:** latar gambar statis agar ringan dan pasti tampil. Kode HTTP tidak berubah, dan pesan pengecualian tidak pernah dikirim ke browser. 500 dan 503 tetap memakai halaman galat Laravel saat `APP_DEBUG` menyala.
- **Tanpa rute fallback:** rute cadangan sempat dicoba agar halaman 404 bisa membaca sesi, tetapi itu mengubah respons 405 untuk rute lain. Akibatnya, 404 untuk alamat yang tidak dikenal memakai tombol umum "Kembali ke halaman awal".
- **Kertas struk tidak diubah** karena belum ada printer. Cara mengubahnya ada di [`cetak-struk.md`](cetak-struk.md).
- **Waktu:** disimpan UTC, ditampilkan WITA (`Asia/Makassar`).
- **Lab hanya untuk admin**, dan tombol mutu di lab hanya untuk pengujian. Halaman biasa memakai mutu otomatis tanpa tombol.

## Hasil ukur akhir (Tahap B7, 8 Desember 2026)

Chrome headless dengan ANGLE D3D11 di GPU Intel UHD.

- **Halaman:** 58 pasangan halaman dan peran diuji di 1920×1080, 1366×768, dan 390×844. Semua berstatus sesuai rute, tanpa gulir mendatar, dan tanpa galat konsol yang tidak diharapkan.
- **Kontras dari piksel nyata:** terendah 5,5:1, kecuali baris barang habis yang sengaja nonaktif dan satu label di lab adegan (lihat batasan).
- **Lighthouse aksesibilitas:** 100 di login, Beranda, riwayat, buku anggota, penerimaan barang, hak akses, dan laporan; 96 di Produk.
- **FPS:** 27–28 di semua tingkat mutu dan di Beranda, kasir, dan login. Ini batas 30 FPS. Draw call per bingkai turun dari 118 (tingkat 0) ke 80 (tingkat 4).
- **Kebocoran WebGL:** setelah 20 kali keluar-masuk Beranda dan 20 kali keluar-masuk login, semua 42 konteks dilepas dan tidak ada kanvas yang tertinggal.
- **Waktu muat:** halaman tabel 0,30–0,37 detik sampai baris tampil; Beranda 0,6 detik sampai kanvas tampil.
- **Bundel (gzip):** inti aplikasi 151,9 KB; halaman 17,6 KB (galat) sampai 74,9 KB (Beranda); chunk adegan three.js ±100 KB, hanya di login, Beranda, dan lab adegan.
- **Tes:** Pest 632, Vitest 248, ditambah Pint, tsc, lint, dan build, semuanya lulus.

## Batasan yang diketahui

- **Butuh WebGL2 untuk adegan.** Tanpa WebGL2, atau bila perangkat terlalu lambat, pengguna melihat gambar latar statis.
- **Baris barang habis** di kotak kasir sengaja redup (opacity 0,45), jadi kontrasnya 2,2–3,9:1. Ini pengecualian WCAG untuk kontrol nonaktif, dan status "Habis" juga tertulis.
- **Struk di printer biasa:** aturan `@page` saat ini tidak sah, jadi ukuran kertas ikut dialog cetak, dan di A4 struk tidak rata kiri. Lihat [`cetak-struk.md`](cetak-struk.md).
- **Lab admin:** tidak punya judul `h1` yang terlihat, dan satu label di lab adegan 3,61:1 di layar HP.
- **Kotak centang tabel produk** 18×18 px, di bawah saran 24 px (Lighthouse `target-size`).
- **Belum ada `meta description`** (skor SEO Lighthouse 91). Ini tidak penting untuk aplikasi internal.
- **Beranda tidak menyiarkan penjualan kasir lain secara langsung.** Reverb tidak dipasang (bonus Tahap 8).
- **Sisa kode lama:** folder `resources/js/diorama/` masih menyimpan sprite pemilik dan pembantu yang dipakai tema baru, jadi namanya tidak lagi cocok. `pages/welcome.tsx` dan `docs/prototipe/` tidak dipakai.
- **Pengukuran di satu mesin** (Intel UHD, Chrome headless). Angka di perangkat lain bisa berbeda.
