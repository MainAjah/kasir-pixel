# Kasir Koperasi

Aplikasi web untuk toko koperasi kecil. Kasir dan inventaris ada dalam satu tempat, dengan satu ciri khas: tampilan **HD-2D**, yaitu toko desa fantasi berisi sprite pixel di ruang 3D, dengan penjaga toko yang menyapa kasir di Beranda.

Proyek ini dibuat untuk tugas kuliah dengan Laravel. Ini bukan sistem produksi untuk koperasi sungguhan.

- **Backend:** Laravel 13, Fortify (login), Sanctum (token REST API), spatie/laravel-permission (peran), Pest (tes).
- **Frontend:** Inertia + React 19 + TypeScript, Tailwind CSS 4. Adegan HD-2D digambar dengan three.js dan post-processing (bloom, tilt-shift, grading).
- **Database:** MySQL/MariaDB (XAMPP).

Dokumen lain:

- [docs/hd2d-ringkasan.md](docs/hd2d-ringkasan.md): konsep tampilan HD-2D, teknologi, keputusan desain, hasil ukur, dan batasan.
- [docs/demo.md](docs/demo.md): naskah demo 5–7 menit. Naskah lama beserta tanya jawab ada di [docs/presentasi.md](docs/presentasi.md).
- [docs/desain.md](docs/desain.md): desain data dan batasannya.
- [docs/api.md](docs/api.md): dokumentasi REST API.
- [docs/cetak-struk.md](docs/cetak-struk.md): ukuran kertas struk dan cara mengubahnya bila nanti ada printer thermal.
- [CREDITS.md](CREDITS.md): asal semua gambar dan huruf.

---

## Dua peran

| Peran | Untuk siapa | Yang bisa dibuka |
| --- | --- | --- |
| **Admin** (pengelola koperasi) | Pengurus yang mengelola seluruh operasional | Semua fitur |
| **Kasir** | Petugas yang melayani penjualan | Beranda dengan kotak kasir, riwayat penjualannya sendiri, daftar produk dan stok (hanya lihat) |

Peran bendahara dihapus pada 15 Des 2026 (revisi akhir), setelah halaman anggota dan simpanan dihapus. Hak akses dijaga **di server**, lewat middleware peran di tiap rute dan Gate untuk pos di Beranda. Tombol yang tidak boleh dipakai juga disembunyikan atau diredupkan, tetapi membuka alamatnya langsung tetap ditolak (403). Daftar lengkapnya bisa dilihat admin di halaman **Hak akses**.

## Fitur per peran

**Semua peran**
- **Beranda:** adegan toko HD-2D memenuhi layar, dengan cahaya, genangan, dan tetesan hujan. Mutunya turun otomatis di perangkat lemah, dan adegan diganti gambar statis bila WebGL2 tidak ada atau pengguna memilih gerak dikurangi.
- **Halaman galat** (403, 404, 419, 429) bertema sama, dengan tombol kembali ke Beranda atau ke halaman masuk.

**Kasir (juga bisa dipakai admin)**
- **Kotak kasir di Beranda:** di kanan layar, dengan dialog penjaga toko di kiri bawah. `/kasir` mengarah ke Beranda.
- **Shift:** buka shift dengan kas awal, tutup shift dengan hitungan kas akhir dan selisih.
- **Transaksi:**
  - cari barang atau pindai barcode, tab kategori, daftar barang dengan sisa stok;
  - keranjang dengan tombol + dan −;
  - bayar tunai dengan kembalian dan tombol Pas (uang pas); tombol nominal cepat 20rb, 50rb, 100rb dihapus 15 Des 2026;
  - semua isian uang (uang diterima, kas awal, uang di laci, harga jual, harga beli) otomatis bertitik ribuan saat diketik, misalnya 10.000; yang dikirim ke server tetap angka polos;
  - panel "Transaksi berhasil" dan cetak struk lewat dialog cetak browser (belum ada printer thermal, lihat [docs/cetak-struk.md](docs/cetak-struk.md)).
- **Riwayat transaksi:** tab Semua, Hari Ini, 7 Hari, Bulanan, dengan lencana Selesai/Batal. Kasir hanya melihat penjualannya sendiri.
- **Produk:** daftar produk dan stok, hanya lihat.

**Admin**
- **Inventaris:**
  - kartu angka: total produk, stok tersedia, stok menipis, stok habis;
  - tab Daftar Barang, Stok Masuk, Stok Keluar;
  - kartu stok per produk (riwayat mutasi).
- **Produk dan kategori:** tambah, ubah, nonaktifkan; satuan dan konversi (pcs, pak, dus); barcode; gambar barang.
- **Stok:**
  - **Barang masuk**, dengan supplier dan halaman detail penerimaan;
  - **Penyesuaian stok** (koreksi kurang/tambah, saldo awal);
  - **Supplier.**
- **Batalkan penjualan:** hanya selama shift masih terbuka, dan alasan wajib diisi.
- **Laporan:** penjualan dan inventaris dengan filter periode, plus **ekspor CSV**.
- **Pengguna dan Hak akses:** tambah/ubah pengguna, nonaktifkan (bukan hapus), dan ganti peran.
- **Lab (khusus admin, tidak membaca atau menulis data):**
  - `/hd2d-lab`: pratinjau token warna dan komponen HD-2D;
  - `/hd2d-scene-lab`: adegan penuh dengan panel kendali. Pilihan alamat antara lain `?tingkat=0…4` (paksa tingkat mutu), `?mutu=tinggi|ringan|otomatis`, `?cadangan=1` (latar statis), dan `?bersih=1` (tanpa panel).

---

## Kebutuhan

| Perangkat | Versi | Catatan |
| --- | --- | --- |
| PHP | 8.3 atau lebih baru (diuji di 8.5) | Ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, `openssl` aktif (bawaan XAMPP) |
| Composer | 2.x | |
| Node.js dan npm | Node 20 atau lebih baru (diuji di 26) | |
| MariaDB/MySQL | Bawaan XAMPP | Jalankan **MySQL** dari XAMPP Control Panel |

Pastikan `php`, `composer`, `node`, dan `npm` bisa dipanggil dari terminal:

```bash
php -v
composer -V
node -v
npm -v
```

## Instal dari nol

1. **Ambil kode dan pasang dependensi**

   ```bash
   git clone <alamat-repo> kasir
   cd kasir
   composer install
   npm install
   ```

2. **Buat dua database** di phpMyAdmin (http://localhost/phpmyadmin), dengan collation `utf8mb4_unicode_ci`:
   - `kasir`: database aplikasi;
   - `kasir_test`: database khusus tes (dipakai `php artisan test`, lihat `phpunit.xml`).

3. **Siapkan `.env`**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Lalu ubah bagian database di `.env`. Nilai bawaan `.env.example` masih `_scaffold`.

   **Wajib di setiap lingkungan (lokal, demo, server):** `.env` harus berisi `APP_LOCALE=id`. Tanpa baris ini pesan galat validasi tampil dalam bahasa Inggris, karena bawaan Laravel `en`. `.env.example` sudah berisi `APP_LOCALE=id`, tetapi `.env` lama yang disalin sebelum Tahap 11E perlu diubah sendiri. Tes tidak terpengaruh, karena `phpunit.xml` memaksakan `id`.

   **Zona waktu:** timezone aplikasi untuk tanggal bisnis adalah **`Asia/Makassar` (WITA, UTC+8)**, lewat `APP_DISPLAY_TIMEZONE` (bawaannya sudah `Asia/Makassar`). Database tetap menyimpan UTC (`config/app.php` `timezone`), jadi itu jangan diubah. Tanggal di nomor nota, batas hari laporan, jam header, dan waktu di REST API (ISO 8601, `+08:00`) semuanya WITA. Rinciannya ada di [docs/api.md](docs/api.md#zona-waktu-tahap-z).

   ```dotenv
   APP_NAME="Kasir Koperasi"
   APP_DISPLAY_TIMEZONE=Asia/Makassar
   APP_LOCALE=id
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=kasir
   DB_USERNAME=root
   DB_PASSWORD=
   ```

   Biarkan `APP_ENV=local`. Data contoh hanya diisi di lingkungan `local`.

4. **Buat tabel dan isi data demo**

   ```bash
   php artisan migrate --seed
   php artisan storage:link
   ```

   Seeder membuat:
   - tiga akun demo;
   - kategori dan empat produk bergambar, dengan stok penuh, setengah, sedikit, dan kosong;
   - satu shift kasir yang sudah terbuka.

   `storage:link` diperlukan agar gambar barang tampil.

   Untuk mengulang dari awal (**menghapus semua data** di database `kasir`):

   ```bash
   php artisan migrate:fresh --seed
   ```

## Akun demo

Kata sandi akun demo: **lihat seeder** (`database/seeders/DatabaseSeeder.php`).

| Peran | Email |
| --- | --- |
| Admin | `admin@kasir.test` |
| Kasir | `kasir@kasir.test` |

> Akun ini hanya untuk demo. Kata sandinya sengaja lemah dan dibuat oleh `DatabaseSeeder`. Jangan memakai seeder ini di server yang bisa diakses orang lain.

## Menjalankan

Buka dua terminal di folder proyek:

```bash
# Terminal 1: server Laravel
php artisan serve
```

```bash
# Terminal 2: Vite (aset React dan CSS)
npm run dev
```

Lalu buka **http://localhost:8000**. Alamat `/` mengalihkan ke halaman masuk, atau ke Beranda (`/dashboard`) bila sudah masuk.

Tanpa server Vite, halaman tampil kosong. Sebagai gantinya, bisa juga `npm run build` sekali, lalu cukup `php artisan serve`. Jalankan `npm run build` lagi setiap kali kode frontend berubah.

**Bila port 8000 sudah terpakai**, pakai port lain dan daftarkan port itu untuk cookie sesi Sanctum. Tanpa itu, halaman bisa terbuka tetapi panggilan API gagal 401:

```bash
php artisan serve --port=8001
```

```dotenv
SANCTUM_STATEFUL_DOMAINS=localhost:8001,127.0.0.1:8001
```

Ganti juga `8000` di contoh alamat README ini dengan port yang dipakai.

## REST API

Alamat dasar `http://localhost:8000/api/v1`, format JSON.

Sejak Tahap 11 semua data aplikasi dibaca dan ditulis lewat API ini. Halaman Inertia hanya kerangka yang memanggil API dengan cookie sesi (Sanctum stateful). Rute tulis web yang tersisa hanya login (Fortify) dan Pengaturan (profil, kata sandi). Pesan galat validasi berbahasa Indonesia (`lang/id/validation.php`, `APP_LOCALE=id`).

| Metode | Jalur | Gunanya |
| --- | --- | --- |
| `POST` | `/token` | Ambil token Bearer (email dan kata sandi akun) |
| `GET` | `/produk` | Produk aktif, stok dari ledger, satuan, dan harga |
| `POST` | `/keranjang/hitung` | Hitung total keranjang dengan harga server, tanpa menyimpan |
| `POST` | `/penjualan` | Checkout **all-or-nothing**: satu barang gagal berarti seluruh keranjang di-rollback (409) |
| `GET` | `/penjualan/{id}` | Detail nota |
| `GET` | `/produk/{id}/mutasi` | Mutasi stok (kartu stok), khusus admin |
| | `/inventaris/…`, `/kategori`, `/supplier`, `/penerimaan`, `/koreksi-stok` | Inventaris (admin; daftar barang juga kasir) |
| | `/kasir/…`, `/penjualan`, `/beranda/…` | Shift, riwayat, pembatalan, dan data Beranda |
| | `/laporan/…` | Laporan penjualan dan inventaris, JSON atau CSV (admin) |
| | `/pengguna/…`, `/hak-akses/…` | Kelola pengguna, peran, aktif/nonaktif (admin) |

Contoh singkat dengan curl:

```bash
curl -s -X POST http://localhost:8000/api/v1/token \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"kasir@kasir.test","password":"<kata-sandi>","device_name":"curl"}'

curl -s http://localhost:8000/api/v1/produk \
  -H "Accept: application/json" -H "Authorization: Bearer <token>"
```

Penjelasan lengkap tiap endpoint, kode galat, dan langkah demo skenario "barang ke-4 habis" ada di [docs/api.md](docs/api.md).

## Menjalankan tes

```bash
# Tes server (Pest), memakai database kasir_test
php artisan test

# Tes frontend (Vitest)
npx vp test run

# Pemeriksaan tipe, lint, dan gaya kode
npx tsc --noEmit
npx vp lint
./vendor/bin/pint --test
```

- Saat ini (15 Desember 2026) ada **518 tes Pest** dan **492 tes Vitest**, dan semuanya lulus.
- Tes Pest mencakup aturan stok, kasir, pembatalan, laporan, hak akses per peran (403), kecocokan angka Beranda dengan laporan, dan REST API. Untuk REST API, skenario soal "5 barang, barang ke-4 habis, semuanya di-rollback" dites persis di `tests/Feature/Api/ApiCheckoutTest.php`.
- Catatan: menjalankan Vitest menghapus berkas huruf milik server Vite. Bila huruf judul hilang di browser, hentikan lalu jalankan ulang `npm run dev`.

## Struktur folder singkat

```text
app/
  Actions/        logika bisnis, satu kelas satu aksi
                  (CompleteSale, PriceCart, VoidSale, AdjustStock, ReceiveStock, laporan)
  Enums/          peran, jenis mutasi stok, pos di Beranda
  Http/
    Controllers/  controller tipis yang memanggil Action (Api/ untuk REST API)
    Requests/     validasi isian
  Models/         model Eloquent; ledger memakai Concerns/AppendOnly
  Support/        AccessMap (peta hak akses), periode laporan, penulis CSV
database/
  migrations/     skema tabel
  seeders/        akun demo dan data contoh (beserta gambar produk)
resources/
  css/hd2d*.css   tema HD-2D (token warna, panel, halaman, kasir, struk, login)
  js/
    pages/        halaman Inertia (dashboard, kasir, inventaris, laporan, pengguna, galat, ...)
    components/   komponen bersama (hd2d/ untuk tema HD-2D, layout, ui)
    hd2d/scene/   adegan three.js: bangunan, sprite, cuaca, air, post-processing, penjaga mutu
    diorama/      sisa mesin lama yang masih dipakai: sprite pemilik (zombie dan lainnya), loop, pengukur beban
public/assets/hd2d/  gambar HD-2D (latar, tekstur, properti, ikon, karakter)
routes/           web.php, pos.php, inventory.php, admin.php, api.php (REST API)
tests/Feature/    tes Pest (Api/ untuk REST API)
docs/             skema, desain, dokumentasi API, ringkasan HD-2D, naskah demo, bahan presentasi
```

## Desain dan batasan (ringkas)

- **Stok berbentuk ledger yang hanya bisa ditambah.** Angka stok dihitung dari catatan mutasi, bukan dari satu kolom yang ditimpa. Koreksi dibuat sebagai baris baru (pembalik).
- **Penjualan tidak pernah diedit.** Pembatalan dicatat di tabel terpisah (`sale_voids`), dan stok dikembalikan lewat mutasi baru.
- **Harga selalu dari server.** Browser hanya mengirim barang dan jumlah.
- **Checkout all-or-nothing.** Semua langkah checkout ada dalam satu transaksi database; bila satu barang gagal, seluruh keranjang di-rollback. Produk dikunci berurutan supaya dua checkout bersamaan tidak saling mengunci (deadlock).
- **Batasan:** perlindungan ini ada di tingkat aplikasi (model dan Action), **tanpa trigger database**. Mengubah tabel langsung lewat phpMyAdmin tetap bisa.
- **Anggota dan simpanan dihapus (15 Des 2026, revisi akhir).** Halaman, REST API, dan kodenya sudah tidak ada, termasuk kolom anggota di kasir dan struk. Tabel `members` dan `savings_ledger` serta kolom `sales.member_id` **sengaja dibiarkan** di database beserta isinya; cara membersihkannya nanti ada di `PROGRESS.md`.
- **Peran bendahara dihapus (15 Des 2026, revisi akhir).** Peran tinggal admin dan kasir. Migration data `2026_12_15_000000_remove_bendahara_role` menghapus peran itu dan meng-soft-delete dua akun bendahara lama; `down()` memulihkannya.
- **Sengaja tidak dibuat untuk versi tugas:** QRIS, diskon, mode offline, SHU, pinjaman, Reverb, dan lainnya. Daftar lengkap beserta alasannya ada di [docs/desain.md](docs/desain.md).

## Tentang aset gambar

- **Gambar HD-2D** (latar, tekstur, properti, ikon barang) dibuat untuk proyek ini dengan Higgsfield (GPT Image 2.6), lalu diolah menjadi pixel art dengan skrip.
- **Karakter penjaga** (zombie), **ikon menu**, dan **gambar barang contoh** diolah dari gambar yang dipilih pemilik proyek, dan sebagian tampak berasal dari karya atau merek pihak lain.
- Aset itu dipakai **hanya untuk keperluan tugas dan demo**, tidak untuk dipublikasikan atau dikomersialkan. Daftar lengkapnya ada di [CREDITS.md](CREDITS.md).
