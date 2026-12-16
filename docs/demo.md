# Naskah demo (5–7 menit)

Naskah singkat untuk memperlihatkan aplikasi di kelas. Naskah lama yang lebih panjang, beserta tanya jawab, ada di [`presentasi.md`](presentasi.md).

## Persiapan (sebelum demo)

1. Pakai database demo yang boleh dikosongkan, lalu isi data contoh:

   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   npm run build
   php artisan serve
   ```

   `migrate:fresh` **menghapus semua data** di database yang tertulis di `.env`. Jangan jalankan di database yang datanya mau disimpan.

2. Akun demo (admin dan kasir) dan kata sandinya: **lihat seeder** (`database/seeders/DatabaseSeeder.php`).
3. Buka Chrome dengan dua profil atau jendela penyamaran: admin dan kasir, keduanya sudah di halaman login.
4. Seeder sudah membuka satu shift untuk kasir dengan kas awal Rp 200.000 dan mengisi produk contoh (satu sengaja habis: Cokelat batang).
5. Belum ada printer: saat dialog cetak muncul, pilih "Simpan sebagai PDF" atau batalkan.

## Alur

| Waktu | Layar | Yang dilakukan | Yang disampaikan |
| --- | --- | --- | --- |
| 0:00 | Login | Tunjukkan layar judul: toko senja, penjaga toko menyapa. Masuk sebagai **kasir**. | Tampilan HD-2D: sprite pixel di ruang 3D, dengan cahaya, kabut, dan efek kamera. Semua aset dibuat untuk proyek ini. |
| 0:40 | Beranda (kasir) | Kotak kasir di kanan. Ketik "Biskuit", tekan panah bawah lalu Enter. Tambah satu lagi dengan tombol +. Tunjukkan Cokelat batang yang redup dan berlabel "Habis". | Kasir ada di Beranda. Stok dihitung dari ledger, jadi barang habis tidak bisa dijual. |
| 1:30 | Beranda (kasir) | Tekan **Pas**, lalu **Proses Pembayaran**. Tunjukkan "Transaksi berhasil", nomor nota, dan dialog penjaga. Tekan **Cetak Struk**. | Hasil transaksi selalu tampil di panel dan dibacakan pembaca layar; efek koin hanya hiasan. Harga dihitung server. |
| 2:20 | Riwayat dan struk | Tombol **Riwayat**, buka **Struk** nota tadi (gulungan perkamen). | Penjualan tidak pernah diedit. |
| 2:50 | Beranda (admin) | Di jendela admin, buka Riwayat, tekan **Batalkan** pada nota tadi, isi alasan. Lencana berubah menjadi **Batal**. | Void hanya selama shift terbuka, wajib beralasan, dan stok kembali lewat mutasi baru. |
| 3:30 | Inventaris (admin) | **Produk** → kartu stok Biskuit kelapa: baris keluar dan baris pembalik dari void, dengan saldo sesudah tiap baris. Lalu **Barang masuk** → simpan penerimaan 5 bungkus. | Ledger stok hanya bisa ditambah. Koreksi selalu baris baru. |
| 4:20 | Laporan (admin) | **Laporan → Penjualan**, pilih periode hari ini, tekan ekspor CSV. | Laporan dihitung per hari WITA; waktu disimpan UTC. |
| 4:50 | Hak akses | Di jendela kasir, buka alamat `/produk/baru`. Muncul halaman galat **403** dengan penjaga toko dan tombol kembali ke Beranda. | Hak akses dijaga di server, bukan hanya menu yang disembunyikan. |
| 5:20 | Tutup shift (kasir) | Kembali ke kasir, **Tutup shift**, isi uang di laci sesuai jumlah "seharusnya". | Penjualan yang di-void tidak dihitung ke kas. |
| 5:50 | Penutup | (Opsional) Admin membuka `/hd2d-scene-lab?tingkat=4` untuk memperlihatkan mutu terendah. | Mutu adegan turun otomatis di perangkat lemah, dan adegan diganti gambar statis bila WebGL tidak ada. 520 tes Pest dan 492 tes Vitest lulus. |

## Cadangan bila ada masalah

- **Adegan tidak muncul** (WebGL mati atau proyektor lemah): halaman tetap jalan dengan latar gambar statis. Lanjutkan demo seperti biasa.
- **Terkena batas percobaan login:** halaman 429 menyebut lama tunggu. Pakai jendela akun lain atau tunggu satu menit.
- **Port 8000 terpakai:** jalankan `php artisan serve --port=8001` dan sesuaikan `SANCTUM_STATEFUL_DOMAINS` (lihat README).

## Hard Problem: checkout all-or-nothing (2–3 menit)

Soal: kasir checkout 5 barang, lalu barang ke-4 habis karena dibeli online. Bila satu barang gagal, seluruh keranjang batal. Demo ini memperlihatkannya langsung di aplikasi dengan dua jendela. Penjelasan untuk dosen ada di [`hard-problem.md`](hard-problem.md).

### Persiapan (sekitar 5 menit sebelum kelas)

Tidak perlu seeder dan tidak perlu mengubah kode. Semua diatur lewat aplikasi.

1. **Dua jendela berdampingan:** jendela biasa untuk **kasir** dan jendela penyamaran (atau profil lain) untuk **admin**. Akun dan sandinya lihat seeder.
2. **Shift kasir terbuka.** Bila kotak kasir di Beranda meminta kas awal, buka shift dulu.
3. **Barang demo: Sikat gigi.** Stok bawaannya 2, jadi cukup dikurangi satu:
   - di jendela admin buka **Inventaris → Penyesuaian stok**;
   - Produk **Sikat gigi**, Jenis **Koreksi kurang**, Jumlah **1**, Satuan **buah**, Alasan "Persiapan demo";
   - simpan. Halaman pindah ke **Kartu stok** dan saldo terakhirnya **1**.

   Bila stok Sikat gigi sudah berbeda, sesuaikan jumlahnya sampai saldo tepat 1 (Koreksi tambah bila kurang dari 1).
4. **Catat stok awal** empat barang lain yang akan dipakai: **Air mineral 600 ml**, **Biskuit kelapa**, **Gula pasir 1 kg**, dan **Mi instan goreng**. Cukup buka **Inventaris → Produk** dan biarkan tab itu terbuka, atau buka **Kartu stok Biskuit kelapa** di tab admin kedua.
5. **Isi keranjang kasir** (boleh sebelum kelas, keranjang tidak hilang selama halaman tidak dimuat ulang):
   1. Air mineral 600 ml (botol), 2. Biskuit kelapa, 3. Gula pasir 1 kg, **4. Sikat gigi** (lencana "Menipis · 1"), 5. Mi instan goreng (bungkus), masing-masing 1.
   - Tekan **Pas**, tetapi **jangan bayar dulu**.

### Langkah di depan kelas

| Waktu | Jendela | Yang dilakukan | Yang disampaikan |
| --- | --- | --- | --- |
| 0:00 | Kasir | Tunjukkan keranjang 5 barang, total, dan lencana Sikat gigi "Menipis · 1". | Ini keranjang yang sah: semua barang ada saat dimasukkan. |
| 0:20 | Admin | **Penyesuaian stok** → Sikat gigi → **Koreksi kurang 1** → Alasan "Pembelian online" → simpan. Kartu stok menunjukkan saldo **0**. | Ini meniru pembeli online yang mengambil Sikat gigi terakhir di sela kasir menghitung dan membayar. |
| 0:50 | Kasir | Tunjuk lencana yang **masih 1**. Tekan **Proses Pembayaran**. | Layar kasir tidak memuat ulang stok terus-menerus, jadi ia belum tahu. Yang memutuskan adalah server, di dalam satu transaksi database. |
| 1:10 | Kasir | Dialog penjaga toko: "**Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah.**" beserta daftar "Sikat gigi, tersedia 0, diminta 1". | Semua atau tidak sama sekali. Server menyebut setiap barang yang kurang, bukan hanya yang pertama. Pesan ini juga dibacakan pembaca layar. |
| 1:30 | Kasir | Tekan **Kembali ke keranjang** (atau Enter). Keranjang masih berisi 5 barang; baris Sikat gigi bertanda merah dengan catatan "tersedia 0, di keranjang 1". Buka **Riwayat**: tidak ada nota baru. | Keranjang tidak dikosongkan, jadi kasir cukup memperbaiki satu baris. Tidak ada nota yang tercatat. |
| 1:50 | Admin | Muat ulang **Kartu stok Biskuit kelapa** (atau tabel Produk): baris terakhir dan stoknya **sama** dengan sebelum demo. | Barang 1–3 tidak ikut terjual setengah jalan. Tidak ada mutasi yang tersisa. |
| 2:15 | Kasir | (Opsional) Hapus Sikat gigi, lalu **Proses Pembayaran** lagi. Kali ini berhasil dan nota baru muncul. | Begitu keranjang sesuai stok, transaksi berjalan normal. |
| 2:40 | Penutup | — | Server mengunci rak semua barang (urut nomor id), membaca stok terbaru, memeriksa semuanya, baru menulis. Satu gagal berarti semuanya dibatalkan (rollback). |

### Yang dibuktikan

- **Atomik:** tidak ada nota, baris nota, pembayaran, atau mutasi stok yang tersisa dari transaksi yang gagal.
- **Stok konsisten:** stok tidak pernah minus, dan stok empat barang lain tidak berubah.
- **Pesan lengkap:** jawaban server `409` memuat semua barang yang gagal (`failed_items`), dan layar menandai barisnya.
- **Server yang memutuskan:** layar kasir tidak memblokir lebih dulu (lencana masih 1), jadi penolakan benar-benar datang dari pemeriksaan di server.

### Variasi bila ada waktu (30 detik)

- **Dua barang gagal sekaligus:** sebelum langkah 0:50, kurangi juga **Gula pasir** sampai 0. Dialog menyebut dua barang dan dua baris ditandai.
- **Variasi kedua, produk dihapus admin saat sudah ada di keranjang** (opsional untuk dosen, sekitar 1 menit):
  - **Persiapan:** buat satu produk khusus demo, misalnya **Barang demo hapus** (Inventaris → Produk → Tambah produk, lalu Penyesuaian stok → Saldo awal 5). Produk yang dihapus tidak bisa dipulihkan dari aplikasi, jadi jangan pakai produk yang masih dijual.
  - **Kasir:** isi keranjang 5 barang dengan Barang demo hapus di antaranya, lalu tekan **Pas**.
  - **Admin:** **Inventaris → Produk**, tekan ikon tempat sampah merah di baris Barang demo hapus, lalu **Hapus produk**. Hapus diizinkan karena barang itu belum ada di penjualan shift yang masih buka.
  - **Kasir:** tekan **Proses Pembayaran**. Dialognya sama: "Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah." dengan daftar "Barang demo hapus, tersedia 0, diminta 1". Barisnya ditandai, keranjang tetap 5 barang, dan tidak ada nota atau mutasi baru. Keluarkan barang itu dari keranjang, lalu bayar lagi.
  - **Yang disampaikan:** produk yang dihapus diperlakukan seperti barang yang stoknya habis. Server memeriksanya dengan bacaan berkunci setelah semua produk dikunci, jadi hapus yang baru saja terjadi pasti terlihat.
  - **Kebalikannya:** produk yang sudah ada di penjualan pada shift kasir yang masih buka tidak bisa dihapus ("… Hapus setelah shift ditutup."), karena penjualan itu masih bisa dibatalkan dan pembatalan membutuhkan produknya.

### Cadangan

- **Hanya satu layar atau satu akun:** pakai akun **admin** di dua tab satu jendela. Tab 1: kotak kasir di Beranda (admin juga bisa menjual setelah membuka shift). Tab 2: **Penyesuaian stok**. Isi keranjang di tab 1, habiskan Sikat gigi di tab 2, kembali ke tab 1, lalu bayar. Hasilnya sama karena katalog di tab 1 tidak memuat ulang sendiri.
- **Browser bermasalah:** pakai Postman atau curl (`POST /api/v1/penjualan`), lihat [api.md](api.md) bagian "Demo 30% Hard Problem dengan Postman". Jawabannya `409` dengan `failed_items`.
- **Ditanya soal dua kasir yang menekan Bayar bersamaan:** jelaskan kunci baris di [`hard-problem.md`](hard-problem.md). Demo dua jendela untuk kasus ini kurang meyakinkan di `php artisan serve` karena server bawaan itu melayani permintaan satu per satu. Buktinya diuji dengan dua proses PHP terpisah di database uji (lihat PROGRESS.md, Tahap T).

### Sesudah demo

Stok Sikat gigi sekarang 0 (atau berkurang bila nota opsional dibayar). Kembalikan lewat **Penyesuaian stok → Koreksi tambah** dengan alasan "Kembalikan stok sesudah demo". Baris lama tetap ada di kartu stok karena ledger hanya bisa ditambah.
