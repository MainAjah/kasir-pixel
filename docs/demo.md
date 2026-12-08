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

2. Akun demo (admin, kasir, bendahara) dan kata sandinya: **lihat seeder** (`database/seeders/DatabaseSeeder.php`).
3. Buka Chrome dengan tiga profil atau jendela penyamaran: admin, kasir, dan bendahara, semuanya sudah di halaman login.
4. Seeder sudah membuka satu shift untuk kasir dengan kas awal Rp 200.000, empat produk (satu sengaja habis: Cokelat batang), dan lima anggota bersimpanan.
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
| 5:20 | Anggota (bendahara) | Masuk sebagai **bendahara**. Buka salah satu anggota, **setor** simpanan sukarela Rp 5.000, lalu **tarik** Rp 2.000. | Saldo simpanan dihitung dari ledger, bukan satu kolom. |
| 6:00 | Tutup shift (kasir) | Kembali ke kasir, **Tutup shift**, isi uang di laci sesuai jumlah "seharusnya". | Penjualan yang di-void tidak dihitung ke kas. |
| 6:30 | Penutup | (Opsional) Admin membuka `/hd2d-scene-lab?tingkat=4` untuk memperlihatkan mutu terendah. | Mutu adegan turun otomatis di perangkat lemah, dan adegan diganti gambar statis bila WebGL tidak ada. 632 tes Pest dan 248 tes Vitest lulus. |

## Cadangan bila ada masalah

- **Adegan tidak muncul** (WebGL mati atau proyektor lemah): halaman tetap jalan dengan latar gambar statis. Lanjutkan demo seperti biasa.
- **Terkena batas percobaan login:** halaman 429 menyebut lama tunggu. Pakai jendela akun lain atau tunggu satu menit.
- **Port 8000 terpakai:** jalankan `php artisan serve --port=8001` dan sesuaikan `SANCTUM_STATEFUL_DOMAINS` (lihat README).
