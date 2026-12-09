# Kredit aset

Daftar semua aset gambar dan huruf di aplikasi ini, beserta asalnya. Proyek ini tugas kuliah dan tidak dipublikasikan atau dikomersialkan.

## 1. Gambar HD-2D buatan Higgsfield

Semua berkas di `public/assets/hd2d/latar/`, `tekstur/`, `properti/`, dan `ikon/`, serta atlas gerak `char/greepy-anim.png`, dibuat khusus untuk proyek ini dengan **Higgsfield, model GPT Image 2.6** (`gpt_image_2_6`), memakai kredit akun pemilik proyek. Prompt menyebut gaya "original HD-2D-inspired pixel art" tanpa nama game atau studio, dan tidak ada aset dari game lain yang disalin.

| Folder | Isi | Jumlah berkas |
| --- | --- | --- |
| `latar/` | `konsep-senja.png`, latar layar judul dan latar cadangan tanpa WebGL | 1 |
| `tekstur/` | jalan batu, dinding plester, atap genteng, papan kayu | 4 |
| `properti/` | lampu jalan, pohon, semak, meja lapak, tong, peti, etalase, pagar, dan lain-lain | 20 |
| `ikon/` | ikon barang 20×20 (minuman, makanan ringan, sembako, kebutuhan rumah) | 36 |
| `char/greepy-anim.png` | atlas gerak greepy (diam, lari, loncat, menggelinding, berputar), dengan gambar greepy pemilik sebagai acuan | 1 |

**Rincian per aset**, termasuk job Higgsfield, ukuran, dan cara pasca-proses (palet 32 warna, warna mayoritas per blok, alpha biner), ada di [`public/assets/hd2d/CREDITS.md`](public/assets/hd2d/CREDITS.md). Prompt lengkap dan job tiap varian ada di [`docs/hd2d-prompts.txt`](docs/hd2d-prompts.txt).

### Kredit Higgsfield yang terpakai

| Tahap | Tanggal | Isi | Pengaturan | Kredit |
| --- | --- | --- | --- | --- |
| A | 27 Nov 2026 | concept v1 dan v2, 4 tekstur, 2 lembar properti, 1 lembar ikon | 1k–2k, quality high | 12,75 |
| A+ | 30 Nov 2026 | 12 tekstur, 12 lembar properti, 12 lembar ikon (3 varian per kelompok), 2 concept senja | xhigh, 2k (concept 4k) | 137 |
| B2–B7 | Des 2026 | tidak ada generate baru | | 0 |
| G | 9 Des 2026 | 6 lembar gerak greepy × 2 varian (diam dibuat ulang sekali) | xhigh, 2k, transparan | 42 |
| **Jumlah** | | | | **191,75 dari anggaran 300** |

Saldo akun: 987,25 sesudah Tahap A, 840,25 sesudah Tahap A+, 318,25 sesudah Tahap G (360,25 sebelumnya). Tidak ada job yang gagal. Generate ulang hanya sekali, lembar diam Tahap G, atas persetujuan pemilik. Aset Tahap A sudah diganti seluruhnya oleh A+ dengan nama berkas yang sama.

## 2. Gambar milik pemilik proyek (bukan Higgsfield)

| Berkas | Dipakai sebagai | Keterangan |
| --- | --- | --- |
| `resources/js/diorama/sprites/referensi/8-zombie.png` | potret penjaga kasir (Beranda, kasir) | karakter gambar pemilik; tidak digambar ulang |
| `resources/js/diorama/sprites/referensi/9-penjaga-inventaris.png` | potret penjaga inventaris | gambar pilihan pemilik |
| `resources/js/diorama/sprites/referensi/1-…` sampai `7-…png` | pelanggan diorama pixel lama | gambar pilihan pemilik |
| `public/assets/hd2d/char/greepy-40.png` | karakter di adegan HD-2D (sejak Tahap G: masukan skrip atlas dan baris pose asli untuk gerak dikurangi) | salinan kecil 40×41 dari gambar pemilik `greepy.png` (2048×2048, tidak di-commit); pemilik menyatakan gambar ini buatannya sendiri atau berlisensi untuk proyek ini |
| `database/seeders/gambar-produk/DM-*.png` | gambar empat produk contoh | gambar pilihan pemilik, dipasang oleh `DemoDataSeeder` |

Cara pengolahan sprite pemilik (sel, latar yang dibuang, skrip `alat/`) tercatat di [`docs/referensi-karakter/README.md`](docs/referensi-karakter/README.md).

**Hak cipta.** Sebagian karakter dan gambar barang tampak berasal dari karya atau merek pihak lain (termasuk karya penggemar). Sprite no. 6 berasal dari pola kristik karya "Nattmi"; tulisan namanya dibuang dari sprite, jadi pembuatnya dicantumkan di sini. Semua gambar ini hanya untuk tugas kuliah dan demo di kelas, dan tidak boleh dipublikasikan atau dikomersialkan tanpa izin pemegang haknya.

## 3. Gambar yang dibuat dengan kode

- Sprite toko pixel lama (rak, meja kasir, scanner, kantong, koin) digambar sebagai matriks warna di `resources/js/diorama/`.
- Gulungan struk perkamen, koin, kilau, dan "+XP" di halaman kasir digambar dengan CSS (`resources/css/hd2d-struk.css` dan berkas CSS HD-2D lain).
- Efek adegan HD-2D (cahaya, kabut, bloom, tilt-shift) dibuat dengan shader three.js, bukan gambar.

## 4. Huruf

Dimuat lewat `laravel-vite-plugin/fonts` (lihat `vite.config.ts`). Ketiganya berlisensi SIL Open Font License 1.1.

| Huruf | Sumber | Dipakai untuk |
| --- | --- | --- |
| Instrument Sans | Bunny Fonts | teks biasa, tabel, isian |
| Cinzel | Google Fonts | judul dan tombol HD-2D |
| Spectral | Google Fonts | teks dialog dan struk perkamen |

## 5. Bunyi

Tidak ada berkas bunyi di aplikasi ini.
