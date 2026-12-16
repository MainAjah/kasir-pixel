# Hard Problem: checkout all-or-nothing

Penjelasan untuk dosen tentang bagian "30% Hard Problem" pada soal. Naskah demonya ada di [`demo.md`](demo.md) bagian "Hard Problem". Rincian teknis API ada di [`api.md`](api.md), dan rancangannya di [`desain.md`](desain.md) bagian 3.

## Soalnya

Seorang kasir memproses keranjang berisi 5 barang. Barang ke-4 ternyata habis karena baru saja dibeli lewat jalur lain (misalnya pembelian online). Bila satu barang gagal, **seluruh** transaksi keranjang harus dibatalkan. Tidak boleh ada barang yang terjual sebagian.

## Jawaban singkat

Semua langkah checkout dijalankan di dalam **satu transaksi database**. Sebelum menulis apa pun, server mengunci semua produk di keranjang, membaca stok terbaru, lalu memeriksa semua barang. Bila ada yang kurang, transaksi dibatalkan (rollback): tidak ada nota, baris nota, pembayaran, atau mutasi stok yang tersimpan. Kasir mendapat daftar lengkap barang yang kurang, dan keranjangnya tetap utuh untuk diperbaiki.

## Dua analogi

- **Paket belanja.** Pelanggan memesan satu paket berisi 5 barang. Bila satu barang tidak bisa dipenuhi, toko membatalkan seluruh paket dan memberi tahu barang mana yang kurang. Toko tidak mengirim 4 barang lalu menagih seolah semuanya beres. Itulah arti *all-or-nothing*.
- **Tanda "sedang dipakai" di rak.** Sebelum menghitung, kasir menggantung tanda "sedang dipakai" di rak setiap barang di keranjangnya. Selama tanda itu ada, orang lain harus menunggu sebentar sebelum mengambil barang dari rak tersebut. Tanda dipasang selalu menurut urutan nomor rak, sehingga dua kasir tidak pernah saling menunggu rak milik yang lain. Begitu transaksi selesai atau dibatalkan, semua tanda dilepas. Di database, tanda ini adalah **kunci baris** (`SELECT … FOR UPDATE`).

## Apa yang bisa salah tanpa pengaman

| Bahaya | Contohnya | Pengamannya |
| --- | --- | --- |
| Data setengah jadi | Barang 1–3 sudah tercatat keluar, barang ke-4 gagal, dan nota tertinggal tanpa pembayaran. | Satu transaksi database; satu kegagalan membatalkan semuanya. |
| Barang terakhir terjual dua kali | Dua kasir sama-sama melihat stok 1 dan sama-sama berhasil menjual. | Kunci baris produk, lalu stok dibaca **dengan kunci** setelahnya. |
| Saling mengunci (deadlock) | Kasir A mengunci Air lalu menunggu Biskuit, sementara kasir B mengunci Biskuit lalu menunggu Air. | Kunci selalu diambil menurut urutan id produk; bila database tetap melaporkan deadlock, transaksi diulang paling banyak 3 kali. |
| Stok minus | Pengurangan tanpa pemeriksaan membuat saldo di bawah nol. | Pemeriksaan stok di kode, ditambah kolom `balance_after` bertipe `UNSIGNED` sebagai pagar di database. |

## Urutan langkah di server

Kode: `App\Actions\Pos\CompleteSale` (dipanggil oleh `POST /api/v1/penjualan` dan oleh kotak kasir di Beranda).

| No | Tahap | Yang dilakukan | Bila gagal |
| --- | --- | --- | --- |
| 0 | Persiapan (di luar transaksi) | Gabungkan baris satuan yang sama dan pastikan semua satuan dikenal dan aktif (`PriceCart::lines`). | `422`, belum ada yang dibuka. |
| 1 | **Mulai** | `DB::transaction(…, 3)`: semua langkah berikut satu paket. | — |
| 2 | **Kunci** shift | Baris shift kasir yang terbuka dikunci, supaya penjualan tidak bersamaan dengan tutup shift. | `422` "Buka shift dulu", rollback. |
| 3 | **Kunci** produk | Semua produk di keranjang dikunci sekaligus, **urut id** (`lockForUpdate`). Checkout lain yang memakai produk yang sama menunggu di sini. | Menunggu, bukan gagal. Bila deadlock tetap terjadi, seluruh transaksi diulang (maks. 3 kali). |
| 3b | Produk **terhapus** | Satuan dan produk keranjang dibaca **dengan kunci** (`ensureNotDeleted`). Produk yang sudah dihapus admin diperlakukan sebagai barang gagal dengan tersedia 0. | `409` dengan `failed_items`, rollback. Belum ada baris yang ditulis. |
| 4 | Hitung harga | Harga dibaca dari database (`PriceCart::price`). Harga yang dikirim browser diabaikan. Uang diterima dicek terhadap total. | `422` "Uang diterima kurang", rollback. |
| 5 | **Validasi ulang** stok | Kebutuhan tiap produk dijumlah dalam satuan dasar (misalnya 1 dus isi 24 ditambah 3 botol = 27 botol). Saldo terakhir tiap produk dibaca **dengan kunci** (`AdjustStock::balance`). Semua barang diperiksa dulu, baru diputuskan. | `409` dengan **semua** barang yang kurang (`failed_items`), rollback. Belum ada baris yang ditulis. |
| 6 | **Tulis** | Nomor nota berikutnya (dikunci, urut per hari), nota, baris nota, mutasi stok keluar per barang (`AdjustStock`, penjaga terakhir yang menolak saldo minus), lalu pembayaran. | Pengecualian apa pun → rollback seluruhnya. |
| 7a | **Komit** | Semua tersimpan bersamaan dan semua kunci dilepas. Sesudah komit, peristiwa `SaleCompleted` dikirim ke diorama. | — |
| 7b | **Batal** | Bila langkah 2–6 melempar pengecualian, Laravel me-rollback transaksi. Tidak ada nota, baris, pembayaran, atau mutasi yang tersisa, dan nomor nota tidak terlewat. | Jawaban `409` atau `422` dengan pesan berbahasa Indonesia. |

Contoh jawaban `409`:

```json
{
  "message": "Stok 2 barang tidak cukup: Sikat gigi (tersedia 0, diminta 1), Gula pasir 1 kg (tersedia 0, diminta 1) (satuan dasar).",
  "rolled_back": true,
  "failed_item": { "product_id": 54, "product_name": "Sikat gigi", "available": 0, "requested": 1 },
  "failed_items": [
    { "product_id": 54, "product_name": "Sikat gigi", "available": 0, "requested": 1 },
    { "product_id": 24, "product_name": "Gula pasir 1 kg", "available": 0, "requested": 1 }
  ]
}
```

`failed_item` (barang pertama) tetap dikirim agar klien lama tidak rusak.

## Temuan dan perbaikan saat audit (Tahap T, 16 Des 2026)

Audit menemukan satu celah nyata, dan sudah diperbaiki:

- **Gejalanya.** Dua kasir menekan Bayar hampir bersamaan untuk barang terakhir (stok 1). Keduanya berhasil. Kartu stok menulis saldo 0 dua kali, padahal jumlah mutasinya −1.
- **Penyebabnya.** MariaDB/MySQL (InnoDB) memakai tingkat isolasi `REPEATABLE READ`. Bacaan biasa di dalam transaksi melihat "foto" database yang diambil pada bacaan biasa pertama. Di checkout, foto itu sudah diambil **sebelum** kasir kedua menunggu kunci produk. Ketika kunci akhirnya didapat, saldo masih dibaca dari foto lama, sehingga penjualan kasir pertama tidak terlihat.
- **Analogi.** Kasir kedua memotret rak, lalu antre di depan tanda "sedang dipakai". Begitu gilirannya tiba, ia menghitung stok dari foto, bukan dari rak.
- **Perbaikannya.** Saldo terakhir kini dibaca dengan **bacaan berkunci** (`SELECT … FOR UPDATE`). Bacaan seperti ini selalu melihat baris terbaru yang sudah dikomit. Kasir kedua sekarang melihat stok 0 dan ditolak `409`. Kodenya ada di `AdjustStock::post()` dan `AdjustStock::balance()`.
- **Kenapa pagar `UNSIGNED` tidak menangkapnya.** Karena saldo lama terbaca 1, hasil hitungnya 1 − 1 = 0. Angka 0 sah bagi kolom `UNSIGNED`, jadi kesalahannya ada di bacaan, bukan di pagar.
- **Perbaikan kecil lain.**
  - Dua satuan dari produk yang sama (dus dan botol) dijumlah dulu sebelum diperiksa.
  - Penolakan kini menyebut **semua** barang yang kurang, bukan hanya yang pertama.
- **Tes regresi** (satu per celah, di berkas tes yang sudah ada):
  - `tests/Feature/Inventory/AdjustStockTest.php`: saldo dibaca dengan `for update`;
  - `tests/Feature/Api/ApiCheckoutTest.php`: `409` menyebut semua barang, dua satuan dijumlah, dan tidak ada yang ditulis.

## Apa yang dilihat kasir

- Dialog penjaga toko menampilkan "**Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah.**", daftar barang yang kurang beserta jumlah tersedia dan diminta, dan tombol **Kembali ke keranjang** yang langsung mendapat fokus.
- Isinya juga diumumkan lewat `aria-live`, sehingga pembaca layar membacakan pesan dan daftar barangnya.
- Keranjang **tidak dikosongkan**. Baris yang kurang ditandai merah dengan catatan, misalnya "tersedia 0, di keranjang 1". Tandanya hilang sendiri setelah jumlahnya dikurangi.
- Setelah ditolak, katalog memuat ulang stok, sehingga lencana barang ikut diperbarui.
- Efek adegan tidak dipakai untuk hasil ini; semuanya tetap terbaca saat gerak dikurangi.

## Hapus produk dan transaksi yang sedang berjalan (16 Des 2026)

Admin bisa menghapus produk dan supplier dari halamannya. Aturannya dijaga supaya hapus tidak merusak transaksi:

- **Hapus lunak.** Produk dan supplier hanya ditandai terhapus (`deleted_at`). Ledger stok, nota, struk, dan penerimaan lama tidak diubah, dan laporan tetap bisa membaca namanya.
- **Ditolak saat shift kasir masih buka.** Produk yang ada di penjualan belum dibatalkan pada shift kasir yang masih buka tidak bisa dihapus: "Produk {nama} ada di penjualan shift kasir yang masih buka. Hapus setelah shift ditutup." Alasannya, penjualan seperti itu masih bisa dibatalkan, dan pembatalan menulis mutasi pembalik untuk produk tersebut.
- **Dihapus saat sudah ada di keranjang.** Bila admin menghapus produk yang belum terjual tetapi sudah ada di keranjang kasir, checkout kasir ditolak seluruhnya dengan `409`. Produk itu tercantum di `failed_items` dengan tersedia 0, sama seperti barang yang stoknya habis (langkah 3b). Keranjang tetap utuh dan barisnya ditandai.
- **Balapan hapus dan bayar.** Hapus produk mengunci baris produk lebih dulu, sama seperti checkout. Bila checkout lebih dulu, hapus menunggu, lalu melihat penjualan baru di shift yang masih buka dan menolak. Bila hapus lebih dulu, checkout melihat produk yang sudah terhapus lewat bacaan berkunci dan menolak. Catatan jujur: urutan ini disimpulkan dari kunci di kode dan diuji berurutan (tes dan demo dua jendela), belum dengan dua proses yang benar-benar bersamaan.
- **Tes regresi:** `tests/Feature/Api/ApiCheckoutTest.php` ("regresi hapus produk"), dan aturan hapus di `tests/Feature/Api/Inventory/ProductApiTest.php`.

## Cara membuktikan secara langsung

1. **Demo dua jendela di aplikasi** (utama, 2–3 menit). Ikuti [`demo.md`](demo.md) bagian "Hard Problem".
   - Kasir mengisi 5 barang dengan Sikat gigi (stok 1) sebagai barang ke-4.
   - Admin menghabiskan Sikat gigi lewat Penyesuaian stok.
   - Kasir menekan Bayar dan transaksi ditolak seluruhnya.
   - Riwayat tidak bertambah, dan kartu stok empat barang lain tidak berubah.
2. **Lewat API** (Postman atau curl). Kirim keranjang yang sama ke `POST /api/v1/penjualan` setelah stok barang ke-4 dihabiskan.
   - Jawabannya `409`, `rolled_back: true`, dan `failed_items`.
   - `GET /api/v1/produk` sebelum dan sesudahnya menunjukkan stok yang sama.
   - Langkahnya ada di [`api.md`](api.md).
3. **Periksa database** (opsional, untuk penguji yang ingin melihat tabelnya). Jalankan kueri ini sebelum dan sesudah percobaan yang ditolak; hasilnya harus sama:

   ```sql
   SELECT COUNT(*) FROM sales;
   SELECT COUNT(*) FROM stock_movements;
   SELECT product_id, balance_after FROM stock_movements
   WHERE id IN (SELECT MAX(id) FROM stock_movements GROUP BY product_id);
   ```
4. **Dua kasir bersamaan.** Dua akun dengan shift masing-masing menekan Bayar untuk barang terakhir hampir bersamaan: tepat satu berhasil dan stok akhirnya 0.
   - Catatan jujur: `php artisan serve` melayani satu permintaan sekali jalan, jadi di laptop demo kedua permintaan sebenarnya berurutan.
   - Balapan sungguhan sudah diuji dengan dua proses PHP terpisah, ditambah koneksi ketiga yang menahan kunci supaya keduanya benar-benar bertabrakan. Sebelum perbaikan keduanya lolos; sesudahnya tepat satu yang lolos. Hasilnya dicatat di `PROGRESS.md` (Tahap T).
5. **Tes otomatis sebagai pendukung.** Jalankan `php artisan test tests/Feature/Api/ApiCheckoutTest.php`. Tes ini memakai database uji `kasir_test`, bukan database pengembangan. Isinya mencakup:
   - skenario soal persis (5 barang, barang ke-4 habis);
   - penolakan beberapa barang sekaligus, termasuk dua satuan dari produk yang sama;
   - produk yang dihapus admin saat sudah ada di keranjang;
   - keranjang dengan urutan id terbalik;
   - harga kiriman klien yang diabaikan.

## Batasan yang disadari

- **Kirim ulang permintaan.** Klik ganda dicegah di layar (tombol mati selama memproses). Bila jaringan mengirim ulang permintaan yang sama, server belum punya kunci idempoten, sehingga bisa tercipta dua nota. Usulan perbaikannya ada di `PROGRESS.md` (Tahap T, butir 5) dan menunggu persetujuan karena butuh perubahan skema atau cache.
- **Deadlock sungguhan** tidak bisa diuji dengan tes Pest satu koneksi. Pencegahannya (urut id dan coba ulang) diuji manual dengan dua proses yang mengunci dalam urutan terbalik, lima putaran, tanpa deadlock.
