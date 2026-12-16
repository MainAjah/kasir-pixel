# REST API Kasir Koperasi

REST API untuk perhitungan total, checkout, dan mutasi stok. Layar kasir di aplikasi juga memakai API ini saat menekan **Proses Pembayaran**.

- **Alamat dasar:** `http://localhost:8000/api/v1`
- **Format:** JSON. Kirim header `Accept: application/json` dan, untuk POST, `Content-Type: application/json`.
- **Uang:** bilangan bulat rupiah, tanpa desimal.
- **Stok:** satuan dasar (misalnya botol, bungkus). Satu dus berisi 24 berarti 24 satuan dasar.
- **Waktu (sejak Tahap Z):** ISO 8601 dengan offset zona toko WITA, misalnya `"2026-12-02T00:30:00+08:00"`. Tanggal tanpa jam tetap `Y-m-d`, bulan `Y-m`. Lihat [Zona waktu](#zona-waktu-tahap-z).
- **Kode:** `routes/api.php` dan `app/Http/Controllers/Api/`. Tesnya ada di `tests/Feature/Api/`.

## Autentikasi

Ada dua cara masuk. Keduanya memakai akun dan hak akses yang sama dengan aplikasi.

| Klien | Cara | Keterangan |
| --- | --- | --- |
| Postman, curl, aplikasi lain | **Token Bearer** (Laravel Sanctum) | Ambil token lewat `POST /token`, lalu kirim `Authorization: Bearer <token>` di setiap permintaan. |
| Layar kasir di browser | **Cookie sesi** (Sanctum stateful) | Kasir yang sudah login langsung memanggil API dengan cookie sesinya dan header `X-XSRF-TOKEN`. Tidak perlu token. |

### Ambil token

```http
POST /api/v1/token
```

```json
{ "email": "kasir@kasir.test", "password": "password", "device_name": "postman" }
```

Jawaban `201`:

```json
{
  "token": "3|Xk9...",
  "token_type": "Bearer",
  "user": { "id": 2, "name": "Kasir Satu", "email": "kasir@kasir.test", "role": "kasir", "role_label": "Kasir" }
}
```

- **Sandi salah atau email tidak dikenal:** `422` ("Email atau kata sandi salah.").
- **Akun nonaktif:** `422` ("Akun Anda dinonaktifkan."). Token milik akun yang kemudian dinonaktifkan ditolak `403`.
- **Batas percobaan:** paling banyak 10 kali per menit.

### Cabut token

```http
DELETE /api/v1/token
```

Jawaban `200` `{"message": "Token dicabut."}`. Setelah itu token tidak berlaku lagi (`401`).

## Daftar endpoint

| Metode | Jalur | Peran | Gunanya |
| --- | --- | --- | --- |
| `POST` | `/token` | siapa saja | Ambil token |
| `DELETE` | `/token` | login | Cabut token |
| `GET` | `/produk` | kasir, admin | Database inventaris: produk aktif, stok, satuan, harga |
| `GET` | `/produk/{id}` | kasir, admin | Satu produk |
| `POST` | `/keranjang/hitung` | kasir, admin | **Perhitungan total** keranjang tanpa menyimpan |
| `POST` | `/penjualan` | kasir, admin | **Checkout all-or-nothing** |
| `GET` | `/penjualan/{id}` | kasir (notanya sendiri), admin | Detail nota |
| `GET` | `/produk/{id}/mutasi` | admin | **Mutasi stok** (kartu stok) |
| `GET` | `/inventaris/ringkasan` | kasir, admin | Kartu angka Inventaris (Tahap 11B) |
| `GET` | `/inventaris/produk` | kasir, admin | Daftar Barang berhalaman, termasuk produk nonaktif |
| `GET` | `/inventaris/opsi` | admin | Pilihan form: kategori, produk aktif + satuan, supplier aktif |
| `POST`, `GET`, `PUT` | `/inventaris/produk`, `/inventaris/produk/{id}` | admin | Tambah, isi form, ubah (termasuk aktif/nonaktif) |
| `DELETE` | `/inventaris/produk/{id}` | admin | Hapus lunak produk (16 Des 2026) |
| `POST`, `DELETE` | `/inventaris/produk/{id}/gambar` | admin | Unggah atau lepas gambar barang |
| `GET`, `POST`, `PUT`, `DELETE` | `/kategori`, `/kategori/{id}` | admin | Kategori |
| `GET`, `POST`, `PUT` | `/supplier`, `/supplier/{id}` | admin | Supplier |
| `POST` | `/supplier/{id}/nonaktifkan`, `/supplier/{id}/aktifkan` | admin | Aktif/nonaktif supplier |
| `DELETE` | `/supplier/{id}` | admin | Hapus lunak supplier (16 Des 2026) |
| `GET`, `POST` | `/penerimaan`, `/penerimaan/{id}` | admin | Barang masuk: daftar, catat, detail |
| `POST` | `/koreksi-stok` | admin | Saldo awal atau koreksi tambah/kurang |
| `GET` | `/stok-keluar` | admin | Mutasi yang mengurangi stok |
| `GET` | `/kasir` | kasir, admin | Layar kasir: shift aktif, kasir, katalog (Tahap 11C) |
| `POST` | `/kasir/shift` | kasir, admin | Buka shift (kas awal) |
| `GET`, `POST` | `/kasir/shift/tutup` | kasir, admin | Ringkasan sebelum tutup, lalu tutup shift |
| `GET` | `/kasir/shift/{id}` | pemilik shift, admin | Hasil shift |
| `GET` | `/kasir/barcode/{kode}`, `/kasir/cari?q=` | kasir, admin | Scan barcode dan cari barang |
| `POST` | `/kasir/peristiwa` | kasir, admin | Relai animasi "transaksi dibuka" dan "barang dipindai" |
| `GET` | `/penjualan?periode=` | kasir (miliknya), admin (shift terbuka) | Riwayat penjualan |
| `POST` | `/penjualan/{id}/batal` | admin | Batalkan penjualan di shift yang masih terbuka |
| `GET` | `/beranda`, `/beranda/peristiwa`, `/beranda/pos/{pos}` | semua peran (pos dijaga per peran) | Data awal diorama, polling 5 detik, membuka pos |
| `POST` | `/diorama/simulasi` | admin | Satu penjualan acak untuk demo diorama |
| `GET` | `/laporan/penjualan`, `/laporan/penjualan.csv` | admin | Laporan penjualan (JSON atau CSV) per periode dan kasir (Tahap 11A) |
| `GET` | `/laporan/inventaris`, `/laporan/inventaris.csv` | admin | Laporan inventaris (JSON atau CSV) per periode |
| `GET`, `POST` | `/pengguna`, `/pengguna/{id}` (+ `PUT`) | admin | Daftar, tambah, detail, ubah pengguna (Tahap 11E) |
| `POST` | `/pengguna/{id}/nonaktifkan`, `/pengguna/{id}/aktifkan` | admin | Aktif/nonaktif pengguna |
| `GET` | `/hak-akses` | admin | Kartu peran, peta akses, daftar pengguna |
| `PUT` | `/hak-akses/pengguna/{id}` | admin | Ganti peran satu pengguna |

Peran tinggal admin dan kasir; peran bendahara dihapus pada 15 Des 2026. Pengguna tanpa peran mendapat `403` di endpoint kasir dan stok, sama seperti di aplikasi. Endpoint anggota dan simpanan sudah dihapus (lihat bagian "Anggota dan simpanan").

## Produk

```http
GET /api/v1/produk
```

```json
{
  "data": [
    {
      "id": 14,
      "sku": "DM-101",
      "name": "Air mineral 600 ml",
      "category": "Minuman",
      "stock": 59,
      "min_stock": 10,
      "image_url": "/storage/produk/abc.png",
      "units": [
        {
          "product_unit_id": 31,
          "product_id": 14,
          "unit_name": "botol",
          "conversion": 1,
          "price": 3500,
          "barcode": "8990000000101",
          "stock_base": 59,
          "stock_units": 59
        },
        {
          "product_unit_id": 32,
          "product_id": 14,
          "unit_name": "dus",
          "conversion": 24,
          "price": 80000,
          "barcode": "8990000000118",
          "stock_base": 59,
          "stock_units": 2
        }
      ]
    }
  ]
}
```

- **Isi daftar:** hanya produk aktif.
- **Stok:** dibaca dari ledger `stock_movements`, yaitu `balance_after` mutasi terakhir.
- **Keranjang:** `product_unit_id` adalah yang dikirim saat menghitung dan checkout.
- **Satu produk:** `GET /produk/{id}` memberi bentuk yang sama di `data`. Produk nonaktif menjawab `404`.

## Hitung total

```http
POST /api/v1/keranjang/hitung
```

```json
{
  "items": [
    { "product_unit_id": 31, "qty": 2 },
    { "product_unit_id": 40, "qty": 1 }
  ]
}
```

Jawaban `200`:

```json
{
  "data": {
    "items": [
      {
        "product_unit_id": 31, "product_id": 14, "product_name": "Air mineral 600 ml", "unit_name": "botol",
        "qty": 2, "base_qty": 2, "unit_price": 3500, "line_total": 7000,
        "stock_available": 59, "stock_enough": true
      },
      {
        "product_unit_id": 40, "product_id": 17, "product_name": "Cokelat batang", "unit_name": "batang",
        "qty": 1, "base_qty": 1, "unit_price": 12000, "line_total": 12000,
        "stock_available": 0, "stock_enough": false
      }
    ],
    "total": 19000,
    "all_stock_enough": false
  }
}
```

- **Tidak menyimpan apa pun** dan tidak butuh shift kasir.
- **Harga selalu dari database.** Kolom harga yang dikirim klien diabaikan.
- **Baris satuan sama** digabung. Bila satu produk muncul dalam dua satuan (pcs dan dus), kebutuhan stoknya dijumlah.
- **Info stok hanya peringatan.** Stok bisa berubah sebelum bayar; yang memutuskan adalah checkout.

## Checkout (all-or-nothing)

```http
POST /api/v1/penjualan
```

```json
{
  "items": [
    { "product_unit_id": 31, "qty": 1 },
    { "product_unit_id": 35, "qty": 1 }
  ],
  "tendered": 20000
}
```

Jawaban `201`:

```json
{
  "data": {
    "id": 4,
    "number": "INV-20261124-0001",
    "created_at": "2026-11-24 15:54:10",
    "cashier": "Kasir Satu",
    "total": 12000,
    "tendered": 20000,
    "change": 8000,
    "method": "cash",
    "is_voided": false,
    "items": [
      { "product_id": 14, "product_unit_id": 31, "name": "Air mineral 600 ml", "unit": "botol", "qty": 1, "unit_price": 3500, "line_total": 3500 },
      { "product_id": 16, "product_unit_id": 35, "name": "Keripik singkong", "unit": "bungkus", "qty": 1, "unit_price": 8500, "line_total": 8500 }
    ],
    "receipt_url": "http://localhost:8000/kasir/penjualan/4/struk"
  }
}
```

**Cara kerjanya** (`App\Actions\Pos\CompleteSale`), semuanya dalam **satu transaksi database**:

1. Kunci shift kasir yang terbuka.
2. **Kunci semua produk di keranjang sekaligus, menurut urutan id** (anti-deadlock).
3. Hitung harga dari database (`PriceCart`, sama dengan endpoint hitung).
4. **Periksa stok semua barang sebelum menulis** (Tahap T). Kebutuhan satu produk dari beberapa satuan dijumlah dalam satuan dasar, dan saldo terakhir dibaca dengan kunci (`SELECT … FOR UPDATE`), sehingga penjualan lain yang baru dikomit pasti terlihat. Bila ada yang kurang, semua barang yang gagal dikembalikan sekaligus.
5. Tulis nota, lalu per barang: baris nota dan mutasi stok keluar (`AdjustStock`, penjaga terakhir: saldo tidak boleh minus).
6. Tulis pembayaran.
7. Bila **satu saja** langkah gagal, seluruh transaksi di-**rollback**: tidak ada nota, baris, pembayaran, atau mutasi stok yang tersisa.

Penjelasan lengkap dengan analogi untuk presentasi ada di [hard-problem.md](hard-problem.md).

**Jawaban gagal:**

| Kode | Kapan | Isi |
| --- | --- | --- |
| `409 Conflict` | Stok satu barang atau lebih tidak cukup, atau produknya sudah dihapus admin (tercantum dengan `available: 0`) | `message`, `rolled_back: true`, `failed_item` (barang pertama), `failed_items` (semua barang yang gagal) |
| `422` | Belum buka shift, uang kurang, barang nonaktif atau tidak dikenal, keranjang kosong, isian tidak valid | `message`, plus `errors` untuk galat validasi |
| `401` | Tanpa token atau sesi | `{"message": "Unauthenticated."}` |
| `403` | Peran tidak berhak, atau akun nonaktif | `message` |
| `429` | Lebih dari 60 checkout per menit | `message` |

Contoh `409` dengan satu barang:

```json
{
  "message": "Stok Cokelat batang tidak cukup: tersedia 0, diminta 1 (satuan dasar).",
  "rolled_back": true,
  "failed_item": { "product_id": 17, "product_name": "Cokelat batang", "available": 0, "requested": 1 },
  "failed_items": [
    { "product_id": 17, "product_name": "Cokelat batang", "available": 0, "requested": 1 }
  ]
}
```

Contoh `409` dengan dua barang, salah satunya dibeli dalam dua satuan (1 dus isi 40 + 3 bungkus = 43 bungkus):

```json
{
  "message": "Stok 2 barang tidak cukup: Teh botol 450 ml (tersedia 1, diminta 2), Mi instan goreng (tersedia 20, diminta 43) (satuan dasar).",
  "rolled_back": true,
  "failed_item": { "product_id": 35, "product_name": "Teh botol 450 ml", "available": 1, "requested": 2 },
  "failed_items": [
    { "product_id": 35, "product_name": "Teh botol 450 ml", "available": 1, "requested": 2 },
    { "product_id": 27, "product_name": "Mi instan goreng", "available": 20, "requested": 43 }
  ]
}
```

- `failed_items` mengikuti urutan keranjang, dan jumlahnya dalam **satuan dasar**.
- `failed_item` tetap dikirim (sama dengan isi pertama `failed_items`) agar klien lama tidak rusak.

## Detail nota

```http
GET /api/v1/penjualan/{id}
```

Bentuknya sama dengan `data` pada checkout. Kasir hanya bisa membuka notanya sendiri (selain itu `403`); admin bisa membuka semua.

## Mutasi stok (admin)

```http
GET /api/v1/produk/{id}/mutasi?page=1
```

```json
{
  "product": {
    "id": 14, "sku": "DM-101", "name": "Air mineral 600 ml", "stock": 59,
    "image_url": "/storage/produk/14-air.png", "min_stock": 10, "base_unit": "botol"
  },
  "movements": {
    "current_page": 1,
    "data": [
      {
        "id": 120, "occurred_at": "2026-11-24 15:54:10", "type": "sale", "type_label": "Penjualan",
        "qty": -1, "input_qty": -1, "input_unit": "botol", "balance_after": 59,
        "document": "INV-20261124-0001", "note": null, "by": "Kasir Satu",
        "is_reversal": false, "is_reversed": false
      }
    ],
    "per_page": 25,
    "total": 3
  }
}
```

- **Isi:** sama dengan kartu stok di aplikasi. Ledger hanya-tambah, terbaru di atas.
- **`balance_after`:** saldo setelah baris itu.
- **Jenis mutasi:** `opening`, `receipt`, `sale`, `sale_void`, `adjustment`.
- **Tahap 11B:** `product` ditambah `image_url`, `min_stock`, dan `base_unit` (dipakai halaman Kartu stok). Kunci lama tetap.

## Inventaris (Tahap 11B)

Sejak Tahap 11B semua halaman Inventaris di aplikasi (Daftar Barang, form produk, Kartu stok, Barang masuk, Stok Keluar, Penyesuaian stok, Supplier, Kategori) hanya kerangka: datanya dibaca dan disimpan lewat endpoint di bawah ini. Rute simpan web lama sudah dihapus.

**Bentuk jawaban:**

- **Daftar berhalaman** (`/inventaris/produk`, `/supplier`, `/penerimaan`, `/stok-keluar`): paginator Laravel apa adanya, yaitu `data`, `links`, `current_page`, `last_page`, `from`, `to`, `total`. Pakai `?page=2` untuk halaman berikutnya.
- **Satu data:** `{ "data": { ... } }`.
- **Aksi (simpan, ubah, hapus):** `{ "message": "...", "data": { ... } }`. Membuat data baru menjawab `201`.
- **Galat isian:** `422` dengan `errors` per isian, sama seperti form di aplikasi.
- **Waktu:** ISO 8601 dengan offset WITA, misalnya `"2026-11-21T10:00:00+08:00"` (sebelum Tahap Z: `"2026-11-21 10:00:00"` dalam WIB). Tanggal terima barang masuk diisi dalam WITA (`"2026-11-21T10:00"`, tanpa offset) dan disimpan dalam UTC.

**Aturan stok tidak berubah:** barang masuk lewat `ReceiveStock`, saldo awal dan koreksi lewat `AdjustStock`, keduanya menambah baris ledger baru. Stok yang tidak cukup atau aturan ledger yang dilanggar menjawab `422`: galat di `qty` untuk koreksi, di `lines` untuk barang masuk. Seluruh penerimaan batal bila satu baris gagal.

### Daftar Barang dan kartu angka

```http
GET /api/v1/inventaris/produk?q=keripik&menipis=1&page=1
GET /api/v1/inventaris/ringkasan
```

- **`q`:** cari nama atau SKU (sebagian), atau barcode (persis).
- **`menipis=1`:** hanya stok sama atau di bawah minimum.
- **Satu baris:** `id`, `sku`, `name`, `image_url`, `category`, `stock`, `min_stock`, `is_active`, `base_unit`, `base_price`, `is_low`.
- **Ringkasan:** `{"data": {"products": 4, "units": 86, "low": 1, "empty": 1}}` (produk aktif, stok tersedia, menipis, habis).

### Produk

```http
POST /api/v1/inventaris/produk
PUT  /api/v1/inventaris/produk/{id}
```

```json
{
  "sku": "AIR-600", "name": "Air Mineral 600ml", "category_id": null, "min_stock": 24, "is_active": true,
  "units": [
    { "id": null, "name": "botol", "conversion": 1, "sell_price": 3500, "barcode": "899000111", "is_base": true },
    { "id": null, "name": "dus", "conversion": 24, "sell_price": 75000, "barcode": "899000222", "is_base": false }
  ]
}
```

- **Mengubah:** kirim `id` satuan lama, atau `null` untuk satuan baru. Satuan yang tidak dikirim dihapus bila belum pernah dipakai.
- **Jawaban:** isi produk terbaru, sama dengan `GET /inventaris/produk/{id}`. Isinya ditambah `in_use` per satuan dan `has_movements`.
- **Gambar:**
  - saat menambah produk, gambar boleh ikut dikirim sebagai multipart (isian `image`, PNG/WebP/GIF/JPG paling besar 2 MB);
  - saat mengubah, gambar lewat `POST /inventaris/produk/{id}/gambar` (multipart, isian `image`) dan dilepas lewat `DELETE` ke alamat yang sama.

### Hapus produk dan supplier (16 Des 2026)

```http
DELETE /api/v1/inventaris/produk/{id}
DELETE /api/v1/supplier/{id}
```

Keduanya hapus lunak (`deleted_at`), khusus admin (kasir `403`, tamu `401`), dan dicatat di log aktivitas (`product.deleted`, `supplier.deleted`).

- **Produk:**
  - boleh dihapus walau stoknya belum 0; ledger stok, nota, dan penerimaan lama tidak diubah;
  - satuannya ikut dihapus lunak dan barcode-nya dikosongkan, sehingga barcode itu bisa dipakai produk baru (barcode lama tercatat di log); SKU tidak dipakai ulang;
  - ditolak `422` di `product` bila produk ada di penjualan yang belum dibatalkan pada shift kasir yang masih buka, karena penjualan itu masih bisa dibatalkan dan pembatalan perlu produknya: "Produk {nama} ada di penjualan shift kasir yang masih buka. Hapus setelah shift ditutup.";
  - keranjang kasir yang masih memuat produk terhapus ditolak seluruhnya saat checkout: `409` dengan produk itu di `failed_items` (`available: 0`);
  - jawaban: `{"message": "Produk {nama} dihapus."}`.
- **Supplier:**
  - boleh dihapus kapan saja; hilang dari daftar dan dari pilihan Barang masuk, tetapi detail penerimaan lama tetap menampilkan nama, kontak, dan alamatnya;
  - jawaban: `{"message": "Supplier {nama} dihapus."}`.

### Barang masuk dan Penyesuaian stok

```http
POST /api/v1/penerimaan
```

```json
{
  "supplier_id": 1, "supplier_name": null, "note": "kiriman pagi", "occurred_at": "2026-11-21T10:00",
  "lines": [{ "product_id": 14, "product_unit_id": 31, "qty": 2, "cost_total": 48000 }]
}
```

- **`supplier_id`:** supplier aktif dari data master. Bila diisi, `supplier_name` diabaikan dan diganti nama supplier itu.
- **Tanpa `supplier_id`:** isi `supplier_name` sebagai teks bebas.
- **Jawaban:** `201` `{"message": "Penerimaan barang dicatat.", "data": {"id": 5, "number": "BM-20261121-0001"}}`.

```http
POST /api/v1/koreksi-stok
```

```json
{ "product_id": 16, "product_unit_id": 19, "kind": "decrease", "qty": 2, "note": "rusak" }
```

- **`kind`:**
  - `opening`: saldo awal, hanya untuk produk tanpa mutasi; `cost_total` opsional;
  - `increase`: koreksi tambah;
  - `decrease`: koreksi kurang.
- **`note`:** wajib untuk koreksi.
- **Jawaban:** `201` dengan `type`, `qty` bertanda, dan `balance_after`.

Contoh curl dengan token admin:

```bash
B=http://localhost:8000/api/v1
ADMIN=$(curl -s -X POST $B/token -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"admin@kasir.test","password":"password","device_name":"curl"}' | python -c "import json,sys;print(json.load(sys.stdin)['token'])")

curl -s "$B/inventaris/produk?menipis=1" -H "Accept: application/json" -H "Authorization: Bearer $ADMIN"
curl -s -X POST $B/koreksi-stok -H "Accept: application/json" -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN" -d '{"product_id":16,"product_unit_id":19,"kind":"decrease","qty":999,"note":"uji"}'
# → 422 {"errors":{"qty":["Stok Keripik singkong tidak cukup: tersedia 3, diminta 999 (satuan dasar)."]}}
```

## Kasir dan Beranda (Tahap 11C)

Sejak Tahap 11C halaman kasir (layar kasir, tutup shift, hasil shift, riwayat, struk), Beranda, dan tombol simulasi di lab diorama hanya kerangka. Datanya dibaca dan dikirim lewat endpoint di bawah ini, dan rute web lama yang menulis atau menjawab JSON sudah dihapus. Bentuk jawaban sama dengan bagian Inventaris: `{data}`, aksi `{message, data}`, galat isian `422`, dan waktu ISO 8601 dengan offset WITA (`+08:00`).

**Aturan uang tidak berubah.** Buka shift lewat `OpenShift`, tutup lewat `CloseShift`, batal lewat `VoidSale`, dan checkout lewat `CompleteSale`. Bila aturan dilanggar, jawabannya `422` dengan pesan di isian `opening_cash`, `counted_cash`, atau `reason`.

### Shift

```http
POST /api/v1/kasir/shift        { "opening_cash": 200000 }
GET  /api/v1/kasir/shift/tutup
POST /api/v1/kasir/shift/tutup  { "counted_cash": 236500, "closing_note": null }
GET  /api/v1/kasir/shift/{id}
```

- **Buka:** satu shift aktif per kasir, dan kas awal tidak boleh negatif. Jawabannya `201`.
- **Ringkasan tutup:** `opening_cash`, `sales_count` dan `cash_sales` (tanpa penjualan yang dibatalkan; tunai = jumlah bayar, bukan uang diterima), serta `voided_count`. Kas "seharusnya" belum dikirim di sini.
- **Tutup:** hanya shift milik pengguna itu sendiri, dan hanya sekali. Selisih wajib bercatatan (`422` "Ada selisih kas, catatan wajib diisi."). Jawabannya membawa `expected_cash`, `counted_cash`, dan `difference`.
- **Tanpa shift aktif:** ringkasan dan tutup menjawab `404` ("Tidak ada shift aktif.").

### Riwayat, pembatalan, dan struk

```http
GET  /api/v1/penjualan?periode=hari-ini&page=1
POST /api/v1/penjualan/{id}/batal   { "reason": "salah barang" }
GET  /api/v1/penjualan/{id}
```

- **Riwayat:** paginator Laravel ditambah `scope` (`kasir` atau `admin`) dan `period`.
  - Kasir melihat penjualannya sendiri; admin melihat penjualan di shift yang masih terbuka.
  - `periode`: `semua`, `hari-ini`, `7-hari`, atau `bulan-ini`, menurut tanggal WITA. Nilai lain dianggap `semua`.
  - Tiap baris membawa `is_voided`, `void_reason`, dan `can_void`.
- **Batal:** hanya admin. Alasan wajib, shift penjualan harus masih terbuka, dan stok dibalik lewat ledger. Jawabannya `{"message": "Penjualan INV-... dibatalkan.", "data": {"id", "number", "total"}, "store_event": {"name": "sale.voided", "detail": {"number", "total"}}}`.
  - `store_event` disusun server hanya setelah pembatalan berhasil. Layar yang membatalkan cukup meneruskannya ke diorama.
  - Event Laravel `SaleVoided` juga dipancarkan di server setelah transaksi tersimpan.
  - Bila ditolak (`422`/`403`), tidak ada `store_event` dan tidak ada event.
- **Detail nota:** ditambah `method_label` dan `void_reason` untuk halaman struk. (`member` dihapus 15 Des 2026 bersama fitur anggota.)

### Beranda dan simulasi

```http
GET  /api/v1/beranda
GET  /api/v1/beranda/peristiwa?sale=12&void=0
GET  /api/v1/beranda/pos/kasir
POST /api/v1/diorama/simulasi
```

- **`beranda`:** `today` (kartu Hari Ini), `shelves` (isi rak), dan `cursor` (penjualan dan pembatalan terakhir).
- **`peristiwa`:** penjualan dan pembatalan setelah kursor, angka Hari Ini, isi rak, dan kursor baru. Hanya membaca, paling banyak 120 kali per menit.
- **`pos/{pos}`:** pilihan fitur pos bila peran pengguna boleh membukanya. Bila tidak boleh, `403` dengan pesan untuk diorama ("Pos Inventaris hanya untuk Admin.").
- **`diorama/simulasi`:** satu penjualan acak sungguhan atas nama kasir contoh. Jawabannya `201` dengan isi pesanan dan `store_event` (`sale.completed`) susunan server untuk diorama lab. Bila tidak ada stok, `422` dengan pesan, tanpa `store_event`.

## Anggota dan simpanan (dihapus 15 Des 2026)

Endpoint anggota dan simpanan Tahap 11D (`/anggota/…`, `/simpanan/…`) serta pencarian anggota di kasir (`/kasir/anggota/cari`) sudah dihapus dan sekarang menjawab `404`. Checkout tidak lagi menerima `member_id` (bila dikirim, diabaikan), dan detail nota tidak lagi berisi `member`.

Tabel `members` dan `savings_ledger` serta kolom `sales.member_id` sengaja dibiarkan di database beserta isinya, tetapi tidak dibaca atau ditulis aplikasi lagi.

## Laporan (Tahap 11A)

Hanya membaca, khusus admin. Filter sama untuk JSON dan CSV, divalidasi `ReportRequest` (galat `422` di isian):

| Filter | Isi |
| --- | --- |
| `periode` | `hari-ini` (bawaan), `7-hari`, `bulan-ini`, atau `rentang` |
| `dari`, `sampai` | Wajib bila `periode=rentang`, format `Y-m-d`. `sampai` ≥ `dari`, keduanya tidak di masa depan, paling panjang 366 hari |
| `kasir` | Id pengguna (hanya laporan penjualan); kosong = semua kasir |

- `GET /laporan/penjualan` → `{data: {filters, cashiers, report}}`. Laporan memuat ringkasan, per hari, per kasir, barang terlaris, dan penjualan yang dibatalkan.
- `GET /laporan/inventaris` → `{data: {filters, report}}`.
- `GET /laporan/penjualan.csv` dan `/laporan/inventaris.csv` → berkas CSV `laporan-penjualan-YYYYMMDD-YYYYMMDD.csv` (atau `laporan-inventaris-…`).

## Pengguna dan hak akses (Tahap 11E)

Sejak Tahap 11E halaman Pengguna dan Hak akses hanya kerangka; datanya lewat endpoint di bawah ini, khusus admin (kasir `403`, tamu `401`). Aturan tetap di `SaveUser`, `ChangeUserRole`, dan `SetUserActive`, dan tiap perubahan dicatat di log aktivitas (`user.created`, `user.updated`, `user.role_changed`, `user.deactivated`, `user.activated`). Pengguna tidak pernah dihapus, hanya dinonaktifkan.

| Endpoint | Aturan | Galat |
| --- | --- | --- |
| `GET /pengguna?page=` | Paginator berisi `id, name, email, role, role_label, is_active, is_self`, ditambah `roles` (pilihan peran) | – |
| `GET /pengguna/{id}` | `{data, roles}` untuk formulir ubah | `404` |
| `POST /pengguna` `{name, email, role, password, password_confirmation}` | Email unik, kata sandi minimal 8 karakter, peran harus salah satu dari dua peran yang ada, `admin` atau `kasir` (peran baru tidak pernah dibuat; `bendahara` ditolak sejak 15 Des 2026). Kata sandi tidak pernah ikut di jawaban | `422` per isian |
| `PUT /pengguna/{id}` `{name, email, role, password?}` | Kata sandi kosong berarti tidak diganti. Peran sendiri tidak bisa diubah; admin aktif terakhir tidak bisa diturunkan | `422` di isian atau `role` |
| `POST /pengguna/{id}/nonaktifkan`, `/aktifkan` | Akun sendiri tidak bisa dinonaktifkan; harus tetap ada minimal satu admin aktif. Kasir dengan shift terbuka boleh dinonaktifkan dan shift-nya tetap terbuka | `422` di `is_active` |
| `GET /hak-akses` | `{data: {roles, rows, users}}`: kartu peran dengan jumlah pengguna aktif, peta akses dari kode (hanya baca), dan daftar pengguna | – |
| `PUT /hak-akses/pengguna/{id}` `{role}` | Aturan sama dengan ubah pengguna; pesan "Peran X menjadi Label." | `422` di `role` |

**Pesan galat berbahasa Indonesia.** `APP_LOCALE=id` dan berkas `lang/id/validation.php` membuat semua pesan validasi (di semua endpoint, bukan hanya pengguna) berbahasa Indonesia, misalnya `"Nama wajib diisi."`, `"Email sudah dipakai."`, `"Konfirmasi kata sandi tidak cocok."`.

## Zona waktu (Tahap Z)

Toko memakai **WITA (`Asia/Makassar`, UTC+8)** untuk semua tanggal bisnis. Database tetap menyimpan **UTC**.

- **Perubahan format (Tahap Z, 2 Des 2026).** Semua waktu di jawaban API sekarang ISO 8601 dengan offset, misalnya `"2026-12-02T00:30:00+08:00"`. Sebelumnya `"2026-12-01 23:30:00"` tanpa offset dalam WIB. Klien yang membaca waktu sebaiknya memakai pengurai ISO 8601 standar.
  - Medan yang berubah: `created_at` (penjualan, riwayat, struk), `opened_at`/`closed_at` (shift), `occurred_at` (mutasi stok, barang masuk, stok keluar), serta `sold_at`/`voided_at` di daftar penjualan batal pada laporan penjualan (sebelumnya teks `d/m/Y H:i`).
  - Tidak berubah: tanggal tanpa jam (filter dan rincian laporan `from`/`to`/`date`) tetap `Y-m-d`. Isi CSV laporan tetap tanggal `Y-m-d` dan jam `H:i` dalam WITA.
- **Tanggal bisnis dalam WITA:**
  - tanggal di nomor nota `INV-` dan nomor barang masuk `BM-`;
  - batas hari laporan (`hari-ini`, `7-hari`, `bulan-ini`, `rentang`), riwayat penjualan, dan kartu "Hari Ini" di Beranda.
- **Masukan tanpa offset** (filter `dari`/`sampai`, tanggal terima barang masuk) dibaca sebagai waktu WITA.
- **Batas hari dalam kueri:** satu hari WITA = 16.00.00 UTC hari sebelumnya sampai 15.59.59 UTC. Contoh: penjualan pukul 00.10 WITA tanggal 2 (16.10 UTC tanggal 1) masuk laporan tanggal 2 dan bernomor `INV-20261202-…`.
- **Kode:** satu sumber di `App\Support\StoreTime` (membaca `config('app.display_timezone')`, bawaan `Asia/Makassar`). Tesnya `tests/Feature/StoreTimeTest.php`.

## Demo "30% Hard Problem" dengan Postman

Skenario soal: kasir checkout beberapa barang; di tengah proses, barang ke-4 ternyata habis karena dibeli lewat jalur lain. Seluruh keranjang harus di-rollback.

1. **Token kasir:** `POST /token` dengan `kasir@kasir.test` / `password`. Simpan `token` di variabel Postman, lalu pasang di tab **Authorization → Bearer Token**.
2. **Lihat stok:** `GET /produk`, lalu catat `product_unit_id` keempat produk dan stoknya.
3. **Hitung keranjang:** `POST /keranjang/hitung` berisi 4 barang dengan barang ke-4 **Cokelat batang** (stok demo 0). Hasilnya `stock_enough: false` untuk Cokelat.

   Untuk meniru "dibeli lewat jalur lain" persis seperti soal: hitung keranjang saat semua stok masih cukup, lalu habiskan stok barang ke-4 dari jendela lain (admin → Penyesuaian stok, atau kasir lain menjualnya), baru lanjut ke langkah 4.
4. **Checkout:** `POST /penjualan` dengan keranjang yang sama dan `tendered` cukup. Jawabannya **409** dengan `rolled_back: true`, `failed_item` = barang ke-4, dan `failed_items` berisi semua barang yang kurang.
5. **Bukti rollback:** `GET /produk` lagi. Stok barang 1–3 **tidak berubah**, padahal di dalam transaksi barang-barang itu sempat diproses sebelum barang ke-4 gagal. `GET /produk/{id}/mutasi` (token admin) juga tidak menunjukkan mutasi baru.

Contoh dengan curl (Git Bash):

```bash
B=http://localhost:8000/api/v1
TOKEN=$(curl -s -X POST $B/token -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"kasir@kasir.test","password":"password","device_name":"curl"}' | python -c "import json,sys;print(json.load(sys.stdin)['token'])")

curl -s $B/produk -H "Accept: application/json" -H "Authorization: Bearer $TOKEN"

curl -s -X POST $B/penjualan -H "Accept: application/json" -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"items":[{"product_unit_id":31,"qty":1},{"product_unit_id":33,"qty":1},{"product_unit_id":35,"qty":1},{"product_unit_id":40,"qty":1}],"tendered":100000}'
```

Ganti `product_unit_id` dengan nilai dari `GET /produk` di database Anda.

## Tes otomatis

```bash
php artisan test tests/Feature/Api
```

- **Isi tes:**
  - token (benar, salah, nonaktif, dicabut);
  - akses 401/403 per peran;
  - produk, hitung total, checkout, dan mutasi;
  - inventaris (Tahap 11B, `tests/Feature/Api/Inventory/`): penjaga per peran, Daftar Barang, produk dan gambar, kategori, supplier, barang masuk, penyesuaian stok, dan stok keluar;
  - kasir dan Beranda (Tahap 11C, `tests/Feature/Api/Pos/` dan `DashboardApiTest`): layar kasir, pencarian, shift, riwayat, pembatalan, struk, relai peristiwa, data awal Beranda, polling, dan pos;
  - anggota dan simpanan: tesnya dihapus bersama fitur itu (15 Des 2026); `tests/Feature/MemberRemovedTest.php` memastikan endpoint-nya `404` dan tabelnya tetap ada;
  - laporan (Tahap 11A, `tests/Feature/Reports/`): filter, isi, dan CSV;
  - pengguna dan hak akses (Tahap 11E, `tests/Feature/Api/Admin/`): penjaga di 8 endpoint, tambah, ubah, ganti peran, aktif/nonaktif, akun sendiri, admin terakhir, dan pesan galat berbahasa Indonesia;
  - **skenario soal persis:** 5 barang, barang ke-4 habis dibeli kasir lain di antara hitung dan bayar → `409`, tanpa sisa nota, baris, pembayaran, atau mutasi, dan stok kelima barang tidak berubah.
- **Yang tidak dites:** deadlock sungguhan (dua koneksi bersamaan) tidak bisa diuji dengan tes Pest satu koneksi. Pencegahannya dijelaskan di [desain.md](desain.md). Balapan dua kasir untuk barang terakhir dan dua checkout dengan urutan terbalik diuji manual dengan dua proses PHP di database uji (Tahap T, lihat PROGRESS.md). Tes Pest hanya memastikan saldo dibaca dengan `for update`.
