# PROGRESS

## Status akhir proyek (diperbarui 16 Des 2026)

Aplikasi tugas kuliah Laravel untuk toko koperasi: kasir, inventaris berbasis ledger, anggota dan simpanan, tiga peran, REST API, dan tampilan HD-2D. Tampilan HD-2D sudah di-merge ke `main`; Tahap G (animasi greepy), G2 (jalur greepy di Beranda), dan G3 (hitung ulang ditunda, gerak dikurangi di jalur lantai) dan H (greepy tidak menembus properti, aset barang terpakai) ada di cabang `feature/greepy-anim`. Revisi akhir (anggota dan simpanan dihapus, lalu peran bendahara) dikerjakan di cabang `feature/hapus-anggota-bendahara`, yang dibuat dari `feature/greepy-anim`. Tahap T (Hard Problem all-or-nothing) di-commit dan di-push di cabang `feature/hard-problem` dari `main`, tanpa PR dan belum di-merge.

| Lapis | Tahap | Status |
| --- | --- | --- |
| 1, inti | 0–4: skema ledger, login tiga peran, produk dan stok, kasir, anggota dan simpanan | Selesai (anggota dan simpanan dihapus di revisi akhir, 15 Des) |
| 2, tampilan | 5A–5H: diorama pixel, lalu diganti tampilan HD-2D (A, A+, B1–B7) | Selesai (diorama pixel lama sudah dihapus) |
| 3, bonus | 6, 6B, 6C, 6D: data contoh, pengguna dan hak akses, supplier, laporan | Selesai |
| 3, bonus | 9: review ringan, README, bahan presentasi; diperbarui di B7 | Selesai |
| Tambahan | 10, 11B–11E: REST API, semua halaman membaca dan menulis lewat API | Selesai |
| Tambahan | Z: waktu disimpan UTC, ditampilkan WITA | Selesai |
| Tambahan | G: animasi gerak greepy (diam, lari, loncat, menggelinding, berputar); G2: jalur greepy di Beranda; G3: hitung ulang ditunda, gerak dikurangi di jalur lantai | Selesai, di-merge ke `main` (15 Des 2026, lewat `feature/hapus-anggota-bendahara`) |
| Tambahan | H: greepy tidak menembus properti; ikon barang HD-2D dipakai di semua tampilan produk dan adegan | Selesai, di-merge ke `main` (15 Des 2026, lewat `feature/hapus-anggota-bendahara`) |
| Revisi akhir | Butir 1: anggota dan simpanan dihapus (kode saja; tabel dan data dibiarkan) | Selesai, di-commit di `feature/hapus-anggota-bendahara`, di-merge ke `main` |
| Revisi akhir | Butir 2: peran bendahara dihapus (kode, tes, dan migration data) | Selesai, migration sudah dijalankan di `kasir`, di-commit di `feature/hapus-anggota-bendahara`, di-merge ke `main` |
| Revisi akhir | Butir 3: gurita biru (penjaga Inventaris) dihapus dari halaman | Selesai, di-commit di `feature/hapus-anggota-bendahara` (bersama butir 4), di-merge ke `main` |
| Revisi akhir | Butir 4: tombol 20rb, 50rb, 100rb dihapus; isian uang bertitik ribuan | Selesai, di-commit di `feature/hapus-anggota-bendahara` (bersama butir 3), di-merge ke `main` |
| Tambahan | T: Hard Problem checkout all-or-nothing (audit, perbaikan bacaan stok berkunci, daftar semua barang gagal, dialog penolakan, demo dua jendela, `docs/hard-problem.md`) | Selesai, disetujui pemilik, di-commit dan di-push ke `origin/feature/hard-problem` (tanpa PR, belum di-merge) |
| Tambahan | Tombol Hapus di halaman Produk dan Supplier (hapus lunak; produk ditolak selama ada di penjualan shift yang masih buka) | Selesai, di-commit terpisah dari Tahap T dan di-push ke `origin/feature/hard-problem` (tanpa PR, belum di-merge). Keranjang berisi produk terhapus kini ditolak `409` sebagai barang gagal |
| 3, bonus | 7: SHU dan pinjaman sederhana | Tidak dikerjakan |
| 3, bonus | 8: Reverb dan layar diorama terpisah | Tidak dikerjakan |

- **Tes (16 Des 2026, tombol Hapus dan perbaikan keranjang):** Pest 529 (3.384 assertion; +8 fitur hapus, +1 regresi keranjang), Vitest 492, ditambah Pint, tsc, `vp lint`, `vp check`, build, dan PHPStan (`--memory-limit=1G`, 0 galat), semuanya lulus.
- **Tes (16 Des 2026, Tahap T):** Pest 520 (3.314 assertion, +2 tes regresi), Vitest 492, ditambah Pint, tsc, `vp lint`, `vp check`, build, dan PHPStan (`--memory-limit=1G`, 0 galat), semuanya lulus.
- **Tes (15 Des 2026, revisi akhir butir 2):** Pest 518 (3.299 assertion), Vitest 482, ditambah Pint, tsc, lint, `vp check`, dan build, semuanya lulus. Butir 1: Pest 548 (3.389 assertion), Vitest 482, ditambah Pint, tsc, lint, `vp check`, dan build, semuanya lulus. Sebelumnya (14 Des, Tahap H): Pest 638, Vitest 484; selisihnya tes anggota dan simpanan yang dihapus (rincian di arsip "Revisi akhir").
- **Dokumentasi:**
  - `README.md`: cara menjalankan, `APP_LOCALE=id`, WITA, lab, dan port;
  - `docs/hd2d-ringkasan.md`: konsep, teknologi, keputusan, hasil ukur, dan batasan;
  - `docs/demo.md`: naskah demo, termasuk bagian "Hard Problem" (2–3 menit, dua jendela);
  - `docs/hard-problem.md`: penjelasan checkout all-or-nothing untuk dosen (Tahap T);
  - `docs/cetak-struk.md`: kertas struk;
  - `CREDITS.md`: asal aset;
  - `docs/api.md`, `docs/desain.md`, `docs/presentasi.md`.
- **Data pengembangan:** penjualan INV-20261207-0001 dan INV-20261207-0002 sengaja dibiarkan (keputusan pemilik). Jangan dibatalkan.

## Butir terbuka (menunggu keputusan pemilik)

Tidak ada yang wajib. Semua butir di bawah kecil, dan sebagian perlu izin karena menghapus berkas, menambah paket, atau mengubah API.

| Butir | Saran |
| --- | --- |
| ~~Baris barang habis di kotak kasir: kontras 2,2–3,9:1 (opacity 0,45, `aria-disabled`)~~ | Selesai di B7b: teks ≥ 5,96:1, yang redup hanya ikon dan latar, plus lencana "Habis" |
| Kertas struk: `@page { size: 80mm auto }` tidak sah, dan di A4 struk mulai ±7 cm dari kiri | Ikuti `docs/cetak-struk.md` saat printer sudah dipilih |
| ~~Kotak centang tabel produk 18×18 px (Lighthouse `target-size`)~~ | Selesai di B7b: area ketuk 24×24 px, kotak tetap 18 px |
| Belum ada `meta description` (SEO 91) | Tambah satu meta di `app.blade.php` bila perlu; tidak penting untuk aplikasi internal |
| ~~Lab admin: tanpa `h1` terlihat, dan label "Beban" 3,61:1 di 390 px~~ | Selesai di B7b: `h1` terlihat, "Beban" 11,06:1 |
| ~~`pages/welcome.tsx` tidak dipakai lagi sejak `/` mengalihkan~~ | Dihapus di B7b |
| ~~`docs/prototipe/sidebar-kopi-senja.html` (prototipe tema lama) dan entri `prototipe` di `.claude/launch.json` lokal~~ | Dihapus di B7b |
| Nama `diorama` di folder `resources/js/diorama/`, rute API `api/diorama`, dan `SimulateSaleController` | Ganti nama hanya bila API boleh berubah |
| 404 untuk alamat yang tidak dikenal tidak membaca sesi, jadi tombolnya umum ("Kembali ke halaman awal" ke `/`) | Biarkan. Rute fallback mengubah 405 rute lain, jadi sudah dicoba dan ditolak. |
| Beranda tidak menampilkan penjualan kasir lain secara langsung | Tahap 8 (Reverb), bila dikerjakan |
| Tahap 7 (SHU dan pinjaman) | Bonus, belum dikerjakan. Sejak revisi akhir, Tahap 7 perlu anggota dan simpanan dibangun ulang lebih dulu (lihat arsip "Revisi akhir", konsekuensi Tahap 7) |
| Kotak centang "Ingat saya" di login masih 18×18 px (Lighthouse login tetap 100 karena jaraknya cukup) | Samakan dengan `HdCheckbox` bila perlu |
| ~~Greepy di Beranda kasir tertutup menu samping atau dialog penjaga di 1024–1366 px~~ | Selesai di Tahap G2: jalur lantai dinamis. Sisa: greepy tetap disembunyikan di 1024×768 menu terbuka, 768×1024 menu terlipat, dan 768/900 px menu terbuka (tidak ada lantai yang terlihat utuh, alasan di arsip Tahap G2) |
| ~~Gerak dikurangi di Beranda: greepy duduk di titik tetap (−8,3; 2,5) yang bisa jatuh di bawah menu samping atau dialog~~ | Selesai di Tahap G3: duduk di awal jalur lantai, atau tersembunyi tanpa jalur |
| Ikon dekor di adegan 20 px dunia (1 piksel = 1 texel), jadi kecil di 1366 px ke bawah | Ikon dekor yang lebih besar perlu gambar baru (kredit Higgsfield); tunggu izin pemilik |
| Ikon cadangan peti (47×49) tampil di kotak 40 px, bukan kelipatan bulat | Potong peti ke 40×40 atau 20×20 bila perlu (berkas baru, perlu izin) |
| Beranda tidak punya panel daftar "Stok menipis" (kartu "Hari Ini" hanya angka) | Tambahkan bila diminta; datanya sudah ada di katalog kasir |
| Etalase di adegan tidak dihias ikon barang (teksturnya sudah penuh botol ramuan) | Biarkan, atau ganti isi etalase lewat aset baru |
| Tahap T butir 5: checkout yang dikirim ulang jaringan bisa membuat dua nota (server belum punya kunci idempoten) | Pilihan di arsip "Tahap T", bagian usulan. Kolom unik `sales.idempotency_key` butuh migration baru (perlu izin); `Cache::add` tanpa ubah skema |
| Tahap T, catatan samping: log aktivitas Penyesuaian stok ditulis di luar transaksi `AdjustStock` (`StockAdjustmentController`) | Bungkus mutasi dan log dalam satu transaksi bila diminta. Bukan jalur checkout, jadi tidak diubah di Tahap T |
| Hapus produk: keranjang berisi produk terhapus ditolak dengan kalimat "Stok … tidak cukup: tersedia 0", bukan "sudah dihapus" | Sengaja, agar format galatnya sama dengan `failed_items`. Bisa diberi kalimat sendiri bila diminta |
| Hapus produk: balapan hapus dan Bayar yang benar-benar bersamaan belum diuji dengan dua proses (urutannya disimpulkan dari kunci dan diuji berurutan) | Uji dengan dua proses PHP seperti Tahap T bila diminta |
| Hapus produk: bila keranjang memuat produk terhapus sekaligus barang yang stoknya kurang, penolakan pertama hanya menyebut produk terhapus | Kasir mengeluarkan barang itu, lalu penolakan berikutnya menyebut stok yang kurang. Gabungkan bila diminta |

## Keadaan terakhir dan langkah berikutnya

- **Terakhir (16 Des 2026): tombol Hapus di halaman Produk dan Supplier selesai, di-commit terpisah dari Tahap T, lalu di-push ke `origin/feature/hard-problem`.** Tanpa PR dan tanpa merge. Atas permintaan pemilik ("tambahkan tombol hapus di halaman produk, supplier"), dikerjakan di cabang yang sama (`feature/hard-problem`), tanpa cabang baru.
  - **Commit:**
    - Tahap T tetap `cc684f7` dan `0af9f17` (sudah di-push sebelumnya);
    - fitur hapus: `d959c47` (server, tes, `docs/api.md`), `e25e2e9` (tampilan), perbaikan keranjang (lihat di bawah), lalu commit dokumen ini.
  - **Uji dua jendela yang diminta pemilik** (`kasir_test`, skrip `tmp/hapus/demo-hapus-di-keranjang.cjs`): kasir mengisi 5 barang dengan Gula pasir 1 kg di urutan ketiga, admin menghapus Gula pasir (diizinkan, belum ada penjualan), lalu kasir menekan Bayar.
    - **Sebelum perbaikan:** `422` "Ada barang yang tidak ditemukan atau sudah dihapus." Bukan 500, tidak ada nota atau mutasi yang tersisa, dan keranjang utuh, tetapi pesannya tidak menyebut barangnya, barisnya tidak ditandai, dan dialog penolakan Tahap T tidak muncul.
    - **Perbaikan minimal:** `CompleteSale::ensureNotDeleted` membaca satuan dan produk keranjang dengan kunci setelah produk dikunci. Produk terhapus masuk `failed_items` dengan tersedia 0, dan dijawab `409`. Satuan yang dihapus dari produk yang masih ada tetap `422` (tes lama tidak berubah). Ada satu tes regresi di `ApiCheckoutTest`, yang gagal tanpa perbaikan (422) dan lulus dengannya.
    - **Sesudah perbaikan:** `409` dengan `failed_items` Gula pasir 1 kg (tersedia 0, diminta 1). Muncul dialog "Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah.", baris Gula ditandai, keranjang tetap 5 barang, dan data nota, baris, pembayaran, mutasi, serta stok sama persis sebelum dan sesudah Bayar.
  - **Dokumen:** variasi kedua di `docs/demo.md` (opsional untuk dosen, memakai produk khusus demo karena produk terhapus tidak bisa dipulihkan dari aplikasi). Aturan hapus dan langkah 3b ada di `docs/hard-problem.md`, dan `409` di `docs/api.md`.
  - **Keputusan pemilik:**
    - produk dan supplier boleh dihapus kapan saja (hapus lunak), juga produk yang stoknya belum 0;
    - "B: tolak hapus": produk yang ada di penjualan belum dibatalkan pada shift kasir yang masih buka ditolak, karena pembatalan penjualan itu akan gagal bila produknya sudah terhapus.
  - **Server:** `DeleteProduct` dan `DeleteSupplier`, `DELETE /api/v1/inventaris/produk/{id}` dan `DELETE /api/v1/supplier/{id}` (admin), dan log `product.deleted` / `supplier.deleted`.
  - **Tampilan:** ikon tempat sampah merah di kolom Aksi, dan modal konfirmasi berfokus awal di Batal. Penolakan tampil di dalam modal (`role="alert"`), lalu fokus kembali ke Batal.
  - **Pemeriksaan lulus** (sesudah perbaikan keranjang): Pest 529, Vitest 492, tsc, `vp lint`, Pint, `vp check`, build, dan PHPStan.
  - **Tangkapan:** 1366×768 dan 1920×1080 di `tmp/hapus/` (tidak di-commit), dari server uji 8003 dengan `kasir_test`. Database `kasir` tidak disentuh.
  - Rinciannya di arsip "Tombol Hapus produk dan supplier".
- **Berikutnya:**
  - PR atau merge `feature/hard-problem` hanya bila diminta pemilik. Draf deskripsinya ada di `tmp/pr-hard-problem.md` (tidak di-commit), dengan Tahap T dan fitur hapus sebagai dua bagian terpisah.
  - Pemilik memutuskan usulan Tahap T butir 5 (kunci idempoten).
- **Sebelumnya (16 Des 2026): Tahap T (Hard Problem all-or-nothing) selesai, disetujui pemilik, dan di-commit** dalam satu commit (`cc684f7`, "Tahap T: checkout all-or-nothing …"). Atas permintaan pemilik ("Push ke GitHub"), cabang di-push ke `origin/feature/hard-problem` dan kini melacaknya. Tanpa PR dan tanpa merge. Dikerjakan di cabang `feature/hard-problem` (dari `main` `3fbe026`), di worktree `D:\Kasir\.claude\worktrees\hard-problem`, karena `D:\Kasir` sedang dipakai sesi lain di `feature/hapus-anggota-bendahara`. Sebelum push, upstream cabang sengaja dikosongkan agar tidak ter-push ke `main`.
  - Catatan ini sendiri di-commit sesudahnya di cabang yang sama.
  - **Bug nyata ditemukan dan diperbaiki:** dua kasir bisa menjual barang terakhir bersamaan. Saldo dibaca dari foto data (snapshot) `REPEATABLE READ`, bukan dengan bacaan berkunci. Perbaikannya di `AdjustStock`, dengan satu tes regresi.
  - **Perbaikan lain:**
    - dua satuan dari produk yang sama dijumlah sebelum diperiksa;
    - `409` menyebut semua barang yang gagal (`failed_items`), dengan satu tes regresi.
  - **Tampilan:**
    - dialog penjaga toko: "Transaksi dibatalkan seluruhnya. Tidak ada stok yang berubah.", daftar barang yang kurang, dan tombol "Kembali ke keranjang";
    - keranjang tetap utuh, dan baris yang gagal ditandai.
  - **Bukti:**
    - demo dua jendela di `kasir_test`, dengan skrip, hasil, dan tangkapan di `tmp/hard-problem/` (tidak di-commit);
    - balapan dua proses PHP: sebelum perbaikan keduanya lolos, sesudahnya tepat satu yang lolos.
  - **Dokumen:**
    - `docs/demo.md` bagian "Hard Problem";
    - `docs/hard-problem.md` (baru);
    - `docs/api.md`, `docs/desain.md`, dan `docs/presentasi.md` diperbarui.
  - **Pemeriksaan lulus:** Pest 520, Vitest 492, tsc, `vp lint`, Pint, `vp check`, build, dan PHPStan `--memory-limit=1G`.
  - Rinciannya di arsip "Tahap T".
- **Berikutnya:**
  - PR atau merge `feature/hard-problem` hanya bila diminta pemilik.
  - Pemilik memutuskan usulan butir 5 (kunci idempoten).
  - Sebelum demo di kelas, pemilik menyiapkan Sikat gigi stok 1 lewat Penyesuaian stok (langkahnya di `docs/demo.md`). Database `kasir` tidak diubah oleh sesi ini.
  - Saran model: Sonnet upaya sedang untuk butir 5 bila disetujui. Opus upaya tinggi bila butir 5 memakai migration baru, karena menyangkut uang.
- **Sebelumnya (15 Des 2026):** atas permintaan pemilik ("merge ke branch main"), `feature/hapus-anggota-bendahara` di-merge ke `main` secara fast-forward (`main` di GitHub maju dari `a1d0b5c` ke `143b0cd`), tanpa PR dan tanpa commit merge. Ikut masuk: 4 commit revisi akhir dan 14 commit Greepy (Tahap G, G2, G3, H) dari `feature/greepy-anim`, yang kini sepenuhnya ada di `main`.
  - Pemeriksaan sebelum merge di `143b0cd`: tsc, `vp check`, lint, Pint, Vitest 492, dan build lulus. PHPStan lokal kehabisan memori PHP (batas 128 MB) saat lewat `composer ci:check`; dijalankan ulang dengan `--memory-limit=1G`, lulus tanpa galat. Pest tidak bisa dijalankan ulang karena MariaDB XAMPP mati (log: dinyalakan ulang pukul 21.15 setelah crash, lalu prosesnya hilang); hasil terakhir Pest 518 lulus pada kode yang sama.
  - CI GitHub di `main` berjalan otomatis setelah push (run 49557016155, juga menjalankan Pest dengan MariaDB sendiri).
  - Catatan ini sendiri di-commit di `feature/hapus-anggota-bendahara` lalu `main` dimajukan lagi ke commit itu.
- **Sebelumnya (15 Des 2026, 21.18):** pemilik melihat Bendahara dan Uji 11E masih ada di daftar Pengguna (peran "-") dan meminta daftar tinggal Admin dan Kasir. Penyebabnya: di database `kasir`, migration `2026_12_15_000000_remove_bendahara_role` sudah tidak tercatat lagi, sehingga peran bendahara dan kedua akun itu kembali. Tabelnya tidak dibuat ulang, jadi ini bukan impor cadangan; kemungkinan besar `migrate:rollback` dijalankan di luar sesi ini. Kodenya sudah benar, tidak ada yang diubah.
  - Cadangan baru: `tmp/revisi-akhir/kasir-sebelum-migrate-ulang-butir2-20261215-2118.sql` (tidak di-commit). Lalu `php artisan migrate` di `kasir` (batch 8): kedua akun di-soft-delete, peran tinggal admin dan kasir, data lain tetap (54 produk, 12 penjualan, 75 mutasi stok, 112 log). Halaman Pengguna di server port 8000 kini menampilkan 1–2 dari 2: Admin Koperasi dan Kasir Satu.
  - Catatan: menjalankan `php artisan migrate:rollback --step=1` di `kasir` akan memunculkan lagi kedua akun dan peran bendahara.
- **Sebelumnya (15 Des 2026):** revisi akhir butir 4 (permintaan pemilik lewat tangkapan bertanda): tombol nominal cepat 20rb, 50rb, 100rb di keranjang kasir dihapus (tinggal isian uang dan tombol Pas), dan enam isian uang kini otomatis bertitik ribuan saat diketik. Disetujui pemilik, di-commit bersama butir 3 dalam satu commit ("Revisi akhir butir 3 dan 4") dan di-push ke `feature/hapus-anggota-bendahara`.
  - Pemeriksaan lulus: Pest 518, Vitest 492 (+10), tsc, lint, Pint, `vp check`, dan build. Tangkapan ada di `tmp/revisi-akhir/uang/`. Rinciannya di arsip "Revisi akhir", bagian Butir 4.
- **Sebelumnya (15 Des 2026):** revisi akhir butir 3 (permintaan pemilik lewat tangkapan bertanda): gurita biru, potret penjaga Inventaris di pojok bawah, dihapus dari delapan halaman inventaris dan laporan inventaris. Di-commit bersama butir 4.
  - Pemeriksaan lulus: Pest 518, Vitest 482, tsc, lint, Pint, `vp check`, dan build. Tangkapan ada di `tmp/revisi-akhir/gurita/`. Rinciannya di arsip "Revisi akhir", bagian Butir 3.
- **Sebelumnya (15 Des 2026):** revisi akhir butir 2 (hapus peran bendahara) disetujui pemilik, migration datanya sudah dijalankan di `kasir_test` (salinan data `kasir`) lalu di `kasir`, dan di-commit di cabang `feature/hapus-anggota-bendahara` (commit "Revisi akhir butir 2: hapus peran bendahara"), lalu di-push. Tanpa PR dan tanpa merge.
  - Peran tinggal admin dan kasir. Di `kasir`, `bendahara@kasir.test` dan `uji11e@kasir.test` kini terhapus-lunak; data lain tidak berubah.
  - Cadangan sebelum migrate: `tmp/revisi-akhir/kasir-sebelum-migrate-butir2-20261215-2025.sql` (tidak di-commit). Cara membatalkan: `php artisan migrate:rollback --step=1`.
  - Pemeriksaan lulus: Pest 518, Vitest 482, tsc, lint, Pint, `vp check`, dan build. Rinciannya di arsip "Revisi akhir", bagian Butir 2.
- **Berikutnya:** revisi akhir selesai dan sudah di `main`. Tidak ada pekerjaan lanjutan yang diminta. Nyalakan lagi MySQL dari XAMPP Control Panel sebelum memakai aplikasi atau menjalankan Pest.
  - Bila nanti tabel anggota dan simpanan mau dibersihkan, ikuti "Cara membersihkan nanti" di bagian Butir 1 (dengan persetujuan pemilik).
- **Sebelumnya (15 Des 2026):** revisi akhir butir 1 (hapus anggota dan simpanan) disetujui pemilik, di-commit di cabang `feature/hapus-anggota-bendahara` (commit "Revisi akhir butir 1: hapus anggota dan simpanan"), dan di-push. Tanpa PR dan tanpa merge.
  - Kode, halaman, REST API, kolom anggota di kasir dan struk, data contoh, tes, dan dokumen anggota dan simpanan dihapus. Tabel `members`, `savings_ledger`, dan kolom `sales.member_id` sengaja dibiarkan beserta isinya; tidak ada migration baru.
  - Pemeriksaan lulus: Pest 548, Vitest 482, tsc, lint, Pint, `vp check`, dan build. Tangkapan 1366×768 dan 1920×1080 ada di `tmp/revisi-akhir/butir1/` (tidak di-commit).
  - Rinciannya di arsip "Revisi akhir".
- **Sebelumnya (14 Des 2026):** Tahap H selesai di cabang `feature/greepy-anim` (tiga commit kerja dan satu commit dokumentasi, sudah di-push, belum di-merge, tanpa PR).
  - H (a) selesai: greepy tidak lagi menembus bangku. Tapak properti kini dijauhi ke segala arah, dan aturan yang sama dipakai di Beranda, login, dan lab.
  - H (b) selesai: nama barang dan merek umum dicocokkan ke ikon (alias), pratinjau formulir memakai `productIcon()`, ada produk contoh untuk ke-36 ikon (`DemoProductSeeder`, idempotent), dan ikon tampil di keranjang, ikon terbang, satuan besar, dan laporan.
  - H (c) selesai: enam ikon barang menghias meja lapak, peti, tong, dan bangku di adegan (login, Beranda, lab), dalam satu atlas dan satu draw call. Di Beranda, ikon yang semua barangnya habis dikosongkan (rak mengikuti stok, dari katalog kasir yang sudah dimuat).

  Rinciannya di arsip "Tahap H".
  - Uji akhir lulus: Pest 638, Vitest 484, Pint, tsc, lint, `vp check`, dan build. Tangkapan sebelum dan sesudah ada di `tmp/greepy-anim/h/sebelum/` dan `sesudah/` (tidak di-commit).
- **Berikutnya:** pemilik meninjau cabang `feature/greepy-anim` (draf PR di `tmp/pr-greepy-anim.md`; PR belum dibuat dan tidak di-merge) dan menjalankan perintah produk contoh di bawah bila mau.
  - Saran model: Sonnet dengan upaya sedang untuk butir terbuka kecil; Opus dengan upaya tinggi bila ikon atau aset baru dibuat.
- **Untuk pemilik:** produk contoh bisa ditambahkan ke database pengembangan dengan `php artisan db:seed --class=DemoProductSeeder`. Perintah ini hanya menambah, tidak mengubah data yang ada, dan aman dijalankan ulang. Sudah dicoba di salinan database pengembangan: 32 barang ditambah, 22 produk lama dan mutasinya tetap sama.
- **Sebelumnya (14 Des 2026):** Tahap G3 (dua perbaikan kecil setelah G2) selesai dalam tiga commit di cabang `feature/greepy-anim`:
  - (a) hitung ulang jalur greepy di Beranda ditunda sampai ukuran tenang (120 ms); greepy disembunyikan selama menunggu;
  - (b) gerak dikurangi: greepy duduk di awal jalur lantai Beranda, atau tersembunyi tanpa jalur;
  - (c) dokumentasi (catatan ini).

  Tanpa gambar baru dan tanpa kredit Higgsfield. Rinciannya di arsip "Tahap G3" (di dalam bagian Tahap G).
- **Sebelumnya (14 Des 2026):** Tahap G2 (jalur greepy di Beranda) selesai dalam tiga commit di cabang `feature/greepy-anim`:
  - (a) jalur lantai dinamis (`critter-floor.ts`), jalur terbuka, ambang 1,5 satuan, dan pilihan gerak menurut panjang jalur;
  - (b) pemasangan di Beranda (`setCritterSpace`, calon geseran adegan) dan tesnya;
  - (c) dokumentasi (catatan ini).

  Tanpa gambar baru dan tanpa kredit Higgsfield. Rinciannya di arsip "Tahap G2" (di dalam bagian Tahap G).
- **Keputusan pemilik (14 Des 2026):** adegan Beranda yang dinaikkan (sampai 180 px) disetujui.
- **Sebelumnya (10 Des 2026):** Tahap G (animasi greepy) selesai dalam tiga commit di cabang `feature/greepy-anim`:
  - (a) atlas `greepy-anim.png`, skrip pasca-proses, dan prompt;
  - (b) mesin keadaan gerak, integrasi adegan, tombol lab, dan `greepy.test.ts`;
  - (c) dokumentasi (catatan ini dan kedua `CREDITS.md`).

  Higgsfield: 12 gambar, 42 kredit (batas tahap 60); total proyek 191,75 dari 300. Rinciannya di arsip "Tahap G".
- **Berikutnya:** pemilik meninjau cabang `feature/greepy-anim` (judul dan deskripsi PR ada di `tmp/pr-greepy-anim.md`, PR belum dibuat dan tidak di-merge). Butir terbuka waktu itu, jalur greepy di Beranda kasir, dikerjakan di Tahap G2.
  - Saran model: Sonnet dengan upaya sedang untuk jalur Beranda; Opus dengan upaya tinggi bila perlu aset gerak baru.
- **Sebelumnya (9 Des 2026):** CI GitHub diperbaiki (satu commit sesudah B7b): workflow `tests` kini punya MariaDB, formatter melewati dokumen markdown, dan 98 galat phpstan diperbaiki pada tipe saja. Pull request MainAjah/kasir-pixel#3 (`feature/hd2d-ui` → `main`) terbuka, tidak di-merge. Rinciannya di arsip "Perbaikan CI".
- **Sebelumnya (9 Des 2026):** Tahap B7b selesai (satu commit): baris barang habis terbaca, area ketuk kotak centang 24 px, bentrok kelas `.hd-centang` diperbaiki, `h1` di kedua lab, `welcome.tsx` dan `docs/prototipe/` dihapus. Rinciannya di arsip "Tahap HD-2D B7b".
- **Sebelumnya (8 Des 2026):** Tahap B7 selesai, dalam tiga commit:
  - bagian 1: `/` mengalihkan, halaman galat HD-2D, paket radix dicabut, catatan kertas struk;
  - bagian 2: audit akhir dan tiga perbaikan kecil;
  - bagian 3: dokumentasi (`docs/hd2d-ringkasan.md`, `docs/demo.md`, README, `CREDITS.md`, dan berkas ini dirapikan).

  Rinciannya di arsip "Tahap HD-2D B7".
- **Berikutnya:** tidak ada tahap yang direncanakan. Pemilik meninjau dan menggabungkan pull request ke `main`, lalu bisa memilih dari "Butir terbuka" atau mengerjakan bonus Tahap 7 atau 8.
  - Saran model: Sonnet dengan upaya sedang untuk butir kecil. Opus dengan upaya tinggi untuk Tahap 7, karena menyangkut aturan uang.
- Bagian ini diperbarui setelah tiap commit (lihat aturan di bawah).

## Aturan pemilik untuk B4 dan sesudahnya (2 Des 2026)

- **Hasil transaksi tidak boleh bergantung pada efek adegan.** Saat `prefers-reduced-motion` aktif, adegan berhenti merender (B3b), jadi kilatan, koin, dan XP tidak tampil.
  - Konfirmasi pembayaran, stok habis, dan void harus selalu terlihat lewat elemen panel: panel struk, kotak dialog, atau perubahan warna statis.
  - Semuanya juga diumumkan lewat `aria-live`.
  - Efek adegan hanya hiasan tambahan.
- **Setelah tiap commit kecil (B4a sampai B4e)**, catat keadaan terakhir dan langkah berikutnya di bagian atas berkas ini, agar sesi bisa dilanjutkan bila percakapan dipadatkan.
- **Pesan batas percobaan login tetap halaman 429.** Jangan diubah ke dialog penjaga toko.

---


# Arsip catatan tahap

Catatan rinci tiap tahap, yang terbaru di atas. Butir terbuka di dalam catatan lama sudah dirangkum di bagian "Butir terbuka" di atas; yang tidak ada di sana sudah diselesaikan di tahap berikutnya.

## Tombol Hapus produk dan supplier (16 Des 2026, di-commit)

**Permintaan:** "tambahkan tombol hapus di halaman produk, supplier".

**Keputusan pemilik:**
- Produk: "Kapan saja", juga bila stok belum 0.
- Supplier: "Kapan saja"; tombol Nonaktifkan tetap ada untuk menyembunyikan sementara.
- Benturan dengan pembatalan penjualan: "B: tolak hapus".
  - Pembatalan hanya bisa selama shift kasir masih buka, dan `AdjustStock::reverse()` mencari produk tanpa `withTrashed`.
  - Jadi produk yang ada di penjualan belum dibatalkan pada shift yang masih buka tidak boleh dihapus. Pesannya: "Produk {nama} ada di penjualan shift kasir yang masih buka. Hapus setelah shift ditutup."
  - Setelah shift ditutup, atau penjualannya dibatalkan, produk boleh dihapus.
- Tanpa cabang baru dan tanpa PR.

**Server:**
- `app/Actions/Inventory/DeleteProduct.php` (baru), dalam satu transaksi:
  - mengunci baris produk lebih dulu, agar checkout yang berjalan bersamaan terlihat;
  - memeriksa penjualan pada shift terbuka;
  - mengosongkan barcode dan menghapus lunak semua satuannya, lalu menghapus lunak produknya;
  - mencatat `product.deleted` (SKU, nama, sisa stok, barcode lama).
  - Ledger stok, `sale_items`, dan penerimaan tidak diubah. SKU tetap unik dan tidak dipakai ulang.
- `app/Actions/Suppliers/DeleteSupplier.php` (baru): hapus lunak dan log `supplier.deleted` (nama dan jumlah penerimaan), dalam satu transaksi.
- `destroy()` di `Api/Inventory/ProductController` dan `Api/Inventory/SupplierController`.
- Rute `inventory.products.destroy` dan `suppliers.destroy` di grup admin `routes/api.php`.
- Label Hak akses "Tambah, ubah, dan hapus produk" (`AccessMap`).
- Jalur baca yang sudah ada sudah tahan data terhapus: detail penerimaan memuat supplier dan produk `withTrashed`, laporan penjualan memakai `Product::withTrashed()`, dan pilihan supplier di Barang masuk hanya yang aktif dan belum dihapus.

**Tampilan:**
- `GLYPHS.hapus` (tempat sampah 8×8) di `pixel-glyph.tsx`, dan `.hd-tombol-ikon--hapus` (merah palet `--hd-merah`) di `hd2d-halaman.css`.
- `components/hd2d/halaman/delete-button.tsx` (baru):
  - tombol ikon berlabel "Hapus {nama}";
  - modal konfirmasi berfokus awal di Batal;
  - penolakan `422` tampil di dalam modal dengan `role="alert"`, lalu fokus kembali ke Batal;
  - toast sukses dari server.
- Produk: ikon Hapus paling kanan di kolom Aksi (setelah Kartu stok dan Ubah). Modal menyebut sisa stok yang ikut hilang dari daftar. Kartu angka di kepala ikut dimuat ulang (`HdInventoryHeader` prop `refresh`).
- Supplier: ikon Hapus paling kanan, setelah Nonaktifkan. Teks pengantar menyebut "nonaktif atau dihapus".

**Tes Pest (+8, jadi 528; ditambah 1 regresi keranjang di bawah, jadi 529):**
- `ProductApiTest` (3):
  - hapus dengan stok 5 (ledger, nota, dan barcode bebas lagi; SKU tetap ditolak);
  - ditolak `422` selama shift buka, lalu boleh setelah `CloseShift`;
  - penjualan yang sudah dibatalkan tidak menghalangi.
- `SupplierApiTest` (1): hilang dari daftar dan pilihan, detail penerimaan lama tetap menampilkan nama dan kontak, dan tidak bisa dipilih lagi di `POST /penerimaan`.
- `InventoryAccessApiTest`: dua endpoint baru di dataset (tamu `401`, kasir `403`, +4), dan kasir tidak bisa menghapus.

**Uji di browser** (server 8003, `kasir_test` diisi ulang dengan `migrate:fresh --seed`):
- Air galon 19 L terhapus. Toast muncul, baris hilang, dan kartu Total produk turun 36 → 35.
- Beras 5 kg dijual di shift kasir yang masih buka, lalu hapusnya ditolak dengan pesan di dalam modal.
- Supplier CV Sumber Pangan terhapus. Penerimaan BM-20261216-0001 masih menampilkan nama, kontak, dan alamatnya, dan pilihan supplier di Barang masuk tinggal UD Tirta Jaya.
- Konsol hanya berisi `422` dari penolakan yang disengaja.
- Tangkapan ada di `tmp/hapus/` (1366×768 dan 1920×1080: daftar, modal, ditolak, supplier, modal supplier).

**Lanjutan atas permintaan pemilik (sesudah laporan pertama):**
- **Commit terpisah dari Tahap T.** Tahap T sudah lebih dulu di-commit (`cc684f7`, `0af9f17`). Fitur hapus menyusul dalam commit sendiri: `d959c47` (server), `e25e2e9` (tampilan), perbaikan keranjang, dan dokumen.
- **Uji dua jendela di `kasir_test`.** Skrip `tmp/hapus/demo-hapus-di-keranjang.cjs` memakai dua konteks browser (kasir dan admin). Hasil kedua putaran ada di `tmp/hapus/demo-hapus-hasil.txt`, dan tangkapannya di `tmp/hapus/shots-keranjang/`. Langkahnya:
  - kasir mengisi Air mineral, Biskuit kelapa, Gula pasir 1 kg, Sikat gigi, dan Mi instan, lalu menekan Pas;
  - admin menghapus Gula pasir lewat halaman Produk (`200`);
  - kasir menekan Proses Pembayaran.
- **Sebelum perbaikan:** `422` dengan pesan umum, tanpa nama barang dan tanpa dialog penolakan. Nota 0, mutasi 33 → 33, dan keranjang utuh.
- **Perbaikan:** `CompleteSale::ensureNotDeleted`, setelah `lockProducts` dan sebelum `PriceCart::price`.
  - Satuan dibaca `withTrashed` dan produk `onlyTrashed`, keduanya dengan `sharedLock`. Bacaan berkunci melihat versi terbaru, bukan foto data `REPEATABLE READ`.
  - Kebutuhan per produk terhapus dijumlah dalam satuan dasar, lalu dilempar sebagai `StockException::insufficientItems` (tersedia 0). Controller sudah menjawabnya `409` dengan `failed_items`, dan layar kasir sudah menampilkannya tanpa perubahan frontend.
- **Sesudah perbaikan:** `409`, dialog Tahap T menyebut Gula pasir 1 kg (tersedia 0, diminta 1), barisnya ditandai, dan keranjang tetap 5 barang. Data sebelum dan sesudah Bayar sama persis.
- **Tes regresi:** "regresi hapus produk" di `tests/Feature/Api/ApiCheckoutTest.php`. Tanpa perbaikan tes ini gagal (`422`), dengan perbaikan lulus.

## Tahap T: Hard Problem checkout all-or-nothing (16 Des 2026, disetujui dan di-commit)

**Permintaan pemilik**

- **Soal:** kasir checkout 5 barang, lalu barang ke-4 habis karena dibeli online. Bila satu barang gagal, seluruh keranjang batal.
- **Bukti:** lewat demo langsung dua jendela di aplikasi, bukan tes otomatis baru.
- **Pengecualian:** celah nyata di kode uang atau stok boleh diperbaiki, dengan satu tes regresi kecil per celah.
- **Tempat kerja:**
  - cabang `feature/hard-problem` dari `main` (`3fbe026`, sudah berisi penghapusan anggota dan bendahara);
  - worktree `D:\Kasir\.claude\worktrees\hard-problem`;
  - `vendor/` disalin, `node_modules` berupa junction, `.env` disalin.
- **Status:** disetujui pemilik, di-commit (`cc684f7`), dan di-push ke `origin/feature/hard-problem` (16 Des 2026). Tanpa PR, belum di-merge.

### Bagian 1: audit

| Butir | Hasil | Bukti |
| --- | --- | --- |
| 1. Seluruh checkout dalam satu transaksi | Sudah | `CompleteSale::handle` membungkus shift, kunci produk, harga, nota, baris, mutasi, dan pembayaran dalam satu `DB::transaction(…, 3)`. `AdjustStock` bersarang sebagai savepoint, dan `SaleCompleted` baru terkirim sesudah komit (`ShouldDispatchAfterCommit`). Checkout tidak menulis `activity_logs`; jejaknya `sales.created_by` dan `stock_movements.created_by`. |
| 2. Kunci produk berurutan; duplikat dan beda satuan dijumlah sebelum validasi | Sebagian, **diperbaiki** | Produk sudah dikunci urut id sebelum harga dihitung, dan baris satuan sama digabung di `PriceCart::lines`. Beda satuan dari produk yang sama tidak dijumlah: tiap baris diperiksa bergiliran saat menulis, sehingga angka "tersedia" di pesan menyesatkan. Kini `CompleteSale::ensureStock` menjumlah kebutuhan per produk dalam satuan dasar. |
| 3. Validasi memakai stok yang dibaca sesudah kunci; stok tidak bisa minus | **Belum, bug nyata, diperbaiki** | Lihat "Bug yang ditemukan" di bawah. Pagar di database: `stock_movements.balance_after` bertipe `UNSIGNED` dan mode strict menyala, sehingga saldo negatif ditolak database. Pagar ini tidak menangkap bug di bawah, karena saldo hasilnya 0, bukan negatif. |
| 4. Satu gagal, semua batal; jawaban menyebut semua barang gagal | Sebagian, **diperbaiki** | Rollback sudah lengkap. Jawaban `409` hanya menyebut barang pertama. Kini ada `failed_items` (semua barang, urut keranjang: `product_id`, `product_name`, `available`, `requested`), `failed_item` tetap ada, dan pesannya berbahasa Indonesia. Kode status tetap `409`. |
| 5. Klik ganda atau kirim ulang tidak membuat nota ganda | Hanya laporan | Di layar sudah aman: keadaan `paying` mematikan tombol selama memproses. Server belum punya kunci idempoten (`client_uuid` dibuang di "Versi tugas"), jadi permintaan yang dikirim ulang jaringan bisa membuat dua nota. Usulan ada di bawah. |
| 6. Total dihitung server | Sudah | `PriceCart` membaca `sell_price` dari database. `CompleteSaleRequest` tidak menerima harga, dan tes yang ada membuktikan harga kiriman klien diabaikan. |
| 7. Nomor nota saat gagal | Hanya laporan | Nomor `INV-yyyymmdd-nnnn` diambil dari MAX dengan `lockForUpdate` di dalam transaksi, jadi rollback tidak melompati nomor. Sudah dicek: sesudah 3 penolakan, nota pertama tetap `INV-20261216-0001`, dan `AUTO_INCREMENT` tabel `sales` tetap 1 sampai ada yang berhasil, karena pemeriksaan baru menolak sebelum `INSERT`. |

**Bug yang ditemukan (butir 3)**

- **Gejala:**
  - MariaDB 10.4 memakai isolasi bawaan `REPEATABLE READ`.
  - Di dalam transaksi checkout, bacaan biasa pertama (`ProductUnit::…->pluck()` di `lockProducts`) membuat foto data (*read view*) **sebelum** menunggu kunci produk.
  - `AdjustStock::post()` lalu membaca saldo terakhir dengan `SELECT` biasa, sehingga membaca foto lama.
  - Akibatnya, kasir kedua yang baru mendapat kunci masih melihat stok sebelum penjualan kasir pertama.
- **Bukti sebelum perbaikan:** `tmp/hard-problem/race.ps1`, dua proses PHP terpisah, Teh botol stok 1.
  - **Dipaksa** (koneksi ketiga menahan `FOR UPDATE` 3 detik agar keduanya menunggu bersamaan): kedua kasir berhasil, `INV-20261216-0001` dan `-0002`. Jumlah mutasi −1, tetapi `balance_after` terakhir 0.
  - **Alami:** 2 dari 3 putaran menjual dua kali.
- **Perbaikan:**
  - `AdjustStock::post()` membaca saldo terakhir dengan `lockForUpdate()`. Bacaan berkunci selalu melihat versi terbaru yang sudah dikomit.
  - `AdjustStock::balance()` baru, dengan bacaan berkunci yang sama, dipakai `CompleteSale::ensureStock`.
- **Sesudah perbaikan:**
  - dipaksa dan 3 putaran alami: selalu tepat satu berhasil, yang lain ditolak "Stok Teh botol 450 ml tidak cukup: tersedia 0, diminta 1", dan ledger konsisten (jumlah mutasi = saldo terakhir);
  - urutan barang terbalik (`race-deadlock.ps1`, 5 putaran): semua berhasil, tanpa deadlock, stok konsisten.

**Perubahan server**

- **`app/Exceptions/StockException.php`:**
  - `$items` dan `insufficientItems()`;
  - pesan untuk satu barang tidak berubah;
  - untuk beberapa barang: "Stok N barang tidak cukup: A (tersedia x, diminta y), … (satuan dasar)."
- **`app/Actions/Inventory/AdjustStock.php`:** bacaan saldo berkunci di `post()`, dan `balance()` baru.
- **`app/Actions/Pos/CompleteSale.php`:** `ensureStock()` setelah harga dan uang dicek, sebelum `Sale::create`. `AdjustStock` tetap penjaga terakhir.
- **`app/Http/Controllers/Api/SaleController.php`:** `failed_items` di jawaban `409`.

**Tes regresi** (di berkas yang sudah ada, tanpa berkas tes baru). Keduanya dicoba gagal tanpa perbaikan (metode `balance()` tidak ada; `failed_items` kosong), lalu lulus dengan perbaikan.

- **`tests/Feature/Inventory/AdjustStockTest.php`**, "regresi Tahap T: saldo terakhir dibaca berkunci, bukan dari snapshot transaksi":
  - kueri `stock_movements` di `balance()` dan `handle()` diakhiri `for update`.
  - Balapan sungguhan tidak bisa diulang dengan satu koneksi tes; buktinya skrip di `tmp/`.
- **`tests/Feature/Api/ApiCheckoutTest.php`**, "regresi Tahap T: 409 menyebut semua barang yang gagal, dua satuan dijumlah, dan tidak ada yang ditulis":
  - tiga barang gagal, salah satunya dua satuan (3 pcs + 1 pak isi 4 = 7 > 5);
  - nota, baris, pembayaran, dan mutasi tetap nol, dan `SaleCompleted` tidak terpancar.

### Bagian 2: verifikasi langsung (tidak di-commit)

**Cara kerja**

- **Server:** `php artisan serve --port=8003` dengan `DB_DATABASE=kasir_test` (entri `kasir-hard-uji-8003` di `.claude/launch.json` worktree, diabaikan git).
- **Skrip:** `tmp/hard-problem/demo-dua-jendela.cjs`, memakai playwright-core dan Chrome dengan dua konteks browser terpisah (A kasir, B admin).
- **Pengaman database:** skrip berhenti bila jumlah produk lewat API tidak sama dengan `kasir_test` (36 = 36; database `kasir` berisi 54).
- **Log:** `demo-dua-jendela-hasil.txt`.

**Hasil per skenario**

| Skenario | Hasil |
| --- | --- |
| S1: 5 barang, barang ke-4 Sikat gigi stok 1; admin Koreksi kurang 1 "Pembelian online"; kasir Bayar | `409` dengan `failed_items` [Sikat gigi 0/1].<br>Dialog dan `aria-live` memuat kalimat lengkap, dan fokus di "Kembali ke keranjang".<br>Keranjang utuh, Sikat gigi ditandai.<br>Data sebelum = sesudah (nota, baris, pembayaran, mutasi, stok kelima barang), dan Riwayat 0.<br>1366×768 dan 1920×1080 diperiksa.<br>Enter memindah fokus ke "Jumlah Sikat gigi". |
| S2: dua barang gagal (Gula juga 0), gerak dikurangi | `409` dengan dua barang, keduanya ditandai, dan data tidak berubah. Dialog tetap terbaca tanpa efek adegan. |
| S3: satu produk dua satuan melebihi stok (Air mineral dus 2 + botol 13 = 61 > 60) | `409` "tersedia 60, diminta 61", dan kedua baris ditandai.<br>Setelah botol dikurangi jadi 12, tanda hilang.<br>Bayar berhasil (`INV-20261216-0001`), dan stok Air 0. |
| S4: dua kasir menekan Bayar hampir bersamaan untuk Teh botol terakhir | Kasir `201`, admin `409`, stok akhir 0, dan ledger konsisten. Catatan: `php artisan serve` melayani permintaan satu per satu, jadi balapan sungguhan dibuktikan dengan skrip proses di atas. |
| Cadangan satu layar: satu akun admin, dua tab (`cadangan-satu-jendela.cjs`) | Keranjang di tab 1 tetap utuh setelah stok dihabiskan di tab 2, dan Bayar dijawab `409` dengan `failed_items` [Pasta gigi 0/1]. |

**Tampilan sebelum Bayar:** katalog kasir **tidak polling**.

- Selama 7 detik setelah admin menghabiskan stok, jendela kasir tidak mengirim satu pun permintaan API.
- Lencana tetap "Menipis · 1", tidak ada peringatan, dan tombol Bayar tetap aktif.
- Jadi layar tidak memblokir kasus ini lebih dulu, dan penolakan di demo benar-benar datang dari server.
- Sesudah ditolak, katalog dimuat ulang (`onStockStale`).

**Pemeriksaan tampilan** (`cek-tampilan.cjs`)

- **Di 1366×768:** baris gagal digulir ke dalam pandangan.
- **Kontras:**

  | Bagian | Kontras |
  | --- | --- |
  | Teks merah dialog | 6,75 / 6,06 |
  | Judul dan nama barang | 15,91 / 14,27 |
  | Angka | 8,74 / 7,84 |
  | Catatan di keranjang | 5,86 |

- **Di HP 390×844:** lembar keranjang tertutup saat ditolak dan dialog terlihat. "Kembali ke keranjang" membuka lagi lembarnya dengan fokus di isian jumlah.

### Bagian 3: tampilan penolakan

- **`shopkeeper-dialog.tsx`** (komponen yang sudah ada, tidak diduplikasi):
  - prop `announce` untuk teks `aria-live` yang lebih lengkap dari teks yang diketik;
  - `children` untuk isi tambahan.
- **`kasir/rejection.tsx`** (baru):
  - daftar barang yang kurang (tersedia dan diminta, satuan dasar), dengan pemisah khusus pembaca layar;
  - tombol "Kembali ke keranjang" yang langsung mendapat fokus.
- **`kasir-logic.ts`:**
  - `TRANSAKSI_DIBATALKAN`;
  - `KASIR_LINES.stokDitolak()` dan `perbaikiKeranjang()`;
  - `kasirAnnouncement()`.
- **`pos-screen.tsx`:**
  - keranjang tidak dikosongkan;
  - `failedItems` menggantikan `failedProductId`;
  - "Kembali ke keranjang" membuka keranjang dan memfokuskan jumlah barang yang gagal;
  - katalog dimuat ulang sesudah ditolak.
- **`kasir/cart.tsx`:**
  - baris gagal diberi `data-gagal`, `aria-invalid`, dan catatan "tersedia X, di keranjang Y";
  - tandanya hilang sendiri setelah jumlahnya cukup.
- **`checkout.ts`:** `failedItems` dari `failed_items`, hanya bila server mengirimnya, sehingga tes Vitest lama tetap sama.
- **`hd2d-kasir.css`:** gaya daftar penolakan, dari palet yang ada.
- **Efek adegan:** tidak ada efek baru dan tidak ada draw call tambahan.

### Bagian 4: dukungan demo

- **Tombol "Simulasi pembeli online" tidak dibuat.**
  - Demo dua jendela berjalan dengan fitur Penyesuaian stok yang sudah ada.
  - Cadangan satu layar (admin, dua tab) juga terbukti.
  - "Simulasi pesanan" yang ada memilih barang acak, jadi tidak cocok.
- **Barang demo: Sikat gigi.**
  - Stoknya 2 di seeder maupun di database `kasir` (dibaca saja, tidak diubah).
  - Pemilik mengurangi 1 lewat Penyesuaian stok ("Persiapan demo") sebelum kelas, lalu 1 lagi ("Pembelian online") saat demo.
- **Naskah 2–3 menit:** `docs/demo.md` bagian "Hard Problem", berisi persiapan, langkah, yang disampaikan, yang dibuktikan, cadangan, dan cara mengembalikan stok.

### Bagian 5: `docs/hard-problem.md`

- Isinya: soal, jawaban singkat, dua analogi (paket belanja, tanda "sedang dipakai" di rak), dan tabel bahaya beserta pengamannya.
- Tabel urutan langkah di server: kunci, validasi ulang, tulis, komit atau batal.
- Temuan snapshot dengan analogi "memotret rak sebelum antre".
- Apa yang dilihat kasir.
- "Cara membuktikan secara langsung": teks pemilik terpotong di sini, jadi dilengkapi dengan lima cara (demo dua jendela, API, kueri database, dua kasir bersamaan, tes pendukung).
- Batasan.

### Usulan butir 5 dan 7 (belum dikerjakan)

- **Butir 5, kunci idempoten.** Browser membuat UUID saat keranjang dibentuk dan mengirimnya sebagai header `Idempotency-Key`. Kirim ulang memakai kunci yang sama. Dua pilihan:
  - **(a) Kolom unik `sales.idempotency_key`** (nullable, unik per kasir) lewat **migration baru**, perlu izin karena mengubah skema.
    - Permintaan kedua menabrak indeks unik, lalu dijawab dengan nota pertama.
    - Paling kuat, karena dijamin database.
  - **(b) Tanpa ubah skema:** `Cache::add("checkout:{user}:{key}", …, 10 menit)` sebelum transaksi.
    - Permintaan kedua dijawab "sedang diproses" atau dengan nota pertama.
    - Cukup untuk satu server; cache harus `database` atau `redis` bila servernya lebih dari satu.

  Saran: (a) bila skema boleh diubah, (b) bila tidak.
- **Butir 7, nomor nota.** Tidak perlu diubah: nomor tidak melompat saat gagal.
  - `sales.id` bisa melompat bila kegagalan terjadi sesudah `INSERT` (penjaga terakhir `AdjustStock` atau coba ulang deadlock), tetapi id tidak tampil ke pengguna.

### Berkas di `tmp/hard-problem/` (tidak di-commit)

**Skrip proses** (hanya `kasir_test`; `boot.php` berhenti bila database lain):

- `boot.php`, `race-setup.php`, `race-worker.php`, `race-check.php`;
- `race.ps1` (`-HoldLock` untuk balapan dipaksa), `race-deadlock.ps1`;
- `stok.ps1` (potret stok, hanya baca).

**Skrip browser:**

- `demo-dua-jendela.cjs` (S1–S4; argumen `balapan` untuk S4 saja);
- `cek-tampilan.cjs`;
- `cadangan-satu-jendela.cjs`.

**Hasil:**

- `demo-dua-jendela-hasil.txt`, `data-skenario1-sebelum.txt`, `cek-pest.txt`;
- `sebelum-*.txt` dan `sesudah-*.txt` (balapan dipaksa dan alami), `urutan-*.txt` (urutan terbalik);
- `perbaikan-server.patch` (diff server, untuk membuktikan tes gagal tanpa perbaikan).

**Tangkapan `shots/`:**

- 00–04: percobaan awal;
- 10–24: S1–S4, 1366×768 dan 1920×1080;
- 30–33: gulir 1366 dan HP;
- 40–41: cadangan satu layar.

Salinannya juga ada di `D:\Kasir\tmp\hard-problem\`.

### Pemeriksaan

- **Lulus:**
  - Pest 520 (3.314 assertion);
  - Vitest 492;
  - tsc, `vp lint`, Pint, `vp check`, dan `vp build`;
  - PHPStan `--memory-limit=1G`, 0 galat;
  - `git diff --check` bersih.
- **Format:** `vp check` meminta format ulang `kasir/cart.tsx` (hanya baris JSX), lalu lulus. Pint merapikan `tmp/hard-problem/boot.php` (berkas lokal).
- **`kasir_test` sesudahnya:** dipakai demo, lalu dikosongkan lagi oleh Pest. Sebelum menjalankan ulang skrip demo, isi ulang dengan `DB_DATABASE=kasir_test php artisan migrate:fresh --seed --force`.

## Revisi akhir (15 Des 2026, selesai)

Permintaan pemilik: hapus halaman anggota, lalu hapus peran bendahara. Disetujui dengan syarat: cabang baru `feature/hapus-anggota-bendahara` dari `feature/greepy-anim` (PR greepy belum di-merge), kode saja tanpa migration penghapus tabel, satu butir per langkah dengan persetujuan, commit hanya setelah disetujui.

### Butir 1: anggota dan simpanan dihapus (disetujui dan di-commit 15 Des 2026)

- **Yang dihapus (berkas):**
  - server: `app/Actions/Savings/` (CreateMember, UpdateMember, ExitMember, PostSaving), `app/Enums/MemberStatus.php`, `SavingsType.php`, `SavingsEntryType.php`, `app/Exceptions/SavingsException.php`, controller web `Members/MemberController` dan API `Api/Members/` (MemberController, SavingsController), `app/Http/Requests/Members/` (3 request), model `Member` dan `SavingsEntry`, `database/factories/MemberFactory.php`, `config/koperasi.php`, `routes/members.php`;
  - frontend: `pages/anggota/` (index, form, buku), `components/members/` (6 komponen), `components/hd2d/kasir/member-field.tsx`, `hooks/use-member-search.ts`, `lib/savings.ts`, `types/members.ts`;
  - tes: 6 berkas Pest (daftar di bawah).
- **Yang diubah:**
  - kasir: `CompleteSale` tanpa parameter anggota; `CompleteSaleRequest` tanpa `member_id` (bila klien lama masih mengirimnya, diabaikan); detail nota API tanpa kunci `member`; rute `/api/v1/kasir/anggota/cari` dan `LookupController::members` dihapus;
  - `Sale`: relasi `member()` dan `member_id` di `Fillable` dihapus. Kolomnya tetap di tabel, tidak diisi dan tidak dibaca. Penjualan baru menyimpan `member_id` NULL. Penjualan lama yang berisi `member_id` tetap terbaca di riwayat, detail, struk, dan laporan (dites);
  - keranjang kasir: kolom "Anggota (opsional)" dan tombol "Simpanan (segera hadir)" dihapus. Tombol Simpanan ikut dihapus karena ia wadah bayar dengan saldo simpanan, yang fiturnya sudah tidak ada. Baris cara bayar kini berisi label "Cara bayar" dan tombol Tunai. CSS `.hd-kasir__anggota*`, `.hd-kasir__hasil*`, `.hd-kasir__segera` dihapus, dan `.hd-kasir__baris-anggota` diganti `.hd-kasir__baris-cara`;
  - struk (gulungan dan kertas cetak): baris "Anggota: …" dihapus;
  - menu samping: grup Anggota dihapus (ikon `Users` dan nama ikon `anggota` ikut dihapus); Hak akses: baris "Anggota dan simpanan" dihapus dari `AccessMap`;
  - `DemoDataSeeder`: anggota dan simpanan contoh dihapus;
  - `lib/format.ts`: `formatTanggal` dan `formatBulan` (hanya dipakai halaman anggota, Tahap 11D) dihapus;
  - helper rute Wayfinder dibuat ulang (`php artisan wayfinder:generate --with-form`; folder `resources/js/actions` dan `routes` tidak di-commit);
  - dokumen: README, `docs/api.md`, `desain.md`, `demo.md`, `presentasi.md`, `hd2d-ringkasan.md`, catatan di awal `docs/skema.md`, dan catatan di `CLAUDE.md` (bagian "Versi tugas").
- **Tidak disentuh di butir 1:** peran bendahara (butir 2). Bendahara kini hanya membuka Beranda, dan kolomnya di Hak akses tinggal "Beranda dan diorama".

**Tes Pest yang dihapus (105 kasus):**

| Berkas atau tes | Tes | Kasus |
| --- | --- | --- |
| `tests/Feature/Api/Members/MemberApiTest.php` (seluruh berkas) | 11 | 26 (dataset 8 endpoint × 2 tes, 2 peran) |
| `tests/Feature/Api/Members/SavingsApiTest.php` (seluruh berkas) | 16 | 16 |
| `tests/Feature/Savings/MemberActionsTest.php` (seluruh berkas) | 13 | 13 |
| `tests/Feature/Savings/MemberHttpTest.php` (seluruh berkas) | 4 | 12 |
| `tests/Feature/Savings/PostSavingTest.php` (seluruh berkas) | 28 | 28 |
| `tests/Feature/Savings/SaleMemberTest.php` (seluruh berkas) | 4 | 4 |
| `PosScreenApiTest`: "pencarian anggota kasir: nomor atau nama, hanya aktif, hanya id nomor nama" dan "pencarian anggota dibatasi delapan hasil dan admin juga boleh" | 2 | 2 |
| `PosScreenApiTest`: kasus dataset "cari anggota" di "tamu 401 dan bendahara 403 di semua endpoint layar kasir" | – | 1 |
| `SaleHistoryApiTest`: "checkout dengan anggota menyimpan anggotanya; anggota keluar ditolak tanpa data", "struk tanpa anggota berisi member null", "anggota yang sudah keluar ditolak 422 dengan pesan, tanpa data" | 3 | 3 |

**Tes Pest baru (15 kasus):** `tests/Feature/MemberRemovedTest.php` (13: empat halaman `/anggota…` 404 untuk admin, delapan endpoint anggota, simpanan, dan pencarian anggota kasir 404, tabel dan kolom lama tetap ada) dan dua di `SaleHistoryApiTest` ("checkout mengabaikan member_id dari klien lama: penjualan tersimpan tanpa anggota", "penjualan lama yang punya member_id tetap terbaca di riwayat, detail, struk, dan laporan"). Hitungan: 638 − 105 + 15 = 548.

**Tes Pest yang diubah (jumlah tetap):** `SaleHistoryApiTest` "detail struk" (tanpa anggota, `member` tidak ada di jawaban); `ErrorPageTest` (404 lewat `products.edit`, 403 lewat `users.index` dan `/api/v1/pengguna`, menggantikan rute anggota); `StoreTimeTest` (3 kasus tanpa nomor SP dan tanggal bergabung); `DemoDataTest` (tanpa hitungan anggota; seeder tidak mengisi `members` dan `savings_ledger`).

**Tes Vitest:** dihapus 2, yaitu kasus "anggota" di "teks kertas cetak dan gulungan sama persis (%s)" (`struk.test.ts`) dan "formatTanggal dan formatBulan (11D)" (`lib/api.test.ts`). Diubah: `menu.test.ts` (urutan grup admin, bendahara kini hanya Beranda, `/anggota/5` tidak cocok lagi) dan `receiptFromSale` di `kasir.test.ts`. Hitungan: 484 − 2 = 482.

**Yang tetap ada di database (sengaja, tidak diubah):**
- tabel `members` (pengembangan: 6 baris) dan `savings_ledger` (25 baris), dengan semua constraint-nya;
- kolom `sales.member_id` beserta foreign key ke `members` (pengembangan: 0 penjualan berisi anggota, 12 penjualan);
- 18 baris `activity_logs` dengan `subject_type` `App\Models\Member` (aksi `member.*` dan `savings.*`). Tidak ada kode yang memuat relasi `subject`, jadi aman. Bila nanti ada yang memanggil `$log->subject` untuk baris itu, kelasnya tidak ada lagi;
- migration lama `2026_11_21_070000_create_members_table`, `070100_create_savings_ledger_table`, dan `070200_add_member_id_to_sales` tidak diubah, jadi `migrate:fresh` tetap membuat ketiganya (kosong).

**Cara membersihkan nanti (belum dilakukan, perlu persetujuan pemilik):**
1. Cadangan SQL database `kasir` ke `tmp/` (`mysqldump`).
2. Migration **baru** (migration lama jangan diubah) dengan urutan: `Schema::table('sales', fn ($t) => $t->dropConstrainedForeignId('member_id'))`, lalu `Schema::dropIfExists('savings_ledger')`, lalu `Schema::dropIfExists('members')`. `down()` membuat ulang strukturnya, tetapi datanya tidak kembali.
3. Jalankan di `kasir_test` dulu, perbarui `MemberRemovedTest` (tabel tidak ada lagi), lalu di database pengembangan.
4. Baris `activity_logs` lama dibiarkan (log hanya-tambah).

**Konsekuensi untuk Tahap 7 (SHU dan pinjaman), bila nanti diinginkan:**
- SHU dibagi per anggota (jasa modal dari simpanan, jasa usaha dari belanja anggota), dan pinjaman diberikan ke anggota. Jadi Tahap 7 perlu anggota dan simpanan dibangun ulang lebih dulu: data anggota, ledger simpanan, dan penanda anggota di penjualan.
- Kode lamanya bisa diambil dari riwayat git (cabang `main` atau `feature/greepy-anim`, misalnya `git show 45c7496:app/Actions/Savings/PostSaving.php`), dan tabel lamanya masih ada, jadi tidak perlu migration baru selama tabel belum dibersihkan.
- Penjualan sejak revisi ini tidak mencatat anggota, sehingga jasa usaha untuk periode itu tidak bisa dihitung.
- Setelah butir 2, peran bendahara juga tidak ada, jadi Tahap 7 perlu memilih: dikerjakan admin, atau peran bendahara dibuat lagi.

**Pemeriksaan:** Pest 548 (3.389 assertion), Vitest 482 (21 berkas), tsc, `vp lint`, Pint, `vp check` (183 berkas terformat, 169 berkas tanpa galat lint), dan `npm run build` lulus. Berkas yang diubah ber-LF.

**Tangkapan** (Playwright Chromium, server uji 8002 dengan `kasir_test` yang diisi ulang lewat `migrate:fresh --seed`; database pengembangan tidak disentuh, tetap 54 produk, 12 penjualan, dan 6 anggota). Semuanya di `tmp/revisi-akhir/butir1/` dan tidak di-commit:
- `kasir-keranjang-1366x768.png` dan `kasir-keranjang-1920x1080.png`: menu tanpa Anggota, keranjang dengan baris "Cara bayar: Tunai" tanpa kolom anggota;
- `kasir-berhasil-1366x768.png`: panel "Transaksi berhasil";
- `struk-penjualan-lama-1366x768.png` dan `struk-penjualan-lama-1920x1080.png`: struk penjualan yang `member_id`-nya diisi langsung di `kasir_test` (meniru data lama), terbaca tanpa baris anggota dan tanpa galat konsol;
- `hak-akses-1366x768.png`, `hak-akses-1366x768-penuh.png`, dan `hak-akses-1920x1080.png`: tanpa baris "Anggota dan simpanan";
- `riwayat-1366x768.png`.

### Butir 2: peran bendahara dihapus (disetujui, migration dijalankan, dan di-commit 15 Des 2026)

- **Kode:**
  - `App\Enums\Role` tinggal `Admin` dan `Kasir`. `RoleSeeder` membuat peran dari enum, jadi database baru hanya punya dua peran;
  - `DatabaseSeeder` tidak lagi membuat akun `bendahara@kasir.test`;
  - validasi peran (`UserRequest`, `AccessController`) memakai `Rule::enum(Role::class)`, jadi `bendahara` kini ditolak `422` tanpa perubahan kode;
  - frontend: tipe `Role` di `layout/menu.ts` dan `types/auth.ts`, label peran, dan daftar `ALL` tanpa bendahara;
  - Hak akses: kalimat pembuka "Dua peran tetap: Admin dan Kasir", kartu peran dua kolom (`sm:grid-cols-2`); tabel dan kartu datang dari `Role::cases()`, jadi kolom Bendahara hilang sendiri;
  - komentar disesuaikan (`Post.php`, `badge.tsx`, `tokens.ts`, `hd2d-halaman.css`, `beranda/scene.tsx`, `dashboard.tsx`). Warna lencana ungu tetap ada karena dipakai baris pembalik di kartu stok dan untuk pengguna tanpa peran;
  - jalur Beranda tanpa kotak kasir (dulu untuk bendahara) dibiarkan sesuai rencana; kini hanya untuk pengguna tanpa peran kasir atau admin.
- **Migration data `database/migrations/2026_12_15_000000_remove_bendahara_role.php`** (hanya data, struktur tetap):
  - `up()`: dalam satu transaksi, akun pemegang peran bendahara (`bendahara@kasir.test`, `uji11e@kasir.test`) di-soft-delete, lalu baris `model_has_roles`, `role_has_permissions`, dan peran `bendahara` dihapus. Cache spatie dibersihkan;
  - bila peran itu dipegang akun lain di luar dua akun tadi, `up()` berhenti dengan pesan yang menyebut akunnya, dan tidak ada data yang diubah;
  - bila peran tidak ada (database baru), `up()` tidak melakukan apa pun;
  - `down()`: peran `bendahara` dibuat lagi, kedua akun dipulihkan (`deleted_at` kosong) dan diberi peran bendahara lagi. `is_active` tidak disentuh, jadi `uji11e@kasir.test` tetap nonaktif.
  - Keadaan database pengembangan saat diperiksa: peran `bendahara` (id 3) dipegang tepat dua akun itu, tidak ada permission, dan tidak ada akun yang sudah terhapus. Data milik akun bendahara (10 baris `savings_ledger.created_by`, log aktivitas) tetap ada; soft delete tidak memutus foreign key.
- **Cadangan:** `tmp/revisi-akhir/kasir-sebelum-butir2-20261215.sql` (`mysqldump --single-transaction --routines --triggers --databases kasir`, 87 KB, selesai tanpa galat). Dibuat ulang sesaat sebelum `migrate` bila data berubah.
- **Migration dijalankan (15 Des 2026, setelah persetujuan pemilik):**
  1. Gladi di `kasir_test`: isi `kasir` disalin (`mysqldump kasir | mysql kasir_test`; jumlah baris kedua database sama), lalu `migrate`, `migrate:rollback --step=1`, dan `migrate` lagi. Hasilnya: migrate meng-soft-delete tepat dua akun itu dan menghapus perannya; rollback memulihkan keduanya dengan peran bendahara; data lain tetap sama di setiap langkah (54 produk, 12 penjualan, 6 anggota, 25 baris simpanan, 74 mutasi stok, 110 log aktivitas).
  2. Cadangan baru sesaat sebelum migrate: `tmp/revisi-akhir/kasir-sebelum-migrate-butir2-20261215-2025.sql`. Isinya sama dengan cadangan pertama, kecuali satu baris tabel `sessions` (waktu aktivitas sesi).
  3. `php artisan migrate` di `kasir` (13 ms). Hasilnya: peran `admin` dan `kasir`; `bendahara@kasir.test` dan `uji11e@kasir.test` terhapus-lunak; jumlah data lain sama seperti di atas. Dari aplikasi: `User::count()` 2, `User::onlyTrashed()` tepat dua akun itu.
  4. Pest dijalankan lagi (518 lulus), lalu `kasir_test` diisi ulang dengan `migrate:fresh --seed` (2 akun, peran admin dan kasir, 36 produk) untuk server uji 8002.
  - Cara membatalkan di `kasir`: `php artisan migrate:rollback --step=1` (memulihkan kedua akun dan perannya), atau impor salah satu cadangan di atas.
  - 15 Des 2026, 21.18: migration ini ternyata sudah dibatalkan di `kasir` (tidak tercatat lagi), lalu dijalankan ulang atas permintaan pemilik setelah dicadangkan ke `tmp/revisi-akhir/kasir-sebelum-migrate-ulang-butir2-20261215-2118.sql`. Lihat "Keadaan terakhir".

**Tes Pest yang dihapus (37 kasus, semuanya kasus dataset atau putaran bendahara yang juga sudah dijaga lewat kasus kasir):**

| Tes | Kasus |
| --- | --- |
| `AccessTest` "halaman Hak akses hanya untuk admin" | 1 |
| `UserManagementTest` "hanya admin yang bisa membuka halaman kelola pengguna" | 1 |
| `UserApiTest` "kasir dan bendahara tidak mengubah apa pun walau isian sah" (kini "kasir tidak mengubah…") | 1 |
| `DashboardApiTest` "data awal Beranda untuk semua peran: Hari Ini, isi rak, dan kursor terakhir" dan "semua peran boleh membaca polling, tamu tidak, kursor wajib angka" | 2 |
| `DashboardApiTest` "aturan pos: admin semua, kasir hanya Kasir, bendahara belum punya pos" (kasus bendahara) | 1 |
| `InventoryAccessApiTest` "kasir dan bendahara ditolak 403 di endpoint inventaris admin" (21 endpoint × bendahara) | 21 |
| `InventoryAccessApiTest` "kasir dan bendahara tidak mengubah data inventaris walau isian sah" | 1 |
| `ProductImageApiTest` "kasir dan bendahara tidak boleh mengubah gambar barang" | 1 |
| `BerandaTest` "Beranda menampilkan kartu Hari Ini untuk semua peran" | 1 |
| `ShelfStockTest` "Beranda mengirim isi rak untuk semua peran" | 1 |
| `Hd2dLabTest` "kasir dan bendahara ditolak di lab komponen HD-2D" | 1 |
| `Hd2dSceneLabTest` "kasir dan bendahara ditolak di lab adegan HD-2D" | 1 |
| `InventoryHeaderTest` "Stok Masuk dan Stok Keluar khusus admin" | 1 |
| `StockReceiptDetailTest` "detail penerimaan khusus admin" | 1 |
| `SupplierTest` "hanya admin yang bisa membuka halaman supplier" | 1 |
| `RoleTest` "kasir dan bendahara ditolak di rute admin" | 1 |

**Tes Pest baru (7 kasus):** `tests/Feature/RemoveBendaharaRoleTest.php` (5: `up()` menghapus peran dan meng-soft-delete kedua akun tanpa menyentuh akun lain; akun yang terhapus tidak bisa masuk; `down()` memulihkan kedua akun beserta perannya; `up()` berhenti tanpa mengubah apa pun bila ada pemegang lain; database baru tidak berubah), ditambah kasus `bendahara` di "peran yang tidak ada (termasuk bendahara lama) ditolak dan tidak pernah dibuat" di `AccessApiTest` dan `UserApiTest` (masing-masing +1). Hitungan: 548 − 37 + 7 = 518.

**Tes Pest yang diubah (jumlah tetap):**
- bendahara diganti **pengguna tanpa peran** di tes yang hanya bendahara satu-satunya pihak yang ditolak, supaya penjaga `role:kasir|admin` tetap teruji: `ApiAccessTest` "pengguna tanpa peran ditolak 403 di endpoint kasir dan stok", `PosScreenApiTest` "tamu 401 dan pengguna tanpa peran 403 di semua endpoint layar kasir", `PosHttpTest` (halaman kasir dan daftar produk), `InventoryAccessApiTest` (Daftar Barang dan kartu angka), `DashboardApiTest` (kedua pos), `RoleTest` "rute dengan beberapa peran menerima salah satunya";
- jumlah peran 3 → 2: `RoleTest` (seeder, seeder dua kali), `AccessApiTest` (kartu peran), `UserApiTest` (pilihan peran, kini juga dicek isinya Admin dan Kasir), `DemoDataTest` (`DatabaseSeeder` membuat 2 akun);
- ganti peran ke bendahara diganti ke admin: `AccessApiTest` "admin mengganti peran pengguna…", `UserApiTest` "admin mengubah nama, email, peran, dan kata sandi…";
- `RoleTest` "peran pengguna dibagikan ke halaman Inertia" memakai kasir; `DemoDataTest` "hanya admin boleh menekan tombol simulasi" tanpa baris bendahara; `SalesReportTest` dan `InventoryPagesTest` hanya memutar kasir.

**Tes Vitest (jumlah tetap 482):** `menu.test.ts` "peran bendahara lama (dihapus 15 Des 2026) tidak mendapat menu apa pun" (menggantikan "bendahara hanya Beranda"); `critter-floor.test.ts` hanya ganti nama ("tanpa kotak kasir dan dialog (bukan kasir atau admin)…").

**Pemeriksaan:** Pest 518 (3.299 assertion), Vitest 482 (21 berkas), tsc, `vp lint`, Pint, `vp check` (183 berkas terformat, 169 tanpa galat lint), dan `npm run build` lulus.

**Tangkapan** (Playwright Chromium, server uji 8002 dengan `kasir_test` yang diisi ulang lewat `migrate:fresh --seed`; database pengembangan tidak disentuh), di `tmp/revisi-akhir/butir2/`:
- `kasir-beranda-1366x768.png`, `kasir-beranda-1920x1080.png`: masuk sebagai kasir, menu Beranda dan Inventaris → Produk, keranjang tiga barang;
- `struk-1366x768.png`, `struk-1920x1080.png`: struk penjualan uji kasir;
- `hak-akses-1366x768.png`, `hak-akses-1366x768-penuh.png`, `hak-akses-1920x1080.png`: "Dua peran tetap: Admin dan Kasir", dua kartu peran, kolom Admin dan Kasir, pilihan peran tiap pengguna hanya Admin dan Kasir;
- `pengguna-1366x768.png`, `pengguna-baru-1366x768.png`, `pengguna-baru-1920x1080.png`: pilihan peran di formulir hanya Admin dan Kasir.
- Tanpa galat konsol; hanya catatan VERBOSE bawaan Chromium tentang atribut `autocomplete` di formulir pengguna (sudah ada sebelumnya).
- Catatan alat: peramban Playwright sempat macet (klik dan tombol tidak sampai ke halaman). Panel browser bawaan membuktikan kasir tetap bisa menambah barang, dan setelah Playwright dibuka ulang semuanya normal.

### Butir 3: gurita biru dihapus dari halaman (di-commit bersama butir 4)

Permintaan pemilik (tangkapan Supplier dan Barang masuk dengan gurita dilingkari): "hapus semua char yang ku tandai ini (gurita biru)".

- **Yang dihapus:** `<HdGuardCorner post="inventaris" />` beserta importnya dari delapan halaman: Produk (`inventaris/produk/index`), kartu stok, Barang masuk (`penerimaan/index`), detail penerimaan (`penerimaan/show`), Penyesuaian stok (`koreksi-stok/create`), Stok keluar, Supplier, dan Laporan inventaris. Di Laporan inventaris, pembungkus `flex justify-end` yang hanya berisi gurita ikut dihapus.
- **Yang tetap:**
  - zombie di pojok halaman kasir (riwayat, shift, tutup shift) dan Laporan penjualan, jadi komponen `HdGuardCorner` dan CSS `.hd-penjaga-pojok` masih dipakai;
  - zombie di Beranda, dialog penjaga, konfirmasi, dan struk;
  - data sprite gurita (`9-penjaga-inventaris.png`, entri `inventaris` di `reference-sprite.ts`, `guardPortrait('inventaris')`). Tidak ada lagi yang menampilkannya, tetapi berkas tidak dihapus tanpa izin (aturan kerja). Bila mau dibersihkan, itu langkah terpisah.
- Komentar disesuaikan di `guard-corner.tsx` dan `inventaris/produk/index.tsx`.
- **Pemeriksaan:** Pest 518, Vitest 482, tsc, `vp lint`, Pint, `vp check`, dan `npm run build` lulus. Tidak ada tes yang memeriksa gurita, jadi jumlah tes tetap.
- **Tangkapan** (Playwright, server uji 8002, `kasir_test` diisi ulang), di `tmp/revisi-akhir/gurita/`. Ukuran 1366×768 (halaman penuh) untuk produk, kartu stok, barang masuk, penyesuaian, stok keluar, supplier, laporan inventaris, dan riwayat kasir; ukuran 1920×1080 untuk supplier, barang masuk, produk, penyesuaian, dan laporan inventaris. Hasilnya: tidak ada `.hd-penjaga-pojok` di halaman inventaris, sedangkan riwayat kasir tetap punya satu (zombie); semua status 200, tanpa gulir mendatar, dan tanpa galat konsol. Detail penerimaan tidak difoto karena data uji belum punya penerimaan; perubahannya sama dengan halaman lain.

### Butir 4: tombol nominal cepat dihapus, isian uang bertitik ribuan (di-commit bersama butir 3)

Permintaan pemilik (tangkapan keranjang kasir dengan 20rb, 50rb, 100rb dilingkari): "hapus jadi hanya menyisakan input nominal & button pas. lalu jadikan kas awal, uang diterima & yang berhubungan dengan uang jadikan otomatis ada (.) misal 1.000, 10.000".

- **Tombol nominal cepat dihapus:** `QUICK_AMOUNTS` dan tiga tombolnya di `components/hd2d/kasir/cart.tsx`. Yang tersisa: isian "Uang diterima" dan tombol **Pas**. Pembungkus `.hd-kasir__cepat` tetap (tanpa `role="group"` dan label "Nominal cepat", karena isinya tinggal satu tombol).
- **Isian uang bertitik ribuan:**
  - logika murni baru `resources/js/lib/money-input.ts`: `formatMoneyInput`, `moneyDigits`, `editMoneyInput`, `deleteAcrossSeparator`, `caretAfterDigits`, batas `MONEY_MAX_DIGITS` = 15 (di bawah `Number.MAX_SAFE_INTEGER`);
  - komponen baru `resources/js/components/hd2d/money-input.tsx` (`HdMoneyInput`): HdInput `type="text"` dengan `inputmode="numeric"` dan `autocomplete="off"`. Tampilan "22.000", tetapi nilai formulir tetap angka polos "22000", sehingga **yang dikirim ke server tidak berubah** dan aturan validasi server (`integer`, `min:0`) tidak diubah. Kursor dijaga di antara digit yang sama setelah titik bergeser; huruf dan tempelan seperti "Rp 50.000" dibersihkan; Backspace tepat setelah titik atau Delete tepat sebelum titik menghapus digit di seberangnya; ketikan yang melebihi 15 digit ditolak.
  - dipakai di enam isian: Uang diterima (keranjang kasir), Kas awal (buka shift), Uang di laci (tutup shift), Harga beli total (Penyesuaian stok, jenis stok awal), Harga beli total per baris (Barang masuk baru), dan Harga jual per satuan (produk baru dan ubah).
  - tidak diubah: isian jumlah barang, isi satuan, dan stok minimum (bukan uang), serta halaman pratinjau gaya `/hd2d-lab` yang masih memakai contoh nominal cepat sendiri.
- **Tes:** Vitest baru `resources/js/lib/money-input.test.ts` (10 tes: format titik, angka polos, mengetik di ujung dan di tengah, tempelan dan huruf, batas digit, Backspace dan Delete di samping titik, posisi kursor). Vitest 482 menjadi 492. Pest tetap 518 (server tidak berubah).
- **Pemeriksaan:** Pest 518, Vitest 492, tsc, `vp lint`, Pint, `vp check`, dan `npm run build` lulus.
- **Uji di browser** (Playwright, server uji 8002, `kasir_test`, diisi ulang setelahnya):
  - keranjang: tidak ada lagi tombol "…rb", tombol yang tersisa hanya "Pas"; ketik 5000 menjadi "5.000", lalu 0 menjadi "50.000"; kursor di "50|.000" lalu ketik 1 menjadi "501.000" dengan kursor tetap setelah "501"; Backspace setelah titik menjadi "50.000"; huruf diabaikan; Pas mengisi "78.000"; 100.000 memberi kembalian Rp 22.000; Enter membayar dan server menerima `"tendered":100000`;
  - tutup shift: "278.000" terkirim `"counted_cash":"278000"`, selisih Rp 0; buka shift: "250.000" terkirim `"opening_cash":"250000"`;
  - produk: harga lama tampil "9.000"; diubah menjadi "9.500" lalu disimpan, terkirim `"sell_price":"9500"` dan tersimpan; produk baru "12.500"; barang masuk baru "1.250.000"; penyesuaian stok (stok awal) "450.000";
  - tanpa galat konsol.
- **Tangkapan** di `tmp/revisi-akhir/uang/`: kasir, kas awal, tutup shift, produk baru, barang masuk baru, dan penyesuaian stok, masing-masing 1366×768 dan 1920×1080, ditambah produk-ubah dan setelah-bayar (1366×768).
- Dokumen: README (fitur transaksi dan jumlah tes) dan `docs/demo.md` (jumlah tes).

## Tahap H: greepy tidak menembus properti, dan aset barang terpakai (14 Des 2026, selesai)

Cabang `feature/greepy-anim` (belum di-merge ke `main`). Atlas, mesin keadaan gerak, aset, logika bisnis, API, database, dan hak akses tidak berubah. Tanpa gambar baru dan tanpa kredit Higgsfield.

### Bagian 1: greepy menembus kursi (commit H (a))

- **Reproduksi** (Playwright, posisi greepy dipaksa dan gerak nyata direkam; potongan di `tmp/greepy-anim/h/`, tidak di-commit):
  - lab dan login (angka delapan): tidak ada titik jalur di tapak properti. Yang terdekat: tiang lampu kiri yang sengaja dikitari (±1,25 satuan) dan tajuk pohon kiri;
  - Beranda (jalur lantai G2): garis lantai lewat **0,45 satuan di depan papan bangku**, yaitu tepat di garis kaki depan bangku. Terjadi di 1366×768 lipat, 1200×800 dan 1280×720 lipat, 1600×900 buka, 1920×1080 buka dan lipat, 2560×1440 buka, dan 390×844 tanpa dialog. Garis yang sama juga menempel di sudut kiri depan meja lapak (0,6). Kaki greepy sejajar kaki depan bangku, sehingga badannya tampak berdiri di dalam bangku dan saat meloncat menembus dudukan dan sandaran. Duduk saat gerak dikurangi (titik awal garis) jatuh di sudut bangku.
- **Penyebab: (a) lintasan melewati tapak benda.** `sceneCheck` memeriksa jarak samping (badan + 0,25), tetapi ke depan dan ke belakang hanya tapak ±0,45 tanpa badan dan tanpa jarak aman. Login dan lab sama sekali tidak memeriksa tapak; angka delapannya kebetulan bebas.
- **Bukan (b).** Semua properti dan greepy adalah papan tegak menghadap kamera (putar sumbu y saja), bahan `alphaTest` dengan tulis kedalaman, jadi urutan gambar mengikuti posisi lantai masing-masing papan. Mesh greepy tidak diputar saat gerak putar dan gelinding; yang berganti hanya sel atlas. Saat meloncat, papannya tetap di z lantainya. Diperiksa di login 1920×1080: di belakang tiang lampu, tiang menutupi greepy (juga saat meloncat); di depannya, greepy menutupi tiang.
- **Perbaikan** (`critter-floor.ts`):
  - daftar tapak per properti di lantai (`floorFoot`): luas lantai benda sebenarnya, karena kaki gambar adalah sisi depan benda. Depan 0,1 dan belakang 0,45 (meja lapak 1,0), lebar 0,8 × lebar gambar. Tiang lampu memakai alas tiangnya (0,25), pohon memakai batangnya (0,45), bukan tajuknya. Benda yang tergantung atau berdiri di atas benda lain (keranjang di bangku, papan nama, lampion, kotak bunga) bukan penghalang;
  - badan greepy dianggap bulat: titik lantai sah bila jaraknya ke persegi tapak paling tidak `FOOT_GAP` = 18 px badan + 0,25 jarak aman = 0,81 satuan ke segala arah (`clearOfFeet`). Di depan bangku menjadi ≥ 0,91 dari papannya (dulu 0,45). Jarak 0,45, 0,81, 0,96, dan 1,26 dibandingkan di 1366×768; mulai 0,81 kaki greepy jelas di depan kaki bangku;
  - aturan yang sama dipakai jalur lantai Beranda dan angka delapan di login dan lab (`LOOP_CLEAR`, digabung dengan `critterVisibility` di `HD2DScene.updateCritterArea`). Loncat, gelinding, putar, dan duduk berada di titik jalur, jadi ikut aman.
- **Hasil:** tidak ada tata letak yang kehilangan jalur. Angka delapan bebas seluruhnya (288 dari 288 titik), jadi login dan lab tidak berubah. Empat tata letak Beranda (dengan dialog) jalurnya lebih pendek, tetapi tetap paling tidak 3,2 satuan, sehingga keempat gerak tampil: 1920×1080 buka 4,4 → 4,05; 1280×720 lipat 5,25 → 4,6; 1366×768 lipat 5,15 → 3,6; 1600×900 lipat 6,7 → 6,15. Angka minimum di tes G2 disesuaikan dengan catatan alasannya. Jalur terdekat ke tapak kini 0,82 satuan (meja lapak, 1200×800 lipat).
- **Tes** (`critter-floor.test.ts`, 46 tes baru): daftar tapak lengkap; di 19 tata letak G2, dengan dan tanpa dialog penjaga, semua titik lintasan, semua pose gerak (dua benih, 60 detik), dan pose duduk berjarak paling tidak `FOOT_GAP` dari setiap tapak (jarak dihitung ulang di tes); titik tepat di depan kaki bangku kini ditolak; angka delapan dan titik duduk login/lab bebas; gerak di login 1920/1366/390 dan lab 1920/1366 tidak menembus properti.

### Bagian 2 butir 1 sampai 3: aset barang terpakai (commit H (b))

- **Cek usulan audit aset ikon:**

  | Butir | Status sebelum Tahap H |
  | --- | --- |
  | (a) alias nama ke kunci ikon, tidak peka huruf besar-kecil, termasuk merek umum | Belum. Dikerjakan di H (b). |
  | (b) pratinjau formulir produk memakai `productIcon()` | Belum. Dikerjakan di H (b). |
  | (c) ikon HD-2D di atas foto unggahan | Sudah, sejak 4236bf8 (B4a, 2 Des 2026); pindah ke `product-icon.ts` di 5f10325 (B6 langkah 1). |
  | (d) sekitar 10 produk contoh di `DemoDataSeeder` | Belum. Tinggal 4 produk sejak bd86f9b (23 Nov, atas permintaan pemilik). Dikerjakan di H (b), sekarang 36. |

- **Alias** (`HD_ICON_ALIASES` di `product-icon.ts`): kunci ikon dan alias dicocokkan dengan awal nama yang sudah di-slug, utuh per kata, dan awalan terpanjang menang. Contohnya: Mie/Mi/Indomie/Sarimi menjadi mi-instan, Coklat/SilverQueen menjadi cokelat, Susu UHT/Ultra Milk menjadi susu-kotak, Minyak/Bimoli menjadi minyak-goreng, Aqua/Le Minerale menjadi air-mineral, dan Aqua galon menjadi air-galon. Ada juga pengecualian bernilai null: minyak kayu putih, minyak tanah, minyak rambut, dan soda kue. Kopiko sengaja tidak dialiaskan (tes lama).
- **Formulir produk:** pratinjau mengikuti nama yang sedang diketik. Ikon HD-2D tampil 80 px (tepat 4×). Di bawahnya tertulis asalnya (Ikon HD-2D, Gambar unggahan, atau Peti kayu). Bila gambar unggahan kalah oleh ikon, ada pesan bahwa gambarnya tetap tersimpan.
- **Produk contoh** (`DemoProductSeeder`, dipanggil `DemoDataSeeder`):
  - isinya empat produk lama (SKU dan barcode sama) dan 32 barang DM-H01 sampai DM-H32, satu per ikon, dalam kategori Sembako, Minuman, Makanan ringan, dan Kebutuhan rumah;
  - stok minimum per barang, dengan campuran habis, menipis, dan aman; satuan lain dus, tray, atau renceng;
  - barcode seri 2xxxx agar tidak bentrok dengan produk contoh lama yang sudah dihapus di database pengembangan (DM-001 sampai DM-304, barcode 89900001…);
  - barang dilewati bila SKU-nya ada (termasuk yang dihapus, yang tidak dipulihkan), barcode-nya terpakai, atau produk aktif bernama sama ada. Produk yang ada tidak disentuh, kecuali gambar contoh lama lewat `DemoDataSeeder` seperti dulu.
- **Ikon di tampilan produk:** daftar barang kasir (satuan besar kini 40 px, dulu 28), keranjang (kolom ikon 40 px, disembunyikan di bawah 480 px agar nama terbaca), ikon terbang (40 px; skala 0,5 → 1 → 0,5, dulu 32 px 0,6/1,1/0,5; gambar unggahan diambil dari katalog kasir lewat `iconFor`, isi peristiwa `item.scanned` tidak berubah), laporan inventaris (perlu diisi ulang, semua produk), dan laporan penjualan (produk terlaris). Daftar, kartu stok, stok keluar, dan barang masuk sudah memakai `HdProductThumb` sejak B6. Beranda tidak punya panel daftar "Stok menipis". Kartu "Hari Ini" hanya angka, dan barang menipis tampil di daftar kasir dengan ikonnya, jadi tidak ada kueri baru.
- **Tes:**
  - Vitest: alias dan pencocokan (Mie instan, Coklat, Susu UHT, Minyak 2 L, Indomie, Aqua, dan lainnya), batas kata, pengecualian, dan jatuh ke unggahan lalu peti; tiap alias menunjuk ikon yang ada; nama produk di seeder mencakup ke-36 ikon;
  - Pest: `DemoProductSeederTest` (6 tes: hanya lokal, isi dan stok, ulang tanpa ganda, tidak mengubah yang ada atau memulihkan yang dihapus, melewati barcode atau nama bentrok, tanpa admin gagal jelas); `DemoDataTest` disesuaikan dari empat produk ke 36.

### Bagian 2 butir 4 dan 5: dekor barang di adegan, rak mengikuti stok (commit H (c))

- **Titik penempatan** (diperiksa di sprite yang diperbesar 4×, lalu di adegan 1920, 1366, dan 390):
  - meja lapak: `telur` di ujung kiri dan `kecap` di ujung kanan permukaan meja depan (baris 91). Zombie menempati kolom 28 sampai 80 sprite lapak, botol ramuan di palang belakang, jadi ikon hanya di kolom 4–24 dan 92–112;
  - peti: `beras` di sisi kiri tutup. Sisi kanannya tertutup papan petunjuk di depannya dari sudut kamera, jadi tidak dipakai;
  - tong: `kerupuk` dan `minyak-goreng` di mulut tong;
  - bangku: `roti` di dudukan kiri, di sebelah keranjang buah;
  - etalase tidak dihias, karena teksturnya sudah penuh botol ramuan. Karung dan ember juga tidak dihias (bentuk bulat, tidak ada permukaan datar yang terlihat).
- **Cara gambar** (`decor.ts`, `decor-items.ts`, `buildDecor` di `build.ts`):
  - keenam ikon digambar ke satu atlas kanvas (celah 2 px) dan satu geometri gabungan, dengan satu bahan Lambert `alphaTest` 0,5: **+1 draw call dan +1 tekstur**;
  - 1 piksel ikon = 1 texel (20 px = 0,625 satuan, 32 per satuan seperti properti), menghadap kamera seperti properti;
  - titiknya di bidang papan benda alasnya lalu didorong 0,04 satuan ke arah kamera, sehingga posisinya di layar tidak bergeser dan tidak berimpit dengan benda alas;
  - tidak memantul di genangan (`LAYER_NO_REFLECTION`) dan tidak melempar bayangan;
  - dekor tidak di lantai, jadi bukan penghalang greepy, dan tidak masuk daftar tapak `critter-floor.ts`;
  - tingkat mutu 0 sampai 3 dengan dekor; di tingkat 4 (paling ringan) dekor disembunyikan. `tierSettings` tidak diubah;
  - geometri, bahan, dan tekstur atlas masuk `bag`, jadi dilepas `dispose()`.
- **Rak mengikuti stok** (butir 5, tanpa kueri atau API baru):
  - Beranda sudah memuat katalog kasir (`GET /api/v1/kasir`, berisi stok tiap barang). `decorEmptyIcons` mencari barang katalog yang ikonnya sama (`hdIconKey`), dan ikon dikosongkan hanya bila **semua** barang yang cocok habis (stok ≤ 0). Ikon tanpa barang yang cocok tetap tampil, sebagai hiasan;
  - pengosongan memakai buffer indeks yang sama (segitiga kosong, panjang tetap), tanpa buffer GPU baru. Saat gerak dikurangi, satu bingkai diam digambar ulang;
  - login, lab, dan peran tanpa akses kasir (bendahara) tidak punya katalog, jadi semua dekor tampil;
  - Beranda hanya mengimpor `decor-items.ts` (tanpa impor, 0,6 kB), bukan modul adegan.
- **Hasil ukur** (Playwright Chromium headless, server uji 8002 dengan `kasir_test`):

  | Ukuran | G3 | H (c) |
  | --- | --- | --- |
  | Lab 1366×768 tingkat 0: FPS | 27,2–27,4 | 26,8–27,5, sama dengan dekor disembunyikan (26,8–27,3) |
  | Lab: draw call / geometri / tekstur | 99 (sekali 139) / 81 / 62 | 100 (sekali 140) / 82 / 63; tingkat 4: 80 tanpa dekor |
  | Lab 20× pasang/lepas | sisa 0 / 0 | sisa 0 / 0, heap 18,4 MB |
  | Beranda 1366×768: FPS / draw call | 27,5 / 99–218 | 27,5 / 100–177 |
  | Beranda 20× keluar-masuk (lewat Produk) | 81 / 62, kanvas 2 | 82 / 63, kanvas 2; heap sesudah GC paksa 9,2 MB, sama dengan baru dimuat |
  | Bundel `hd2d-scene` | 418,70 kB (gzip 108,39) | 421,20 kB (gzip 109,31) |
  | Ikon dekor yang dimuat | – | 6 PNG, 2.065 byte (sudah ada di `ikon/`) |

  Di kasir_test, `Kecap manis 520 ml` berstok 0, jadi ikon kecap di meja lapak Beranda kosong; di login dan lab tampil. Tangkapan (tidak di-commit): `tmp/greepy-anim/h/cek-c/`.
- **Tes** (`decor.test.ts`, 14 tes): ikon ada; kerapatan piksel; titik di dalam sprite alas; ikon lapak di luar kolom zombie; posisi layar sama dengan titik sprite di aspek 16:9, 4:3, dan 390×844; dorongan ke kamera dan arah hadap; bukan penghalang greepy; sel atlas dan UV; indeks dengan barang habis; tingkat mutu; aturan rak mengikuti stok; Beranda memakai katalog yang sudah dimuat; gambar ulang saat gerak dikurangi.

### Uji akhir Tahap H

- Pest 638 (3.894 assertion), Vitest 484 (21 berkas), Pint, tsc, lint, `vp check` (196 berkas), dan build lulus. Berkas yang diubah ber-LF.
- Pengujian di server uji 8002 dengan `kasir_test` (diisi ulang dengan penjagaan nama database sesudah Pest). Database pengembangan tidak disentuh: 22 produk, 42 mutasi, 11 penjualan.
- Tangkapan sebelum dan sesudah, 1920×1080, 1366×768, dan 390×844, untuk login, Beranda (kasir), inventaris, kartu stok, formulir, stok keluar, barang masuk, laporan inventaris, dan lab: `tmp/greepy-anim/h/sebelum/` dan `tmp/greepy-anim/h/sesudah/`. Pemeriksaan per bagian ada di `cek-b/` (ikon barang) dan `cek-c/` (dekor). Semuanya tidak di-commit.
- Kontras keterangan asal gambar di formulir 8,77:1. Gerak dikurangi tetap diam (perubahan rak menggambar ulang satu bingkai).

## Tahap G: animasi gerak greepy (9–10 Des 2026, selesai)

Animasi jalan greepy yang lama (satu bingkai yang dipelintir, kibas, dan kejar kunang-kunang) diganti empat gerak dari pemilik ditambah gerak diam: **loncat, menggelinding, berputar di tempat, lari pendek/sedang/jauh, dan diam (napas 3 bingkai)**. Tanpa video dan tanpa 3D: lembar sprite Higgsfield, satu atlas, dan bidang yang sama di adegan. Logika bisnis, API, database, dan tampilan halaman lain tidak berubah.

- **Aset** (rincian di `public/assets/hd2d/CREDITS.md`, prompt di `docs/hd2d-prompts.txt`):
  - `gpt_image_2_6`, xhigh, 2k, latar transparan, acuan `greepy.png` milik pemilik (berkas asli tidak diubah dan tidak di-commit); 2 varian per lembar.
  - 12 gambar × 3,5 = **42 kredit** (rencana paling banyak 56, batas 60). Saldo 360,25 → 318,25. Lembar diam dibuat ulang sekali (wajah bergeser setelah diperkecil), dengan lembar putar terpilih sebagai acuan ukuran.
  - Dipilih: diam c, lari a, loncat a, menggelinding a, berputar b.
  - Atlas `public/assets/hd2d/char/greepy-anim.png`: 368×294, 20.641 byte, 8 kolom × 6 baris sel **44×47 px** dengan celah bening 1 px. Baris: diam 3, lari 8, loncat 7, menggelinding 8, berputar 8, lalu `greepy-40` apa adanya (untuk gerak dikurangi).
  - Ukuran sel: tinggi pose netral 41 px sama dengan `greepy-40` (40×41); sel lebih besar agar bingkai loncat yang meregang (47 px) dan bola menggelinding muat. Kerapatan tetap 32 texel per satuan.
- **Pasca-proses** (`docs/referensi-karakter/alat/greepy-anim.cjs`, tanpa paket): alpha biner, potong bingkai dari celah kosong, palet 24 warna dari gambar asli pemilik, perkecil dengan suara warna per blok (gelap berbobot lebih, fase blok terbaik), kontur 1 px, buang serpih, kaki di garis dasar dan pusat massa di tengah sel.
- **Kendali mutu** (lembar kontak dan pratinjau APNG di `tmp/greepy-anim/`, tidak di-commit):
  - luas siluet terhadap `greepy-40`: 0,80–0,95; semua bingkai satu palet 24 warna; empat kaki, antena, dan wajah konsisten;
  - bingkai belakang lembar berputar memang tanpa putih dan merah (wajah tidak terlihat);
  - perbedaan gaya yang diterima: kontur gelap lebih tegas daripada `greepy-40`, sehingga porsi warna gelap 0,42–0,45 (acuan 0,28).
- **Mesin keadaan** (`resources/js/hd2d/scene/critter.ts`, murni dan dites):
  - urutan: gerak → jeda diam 0,5–1,4 detik → gerak berikutnya, dipilih acak berbobot (lari 0,45, loncat 0,2, menggelinding 0,2, berputar 0,15);
  - lari pendek 1,2–1,8, sedang 3–4, jauh 5,5–7 satuan (bobot 0,4 / 0,35 / 0,25), kecepatan naik sesuai jarak; bingkai lari mengikuti jarak tempuh, jadi kaki tidak meluncur;
  - loncat: menekuk, lepas landas, busur sinus setinggi 0,55 satuan, mendarat, pulih; maju 0,6–1,2 satuan;
  - menggelinding: 1–2 putaran penuh mengikuti jalur, melambat di akhir dan berhenti tegak;
  - berputar: satu putaran penuh di tempat;
  - lari dan menggelinding mengikuti jalur angka delapan yang sudah ada (sumbu lantai adegan); menghadap arah gerak; percikan di genangan;
  - `reactToCheckout()` (setelah bayar): loncat tinggi di tempat lalu berputar.
- **Integrasi** (`HD2DScene`, login, Beranda kasir, lab):
  - satu bidang dan satu tekstur; bingkai dipilih lewat `offset/repeat` UV, jadi tidak ada draw call baru. Halo pemikat kunang-kunang dibuang (satu geometri lebih sedikit);
  - bayangan kontak mengikuti posisi, mengecil dan memudar saat melompat;
  - **area aman:** greepy hanya memakai potongan jalur yang selnya, sampai puncak loncat, utuh di dalam area dengan jarak 24 px dari tepi. Di Beranda areanya dihitung dari menu samping, kotak kasir, dan dialog penjaga (juga saat kotak bertumpuk di layar kecil). Di dalam potongan itu greepy bolak-balik; bila tidak ada potongan yang utuh, greepy disembunyikan, bukan tertutup;
  - tingkat mutu 3–4: hanya diam, lari, dan loncat; `prefers-reduced-motion`: tetap duduk diam dengan `greepy-40` asli (tidak berubah);
  - tekstur atlas dibuat lewat `bag`, jadi `dispose()` ikut melepasnya;
  - lab adegan: bagian "Gerak Greepy" (Diam, Lari pendek/sedang/jauh, Loncat, Gelinding, Putar), dan HUD menampilkan nama gerak.
- **Panjang jalur yang terlihat** (dari 17,2 satuan):

  | Halaman | Ukuran | Panjang |
  | --- | --- | --- |
  | Login | 1920×1080 / 1366×768 / 1280×800 / 1024×768 | 16,8 / 16,1 / 9,3 / 3,5 |
  | Login, pita adegan | 900×700 / 390×844 | 15,5 / 8,1 |
  | Beranda kasir, HP | 390×844 | 15,2 |
  | Beranda kasir, menu terbuka | 1920×1080 / 1366×768 / 1024×768 | 2,1 / tersembunyi / tersembunyi |
  | Beranda kasir, menu diciutkan | 1920×1080 / 1366×768 / 1280×800 | 7,2 / 3,2 / tersembunyi |

- **Hasil ukur** (Playwright Chromium headless, lab tingkat mutu 0; FPS headless tertahan ±27,5 di kedua versi):

  | Ukuran | Sebelum (9 Des) | Sesudah (10 Des) |
  | --- | --- | --- |
  | 1920×1080 FPS | 27,4–27,5 | 26,8–27,5 |
  | 1920×1080 CPU p50 / p90 | 0,7–0,8 / 0,9–1,2 ms | 1,0–1,3 / 1,7–2,6 ms |
  | 1366×768 FPS | 27,5 | 26,8–27,5 |
  | 1366×768 CPU p50 / p90 | 0,7 / 0,9–1,0 ms | 0,8–1,5 / 1,1–2,6 ms |
  | Draw call per bingkai | 99–139 | 99–139 |
  | Geometri / tekstur | 82 / 62 | 81 / 62 |
  | 20× pasang/lepas | sisa 0 geometri, 0 tekstur, heap 27,9 MB | sisa 0 geometri, 0 tekstur, heap 32,2 MB |
  | Aset greepy yang dimuat | `greepy-40.png` 3.745 B | `greepy-anim.png` 20.641 B |

  - CPU berubah-ubah antarputaran pada build yang sama (1366: 0,8 lalu 1,4 ms). Saat itu memori sistem hampir penuh (sisa commit ±1 GB). Untuk perbandingan yang adil, `Critter.update` lama dan baru diukur langsung di Node, 200.000 panggilan: lama 0,14–0,19 µs, baru 0,11–0,16 µs. Jadi mesin baru tidak lebih berat. `critterVisibility` hanya dihitung saat ukuran atau area berubah.
- **Tangkapan** (tidak di-commit): `tmp/greepy-anim/tangkap/` (tiap gerak 6–8 bingkai beruntun di 1920×1080 dan 1366×768, login dan Beranda di tiga ukuran, login HP 16 bingkai, gerak dikurangi), lembar gabungan `tmp/greepy-anim/tangkap-1920x1080.png`, `tangkap-1366x768.png`, dan `tangkap-390x844-login.png`. Tanpa galat konsol.
- **Tes:**
  - `resources/js/hd2d/scene/greepy.test.ts` (46 tes): transisi dan jeda, jarak lari per jenis, busur loncat, menggelinding berhenti tegak, berputar di tempat, menghadap dan percikan, mode ringan, `reactToCheckout`, `force`, gerak dikurangi, potongan jalur (termasuk yang melintasi titik awal), tata letak login, pita, HP, dan Beranda (kotak greepy selalu di dalam area, tidak menembus panel atau bingkai), serta atlas (ukuran, jumlah bingkai, celah bening, alpha biner, garis dasar, pusat, luas, palet ≤ 24 warna, baris asli = `greepy-40`).
  - `b2b.test.ts`: tes perilaku lama (kibas, berlari, gerak dikurangi) pindah ke berkas baru. `login.test.ts` memakai `critterScreenBox` yang sama dengan adegan.
  - Pest 632, Vitest 291, Pint, tsc, lint, format, dan build lulus. Semua berkas LF.
- **Keputusan yang diambil sendiri:**
  - greepy disembunyikan bila tidak ada potongan jalur yang utuh di area (lihat butir terbuka);
  - jarak aman 24 px; kotak greepy dihitung sampai puncak loncat tertinggi (0,8 satuan);
  - bayangan selebar badan (±36 px), bukan selebar sel;
  - bingkai lari dan menggelinding mengikuti jarak tempuh; menggelinding selalu 1–2 putaran penuh;
  - loncat senang setelah bayar di tempat (tanpa maju) agar tidak keluar dari potongan yang sempit;
  - HUD lab menampilkan nama gerak sebagai teks ("lari sedang", "tersembunyi").
- **Butir terbuka:** jalur khusus Beranda kasir di bagian lantai yang terbuka, agar greepy juga terlihat di 1024–1366 px dengan menu terbuka (sekarang disembunyikan). Dikerjakan di Tahap G2 di bawah.
- **Catatan lingkungan:** `npm run build` sempat gagal karena memori sistem penuh (rolldown "memory allocation failed"); berhasil dengan `RAYON_NUM_THREADS=2`. MariaDB XAMPP dan server Laravel sempat mati dan dinyalakan lagi tanpa mengubah data.

### Tahap G2: jalur greepy di Beranda (14 Des 2026, selesai)

Di Beranda kasir jalur angka delapan yang tetap (kiri bawah) tertutup menu samping, kotak kasir, dan dialog penjaga, jadi greepy disembunyikan di 1024–1366 px dengan menu terbuka dan hanya punya 2,1 satuan di 1920 px. Kini jalurnya dihitung dari lantai yang terbuka. Mesin keadaan, atlas, dan aset tidak berubah; tanpa gambar baru dan tanpa kredit Higgsfield. Logika bisnis, API, database, dan halaman lain tidak berubah; login dan lab tetap memakai jalur angka delapan.

- **Jalur lantai** (`resources/js/hd2d/scene/critter-floor.ts`, murni):
  - lantai adegan diproyeksikan ke layar dengan kamera dasar dan bingkai pandangan yang dipakai;
  - titik lantai sah bila kotak greepy (selebar sel, dari lantai sampai puncak loncat 0,8 satuan) utuh di isi halaman dan tidak menyentuh kotak kasir atau dialog penjaga, dengan jarak aman 24 px dari semuanya (menu samping dan kepala halaman ikut lewat tepi isi halaman);
  - juga: di depan kaki dinding (0,7 satuan), bukan di tapak properti, tidak di balik properti yang akan menutupinya (tiang lampu boleh dilewati di belakangnya, seperti jalur B2b), dan tidak menutupi zombie (bagiannya di atas meja lapak);
  - lintasan = potongan angka delapan yang sah bila paling tidak sama panjang, selain itu garis lurus terpanjang di lantai (sumbu x adegan, miring paling banyak 30°, karena atlas hanya tampak samping);
  - dihitung ulang hanya saat ukuran jendela, menu samping, atau kotak kasir berubah (`ResizeObserver` dan `resize`, masukan yang sama dilewati).
- **Ambang:** greepy disembunyikan bila lintasannya kurang dari **1,5 satuan** (`CRITTER_MIN_PATH`): cukup untuk satu loncat terjauh (1,2) atau satu lari pendek, ditambah sedikit ruang; berputar dan diam selalu muat.
- **Pilihan gerak menurut panjang jalur:** lari hanya bila lari pendek muat (1,2 satuan), dan hanya jenis lari yang jarak terpendeknya muat (lari jauh perlu 5,5); menggelinding hanya bila satu putaran badan (3,14) muat; loncat, berputar, dan diam selalu boleh. Jadi jalur pendek hanya loncat, putar, diam, dan lari pendek.
- **Geseran adegan** (`berandaFrames` di `beranda/scene-logic.ts`): calon bingkai urut dari perubahan terkecil, geseran B6 selalu pertama. Adegan memakai calon pertama yang memberi lintasan paling tidak **3,2 satuan** (gelinding dan lari sedang muat), selain itu lintasan terpanjang. Batasnya:
  - geser datar hanya selama lapak utuh di ruang terbuka (tepi kiri isi halaman sampai 24 px dari kotak kasir);
  - naik paling tinggi 25% tinggi layar, dan puncak lapak tetap paling tidak 24 px di bawah kepala halaman;
  - biaya calon = geser datar + 1,5 × naik, langkah 20 px.

  Karena adegan naik, lantai di depan kaki lapak terlihat di atas dialog penjaga, dan lapak sendiri kini utuh di atas dialog.
- **Hasil** (dialog penjaga tampil; ukuran bertanda P juga direkam di Playwright, sisanya dari Vitest dengan kotak yang terukur di Playwright):

  | Ukuran | Menu | Greepy | Lintasan (satuan) | Geseran adegan | Tahap G |
  | --- | --- | --- | --- | --- | --- |
  | 2560×1440 | terbuka / terlipat | terlihat / terlihat | 7,55 / 10,10 | tetap / tetap | – |
  | 1920×1080 P | terbuka / terlipat | terlihat / terlihat | 4,40 / 8,60 | tetap / tetap | 2,1 / 7,2 |
  | 1600×900 | terbuka / terlipat | terlihat / terlihat | 3,25 / 6,70 | geser kanan 28 px / tetap | – |
  | 1366×768 P | terbuka / terlipat | terlihat / terlihat | 3,85 / 5,15 | naik 80 px / tetap | tersembunyi / 3,2 |
  | 1280×720 P | terbuka / terlipat | terlihat / terlihat | 3,45 / 5,25 | naik 180 px / naik 20 px | – / tersembunyi (1280×800) |
  | 1200×800 | terbuka / terlipat | terlihat / terlihat | 2,20 / 3,25 | naik 180 px / naik 20 px | – |
  | 1024×768 P | terbuka / terlipat | **tersembunyi** / terlihat | – / 3,35 | tetap / naik 180 px | tersembunyi / – |
  | 900×700 | terbuka / terlipat | **tersembunyi** / terlihat | – / 1,50 | tetap / naik 120 px | – / tersembunyi |
  | 768×1024 | terbuka / terlipat | **tersembunyi** / **tersembunyi** | – / – | tetap / tetap | – / tersembunyi |
  | 390×844 P (HP) | – | terlihat | 13,53 (angka delapan) | pita HP tetap | 15,2 |

  Tanpa dialog penjaga ruangnya hanya bertambah (mis. 1920 terbuka 6,05, 1366 terlipat 9,40, 900 terlipat 2,55). Bendahara (tanpa kotak kasir): seluruh isi halaman, adegan tidak digeser.
- **Ukuran yang tetap tanpa jalur, dan alasannya:**
  - 1024×768 menu terbuka: ruang antara menu dan kotak kasir 243 px, lebih sempit dari lapak (272 px). Lantai di belakang lapak tertutup lapak, lantai di depannya tertutup dialog penjaga; menaikkan adegan pun hanya membuka kolom di depan zombie, dan greepy akan menutupinya.
  - 768×1024 menu terlipat: ruang 260 px, lapak 363 px; sisanya kolom sempit di depan lapak (sama seperti di atas).
  - 768 dan 900 px menu terbuka: isi halaman lebih sempit dari 660 px, jadi dialog dan kotak kasir bertumpuk menutupi seluruh adegan (sisa celah 8 px).
- **Rekaman Playwright** (tidak di-commit, `tmp/greepy-anim/g2/`): 12 bingkai beruntun per ukuran (1920×1080, 1366×768, 1280×720, 1024×768, menu terbuka dan terlipat, serta 390×844), dengan lembar kontak `kontak-<ukuran>-<menu>.png`. Posisi dan jalur greepy dibaca dari adegan yang berjalan (lewat React fiber, tanpa kait di kode produksi) dan sama dengan hasil Vitest. Greepy tampak lari pendek/sedang/jauh, loncat, menggelinding, dan berputar; tidak pernah di bawah menu, kotak, atau dialog.
- **Hasil ukur** (Playwright Chromium headless, tingkat mutu 0):

  | | Tahap G (10 Des) | Tahap G2 (14 Des) |
  | --- | --- | --- |
  | Lab 1366×768 FPS | 26,8–27,5 | 27,0–27,2 |
  | Lab draw call / geometri / tekstur | 99–139 / 81 / 62 | 99 / 81 / 62 |
  | Lab 20× pasang/lepas | sisa 0 / 0, heap 32,2 MB | sisa 0 / 0, heap 32,7 MB |
  | Beranda 1366×768 menu terbuka FPS | – | 27,5 |
  | Beranda draw call / geometri / tekstur | – | 99 (sekali 141 saat percikan dan riak) / 81 / 62 |
  | Beranda 20× keluar-masuk (lewat Produk) | – | geometri/tekstur tetap 81 / 62, heap 30,9 MB, kanvas tetap 2 (adegan dan potret zombie) |
  | Hitung ulang jalur dan bingkai | – | 26–36 ms di peramban (1366 terbuka); di Node pemilihan bingkai 0–41 ms ditambah jalur 4–15 ms |

  G2 tidak menambah objek atau tekstur adegan.
- **Tes:**
  - `resources/js/hd2d/scene/critter-floor.test.ts` (62 tes, baru): 19 tata letak terukur (768–2560 px, menu terbuka dan terlipat, HP 390), dengan dan tanpa dialog penjaga. Greepy disimulasikan 60 detik dengan dua benih: kotaknya tidak pernah di luar isi halaman, di bawah kotak kasir atau dialog (jarak 24 px), atau di depan zombie. Juga: panjang lintasan sesuai tabel, bingkai terpilih tetap memperlihatkan lapak dan zombie, geseran B6 tidak berubah bila sudah cukup, bendahara, pemeriksa lantai, ambang 1,5, dan pilihan gerak menurut panjang jalur (1,6 / 3,6 / 8 satuan).
  - `greepy.test.ts` (38 tes): tes Beranda lama dengan jalur tetap diganti oleh berkas di atas; tes sumber Beranda dan kasir mengikuti `setCritterSpace`.
  - Pest 632, Vitest 345, Pint, tsc, lint, `vp check`, dan build lulus. Semua berkas LF.
- **Keputusan yang diambil sendiri:**
  - ambang 1,5 satuan untuk menyembunyikan, dan 3,2 satuan sebagai "cukup" saat memilih geseran adegan;
  - greepy tidak boleh berada di balik lapak atau properti yang menutupinya, dan tidak boleh menutupi zombie, termasuk saat meloncat;
  - garis lantai miring paling banyak 30° (atlas hanya tampak samping, lari menjauh atau mendekat kamera akan tampak aneh);
  - adegan boleh naik sampai 25% tinggi layar; naik dihitung 1,5 kali lebih mahal dari geser datar;
  - seluruh kotak dialog penjaga dihitung tertutup (bukan hanya tepi atasnya), jadi lantai di kanan dialog ikut terpakai;
  - pengukuran Playwright membaca adegan lewat React fiber, tanpa kait uji di kode produksi;
  - gerak dikurangi tidak diubah (lihat butir terbuka).
- **Butir terbuka:**
  - 1024×768 menu terbuka, 768×1024 menu terlipat, dan 768/900 px menu terbuka: greepy tetap disembunyikan (alasan di atas). Pilihan bila pemilik mau: izinkan greepy lewat di depan zombie, atau kecilkan adegan (zoom keluar) di ukuran itu.
  - ~~Gerak dikurangi: greepy tetap duduk di titik tetap (−8,3; 2,5), yang di Beranda bisa di bawah menu samping atau dialog~~: selesai di Tahap G3.
  - ~~Hitung ulang 26–36 ms dijalankan tiap bingkai selama jendela ditarik ubah ukuran~~: ditunda di Tahap G3.
  - ~~Komposisi Beranda berubah di 1200–1366 px menu terbuka dan 900–1024 px menu terlipat (adegan naik sampai 180 px)~~: disetujui pemilik (14 Des 2026).

### Tahap G3: hitung ulang ditunda dan gerak dikurangi di jalur lantai (14 Des 2026, selesai)

Dua butir terbuka Tahap G2. Mesin keadaan gerak, atlas, aset, logika bisnis, API, dan halaman lain tidak berubah; tanpa gambar baru dan tanpa kredit Higgsfield.

- **Hitung ulang ditunda** (`critterRecalc` di `beranda/scene-logic.ts`, dipakai `beranda/scene.tsx`):
  - ukuran jendela berubah (ditarik, dimaksimalkan, layar diputar): greepy langsung disembunyikan, lalu jalur dan bingkai dihitung sekali **120 ms** setelah ukuran tidak berubah lagi (trailing). Greepy mulai lagi di jalur baru (dari titik terdekat, dengan jeda diam bila pindah jauh);
  - tata letak berubah tanpa ukuran jendela (kotak kasir dimuat, menu samping dibuka atau diciutkan): dihitung langsung. Menu samping beranimasi 200 ms, jadi menghitung langsung di tiap bingkai animasi juga berat; bila perubahan berlanjut dalam 120 ms, greepy disembunyikan dan jalur dihitung sekali setelah menu diam;
  - `HD2DScene.holdCritter()`: greepy disembunyikan dan jalurnya tidak dihitung sampai `setCritterSpace` berikutnya. Adegan juga menahan greepy sendiri saat kanvas Beranda berubah ukuran (ruang terbuka diukur dalam px kanvas lama). Login dan lab tidak terpengaruh;
  - selama jendela ditarik, geseran adegan (bingkai) ikut menunggu: skala adegan tetap, lalu bingkai berubah sekali setelah tenang.
- **Gerak dikurangi** (`Critter.sitPose` di `critter.ts`): di Beranda greepy duduk (pose `greepy-40` asli, sama seperti sebelumnya) di titik awal jalur lantai hasil hitungan, jadi di ruang terbuka; tanpa jalur yang sah ia disembunyikan. Login dan lab tetap di titik tetap (−8,3; 2,5) dan selalu terlihat. Adegan tetap diam: hanya satu bingkai digambar ulang saat ukuran atau jalur berubah, tanpa loop render.
- **Hasil ukur** (Playwright Chromium headless, Beranda 1366×768 menu terbuka; seret = lebar 1366 → 1200 px dalam 24 langkah, satu langkah per bingkai):

  | | Tahap G2 | Tahap G3 |
  | --- | --- | --- |
  | Seret: `setCritterSpace` selama seret | 48 kali, 1.135–1.198 ms, paling lama 48–55 ms | 0 kali; greepy tersembunyi di 24 dari 24 bingkai |
  | Seret: hitung jalur (`updateCritterArea`) | 72 kali, 414–429 ms | 24 kali dilewati (0 ms) |
  | Seret: sesudah tenang | – | 1 kali, 15–26 ms; bingkai akhir sama dengan G2 (geser 41 px, naik 180 px) |
  | Menu diciutkan / dibuka | 11 / 14 kali, 162 / 191 ms | 2 / 2 kali, 42 / 38 ms; greepy tersembunyi di tengah animasi; bingkai akhir sama |
  | Lab 1366×768 tingkat 0: FPS | 27,0–27,2 | 27,2–27,4 |
  | Lab: draw call / geometri / tekstur | 99 / 81 / 62 | 99 (sekali 139) / 81 / 62 |
  | Lab 20× pasang/lepas | sisa 0 / 0 | sisa 0 / 0, heap 24,2 MB |
  | Beranda: FPS | 27,5 | 27,5 |
  | Beranda: draw call | 99 (sekali 141) | 99–218, juga saat baru dimuat (percikan dan riak hujan), jadi bukan dari keluar-masuk |
  | Beranda 20× keluar-masuk (lewat Produk) | geometri/tekstur 81 / 62, kanvas 2, heap 30,9 MB (tanpa GC paksa) | geometri/tekstur 81 / 62, kanvas 2; heap sesudah GC paksa 15,8 / 16,5 / 16,8 MB setelah 20 / 40 / 60 kali (baru dimuat 10,6 MB) |

  Heap G2 dan G3 diukur dengan cara berbeda (G3 memakai GC paksa), jadi angkanya tidak bisa dibandingkan langsung. Yang sama: tidak ada geometri, tekstur, atau kanvas yang tertinggal.
- **Gerak dikurangi di peramban** (Playwright, `prefers-reduced-motion: reduce`): loop render berhenti dan tidak ada bingkai baru selama 1 detik. Greepy duduk di awal jalur di 1366×768 menu terbuka, 1024×768 menu terlipat, 1920×1080 menu terbuka, dan 390×844 (di potongan angka delapan yang terlihat). Di 1024×768 menu terbuka ia tersembunyi. Saat jendela ditarik, satu bingkai diam digambar ulang tiap perubahan ukuran (seperti sebelumnya), greepy tersembunyi, lalu duduk di awal jalur baru. Tangkapan (tidak di-commit): `tmp/greepy-anim/g3/gerak-dikurangi-*.png`; angka ukur di `tmp/greepy-anim/g3/ukur-sebelum.json` dan `ukur-sesudah.json`.
- **Tes:**
  - `beranda.test.ts` (8 tes baru, pewaktu palsu): jendela ditarik 24 bingkai (disembunyikan sekali, dihitung sekali tepat 120 ms setelah tenang), dimaksimalkan, kotak kasir dimuat (langsung, tanpa disembunyikan), animasi menu 200 ms, perubahan saat jendela masih ditarik, perubahan baru setelah tenang, dibatalkan saat adegan dibuang, dan pemasangan di Beranda dan adegan.
  - `critter-floor.test.ts` (42 tes baru): di 19 tata letak, dengan dan tanpa dialog penjaga, greepy duduk di awal jalur lantai, paling tidak 16 px dari menu, kotak, dan dialog, tidak menutupi zombie, dan tersembunyi tanpa jalur. Juga: jalur terlalu pendek, jalur hilang lalu muncul lagi, login dan lab tidak berubah, gerak biasa tidak berubah.
  - Pest 632, Vitest 395, Pint, tsc, lint, `vp check`, dan build lulus. Semua berkas LF.
- **Keputusan yang diambil sendiri:**
  - selama menunggu greepy **disembunyikan**, bukan dijeda di tempat: jalur lama bisa sudah di bawah kotak kasir atau di depan zombie;
  - perubahan menu samping juga ditunda bila beranimasi (perubahan tunggal tetap langsung), karena animasinya 200 ms dan menghitung di tiap bingkainya sama beratnya dengan jendela ditarik;
  - bingkai adegan ikut menunggu (berubah sekali setelah tenang), supaya bingkai dan jalur selalu dihitung bersama;
  - sprite duduk 8% lebih lebar dari sel, jadi jaraknya ke menu, kotak, dan dialog paling tidak 16 px (bukan 24 px seperti kotak gerak);
  - gerak dikurangi di login dan lab tidak diubah.
- **Butir terbuka:**
  - Greepy masih disembunyikan di 1024×768 menu terbuka, 768×1024 menu terlipat, dan 768/900 px menu terbuka (dari Tahap G2).
  - Selama jendela ditarik, geseran adegan tidak mengikuti ukuran (skala tetap, lalu berubah sekali setelah tenang). Bila terasa janggal, geseran B6 bisa diterapkan langsung dan hanya jalur greepy yang ditunda (ada dua kali loncatan bingkai).
  - Saat menu samping beranimasi, hitungan langsung pertama (±25 ms) masih berjalan di bingkai pertama animasi.

## Perbaikan CI GitHub (9 Des 2026, selesai)

Pemeriksaan `ci` di PR #3 gagal, dan workflow `tests` juga sudah gagal di `main` sejak 25 Nov. Pemilik memilih "Perbaiki semua". Perilaku aplikasi tidak berubah; buktinya Pest 632 tetap lulus tanpa tes yang diubah.

- **Database CI:** `composer setup` menjalankan `migrate`, tetapi runner tidak punya MySQL. `.github/workflows/tests.yml` kini menjalankan layanan MariaDB 11 (seperti XAMPP) dengan database `kasir_test` dan root tanpa sandi, sama dengan `phpunit.xml`, dan `DB_*` diarahkan ke sana.
- **`vp check`:** formatter kini melewati `**/*.md`, `docs/**`, `tmp/**`, dan `.playwright-mcp/**` (dokumen ditulis tangan; PROGRESS.md memang tidak boleh diformat `vp`). Lint juga melewati `docs/**` (skrip rujukan) dan dua folder kerja lokal.
- **phpstan (level 7): 98 galat menjadi 0**, tanpa baseline dan tanpa komentar `@phpstan-ignore`:
  - tag `@return` yang ditulis di tengah komentar satu baris tidak terbaca phpstan; dipecah menjadi komentar biasa (penyebab terbanyak, termasuk `Builder<Sale>` di `SalesReport`);
  - model: anotasi `@use HasFactory<...Factory>`, tipe relasi `saleItem()`, `@property Carbon $occurred_at` di `StockMovement`, dan `HasApiTokens<PersonalAccessToken|TransientToken>` di `User` (sesi browser memakai `TransientToken`);
  - nilai yang dijanjikan `list<...>` kini memakai `array_values()`; baris agregat di `SalesReport` dibaca lewat `toBase()`; `InventoryReport::rows()` diberi bentuk baris yang tepat;
  - `?->` di kiri `??` diganti `->` (hasilnya sama persis), cek `instanceof` dan `?? ''` yang tidak mungkin terjadi dibuang, `validatePokok()` dan `validateSukarela()` bertipe `null`;
  - empat FormRequest (`UserRequest`, `ProductRequest`, `SupplierRequest`, `MemberRequest`) mendapat metode data bertipe (`userData()` dan seterusnya) yang membaca nilai tervalidasi yang sama, dipakai controller API sebagai ganti `validated()`;
  - `CsvWriter` melempar galat jelas bila `fopen` gagal; `SaveUser` melempar galat jelas bila pengguna baru tanpa kata sandi (aturan request sudah mewajibkannya);
  - factory memakai `firstOrFail()`, nama supplier contoh `CV <nama belakang>`, dan seeder data contoh membongkar baris produk di dalam perulangan.
- **Pemeriksaan lokal:** phpstan 0, Pint, `vp check`, tsc, Pest 632 (3436 asersi), Vitest 248, dan build lulus. Hasil CI di GitHub dilihat setelah push.

## Tahap HD-2D B7b: perbaikan akhir kecil (9 Des 2026, selesai)

Hanya tampilan dan penghapusan berkas yang tidak dipakai. Logika bisnis, API, database, aturan `@page` struk, nama folder `diorama`, dan 404 tamu tidak berubah.

- **Baris barang habis di kotak kasir** (`hd2d.css`, `list-row.tsx`):
  - opacity 0,45 pada seluruh baris diganti: yang redup hanya ikon (opacity 0,4, abu-abu) dan latar baris;
  - teks stok "Habis" menjadi lencana merah berlatar pekat setinggi 24 px, seperti `.hd-lencana`.
  - Kontras dari piksel nyata, dua baris habis (Cokelat batang, Keripik singkong), setelah digulir ke dalam tampilan:

    | Ukuran | Nama | Satuan dan SKU | Harga | Lencana "Habis" |
    | --- | --- | --- | --- | --- |
    | 1920×1080 | 13,78–14,00 | 7,71 | 14,94–15,63 | 5,96 |
    | 1366×768 | 14,02–14,19 | 7,87 | 14,69 | 5,96 |
    | 390×844 | 16,16 | 8,88 | 16,26 | 5,96 |

  - Seluruh kotak kasir (admin dan kasir): terendah 5,5:1 di 1920 dan 1366, dan 5,96:1 di 390.
- **Kotak centang (`HdCheckbox`, dipakai "Hanya stok menipis" di Produk dan "Aktif (muncul di kasir)" di form produk):**
  - input kini 24×24 px, dengan tepi transparan 3 px dan margin −3 px. Kotak 18 px digambar dengan `box-shadow` inset dan garis fokus tetap di tempat yang sama.
  - Diukur di tiga ukuran: input 24×24, dan klik 1 px dari sudutnya (di luar kotak 18 px) mengubah centang.
  - Kotak centang "Tampilkan nonaktif" tidak ada di aplikasi; yang ada hanya dua di atas, plus "Ingat saya" di login (tidak diubah, lihat butir terbuka).
  - **Ditemukan dan diperbaiki: bentrok kelas.** `.hd-centang` juga dipakai tanda centang peta hak akses (B6), dan aturan itu (22 px, inline-grid, garis hijau) menimpa label `HdCheckbox`. Akibatnya kotak centang Produk tampil sebagai kotak kosong bergaris hijau dengan teks terlipat, dan tanda di Hak akses memanjang menjadi 22×32 px. Tanda hak akses diganti nama menjadi `.hd-tanda-boleh`, jadi kotak centang tampil sesuai rancangan B6 dan tanda hak akses kembali persegi 22×22. Bentrok ini terlewat di audit B7.
- **Lab admin:**
  - `HdPanel` mendapat pilihan `titleAs` (bawaan `h2`). Kedua lab memakai `h1` untuk judul panelnya, jadi tampilannya sama.
  - "Beban" 3,61:1 bukan karena warnanya. Panel lab adegan ikut bergulir, jadi baris terakhir jatuh di bawah garis emas dalam panel. Kini yang bergulir hanya isi di dalam bingkai. Setelah digulir ke dalam tampilan, "Beban" 11,21 / 11,15 / 11,06:1 di 1920 / 1366 / 390.
- **Dihapus** (izin pemilik; pencarian di `app`, `routes`, `resources/js`, `tests`, `config`, `docs`, dan README tidak menemukan pemakai selain berkas itu sendiri):
  - `resources/js/pages/welcome.tsx`;
  - `docs/prototipe/sidebar-kopi-senja.html` (folder `docs/prototipe/` kosong);
  - entri `prototipe` di `.claude/launch.json` lokal (tidak di-commit).
- **Audit ulang** (`.playwright-mcp/b7b/`): Beranda #kasir, Produk, form produk, Hak akses, kedua lab, dan login di tiga ukuran. Semuanya 200, satu `h1`, tanpa gulir mendatar, tanpa galat konsol, dan tanpa kontras di bawah 4,5:1.
- **Tes:** tidak ada yang diubah atau dihapus. Pest 632, Vitest 248, Pint, tsc, lint, format, dan build lulus.
- **Catatan lingkungan:** MySQL XAMPP sempat mati sehingga server dan Pest gagal. MySQL dinyalakan lagi tanpa mengubah data; database pengembangan tetap 9 penjualan.

## Tahap HD-2D B7: penutup pergantian tampilan (8 Des 2026, selesai)

Hanya tampilan, tautan, dan dokumentasi. Logika bisnis, Action, database, API, dan hak akses tidak berubah. Tidak ada migration baru. Printer: belum ada, cetak lewat printer biasa atau tidak dipakai.

### Bagian 1: sisa butir

- **Rute `/`:** tamu dialihkan ke `/login`, pengguna yang sudah masuk ke `/dashboard`. Nama rute tetap `home`, karena keluar (logout) mengarah ke sana. `pages/welcome.tsx` kini tidak dipakai rute mana pun. Berkasnya belum dihapus karena menghapus berkas perlu izin (lihat butir terbuka).
- **Halaman galat HD-2D (`pages/galat.tsx`):**
  - Memakai kerangka auth B6b: latar gambar statis tanpa three.js, panel, dan dialog penjaga toko. Berlaku untuk 403, 404, 419, dan 429; 500 dan 503 hanya bila `APP_DEBUG` mati, agar jejak galat tetap terlihat saat pengembangan.
  - Dipasang lewat `$exceptions->respond()` di `bootstrap/app.php`, yang memanggil `App\Http\ErrorPage`.
  - Kode status tidak berubah. Header `Retry-After` dan `X-RateLimit-*` dibawa.
  - Permintaan `api/*` dan JSON tidak disentuh, jadi API tetap JSON.
  - 429 login tetap halaman penuh, tidak menjadi dialog di login. Keterangannya menyebut lama tunggu dari `Retry-After`.
  - Yang dikirim ke halaman hanya kode, judul baku, status masuk, dan lama tunggu. Pesan pengecualian tidak pernah dikirim (ada tesnya).
  - Judul diterjemahkan lewat `lang/id.json`: Akses ditolak, Halaman tidak ditemukan, Sesi halaman kedaluwarsa, Terlalu banyak percobaan, Terjadi galat di server, Sedang dalam perawatan.
  - **Tombol:** pengguna yang masuk ke Beranda, tamu ke halaman masuk.
    - Alamat yang tidak cocok dengan rute mana pun tidak melewati grup web, jadi sesinya tidak terbaca. Tombolnya "Kembali ke halaman awal" ke `/`, yang mengalihkan sesuai status.
    - Saya sempat mencoba rute fallback agar sesi terbaca, tetapi itu mengubah 405 menjadi 404 (atau sebaliknya) untuk rute lain, dan tiga tes lama gagal. Jadi rute fallback tidak dipakai.
- **Paket npm:** 8 paket `@radix-ui` dicabut dari `package.json` dan `package-lock.json` setelah pencarian impor di `resources`, `tests`, `vite.config.ts`, dan `docs` menunjukkan nol pemakai: avatar, checkbox, collapsible, label, navigation-menu, select, toggle, toggle-group.
  - Perubahan lockfile hanya penghapusan (273 baris), tanpa pembaruan paket lain.
  - Paket yang masih dipakai `ui/` tetap: dialog, dropdown-menu, separator, slot, tooltip.
- **Ukuran kertas struk:** tidak diubah, karena belum ada printer. Temuan dan cara mengubahnya ditulis di `docs/cetak-struk.md`:
  - `@page { size: 80mm auto }` tidak sah, jadi Chrome memakai kertas pilihan dialog cetak.
  - Di A4, struk mulai kira-kira 7 cm dari kiri.
- **Periksa** (skrip scratchpad `b7-galat.mjs`, tangkapan di `.playwright-mcp/b7/galat/`):
  - Enam keadaan di 1920, 1366, dan 390: 403 kasir, 404 tamu, 404 masuk, 419, 429, dan 500. Ketiga yang terakhir memakai HTML 404 asli dengan props diganti, jadi batas login tidak dipicu.
  - Kode HTTP benar, three.js tidak dimuat, tanpa gulir mendatar, dan tanpa galat konsol.
  - Kontras terendah 6,13:1.
- **Tes:**
  - Baru: `tests/Feature/ErrorPageTest.php` (11 tes) dan `components/hd2d/galat.test.ts` (4 tes).
  - Diubah satu: `ExampleTest::test_returns_a_successful_response`. Dulu `assertOk()` untuk `/`, kini `assertRedirect(route('login'))`, karena `/` sengaja mengalihkan.
  - Tes 429 lama (`AuthTranslationTest`, `AuthenticationTest`) lulus tanpa diubah.
  - Pest 630, Vitest 248, Pint, tsc, lint, format, dan build lulus.

### Bagian 2: audit akhir

Hanya membaca dan mengukur. Tiga perbaikan kecil yang jelas salah dikerjakan; sisanya masuk daftar temuan. Skrip ada di scratchpad sesi (`b7-audit*.mjs`, `b7-perf.mjs`, `b7-bundel.mjs`, `b7-alur.mjs`), hasil dan tangkapan layar di `.playwright-mcp/b7/` (tidak di-commit).

- **Semua halaman, tiga ukuran (1920×1080, 1366×768, 390×844):** 58 pasangan halaman dan peran, jadi 174 baris. Permintaan tulis dicegat, kecuali login.

  | Peran | Halaman | Status |
  | --- | --- | --- |
  | Admin | 35 (semua halaman, termasuk kedua lab dan `/settings/appearance`) | 200; `/dashboard#kasir` tercatat 0 karena navigasi hash |
  | Kasir | 11 | 200; kartu stok 403 sesuai rute (hanya admin) |
  | Bendahara | 8 | 200 |
  | Tamu | 4 (login, lupa sandi, atur ulang sandi, alamat tak dikenal) | 200; alamat tak dikenal 404 |

  - Tanpa gulir mendatar dan tanpa galat konsol selain 403/404 yang memang diharapkan.
  - three.js hanya dimuat di Beranda, login, dan `hd2d-scene-lab`.
  - Isian berlabel, tabel punya `th` dan nama, gambar ber-`alt`, dan tanpa `tabindex` positif atau id ganda.
  - Temuan: kedua lab admin (`hd2d-lab`, `hd2d-scene-lab`) tidak punya `h1` yang terlihat.
- **Kontras dari piksel nyata:** terendah 5,5:1 di semua halaman, kecuali dua hal berikut (keduanya temuan, tidak diubah).
  - Baris barang habis ("Cokelat batang") di panel kasir: 2,2–3,9:1. Baris itu `aria-disabled` dengan opacity 0,45, dan sejak B4 tercatat sebagai pengecualian WCAG untuk kontrol nonaktif.
  - `hd2d-scene-lab` di 390 px: label "Beban" 3,61:1. Halaman lab hanya untuk admin.
- **Cincin fokus dari piksel nyata** (foto saat fokus dibandingkan saat tidak, 16 halaman, 25 Tab per halaman): semua elemen yang dicapai Tab punya penanda fokus yang terlihat. Isian memakai bingkai `:focus-within` pada pembungkusnya.
- **Lighthouse** (axe-core tidak terpasang dan tidak ditambahkan). Aksesibilitas 100 di login, Beranda, riwayat (seluler), buku anggota, penerimaan baru, hak akses, dan laporan. `/produk` mendapat 96.
  - Diperbaiki: tombol nominal cepat di kasir (`label-content-name-mismatch`). Nama aksesibelnya kini diawali teks yang terlihat ("20rb, uang Rp 20.000").
  - Temuan: kotak centang tabel produk 18×18 px (`target-size`), `meta description` belum ada (SEO 91), dan CLS `/produk` 0,044 (masih baik).
- **Performa** (Chrome headless, ANGLE D3D11, Intel UHD):
  - **FPS:** semua tingkat mutu lab (0–4) dan Beranda, kasir, dan login dengan mutu otomatis berjalan 27,1–27,6 FPS di 1366 dan 1920. Ini batas 30 FPS dari `render-loop.ts`. Draw call per bingkai turun dari 118 (tingkat 0) ke 80 (tingkat 4).
  - **Kebocoran WebGL:** 20 kali Beranda ↔ Produk dan 20 kali login ↔ lupa sandi. Dua konteks per kunjungan (uji dukungan WebGL2 dan renderer). Setelah keluar, 42 dibuat dan 42 dilepas, dengan 0 konteks hidup dan 0 kanvas di DOM. Heap kembali ke 9,9 MB (awal 8,3) dan 8,7 MB (awal 7,5).
  - **Waktu muat halaman berdata** (median 5 kali, sampai baris tabel tampil): 299–367 ms untuk 10 halaman tabel, dan 603 ms untuk Beranda sampai kanvas tampil.
  - **Ukuran bundel per halaman** (gzip, di luar `app` 151,9 KB):
    - Beranda 74,9 KB, `hd2d-scene-lab` 70,5 KB, keamanan akun 57,7 KB;
    - halaman data 43–53,5 KB;
    - login 23,8 KB dan halaman galat 17,6 KB.
    - Chunk adegan three.js (±100 KB gzip) hanya diunduh di login, Beranda, dan `hd2d-scene-lab`.
- **Sisa konsep lama:** pencarian di `resources`, `tests`, dan `docs` hanya menemukan komentar yang sah.
  - Diperbaiki: tipe lama yang tidak dipakai di `types/ui.ts` (`AppLayoutProps`, `AppVariant`, `AuthLayoutProps`) dihapus.
  - Temuan: `docs/prototipe/sidebar-kopi-senja.html` (prototipe tema kopi lama, dan entri `prototipe` di `.claude/launch.json`) serta `pages/welcome.tsx` yang tidak dipakai. Menghapus berkas perlu izin.
- **Zona waktu:** semua waktu di API lewat `StoreTime::iso` (+08:00), laporan dihitung per hari WITA, dan tampilan memakai `STORE_TIMEZONE`. Data lama tidak diubah. Tidak ada temuan di kode; yang kurang hanya tes, jadi ditambah `tests/Feature/WitaTengahMalamTest.php` (2 tes, waktu dibekukan):
  - shift dibuka 23.50 WITA dan ditutup 00.10 WITA tersimpan UTC `15:50` dan `16:10`, dan API mengembalikan `+08:00`;
  - penerimaan barang pukul 00.05 WITA tersimpan `16:05` UTC, sedangkan 00.15 ditolak sebagai tanggal masa depan.
  - `StoreTimeTest` yang sudah ada mencakup nomor INV dan SP, laporan, dan riwayat di sekitar tengah malam.
- **Alur lengkap di database uji `kasir_test`** (server uji di port 8002 dengan `DB_DATABASE=kasir_test` dan `SANCTUM_STATEFUL_DOMAINS=localhost:8002`, disimpan sebagai `kasir-uji-8002` di `.claude/launch.json` lokal yang tidak di-commit; database pengembangan tetap 9 penjualan). `kasir_test` diisi ulang dengan `migrate:fresh --seed`, lalu satu pemeriksaan browser per alur, semuanya lulus:

  | Alur | Bukti |
  | --- | --- |
  | Tutup shift bawaan seeder, lalu buka shift | `POST /api/v1/kasir/shift` 201 |
  | Jual tunai | `POST /api/v1/penjualan` 201, INV-20261208-0001 |
  | Cetak struk | `window.print` terpanggil, `#struk` memuat nomor nota |
  | Void (admin) | `POST …/penjualan/1/batal` 200, lencana Batal dengan alasan |
  | Setor dan tarik simpanan | dua `POST …/simpanan` 201, buku bertambah 2 baris |
  | Anggota keluar | `POST …/anggota/5/keluar` 200 |
  | Barang masuk | `POST /api/v1/penerimaan` 201 |
  | Penyesuaian stok | `POST /api/v1/koreksi-stok` 201 |
  | Tutup shift | `POST …/shift/tutup` 200, uang dihitung Rp 100.000 (penjualan yang di-void tidak dihitung) |

  - Tes Pest yang sudah mencakup alur ini: `ShiftTest` 15, `CompleteSaleTest` 19, `PosHttpTest` 10, `VoidSaleTest` 10, `PostSavingTest` 28, `MemberActionsTest` 13, `AdjustStockTest` 18, `StockApiTest` 15, dan tes API terkait.
- **Tes:** baru `WitaTengahMalamTest` (2 tes). Tidak ada tes yang diubah atau dihapus di bagian ini.
- **Periksa:** Pest 632 (3.436 assertion), Vitest 248, Pint, tsc, lint, dan build lulus. `vp check` bersih untuk kode; yang dilaporkan hanya berkas markdown lama yang memang tidak pernah diformat `vp`.

### Bagian 3: dokumentasi

Hanya dokumen; tidak ada kode yang berubah.

- **Baru:**
  - `docs/hd2d-ringkasan.md`: konsep, halaman, teknologi (three.js, post-processing, aset Higgsfield), keputusan desain, hasil ukur akhir, dan batasan.
  - `docs/demo.md`: naskah demo 5–7 menit, dengan persiapan, alur per waktu, dan cadangan bila ada masalah. Kata sandi ditulis "lihat seeder".
  - `CREDITS.md` di akar: gambar Higgsfield (model GPT Image 2.6, total 149,75 kredit: Tahap A 12,75 dan A+ 137), gambar milik pemilik (zombie, penjaga inventaris, pelanggan lama, greepy, gambar barang contoh), gambar dari kode, dan tiga huruf berlisensi OFL. Rincian per aset tetap di `public/assets/hd2d/CREDITS.md`.
- **README diperbarui:**
  - Canvas 2D diganti three.js, dan fitur Beranda serta kasir disesuaikan dengan keadaan sekarang;
  - tautan ke dokumen baru;
  - kedua lab dan pilihan alamatnya;
  - catatan port: bila 8000 terpakai, pakai port lain dan `SANCTUM_STATEFUL_DOMAINS`;
  - kata sandi demo diganti "lihat seeder", dan contoh curl memakai `<kata-sandi>`;
  - jumlah tes, struktur folder, dan asal aset.
- **PROGRESS dirapikan:** status akhir proyek dan butir terbuka di atas, lalu catatan tahap lama dipindah ke bagian "Arsip catatan tahap" tanpa diubah isinya.

---


## Tahap HD-2D B6b: kelompok B bertema HD-2D (8 Des 2026, selesai)

Hanya tampilan dan tautan. Logika bisnis, Action, database, API, perhitungan uang, dan hak akses tidak berubah. Tidak ada migration baru.

### Langkah 0: stok air mineral dan biskuit kelapa (hanya baca)

Dibaca lewat Kartu Stok (`GET /api/v1/produk/{id}/mutasi`) dan detail penjualan (`GET /api/v1/penjualan/{id}`). Tidak ada data yang diubah.

- **Penyebab selisih:** dua penjualan tunai oleh akun **Kasir Satu** di shift #4 (dibuka 1 Des 2026, masih buka), keduanya tercatat **7 Des 2026 pukul 15.16.40 WITA**, pada detik yang sama:
  - `INV-20261207-0001`: biskuit kelapa 3 bungkus + air mineral 3 botol = Rp 37.500, dibayar Rp 40.000, kembali Rp 2.500. Air mineral 57 → 54, biskuit 22 → 19.
  - `INV-20261207-0002`: biskuit kelapa 3 bungkus = Rp 27.000, dibayar Rp 30.000, kembali Rp 3.000. Biskuit 19 → 16.
- Tidak ada penyesuaian stok atau barang masuk sesudah 3 Des. Keduanya belum dibatalkan.
- **Asal pemicunya tidak tercatat:** `activity_logs` kosong di sekitar waktu itu, `laravel.log` tidak punya baris pada menit itu, dan nomor faktur ini tidak muncul di transkrip sesi Claude Code lain (hanya sebagai contoh data di `struk.test.ts`). Dua penjualan pada detik yang sama dengan jumlah bulat 3 menunjukkan alat otomatis (mis. skrip Playwright yang permintaan tulisnya tidak dicegat), bukan kasir sungguhan. Bila itu data uji, pembatalannya lewat alur Batal di Riwayat; belum saya lakukan karena tidak diminta.

### Commit 1: anggota dan simpanan

- **Halaman:** `anggota/index` (daftar), `anggota/form` (tambah dan ubah), dan `anggota/buku` (buku simpanan) memakai `hdPageLayout`.
- **Daftar:** cari dan pilihan status di bilah alat (`HdInput`, `HdSelect` berlabel tersembunyi), tabel HD-2D yang bisa diurutkan per halaman, lencana "Keluar" (redup) dan "Pokok belum dibayar" (emas), tautan Buku dengan nama aksesibel "Buku simpanan (nama)", serta halaman-nav dengan keterangan "Menampilkan x–y dari z".
- **Formulir anggota** (`components/members/member-form.tsx`): panel HD-2D dengan `HdInput`. Galat di bawah isian dan di ringkasan `role="alert"`.
- **Buku simpanan:**
  - Panel kepala berisi nama, lencana status, nomor, tanggal bergabung atau keluar, tombol Ubah data dan Keluar anggota.
  - Saldo per jenis dan total memakai kartu angka (`HdStat`).
  - Form setor/tarik (`savings-form.tsx`) di panel HD-2D. Isi, aturan pilihan (tarik hanya sukarela), tarif otomatis, dan permintaan sama; petunjuk tarif atau minimal kini terhubung ke isian Jumlah lewat `aria-describedby`.
  - Riwayat (`ledger-table.tsx`) di tabel HD-2D yang sengaja tidak bisa diurutkan, seperti kartu stok, karena kolom Saldo dibaca menurut waktu. Lencana "Pembalik" (biru) dan "Sudah dibalik" (redup); jumlah keluar merah.
- **Dialog (HdModal: fokus terkunci, Esc menutup, fokus kembali ke pemicu):**
  - Pembalikan (`reverse-dialog.tsx`): fokus awal di isian Alasan; galat 422 di ringkasan `role="alert"` dan isiannya `aria-invalid`.
  - Keluar anggota (`exit-member-dialog.tsx`): kini ada tombol "Tidak jadi", dan fokus awal di tombol itu agar Enter tidak langsung mengeluarkan anggota (dulu fokus awal ke tombol silang).
- **`hd2d.css`:** `.hd-modal` kini `overflow-x: clip` dan `overflow-y: auto`. Berlian sudut yang diputar menjorok 1 px dan memunculkan batang gulir mendatar di modal yang lebih sempit dari 520 px.
- **Tes:** Vitest 260, tsc, dan lint lulus. Tidak ada tes yang diubah.

### Commit 2: kasir dan shift

- **Tautan kasir:** `lib/kasir-href.ts` berisi `KASIR_HREF` (`/dashboard#kasir`). Remah "Kasir", "Ke kasir", "Kembali ke kasir", "Transaksi Baru", dan Batal di Tutup shift memakainya, tidak lagi `/kasir` yang hanya mengalihkan ke Beranda.
- **Riwayat** (`kasir/riwayat.tsx`):
  - Tab periode (`hd-tab`, `aria-current="page"`) dan tabel HD-2D yang bisa diurutkan per halaman, dengan lencana Selesai (hijau) dan Batal (merah).
  - Tombol Struk dan Batalkan punya nama aksesibel per nomor faktur. Ada halaman-nav dan penjaga pojok Kasir.
  - Dialog Batal memakai `HdModal`: fokus awal di Alasan, fokus terkunci (Tab berputar di dalam dialog), galat di ringkasan `role="alert"` dan isian `aria-invalid`, Esc menutup, lalu fokus kembali ke tombol Batalkan. Permintaannya tetap `POST /api/v1/penjualan/{id}/batal`.
- **Struk** (`kasir/struk.tsx`):
  - Layar "Transaksi Berhasil" ada di panel HD-2D dengan potret kasir.
  - Tampilan biasa: tombol Cetak Struk dan Kembali ke riwayat, lalu gulungan perkamen B5.
  - Kertas cetak (`ReceiptPaper`) dan lembar gaya cetak tidak diubah.
- **Hasil shift dan Tutup shift:**
  - Kedua halaman memakai panel HD-2D dengan daftar rincian.
  - Selisih diberi kata "Pas", "Lebih", atau "Kurang" di lencananya. Nilainya tetap dari server: dihitung dikurangi seharusnya, di `CloseShift`.
  - Tutup shift tetap halaman, bukan dialog. Isian uang memakai awalan "Rp", dan galat ada di ringkasan `role="alert"`.
- **Uji ulang media cetak** (`.playwright-mcp/b6b-cetak-struk.js`, struk #10 dan #9, PDF lewat CDP dengan kertas CSS dan kertas termal 80 × 297 mm):
  - **Sama persis dengan sebelum perubahan:**
    - teks `#struk`;
    - nol elemen terlihat di luar `#struk`;
    - satu halaman;
    - aliran isi PDF (gambar dan teks) serta berkas font, dibandingkan baris per baris setelah dibuka (build lama dipasang sementara di `public/build` lalu dikembalikan).
  - **Yang berbeda hanya katalog PDF:** satu tujuan bernama `isi-halaman`, dari tautan "lewati ke isi" milik kerangka HD-2D, dan nomor objek yang bergeser satu karenanya. Ini tidak tercetak di kertas.
  - Saya mencoba menyembunyikan tautan itu lewat lembar gaya cetak. Tidak berpengaruh, karena Chrome mengambil tujuan dari DOM, jadi perubahan itu saya batalkan.
  - Sidik PDF utuh berubah karena katalog itu. Sidik baru, tetap sama di tiga kali jalan:
    - #10: CSS `604289ee76051c72`, termal `739949d22279092a`;
    - #9: CSS `6acb3ad8f18bfedd`, termal `5685a67df38d7be6`.
  - Pada lebar 1366 px dengan media cetak, struk mulai di x 272 (dulu 256) karena menu samping HD-2D lebih lebar. Di kertas 80 mm menu itu tidak memakan tempat, jadi isi PDF-nya sama.
- **Periksa** (`.playwright-mcp/b6b-kasir-periksa.js`, tangkapan di `.playwright-mcp/b6b/kasir/`):
  - Tujuh keadaan di tiga ukuran (1920, 1366, 390): Riwayat semua, Riwayat hari ini, struk selesai, struk batal, hasil shift, tutup shift, dan struk yang tidak ada (404 Laravel).
  - Tanpa gulir mendatar dan tanpa galat konsol.
  - Semua isian berlabel. Tabel punya `caption` dan `th scope="col"`.
  - Three.js tidak dimuat. Kanvas di halaman itu hanya sprite 2D penjaga pojok (27×41).
  - Satu-satunya permintaan tulis (`POST /api/v1/penjualan/11/batal`) dicegat di browser.
- **Tes:** Pest 619, Vitest 260, tsc, lint, dan format lulus. Tidak ada tes yang diubah.

### Commit 3: auth selain login

- **Kerangka** `layouts/hd2d/auth-layout.tsx`:
  - Memakai kelas login B3 (`hd2d-login.css`), dengan latar gambar statis `konsep-senja.png`, yaitu latar cadangan login. Tidak ada three.js dan tidak ada animasi masuk.
  - Mulai 1024 px panel ada di kanan. Di bawah 1024 px gambar ada di atas dan panel di bawahnya, sama dengan login.
  - Isinya `HdAuthPanel` (judul berpendar dan keterangan) dan `HdAuthDialog` (dialog penjaga toko).
  - Tiap halaman memasangnya lewat `Halaman.layout = hdAuthLayout`. `app.tsx` kini mengembalikan `null` untuk `auth/*`, jadi CSS login tidak ikut ke bundel utama.
- **Halaman:**
  - `forgot-password`: email, lalu "Kirim tautan atur ulang", lalu tautan kembali ke halaman masuk.
  - `reset-password`: email (hanya baca), kata sandi baru, dan ulangi kata sandi baru, dengan tombol lihat milik `HdPasswordInput` B6.
  - `confirm-password`: kata sandi, lalu "atau", lalu passkey, dengan urutan seperti login.
  - `two-factor-challenge`: enam kotak kode dengan gaya `hd-otp` dari pengaturan dua langkah B6, berlabel "Kode autentikasi 6 angka", dan tombol ganti ke kode pemulihan.
  - Teks di layar kini berbahasa Indonesia. Pesan galat dan status tetap dari server, tidak diubah.
  - Nama isian, rute, `transform`, `resetOnSuccess`, `resetOnError`, dan atribut `data-test` sama dengan sebelumnya.
- **Galat:**
  - Tampil di bawah isian, terhubung lewat `aria-invalid` dan `aria-describedby`.
  - Galat pertama juga diucapkan penjaga toko. Dialognya punya wilayah `role="status"`, jadi pembaca layar mendengarnya sekali.
- **`login-logic.ts`:** `loginDialogLine` menerima `sapaan` opsional. Login tetap memakai sapaan lamanya. Ada satu tes Vitest baru untuk ini, tidak ada tes lama yang diubah.
- **Periksa:**
  - Skrip `.playwright-mcp/b6b-auth-periksa.js` dan `b6b-auth-2fa.js`; tangkapan layar di `.playwright-mcp/b6b/auth/`.
  - Empat halaman di tiga ukuran, ditambah keadaan galat: fokus awal benar, semua isian berlabel, tanpa gulir mendatar, tanpa galat konsol, dan three.js tidak dimuat.
  - Semua POST dicegat di browser dan dijawab galat tiruan.
  - Tantangan dua langkah dibuka lewat respons Inertia tiruan, karena tidak ada akun 2FA uji.
- **Tes:** Pest 619, Vitest 261, tsc, lint, dan format lulus.

### Commit 4: penghapusan konsep lama

- **Bukti sebelum hapus:** tiap berkas dicari di `resources`, `tests`, `app`, dan `docs` (skrip di scratchpad `bukti-hapus.mjs`). Semuanya nol pemakai di kode. Temuan di `docs` hanya kata umum.
  - Tiga berkas masih dipakai, jadi pemakainya diubah dulu:
    - `menu.ts` memakai tipe nama ikon dari `pixel-icons.ts`. Tipenya pindah ke `menu.ts` sebagai `MenuIconName`.
    - `big-portrait.tsx`, `guard-corner.tsx`, dan `post-guard.ts` memakai tipe `PostKey` dari `post-access.ts`. Tipenya pindah ke `lib/post-key.ts`.
    - `passkey-verify.tsx` memakai `InputError`. Galatnya kini `p role="alert"` bergaya `hd-pesan--galat`.
  - `app.tsx` tidak lagi memasang tata letak bawaan, karena semua halaman sudah memasang kerangkanya sendiri. Halaman `welcome.tsx` (rute `/`) tidak pernah memakai tata letak itu.
- **Berkas yang dihapus (54):**
  - Logika pos lama: `lib/post-access.ts`, `hd2d/beranda/posts.ts`, `hd2d/beranda/feed-logic.ts`.
  - Tata letak lama: `layouts/app-layout.tsx`, `layouts/app/app-sidebar-layout.tsx`, `layouts/app/app-header-layout.tsx`, `layouts/auth-layout.tsx`, `layouts/auth/auth-card-layout.tsx`, `auth-simple-layout.tsx`, `auth-split-layout.tsx`.
  - Menu samping kopi dan header piksel: `app-sidebar`, `app-sidebar-header`, `app-shell`, `app-content`, `app-header`, `app-logo`, `app-logo-icon`, `breadcrumbs`, `nav-main`, `nav-footer`, `nav-user`, `user-info`, `user-menu-content`.
  - Komponen piksel lama: `admin/pixel-table`, `beranda/pixel-icon.tsx`, `beranda/pixel-icons.ts`, `pixel/styles.ts`.
  - Komponen lain: `api-status`, `heading`, `native-select`, `pagination`, `password-input`, `text-link`, `input-error`.
  - `components/ui/`: alert, avatar, badge, breadcrumb, card, checkbox, collapsible, dialog, icon, input-otp, label, navigation-menu, placeholder-pattern, select, toggle-group, toggle.
  - Aset: `resources/images/kopi-serat.svg`, yang hanya dipakai aturan `app.css` yang ikut dihapus.
  - Tes: `lib/post-access.test.ts`, `beranda/pixel-icons.test.ts`, `layout/kopi-serat.test.ts`.
- **CSS dan font:**
  - Dari `app.css` dihapus: `--font-pixel`, semua `--color-px-*` dan `--color-kopi-*`, `--animate-px-bob` beserta keyframes-nya, `--pixel-corners`, `.sidebar-kopi`, `.pixel-form`, latar serat kopi di menu samping, serta utilitas `pixel-frame` dan `pixel-frame-sm`.
  - Variabel shadcn di `:root` tetap, karena komponen B1 memakainya.
  - Font Pixelify Sans dihapus dari `vite.config.ts`, karena tidak ada lagi yang memakainya.
- **Tetap:** semua aset `public/assets/hd2d`, komponen B1 (`components/hd2d/*`), `pixel-glyph.tsx` (dipakai komponen HD), dan `components/ui` yang masih diimpor menu samping HD-2D dan passkey (button, dropdown-menu, input, separator, sheet, sidebar, skeleton, sonner, spinner, tooltip).
- **Tes yang dihapus (17, satu per satu):**
  - `post-access.test.ts` (5 tes, seluruh berkas): modul yang diujinya dihapus.
  - `pixel-icons.test.ts` (2 tes): modulnya dihapus.
  - `kopi-serat.test.ts` (3 tes): aset dan aturan CSS-nya dihapus.
  - `beranda.test.ts`, 7 tes milik `feed-logic` dan `posts`:
    - jeda 5 detik seperti Beranda lama;
    - kursor hanya maju;
    - ada perubahan bila ada penjualan atau pembatalan baru;
    - terbaru di atas, paling banyak lima, tanpa ganda;
    - pembatalan menandai baris yang sudah ada dan yang datang bersamaan;
    - ringkasan isi belanja;
    - dua pos, label dan sapaan sama dengan Beranda lama.
  - Tes lain di `beranda.test.ts` tetap.
- **Tes yang diubah (seminimal mungkin):**
  - `struk.test.ts`: pola kelas kertas cetak kini `w-full max-w-[80mm] font-mono text-xs leading-5`, dan namanya "kertas cetak memakai kelas kertasnya sendiri dan tanpa kelas gulungan". Kelas `px-*` di `receipt-paper.tsx` diganti `print:bg-white print:text-black`. Di layar kertas itu tidak tampil, dan saat cetak `struk-cetak.css` sudah menimpa warna dan latarnya.
  - `progress-bar.test.ts`: warna latar uji dibaca dari peta `PALETTE` di tes, tidak lagi dari token `--color-px-*`. Nilainya sama.
- **Bukti tampilan tidak berubah:**
  - Build commit 3 dibuat di worktree terpisah lalu dipasang sementara di `public/build`. 21 halaman difoto di 1366 dan 390, lalu dibandingkan piksel demi piksel dengan build baru (`.playwright-mcp/b6b-banding-layar.js`): semuanya 0 piksel beda.
  - Konfirmasi sandi 1366 sempat 63 piksel beda di jalan pertama. Saat diulang hasilnya 0, jadi selisih itu berasal dari waktu animasi ketik penjaga, bukan dari penghapusan.
  - Struk #10 dan #9: sidik PDF (CSS dan termal) sama persis dengan commit 2.
- **Pencarian akhir di `resources`, `app`, `tests`, dan `docs/*.md`:** kosong untuk `px-` warna lama, `font-pixel`, `kopi-`, `pixel-frame`, `pixel-form`, `sidebar-kopi`, `Pixelify`, dan impor komponen yang dihapus.
  - Kata "diorama" masih ada, dan itu disengaja:
    - mesin adegan `resources/js/diorama/{engine,sprites,three}` yang dipakai adegan HD-2D WebGL;
    - rute API `api/diorama` dan `SimulateSaleController` (API tidak boleh berubah);
    - komentar di beberapa berkas dan tes.
    - Mengganti nama folder itu bukan bagian tahap ini.
- **Tes:** Pest 619, Vitest 244 (261 dikurangi 17 tes di atas), Pint, tsc, lint, format, dan build lulus.

### Ukur akhir B6b

Diukur dengan Chrome headless terisolasi di `localhost:8001` (skrip scratchpad `b6b-akhir.mjs`, `b6b-akhir2.mjs`, `b6b-akhir3.mjs`). Semua permintaan tulis dicegat di browser, jadi tidak ada data yang berubah. Satu-satunya yang tercegat: `POST /api/v1/anggota` dari uji galat formulir.

- **Peran (16 halaman per peran):**
  - **Admin:** semua 200. Menu: Beranda, Produk, Barang masuk, Penyesuaian stok, Supplier, Kategori, Laporan penjualan dan inventaris, Anggota, Pengguna, Hak akses.
  - **Kasir:** 200 di Beranda, Produk, keempat halaman kasir, profil, dan konfirmasi sandi. 403 di Anggota (3 halaman), Stok keluar, Supplier, Laporan, Pengguna, dan Hak akses. Menu: Beranda dan Produk.
  - **Bendahara:** 200 di Beranda, Anggota (3 halaman), profil, dan konfirmasi sandi. 403 di keempat halaman kasir dan semua halaman inventaris, laporan, dan admin. Menu: Beranda dan Anggota.
  - Hanya tiga peran ini yang ada di `App\Enums\Role`.
  - Galat konsol hanya baris "403 Forbidden" dari halaman yang memang ditolak.
- **Three.js (`hd2d-scene`):** dimuat hanya di `/login` dan `/dashboard`. Kasir berada di Beranda (`/dashboard#kasir`). Tidak dimuat di 14 halaman lain yang diuji, termasuk lupa sandi dan atur ulang sandi.
- **Kontras dari piksel nyata:** halaman B6b di 1366 dan 390, plus lupa sandi dan atur ulang sandi. Tidak ada teks di bawah 4,5:1.
  - Terendah 5,5:1 di buku simpanan dan tutup shift (1366).
  - Halaman lain 5,96 sampai 8,37.
- **Bundel** (build sebelum B6b dibanding sekarang, nama berkas tanpa hash):
  - Semua aset: 879,5 → 777,1 KB gzip (−102,4 KB), sebagian besar dari font Pixelify yang dicabut.
  - JS: 512,1 → 499,4 KB gzip. CSS: 32,3 → 27,4 KB gzip.
  - Muatan awal `app.tsx`: 12 → 6 berkas, 181,7 → 152,1 KB gzip.
  - `hd2d-scene` (three.js) tetap 100,3 KB gzip dan tetap dimuat terpisah.
  - Potongan `page-layout` naik 14 KB gzip, karena halaman anggota, kasir, dan auth kini memakai kerangka HD-2D bersama.
- **Waktu muat** (1366, cache hangat, median 5 kali, sampai baris tabel pertama tampil):

  | Halaman | Sampai isi tampil | DOMContentLoaded |
  | --- | --- | --- |
  | `/anggota` | 176 ms | 94 ms |
  | `/anggota/1` | 282 ms | 94 ms |
  | `/kasir/penjualan` | 269 ms | 105 ms |
  | `/kasir/shift/4` | 184 ms | 87 ms |

- **Keadaan anggota di 1920, 1366, dan 390** (tangkapan di `.playwright-mcp/b6b/akhir/`): tanpa gulir mendatar di semua keadaan.
  - Ada data, kosong (pencarian tanpa hasil), saring "Keluar", dan halaman-nav (metadata tiruan 3 halaman: `‹ 1 2 3 ›`, halaman 1 `aria-current`).
  - Galat API: GET dijawab 500 tiruan, lalu tampil "Terjadi galat di server" dengan tombol Coba lagi.
  - Galat formulir: POST dijawab 422 tiruan. Galat tampil di bawah isian (`aria-invalid` dan `aria-describedby`) dan di ringkasan `role="alert"`.
  - Buku simpanan.
  - Dialog Keluar anggota: fokus awal di "Tidak jadi", Tab berputar di dalam dialog, Esc menutup, lalu fokus kembali ke "Keluar anggota".
  - Dialog Pembalikan: fokus awal di Alasan, Tab terkunci, Esc menutup, lalu fokus kembali ke "Balik".
- **Kasir dan auth** diperiksa di tiga ukuran pada commit 2 dan 3 (lihat di atas).

### Butir terbuka B6b (menunggu keputusan pemilik)

- **`/` (`pages/welcome.tsx`):** masih halaman bawaan Laravel berbahasa Inggris dan bukan HD-2D. Halaman ini tidak termasuk kelompok B, jadi tidak saya ubah.
  - Pilihannya: dialihkan ke `/login` atau `/dashboard`, atau dibuat HD-2D.
- **Halaman galat 403, 404, dan 429:** masih halaman bawaan Laravel, bukan HD-2D. Aturan pemilik: 429 login tetap halaman 429, jadi bila ingin bertema, cukup ganti tampilannya dan tetap sebagai halaman.
- **Nama `diorama`:** dipakai mesin adegan HD-2D (`resources/js/diorama/`), rute API `api/diorama`, dan `SimulateSaleController`. Mengganti nama menyentuh API, jadi tidak dikerjakan.
- **Paket npm yang tidak lagi diimpor:** `@radix-ui/react-avatar`, `-checkbox`, `-collapsible`, `-label`, `-navigation-menu`, `-select`, `-toggle`, dan `-toggle-group`. Paket ini tidak ikut ke bundel, dan mencopotnya mengubah `package.json`, jadi perlu izin.
- **`/hd2d-scene-lab`** (khusus admin, pratinjau B2) memuat three.js. Ini lab, bukan halaman aplikasi. Boleh dihapus bila tidak dipakai lagi.
- **Tujuan bernama `isi-halaman` di PDF struk:** berasal dari tautan "lewati ke isi". Tidak tercetak di kertas, tetapi membuat sidik PDF utuh berbeda dari sebelum B6b.

---

## Kasir pindah ke Beranda (7–8 Des 2026)

Hanya tampilan dan alamat. Action, database, API, aturan uang dan stok, serta hak akses tidak berubah. Data kasir tetap dari `GET /api/v1/kasir`, buka shift lewat `POST /api/v1/kasir/shift`, bayar lewat `POST /api/v1/penjualan`.

**Keputusan pemilik**

- Halaman kasir sendiri dihapus beserta seluruh grup Kasir di menu samping. Layar jual pindah ke Beranda.
- Versi pertama (satu kotak di tengah bawah, adegan diperkecil ke pita di atasnya) ditolak dua kali karena zoom-nya tidak pas.
- Yang disetujui: "Kanan, seperti gambar". Satu kotak di kanan setinggi layar (cari, daftar barang, keranjang, bayar), dialog penjaga di kiri bawah, dan adegan dengan zoom halaman kasir lama.

**Yang berubah**

- **Alamat dan menu:**
  - `/kasir` mengarah ke Beranda (`PosController::index` → `to_route('dashboard')`). Penjaga peran rute tetap: bendahara tetap 403.
  - Grup Kasir (Transaksi, Riwayat transaksi) dihapus dari menu samping. Riwayat dibuka dari tombol Riwayat di kotak kasir.
  - `pages/kasir/index.tsx` dihapus. Kotak kasir kini `components/hd2d/beranda/kasir.tsx`, dipasang di `pages/dashboard.tsx` hanya untuk admin dan kasir. Bendahara tetap melihat adegan layar penuh tanpa panggilan API.
- **Kotak kasir (mulai 768 px):**
  - Di kanan setinggi isi halaman (12 px di bawah kepala, 16 px dari dasar). Lebarnya sama dengan panel lama, `clamp(400px, calc(24vw + 220px), 640px)`, dibulatkan ke piksel utuh dan tidak pernah lebih lebar dari isi halaman (`KASIR_PANEL`, dicek tes).
  - Isi dari atas: bilah status (Shift, Kasir, Level, Riwayat, Tutup shift), cari, tab kategori, daftar barang, lalu keranjang dan pembayaran yang selalu terlihat.
  - Di layar pendek (tinggi < 900 px) bilah status satu baris; waktu buka shift dipotong lebih dulu, baru nama kasir. Level dan XP tampil di lebar ≥ 1100 px dan tinggi ≥ 900 px. Bila tersembunyi, koin efek terbang ke keranjang.
  - Dialog penjaga di kiri bawah, paling lebar 420 px, tidak pernah menutupi kotak. Potretnya disembunyikan bila isi halaman < 780 px.
  - Isi halaman < 660 px (menu samping terbuka di layar sempit, mis. admin di 900 px): dialog penjaga di atas, kotak di bawahnya bergulir sendiri. Halaman tidak bergulir (`@container kasir-isi`).
- **Di bawah 768 px:** pita adegan di atas (seluruh toko diperkecil), dialog penjaga, lalu kotak dengan bilah keranjang yang membuka lembar bawah (sama dengan halaman lama).
- **Adegan:**
  - `HD2DScene.setViewShift` diganti `setViewFrame(frame)`. Bingkai lewat `camera.setViewOffset`; bulan, bintang, dan awan ditata menurut bingkai; pantulan genangan ikut.
  - Mulai 768 px: pandangan dasar layar penuh, hanya digeser ke kiri bila kotak menutupi lapak (`kasirShiftFrame` + `berandaSceneShift`). Di 1366×768, 1920×1080, dan 2560×1440 tidak digeser.
  - Di bawah 768 px: bingkai pita (`kasirViewFrame`) di atas dialog penjaga.
  - Tirai sisi kanan di `hd2d-beranda.css` dihapus; tirai atas tetap.
- **Lencana jumlah keranjang:** `line-height: 1`, supaya angkanya tidak menyentuh tepi lencana saat isi kotak jatuh di setengah piksel.
- `cart.tsx` dan `pos-screen.tsx` tidak berubah (perubahan sementara untuk versi tengah bawah dikembalikan).

**Hasil ukur** (Chrome headless, kasir, menu samping ciut; keranjang berisi 3 barang)

| Ukuran | Kotak (atas–bawah, kiri) | Baris daftar terlihat | Baris keranjang |
| --- | --- | --- | --- |
| 1920×1080 | 78–1064, 1260 | 5 | 3 |
| 1366×768 | 78–752, 799 | 2 | 3 |
| 1246×674 | 78–658, 707 | 1 | 1 |
| 900×700 | 78–684, 444 | 1 | 2 |
| 768×1024 | 78–1008, 344 | 3 | 3 |
| 390×844 | bertumpuk | 3 | lembar bawah |

- Tinggi dokumen sama dengan tinggi layar di semua ukuran (halaman tidak bergulir), termasuk admin dengan menu samping terbuka di 900×700, 1024×768, dan 1100×800.
- Kontras dari piksel nyata: yang di bawah 4,5:1 hanya baris barang "Habis" (gaya `aria-disabled` sejak B1, butir lama).
- Papan ketik (1366×768): F8 ke Uang diterima, Shift+Tab mundur lewat keranjang ke kolom cari, Esc di Uang diterima kembali ke kolom cari, fokus ke kolom cari setelah bayar berhasil maupun gagal. Sama dengan halaman lama.
- Tangkapan layar (tidak di-commit): folder scratchpad sesi `akhir2/`.

**Tes yang diubah**

- `PosHttpTest`: kasir dan admin membuka `/kasir` kini dialihkan ke Beranda (dulu kerangka `kasir/index`). Riwayat tetap dicek.
- `DashboardApiTest`: pilihan pos mengikuti pengalihan (`followingRedirects`) karena Transaksi masih menunjuk `/kasir`.
- `menu.test.ts`: grup Kasir tidak ada lagi di menu peran mana pun.
- `beranda.test.ts`: `<BerandaScene` kini menerima props.
- `kasir.test.ts`, bagian "tata letak":
  - ukuran kotak di CSS sama dengan `KASIR_PANEL`;
  - lebar kotak 400–640 px dan tidak melebihi isi halaman;
  - bingkai adegan hanya digeser di layar lebar, pita di layar kecil;
  - 12 ukuran layar: zombie utuh di kiri kotak, lapak tidak tertutup (layar tegak: paling banyak 8% lebar lapak di bawah kotak);
  - geseran 0 di 1366, 1920, dan 2560;
  - titik asal efek ikut geseran dan pita;
  - cek sumber `setViewFrame`, `kasirShiftFrame`, dan tata letak bertumpuk.
- `kasir.test.ts`, bagian "layar kecil": sama dengan sebelum perubahan ini.
- Pest 619, Vitest 260, tsc, lint, dan format lulus.

**Butir terbuka**

- Daftar barang di 1366×768 kini 2 baris saat keranjang berisi 3 barang (halaman lama sekitar 3). Penyebabnya bilah status di dalam kotak dan kepala halaman Beranda.
- Pilihan "Transaksi" di pos Kasir masih menunjuk `/kasir`, yang kini mengarah ke Beranda.
- `resources/images/menu/kasir.png` dan komponen panel Beranda lama tidak dipakai lagi. Belum dihapus; perlu izin pemilik.
- Baris struk ringkas di HP terpotong sehingga kembalian tidak terlihat; kalimat lengkapnya ada di dialog penjaga dan `aria-live` (butir lama).

---

## Tahap HD-2D B6: halaman lain bertema HD-2D (7 Des 2026, selesai)

Hanya tampilan. Logika bisnis, Action, database, API, rute, nama field, dan hak akses tidak berubah. Pengurutan tabel di browser disetujui pemilik karena API tetap.

**Keputusan pemilik**

- **Pembagian kelompok disetujui:**
  - kelompok A dikerjakan di B6;
  - kelompok B (anggota, simpanan, pinjaman, SHU) tetap tampilan lama sampai B6b.
- **Konsep lama dihapus total dari kelompok A.**
  - Komponen yang diganti dihapus setelah cari impor dan tes.
  - Yang masih dipakai kelompok B dicatat "dihapus di B6b".
- **Beranda diorama diganti dasbor HD-2D di rute yang sama.** Lab `/diorama-lab` dan `/diorama-3d-lab` dihapus di commit terpisah sesudah Beranda baru berfungsi. `hd2d-lab` dan `hd2d-scene-lab` tetap.
- **Satu commit per langkah, push tiap commit, tanpa Co-Authored-By.** Berhenti setelah langkah 1 untuk penilaian gaya.

### Langkah 1: kerangka, komponen halaman, contoh Produk

**Kerangka (`layouts/hd2d/page-layout.tsx`)**

- Halaman memilihnya sendiri lewat `Page.layout = hdPageLayout([...])`. Halaman yang belum diubah tetap memakai kerangka lama, jadi tidak ada halaman setengah lama setengah baru.
- **Latar:** gambar senja yang sama dengan latar cadangan kasir (`konsep-senja.png`).
  - Diburamkan 14 px, kecerahan 0,5, lalu ditutup lapisan `rgb(8 9 20 / 0.6)` dan vinyet.
  - Tanpa adegan 3D: halaman tabel tidak memuat Three.js. Tes memeriksa impor layout, dan bundel diperiksa lewat manifest.
- **CSS:** `hd2d.css` dan `hd2d-halaman.css` diimpor dari layout, jadi masuk chunk halaman (Produk: 15 KB CSS), bukan chunk utama.
- **Menu samping (`hd2d/halaman/sidebar.tsx`):**
  - Komponen Sidebar shadcn yang sama: Ctrl+B menciutkan, di HP jadi laci.
  - Panel gelap bergaris emas, judul grup Cinzel, dan berlian emas untuk grup aktif.
  - Susunan dan hak per peran tetap dari `menu.ts`.
  - Grup Anggota dan Admin memakai ikon garis lucide karena tidak ada gambar pemilik untuk keduanya.
  - Di HP, laci ada di portal `<body>`, jadi hurufnya diatur lewat `body:has(.hd-halaman) [data-mobile]`.
- **Header (`hd2d/halaman/header.tsx`):**
  - Tombol menu (`aria-expanded`), judul Cinzel emas, keterangan dari menu, serta tanggal dan jam.
  - Isinya sama dengan header lama.
- **Tautan "Lewati ke isi halaman"** adalah elemen pertama yang menerima fokus.

**Komponen halaman (`components/hd2d/halaman/`)**

- **Tabel padat (`table.tsx`, `table-logic.ts`):**
  - Judul kolom Cinzel emas `th scope="col"`, isi Spectral, baris 42 px, angka tabular.
  - Bisa diurutkan dengan tombol di judul kolom: naik, turun, lalu urutan asal.
  - `aria-sort` hanya ada pada kolom yang sedang mengurutkan, dan perubahan urutan diumumkan lewat `role="status"`.
  - Teks dibandingkan dengan `Intl.Collator('id')` (angka di dalam teks dibandingkan sebagai angka). Nilai kosong selalu di akhir, dan urutan stabil.
  - API berhalaman (20 baris), jadi urutan berlaku untuk baris di halaman itu dan catatan di bawah tabel menyebutnya.
  - Wadah gulir mendatar hanya bisa difokus (dan diberi `role="region"`) bila memang bergulir.
- **Komponen lain:**
  - Lencana (`badge.tsx`): latar pekat dan tinggi 24 px. Teks lencana selalu menyebut status, jadi warna tidak berdiri sendiri.
  - Kartu angka (`stat.tsx`), halaman-nav (`pagination.tsx`), dan status API (`api-status.tsx`; galat lewat `role="alert"`).
  - Kotak centang (`checkbox.tsx`), gambar barang (`product-thumb.tsx`), potret penjaga (`guard-corner.tsx`), dan kepala inventaris (`inventory-header.tsx`).
- **Dipindah tanpa mengubah isi:**
  - Pembantu ikon barang dari `kasir-logic.ts` ke `hd2d/product-icon.ts`; `kasir-logic` mengekspor ulang.
  - `ROLE_LABELS` dari `admin/pixel-table.tsx` ke `layout/menu.ts`; `pixel-table` mengekspor ulang.

**Contoh: Produk (`pages/inventaris/produk/index.tsx`)**

- Data, pencarian, filter "Hanya stok menipis", halaman, dan tautan sama dengan sebelumnya.
- Enam kolom bisa diurutkan. Status diurutkan habis, menipis, lalu aman.
- Admin melihat tab Stok Masuk dan Stok Keluar, tombol Tambah Produk, serta kolom Aksi. Kasir tidak melihat semua itu.

**Hasil ukur langkah 1**

- **Kontras dari piksel nyata:**
  - Chrome headless terisolasi; teks dibuat transparan, layar difoto, lalu dicari piksel latar terburuk di tiap kotak teks yang terlihat.
  - Diukur di 1366×768, 1920×1080, dan 390×844, untuk admin dan kasir, ditambah laci HP, menu diciutkan, dan menu pengguna terbuka.
  - 0 teks gagal. Nilai terendah 5,96 (lencana); angka besar kartu 6,62; isi tabel ≥ 8,17.
  - Sebelum perbaikan ada dua masalah:
    - Lencana 22 px membuat kotak teks menyentuh garis tepinya (2,2). Tingginya dinaikkan ke 24 px.
    - Di 390 px isi halaman lebih lebar dari layar dan terpotong. Kolom grid isi sekarang `minmax(0, 1fr)`, jadi tabel bergulir di bingkainya.
- **Peran:**
  - Admin: 6 grup menu.
  - Kasir: Beranda, Kasir, dan Inventaris > Produk, tanpa Aksi dan tab admin.
  - Bendahara: `/produk` ditolak server (403), sama seperti sebelumnya.
- **Fokus:**
  - 30 tab berturut-turut, semuanya dengan cincin emas 2 px.
  - Kolom cari memakai cincin `.hd-kolom:focus-within` dari B1.
  - Label kolom cari dan kotak centang terhubung.
- **Gerak dikurangi:** tidak ada animasi yang berjalan.
- **Bundel dibanding HEAD c38b957:**
  - JS awal (`app.tsx` beserta impornya) 605.063 → 607.686 byte.
  - `app.css` 110.751 → 110.804 byte.
- **Tes:**
  - Vitest 534 lulus (termasuk 14 tes baru di `halaman.test.ts`: urutan, token CSS, tanpa Three.js, kontras).
  - Pest 627 lulus, beserta tsc, lint, dan Pint.
  - Tidak ada tes lama yang diubah.

### Langkah 2: Beranda HD-2D

Rute, API, dan hak tetap. Beranda masih membaca `GET /api/v1/beranda`, polling `GET /api/v1/beranda/peristiwa` tiap 5 detik, dan membuka pos lewat `GET /api/v1/beranda/pos/{pos}` (Gate `open-post`).

**Susunan**

- **Latar:** adegan HD-2D B2/B2b yang sama dengan login dan kasir (`hd2d/beranda/scene.tsx` di atas `HdSceneBackdrop`).
  - Tingkat mutu 0–4 otomatis, gambar senja sebagai cadangan WebGL, adegan berhenti merender saat gerak dikurangi, dan `dispose()` saat halaman ditinggalkan.
  - Kerangka halaman dipasang dengan `hdPageLayout([...], 'adegan')`, jadi gambar buram tidak dipasang.
- **Panel di kanan, ruang terbuka di kiri:**
  - Lapak dan zombie digeser ke ruang terbuka lewat `setViewShift` yang sama dengan kasir (hanya menggeser ke kiri, mesin adegan tidak diubah).
  - Geserannya dihitung dari posisi panel yang nyata (`berandaSceneShift`, dites), jadi ikut menu yang diciutkan.
  - Di 1920×1080 lapak sudah terlihat tanpa geseran. Di bawah 1200 px panel memenuhi lebar dan tidak ada geseran.
- **Panel B1:**
  - **Hari Ini** (semua peran): penjualan, transaksi, stok menipis.
  - **Pos Kasir dan Pos Inventaris** (semua peran, seperti dulu):
    - Penjaga pos (gambar pemilik) dengan tombol berlabel.
    - Klik membuka dialog petugas dengan pilihan dari server. Fokus awal di pilihan pertama, panah atas/bawah, Tab terkunci, Esc kembali ke tombol pos.
    - Penolakan tampil di kartu pos lewat `aria-live` dan tidak hilang sendiri.
  - **Penjualan terbaru:**
    - Kasir melihat penjualannya sendiri dan admin melihat shift yang masih buka, keduanya dari `GET /api/v1/penjualan` (hak sama dengan Riwayat). Daftar dimuat ulang saat polling membawa penjualan atau pembatalan baru.
    - Bendahara tidak punya akses Riwayat, jadi melihat penjualan yang masuk sejak Beranda dibuka (data polling yang dulu diputar diorama untuk semua peran).
  - **Stok menipis** (kasir dan admin, hak sama dengan Daftar Barang): lima barang pertama dari `GET /api/v1/inventaris/produk?menipis=1`.
  - **Simulasi pesanan** (admin): pindahan dari diorama lab yang akan dihapus.
    - Tetap `POST /api/v1/diorama/simulasi`.
    - Hasil diumumkan lewat `role="status"` dan galat lewat `role="alert"`.
- **Tidak dibawa dari diorama lama:**
  - pelanggan pixel berjalan, klik pelanggan, dan rak yang terisi sesuai stok;
  - bunyi bip;
  - siang/malam dari jam browser;
  - mode hemat daya.
  - Adegan HD-2D menggantikan semuanya, dan isi belanja kini terlihat di Penjualan terbaru.
- **Lain-lain:**
  - Keterangan header Beranda di `menu.ts` menjadi "Ringkasan toko hari ini".
  - `HdModal` mendapat `initialFocus` opsional.
  - `PostKey` kini ada di `lib/post-access.ts` (salinan tipe yang sama).

**Hasil ukur langkah 2**

- **Kontras dari piksel nyata di atas adegan sungguhan** (SwiftShader, 3 foto, nilai terburuk):
  - Diukur di 1920×1080, 1366×768, dan 390×844 untuk admin, kasir, dan bendahara, ditambah dialog pos dan pesan penolakan.
  - 0 teks gagal; nilai terendah 5,96 (lencana).
  - Sebelum perbaikan ada dua masalah:
    - Baris penjualan melebar keluar panel. Daftar kini `minmax(0, 1fr)`.
    - Tombol pos dua baris tertahan tinggi 40 px dan menimpa garis tepinya. Tingginya kini mengikuti isi.
- **Peran:**
  - Admin: 5 panel dan tombol simulasi.
  - Kasir: 5 panel tanpa simulasi; pos Inventaris ditolak "Pos Inventaris hanya untuk Admin.".
  - Bendahara: Hari Ini, dua pos, dan Penjualan terbaru dari polling; kedua pos ditolak dengan pesan server.
- **Polling dengan jawaban palsu:**
  - Hari Ini berubah, dan penjualan baru muncul dengan tanda Batal setelah dibatalkan.
  - Admin memuat ulang daftar penjualan dan stok menipis sekali.
- **Three.js:**
  - Dimuat hanya di Beranda (1 kanvas).
  - Membuka `/produk` langsung tidak memuat berkas adegan.
  - Saat gerak dikurangi, bingkai adegan tidak berubah dan tidak ada animasi CSS.
- **Tes:**
  - Vitest 547 lulus, termasuk 13 tes baru di `beranda.test.ts` (polling, daftar langsung, geseran adegan, impor tanpa diorama).
  - Pest 627 lulus, beserta tsc, lint, Pint, dan build.

### Penghapusan diorama lama dan kedua lab (commit terpisah)

Dikerjakan sesudah Beranda baru berfungsi, sesuai keputusan pemilik. 117 berkas dihapus (22.182 baris).

**Yang dihapus**

- **Lab:** halaman `pages/diorama-lab.tsx` dan `pages/diorama-3d-lab.tsx`, dua rutenya di `routes/web.php` (`diorama.lab`, `diorama.lab3d`), tautan menu "Diorama lab", serta `tests/Feature/DioramaLabTest.php` dan `Diorama3dLabTest.php`.
- **Kode diorama lama:** semua berkas yang tidak lagi terjangkau dari halaman mana pun (dicari dari impor tiap halaman selain kedua lab). Tes Vitest ikut dihapus bila mengimpor berkas yang dihapus; angka di bawah sudah termasuk 29 berkas tes itu.
  - `components/diorama/` seluruhnya (14).
  - `components/beranda/` kecuali tiga berkas di bawah (15).
  - Di `diorama/`: `actors`, `assets` beserta `procedural`, `render`, `view`, sebagian besar `engine`, `three`, dan `sprites`, serta `scenes/store-scene.ts` (84).
- **CSS:** blok `.diorama-tilt` di `app.css` (tilt-shift Beranda lama, hanya dipakai `diorama-canvas.tsx`).
- **Aset:** tidak ada. Kode yang dihapus tidak memuat gambar atau bunyi dari `public/` atau `resources/images/`.

**Yang tetap, dan alasannya**

- **Gambar pemilik** `diorama/sprites/referensi/*.png` (9, termasuk zombie dan penjaga Inventaris): dipakai potret penjaga, dialog pos, struk, dan adegan HD-2D.
- `components/beranda/big-portrait.tsx`: potret penjaga di pos Beranda, struk, dan dialog kasir.
- `components/beranda/pixel-icon.tsx` dan `pixel-icons.ts` (beserta tesnya): ikon menu samping, dan halaman yang belum diubah di langkah 3 dan 4.
- **Di `diorama/`, dipakai adegan HD-2D:** `engine/loop.ts` (+ tes), `engine/iso.ts`, `sprites/{customer-sprite, palette, pixels, post-guard, reference-loader, reference-sprite, sprite-cache}.ts`, dan `three/{effects, perf}.ts`.
- **Rute API `POST /api/v1/diorama/simulasi`:** dipakai tombol Simulasi pesanan di Beranda.
- `lib/store-events.ts` dan `components/store-event-bridge.tsx`: dipakai kasir.

**Perubahan kecil yang menyertai**

- `PostKey` di `big-portrait`, kedua `guard-corner`, dan `post-guard` kini diimpor dari `lib/post-access.ts` (tipe yang sama), agar `store-scene.ts` dan `engine/grid.ts` bisa dihapus.
- **Peta hak akses (`app/Support/AccessMap.php`):** baris "Diorama lab dan simulasi pesanan" (rute `diorama.lab`) menjadi "Lab pratinjau HD-2D dan simulasi pesanan" (rute `hd2d.lab`).
  - Hak tidak berubah: tetap hanya admin.
  - `AccessTest` tetap memeriksa baris ini terhadap rute GET yang masih ada.
- Komentar `SimulateSaleController` diperbarui (tombolnya kini di Beranda). Logikanya tidak diubah.
- `PosHttpTest` tetap memeriksa `POST /diorama-lab/simulasi` ditolak; jalur itu kini 404.

**Pemeriksaan**

- `/diorama-lab` dan `/diorama-3d-lab` menjawab 404 untuk admin.
- Menu tanpa "Diorama lab". Beranda tetap memuat adegan (status siap) dan kelima panel.
- Hak akses menampilkan baris lab yang baru.
- **Tes:**
  - Vitest 258 lulus (547 dikurangi 289 tes diorama lama yang dihapus).
  - Pest 619 lulus (627 dikurangi 8 tes kedua lab).
  - tsc, lint, Pint, dan build bersih.
  - Build tidak lagi berisi chunk diorama.

### Langkah 3: halaman inventaris lain

Sepuluh halaman memakai kerangka HD-2D: formulir produk, kartu stok, stok keluar, barang masuk (daftar, detail, catat baru), penyesuaian stok, supplier (daftar dan formulir), dan kategori. Data, API, isian, aturan form, dan tujuan tautan sama dengan sebelumnya.

**Komponen baru (`components/hd2d/halaman/form.tsx`)**

- `HdSelect`: `<select>` bawaan browser di kolom HD-2D yang sama dengan `HdInput`. Label, petunjuk, dan galat terhubung lewat `htmlFor` dan `aria-describedby`.
- `HdFormErrors`: ringkasan galat 422 di atas tombol Simpan.
  - Wadahnya selalu ada dengan `role="alert"`, jadi galat diumumkan begitu server menolak isian.
  - Tiap galat tetap tampil juga di bawah isiannya dan isiannya bertanda `aria-invalid`.

**Perubahan tampilan yang perlu diketahui**

- **Isian baris tabel kini berlabel.** Dulu isian nama, isi, harga, dan barcode di tabel satuan produk (serta jumlah dan harga di baris penerimaan) tidak punya label. Kini tiap isian punya label tersembunyi bernomor baris, mis. "Harga jual baris 2".
- **Kartu stok sengaja tidak bisa diurutkan:** urutan waktu dibutuhkan untuk membaca kolom Saldo. Tabel daftar lain (stok keluar, barang masuk, supplier) bisa diurutkan per halaman.
- **Pratinjau gambar barang:** tanpa gambar kini tampil peti kayu HD-2D (sama dengan kasir B4), dan teksnya "dipakai ikon peti kayu" (dulu "ikon kardus").
- **Isian ubah kategori** langsung menerima fokus setelah tombol Ubah ditekan.
- **Tombol nonaktif (`hd2d.css`, B1):** teks `#8a8273` (4,03:1) dinaikkan ke `#a39a86` (±5,5:1). Tetap terlihat nonaktif lewat latar abu, garis redup, dan kursor. Ikut berlaku di kasir dan login.
- **Isian di halaman HD-2D mengikuti lebar wadahnya:** lebar bawaan `<input type="number">` sempat membuat isian keluar dari sel tabel dan menimpa kolom sebelahnya.

**Dihapus:** `components/inventory/inventory-header.tsx` dan `components/inventory/product-thumb.tsx` (tidak ada pemakai lagi).

**Masih dipakai halaman langkah 4, dihapus di sana:** `pixel/pixel-panel.tsx` (formulir pengguna) dan `pixel/guard-corner.tsx` (laporan).

**Hasil ukur langkah 3** (Chrome headless, admin, seluruh tinggi halaman per layar)

- **Kontras dari piksel nyata:**
  - Diukur di 1366×768, 1920×1080, dan 390×844 untuk 12 alamat, ditambah keadaan galat lima form dan mode ubah kategori.
  - 0 teks gagal; nilai terendah 5,5 (tombol nonaktif).
  - Sebelum perbaikan, tombol nonaktif 4,03 (lihat di atas).
- **Struktur:**
  - Semua isian berlabel.
  - Semua judul kolom `th scope="col"`.
  - Tidak ada luapan mendatar di 390 px; tabel lebar bergulir di bingkainya.
- **Galat:** kelima form mengirim isian kosong dan ditolak server 422 tanpa menulis data. Ringkasan `role="alert"` berisi pesannya, dan tiap isian salah menunjuk pesannya lewat `aria-describedby`.
- **Fokus:** 40 tab berturut-turut di formulir produk, semuanya dengan cincin terlihat.
- **Three.js:** tidak dimuat di kesepuluh halaman. Kanvas yang ada hanyalah kanvas 2D potret penjaga Inventaris.
- **Peran:**
  - Kasir: hanya `/produk` (200); sembilan alamat lain 403.
  - Bendahara: semuanya 403, sama seperti sebelumnya.
- **Tes:** Vitest 258, Pest 619, tsc, lint, dan build lulus. Tidak ada tes yang diubah.

### Langkah 4: laporan, pengguna, dan hak akses

Lima halaman memakai kerangka HD-2D: laporan penjualan, laporan inventaris, daftar pengguna, formulir pengguna (tambah dan ubah), dan hak akses. Data, API, filter, ekspor CSV, aturan form, konfirmasi nonaktifkan, dan toast ganti peran sama dengan sebelumnya.

**Komponen baru (`components/hd2d/halaman/`)**

- `period-filter.tsx` (`HdPeriodFilter`): pengganti filter periode 6C dengan logika yang sama.
  - Tombol Hari ini, 7 hari, Bulan ini, dan Rentang (`aria-pressed`), pilihan kasir, Ekspor CSV.
  - Isian Dari dan Sampai untuk rentang.
  - Galat rentang (422) kini diumumkan lewat `role="alert"`, dan isian Dari dan Sampai bertanda `aria-invalid` yang menunjuk pesan itu. Dulu pesannya hanya tampil.
- `section.tsx` (`HdSection`): bagian halaman dengan judul h2 Cinzel emas dan keterangan.

**Perubahan tampilan yang perlu diketahui**

- **Semua tabel laporan bisa diurutkan** (seluruh isi tabel, karena laporan tidak berhalaman). Tabel daftar pengguna diurutkan per halaman. Peta hak akses sengaja tidak bisa diurutkan karena urutan fiturnya bermakna.
- **Baris Jumlah di tabel mutasi stok kini di `<tfoot>`,** jadi tetap di bawah saat tabel diurutkan.
- **Status stok di laporan inventaris** dapat diurutkan dari yang paling perlu perhatian: Kosong, Menipis, Aman.
- **Peta hak akses:** tanda ✓ dan – disembunyikan dari pembaca layar dan diganti teks "Boleh" dan "Tidak". Dulu memakai `aria-label` pada `<span>` biasa, yang tidak selalu dibacakan.
- **Kartu peran** di hak akses kini kartu angka HD-2D: nama peran, jumlah pengguna, dan jumlah yang aktif. Lencana warna peran tetap ada di daftar pengguna.
- **Pilihan peran per pengguna** berlabel tersembunyi "Peran (nama)", dan tombolnya "Simpan peran (nama)" untuk pembaca layar.
- **Kartu angka tanpa ikon** (rata-rata per transaksi, kartu peran): angka kini di bawah label. Sebelumnya angka bergeser ke kolom ikon.
- **Penolakan aktif atau nonaktif pengguna** (422) tampil di ringkasan `role="alert"`, bukan hanya teks merah biasa.

**Dihapus:** `components/reports/period-filter.tsx` (termasuk `StatCard`), `components/pixel/pixel-panel.tsx`, dan `components/pixel/guard-corner.tsx` (tidak ada pemakai lagi).

**Tetap untuk B6b:** `components/admin/pixel-table.tsx` (dipakai Riwayat kasir dan, lewat `ROLE_LABELS`, menu samping lama). Juga `components/api-status.tsx`, `components/pagination.tsx`, `components/native-select.tsx`, dan `components/input-error.tsx`, yang dipakai halaman kelompok B dan pengaturan.

**Hasil ukur langkah 4** (Chrome headless, admin, seluruh tinggi halaman per layar)

- **Kontras dari piksel nyata:**
  - Diukur di 1366×768, 1920×1080, dan 390×844 untuk 10 alamat. Alamatnya meliputi laporan bulan ini dan hari ini, rentang yang ditolak (422) di kedua laporan, ubah akun sendiri, dan ubah akun lain.
  - Juga diukur: rentang yang dibuka, dan keadaan galat dua form pengguna.
  - 2.536 kotak teks: 0 gagal; nilai terendah 5,41 (pesan galat rentang di 390 px).
  - Catatan alat ukur: di 1920×1080 satu baris tabel jatuh tepat di bawah header lengket, dan 1 px atas kotak teksnya menimpa garis emas header (rasio semu 2,32 dan 3,34). Teks yang tepinya tertutup header kini dihitung "sebagian", seperti teks yang tertutup menu. Baris yang sama lulus di dua ukuran lain.
- **Struktur:**
  - Semua isian berlabel.
  - Semua judul kolom `th scope="col"`.
  - Tidak ada luapan mendatar di 390 px.
- **Galat:**
  - Tambah pengguna kosong: ditolak 422, tiga pesan di ringkasan `role="alert"`, dan tiga isian `aria-invalid` yang menunjuk pesannya.
  - Ubah pengguna dengan nama dan email dikosongkan: sama, dua pesan. Tidak ada data yang ditulis.
- **Urutkan:** klik judul Total memberi `aria-sort="ascending"` dan mengumumkan "Diurutkan menurut Total, naik."
- **Fokus:** 30 tab di laporan penjualan dan 25 tab di hak akses, semuanya dengan cincin terlihat.
- **Three.js:** tidak dimuat. Tidak ada galat konsol.
- **Peran:**
  - Kasir dan bendahara mendapat 403 di keenam alamat.
  - Menu samping kasir (Beranda dan Produk): Beranda, Transaksi, Riwayat, Produk.
  - Menu samping bendahara (Beranda dan Anggota): Beranda, Anggota.
  - Tidak ada tautan laporan, pengguna, atau hak akses untuk keduanya.
- **Tes:** Vitest 258, Pest 619, tsc, lint, dan build lulus. Tidak ada tes yang diubah.

### Langkah 5: pengaturan

Tiga halaman pengaturan (profil, keamanan, tampilan) memakai kerangka HD-2D. Rute, controller, nama field, `data-test`, middleware konfirmasi kata sandi, alur Fortify 2FA, dan alur passkey `@laravel/passkeys` sama dengan sebelumnya.

**Kerangka dan komponen baru**

- `layouts/hd2d/settings-layout.tsx` (`hdSettingsLayout`): pengganti `layouts/settings/layout.tsx`.
  - Kerangka halaman HD-2D dengan judul bagian (Profil, Keamanan, Tampilan) dan anak judul "Pengaturan".
  - Tab bagian berupa tautan biasa di `nav aria-label="Bagian pengaturan"`, yang aktif `aria-current="page"`.
  - `app.tsx` tidak lagi memasang kerangka lama untuk `settings/`.
- `components/hd2d/halaman/password-input.tsx` (`HdPasswordInput`): isian kata sandi dengan tombol mata di dalam kolom.
  - Tombolnya berlabel "Tampilkan (nama isian)", memakai `aria-pressed` dan `aria-controls`.
  - `HdInput` mendapat prop `trailing` untuk tombol kecil di kanan dalam kolom.
- `components/hd2d/pengaturan/dua-langkah.tsx` (`HdManageTwoFactor`): pengganti `manage-two-factor`, `two-factor-setup-modal`, dan `two-factor-recovery-codes`.
  - Modal penyiapan memakai `HdModal`: kode QR, kunci penyiapan yang bisa disalin (diumumkan "Kunci penyiapan tersalin."), lalu langkah kode verifikasi.
  - Isian kode 6 digit tetap `input-otp`, tetapi kotaknya digambar sendiri agar gaya HD-2D tidak tertimpa utilitas Tailwind. Isiannya berlabel "Kode verifikasi 6 digit", dan galatnya `role="alert"` yang ditunjuk `aria-describedby`.
  - Kode pemulihan: tombol Lihat/Sembunyikan dengan `aria-expanded` dan `aria-controls`, tombol Buat ulang kode, dan daftar kode berhuruf mono.
- `components/hd2d/pengaturan/passkey.tsx` (`HdManagePasskeys`): pengganti `manage-passkeys`, `passkey-item`, dan `passkey-register`.
  - Daftar passkey dengan lencana jenis autentikator, waktu ditambahkan, dan terakhir dipakai.
  - Hapus lewat `HdModal` konfirmasi; fokus kembali ke tombol hapus saat dibatalkan.
  - Form tambah passkey dengan nama bawaan dari browser dan sistem operasi.

**Perubahan tampilan yang perlu diketahui**

- **Teks pengaturan kini berbahasa Indonesia**, termasuk judul, label, tombol, dan pesan galat muat 2FA di `hooks/use-two-factor-auth.ts`. Hanya teks tampilan; pesan validasi server tidak berubah.
- **Kode QR selalu hitam di atas putih.** Dulu QR dibalik warnanya (`invert`) bila pilihan tampilan Gelap, yang bisa menyulitkan pemindaian.
- **Halaman tampilan** tetap menyimpan pilihan Terang, Gelap, atau Ikuti sistem. Tombolnya kini memakai `aria-pressed`, dan ada catatan bahwa pilihan ini belum mengubah warna aplikasi (sejak 5E-1 kelas `.dark` selalu dilepas).
- **Galat form** (profil dan ubah kata sandi) tampil di bawah isian dan di ringkasan `role="alert"`, dan isiannya bertanda `aria-invalid`. Fokus tetap pindah ke isian kata sandi yang salah, seperti sebelumnya.
- **Label tombol yang panjang** (mis. "Sembunyikan kode pemulihan") boleh turun baris di 390 px agar tidak keluar dari panel.

**Dihapus:**

- `layouts/settings/layout.tsx`
- `components/manage-two-factor.tsx`, `components/two-factor-setup-modal.tsx`, `components/two-factor-recovery-codes.tsx`
- `components/manage-passkeys.tsx`, `components/passkey-item.tsx`, `components/passkey-register.tsx`
- `components/appearance-tabs.tsx`, `components/alert-error.tsx`

**Tetap untuk B6b:**

- `components/password-input.tsx`: dipakai halaman auth konfirmasi kata sandi dan atur ulang kata sandi.
- `components/heading.tsx`: dipakai anggota dan shift kasir.
- `components/input-error.tsx`: dipakai anggota, auth, dan Riwayat atau Tutup shift kasir.
- `components/ui/input-otp.tsx`: dipakai tantangan 2FA saat masuk.

**Hasil ukur langkah 5** (Chrome headless, admin; keamanan dibuka setelah konfirmasi kata sandi lewat halaman aplikasi)

- **Cara menguji tanpa menulis data:**
  - Galat dibuat dengan isian yang ditolak server: email milik pengguna lain di profil, dan kata sandi sekarang yang salah.
  - Keadaan 2FA dan passkey ditiru di browser: respons aktifkan 2FA, kode QR, kunci, dan kode pemulihan diganti tiruan, dan properti halaman diubah menjadi "2FA aktif" dengan satu passkey contoh.
  - Semua permintaan tulis lain diblokir penjaga; tidak ada yang lolos. Tombol Konfirmasi, Matikan 2FA, Buat ulang kode, dan Hapus passkey tidak pernah dikirim.
  - Pilihan tampilan dikembalikan ke nilai semula ("system").
- **Kontras dari piksel nyata:**
  - Tiga halaman di 1366×768, 1920×1080, dan 390×844: 0 gagal, nilai terendah 7,75.
  - Modal 2FA (penyiapan dan kode verifikasi) di 1366 dan 390: terendah 8,09.
  - Keadaan 2FA aktif dengan kode pemulihan dan passkey, modal hapus passkey, dan form tambah passkey: 0 gagal, terendah 7,79.
  - Keadaan galat: terendah 6,6.
  - Temuan yang diperbaiki: lencana jenis passkey dan teks di bawahnya terukur 3,9:1 karena bingkai lencana menempel ke kotak teks. Jarak lencana dan baris nama ditambah; kini lulus.
- **Struktur:** semua isian berlabel, tidak ada tombol tanpa nama, dan tidak ada luapan mendatar di 390 px.
- **Galat:**
  - Profil: "Email sudah dipakai." di bawah isian dan di ringkasan `role="alert"`. Isian email `aria-invalid` menunjuk pesannya.
  - Kata sandi: dua pesan, dua isian `aria-invalid`, dan fokus ke "Kata sandi sekarang".
- **Modal 2FA:** fokus awal di Lanjut, Tab tetap di dalam modal (8 kali), kode 6 digit mengaktifkan Konfirmasi, dan Escape menutup modal.
- **Fokus:** 28 tab di halaman keamanan, semuanya dengan cincin terlihat. Tombol mata mengubah isian menjadi teks dan `aria-pressed="true"`.
- **Three.js:** tidak dimuat. Tidak ada galat konsol.
- **Peran:** kasir dan bendahara bisa membuka profil dan tampilan (200). Menu samping mereka tetap hanya grupnya: kasir (Beranda, Transaksi, Riwayat, Produk), bendahara (Beranda, Anggota).
- **Tes:** Vitest 258, Pest 619, tsc, lint, dan build lulus. Tidak ada tes yang diubah.

### Langkah 6: kasir 900×700, ukur akhir, dan penutup B6

**Kasir di 900×700**

- **Masalah:** panel kerja di lebar ini 436 px, jadi tab kategori turun ke baris kedua, dan baris "Anggota + cara bayar" serta "Uang diterima + nominal cepat" masing-masing terpecah dua. Daftar barang hanya mendapat 77 px: 1 baris penuh dan potongan baris kedua.
- **Perbaikan (hanya `hd2d-kasir.css`, berlaku di lebar 768–1099 px):**
  - Jarak dalam tab kategori dirapatkan, jadi ketiga tab muat satu baris. Bila kategori bertambah, tab tetap turun baris seperti dulu (tidak ada yang tersembunyi).
  - "segera hadir" ditaruh di bawah "Simpanan" di tombolnya (setinggi isian Anggota, 36 px). Isian Anggota, Tunai, dan Simpanan muat satu baris; placeholder Anggota sedikit lebih kecil agar tidak terpotong.
  - Label "Uang diterima" dua baris di dalam kolomnya dan jarak tombol nominal cepat dirapatkan, jadi kolom uang dan tombol Pas/20rb/50rb/100rb muat satu baris. Angka uang tetap lega.
  - Di layar yang juga pendek (tinggi ≤ 799 px): jarak atas-bawah panel, jarak antarbagian daftar, garis atas keranjang, tinggi tab (34 px), dan kolom pindai (42 px) dirapatkan beberapa piksel.
- **Yang tidak berubah:** lebar panel dan rumusnya (`KASIR_PANEL`, dites bersama geseran adegan), keranjang, baris barang di keranjang, total, kembalian, dan tombol Proses Pembayaran (tinggi sama: kepala 32, keranjang kosong 41, total 31, uang 42, bayar 52 px). Di 1366×768 ke atas tidak ada yang berubah.
- **Hasil:**
  - 900×700, keranjang kosong: daftar 77 → 215 px, **4 baris penuh** (dulu 1).
  - 900×700 dengan 3 barang: ketiga baris keranjang tampil utuh tanpa gulir, daftar tetap punya ruang minimum seperti dulu.
  - 1023×768: 5 baris (semua barang). 1366×768: tetap 4 baris, ukuran sama dengan sebelumnya.
  - Kontras kasir (keranjang berisi) di 900×700 dan 1366×768: 0 gagal, terendah 5,34. Tombol Simpanan bertumpuk sempat terukur 3,39 karena kotak teksnya menempel bingkai; tingginya dinaikkan ke 36 px dan kini lulus.
  - Diuji tanpa menulis data: barang hanya masuk keranjang di browser, dan semua permintaan tulis (termasuk peristiwa adegan) diblokir.
- 768×600 masih sempit (panel 404 px): baris-barisnya tetap terpecah seperti dulu. Tidak diubah karena di luar permintaan.

**Sisa tampilan pembayaran lama di kelompok A:** tidak ada. Layar kasir (`kasir/index` → `pos/pos-screen` → `hd2d/kasir/*`) tidak mengimpor komponen `ui/`, `pixel/`, `admin/`, atau komponen lama lain. Pembayaran simpanan ada di halaman Anggota (kelompok B).

**Ukur akhir semua halaman kelompok A** (Chrome headless, admin, seluruh tinggi halaman, permintaan tulis diblokir)

- **22 alamat × 3 ukuran** (1366×768, 1920×1080, 390×844): Beranda, Produk (daftar, tambah, ubah, kartu stok), stok keluar, barang masuk (daftar, detail, catat), penyesuaian stok, supplier (daftar, tambah, ubah), kategori, laporan penjualan dan inventaris, pengguna (daftar, tambah), hak akses, dan ketiga pengaturan.
- **Kontras dari piksel nyata:** 4.777 kotak teks, **0 gagal**, nilai terendah **5,5**. Tiga kotak teks yang tepinya tertutup header lengket dihitung "sebagian" (seperti langkah 4).
  - Beranda di sapuan ini diukur di atas gambar cadangan (tanpa GPU). Ukuran di atas adegan sungguhan ada di langkah 2 (terendah 5,96).
  - Kasir diukur terpisah di atas (terendah 5,34).
- **Struktur:** semua alamat 200, satu h1, semua isian berlabel, semua judul kolom `th scope="col"`, tidak ada luapan mendatar di 390 px, dan tidak ada kelas tema lama (`.sidebar-kopi`, `.pixel-form`, `.pixel-frame`, `kopi-*`).
- **Three.js:** berkas adegan hanya dimuat di Beranda (dan kasir serta login, di luar sapuan ini). 21 alamat lain tidak memuatnya.
- **Galat konsol:** tidak ada.

**Bundel dibanding HEAD sebelum B6 (c38b957), nama berkas tanpa hash**

| Bagian | Sebelum | Sesudah |
| --- | --- | --- |
| Semua JS (gzip) | 579,7 KB, 100 berkas | 520,2 KB, 107 berkas |
| Semua CSS (gzip) | 27,7 KB, 5 berkas | 32,8 KB, 7 berkas |
| Seluruh `build/assets` (gzip) | 943,8 KB | 889,4 KB (−54,4 KB) |
| Muatan awal `app.tsx` beserta impornya (gzip) | 183,3 KB, 10 berkas | 182,5 KB, 14 berkas |
| Tambahan adegan WebGL di Beranda (gzip) | 156,9 KB | 156,2 KB |
| Tambahan adegan WebGL di kasir (gzip) | 157,2 KB | 156,2 KB |

- Berkas yang hilang: kedua lab diorama, mesin dan sprite diorama lama (`world`, `webgl-view`, `use-diorama`, `sprite-cache`, dan lain-lain), `pixel-panel`, dan `shopkeeper-dialog.css` lama.
- Berkas baru: kerangka halaman HD-2D (`page-layout` JS 3,6 KB dan CSS 5,1 KB gzip), `settings-layout`, `table`, `modal`, `panel`, `menu`, dan komponen kecil lain.
- Isi three.js kini dipecah berbeda (`three.core` dan `perf` lama menyatu ke `hd2d-scene` dan `post`), tetapi jumlah yang diunduh halaman ber-WebGL hampir sama.

**Tangkapan layar Beranda baru** (adegan siap, admin; di folder catatan sesi induk `b6-beranda/`, tidak di-commit): `beranda-1920x1080.png`, `beranda-1366x768.png`, `beranda-390x844.png`.

**Tes langkah 6:** Vitest 258, Pest 619, tsc, lint, dan build lulus. Tidak ada tes yang diubah.

### Ringkasan B6

**Dihapus di B6** (semua setelah cari impor dan tes)

- Langkah 1–2: tidak ada berkas yang dihapus; `ROLE_LABELS` dan pembantu ikon barang dipindah.
- Commit terpisah: kedua lab diorama, rutenya, tautan menu, dua tes Pest, `.diorama-tilt`, `components/diorama/`, sebagian besar `components/beranda/`, dan kode diorama lama yang tak terjangkau (117 berkas, rinciannya di atas).
- Langkah 3: `components/inventory/inventory-header.tsx`, `components/inventory/product-thumb.tsx`.
- Langkah 4: `components/reports/period-filter.tsx`, `components/pixel/pixel-panel.tsx`, `components/pixel/guard-corner.tsx`.
- Langkah 5: `layouts/settings/layout.tsx`, `components/manage-two-factor.tsx`, `two-factor-setup-modal.tsx`, `two-factor-recovery-codes.tsx`, `manage-passkeys.tsx`, `passkey-item.tsx`, `passkey-register.tsx`, `appearance-tabs.tsx`, `alert-error.tsx`.

**Sisa tampilan lama untuk B6b** (masih dipakai kelompok B, dihapus di B6b)

- **Halaman kelompok B:** Anggota (daftar, formulir, buku simpanan, termasuk setor/tarik dan dialog keluar dan pembalik), kasir Riwayat, Struk, Hasil shift, dan Tutup shift, serta halaman auth selain login (konfirmasi kata sandi, lupa kata sandi, atur ulang kata sandi, tantangan 2FA).
- **Kerangka lama:** `layouts/app-layout.tsx`, `layouts/app/*`, `layouts/auth-layout.tsx`, `layouts/auth/*`, `components/app-sidebar.tsx`, `app-sidebar-header.tsx`, `app-shell.tsx`, `app-content.tsx`, `app-header.tsx`, `breadcrumbs.tsx`, `nav-main.tsx`, `nav-footer.tsx`, `nav-user.tsx`, `user-info.tsx`, `user-menu-content.tsx`, `app-logo.tsx`, `app-logo-icon.tsx`.
- **Komponen lama:** `components/admin/pixel-table.tsx` (Riwayat dan menu samping lama), `api-status.tsx` (beserta `pixel/styles.ts`), `pagination.tsx`, `native-select.tsx`, `input-error.tsx`, `heading.tsx`, `password-input.tsx`, `text-link.tsx`, `ui/input-otp.tsx`, `components/members/*`, dan `components/beranda/pixel-icon.tsx` (menu samping lama).
- **CSS lama di `app.css`:** token `--color-px-*` dan `--color-kopi-*`, `--font-pixel`, `.sidebar-kopi`, dan `.pixel-form`.
- **Tetap karena dipakai tema HD-2D (bukan konsep lama):** `components/beranda/big-portrait.tsx` (potret penjaga, gambar pemilik), `components/beranda/pixel-icons.ts` (ikon menu HD-2D), `components/pixel/pixel-glyph.tsx` (ikon kartu dan tab HD-2D), `components/passkey-verify.tsx` (login HD-2D), dan `pos/catalog`, `pos/pos-screen`, `pos/receipt-paper` (kasir dan struk).

**Aset baru:** tidak ada yang dibutuhkan; tidak ada usulan Higgsfield.

---

## Tahap HD-2D B5: Pembersihan B4 dan struk perkamen (7 Des 2026)

### Bagian 1: pembersihan B4

Hanya tampilan dan alat ukur. Logika jual, Action, database, dan API tidak berubah.

**1. Lapak tertutup panel di layar 768–1023 px**

- **Masalah:** panel kerja (lebar `clamp(400px, 24vw + 220px, 640px)`) menutupi separuh kanan meja lapak, dan zombie berada tepat di tepi panel. Tangkapan sebelum: `.playwright-mcp/b5/sebelum-{768x1024,900x700,1023x768}.png`.
- **Perbaikan lewat posisi kamera, bukan geometri panel.** Panel tidak menyempit, jadi ruang kerja kasir tetap.
  - `HD2DScene.setViewShift(px)` (baru) menggeser gambar ke kiri lewat `camera.setViewOffset`. Hanya proyeksinya yang bergeser; perspektif, cahaya, dan bayangan tetap.
  - Kamera cermin genangan (`puddles.ts`) menyalin view offset yang sama, agar pantulan tetap pas.
- **Dihubungkan ke logika panel yang ada:**
  - `kasirSceneShift(lebar, tinggi)` di `kasir-logic.ts` memakai `kasirPanelSpan` dan tepi meja lapak dalam NDC (`STALL_SPAN_NDC`, dicek tes terhadap `projectNdc`).
  - Bila lapak muat, geseran sekecil mungkin sampai tepi kanannya 24 px dari panel. Bila tidak muat, lapak diletakkan di tengah ruang kiri.
  - Halaman kasir memanggilnya saat adegan siap dan saat ukuran berubah (`ResizeObserver`).
  - `stallScreenPoint` (asal efek kilau dan koin) ikut dikurangi geseran.
- **Besar geseran:**

| Ukuran | Geseran |
| --- | --- |
| 768×1024 | 159 px |
| 900×700 | 107 px |
| 1023×768 | 83 px |
| 1024×768 | 82 px |
| 1280×800 | 19 px |
| 1366×768, 1920×1080, HP | **0** (tidak berubah) |

- **Tes Vitest baru (+10):**
  - `STALL_SPAN_NDC` sama dengan proyeksi sudut meja;
  - 768×1024, 768×600, 900×700, 900×1200, 1023×768, 1023×600: zombie utuh di kiri panel dengan jarak 24 px, lapak tidak tertutup panel, paling banyak 6% lapak keluar tepi kiri (hanya 768×1024, karena lapaknya lebih lebar dari ruang kiri);
  - geseran 0 di 1366, 1920, 2560, dan di bawah 768;
  - titik asal efek ikut geseran;
  - adegan, cermin, dan halaman memakai API geser.
- Tangkapan sesudah: `.playwright-mcp/b5/sesudah-{768x1024,900x700,1023x768,1366x768}.png`.

**2. Komponen kasir lama dihapus** (izin pemilik di tugas B5)

- Diperiksa lebih dulu dengan pencarian impor (path dan nama komponen) di `resources`, `tests`, `app`, `routes`, dan `docs`. Hasilnya: tidak ada yang memakai, kecuali `member-picker` yang hanya diimpor `cart-panel` (ikut dihapus).
- **Dihapus (768 baris):**
  - `resources/js/components/pos/product-grid.tsx` (263);
  - `resources/js/components/pos/cart-panel.tsx` (360);
  - `resources/js/components/pos/cashier-balloon.tsx` (68);
  - `resources/js/components/pos/member-picker.tsx` (77).
- Sesudahnya tsc bersih, Vitest dan Pest lulus, dan build berhasil.
- `catalog.ts`, `pos-screen.tsx`, dan `receipt-paper.tsx` tetap, karena masih dipakai halaman kasir, struk, dan inventaris.

**3. Heap naik 2,7 MB setelah 20× keluar-masuk (temuan B4)**

- **Diselidiki** dengan `.playwright-mcp/b5-memori.js` (heap sesudah GC, pendengar window/document per jenis, elemen DOM terlepas, kanvas) dan `b5-penahan.js` (heap snapshot, jalur penahan dari akar GC).
- **Penyebab utama: alat ukur B4 sendiri.**
  - `page.waitForSelector('#scan')` mengembalikan ElementHandle yang tidak pernah dilepas. Navigasi Inertia tidak mengganti konteks halaman, jadi handle itu terus hidup.
  - Snapshot menunjukkan jalurnya: akar GC → global handle "DevTools console" → `<input id="scan">` lama → seluruh pohon halaman kasir lama, termasuk kanvas potret zombie 27×41.
  - Akibatnya, tiap putaran menahan sekitar 150 elemen dan 1 kanvas.
- **Diukur ulang dengan `locator('#scan').waitFor()`** (tanpa handle), di 1366×768:

| Putaran | Heap sesudah GC | Elemen terlepas | Kanvas tertahan |
| --- | --- | --- | --- |
| 1 | 8,09 MB | tidak bertambah | 0 |
| 5 | 9,23 MB | tidak bertambah | 0 |
| 10 | 9,99 MB | tidak bertambah | 0 |
| 20 | 10,23 MB | tidak bertambah | 0 |
| 30 | 10,25 MB | tidak bertambah | 0 |

  - Pendengar window (17) dan document (11) tetap sama di setiap putaran.
  - Kanvas WebGL tetap dilepas semua (B4: 42/42).
- **Kesimpulan:** tidak ada kebocoran di aplikasi.
  - Kenaikan sekitar 2,1 MB berhenti di sekitar putaran 20 (20 → 30: +0,02 MB). Itu pemanasan terbatas, kemungkinan kode JIT dan cache modul, bukan objek yang bertambah per kunjungan.
  - Tidak ada perubahan kode aplikasi untuk butir ini.
  - Skrip ukur berikutnya memakai `locator().waitFor()`.

**Pemeriksaan bagian 1**

- Pest 627 lulus, Vitest 488 lulus (478 + 10 baru), Pint lulus, tsc bersih, build berhasil, lint `resources/js` bersih, dan semua berkas LF.

### Bagian 2: struk perkamen

Hanya tampilan. Isi struk, nomor nota, perhitungan, format uang, dan jam (WITA lewat `formatWaktu` yang sama) tidak berubah. Logika jual, Action, database, dan API tidak disentuh.

**1. Isi struk satu sumber, dua tampilan**

- `receipt-paper.tsx` sekarang mengekspor `ReceiptLines({ store, sale, look })`: struktur baris yang sama persis dengan struk lama (kepala, cap DIBATALKAN dan alasan, barang, TOTAL, cara bayar, kembali, "Terima kasih").
  - `look="kertas"`: kelas Tailwind lama, dipakai `ReceiptPaper` (`div#struk`) untuk cetak.
  - `look="gulungan"`: kelas `hd-struk__*` untuk layar.
- Tes membandingkan teks kedua tampilan untuk enam kasus (biasa, anggota, batal, batal tanpa alasan, tanpa kasir dan cara bayar, panjang): teks dan urutannya sama.

**2. Gaya cetak terpisah** (`resources/css/struk-cetak.css`, baru)

- Hitam putih, tanpa latar, bayangan, gradien, atau animasi. Hanya `#struk` yang tampil; `.struk-layar` (gulungan) disembunyikan.
- Dipasang lewat `<ReceiptPrintStyle />` (`<style media="print">`) di halaman struk dan halaman kasir, menggantikan konstanta `PRINT_CSS` lama. Aturannya sama dengan yang lama, jadi hasil cetak tidak berubah.
- `@page { size: 80mm auto; margin: 4mm }` dibiarkan seperti dulu (lihat butir terbuka).

**3. Gulungan perkamen** (`HdScroll`, `resources/js/components/hd2d/scroll.tsx`, baru)

- Kertas krem di antara dua rol kayu berujung kuningan, tinta gelap. Semua warna dari token HD-2D atau campurannya (`color-mix`); tidak ada gambar.
  - Teks redup memakai `--hd-tinta-redup` (tinta 78% + emas tua), cap batal `--hd-segel` (merah 45% + tinta), kembalian `--hd-daun` (hijau 35% + tinta).
  - Angka memakai `lining-nums tabular-nums`; angka TOTAL tetap Spectral, bukan Cinzel, agar mudah dibaca.
- **Buka gulungan:** WAAPI, kertas terbuka dari atas (`clip-path`) dan rol bawah turun, 480 ms (batas 600 ms dicek tes).
  - Dilewati dengan klik gulungan, tombol keyboard apa pun, atau mulai mencetak (`beforeprint`).
  - Saat `prefers-reduced-motion`, tidak ada animasi; gulungan langsung terbuka. CSS tidak punya animasi atau transisi sama sekali.
  - Isi struk ada di DOM sejak awal, dan tombol Cetak/Tutup berada di luar gulungan, jadi bisa dipakai kapan saja.
- **Aksesibilitas:** rol `aria-hidden`; kertas `role="group"` berlabel, atau `role="region"` + `tabIndex=0` bila bergulir (modal) agar bisa digulir dengan keyboard, dengan garis fokus emas.

**4. Dipasang di dua tempat**

- **Panel kasir (B4):** ringkasan "Transaksi berhasil" (nota, total, dibayar, kembalian) tampil di gulungan ringkas. "Lihat struk" sekarang membuka struk lengkap sebagai gulungan di modal (Radix Dialog dengan kelas modal HD-2D): judul, keterangan total dan kembalian, Tutup, dan Cetak Struk. Esc menutup, fokus terkunci di modal dan kembali ke "Lihat struk".
- **Halaman struk dari Riwayat** (termasuk cetak ulang): struk tampil di gulungan; tombol piksel Cetak Struk dan Kembali ke riwayat tetap. Wilayah `role="status"` baru mengumumkan "Struk … siap dicetak." dan "Penjualan ini dibatalkan." untuk struk void.

**Pengukuran (Playwright, build akhir)**

- **Cetak** (emulasi media cetak, sebelum dan sesudah, `.playwright-mcp/b5-cetak.js`):

| Struk | Halaman Letter | Halaman 80 mm | Panjang teks |
| --- | --- | --- | --- |
| Normal (#8) | 1 → 1 | 1 → 1 | 261 → 261 |
| Void (#9) | 1 → 1 | 1 → 1 | 318 → 318 |
| Panjang (30 barang) | 2 → 2 | 2 → 2 | 1543 → 1543 |
| Dari panel kasir | 1 → 1 | 1 → 1 | 265 → 265 |

  - Semua hitam di atas putih, 12 px, tidak ada elemen lain yang tampil. Tangkapan cetak sebelum dan sesudah identik (md5 sama).
- **Matriks 1920×1080, 1366×768, 390×844** (`.playwright-mcp/b5-matriks.js`):
  - buka gulungan 485–494 ms;
  - dilewati dengan tombol keyboard (selesai 6–45 ms kemudian) dan dengan klik;
  - Cetak bisa diklik saat gulungan masih membuka dan hanya mencetak sekali;
  - gerak dikurangi: langsung `terbuka`, 0 animasi;
  - media cetak: gulungan `display: none`, `#struk` tampil; di layar sebaliknya;
  - modal: struk 30 barang bisa digulir sampai bawah dengan End, modal muat di layar, fokus kembali ke "Lihat struk";
  - pengumuman status untuk struk normal dan void.
- **Klik ke cetak:** dari Riwayat 2 (buka struk, Cetak), sama dengan sebelumnya. Dari panel kasir 1 (Cetak Struk), sama dengan B4.
- **Kontras dari piksel nyata** (`.playwright-mcp/b5-kontras.js`; teks dibuat transparan, layar difoto, piksel latar terburuk per kotak teks): 0 gagal dari 97, 97, dan 98 teks.

| Teks | Kontras terendah |
| --- | --- |
| Kembalian di panel (`--hd-daun`) | 5,93 |
| DIBATALKAN dan alasan (`--hd-segel`) | 6,62 |
| Tanggal, rincian, label (`--hd-tinta-redup`) | 10,46 |
| Teks utama dan angka (`--hd-tinta`) | 14,94 |

- **Bundel** (manifest Vite, penutupan impor per halaman, gzip; nama hash disamakan):
  - 36 halaman lain: mentah +0 byte, gzip +0 byte;
  - `kasir/index`: +13.022 byte mentah, +4.083 byte gzip (+1,8%);
  - `kasir/struk`: +12.465 byte mentah, +4.143 byte gzip (+2,1%).
  - Sebagian besar dari teks CSS gulungan (7.407 byte mentah) yang disisipkan ke chunk JS.

**Tangkapan layar** (tidak di-commit)

- `.playwright-mcp/b5/cetak/{sebelum,sesudah}-{struk-normal,struk-void,struk-panjang,kasir}.png`: emulasi cetak.
- `.playwright-mcp/b5/matriks/{1920x1080,1366x768,390x844}-…png` (29 berkas):
  - `struk-normal`, `struk-panjang`, `struk-void`, `struk-membuka`, `struk-gerak-dikurangi`, `struk-cetak`;
  - `kasir-panel`, `kasir-modal`, `kasir-modal-bawah`;
  - `1366x768-kasir-panel-gerak-dikurangi`, `390x844-kasir-ringkas`.

**Data uji**

- Tidak ada penjualan uji baru: semua pembayaran di uji kasir dipalsukan dengan `page.route` (respons palsu `INV-20261207-0099`, id 999001), jadi tidak ada permintaan yang sampai ke server.
- Penjualan #9 `INV-20261202-0001` sudah di-void sejak 3 Des 2026 lewat `VoidSale` dan tampil DIBATALKAN.
- Stok akhir produk yang tersentuh (dibaca lewat `/api/v1/kasir`): Air mineral 600 ml (id 9) **57**, Biskuit kelapa (id 15) **22**. Tidak berubah selama bagian 2.

**Keputusan yang saya ambil sendiri**

- **Dua salinan struk:** gulungan hanya di layar, `#struk` kertas biasa hanya saat cetak. Dengan begitu hasil cetak sama persis dengan sebelumnya.
- **CSS gulungan disisipkan** lewat `?raw` dan `<style href precedence>` React, bukan berkas CSS baru. Berkas CSS baru menambah peta muat di chunk utama, sehingga semua halaman membesar sekitar 29 byte. Akibatnya:
  - token HD-2D ditulis ulang di `.hd-gulungan`, dengan tes yang memastikan nilainya sama dengan `tokens.ts` dan `hd2d.css`;
  - urutan lapisan Tailwind dinyatakan di awal berkas, karena `<style>` React dipasang sebelum `app.css`.
- **Modal kasir memakai Radix Dialog langsung**, bukan `HdModal`. Memakai `HdModal` membuat rolldown memecah ulang chunk `hd2d-lab` (+32/88 byte).
- **"Lihat struk" di panel kasir membuka modal**, tidak lagi pindah ke halaman struk. Kasir tetap di halaman kasir, dan transaksi berikutnya bisa langsung dipindai.
- **Halaman struk dari Riwayat** tetap di kerangka piksel terang dengan tombol pikselnya; hanya struknya yang menjadi gulungan.
- Di HP, gulungan ringkas di lembar keranjang sudah terbuka saat lembar dibuka (animasinya berjalan saat lembar masih tertutup).

**Butir terbuka**

- `@page { size: 80mm auto }` tidak sah dan diabaikan Chrome; ukuran kertas mengikuti printer. Dibiarkan agar hasil cetak tidak berubah. Perlu diputuskan bila printer thermal sungguhan dipakai.
- Halaman struk dan Riwayat masih memakai kerangka piksel terang, belum HD-2D.
- Di 900×700, daftar barang kasir hanya memperlihatkan sekitar 2 baris (dari bagian 1).

**Pemeriksaan bagian 2**

- Pest 627 lulus, Vitest 520 lulus (488 + 32 baru di `struk.test.ts`), Pint lulus, tsc bersih, lint `resources/js` bersih, format `vp fmt --check` bersih, build berhasil, dan semua berkas LF.

---

## Tahap HD-2D B4: Halaman kasir utama bergaya HD-2D (2–3 Des 2026)

Status: **selesai, di-commit, dan di-push** ke `origin/feature/hd2d-ui`. Hanya lapisan tampilan yang berubah. Action, database, API, dan aturan uang, stok, simpanan, anggota, dan shift tidak disentuh; penjualan, void, anggota, dan shift tetap lewat jalur API yang sudah ada. Tidak ada paket baru, aset baru, atau pemanggilan Higgsfield.

### Yang dibuat

- **B4a `4236bf8`, kerangka dan bilah atas:**
  - `pages/kasir/index.tsx`: adegan `HdSceneBackdrop` (B2b, tidak diubah) sebagai latar penuh dan panel kerja di kanan. Tanpa WebGL: `latar/konsep-senja.png` di atas gradien.
  - `kasir/top-bar.tsx`: status shift, nama kasir, jam WITA, serta level dan XP hiasan (10 XP per penjualan shift, dihitung dari `sales_count`, tidak disimpan).
  - Jam dipindah ke `hooks/use-now.ts`, dipakai bilah atas dan header samping yang lama.
  - `kasir/open-shift.tsx`: buka shift di panel bila shift belum ada.
- **B4b `bfbe46f`, daftar barang dan keranjang:**
  - `kasir/product-list.tsx`: ikon HD-2D bila nama cocok, lalu gambar unggahan, lalu peti. Ada lencana stok; baris stok habis `aria-disabled`.
  - `kasir/cart.tsx` dengan plus dan minus, serta `kasir/member-field.tsx`.
  - `HdListRow` mendapat prop `detail` (satuan dan SKU), dan `hd2d.css` mendapat `.hd-baris__detail`.
- **B4c `821185a`, bayar di halaman:**
  - Uang diterima, Pas, dan Proses ada di panel yang sama; tidak ada perpindahan ke halaman struk.
  - `kasir/receipt.tsx`: panel struk (nota, kembalian, Cetak). Kertas cetaknya `pos/receipt-paper.tsx`, juga dipakai `kasir/struk.tsx`.
  - `kasir/confirm-dialog.tsx`: dialog batal JRPG dengan potret penjaga. Bisa dipakai dengan panah, Enter, dan Esc.
  - Stok habis memunculkan kalimat merah penjaga.
  - F8 menuju uang diterima; Esc kembali ke kolom pindai.
- **B4d `6a56c50`, efek adegan (`kasir/effects.tsx`):**
  - `item.scanned`: kilau di lapak, lalu ikon barang terbang ke keranjang.
  - `sale.completed`: `scene.flash()`, `scene.reactToCheckout()`, 8 koin ke kotak XP, dan "+10 XP".
  - Dibuat dengan DOM + WAAPI, hanya transform dan opacity, `pointer-events: none`, dan selesai < 1,3 detik. Mati saat gerak dikurangi.
- **B4e `bcdace6`, layar kecil (< 768 px):**
  - Adegan pendek di atas, dan panel selebar layar.
  - Keranjang menjadi bilah di dasar (judul, jumlah, total, tombol Bayar).
  - Bayar atau F8 membuka lembar bawah berisi keranjang dan pembayaran, lalu memfokus uang diterima. Esc atau Tutup menutupnya.
  - Sehabis bayar, struk ringkas tetap terlihat di bilah.
- **`d237be0`, efek sesudah cat:**
  - Efek dimulai sesudah perubahan keranjang tampil di layar.
  - Efek yang tertunda lebih dari 500 ms dibuang, misalnya bila tab tersembunyi.
  - Semua efek dibatalkan saat keluar dari halaman.
- **Hasil transaksi tidak bergantung pada efek:** bayar, stok habis, dan batal selalu tampil di panel atau dialog dan diumumkan lewat `aria-live`.
- Logika tampilan ada di `components/hd2d/kasir-logic.ts` (dites di `kasir.test.ts`), dan CSS di `resources/css/hd2d-kasir.css`, yang hanya dimuat halaman kasir.

### Jumlah klik dan tombol (pindai atau pilih, tambah, bayar, cetak)

| Alur | Sebelum B4 | Sesudah B4 |
| --- | --- | --- |
| Mouse, desktop, tanpa cetak | 4 (barang, Pas, Proses, Transaksi Baru di halaman struk) | **3** (barang, Pas, Proses) |
| Mouse, desktop, dengan cetak | 5 (+ Cetak) | **4** (+ Cetak) |
| Mouse, HP 390 px | 4 / 5 | **4 / 5** (+1 tap Bayar untuk membuka lembar, −1 Transaksi Baru) |
| Papan ketik | pindai + Enter, 18× Tab ke uang diterima, ketik, Enter | **pindai + Enter, F8, ketik + Enter** (tanpa Tab); Ctrl+P mencetak |

Pintasan lama tetap bekerja.

### Pengukuran (Playwright, Intel UHD lewat ANGLE D3D11)

- **FPS di 1366×768:** 27,6 saat diam dan 27,5 saat panel dipakai (klik barang tiap 140 ms). Draw call 118 per bingkai di keduanya; batas loop 30.
- **Klik → keranjang berubah:** p50 1,6 ms, p90 1,9–2,5 ms. Sebelum B4: 1,4 / 1,9.
- **Klik → bingkai berikutnya dicat:**
  - dengan adegan: p50 5,1 ms, p90 7,7 ms;
  - gerak dikurangi: 2,8–2,9 ms;
  - sebelum B4: 2,7 / 3,1, di halaman tanpa adegan;
  - Event Timing: semua klik ≤ 24 ms.
- **Lepas sumber daya (20× kasir → Riwayat → kasir):**
  - 42 dari 42 konteks WebGL dilepas, dan tidak ada kanvas tersisa;
  - heap sesudah GC 11,3 MB, dibanding 8,6 MB saat pertama di Riwayat (+2,7 MB; B3 +1,0).
- **Bundel (gzip `-9`, muat awal per halaman, dibanding sebelum B4):**
  - kasir 210,6 → 228,3 KB (+17,7). Potongan kasir 45,0 KB mentah / 15,8 KB gzip; CSS kasir 15,6 / 3,8 KB gzip;
  - struk +0,74 KB (kertas cetak bersama);
  - `/hd2d-lab` +0,5 KB, dan halaman lain +0,13–0,31 KB karena potongan bersama dipecah ulang;
  - three.js tetap hanya lewat `import()`, dan hanya bila WebGL2 ada.

### Kontras dari piksel nyata

Teks dibuat transparan, layar difoto 3×, lalu tiap kotak teks dibandingkan dengan piksel latar terburuk di bawahnya. Alatnya: `.playwright-mcp/b4-kontras.js`; bayar memakai respons palsu. Tidak ada teks aktif di bawah 4,5:1 di ketiga ukuran.

| Teks (terburuk) | 1920×1080 | 1366×768 | 390×844 |
| --- | --- | --- | --- |
| Teks contoh kolom (pindai, anggota, uang) | 5,29 | 5,27 | 5,33 |
| Kalimat merah penjaga (stok habis) | 6,49 | 6,34 | 6,71 |
| Kalimat krem penjaga (barang ditambah) | 15,30 | 14,94 | 15,82 |
| Kalimat hijau penjaga (struk) | 10,87 | 10,61 | 11,24 |
| Opsi dialog batal | 6,87 | 6,87 | 6,87 |
| Teks lain | ≥ 5,65 | ≥ 5,76 | ≥ 5,65 |

Lencana "Habis" (±2,2) dan keterangan baris stok habis (±2,5) ada di baris nonaktif (`aria-disabled`), yang dikecualikan WCAG.

### Tangkapan layar (`.playwright-mcp/b4/`, tidak di-commit)

- **Tiga ukuran:** `desktop-1920x1080-*`, `laptop-1366x768-*`, `hp-390x844-*`.
- **Delapan keadaan di tiap ukuran:** `1-kosong`, `2-terisi`, `3-habis` (Keripik stok 0), `4-batal`, `5-bayar-struk`, `6-shift-tutup`, `7-gerak-dikurangi`, `8-tanpa-webgl`.
- **Tambahan:**
  - `5a-bayar-efek` (desktop dan laptop);
  - `2b-terisi-terbuka` dan `5b-bayar-struk-terbuka` (HP, lembar keranjang terbuka).

### Pemeriksaan

- **Pest 627 lulus.** Tidak ada tes PHP baru atau yang diubah, karena server tidak berubah.
- **Vitest 478 lulus:** 437 lama + 41 baru di `kasir.test.ts`. **Tidak ada tes lama yang diubah.**
- tsc bersih, Pint lulus, build berhasil, dan format bersih.
- Lint `resources/js` bersih. Peringatan lint hanya ada di skrip ukur `.playwright-mcp/`, yang tidak di-commit.
- Semua berkas LF.

### Keputusan yang saya ambil sendiri

- **"Batalkan transaksi" di kasir mengosongkan keranjang yang belum dibayar**, lewat dialog JRPG. Void penjualan yang sudah selesai tetap di Riwayat (admin), lewat jalur lama.
- **Sehabis bayar tidak pindah ke halaman struk.** Panel struk tampil di tempat, sehingga klik "Transaksi Baru" hilang. Halaman `/kasir/struk/{id}` tetap ada dan memakai kertas cetak yang sama.
- **Efek koin dan XP dibuat baru sebagai lapisan DOM**, karena belum ada efek seperti itu di demo. Level dan XP hanya hiasan.
- **Di HP, keranjang menjadi bilah dengan lembar bawah**, agar total selalu terlihat. Bayar/F8 membuka lembar dan langsung memfokus uang diterima.
- **Komponen kasir lama tidak dihapus** (`product-grid`, `cart-panel`, `cashier-balloon`, `member-picker`), karena menghapus berkas perlu izin. Tidak ada lagi yang memakainya.
- Tidak ada tombol Efek/Suara dan tidak ada audio.

### Butir terbuka

- ~~Penjualan nyata #9 `INV-20261202-0001` (Rp 12.500, air mineral botol + biskuit kelapa, shift #2) di database dev~~: **sudah di-void** atas persetujuan pemilik (3 Des 2026).
  - Penjualan ini tercipta saat satu uji bayar lolos dari mock. Mock kini membatalkan permintaan bila gagal, dan jalan-jalan sesudahnya tidak menambah penjualan.
  - Void lewat `VoidSale` (jalur yang sama dengan API), sebagai admin, dengan alasan "Penjualan uji Playwright Tahap B4…".
  - Tercatat: pembatalan #2, mutasi pembalik `sale_void` #39 (produk 9, stok 56 → 57) dan #40 (produk 15, 21 → 22), serta log `sale.voided` #75.
  - Penjualan #9 sendiri tidak diubah.
- **Heap +2,7 MB setelah 20× keluar-masuk** (B3 +1,0). Konteks WebGL semuanya dilepas; kemungkinan cache riwayat Inertia, belum dipastikan.
- **Klik → cat 5,1 ms dengan adegan**, dibanding 2,7 sebelum B4. Selisihnya dari kerja render per bingkai, dan masih jauh di bawah satu bingkai.
- **Di HP ada satu tap tambahan (Bayar)** untuk membuka lembar keranjang. Jumlahnya impas karena "Transaksi Baru" hilang.
- **Petunjuk pintasan papan ketik disembunyikan di layar pendek**, agar keranjang dan total tetap terlihat.
- **Lebar 768–1023 px:** lapak di adegan sebagian tertutup panel.
- **Uji bayar di Playwright memakai respons palsu**, sehingga data tidak berubah. Jalur bayar nyata dicakup tes Pest yang sudah ada.
- **FPS di perangkat pemilik belum diukur.**

### Aset

Tidak ada aset baru. Halaman kasir memakai:

- ikon `ikon/*.png`;
- `properti/peti.png` sebagai ikon cadangan;
- `latar/konsep-senja.png` sebagai latar tanpa WebGL;
- potret penjaga (zombie) yang sudah ada.

Koin dan kilau digambar dengan CSS. Tidak ada usulan Higgsfield.

### Saran untuk tahap berikutnya

- Halaman berikutnya yang bergaya HD-2D: Sonnet atau Opus, upaya tinggi.

---

## Tahap HD-2D B3b: Tiga perbaikan kecil setelah B3 (2 Des 2026)

Status: **selesai, di-commit, dan di-push** ke `origin/feature/hd2d-ui` (`161ac23`, lalu commit tambahan untuk tepi bilah kemajuan). Kode login, desain halaman, dan tes yang sudah ada tidak diubah. Tidak ada paket baru dan tidak ada pemanggilan Higgsfield.

### 1. Pesan galat auth berbahasa Indonesia

- **`lang/id/auth.php` (baru):** `failed`, `password`, `throttle`. Kuncinya sama persis dengan bawaan Laravel (dites).
- **`lang/id/passwords.php` (baru):** `reset`, `sent`, `throttled`, `token`, `user`, dipakai lupa dan atur ulang kata sandi.
- **`lang/id.json` (baru):** teks yang dipanggil Fortify dan laravel/passkeys lewat `__('...')`, yaitu sandi salah, kode 2FA, kode pemulihan, dan delapan pesan passkey. Juga judul halaman 429 `"Too Many Requests"` → "Terlalu banyak percobaan".
- **`lang/id/validation.php` sudah ada dan lengkap** (137 kunci, sama dengan bawaan Laravel), jadi tidak diubah.
- **`APP_LOCALE=id`** sudah berlaku di `.env`, `.env.example`, dan `phpunit.xml`; tidak ada yang diubah.
- **Batas percobaan login, dua jalur:**
  - Aplikasi ini memakai `fortify.limiters.login = 'login'`, jadi rute login dijaga middleware `throttle:login`. Saat batas tercapai, server mengirim halaman 429 (tampil di modal Inertia), yang judulnya kini berbahasa Indonesia.
  - `auth.throttle` ("Terlalu banyak percobaan masuk. Coba lagi dalam :seconds detik.") dipakai Fortify bila batas dihitung di pipeline login. Kuncinya diterjemahkan dan dites lewat kode Fortify yang asli.
- **Tes baru `tests/Feature/Auth/AuthTranslationTest.php` (7):**
  - locale `id`;
  - login salah → pesan Indonesia;
  - halaman 429 `throttle:login` berbahasa Indonesia;
  - pesan `auth.throttle` dari pipeline Fortify;
  - lupa kata sandi dengan email tak dikenal;
  - teks Fortify dan passkey dari `id.json`;
  - kunci `auth` dan `passwords` lengkap.

### 2. Gerak dikurangi: adegan benar-benar diam

- **`hd2d/scene/render-loop.ts` (baru), `RenderLoop`:**
  - Saat `prefers-reduced-motion` aktif, loop berjalan sampai satu bingkai penuh benar-benar tergambar (bayangan, pantulan genangan, dan post-processing ikut di bingkai itu), lalu berhenti.
  - Bingkai yang dilewati karena adegan tidak terlihat tidak dihitung.
  - Ukuran berubah → tepat satu bingkai lagi, lalu diam. `setSize` mengosongkan kanvas, jadi bingkai ini wajib.
  - Gerak dikurangi dimatikan → loop berjalan terus lagi; dinyalakan → satu bingkai lagi, lalu berhenti.
  - `dispose()` dan konteks hilang menghentikan loop untuk selamanya; perubahan ukuran atau gerak sesudahnya diabaikan.
- **`hd2d-scene.ts`** memakai `RenderLoop` menggantikan pegangan `startLoop` langsung.
  - Aturan gerak yang lama tetap: tanpa parallax, partikel, kedip, dan napas, dan Greepy duduk. Kamera tetap di posisi dasar.
  - `getStats()` menambah `loopRunning`.
- **Tes baru `hd2d/scene/render-loop.test.ts` (13):** gerak normal, gerak dikurangi, perubahan ukuran, gerak dinyalakan dan dimatikan, serta `dispose()`, termasuk dispose dari dalam langkah loop.
- **Diukur di browser** (`/login`, Playwright, draw call WebGL dihitung):
  - gerak dikurangi: setelah adegan siap, 2 detik tanpa draw call baru;
  - jendela 1280 → 1000 px: satu bingkai (137 draw call), lalu diam lagi, dan gambar tetap utuh (`b3b-reduce-1000.png`);
  - gerak dinyalakan lewat emulasi: loop jalan lagi; dimatikan: berhenti lagi;
  - pindah ke lupa kata sandi: 2 dari 2 konteks WebGL dilepas, tidak ada kanvas tersisa;
  - gerak normal: draw call terus bertambah, sama seperti sebelumnya.

### 3. Bilah kemajuan Inertia emas

- **`app.tsx`:** `progress.color` diganti dari `#4B5563` ke `HD_COLORS.emas` (`#e3c27a`, sama dengan `--hd-emas`; kecocokan TS dan CSS sudah dites di `hd2d.test.ts`). Berlaku untuk semua halaman.
- **Dicek di halaman non-HD-2D** (`/produk` → `/penerimaan-barang`, permintaan Inertia diperlambat):
  - bilah 2 px dan pendarnya emas (`rgb(227, 194, 122)`);
  - tata letak tidak berubah (`b3b-progress-produk.png`).
- **Tambahan (diminta pemilik):** emas saja samar di latar krem (±1,5:1), jadi `app.css` menambah tepi emas gelap 1 px di bawah bilah (`#nprogress .bar { box-shadow: 0 1px 0 #85672f }`).
  - Tinggi bilah tetap 2 px; tepi digambar di bawahnya.
  - `#85672f` adalah langkah lebih gelap dari emas dan emas tua HD-2D (rona sama, ±40°). Tidak ada di palet 24 warna; dipakai hanya untuk tepi ini.
  - `--hd-emas-tua` (`#b8954f`) tidak dipakai karena di latar krem hanya 2,5:1.
- **Kontras diukur ulang dari piksel nyata** (tangkapan sebelum dan sesaat sesudah klik, permintaan Inertia diperlambat 3 detik, 1280×800). Nilai terburuk per wilayah:

| Halaman (latar di bawah bilah) | Emas vs latar | Tepi vs latar | Yang terlihat |
| --- | --- | --- | --- |
| `/produk`, kiri (`#f7f1e3`) | 1,52 | **4,69** | 4,69 |
| `/produk`, isi (`#fdf8f0`) | 1,62 | **4,99** | 4,99 |
| `/forgot-password` (`#f7f1e3`) | 1,52 | **4,69** | 4,69 |
| Beranda, diorama (`#1d1722`) | **9,38** | 3,04 | 9,38 |
| `/login`, langit senja HD-2D (`#5c3f63`) | **4,03** | 1,32 | 4,03 |

  - Di setiap latar, minimal satu dari dua garis ≥ 4,0:1 (syarat WCAG objek non-teks 3:1).
  - Beranda siang tidak bisa diukur langsung: diorama mengikuti jam toko WITA, dan saat diukur sedang malam. Latar siang (`langit`, `lampu`, `sorotan`) dicek di tes: tepi ≥ 3,25:1.
- **Tes baru `components/hd2d/progress-bar.test.ts` (5):**
  - warna dari `HD_COLORS.emas` di `app.tsx`;
  - aturan tepi ada dan tidak mengubah tinggi;
  - tepi ≥ 3:1 di latar terang (krem, sorotan, dinding, lampu, langit, putih);
  - emas ≥ 3:1 di latar gelap (kayu, tinta, malam, panel HD-2D);
  - tepi terbedakan dari emas.
- Tangkapan: `b3b-progress-tepi-krem.png`.

### Pemeriksaan

- **Pest 627 lulus** (620 + 7 baru). `AuthenticationTest` dan `LoginPageTest` tidak diubah.
- **Vitest 437 lulus** (419 + 13 + 5 baru).
- tsc bersih, Pint lulus, build berhasil, dan format bersih.
- Lint `resources/js` bersih. Lint seluruh repo hanya menampilkan dua peringatan lama di `docs/referensi-karakter/alat/`.
- Semua berkas LF.

### Butir yang sudah diputuskan pemilik

- **Pesan batas percobaan login tetap halaman 429** di modal Inertia, tidak dipindah ke dialog penjaga toko.
- **Bilah kemajuan samar di latar krem:** diperbaiki dengan tepi emas gelap 1 px (lihat butir 3).
- **Kilatan transaksi (`flash()`) tidak tampil saat gerak dikurangi**, dan itu diterima. Di B4, hasil transaksi wajib tampil lewat panel dan `aria-live` (lihat aturan pemilik di atas).

### Keputusan yang saya ambil sendiri

- **Bingkai diam juga digambar ulang saat mutu atau post-processing diganti dari lab** (`setQuality`, `setTier`, `setPostSwitches`). Tanpa ini, tombol lab tidak terlihat berpengaruh saat gerak dikurangi. Di halaman login, ini hanya menambah satu bingkai saat adegan dipasang.
- **`lang/id/pagination.php` tidak ditambahkan:** tidak diminta, dan halaman tabel memakai teks sendiri.

### Saran untuk tahap berikutnya

- B4 (kasir utama HD-2D): Sonnet atau Opus, upaya tinggi.

---

## Tahap HD-2D B3: Halaman login bergaya HD-2D (2 Des 2026)

Status: **selesai, di-commit, dan di-push** ke `origin/feature/hd2d-ui`. Hanya lapisan tampilan yang berubah. Logika login, validasi, form Inertia, batas percobaan, pengalihan, dan pesan galat server tetap. Tidak ada paket baru, aset baru, atau pemanggilan Higgsfield.

### Yang dibuat

- **`pages/auth/login.tsx`** (ditulis ulang, hanya tampilan):
  - tetap memakai `<Form {...store.form()} resetOnSuccess={['password']}>`, nama dan id isian (`email`, `password`, `remember`), `PasskeyVerify`, tautan lupa kata sandi, prop `status`, `disabled={processing}`, dan `data-test="login-button"`;
  - layar penuh tanpa tata letak auth bawaan (`layout = (page) => page`, sama seperti lab).
- **Latar:** `HdSceneBackdrop` (B2b) dipakai tanpa diubah: toko senja, lampu menyala, genangan memantulkan langit, tetesan sehabis hujan, mutu otomatis tingkat 0–4.
  - Bila WebGL tidak ada, gagal, hilang, atau terlalu lambat, halaman login menampilkan `konsep-senja.png` (aset Tahap A) di atas latar gradien. three.js tidak diunduh sama sekali bila WebGL2 tidak tersedia.
- **Panel kanan** (`HdPanel`):
  - judul nama toko (`config('app.name')`) dengan huruf Cinzel berpendar emas;
  - `HdInput` Email dan Kata sandi, dengan label terhubung; tombol lihat sandi memakai `aria-pressed`;
  - centang "Ingat saya" bergaya berlian dan tautan "Lupa kata sandi?";
  - `HdButton` besar dengan efek tekan lebih dalam. Saat memuat tombol tetap emas, ditambah putaran dan teks "Memeriksa…";
  - tombol passkey diberi gaya tombol sekunder B1 hanya lewat CSS, tanpa mengubah komponennya.
- **Galat sebagai dialog JRPG:** `HdShopkeeperDialog` (zombie) selalu terpasang. Isinya:
  - sapaan saat halaman dibuka;
  - "Sebentar, kuperiksa dulu…" saat memuat;
  - galat server apa adanya, berwarna merah;
  - status sesi, berwarna hijau.

  Karena selalu terpasang, wilayah `aria-live`-nya pasti mengumumkan setiap perubahan. Isian yang salah mendapat `aria-invalid`, `aria-describedby` ke teks galat, dan garis merah.
- **Animasi masuk 1,1 detik** (paling lama 1,2 detik): tirai gelap memudar, panel bergeser masuk, judul berpendar, lalu dialog muncul.
  - Tombol papan ketik atau klik apa pun melewatinya, dan ketikan pertama tetap masuk ke isian.
  - Saat gerak dikurangi: tidak ada animasi masuk, putaran, atau transisi. Adegan statis (tanpa partikel, Greepy duduk) lewat aturan adegan yang sudah ada.
- **Tata letak:**
  - mulai lebar 1024 px: adegan penuh, panel 420 px di kanan. Greepy berlari di kiri bawah dan zombie di tengah, jadi tidak tertutup (dihitung dengan `projectNdc` dan dites);
  - di bawah 1024 px: adegan di atas (28svh), lalu dialog, lalu panel. Dialog sengaja di atas form agar galat langsung terlihat di HP tanpa menggulir.
- **Berkas baru:**
  - `components/hd2d/login-logic.ts`: urutan animasi, kalimat dialog, ukuran panel;
  - `components/hd2d/use-login-intro.ts`;
  - `css/hd2d-login.css`: hanya dimuat halaman login, sehingga `hd2d.css` dan CSS halaman lain tidak bertambah;
  - `components/hd2d/login.test.ts`;
  - `tests/Feature/Auth/LoginPageTest.php`.
- **Setelah login berhasil:** pengalihan tetap seperti sebelumnya (ke Beranda), karena B4 belum ada. Ini sudah dicoba di browser, termasuk kuki "Ingat saya".

### Pengukuran (Playwright, Intel UHD lewat ANGLE D3D11, konsol bersih)

- **FPS per tingkat mutu.** Adegan yang sama dipaksa ke tiap tingkat di `/hd2d-scene-lab?tingkat=N`, karena halaman login sengaja tidak punya tombol lab:

| Tingkat | 1366×768: FPS, CPU p50/p90, draw call | 1920×1080: FPS, CPU p50/p90, draw call |
| --- | --- | --- |
| 0 penuh | 27,1 · 1,2/2,2 ms · 99 | 27,4 · 0,8/1,7 ms · 99 |
| 1 tanpa riak | 27,1 · 1,2/2,2 ms · 98 | 27,0 · 1,2/2,4 ms · 98 |
| 2 genangan statis | 27,2 · 1,1/1,9 ms · 98 | 27,3 · 1,2/1,7 ms · 98 |
| 3 tetesan separuh | 27,3 · 1,2/1,9 ms · 98 | 27,3 · 0,8/1,7 ms · 98 |
| 4 tanpa post/bayangan | 27,4 · 0,9/1,3 ms · 80 | 27,2 · 0,8/1,5 ms · 80 |

- **FPS halaman login sendiri** (mutu otomatis, dihitung dari bingkai yang memuat draw call, 8 detik):
  - 27,5 di 1366×768, 1920×1080, dan 390×844;
  - 27,1 saat gerak dikurangi (adegan statis tetapi tetap digambar);
  - batas loop 30 FPS.
- **Lepas sumber daya** (20× bolak-balik login → lupa kata sandi → kembali, navigasi Inertia):
  - 42 konteks WebGL dibuat dan 42 dilepas (cek dukungan dan adegan);
  - setelah keluar dari login tidak ada kanvas tersisa;
  - heap JS sesudah GC: 7,9 MB → 11,0 MB (10×) → 11,3 MB (20×) → 8,9 MB setelah keluar.
- **Bundle (gzip `-9`, dibanding build sebelum B3):**
  - potongan login 5,6 KB (2,3 KB gzip) dan CSS login 6,1 KB (1,9 KB gzip);
  - total muat awal login +10,6 KB gzip (komponen B1, latar, dialog, potret);
  - three.js dan adegan hanya lewat `import()`: 626 KB mentah / 159 KB gzip, dan hanya bila WebGL2 ada.
- **Bundle halaman lain:**
  - semua halaman aplikasi sama atau lebih kecil dalam gzip;
  - `app.css` −0,2 KB, karena utilitas Tailwind login lama hilang;
  - entri `app.js` +79 B mentah (daftar preload login bertambah), gzip sama;
  - `confirm-password` dan `reset-password` +178 B mentah tetapi −0,3 KB gzip, karena `PasswordInput` pindah ke potongannya sendiri;
  - **pengecualian:** dua lab admin naik karena potongan bersama dengan login dipecah ulang: `/hd2d-lab` +0,15 KB gzip dan `/hd2d-scene-lab` +0,5 KB gzip.
- **Kontras dari piksel nyata.** Adegan difoto 3× tanpa panel, lalu lapisan panel, kolom, atau dialog digabungkan di atas tiap piksel di bawah setiap teks. Yang dicatat nilai terburuk:

| Teks | 1366×768 | 1920×1080 | 390×844 |
| --- | --- | --- | --- |
| Judul emas | 9,61 | 8,75 | 10,72 |
| Keterangan, label, "ATAU" | ≥ 6,02 | ≥ 6,18 | ≥ 8,35 |
| Isi kolom / teks contoh kolom | 15,38 / 5,09 | 15,39 / 5,12 | 16,32 / 5,37 |
| "Ingat saya" / "Lupa kata sandi?" | 12,79 / 9,12 | 12,43 / 9,18 | 15,83 / 11,25 |
| Tombol Masuk / passkey | 8,61 / 15,10 | 8,61 / 15,36 | 8,61 / 15,88 |
| Dialog: nama / galat merah | 10,58 / 6,43 | 10,98 / 6,32 | 11,22 / 6,70 |

  Di bawah panel 1366 ada piksel hampir putih (luminansi 0,997, halo lampu), tetapi semua teks tetap ≥ 4,5:1.
- **Papan ketik:**
  - urutan Tab: email → kata sandi → lihat sandi → Ingat saya → Lupa kata sandi? → Masuk → passkey;
  - semua punya garis fokus emas 2 px (isian: bingkai kolom emas);
  - Enter mengirim form, termasuk saat latar cadangan.

### Tangkapan layar (`.playwright-mcp/b3/`, tidak di-commit)

- **Desktop 1920×1080:** `desktop-1920x1080-{1-normal,2-galat,3-memuat,4-gerak-dikurangi}.png`.
- **Laptop 1366×768:**
  - `laptop-1366x768-{1-normal,2-galat,3-memuat,4-gerak-dikurangi}.png`;
  - tambahan `0-animasi-masuk`, `5-cadangan-tanpa-webgl`, `6-fokus-keyboard`.
- **HP 390×844 (halaman penuh):** `hp-390x844-{1-normal,2-galat,3-memuat,4-gerak-dikurangi}.png`.
- **HP lain:** `hp-360x640-1-normal.png` dan `hp-480x854-1-normal.png`. Tidak ada gulir mendatar di 360, 390, dan 480.

### Pemeriksaan

- **Pest 620 lulus.** `AuthenticationTest` dan tes auth lain tidak diubah. Tes baru `LoginPageTest` (5):
  - komponen dan props sama;
  - status sesi diteruskan;
  - kredensial salah mengembalikan galat `auth.failed` di email;
  - isian kosong ditolak;
  - `remember` menyimpan kuki ingat.
- **Vitest 419 lulus.** Tes baru `login.test.ts` (18):
  - animasi ≤ 1,2 detik dan nilai CSS sama dengan TS;
  - animasi mati saat gerak dikurangi;
  - urutan kalimat dialog;
  - ukuran panel sama dengan CSS;
  - Greepy dan zombie tidak tertutup panel di 6 ukuran layar;
  - kontras warna khusus login;
  - nama isian dan penanda tes tetap;
  - three tidak diimpor langsung.
- tsc bersih, Pint lulus, build berhasil, lint hanya dua peringatan lama di `docs/referensi-karakter/alat/`, format bersih, dan semua berkas LF.

### Keputusan yang saya ambil sendiri

- **Label "Email", bukan "nama pengguna":** Fortify login dengan email, dan nama isian tidak boleh berubah.
- **Passkey tetap ada** karena fitur ini aktif di Fortify. Letaknya di bawah tombol Masuk, setelah "atau".
- **Tidak ada layar "klik untuk memulai"** (catatan B3–B6 lama). Spesifikasi B3 meminta animasi masuk ≤ 1,2 detik yang bisa dilewati; judul tetap berpendar.
- **Dialog penjaga selalu tampil** (dengan sapaan), agar pengumuman `aria-live` andal. Di HP dialog berada di atas form.
- **Urutan tab:** `tabIndex` positif dari form lama dibuang, sehingga urutan mengikuti DOM. Tombol lihat sandi sekarang bisa difokus (dulu `tabIndex=-1`).
- **Latar cadangan:** gambar diatur oleh halaman login, bukan dengan menambah prop ke `HdSceneBackdrop`, sehingga komponen B1/B2 dan lab tidak berubah.
- **Tidak perlu concept art baru untuk judul:** Cinzel dengan pendar emas sudah cukup, jadi tidak ada usulan Higgsfield.

### Butir terbuka

- ~~Pesan galat server masih berbahasa Inggris~~: selesai di B3b (`lang/id/auth.php`, `passwords.php`, `id.json`).
- **Dua lab admin naik 0,15–0,5 KB gzip** karena pemecahan potongan bersama (lihat Bundle).
- ~~Saat gerak dikurangi, adegan tetap digambar ±27 FPS~~: selesai di B3b (loop berhenti setelah satu bingkai penuh).
- **Di HP, potongan adegan sempit:** zombie dan lapak terlihat, tetapi Greepy (di kiri) keluar bingkai.
- ~~Bilah kemajuan Inertia masih abu-abu~~: emas sejak B3b.
- **FPS di perangkat pemilik belum diukur** (angka di atas dari Intel UHD lewat Playwright).

### Saran untuk tahap berikutnya

- B4 (kasir utama HD-2D, termasuk transisi dari login ke kasir): Sonnet atau Opus, upaya tinggi.

---

## Tahap Z: Penyeragaman zona waktu ke WITA (2 Des 2026)

Status: **selesai, di-commit, dan di-push** ke `origin/feature/hd2d-ui`. Ini bukan tahap desain: tampilan tidak berubah, hanya perilaku waktu. Logika bisnis lain, aturan harga, dan struktur database tidak disentuh. Tidak ada paket baru, migration, atau pemanggilan Higgsfield.

### Temuan audit (sebelum diubah)

| Berkas | Perilaku sebelumnya | Perilaku sekarang |
| --- | --- | --- |
| `config/app.php` `display_timezone` | Bawaan `Asia/Jakarta` (WIB); `.env` tidak mengisinya | Bawaan `Asia/Makassar`; `.env.example` berisi `APP_DISPLAY_TIMEZONE=Asia/Makassar` |
| `config/app.php` `timezone` | `UTC` (penyimpanan) | Tetap `UTC` |
| `CompleteSale` (nomor `INV-`), `PostSaving` (nomor `SP-`), `ReceiveStock` (nomor `BM-`) | Tanggal nomor dari WIB; 00.00–00.59 WITA masih tanggal kemarin | Tanggal WITA lewat `StoreTime::dateCode()` |
| `ReportPeriod` (laporan, riwayat `periode`, kartu Hari Ini, `ReportRequest`) | Batas hari WIB lalu dikonversi ke UTC | Batas hari WITA lalu dikonversi ke UTC |
| `PostSaving` bulan wajib, `CreateMember`/`ExitMember`, `MemberController` bulan wajib, `MemberFactory`, `DemoDataSeeder` | Tanggal/bulan WIB | Tanggal/bulan WITA |
| `OpenShift`, `CloseShift`, `VoidSale` | Hanya `now()` (UTC), tanpa batas hari | Tidak perlu diubah |
| `AdjustStock`, `ReceiveStock` (`occurred_at`) | Disimpan UTC | Tetap UTC |
| `StockReceiptController`, `StockReceiptRequest` (isian tanggal terima) | Isian dibaca sebagai WIB | Dibaca sebagai WITA |
| Controller API: `SaleController`, `Pos\PosController`, `Pos\ShiftController`, `StockMovementController`, `Inventory\StockOutController`, `Inventory\StockReceiptController`, `Members\SavingsController` | `Y-m-d H:i:s` tanpa offset, dalam WIB | ISO 8601 `+08:00` lewat `StoreTime::iso()` |
| `SalesReport` daftar penjualan batal (`sold_at`, `voided_at`) | Teks `d/m/Y H:i` WIB | ISO 8601 `+08:00`; CSV tetap `Y-m-d` dan `H:i` (WITA) |
| `lib/format.ts` `formatWaktu` | Mengambil angka dari teks, tanpa konversi zona | Mengonversi ISO ber-offset ke WITA; teks tanpa offset dianggap sudah WITA |
| Jam header (`app-sidebar-header.tsx`) | `Intl` tanpa `timeZone`, jadi jam komputer pengguna | `formatHeaderTanggal`/`formatHeaderJam` dari `lib/format` (WITA) |
| Siang/senja/malam diorama (`diorama/engine/clock.ts`) | `getHours()` jam komputer | `storeHour()` (WITA) |
| `pages/laporan/penjualan.tsx` | Menampilkan teks waktu dari server apa adanya | `formatWaktu` |
| MySQL | Zona sistem (WITA), tetapi semua nilai ditulis eksplisit dari PHP dalam UTC; hanya `failed_jobs.failed_at` memakai `CURRENT_TIMESTAMP` (bukan data bisnis) | Tidak diubah |

- Tidak ada formatter waktu lain di frontend. Header HD-2D memakai `app-sidebar-header.tsx`, dan berkas HD-2D tidak disentuh.

### Data lama (hanya dilaporkan, tidak diubah)

- **Diperiksa di database `kasir`:** baris yang dibuat antara 00.00 dan 00.59 WITA (16.00–16.59 UTC), yaitu satu-satunya jendela di mana tanggal WIB dan WITA berbeda.
- **Hasil: 0 baris terdampak** di `sales` (6), `sale_voids` (1), `savings_ledger` (25), `stock_entries` (1), `stock_movements` (32), `cash_shifts` (4), `members` (6), dan `activity_logs` (74). Tidak ada nomor nota, SP, atau BM lama yang tanggalnya salah.
- **Yang berubah hanya tampilan jam data lama.** Sekarang tampil WITA, satu jam lebih lambat dari tampilan WIB dulu; misalnya nota yang dulu tampil 17:11 kini 18:11. Nilai UTC di database tetap sama.

### Yang diubah

- **Satu sumber waktu:** `app/Support/StoreTime.php`, dengan `tz()`, `now()`, `local()`, `storage()`, `iso()`, `date()`, `dateCode()`, `parse()`, dan `dayRangeUtc()`. Semua `config('app.display_timezone')` yang tersebar diganti ke helper ini; `ReportPeriod` ikut memakainya.
- **Frontend:** `lib/format.ts` berisi `STORE_TIMEZONE`, `storeParts`, `storeHour`, `formatHeaderTanggal`, `formatHeaderJam`, dan `formatWaktu`. Nilai `STORE_TIMEZONE` dijaga sama dengan config oleh tes Pest.
- **Dokumen:**
  - `docs/api.md`: bagian "Zona waktu (Tahap Z)", berisi perubahan format dan daftar medan;
  - `docs/skema.md`: D7 dan catatan waktu;
  - `README.md`: catatan bahwa timezone aplikasi adalah `Asia/Makassar`.

### Pemeriksaan

- **Pest 615 lulus**, 3295 assertion (607 sebelumnya). Tes baru `tests/Feature/StoreTimeTest.php` (8 kasus) dengan waktu dibekukan:
  - 15.59 UTC (23.59 WITA), 16.00 UTC (tepat tengah malam WITA), dan 16.30 UTC (00.30 WITA): nomor `INV-` dan `SP-`, tanggal bergabung, laporan harian, dan riwayat "hari ini" mendapat tanggal WITA yang benar. Penyimpanan tetap UTC, dan API mengirim ISO `+08:00`.
  - Urutan nomor mulai dari 0001 lagi pada 00.00 WITA.
  - Batas rentang laporan: penjualan 00.10 WITA masuk tanggal itu, 23.59 WITA masuk tanggal sebelumnya; termasuk lewat `GET /laporan/penjualan` dengan rincian per hari dan batas kueri UTC.
  - Helper `StoreTime` dan kesamaan zona frontend dengan config.
  - Dengan `APP_DISPLAY_TIMEZONE=Asia/Jakarta`, kedelapan tes itu gagal, jadi tes benar-benar memeriksa zona.
- **Tes lama yang disesuaikan:**
  - format ISO di `StockApiTest`, `PosScreenApiTest`, dan `SaleHistoryApiTest`;
  - `BerandaTest` dan `SalesReportTest` sebelumnya memaksa `Asia/Jakarta`; sekarang memakai WITA.
- **Vitest 401 lulus.** Baru: `lib/format.test.ts` (konversi Z/`+08:00`/`+07:00`, batas 15.59/16.00/16.30 UTC, header, `storeHour`). `clock.test.ts` sekarang memakai jam ber-offset. Kedua berkas juga lulus dengan `TZ=UTC` dan `TZ=America/New_York`.
- tsc bersih, Pint lulus, build berhasil, lint hanya dua peringatan lama di `docs/`, tidak ada CRLF.
- **Browser (admin):**
  - riwayat penjualan dan laporan tampil sama formatnya (`01/12/2026 18:15`) dari ISO `+08:00`;
  - header "Rabu, 2 Desember 2026 09.58".

### Sengaja tidak disentuh

- Data lama di database (tidak ada yang terdampak; tidak dimigrasi).
- `config/app.php` `timezone` tetap `UTC`, dan nilai tersimpan tetap UTC.
- Struktur database, aturan harga, uang, stok, dan simpanan.
- Berkas HD-2D, tampilan, dan CSV laporan.
- Atribut `dateTime` pada `<time>` di header tetap ISO UTC (untuk mesin, tidak terlihat).

### Saran untuk tahap berikutnya

- Lanjut HD-2D B3–B6 (B4 tidak lagi menunggu WITA).

---

## Keputusan pemilik: zona waktu toko WITA (2 Des 2026)

- **Keputusan:** seluruh aplikasi memakai **WITA (Asia/Makassar, UTC+8)**. Waktu tetap disimpan dalam UTC di database.
- **Sudah dikerjakan di Tahap Z** (lihat di atas). Catatan di bawah ini adalah kondisi saat 11D.
- **Belum diubah di 11D.** Penyeragaman dikerjakan sebagai tahap kecil terpisah **sebelum B4**: jam header, format waktu di API, laporan, dan data tampilan.
- **Kondisi sekarang (dicatat saat 11D):**
  - **Penyimpanan:** UTC (`occurred_at`, `created_at`).
  - **Zona tampilan** (`config('app.display_timezone')`) = **WIB (Asia/Jakarta)**. Ini dipakai oleh:
    - waktu di semua jawaban API;
    - tanggal pada nomor SP (`SP-yyyymmdd-nnnn`) dan nomor nota;
    - batas "hari ini", "7 hari", dan "bulan ini" di riwayat dan laporan;
    - bulan simpanan wajib (termasuk "bulan yang belum tiba");
    - `joined_at` dan `exited_at` anggota;
    - kartu Hari Ini di Beranda.
  - **Jam di header** memakai jam komputer pengguna (laptop pemilik WITA). Contoh di uji 11D: header 08.31, sedangkan baris simpanan yang sama tampil 07:32 (WIB).
  - Log aktivitas (`created_at`, UTC) selalu sama detiknya dengan baris ledger pasangannya.
  - Dampak yang perlu diingat saat penyeragaman: antara pukul 00.00 dan 01.00 WITA, tanggal nomor SP/nota dan batas hari masih memakai tanggal WIB kemarin.

## Tahap 11E: Pengguna, hak akses, dan penutup Tahap 11 (2 Des 2026)

Status: **disetujui, di-commit, dan di-push** (`a1d7a2e` ke `origin/feature/hd2d-ui`). Perbaikan kunci hitungan admin menyusul di commit berikutnya (lihat "Perbaikan" di bawah). Tampilan HD-2D tidak disentuh. Tidak ada paket baru, migration, atau pemanggilan Higgsfield.

- **Cadangan sebelum mulai:** `tmp/cadangan-kasir-20261202-0840-sebelum-11e.sql` (mysqldump `--single-transaction --routines --triggers --databases kasir`).

### Yang sudah selesai

- **Endpoint baru `/api/v1`** (khusus admin; `Api\Admin\UserController`, `Api\Admin\AccessController`; dokumentasi di `docs/api.md` bagian "Pengguna dan hak akses (Tahap 11E)"):
  - `GET`/`POST pengguna`, `GET`/`PUT pengguna/{id}`, `POST pengguna/{id}/nonaktifkan` dan `aktifkan`;
  - `GET hak-akses`, `PUT hak-akses/pengguna/{id}`.
  - Aturan tetap di `SaveUser`, `ChangeUserRole`, dan `SetUserActive`. `UserException` dijawab 422 di `role` atau `is_active`.
  - Tamu 401; kasir dan bendahara 403; id salah 404.
- **Web:**
  - 5 rute tulis di `routes/admin.php` dihapus. Yang tersisa hanya GET: `pengguna`, `pengguna/baru`, `pengguna/{id}/ubah`, `hak-akses`, dan dua halaman laporan.
  - Controller web `Admin\UserController` dan `Admin\AccessController` tetap ada sebagai kerangka halaman. Tidak ada berkas yang dihapus.
  - **Rute tulis web yang tersisa di seluruh aplikasi** hanya login (Fortify) dan Pengaturan (profil, kata sandi), sesuai keputusan Tahap 11.
- **Halaman** (tampilan sama): `pages/pengguna/{index,form}.tsx` dan `pages/hak-akses/index.tsx` memakai `useApi`, `useApiForm`, dan `apiSend`. Penolakan server tampil sebagai pesan di daftar pengguna, atau sebagai toast di Hak akses, dengan pilihan peran dikembalikan ke semula.
- **Pesan galat validasi berbahasa Indonesia:**
  - `lang/id/validation.php` berisi semua kunci bawaan Laravel dan nama isian umum (nama, kata sandi, peran, jumlah, dan sebagainya).
  - Berlaku di semua endpoint karena `APP_LOCALE=id`. `.env.example` dan `phpunit.xml` ikut diubah ke `id`, supaya salinan baru dan tes menampilkan bahasa yang sama.
- **Dokumen:**
  - `docs/api.md`: tabel endpoint dilengkapi laporan 11A dan pengguna/hak akses 11E, ditambah bagian "Laporan (Tahap 11A)" (filter dan bentuk jawaban), bagian 11E, dan daftar isi tes;
  - `README.md`: bagian REST API, termasuk ringkasan semua kelompok endpoint dan sisa rute tulis web;
  - `docs/desain.md`: catatan "semua data lewat REST API" dan aturan admin.

### Pemeriksaan

- **Otomatis:**
  - Pest **604 lulus**, 3228 assertion (585 sebelum 11E);
  - Vitest 389 lulus, tsc bersih, Pint lulus, `npm run build` berhasil;
  - lint: hanya dua peringatan lama di `docs/`;
  - tidak ada berkas ber-CRLF.
- **Perbandingan tes:**
  - `UserManagementTest` 17 → 12 kasus dan `AccessTest` 7 → 4 (kerangka, penjaga halaman, rute lama 404/405, admin terakhir di tingkat Action, login pengguna nonaktif).
  - Tes baru: `UserApiTest` 23 dan `AccessApiTest` 4.
  - Ke-18 tes lama yang hilang semuanya punya padanan. Rincian di `tmp/perbandingan-tes-11e.md` (di luar commit).
- **Browser 1093×614 sebagai admin (database `kasir`):**

| Langkah | Hasil |
| --- | --- |
| Formulir tambah pengguna dikirim kosong | 422, tampil "Nama wajib diisi.", "Email wajib diisi.", "Kata sandi wajib diisi." |
| Tambah "Uji 11E" (kasir) | Masuk daftar, aktif (log #72 `user.created`) |
| Hak akses: ganti peran Uji 11E ke Bendahara | Toast "Peran Uji 11E menjadi Bendahara." (log #73 `user.role_changed`) |
| Daftar pengguna: nonaktifkan Uji 11E | Konfirmasi "Nonaktifkan Uji 11E? …", status Nonaktif, toast "Uji 11E dinonaktifkan." (log #74 `user.deactivated`) |
| Tombol nonaktifkan dan pilihan peran di baris sendiri | Dimatikan di tampilan ("Anda tidak bisa menonaktifkan akun sendiri.") |
| API dari sesi admin: nonaktifkan akun sendiri | 422 "Anda tidak bisa menonaktifkan akun sendiri." |
| API dari sesi admin: ubah peran sendiri | 422 "Anda tidak bisa mengubah peran sendiri." |
| Sesudahnya | Admin tetap admin dan aktif |

  - Admin ini satu-satunya admin aktif, jadi uji di atas juga menolak menonaktifkan atau menurunkan **admin terakhir**.
  - Aturan "admin terakhir" sendiri (pesan "Harus tetap ada minimal satu admin aktif.") hanya bisa terpicu bila pelakunya bukan admin aktif. Admin aktif selalu menghitung dirinya, dan dirinya sendiri sudah ditolak lebih dulu. Karena itu aturan ini dites di Pest: lewat Action, dan lewat API oleh admin nonaktif dengan middleware sesi aktif dilewati.
  - Di panel browser, `window.confirm` tertutup otomatis, jadi untuk uji nonaktifkan konfirmasi dijawab "OK" lewat skrip.
  - Data uji "Uji 11E" (id 5, nonaktif, bendahara) dibiarkan di database `kasir`. Bisa dipulihkan dari cadangan di atas.

### Perbaikan sesudah 11E (diminta pemilik, 2 Des 2026)

- **Kunci hitungan admin aktif (temuan lama sejak Tahap 6B):**
  - `ChangeUserRole::lockActiveAdmins()` menggantikan `activeAdminCount()`. Di dalam transaksi, ia mengunci baris semua admin aktif (`lockForUpdate`, urut id) lalu menghitungnya.
  - Dipakai oleh `SetUserActive` dan `ChangeUserRole`. Aturan bisnis tidak berubah: akun sendiri, peran sendiri, dan minimal satu admin aktif.
  - Permintaan kedua yang hampir bersamaan menunggu kunci, lalu menghitung dari data terbaru.
- **Tes Pest baru** (`UserManagementTest`, 12 → 15):
  - nonaktifkan dan turunkan admin: query `for update` atas admin aktif (urut id) jalan sebelum baris ditulis;
  - dua admin saling menonaktifkan berurutan: yang kedua ditolak, tepat satu admin tetap aktif.
- **Uji dua koneksi sungguhan** di database `kasir_test`, bukan `kasir`. Dua admin sementara dibuat lalu dihapus lagi, dan tabel kembali kosong.

| Proses | Waktu | Hasil |
| --- | ---: | --- |
| A (X menonaktifkan Y): ambil kunci 2 baris admin aktif, tahan 3 detik | 0,03 s | – |
| B (Y menonaktifkan X), mulai 1 detik setelah A | menunggu ±2 s | **Ditolak:** "Harus tetap ada minimal satu admin aktif." |
| A selesai | 3,04 s | Berhasil, Y nonaktif |
| Akhir | – | Admin aktif: X saja; log hanya satu `user.deactivated` |
| Pembanding: query hitung lama tanpa kunci saat A memegang kunci | 0,03 s (tidak menunggu) | Melihat 2 admin aktif, jadi dulu lolos aturan dan bisa menyisakan nol admin |

- **README:** catatan bahwa `.env` di setiap lingkungan wajib berisi `APP_LOCALE=id`.
- **Pemeriksaan:**
  - Pest **607 lulus**, 3240 assertion;
  - Vitest 389 lulus, tsc bersih, Pint lulus, build berhasil;
  - lint: hanya dua peringatan lama di `docs/`.

### Saran untuk tahap berikutnya

- **Tahap kecil penyeragaman WITA** (Asia/Makassar) sebelum B4, sesuai keputusan pemilik: Sonnet upaya sedang.
- Lalu lanjut HD-2D B3–B6.

---

## Tahap 11D: Anggota dan simpanan lewat REST API (2 Des 2026)

Status: **disetujui pemilik (2 Des 2026), di-commit di atas `11985fb`, lalu di-push ke `origin/feature/hd2d-ui`.** Tampilan HD-2D tidak disentuh. Tidak ada paket baru, migration, atau pemanggilan Higgsfield.

- **Rencana disetujui pemilik 2 Des 2026**, dengan keputusan:
  - **A.** `UpdateMember` dibungkus `DB::transaction`;
  - **B.** controller web `Members\SavingsController` dan `Members\MemberExitController` dihapus, dengan syarat cakupan tes tidak berkurang;
  - **C.** log `savings.deposited` dan `savings.withdrawn` ditambahkan dalam transaksi yang sama dengan baris ledger.
- **Cadangan sebelum mulai:** `tmp/cadangan-kasir-20261202-0820-sebelum-11d.sql` (mysqldump `--single-transaction --routines --triggers --databases kasir`, 30 tabel).

### Yang sudah selesai

- **Endpoint baru `/api/v1`** (admin dan bendahara; `Api\Members\MemberController`, `Api\Members\SavingsController`; dokumentasi di `docs/api.md` bagian "Anggota dan simpanan (Tahap 11D)"):
  - `GET`/`POST anggota`, `GET`/`PUT anggota/{id}`, `POST anggota/{id}/keluar`;
  - `GET`/`POST anggota/{id}/simpanan`, `POST simpanan/{id}/balik`.
  - Galat aturan (`SavingsException`) dijawab 422 di `name`/`joined_at`, `amount`, `reason`, atau `exit`.
  - Tamu 401; kasir dan pengguna nonaktif 403; id salah 404.
- **Uang (aturan tidak berubah):**
  - `PostSaving`, `ExitMember`, dan `CreateMember` tetap; satu transaksi per aksi dengan kunci baris anggota.
  - **Keputusan C:** `deposit`, `withdraw`, dan `withdrawForExit` menulis log (`member_number`, nomor SP, jenis, jumlah, `balance_after`) di dalam transaksinya. Penarikan saat keluar anggota juga tercatat sebagai `savings.withdrawn`, ditambah `member.exited` seperti dulu.
- **Keputusan A:** `UpdateMember` menyimpan data dan log `member.updated` dalam satu transaksi.
- **Web:**
  - 5 rute tulis di `routes/members.php` dihapus;
  - halaman `/anggota`, `/anggota/baru`, `/anggota/{id}`, dan `/anggota/{id}/ubah` hanya kerangka;
  - 2 controller web dihapus (keputusan B).
- **Halaman** (tampilan sama): `pages/anggota/{index,form,buku}.tsx` dan `components/members/{member-form,savings-form,reverse-dialog,exit-member-dialog}.tsx` memakai `useApi`/`useApiForm`.
  - Buku simpanan memuat ulang data dan riwayat setelah setiap aksi, dan form setor dipasang ulang seperti sesudah pengalihan halaman dulu.
  - Pembantu baru `formatTanggal` dan `formatBulan` menjaga format tampilan lama (`d/m/Y`, `m/Y`).

### Pemeriksaan

- **Otomatis:**
  - Pest **585 lulus** (553 sebelum 11D);
  - Vitest 389 lulus, tsc bersih, Pint lulus, `npm run build` berhasil;
  - lint: hanya dua peringatan lama di `docs/`;
  - tidak ada berkas ber-CRLF.
- **Perbandingan tes:** `MemberHttpTest` 22 → 12 kasus (kerangka). Tes baru: `MemberApiTest` 26 dan `SavingsApiTest` 16. Ke-17 tes lama yang hilang dari `MemberHttpTest` semuanya punya padanan, sebagian diperketat. Rincian di `tmp/perbandingan-tes-11d.md` (di luar commit).
- **Uji tambahan:**
  1. **Keluar anggota dengan saldo nol** (Pest): tanpa baris ledger, status keluar, `exited_at` terisi, log `member.exited` `{withdrawn: [], total: 0}`.
  2. **Penarikan hampir bersamaan:**
     - **Pest:** urutan query membuktikan baris anggota dikunci (`for update`) sebelum saldo dibaca dan ditulis, dan penarikan kedua ditolak 422.
     - **Dua koneksi sungguhan** di database pengembangan (dua proses PHP; proses A memegang kunci 3 detik): A berhasil (SP-20261202-0007, saldo 10.000). B menunggu sekitar 2 detik, lalu ditolak "tersedia Rp 10.000, diminta Rp 30.000". Tidak ada saldo minus.
  3. **Keluar anggota** hanya dijalankan pada "Uji 11D".
- **Browser 1093×614 (database `kasir`):**
  - kasir: `/anggota` dan API anggota → 403.
  - **Siklus nyata sebagai bendahara**, anggota baru **A-000006 "Uji 11D"**:

| Langkah | Baris | Jenis | Jumlah | Saldo setelah |
| --- | --- | --- | ---: | ---: |
| Daftar lewat form (log `member.created`) | – | – | – | 0 / 0 / 0 |
| Ubah telepon 0800 → 08111 (log `member.updated`) | – | – | – | – |
| Setor pokok | SP-20261202-0001 | pokok | +100.000 | 100.000 |
| Setor wajib 12/2026 | SP-20261202-0002 | wajib | +25.000 | 25.000 |
| Setor sukarela | SP-20261202-0003 | sukarela | +50.000 | 50.000 |
| Tarik sukarela | SP-20261202-0004 | sukarela | −20.000 | 30.000 |
| Tarik Rp 999.999 → 422 "tidak cukup"; tarik wajib → 422 | – | – | – | 30.000 |
| Balik SP-0004 ("uji 11D balik tarik") | SP-20261202-0005 | sukarela (pembalik) | +20.000 | 50.000 |
| Balik lagi SP-0004 → 422 "sudah pernah dibalik"; balik SP-0005 → 422 "pembalik tidak bisa dibalik" | – | – | – | 50.000 |
| Tarik sukarela | SP-20261202-0006 | sukarela | −10.000 | 40.000 |
| Balik setoran SP-0003 → 422 "tersedia Rp 40.000, diminta Rp 50.000" | – | – | – | 40.000 |
| Uji serentak, proses A | SP-20261202-0007 | sukarela | −30.000 | 10.000 |
| Uji serentak, proses B → ditolak | – | – | – | 10.000 |
| Keluar anggota (total Rp 135.000) | SP-20261202-0008 / 0009 / 0010 | pokok / wajib / sukarela | −100.000 / −25.000 / −10.000 | 0 / 0 / 0 |
| Setor setelah keluar → 422; keluar lagi → 422 | – | – | – | 0 |

  - **Log aktivitas #59–#71:**
    - `member.created`, `member.updated`;
    - 3× `savings.deposited`, 5× `savings.withdrawn` (termasuk 3 dari keluar anggota);
    - 1× `savings.reversed`, 1× `member.exited` (`total` 135.000).
    - Setiap log sama detiknya dengan baris ledger pasangannya.
  - Data uji dibiarkan di database `kasir`. Bisa dipulihkan dari cadangan di atas.

### Batasan

- Contoh `curl` di `docs/api.md` bagian 11D tertulis satu baris panjang.
- Peringatan zona waktu: lihat bagian keputusan WITA di atas.

### Saran untuk tahap berikutnya

- **11E, Pengguna, hak akses, penutup:** Sonnet upaya sedang; dokumen lengkap, termasuk tabel endpoint 11A.
- **Tahap kecil penyeragaman WITA** sebelum B4, sesuai keputusan pemilik.

---

## Tahap 11C: Kasir dan Beranda lewat REST API (1 Des 2026)

Status: **selesai, disetujui pemilik (1 Des 2026), di-commit (`5f9c967`), dan di-push ke `origin/feature/hd2d-ui` bersama perbaikannya.** Cabang `feature/hd2d-ui`, di atas `72143ba`. Tampilan HD-2D tidak disentuh. Tampilan halaman kasir dan Beranda tidak berubah; pemilik mengizinkan cara memuat datanya diubah (1 Des 2026). Tidak ada paket baru, migration, atau pemanggilan Higgsfield.

- **Rencana 11C disetujui pemilik pada 1 Des 2026,** termasuk:
  - menghapus rute cadangan web `POST /kasir/penjualan` (Tahap 10);
  - menghapus 6 controller: `Pos\LookupController`, `Pos\MemberLookupController`, `Pos\StoreEventController`, `DashboardFeedController`, `DashboardPostController`, dan `Diorama\SimulateSaleController`;
  - menghapus 2 berkas tes: `DashboardFeedTest` dan `DashboardPostTest`.

### Yang sudah selesai

- **Endpoint baru `/api/v1`** (`Api\Pos\*`, `Api\DashboardController`, `Api\SimulateSaleController`, dan tambahan di `Api\SaleController`; dokumentasi di `docs/api.md` bagian "Kasir dan Beranda (Tahap 11C)"):
  - **kasir dan admin:**
    - `GET kasir`;
    - `POST kasir/shift`, `GET`/`POST kasir/shift/tutup`, `GET kasir/shift/{id}` (pemilik atau admin);
    - `GET kasir/barcode/{kode}`, `GET kasir/cari`, `GET kasir/anggota/cari`;
    - `POST kasir/peristiwa`;
    - `GET penjualan?periode=`;
  - **admin:** `POST penjualan/{id}/batal`, `POST diorama/simulasi`;
  - **semua peran:** `GET beranda`, `GET beranda/peristiwa`, `GET beranda/pos/{pos}` (Gate `open-post`).
  - `GET penjualan/{id}` (Tahap 10) ditambah `method_label`, `member`, dan `void_reason` untuk halaman struk.
- **Uang (aturan tidak berubah):**
  - `OpenShift`, `CloseShift`, `VoidSale`, `CompleteSale`, dan `SimulateSale` dipakai apa adanya; kode controller web dipindah apa adanya;
  - `PosException`/`StockException` dijawab 422 di `opening_cash`, `counted_cash`, atau `reason`;
  - ringkasan tutup shift memakai angka yang sama dengan dulu, dan kas "seharusnya" tetap baru tampil setelah ditutup.
- **Web:**
  - 11 rute dihapus (tulis: buka/tutup shift, checkout cadangan, peristiwa, batal, simulasi; JSON lama: barcode, cari, cari anggota, polling, pos);
  - rute halaman kasir dan `/dashboard` hanya `Inertia::render` + id;
  - penjaga tetap: tutup shift tanpa shift aktif dialihkan ke `/kasir`, struk atau hasil shift milik kasir lain 403;
  - `AccessMap` baris pos Kasir dan pos Inventaris kini menunjuk `api.dashboard.post`.
- **Halaman** (tampilan sama):
  - `pages/kasir/{index,tutup-shift,shift,riwayat,struk}.tsx` memuat lewat `useApi`; buka shift, tutup shift, dan batal lewat `useApiForm`;
  - setelah batal, browser memancarkan `sale.voided` sendiri, sehingga diorama tetap memutar pembatalan;
  - struk dipetakan dari nota API ke bentuk lama, dan kartu "Transaksi Berhasil" tetap memakai flash yang sama;
  - `dashboard.tsx` memuat data awal dulu (sekejap tampil "Membuka toko"), lalu memasang diorama seperti sebelumnya;
  - `pos-screen.tsx` hanya diganti alamat scan barcode;
  - `use-dashboard-feed`, `use-post-access`, `use-member-search`, dan `store-events.ts` hanya diganti alamat;
  - tombol Simulasi di `diorama-lab.tsx` memanggil API, lalu memutar pesanan dari jawabannya.

### Pemeriksaan

- **Pest:** 544 tes lulus.
  - Tes baru `tests/Feature/Api/Pos/` (layar kasir, shift, riwayat dan pembatalan, struk, checkout dengan anggota) dan `tests/Feature/Api/DashboardApiTest.php` (isi dari dua tes lama yang dihapus, ditambah data awal Beranda).
  - `PosHttpTest` dikecilkan menjadi kerangka halaman, penjaga, dan "rute lama → 404/405".
  - `SaleMemberTest` tinggal tes Action.
  - `BerandaTest`, `ShelfStockTest`, `SalesReportTest`, dan `DemoDataTest` (tombol simulasi) kini memanggil API.
  - Tes Action (`ShiftTest`, `CompleteSaleTest`, `VoidSaleTest`) tidak disentuh.
- **Lain-lain:**
  - Vitest 386 lulus;
  - tsc bersih, Pint lulus, `npm run build` berhasil;
  - lint: hanya dua peringatan lama di `docs/`.
  - Catatan teknis: skrip Python di Windows sempat menulis akhir baris CRLF di 4 berkas PHP. Pint memperbaikinya, dan tidak ada berkas kode lain yang ber-CRLF.
- **Browser 1093×614 (database `kasir`, hanya jalur yang tidak mengubah data):**
  - **kasir:**
    - layar kasir terbuka dengan shift aktif dan katalog;
    - scan barcode tak dikenal → 404 dan toast;
    - menambah barang → relai peristiwa 204;
    - cari anggota tampil;
    - tutup shift Rp 1 tanpa catatan → 422 "Ada selisih kas…", dan shift tetap terbuka;
    - riwayat dan tab Hari Ini, struk, dan hasil shift tampil;
    - di Beranda, pos Inventaris ditolak dengan pesan dan pos Kasir terbuka;
  - **admin:** riwayat menampilkan tombol Batalkan (dialog dibuka lalu ditutup tanpa membatalkan), dan lab diorama terbuka;
  - **bendahara:** Beranda terbuka; pos Kasir, API kasir, riwayat, dan `/kasir` → 403.

### Batasan

- **Belum dicoba di browser** karena akan mengubah data `kasir`: buka shift, tutup shift sungguhan, pembatalan, tombol Simulasi, dan checkout sungguhan beserta kartu "Transaksi Berhasil".
  - Semuanya dites Pest.
  - Alur kartu Berhasil tidak diubah (pos-screen tetap `router.visit` + flash), tetapi struk kini memuat notanya lewat API.
- **Peringatan "aborted" di Network** pada relai peristiwa: ini `fetch` keepalive yang jawabannya tidak dibaca, dan server tetap menjawab 204. Kode relainya tidak diubah selain alamatnya.

### Perbaikan setelah tinjauan pemilik (1 Des 2026)

Status: **disetujui pemilik (1 Des 2026), di-commit di atas `5f9c967`, lalu di-push ke `origin/feature/hd2d-ui`.**

1. **Peristiwa "batal" dari server.**
   - `POST /api/v1/penjualan/{id}/batal` kini menjawab dengan `store_event` (`sale.voided`, nomor, total) yang disusun server. Isinya hanya ada setelah VoidSale berhasil, sama seperti flash `store_event` rute web lama.
   - Event Laravel `SaleVoided` tetap dipancarkan VoidSale di server (`ShouldDispatchAfterCommit`).
   - Browser tidak lagi menyusun peristiwa sendiri; pembantu baru `relayServerEvent` (`lib/store-events.ts`) hanya meneruskannya ke diorama lokal. Pembantu ini juga dipakai jembatan flash lama.
   - Tombol Simulasi diperlakukan sama: server mengirim `store_event` `sale.completed`. Ini perlu supaya tes lama "peristiwa diorama dititipkan" tetap tercakup.
   - Relai `POST /api/v1/kasir/peristiwa` dipastikan memakai penjaga yang sama dengan rute web lama: login, pengguna aktif, peran kasir/admin, dan 240 per menit per pengguna.
   - Tes baru:
     - SaleVoided terpancar sekali dan `store_event` hanya bila berhasil;
     - penjaga rute relai sama dengan rute lama;
     - pengguna nonaktif ditolak;
     - permintaan ke-241 dalam semenit ditolak 429, sementara kasir lain tetap bisa;
     - Vitest untuk `relayServerEvent`.
2. **Uji satu siklus nyata di database `kasir`.**
   - Cadangan dibuat lebih dulu: `tmp/cadangan-kasir-20261201-1809.sql`, lewat mysqldump `--single-transaction --routines --triggers --databases kasir`; 30 tabel.
   - Atas keputusan pemilik, shift lama #1 Kasir Satu lebih dulu ditutup tanpa selisih (seharusnya Rp 236.500 = dihitung Rp 236.500).
   - **Buka shift** #3 dengan kas awal Rp 50.000.
   - **Checkout** 1 botol Air mineral 600 ml (Rp 3.500), bayar Rp 5.000:
     - kartu "Transaksi Berhasil!" tampil (total Rp 3.500, tunai Rp 5.000, kembalian Rp 1.500), dan struk INV-20261201-0001 tampil lengkap;
     - stok Air mineral **58 → 57** (ledger #32 `sale` −1, saldo 57).
   - **Batal oleh admin** ("uji siklus 11C"):
     - jawaban membawa `store_event` `sale.voided` dari server;
     - stok **57 → 58** (ledger #33 `sale_void` +1, saldo 58, membalik #32, catatan "uji siklus 11C");
     - log aktivitas `sale.voided`.
   - **Tutup shift** #3:
     - ringkasan: 0 penjualan sah, tunai Rp 0, 1 dibatalkan;
     - seharusnya Rp 50.000 (penjualan batal tidak dihitung), dihitung Rp 50.000, selisih Rp 0.
   - **Simulasi** (sekali, admin): INV-20261201-0002, Rp 56.000 (Biskuit kelapa 3, Air mineral 1, Keripik singkong 3). SimulateSale membuka shift #4 Kasir Satu (Rp 200.000) dan stok berubah: Biskuit 25 → 22, Air mineral 58 → 57, Keripik 3 → 0. Toast dan `store_event` terlihat; animasinya tidak sempat dilihat karena saat diperiksa pelanggan sudah keluar.
   - Data uji dibiarkan atas keputusan pemilik. Bisa dipulihkan dari cadangan di atas.
3. **Perbandingan tes.**
   - 437 kasus sebelum 11B → 553 sekarang. Tidak ada cakupan yang hilang; rincian per tes ada di `tmp/perbandingan-tes-11b-11c.md` (di luar commit).
   - Saat dibandingkan ditemukan 5 celah dan semuanya ditutup:
     - validasi bayar `qty 0` dan `tendered` hilang;
     - struk tanpa anggota;
     - pesan penolakan anggota keluar;
     - "kasir dan bendahara tidak mengubah data inventaris" yang ikut memeriksa data;
     - peristiwa diorama dari server pada tombol Simulasi.
   - "Harga dari browser diabaikan" tercakup di `SaleHistoryApiTest` dan `ApiCheckoutTest`. "Bayar tanpa shift" tercakup di `ApiCheckoutTest` ("aturan kasir dijawab 422").
- **Pemeriksaan:** Pest 553 lulus, Vitest 388 lulus, tsc bersih, Pint lulus, `npm run build` berhasil, lint hanya dua peringatan lama di `docs/`.
- **Temuan lama, tidak diubah:** jam di header layar memakai jam komputer (laptop pemilik WITA, 18.10), sedangkan waktu data memakai zona tampilan WIB (17:10).

### Saran untuk tahap berikutnya

- **11D, Anggota dan simpanan:** Opus atau Sonnet upaya tinggi, plan mode; rencana simpanan rinci ditunjukkan dulu.

---

## Tahap 11B: Inventaris lewat REST API (1 Des 2026)

Status: **selesai, disetujui pemilik (1 Des 2026), di-commit (`72143ba`), dan di-push ke `origin/feature/hd2d-ui` bersama Tahap 11C.** Cabang `feature/hd2d-ui`, di atas `1ea7bef`. Tampilan HD-2D, halaman kasir, dan Beranda tidak disentuh. Tidak ada paket baru, migration, atau pemanggilan Higgsfield.

- **Sumber rencana:** rencana Tahap 11 yang disetujui 25 Nov (sub-tahap 11B–11E), dan pola 11A (`fa52982`).
- **Rencana 11B disetujui pemilik pada 1 Des 2026,** termasuk menghapus `Inventory\ProductImageController` (web) dan `tests/Feature/Inventory/ProductImageTest.php`.

### Yang sudah selesai

- **Endpoint baru `/api/v1`** (`app/Http/Controllers/Api/Inventory/`, dokumentasi di `docs/api.md` bagian "Inventaris (Tahap 11B)"):
  - kasir dan admin: `GET inventaris/ringkasan` (kartu angka), `GET inventaris/produk` (Daftar Barang berhalaman, `q`, `menipis`);
  - admin:
    - `GET inventaris/opsi` (kategori, produk aktif + satuan, supplier aktif);
    - `POST`/`GET`/`PUT inventaris/produk[/{id}]`, `POST`/`DELETE inventaris/produk/{id}/gambar`;
    - kategori (`GET`, `POST`, `PUT`, `DELETE`); kategori yang dipakai produk → 422 di `name`;
    - supplier (`GET`, `POST`, `GET`/`PUT {id}`, `nonaktifkan`, `aktifkan`);
    - `GET`/`POST penerimaan`, `GET penerimaan/{id}`;
    - `POST koreksi-stok`, `GET stok-keluar`.
  - `GET produk/{id}/mutasi` (Tahap 10) dipakai halaman Kartu stok; bagian `product` ditambah `image_url`, `min_stock`, `base_unit`.
- **Bentuk jawaban:**
  - daftar memakai paginator Laravel apa adanya (sama dengan endpoint mutasi dan tipe `Paginated`);
  - satu data `{data}`; aksi `{message, data}` (201 untuk data baru);
  - waktu `Y-m-d H:i:s` dalam WIB, dan halaman menampilkannya `d/m/Y H:i` lewat `formatWaktu`.
- **Stok (aturan tidak berubah):**
  - barang masuk tetap lewat `ReceiveStock`;
  - saldo awal dan koreksi tetap lewat `AdjustStock` + log `stock.adjusted`, kodenya dipindah apa adanya dari controller web;
  - `StockException` dijawab 422 di `qty` (koreksi) atau `lines` (penerimaan), sama dengan pesan form sebelumnya.
- **Web:**
  - 13 rute tulis di `routes/inventory.php` dihapus; rute GET halaman tetap dengan peran yang sama (403 tetap);
  - controller web inventaris hanya `Inertia::render` + id dari alamat (`productId`, `entryId`, `supplierId`);
  - `Inventory\ProductImageController` (web) dihapus.
- **Halaman** (11 halaman `pages/inventaris/**`, tampilan sama):
  - memuat data lewat `useApi`, menyimpan lewat `useApiForm`; sukses → toast + pindah ke halaman yang sama seperti dulu;
  - `InventoryHeader` memuat kartu angkanya sendiri dari `inventaris/ringkasan`;
  - form produk: satuan baru langsung mendapat id dari jawaban simpan, gambar produk baru dikirim multipart.
- **Pembantu frontend (tanpa paket baru):**
  - `toFormData` di `lib/api.ts` (nama isian gaya PHP, boolean `1`/`0`);
  - `formatWaktu` di `lib/format.ts`;
  - `useApi` kini menerima alamat `null` (tidak memuat apa pun).

### Pemeriksaan

- **Pest:** 530 tes lulus.
  - Tes baru `tests/Feature/Api/Inventory/` (6 berkas): penjaga 401/403 tiap endpoint per peran, Daftar Barang, produk, gambar, kategori, supplier, barang masuk (termasuk WIB/UTC, supplier nonaktif, gagal seluruhnya), penyesuaian stok, stok keluar, kartu stok.
  - Tes web dikecilkan menjadi kerangka + 403: `InventoryPagesTest` (termasuk rute tulis web lama → 405), `InventoryHeaderTest`, `StockReceiptDetailTest`, `SupplierTest`. Baris `POST /produk` dan `POST /koreksi-stok` di `PosHttpTest` dan `DashboardPostTest` dipindah ke endpoint API.
  - Tes aturan Action (`AdjustStockTest`, `ProductActionsTest`) tidak disentuh.
- **Lain-lain:**
  - Vitest 386 lulus, termasuk tes `toFormData` dan `formatWaktu`;
  - tsc bersih, Pint lulus, `npm run build` berhasil;
  - lint: hanya dua peringatan lama di `docs/referensi-karakter/alat/`.
- **Browser 1093×614 (database `kasir`):**
  - **admin:**
    - Daftar Barang dan pencarian, form ubah produk (422 di bawah Nama, lalu simpan tanpa perubahan → 200 dan toast);
    - Kartu stok, Stok Keluar, Barang masuk dan detailnya;
    - form Barang masuk kosong → 422 per baris;
    - koreksi kurang 999 → 422 "Stok Keripik singkong tidak cukup…";
    - kategori ganda → 422;
    - supplier tanpa nama → 422;
    - form ubah supplier dan produk baru terisi;
  - **kasir:** Daftar Barang hanya membaca (tanpa Aksi dan tab admin); `inventaris/opsi`, `stok-keluar`, `supplier`, dan halaman admin → 403;
  - Network menunjukkan semua data lewat `/api/v1`; konsol bersih kecuali 422 yang sengaja dipicu.
  - Data `kasir` tidak berubah: hanya simpan produk tanpa perubahan dan percobaan yang ditolak.

### Batasan

- Kalimat galat validasi masih bahasa Inggris dengan nama isian Indonesia ("The nama field is required."), karena proyek belum punya berkas bahasa `lang/id`. Perilaku ini sama seperti sebelum 11B.
- Daftar endpoint 11A (laporan) belum masuk tabel `docs/api.md`; menurut rencana, dokumen lengkap dirapikan di 11E.
- Tidak menguji unggah gambar sungguhan di browser, supaya `storage` dan data `kasir` tidak berubah. Unggah dan lepas gambar sudah dites Pest (multipart).

### Saran untuk tahap berikutnya

- **11C, Kasir + Beranda** (Opus atau Sonnet upaya tinggi, plan mode; rencana uang rinci ditunjukkan dulu).
  - Perlu keputusan pemilik dulu: tugas sesi ini melarang menyentuh "halaman kasir yang sudah dirancang", padahal menurut rencana 11C halaman kasir memuat data lewat API. Tampilannya tetap, tetapi kodenya berubah.

---

## Tahap HD-2D A+: Kualitas aset pixel art Higgsfield (30 Nov 2026)

Status: **selesai dan disetujui pemilik (30 Nov 2026), belum di-commit.** Cabang `feature/hd2d-ui`, di atas `cd9bc0d`. Halaman kasir, Beranda, dan logika bisnis tidak disentuh. Aset lama disimpan di `tmp/hd2d_lama/` (di luar commit) sampai pemilik menyetujui yang baru.

### Akar masalah dan perbaikannya

- **Audit 1920×1080** (piksel layar per texel): zombie 6,1; pohon 3,9–4,5; lapak, lampu, dan greepy 3,1–3,6; properti kecil 1,7–2,4.
  - Skala penempatan properti berbeda-beda (0,7–1,7), sehingga kerapatan pikselnya 19–46 texel per satuan.
  - Piksel seni hasil AI 1–1,5 piksel berkas, sehingga sebagian piksel menjadi 1 dan sebagian 2.
  - Ikon ±64×70 ditampilkan di kotak 40 px (diperkecil ±0,6×), dan latar 672×380 ditarik 2,86× ke 1080p.
- **Target yang disetujui (A):** 32 texel per satuan untuk semua aset Higgsfield. Zombie tetap 1,9× (16,8 texel per satuan), greepy tetap 32.
- **Hasil kerapatan:**
  - Properti: 1 piksel seni = 1 texel pada skala ±1. Ukuran berkas = ukuran dunia × 32, jadi ukuran dunianya sama seperti sebelumnya. Kerapatan 16 sempat diuji, tetapi botol dan peti menjadi gumpalan.
  - Tekstur: AI menggambar dengan grid ±16 px sumber. Hasilnya diolah menjadi tepat 2×2 texel per piksel seni (16 per satuan, mendekati zombie), dan berkasnya tetap 256 px.
  - Ikon 20×20 tampil tepat 2× di kotak 40 px. Latar 960×540 tampil tepat 2× di 1080p.
- **Pasca-proses baru:**
  - warna **mayoritas per blok**, bukan satu piksel tengah;
  - palet 32 warna;
  - alpha biner;
  - serpih dan potongan properti tetangga dibuang;
  - tekstur diuji dengan susunan 3×3. Plester punya balok ganda di tepi, jadi satu balok dibuang dan ukurannya menjadi 244×252.

### Yang sudah selesai (pilihan pemilik)

| Kelompok | Pilihan | Hasil |
| --- | --- | --- |
| a. Tekstur | jalan 1, plester 4, atap 6, kayu 10 (mode 2×2) | 256×256; plester 244×252 |
| b. Properti lama | lembar A1 (lampu, pohon, semak, tanaman pot), B4 (lapak, papan nama, bangku, karung, tong, peti) | 32 texel per satuan, skala ±1 |
| b. Properti tambahan | lembar C8 (tong air hujan, papan petunjuk, payung, lampion, ember), D10 (etalase, kotak bunga, keranjang, pot kecil, pagar) | ditempatkan di adegan (disetujui) |
| c. Ikon | minuman 1, makanan ringan 4, sembako 7, kebutuhan rumah 10 | 36 ikon 20×20 (9 nama lama tetap sama) |
| d. Latar judul | concept varian 1 (4K → 960×540, ruang logo di tengah atas) | `latar/konsep-senja.png` |

### Perubahan kode (hanya yang dituntut aset baru)

- **`assets.ts`:**
  - ukuran sprite baru;
  - plester 244×252;
  - 10 slot sprite tambahan, masing-masing dengan cadangan dari kode.
- **`layout.ts`:**
  - skala penempatan dibuat ±1 dengan ukuran dunia tetap (dua pohon 1,08 dan 0,92; latar depan 1,53 dan 1,8);
  - titik jangkar diukur ulang dari gambar baru: puncak meja 88, bawah kanopi 40, pita belakang lapak 41–87, bola lampu (24, 53), kepala lentera 0–72;
  - penempatan 11 sprite tambahan;
  - opsi `reflect: false` (tidak ikut dipantulkan genangan) dan `contact: false` (tanpa bayangan kontak), untuk menekan draw call.
- **`build.ts`:**
  - ukuran ulangan plester mengikuti `TEXTURES.dinding.size`;
  - jendela toko memakai sprite etalase di atas latar ruangan hangat (`shopDisplayCanvas`). Bila gagal dimuat, rak lama dari kode dipakai sebagai cadangan.
- **`hd2d-scene.ts`:** meneruskan gambar etalase dan menerapkan `reflect` dan `contact`.
- **`hd2d.css` (B1):** ikon di `.hd-baris__ikon` berukuran tetap 40×40 (tepat 2×).
- **Tes:**
  - angka ukuran lapak dan tong;
  - tes baru: aset tambahan tidak menghalangi jalur dan pos duduk greepy;
  - tes baru: kotak bunga di bawah jendela atas dan lampion di bawah lisplang;
  - tes baru: setiap slot sprite dipakai;
  - tes baru: aset yang tidak dipantulkan tidak berbayangan;
  - tes baru: etalase muat di jendela.

### Penempatan aset tambahan

| Aset | Tempat |
| --- | --- |
| etalase | isi jendela toko di sayap kanan (menggantikan rak polos dari kode) |
| tong air hujan, ember, pot kecil | sudut kanan sayap, di bawah lisplang |
| payung | dijemur terbalik di antara lapak dan sayap kanan (x 3, z −1,2) |
| papan petunjuk | dekat pintu (x −6,2, z −1), di luar jalur greepy; usulan awal (x −7,2, z 2,6) tepat di jalur lari greepy |
| lampion | di bawah lisplang bangunan utama, di antara dua jendela atas |
| kotak bunga ×2 | di bawah dua jendela atas |
| keranjang buah | di atas dudukan bangku |
| pagar | sisi kanan, di depan semak kanan |

- Payung dan pot kecil dipindah dari usulan awal karena tertutup bangku dan peti.
- Di halaman kasir (1366), aset di sisi kanan sayap berada di bawah panel kanan, jadi hanya terlihat di lab dan layar yang lebih lebar.

### Pemeriksaan

- Vitest **384 lulus** (termasuk tes kontras B1), Pest **437 lulus**, `tsc` bersih, Pint lulus; lint hanya dua peringatan lama di `docs/`.
- **Browser 1366×768 dan 1920×1080:** konsol bersih, dan semua aset termuat tanpa cadangan.
- **Draw call dan CPU (mutu penuh, lab):**

| | Sebelum A+ | Sesudah A+ |
| --- | --- | --- |
| Draw call bingkai biasa | 85 | 99–100 |
| Draw call bingkai pantulan (tiap 3 bingkai) | ±121 | 139–140 |
| CPU p50 / p90 | 1,5 / 2,4 ms | 1,2–1,4 / 2,0–2,1 ms |

  - Kenaikan draw call berasal dari 10 sprite baru dan bayangan kontaknya.
  - Sebelum dihemat, angkanya 101 dan 146. Ada dua langkah penghematan:
    - enam aset kecil yang jauh dari genangan tidak ikut dipantulkan;
    - ember dan pot kecil tidak diberi bayangan kontak.
  - CPU tidak memburuk.
- **Pasang/lepas 20×:** sisa paling banyak **0 geometri, 0 tekstur**; heap JS 52,3 MB.
- **Lab komponen B1:** 9 ikon termuat 20×20 dan tampil 40×40.
- **Tangkapan** (tidak di-commit, di `.playwright-mcp/`):
  - sebelum: `aplus-sebelum-1366.png` dan `aplus-sebelum-1920-adegan.png` (keadaan `cd9bc0d`), serta `aplus-sebelum-1920.png` (dengan panel lab);
  - sesudah: `aplus-sesudah-1366.png` dan `aplus-sesudah-1920.png`;
  - per kelompok: `aplus-2a-*`, `aplus-2b-*`, `aplus-2c-*`, `aplus-tambahan*`.

### Biaya Higgsfield

| Kelompok | Gambar | Pengaturan | Kredit |
| --- | --- | --- | --- |
| a. Tekstur | 12 | xhigh, 2k, 3 varian | 42 |
| b. Lembar properti A–D | 12 | xhigh, 2k, transparan, 3 varian | 42 |
| c. Lembar ikon | 12 | xhigh, 2k, transparan, 3 varian | 42 |
| d. Concept senja | 2 | xhigh, 4k, 16:9 | 11 |
| **Jumlah A+** | **38** | | **137** (sesuai perkiraan) |

- **Saldo:** 977,25 sebelum A+, **840,25** sesudahnya.
- **Proyek ini:** Tahap A 12,75 + A+ 137 = **149,75 dari anggaran 300** (sisa 150,25).
- Quality max tidak dipakai. Tidak ada job yang gagal, nsfw, atau ip_detected, dan tidak ada generate ulang.
- Empat permintaan per kelompok sempat ditolak antrean (batas 8 job berjalan). Permintaan itu tidak ditagih dan dikirim setelah slot kosong, sehingga totalnya tetap 12 per kelompok.
- Prompt, job tiap varian, dan pilihan pemilik tercatat di `docs/hd2d-prompts.txt`; kredit aset di `public/assets/hd2d/CREDITS.md`.

### Berkas di luar commit

- `tmp/hd2d_raw/`: berkas mentah 2048 dan 4K, catatan job `jobs_2*.json`.
- `tmp/hd2d_kandidat/`: semua varian olahan.
- `tmp/hd2d_lama/`: aset Tahap A yang diganti.
- `.playwright-mcp/`: tangkapan layar.
- Folder `tmp/` belum ada di `.gitignore`, jadi folder ini dibiarkan tidak di-stage.
- Berkas lama di `tmp/hd2d_lama/` bisa dihapus setelah pemilik menyetujui A+. Penghapusan baru dilakukan bila pemilik memintanya.

### Batasan

- Grid piksel AI tidak beraturan (±8–21 px sumber), jadi tiap piksel hasil berupa warna mayoritas. Ada detail kecil yang menyatu, misalnya uap kopi tipis.
- Zombie (16,8 texel per satuan) tetap lebih kasar dari properti (32), sesuai keputusan target A.
- Aset tambahan berupa sprite saja: lampion dan etalase tidak memancarkan cahaya baru.

### Saran untuk tahap berikutnya

- Setujui A+ lalu commit (tanpa `tmp/`, `.playwright-mcp/`, dan `greepy.png` asli).
- Lanjutkan **Tahap 11B–11E (REST API)**: Sonnet, upaya sedang, di sesi baru. Sesudahnya B3–B6 (layar judul memakai `latar/konsep-senja.png`, kasir memakai ikon 20×20 tampil 2×).

## Tahap HD-2D B2b: Adegan senja sehabis hujan yang hidup (30 Nov 2026)

Status:
- **Versi pertama** disetujui pemilik, di-commit bersama B2 (`0e0b979`), dan di-push.
- **Revisi pemilik "sehabis hujan, bukan hujan" (30 Nov 2026):** disetujui, di-commit sebagai `cd9bc0d`, dan di-push.
- **Berkas yang berubah:** hanya modul adegan `resources/js/hd2d/scene/`, lab `/hd2d-scene-lab`, `hd2d.css` (latar cadangan dan, pada revisi, gradasi atas panel B1), `tokens.ts` dan `hd2d.test.ts` B1 (revisi kontras), `scene-backdrop.tsx` (bawaan mutu otomatis), dan `CREDITS.md`.
- Halaman kasir, Beranda, dan tahap lain tidak disentuh. Higgsfield tidak dipanggil.

### Revisi pemilik: sehabis hujan, tanpa hujan turun (30 Nov 2026)

1. **Gerimis dihapus seluruhnya:** garis hujan dari langit, `RAIN_SHADER`, percikan hujan acak di jalan, `rainCount`, `splashRate`, `RAIN_STREAKS`, `wetPoints`, beserta tesnya.
   - Tingkat **Mati, Ringan (bawaan), Normal** kini mengatur **tetesan** (`DripLevel`, `DRIP_RATE` 0, 1, 1,8).
   - Opsi adegan menjadi `drips`, API `setDrips()`, di lab "Tetesan" (`?tetes=`).
2. **Dipertahankan dan diperkuat:**
   - tetesan lambat dari tepi kanopi, lisplang atap, dan kepala lampu yang jatuh ke genangan dan menimbulkan riak;
   - titik air bercahaya di sekitar halo dan jendela (14 per sumber, sebelumnya 10, sedikit lebih terang);
   - kilau jalan basah dan pantulan genangan tetap sama.
3. **Ditambahkan secukupnya:**
   - tetesan sesekali dari daun tanaman (tanaman di pintu, pohon kiri, semak kanan) dan tepi tong, dengan jeda 3–11 detik, lebih jarang daripada kanopi;
   - **tetesan besar berkilau** (peluang 16%): 3 piksel, riak lebih kuat. Kilaunya hangat menurut jarak ke lampu (`dropGlow`) dan ditangkap bloom; tetesan kecil hanya sedikit berkilau;
   - **irama acak dan tidak serempak:** awal tiap sumber diacak, jeda diacak di rentang sumber, dan sesekali ada tetes susulan cepat (`nextDripDelay`).
4. **Mutu otomatis:** urutan turun menjadi riak dan percikan mati → genangan statis → **tetesan dikurangi separuh** → post-processing dan bayangan mati → latar cadangan. Lab dan HUD (tetesan yang sedang jatuh) disesuaikan.
5. **Gerak dikurangi:** tetesan, percikan, riak, awan, kunang-kunang, dan greepy berhenti (diuji di browser: 0 tetesan, 0 riak, greepy duduk).
6. **Kontras panel (disetujui pemilik):**
   - gradasi atas panel B1 dipekatkan dari `rgb(26 28 56 / 0.86)` menjadi **`rgb(18 19 40 / 0.92)`**;
   - titik gradasi dicatat di `HD_PANEL_STOPS` (tokens.ts);
   - tes kontras B1 diperketat: **setiap titik gradasi** di atas latar putih ≥ 4,5:1 untuk semua warna teks, dan CSS harus memakai titik yang sama.
   - **Ukur ulang di adegan** (piksel paling terang di bawah panel kanan = putih, halo lampu kanan), kontras terburuk di seluruh gradasi:

| Teks | Kontras terburuk |
| --- | --- |
| Krem | 10,86 |
| Sekunder | 5,97 |
| Emas | 7,72 |
| **Merah galat** | **4,61** (di titik tengah; bagian atas sekitar 5,1) |
| Hijau | 7,72 |

   - Dialog kiri bawah: terburuk 5,55.
7. **Pemeriksaan revisi:**
   - Vitest **382 lulus**, Pest 437 lulus, `tsc` bersih, Pint lulus; lint hanya dua peringatan lama di `docs/`;
   - browser 1366×768 dan 1920×1080, konsol bersih;
   - mutu penuh: draw call 85, dan ±121 pada bingkai pantulan; CPU p50/p90 1,5/2,4 ms;
   - Ringan: 0–5 tetesan jatuh sekaligus; tingkat Mati 0;
   - pasang/lepas 20× dua putaran: sisa 0 geometri dan 0 tekstur; heap JS naik-turun 34–61 MB mengikuti GC.
   - Tangkapan sebelum (bergerimis) dan sesudah ada di `.playwright-mcp/b2b-sesudah-*.png` dan `b2b-rev-sesudah-*.png` (tidak di-commit).

Bagian di bawah ini menjelaskan versi pertama B2b. Hal yang berubah karena revisi (gerimis, tingkat hujan, urutan mutu) mengikuti bagian revisi di atas.

### Keputusan pemilik (30 Nov 2026)

- **Greepy** (`public/assets/hd2d/char/greepy.png`):
  - gambar pemilik sendiri atau berlisensi, menurut pemilik, dicatat di CREDITS.md. Sebelumnya saya melaporkan kemiripannya dengan karakter game komersial.
  - Semua gerak dibuat dari transformasi satu bingkai.
  - Dipakai salinan kecil 40×41 px; berkas asli 4,1 MB tidak dimuat dan **tidak di-commit**.
- **Tanpa tombol di halaman kasir:** tidak ada tombol Efek Tinggi/Ringan, tidak ada tombol Suara, tidak ada audio apa pun. Mutu diatur otomatis. Tombol mutu, tingkat, dan hujan hanya ada di lab.
- **Revisi aturan kredit Higgsfield** (menggantikan batas 15/8 kredit):
  - batas proyek ini 300 kredit (saldo ±987 dibagi 3 proyek);
  - quality xhigh boleh; resolusi 2k untuk aset biasa dan 4k untuk gambar utama (layar judul, latar);
  - 3–4 varian per prompt; quality max hanya untuk gambar kunci;
  - tetap wajib `estimate_image_cost`, total perkiraan, dan persetujuan; tidak ada generate ulang otomatis;
  - hasil dirapikan dengan nearest dan kuantisasi palet;
  - kredit hanya dipakai di tahap aset yang diminta eksplisit. B2b dan B4 tidak memanggil Higgsfield.

### Pemeriksaan greepy (dilaporkan sebelum dipakai)

- **Berkas:** 2048×2048 RGBA, **satu bingkai** (bukan lembar animasi). Konten 1654×1677 px, menghadap depan agak miring. Alpha hampir biner.
- **Animasi:** tidak ada animasi lari, duduk, kibas, atau putar.
- **Piksel seni:** tidak seragam (blok 1–13 px).
- **Skala yang dipilih:** diperkecil nearest ke **40×41 px = 1,25 × 1,28 satuan, 32 texel per satuan**, sama dengan properti; kira-kira setengah tinggi zombie.

### Yang sudah selesai

1. **Langit** (`palette.ts`, `shaders.ts`, `build.ts`):
   - gradasi indigo-teal → ungu → merah muda → cakrawala oranye, yang bergeser sangat pelan ke merah muda (periode 140 detik);
   - dua lapis awan piksel dari kode (`cloudStripMatrix`, bisa diulang) bergerak sangat pelan dengan tepi bawah oranye senja; lapis dekat sesekali menutup bulan;
   - bintang tetap berkelip;
   - cahaya langit biru-ungu dan grading memberi sisi gelap nuansa dingin, kontras dengan lentera oranye. Zombie dan lapak tetap terang.
2. **Jalan basah:**
   - batu lebih gelap kebiruan; kilau Phong hanya di texel tepi batu (`edgeMask` dari tekstur jalan), jadi kilaunya tetap berpiksel;
   - garis kilau "tumpah" ber-dither memanjang ke arah kamera di bawah kedua lampu jalan, lentera dinding, dan lentera lapak, ikut berkedip bersama lampunya.
3. **Genangan** (`water.ts`, `puddles.ts`):
   - 4 genangan: depan lapak, bawah lampu kiri, sisi kiri, lantai depan kanan; tidak ada yang di bawah panel kasir pada 1366×768 (dites);
   - bentuknya elips bergelombang dikurangi tinggi batu, sehingga tepinya mengikuti cekungan;
   - **cara pantulan:** kamera cermin merender lapisan 0 ke buffer ¼ layar (NearestFilter, HalfFloat), **paling sering tiap 3 bingkai (±10 Hz)**. Buffer dibaca per texel dunia, ditambah warna langit menurut sudut pantul (seperti Fresnel). Jalan, genangan, hujan, dan partikel ada di lapisan 1 dan tidak ikut terpantul;
   - riak lingkaran dihitung di shader dari 16 titik jatuh terakhir, dikunci ke grid 32 texel per satuan.
4. **Hujan** (`weather.ts`):
   - gerimis garis 1 piksel dalam satu draw call, posisi dihitung di shader. Tiga tingkat: Mati 0, **Ringan 240 (bawaan)**, Normal 480;
   - percikan 2 piksel (70% di genangan dengan riak);
   - tetesan lambat dari tepi kanopi, lisplang atap, dan kepala lampu. Tetesan kanopi dimajukan ke arah kamera (`towardCamera`) supaya jatuh ke genangan depan lapak;
   - titik air bercahaya di sekitar halo dan jendela; kunang-kunang dikurangi dari 38 ke 16.
5. **Greepy** (`critter.ts`):
   - **jalur:** angka delapan di sisi kiri (mengitari lampu kiri dan area dekat tong), tidak melewati lapak, zombie, tiang lampu, atau bangku, dan tidak masuk celah tengah antarpanel (dites);
   - **state:** lari (memantul, condong), diam, duduk (memipih), kejar kunang-kunang (lompat lebih tinggi mengikuti kunang-kunang yang lalu terbang menghilang), lompat, kibas sesudah keluar genangan, senang;
   - di genangan memercik (riak dan percikan) dan pantulannya ikut terlihat;
   - `reactToCheckout()` membuatnya melompat dua kali sambil berputar, dipicu tombol "Greepy senang" di lab;
   - bayangan lembut berupa bayangan kontak yang mengecil saat melompat; urutan kedalaman benar terhadap tiang lampu, bangku, dan tong;
   - saat gerak dikurangi: duduk diam di satu tempat.
6. **Mutu otomatis** (`quality.ts`, memakai `FrameStats` dan ambang `GOVERNOR` dari perf.ts):
   - urutan turun: 1 riak dan percikan mati → 2 genangan gelap berkilau statis → 3 hujan separuh → 4 post-processing dan bayangan mati → latar cadangan;
   - histeresis: naik hanya sesudah 30 detik ringan, dan **terkunci** bila turun lagi dalam 60 detik sesudah naik.
7. **Lain-lain:**
   - fasad digabung per bahan (`mergeGeometries`), dari ±45 menjadi ±9 draw call;
   - latar cadangan CSS memakai gradasi langit baru;
   - lab: mutu Otomatis/Tinggi/Ringan, tingkat paksa 0–4, gerimis Mati/Ringan/Normal, "Greepy senang", dan HUD (tingkat, hujan, riak hidup, state greepy).

### Pemeriksaan

- **Vitest:** 377 tes lulus, termasuk 24 tes baru `hd2d/scene/b2b.test.ts`:
  - langit dan latar cadangan, peta kilau, garis kilau;
  - genangan di luar panel, bentuk mengikuti batu, cek basah, buffer riak;
  - hujan, tetesan ke genangan, `towardCamera`;
  - jalur dan perilaku greepy (memercik, kibas, senang, duduk saat gerak dikurangi);
  - tangga mutu (urutan, kecepatan turun, histeresis, kunci, cadangan).
- **Pest:** 437 lulus. **Lain-lain:** `tsc` bersih, Pint lulus. Lint hanya dua peringatan lama di `docs/referensi-karakter/alat/`.
- **Browser (Playwright, Intel UHD lewat ANGLE D3D11), konsol bersih:**

| Tingkat | Draw call | CPU p50 / p90 | Catatan |
| --- | --- | --- | --- |
| 0 (penuh) | 86, dan ±122 pada bingkai pantulan | 1,1–1,5 / 2,3 ms | |
| 2 | 85 | 1,2 / 1,9 ms | |
| 4 | 67 | 1,0 / 1,3 ms | |

  - FPS ±27 (batas loop 30), sesuai sasaran (< 200 draw call, CPU p50 < 3 ms);
  - pasang/lepas 20× dua putaran: sisa 0 geometri dan 0 tekstur, heap ±45 MB stabil;
  - gerak dikurangi: hujan 0, riak 0, greepy duduk, awan diam;
  - latar cadangan bergradasi langit baru tampil.
- **Kontras teks panel di atas latar baru** (diukur dari piksel nyata di bawah area panel, 1366×768 dan 1920×1080):
  - **dialog kiri bawah:** semua warna teks ≥ 4,56:1 (galat 4,56; krem 10,7; emas 7,6);
  - **panel kanan:** piksel paling terang adalah inti halo lampu kanan setelah bloom (putih). Di bagian atas gradasi panel (rgb 26,28,56 pada 0,86), **teks merah galat hanya 3,75:1**; krem 8,8, sekunder 4,85, emas 6,3, hijau 6,3. Di warna dasar panel, merah 4,61:1.
  - Tes kontras B1 tetap lulus karena hanya memakai warna dasar panel. Halo putih ini sudah ada sejak B2.
  - **Usulan (perlu izin karena menyentuh CSS panel B1):** pekatkan gradasi atas panel, misalnya rgb(18 19 40 / 0.92). Tes B1 juga diperketat agar memakai warna gradasi atas.

### Batasan

- Pantulan diperbarui ±10 Hz, sehingga pantulan greepy dan riak di buffer sedikit tertinggal dari gerak aslinya (riak di shader tetap tiap bingkai).
- Greepy tidak memakai peta bayangan lampu, hanya bayangan kontak, supaya peta bayangan tidak digambar ulang tiap bingkai.
- Awan dan bulan hanya terlihat di langit kiri dan kanan bangunan.
- Waktu GPU belum terukur. Angka resmi tetap dari laptop pemilik.

### Saran untuk tahap berikutnya

- Sesuai urutan pemilik: **Tahap 11B–11E (REST API)**, lalu B3–B6. Sonnet, upaya sedang.
- Bila disetujui: perbaikan kontras panel B1 (perubahan kecil CSS dan tes).

---

## Tahap HD-2D B2: Modul HD2DScene, adegan luar ruangan saat senja (27 Nov 2026)

Status: **selesai, menunggu persetujuan pemilik, belum di-commit.** Halaman kasir, Beranda, dan lab lama tidak disentuh. Tidak ada kredit Higgsfield yang terpakai.

### Yang sudah selesai

- **Modul `resources/js/hd2d/scene/`** (semua berkas baru, three@0.187.0 yang sudah terpasang, tanpa paket tambahan):
  - **`hd2d-scene.ts` (kelas `HD2DScene`):**
    - API: `create(host)`, `resize`, `setQuality('tinggi'|'ringan'|'otomatis')`, `setPostSwitches`, `setFrozen`, `flash()` (kilatan transaksi untuk B4), `getStats()`, `dispose()`. `dispose()` mengembalikan sisa geometri dan tekstur di GPU.
    - Adegan hanya menampilkan; tidak membaca atau menulis data.
  - **`assets.ts`:** objek `TEXTURES`/`SPRITES` yang menunjuk ke PNG Tahap A. Tiap slot punya cadangan piksel dari kode bila berkasnya gagal dimuat.
  - **`layout.ts`:** tata letak murni (fasad, meja, zombie, lampu, properti, kamera) dan proyeksi untuk tes.
  - **`post.ts`:** pass dari `three/addons`, berurutan RenderPass → clamp → UnrealBloomPass → tilt-shift horizontal dan vertikal → grading → OutputPass (ACES Filmic).
  - **`shaders.ts`:** clamp, grading (saturasi, split-toning senja, vinyet, kilatan, grain), langit bergradasi dengan dither 4×4, bintang, dan kunang-kunang.
  - **Lain-lain:** `build.ts` (pembangun objek dan `Bag` untuk dispose), `pixel-art.ts` (bulan sabit, isi etalase, siluet kota jauh dari kode), `logic.ts` (fungsi murni), `support.ts` (cek WebGL2 sebelum three dimuat).
- **Isi adegan:**
  - **Fasad:** dua badan bangunan. Sayap toko sedikit mundur sehingga sisi bangunan utama terlihat. Bertekstur plester + balok, atap genteng, alas papan kayu.
  - **Pintu, jendela, papan nama:** pintu kayu berbingkai. Jendela menyala memakai `MeshBasicMaterial` dengan warna di atas 1,0 (bukan emissive). Etalase berisi rak botol. Papan nama ramuan tergantung.
  - **Jalan dan meja lapak:**
    - jalan berbatu;
    - meja lapak dua lapis: palang belakang, botol, dan peti di lapisan belakang, kanopi dan badan meja di depan;
    - zombie (gambar pemilik, gerak "diam" 2 bingkai yang ada, tidak digambar ulang) berdiri di antaranya, diterangi lentera lapak.
  - **Cahaya:**
    - dua lampu jalan dengan `PointLight` oranye yang berkedip dan berbayangan, plus halo;
    - lentera dinding yang memakai kepala lentera dari sprite lampu jalan (bukan gambar baru).
  - **Properti:** tong, peti, tanaman, karung, bangku, semak, dan pohon sebagai sprite (`alphaTest` 0,5), dengan bayangan kontak.
  - **Langit:** senja bergradasi dengan bintang, bulan sabit, siluet kota dan kastel, kabut tipis, dan kunang-kunang.
  - **Kamera:** FOV 30, sudut tiga perempat sedikit di atas, parallax halus mengikuti kursor.
- **Aturan pemilik yang diterapkan:**
  - pass clamp sebelum bloom;
  - tilt-shift berfokus pada permukaan meja lapak, dihitung tiap bingkai dari proyeksi kamera;
  - pixelRatio paling besar 1,5;
  - `dispose()` lengkap;
  - cadangan gradien gelap bila WebGL2 tidak ada, three gagal dimuat, konteks hilang, atau terlalu lambat (mode otomatis);
  - `prefers-reduced-motion` mematikan parallax, kedip lampu, kunang-kunang, napas zombie, kelip bintang, dan grain bergerak;
  - loop 30 FPS yang ada (`startLoop`) berhenti saat tab tersembunyi; render juga berhenti saat adegan tidak terlihat (IntersectionObserver).
- **Dipakai ulang dari a3 dan diorama:** `FrameStats`/`PerfGovernor` (`perf.ts`), `startLoop`, pemuat dan gerak karakter pemilik (`reference-loader`, `transformFrame`, `motionFrame`, `frameAt`), serta pola dispose dan uji pasang/lepas.
- **Komponen React `components/hd2d/scene-backdrop.tsx`:** latar penuh. three dimuat dengan `import()` hanya bila WebGL2 tersedia. Komponen ini disembunyikan dari pembaca layar dan tidak menangkap klik.
- **Lab `/hd2d-scene-lab`** (`pages/hd2d-scene-lab.tsx`, hanya admin):
  - kendali: mutu Tinggi/Ringan/Otomatis, sakelar tiap pass, bekukan waktu, kilatan transaksi, latar cadangan, panel kasir contoh, uji pasang/lepas 20×;
  - HUD beban;
  - alamat `?bersih=1`, `?mutu=`, `?beku=1`, `?cadangan=1`, `?kasir=1`.
- **Perubahan kecil pada berkas lama:**
  - `routes/web.php`: satu rute lab di grup admin;
  - `resources/css/hd2d.css` (milik B1): kelas `.hd-latar-cadangan`.

### Keputusan teknis yang perlu diketahui pemilik

- **`PCFSoftShadowMap` sudah dihapus di three 0.187** (otomatis diganti dengan peringatan). Bayangan lembut dibuat dengan `PCFShadowMap` + `shadow.radius`.
- **`customDepthMaterial` tidak perlu dipasang manual:** three 0.187 otomatis memakai `map` + `alphaTest` material untuk peta bayangan, termasuk lampu titik. Bayangan tetap mengikuti bentuk sprite.
- **Pass clamp memakai cek bit (`floatBitsToUint`), bukan `isnan()`.** Kompiler shader D3D (ANGLE di Windows) memberi peringatan bahwa `isnan()` boleh dibuang.
- **Peta bayangan tidak digambar tiap bingkai.** Bendanya diam, jadi bayangan hanya diperbarui saat awal, saat ganti mutu, dan saat bingkai napas zombie berganti. Hasilnya, draw call turun dari 223 ke 109 dan CPU p50 dari 3,5 ke 1,4 ms.
- **Tekstur:** diperbesar nearest, sehingga piksel tetap tajam. Permukaan berulang (jalan, dinding, atap) memakai mipmap saat mengecil agar jalan jauh tidak berkilau.
- **Zombie diperbesar 1,9× dan berdiri di pijakan 0,3** supaya kepala dan bahunya tampil di antara meja dan kanopi. Akibatnya pikselnya lebih besar daripada piksel properti (perlu dinilai pemilik).

### Pemeriksaan

- **Vitest:** 353 tes lulus, termasuk 17 tes baru `hd2d/scene/scene.test.ts`:
  - aset: berkas ada dan ukurannya cocok, cadangan dari kode;
  - tata letak: zombie di antara lapisan meja, lampu, adegan terlihat di 16:9, 4:3, dan 16:10;
  - logika: pixelRatio ≤ 1,5, mode Ringan, gerak dikurangi, kedip lampu, garis fokus, pegas, kilatan;
  - gambar piksel dari kode, dan shader.
- **Pest:** 437 tes lulus, termasuk `Hd2dSceneLabTest` (admin bisa membuka; kasir dan bendahara ditolak; tamu diarahkan ke login).
- **Lain-lain:** `tsc` bersih, Pint lulus, `npm run build` berhasil. Potongan `hd2d-scene` 23,9 KB (gzip 9,3 KB); three memakai potongan bersama.
- **Lint:** dua peringatan lama di `docs/referensi-karakter/alat/`.
- **Browser (Playwright, Intel UHD Graphics lewat ANGLE D3D11), 1366×768 dan 1920×1080:**
  - konsol bersih;
  - Tinggi: ±27,5 FPS (batas loop 30), CPU p50/p90 1,4/2,0 ms, ±109 draw call, ±1.500 segitiga;
  - Ringan: CPU 1,0/1,3 ms, 91 draw call;
  - pasang/lepas 20× tiga putaran: sisa 0 geometri dan 0 tekstur; heap JS naik-turun 30–50 MB, tidak terus naik;
  - latar cadangan, konteks hilang (`WEBGL_lose_context`), dan gerak dikurangi: berfungsi.

### Batasan

- Waktu GPU belum diukur, karena pengukur GPU a3 bersifat privat di `webgl-view`. Angka resmi tetap dari pemilik di perangkatnya.
- Draw call ±91–109 berasal dari banyak kotak kecil fasad (bingkai, kusen, tiang). Kotak-kotak itu bisa digabung bila perlu.
- Puncak atap terpotong bingkai kamera, dan langit hanya terlihat di kiri dan kanan bangunan.
- Tombol Efek Tinggi/Ringan baru ada di lab. Pemakaiannya di halaman kasir menunggu keputusan pemilik; tombol Suara tidak relevan untuk B2.

### Saran untuk tahap berikutnya

- Sesuai urutan pemilik: **Tahap 11B–11E (REST API)** dulu, sebelum B3–B6. Sonnet, upaya sedang; Opus bila logika checkout atau stok bermasalah.

---

## Tahap HD-2D B1: Token desain dan komponen dasar (27 Nov 2026)

Status: **disetujui pemilik dan di-commit (`5c7f494`), lalu di-push bersama catatan ini ke `origin/feature/hd2d-ui`.** Cabang ini juga sudah di-push sebelum B1 sebagai cadangan, atas permintaan pemilik.

### Keputusan pemilik untuk sisa Tahap B (27 Nov 2026)

- **Urutan kerja:**
  1. B2 `HD2DScene`;
  2. Tahap 11B–11E (REST API);
  3. B3–B6;
  4. B7.

  Tiap tahap berhenti untuk persetujuan, satu tahap per sesi. B2 dikerjakan pemilik di sesi baru.
- **B3–B6, halaman yang diganti (hanya tampilan; alur, data, dan API tetap):**
  - **Login:** judul besar Cinzel berpendar emas, teks "klik untuk memulai" berkedip pelan. Form login memakai alur otentikasi yang sudah ada.
  - **Kasir utama:**
    - adegan `HD2DScene` sebagai latar penuh;
    - kanan: panel Daftar Barang dan Keranjang;
    - kiri atas: papan nama, jam, kasir, level, XP, jumlah transaksi, omzet;
    - kiri bawah: dialog zombie.
  - **Struk:** modal gulungan perkamen dengan animasi buka.
  - **Halaman lain** (laporan, produk dan stok, pengguna, pengaturan):
    - latar gelap buram, tanpa adegan 3D penuh;
    - panel dan tabel bergaya sama;
    - tabel tetap padat dan bisa diurutkan.
- **B7:** tes, lint, dan ringkasan biaya.
- **Tombol Suara On/Off dan tombol Efek Tinggi/Ringan: BELUM DIPUTUSKAN.**
  - Pesan pemilik berisi isian templat yang belum dipilih: "[ADA / TIDAK ADA]".
  - Spesifikasi HD-2D awal meminta kedua tombol itu. Sebaliknya, keputusan lama pemilik (Tahap 5D/5E) membuang tombol senyap dan mode hemat daya.
  - Harus ditanyakan sebelum B2 atau B4 membuatnya.
- **Aturan kredit Higgsfield:**
  - batas tambahan 8 kredit;
  - satu gambar per prompt (tanpa `batch_size`/`count` > 1), quality high, tanpa xhigh atau max;
  - selalu `estimate_image_cost` dulu, lalu tunggu persetujuan pemilik;
  - tidak ada generate ulang aset yang sudah ada, kecuali diminta.
  - Satu-satunya generate yang direncanakan: concept art senja 4k (±3,25 kredit) untuk latar layar judul, dan itu pun setelah disetujui.
    - Prompt: prompt v2 yang sama ditambah kalimat dari pemilik, "True low-resolution pixel art, as if drawn on a small pixel grid and scaled up with nearest neighbor: … Limited palette of at most 32 colors. Flat neutral lighting from the upper left with no baked-in shadows."
    - Hasilnya diperkecil nearest ke 960×540 agar pas digandakan 2× ke 1080p.
  - Catatan: jatah Unlimited Higgsfield ditolak dari Claude Code (lihat Tahap A). Generate lewat Claude chat hanya bila pemilik memintanya.

### Yang sudah selesai

- **Token desain:** `resources/css/hd2d.css` (variabel `--hd-*`, dipakai sebagai kelas `hd-*`) dan `resources/js/components/hd2d/tokens.ts`.
  - Warna sesuai spesifikasi: emas #e3c27a/#b8954f, krem #f1e8d6, sekunder #b9ad95, panel #0c0d1c 0,86, merah #e57a6a, hijau #9fd39a.
  - Font: Cinzel untuk judul, Spectral untuk isi. Angka memakai `tabular-nums`.
  - Fokus keyboard: garis emas 2 px.
  - `prefers-reduced-motion` mematikan kedip, animasi masuk, dan transisi.
- **Komponen** di `resources/js/components/hd2d/`, semuanya berkas baru:
  - **`panel.tsx`:** panel gelap setengah tembus, garis emas ganda, berlian di empat sudut, judul Cinzel.
  - **`button.tsx`:** tombol primer (emas) dan sekunder (garis emas); ukuran kecil, sedang, besar; keadaan nonaktif.
  - **`input.tsx`:** label, petunjuk, galat merah lembut yang terhubung lewat `aria-describedby`, awalan "Rp", mode angka.
  - **`tabs.tsx`:** tab bergaya menu game dengan berlian. Panah, Home, dan End berfungsi (pola tablist WAI-ARIA). Bila tidak muat, tab turun ke baris kedua.
  - **`list-row.tsx`:** `HdList` (listbox) dan `HdListRow`.
    - Isi baris: ikon piksel, nama asli, nama RPG miring emas sebagai hiasan, harga tabular, stok.
    - Baris terpilih punya kursor berlian berkedip; hover memberi gradasi emas.
    - Stok habis membuat baris redup. Kliknya tetap diteruskan agar penjaga bisa menjelaskan alasannya.
  - **`modal.tsx`:** di atas Radix Dialog yang sudah ada. Fokus terkunci di dalam, Esc menutup, dan fokus kembali ke pemicunya.
  - **`shopkeeper-dialog.tsx`:** potret zombie dada ke atas, memakai `BigPortrait` yang ada tanpa digambar ulang.
    - Kalimat muncul seperti diketik (45 huruf per detik). Pembaca layar menerima kalimat utuh lewat wilayah status.
    - Nada galat dan sukses punya warna sendiri.
  - **`banner.tsx`:** "Transaksi Selesai" beserta rincian, lalu memudar sendiri. Tidak menangkap klik, dan diumumkan lewat wilayah status.
  - **Pendukung:** `logic.ts` (fungsi murni) dan `use-reduced-motion.ts`.
- **Lab `/hd2d-lab`** (`pages/hd2d-lab.tsx`, hanya admin, data contoh):
  - semua komponen di atas latar `konsep-senja.png`, dengan susunan seperti kasir;
  - bisa dicoba: panah/Enter menambah barang, bayar kurang, bayar lebih, stok habis, modal, dan banner.
- **Perubahan kecil pada berkas lama** (bukan halaman):
  - `routes/web.php`: satu rute lab di grup admin;
  - `vite.config.ts`: Cinzel dan Spectral lewat `google()` dari laravel-vite-plugin, mekanisme yang sama dengan font yang sudah ada. Tanpa preload, jadi halaman lain tidak ikut mengunduh. Font diunduh saat build dan disajikan dari `public/build`.

### Pemeriksaan

- **Vitest:** 336 tes lulus, termasuk 13 tes baru `components/hd2d/hd2d.test.ts`:
  - token TS sama dengan CSS;
  - semua warna teks ≥ 4,5:1 bahkan bila panel berada di atas latar putih;
  - teks tombol emas, kolom isian, efek mengetik, tab, dan baris aktif.
- **Pest:** 433 tes lulus, termasuk `Hd2dLabTest` (admin bisa membuka; kasir dan bendahara ditolak; tamu diarahkan ke login).
- **Lain-lain:** `tsc` bersih, Pint lulus, `npm run build` berhasil.
- **Lint:** dua peringatan, keduanya di berkas lama `docs/referensi-karakter/alat/` yang tidak disentuh.
- **Browser (Playwright, 1366×768, 1920×1080, 390×844):**
  - konsol bersih;
  - tidak ada gulir mendatar di HP;
  - Cinzel dan Spectral termuat.

### Batasan

- Lab memakai gambar concept art sebagai latar sementara; adegan three.js baru dibuat di B2.
- Efek interaksi kasir (ikon di meja, percikan, total berputar, getar panel, bunyi, XP) belum ada. Itu bagian B4, bukan komponen dasar.
- Peringatan build "fontaine" berasal dari font lama (Instrument Sans, Pixelify Sans). Font baru sudah memakai `optimizedFallbacks: false`.

### Saran untuk tahap berikutnya

- **B2, `HD2DScene` eksterior** (three.js; memakai ulang pipa a3 dan pass dari `three/addons`; ada cadangan bila WebGL gagal): Opus, upaya tinggi.

---

## Tahap HD-2D A: Aset pixel art dari Higgsfield (27 Nov 2026)

Status: **aset selesai dan sudah dipasca-proses, belum di-commit.** Cabang: `feature/hd2d-ui`. Tahap B (mengganti frontend) belum dimulai.

### Keputusan pemilik

- **Lingkungan:** luar ruangan, yaitu jalan depan toko saat senja. Toko item fantasi berdinding plester dan balok kayu, atap genteng, jendela hangat, papan nama botol ramuan, meja lapak, jalan berbatu, lampu jalan, dan langit senja dengan bulan sabit.
- **Concept art:**
  - v1 memakai prompt saya; diganti setelah pemilik merevisi.
  - **v2 memakai prompt dari pemilik dan disetujui ("Pakai versi 2").** v2 menjadi referensi gaya untuk semua aset berikutnya dan sekaligus latar layar judul (tidak dibuat latar terpisah).
- **Penjaga toko:** hanya zombie (gambar pemilik), tidak dibuat dengan AI.
- **Ikon barang:** 9 ikon disesuaikan dengan kategori di database.
  - Minuman: air mineral, teh botol, kopi.
  - Makanan ringan: biskuit, keripik, cokelat.
  - Sembako: beras, mi instan.
  - Kebutuhan rumah: sabun.
  - Empat produk yang sudah ada (Air mineral 600 ml, Biskuit kelapa, Keripik singkong, Cokelat batang) semuanya punya ikon.
- **Batas kredit:** 15. Tiap generate didahului perkiraan biaya dan persetujuan.

### Yang sudah selesai

- **Aset di `public/assets/hd2d/` (24 berkas PNG, ±408 KB):**
  - `latar/konsep-senja.png` (672×380);
  - `tekstur/` jalan-batu, dinding-plester, atap-genteng, papan-kayu (256 px);
  - `properti/` lampu-jalan, tong, peti, tanaman-pot, pohon-kecil, semak, bangku, papan-nama-ramuan, meja-lapak, karung;
  - `ikon/` 9 barang di atas.
- **Pasca-proses** (skrip Node tanpa paket tambahan, memakai pembaca PNG `docs/referensi-karakter/alat/png.js`):
  - diperkecil 4× dengan nearest;
  - palet 32 warna per gambar atau lembar;
  - properti dengan alpha biner;
  - ikon dengan 4 tingkat alpha, agar botol, plastik, uap, dan gelembung tetap bening;
  - dipotong per komponen atau per sel;
  - serpih kecil dibuang.
- **`public/assets/hd2d/CREDITS.md`:** Higgsfield GPT Image 2.6, tanggal, dan job tiap aset.
- **`docs/hd2d-prompts.txt`:** prompt lengkap, job, resolusi, referensi, dan kredit tiap gambar.

### Biaya Higgsfield

| Aset | Resolusi | Kredit |
| --- | --- | --- |
| Concept v1 (tidak dipakai) | 2k | 2 |
| Concept v2 (disetujui) | 2k | 2 |
| 4 tekstur + 2 lembar properti | 1k, referensi v2 | 7,5 |
| Lembar 9 ikon | 1k, referensi v2 | 1,25 |
| **Jumlah** | | **12,75 dari batas 15** |

Saldo akun setelahnya 987,25 kredit. Tidak ada generate ulang, dan fitur Unlim atau gratis tidak dipakai.

### Temuan saat diperiksa

- **Uji ubin 3×3:**
  - jalan batu, genteng, dan papan kayu langsung tersambung mulus;
  - plester punya balok ganda di sambungan atas–bawah. Pola baloknya berulang tiap ±320 px, jadi tekstur dipotong ke baris 12–962 (tiga ulangan pola penuh) dan sekarang mulus tanpa kredit tambahan. Ukurannya menjadi 256×238 (tidak persegi; WebGL2 tetap bisa mengulang).
- **Ukuran "piksel seni" hasil AI tidak tepat di grid** (sekitar 4–6 px sumber). Karena itu sebagian piksel hasil kecil tampak sedikit tidak rata. Ini bawaan sumbernya.

### Batasan

- Berkas mentah (1024 px dan 2688×1520) hanya ada di scratchpad sesi dan tidak masuk repo. Bila hilang, bisa diunduh ulang dari Higgsfield lewat job di `docs/hd2d-prompts.txt`.
- Belum ada kode yang memakai aset ini. Itu bagian Tahap B.
- Tidak ikut di-commit tanpa keputusan pemilik: `.playwright-mcp/`, `docs/referensi-antarmuka/hd2d-acuan.png`, `docs/referensi-diorama/5h-a3/coba-*.png`.

### Saran untuk tahap berikutnya

- **B1, token desain dan komponen dasar** (Cinzel + Spectral dari Google Fonts, warna dari palet aset): Sonnet, upaya tinggi.
- **B2, `HD2DScene` eksterior three.js** (memakai ulang pipa a3: bloom, tilt-shift, kabut, olah warna, PointLight, penjaga performa): Opus, upaya tinggi.
- Sebelum B, pertimbangkan dulu menyelesaikan Tahap 11B–11E, karena menyentuh halaman yang sama.

---

## Tahap 5H langkah a3: Rantai cahaya sore (WIP, 26–27 Nov 2026)

Status: **belum selesai, di-commit sebagai WIP atas pilihan pemilik (27 Nov 2026), tanpa baris Co-Authored-By.** Tahap 5H kemudian **digantikan konsep baru** "toko item fantasi malam, aset Higgsfield" (lihat bagian keputusan di bawah). Kode a3 disimpan supaya bagiannya bisa dipakai ulang.

### Yang sudah ada di kode (lab `/diorama-3d-lab`)

- **Cahaya:**
  - matahari jingga rendah (±18°) dengan peta bayangan 1024;
  - penghalang sinar dinding kanan yang berlubang tepat di kaca jendela dan berkusen silang;
  - cahaya langit hemisfer + oklusi ambien di warna vertex;
  - dua lampu dinding (PointLight) + halo;
  - berkas sinar jendela, debu berkilau di dalam berkas.
- **Sprite karakter:**
  - ikut gelap-terang: uji sinar analitik per texel, sama dengan `sunVisible` di TS;
  - rim keemasan 1 texel;
  - bayangan kontak dan bayangan panjang (quad penghasil bayangan menghadap matahari, `customDepthMaterial`);
  - opsi garis luar.
- **Pipa pasca:** target resolusi dalam (+ tekstur kedalaman) → bloom dual Kawase 3 tingkat → blur ½ dan ¼ → satu komposit (nearest atau sharp bilinear, DOF atau tilt-shift, kabut, olah warna, vinyet, dither).
- **Kendali dan ukuran:**
  - HUD `?hud=1`;
  - penjaga performa tingkat 0–3;
  - sakelar per efek, `?efek=`, `?tingkat=`;
  - "Bekukan dunia", "Bandingkan dengan Canvas" (dunia sama, saat sama), uji pasang/lepas 20×.
- **Tes:** Vitest `three/a3.test.ts` (cahaya, geometri, efek, penjaga performa). Diorama 292 tes lulus; tsc dan lint bersih.

### Hasil ukur yang sempat diambil

Browser Playwright merender dengan **Intel UHD Graphics (grafis terpadu)** laptop pemilik.

- **Beban di 1920 × 1080, tingkat 0, semua efek:**
  - ±27,5 FPS (batas 30);
  - CPU 0,8–0,9 ms p50, 1,1–1,3 ms p90;
  - GPU 4,1–4,2 ms p50, 5,1–6,4 ms p90;
  - 20 draw call, ±1.000 segitiga.
- **Uji pasang/lepas 20× (4 putaran):**
  - sisa geometri dan tekstur di GPU selalu 0;
  - heap JS kembali ke ±14–15 MB saat istirahat, tidak bocor.

### Yang belum dikerjakan (karena arah diganti)

- Tangkapan per efek di 1366 × 768 dan 1920 × 1080, dan penilaian daftar cek bagian 7.
- Pemeriksa shader (agen) belum selesai: sesi berakhir sebelum hasilnya keluar.
- Pemeriksa threejs-devtools lewat proxy belum tersambung.
- `docs/referensi-diorama/5h-a3/coba-*.png` hanya tangkapan coba, tidak ikut di-commit.

---

## Keputusan pemilik 27 Nov 2026: konsep HD-2D "toko item fantasi malam"

- **Konsep baru menggantikan Tahap 5H** (toko koperasi sore, tanpa gambar AI). Langkah 5H b–d dibatalkan.
- **Aset gambar dibuat dengan Higgsfield** (paket Plus, 1.000 kredit). Biaya dan tiap generate menunggu persetujuan pemilik.
- **Karakter:** hanya zombie (gambar pemilik) yang dipakai, sebagai penjaga toko. Penjaga toko baru dari prompt (rambut putih, topi merah) tidak dibuat.
- **Cabang kerja baru:** `feature/hd2d-ui`, dibuat dari commit WIP a3.

---

## Tahap 5H langkah a2: Perabot, lampu, zombie, dan satu pelanggan (26 Nov 2026)

Status: **langkah a2 selesai dan disetujui pemilik (26 Nov 2026); di-commit di cabang `tahap-5h-diorama-3d` tanpa baris Co-Authored-By, belum di-push.** Keputusan sharp bilinear sebagai bawaan masih menunggu pemilik.

### Yang sudah selesai (semua di `/diorama-3d-lab`)

- **Perabot**: kotak bertekstur procedural, satu geometri dan satu draw call bersama balok toko. Posisi dan tinggi dari denah yang tidak berubah.
  - **Rak A**:
    - badan walnut, lis kuningan, tiga tingkat papan, tiang di tiap potongan;
    - **barang menurut `shelfFills`** (fungsi yang sama dengan Beranda). Isi tiap potongan menentukan barang mana yang tampil; letak barang tetap saat stok berubah;
    - muka depan rak dan kulkas dilukis ulang di atlas saat isinya berubah.
  - **Meja kasir**: permukaan marmer bertepi gelap, badan walnut dengan panel cekung, lis kuningan, plint.
  - **Kulkas**: badan krem enamel, tutup walnut, pintu kaca dengan empat rak dan botol menurut isi, gagang kuningan, kisi.
  - **Tanaman pot**: pot terakota (kotak kecil) + rimbun daun procedural sebagai sprite.
- **Lampu dinding kanan**: gambar lampu 5C yang sudah disetujui (`lampMatrix(false)`, mati, palet 24) ditempel di dinding seperti di Canvas (1 kolom gambar = 1 piksel layar).
- **Zombie** berdiri diam di tempat penjaga, di balik meja, dengan gerak "diam" yang sudah ada.
- **Satu pelanggan** dari `DioramaWorld` yang sama dengan Beranda: `stagePretend('pembeli')`, hanya animasi tanpa data.
  - Ia masuk, mengambil barang, antre, dilayani, lalu pergi; setelah toko kosong 1,5 detik, pembeli berikutnya masuk.
  - Logika jalan dan antrean tidak disentuh. Karakter, aksi, dan arah memakai `customerCharacter`, `headingOf`, `customerAction` yang sama dengan Canvas.
- **Atlas karakter**: bingkai dibuat saat pertama dibutuhkan (kanvas 1024², penempatan bertahap, diunggah sekali per bingkai bila ada yang baru).
- **Billboard 1 piksel gambar = 1 piksel dalam** (`three/sprite-quad.ts`):
  - **tanpa resample dan tanpa diskala menurut jarak**;
  - **titik pijak dibulatkan** ke sudut piksel; piksel kaki diletakkan seperti `drawImage(x − footX, y − footY)` di Canvas;
  - **kedalaman seluruh sprite = titik pijaknya** (digeser 0,05 ubin ke arah kamera supaya kaki menang dari lantai), jadi zombie tertutup meja dengan benar;
  - semua sprite dalam **satu draw call**;
  - memudar di ambang pintu memakai dither Bayer, seperti alfa di Canvas.
- **Sakelar perbesaran skala pecahan** di lab:
  - **nearest murni**, atau
  - **sharp bilinear**: nearest sampai kelipatan bulat di atas skala (×2 untuk 1,53), lalu linear turun ke skala sebenarnya, sehingga hanya batas antartexel yang dicampur, paling lebar 1 piksel.
  - Pada skala bulat keduanya identik.
- **Lembar tekstur 4×** kini juga berisi semua tekstur perabot dan lampu.

### Hasil penilaian di browser

- **Tangkapan layar:** `docs/referensi-diorama/5h-a2/`.
  - Panel pratinjau memotong tangkapan saat ukuran diemulasikan, jadi gambar ikhtisar diambil dari isi kanvas.
- **1920 × 1080** (skala Windows 125%): ×2 bulat, gambar dalam 960 × 540.
  - **3 draw call** (balok + perabot, sprite, perbesaran), 265 segitiga;
  - 3 sprite; 19 bingkai di atlas karakter setelah beberapa pelanggan.
- **1366 × 768:** ×1,53 pecahan, gambar dalam 896 × 503.
  - **Nearest vs sharp bilinear: sharp bilinear lebih rapi.**
    - Dengan nearest, lebar piksel bergantian 1 dan 2 piksel layar, sehingga tangga garis papan tidak rata dan lis kuningan rak tampak putus-putus.
    - Dengan sharp bilinear, tangga rata dan garis menyambung. Harganya tepi sedikit lebih lembut (campuran 1 piksel).
  - Usul: sharp bilinear menjadi bawaan untuk skala pecahan.
- **Keserasian karakter (penilaian saya):**
  - **Kepadatan piksel serasi.** Satu piksel karakter sama tinggi dengan satu texel dunia, dicek pada perbesaran 3–5×. Karakter tajam dan proporsinya terhadap meja dan rak sama dengan Canvas.
  - **Yang belum serasi: karakter tampak sedikit "ditempel".**
    - Belum ada bayangan kontak di kaki, karena cahaya baru di a3.
    - Pencahayaannya rata.
    - Garis tepi gelap dan warna jenuhnya lebih menonjol dari dunia yang redup.
  - Ini sesuai rencana untuk diselesaikan di a3 (bayangan kontak, bayangan panjang, rim, olah warna), bukan dengan mengubah gambar.
- Konsol bersih. FPS tidak terukur di panel pratinjau (0–2 bingkai/detik karena diperlambat browser).

### Pemeriksaan

- Vitest **305** lulus; baru: `three/a2.test.ts`, 12 tes:
  - tinggi perabot = denah;
  - palet dunia, dan lampu memakai gambar 5C apa adanya;
  - isi rak mengikuti stok dan letak barang tetap;
  - ukuran bingkai isi tetap;
  - kotak perabot dan muka menghadap kamera;
  - lampu 1 kolom = 1 piksel;
  - kotak sprite 1:1 dan kaki dibulatkan;
  - pelanggan memakai karakter yang sama dengan Canvas;
  - zombie;
  - penempatan atlas.
- Pest **429** lulus (`kasir_test`).
- tsc dan Pint bersih; lint bersih (2 peringatan lama di `docs/referensi-karakter/alat`).
- `npm run build`: potongan three **137,1 KB gzip**.
- `vp fmt` hanya dijalankan pada berkas yang dibuat atau diubah.
- **Tidak berubah:** Beranda, `DioramaCanvas`, `/diorama-lab`, dan sprite Canvas.

### Batasan

- Pelanggan kadang menuju Rak B atau dua kulkas lain yang belum digambar (perabot lengkap di langkah b). Ia juga masuk menembus dinding kiri karena pintu belum ada (langkah b).
- Zombie selalu memakai gerak "diam", juga saat logika sedang melayani (sesuai permintaan a2). Gerak melayani yang sudah ada dipasang di langkah b.
- Gerak karakter tetap "cara 1" yang sudah disetujui. Pergeseran dan regangan 1 piksel itu bagian dari animasi lama; renderer 3D sendiri tidak me-resample.
- Lampu kecil (7 × 9) dan sebagian tertutup kulkas, sama dengan letaknya di Canvas.

### Saran untuk langkah a3 (menunggu persetujuan a2)

- **Model dan upaya:** Opus, upaya tinggi, sesi baru.
- **Isi a3**, rantai cahaya sore sesuai rencana bagian 3:
  - matahari rendah lewat jendela (jendela di dinding kanan, `jendela` tile 11);
  - bayangan peta 1024 termasuk quad bayangan karakter yang menghadap matahari;
  - bayangan kontak elips di kaki sprite;
  - berkas sinar dan debu (debu mati bila `prefers-reduced-motion`);
  - lampu dinding menyala dengan `PointLight` + halo;
  - bloom, DOF/tilt-shift, kabut tipis, olah warna, vinyet, bayangan jatuh balok;
  - HUD `?hud=1` dan penjaga performa;
  - tombol "bandingkan dengan Canvas".
  - Sprite diberi pencahayaan adegan dan rim keemasan di shader, tanpa mengubah gambar.
- **Perlu keputusan pemilik sebelum a3:**
  - sharp bilinear sebagai bawaan untuk skala pecahan (usul: ya);
  - lensa perspektif atau ortografik tetap diputuskan setelah ada cahaya.

---

## Tahap 5H langkah a1: Diorama 3D, fondasi dan balok toko (26 Nov 2026)

Status: **langkah a1 selesai dan disetujui pemilik (26 Nov 2026); di-commit di cabang `tahap-5h-diorama-3d` tanpa baris Co-Authored-By, belum di-push.** Kemiringan bawaan 30° dan lantai 16 texel per ubin disetujui; alasannya dicatat di `docs/rencana-tahap-5h.md` bagian 1 dan 2.

- **Cabang:** `tahap-5h-diorama-3d`, dari `main` `fa52982` (sudah berisi Tahap 11A).
- **Tag:** `versi-aman-canvas` beranotasi di `fa52982`, **hanya lokal**. Belum di-push sampai pemilik memastikan repo GitHub privat.
- **Rencana lengkap:** `docs/rencana-tahap-5h.md`.

### Keputusan pemilik

- Rencana Tahap 5H disetujui.
- Paket `three@0.187.0` dan `@types/three@0.187.0` diizinkan dan sudah dipasang dengan versi pasti. Keduanya rilis 30 Okt 2026 (≥ 2 minggu), versi stabil terbaru, dan versi tipenya sama.
- `prefers-reduced-motion` dihormati: geser kamera mati bila sistem meminta gerak dikurangi. Debu menyusul di a3.
- Sesi ini hanya a1. Beranda, `DioramaCanvas`, dan `/diorama-lab` tidak disentuh.

### Yang sudah selesai

- **Halaman `/diorama-3d-lab`** (rute `diorama.lab3d`, hanya admin):
  - panggung 3D dengan pilihan kemiringan (30°/35°/40°), lensa (perspektif 10° atau ortografik), dan geser kursor nyala/mati;
  - mode **Layar penuh** (portal ke `<body>`, ukurannya sama dengan Beranda);
  - angka: skala, gambar dalam, draw call, segitiga, dan memori GPU;
  - **lembar tekstur 4×** beserta palet dunia.
- **three.js dimuat dengan `import()` dinamis**, sehingga potongannya terpisah: `webgl-view` 535 KB, **133,7 KB gzip** (anggaran ≤ 200 KB).
- **Antarmuka `DioramaView`** (`diorama/view/types.ts`) + **`WebGLView`** dasar (`diorama/three/webgl-view.ts`):
  - adegan dirender ke target resolusi dalam (sRGB 8-bit, nearest), lalu diperbesar dengan shader nearest;
  - geser kamera dibulatkan ke grid piksel dalam, dan sisa pecahannya diterapkan saat memperbesar;
  - `toScreen` sudah ada (untuk tombol pos di langkah c);
  - `pick` masih `null`, karena pelanggan baru ada di a2;
  - `dispose` melepas semua sumber daya;
  - `webglcontextlost` diteruskan ke `onLost`.
- **Kamera** (`camera-math.ts`, murni):
  - basis kamera arah 45°;
  - bingkai balok dengan target di **kedalaman tengah balok**. Tanpa ini lensa perspektif memperbesar balok ±13%, ditemukan dan diperbaiki saat dicoba;
  - pegas teredam kritis (±0,6 detik), geser ±0,15 ubin;
  - mati di layar sentuh dan saat gerak dikurangi.
- **Skala tampilan:**
  - bulat bila kelipatan bulat tidak mengecilkan balok lebih dari 20%;
  - selain itu pecahan, seperti diorama Canvas sekarang.
- **Palet dunia** (`three/palette-world.ts`): **55 warna**. Nada walnut dan beberapa warna dinding/rak sama dengan palet bahan v4. Palet antarmuka 24 warna tidak berubah dan dijaga tes.
- **Generator tekstur procedural** (`assets/procedural/`, berbenih, hanya palet dunia):
  - `brick`: alas 23 texel, lis kuningan, 3 lapis berselang, nada per bata, derau, sudut gempil, kotor ke bawah;
  - `wood`: papan walnut 4 texel, ruas acak berselang, serat, mata kayu; satu tekstur 192 × 144 untuk seluruh lantai, jadi papan menyambung lintas ubin;
  - `wall`: plester mawar/ivory berbintik halus, mahkota bergaris kuningan, lis kursi, panel wainscot, plint walnut; tinggi 80 texel;
  - `marble` dan `leaf` (untuk a2).
  - Pembantunya: `noise` dan `dither` (Bayer 4×4).
- **Atlas** (`assets/atlas.ts`):
  - shelf packing;
  - padding diisi ulangan tepi (anti-rembes);
  - UV dihitung dari atas;
  - `AtlasRegistry` dengan urutan prioritas sumber; kunci yang hilang jatuh ke sumber berikutnya.
- **Sumber aset:** `ProceduralSource` dengan kunci semantik (`tex/lantai/walnut`, `tex/dinding/kiri`, …). Paket berlisensi nanti cukup menjadi sumber kedua.
- **Balok toko** (`three/build-store.ts`):
  - lantai satu quad per ubin, dengan variasi kecerahan ±3%;
  - dua dinding (muka dalam, ujung, tutup), alas bata dua muka;
  - **satu geometri, satu bahan: 2 draw call per bingkai** (adegan + perbesaran), 233 segitiga;
  - belum ada cahaya; kecerahan per muka tetap (sisi +x 0,84), hanya agar bentuknya terbaca.

### Temuan saat dibuat (perlu diketahui pemilik)

- **Kepadatan texel:** rencana menulis "48 texel per ubin". Kenyataannya:
  - kamera berskala **45,25 piksel per ubin** (diagonal ubin 64 px, sama persis dengan Canvas);
  - **lantai dan arah sepanjang dinding 16 texel per ubin**;
  - **arah tegak 1 texel = 1 piksel**.

  Hanya dengan angka ini, pada kemiringan **30°**, tiap texel lantai menjadi langkah 2 × 1 piksel seperti garis iso pixel art (dicek pada perbesaran 4×). Karakter (a2) tetap 1 piksel = 1 texel.
- **Kemiringan 30° paling tajam.** Pada 35° dan 40° langkah texel lantai tidak rata lagi (1 dan 2 piksel bercampur), bisa dibandingkan di lab. Usul: 30° menjadi bawaan.
- **Lensa:** perspektif 10° dan ortografik hampir sama di mata. Ortografik sedikit lebih rata langkah pikselnya, perspektif memberi sedikit kesan kedalaman. Keputusan diserahkan ke pemilik setelah cahaya ada (a3).
- **Skala bulat:**
  - di 1920 × 1080 fisik (skala Windows 125%) didapat **×2 bulat**, gambar dalam 960 × 540;
  - di 1366 × 768 bulat ×1 terlalu kecil, sehingga dipakai pecahan (sekitar 1,6), sama dengan Canvas sekarang.

### Pemeriksaan

- **Tes:**
  - Vitest **293** lulus; baru: `palette-world`, `procedural`, `atlas`, `camera-math`, `build-store`;
  - Pest **429** lulus; baru: `Diorama3dLabTest` (admin, kasir/bendahara 403, tamu ke login).
- **Alat cek:**
  - tsc bersih;
  - lint bersih (2 peringatan lama di `docs/referensi-karakter/alat`);
  - Pint bersih;
  - `npm run build` berhasil.
- **Browser** (panel pratinjau, juga diemulasikan 1536 × 864 @ 125% = 1920 × 1080 fisik):
  - balok tampil utuh di panggung dan layar penuh;
  - lantai, dinding, dan alas tajam pada perbesaran 4×;
  - geser kursor bekerja;
  - konsol bersih.
- **FPS tidak bisa diukur di panel pratinjau** (diperlambat browser, 2–6 bingkai/detik seperti di 5F). Beban per bingkai sangat kecil (2 draw call). Pengukuran resmi oleh pemilik menyusul di a3 bersama HUD.
- `components/beranda/side-menu.tsx` sempat dirapikan otomatis oleh `vp fmt`, lalu dikembalikan: Beranda tidak berubah.

### Batasan

- Belum ada perabot, aktor, cahaya, bayangan, vinyet, atau bayangan jatuh balok (a2–a3).
- Pintu dan jendela belum digambar di dinding (jendela datang bersama sinar matahari di a3, pintu di b).
- Mode layar penuh menyembunyikan gulir halaman selama aktif.

### Saran untuk langkah a2 (menunggu persetujuan a1)

- **Model dan upaya:** Opus, upaya tinggi, sesi baru.
- **Isi a2:**
  - beberapa perabot sebagai kotak bertekstur procedural: 1 rak walnut berisi barang menurut `shelfFills`, meja kasir bermarmer + zombie diam, satu kulkas, satu tanaman pot dari tekstur daun;
  - **satu pelanggan** berjalan dari logika `DioramaWorld` yang ada (billboard menghadap kamera, kedalaman tegak di titik pijak, atlas karakter dari `reference-loader`);
  - satu lampu dinding (belum menyala; cahaya di a3).
- **Yang masih menunggu pemilik:** tag `versi-aman-canvas` boleh di-push atau tidak (setelah repo dipastikan privat). Kemiringan bawaan 30° sudah disetujui.

---

## Tahap 5G: Konsep v4 "cozy elegan" di diorama aplikasi (25 Nov 2026)

Status: **kedua langkah selesai dan disetujui pemilik; di-commit tanpa baris Co-Authored-By (`2f169ba`) dan sudah di-push ke GitHub (`origin/main`).**

### Asal-usul

- **Gambar konsep:** pemilik meminta konsep toko bergaya "cozy elegan". Higgsfield tidak bisa dipakai (paket Free, 0 kredit), jadi atas pilihan pemilik dibuat mockup pixel dari mesin diorama yang sama.
  - Hasilnya empat gambar 1920 × 1080: `docs/referensi-diorama/cozy-elegan/v1.png`–`v4.png`.
  - Pembuatnya `mockup.html`, yang dibuka lewat server Vite proyek dan bukan kode aplikasi.
- **Pilihan pemilik:** **v4** (mawar berdebu dan walnut, senja keemasan), **tanpa karpet di jalur kasir**, diterapkan ke diorama Beranda yang sebenarnya.
- **Keputusan pemilik:**
  - **palet bahan** ditambahkan; 24 warna lama tetap untuk karakter, barang, dan hiasan;
  - **rona hangat halus** siang dan senja;
  - **Tahap 5F di-commit dulu** (`e7ace4c`).

### Yang sudah selesai

- **Palet bahan** (`diorama/sprites/palette.ts`): `MATERIAL` berisi 23 warna:
  - walnut (7 nada), kuningan (2);
  - marmer, ivory, wainscot, panel, krem bayangan;
  - mawar, burgundi (2);
  - isi rak: madu, sage, kaca, kaca gelap, mawar muda;
  - latar.

  Fungsi pendukung: `M()`, `isMaterialColor`, dan `isSceneColor` (palet 24 atau bahan). `isPaletteColor` tetap 24 warna untuk karakter, barang, dan hiasan.
- **Langkah 1, ruangan** (`room-sprite.ts`):
  - dinding kiri mawar berdebu, dinding kanan ivory;
  - wainscot putih berpanel dengan lis kuningan, mahkota putih bergaris kuningan, dan plint walnut;
  - **lantai papan walnut** (`floorColorAt`): tiga nada, sambungan selang-seling, nat, dan serat; menggantikan ubin mint dan krem;
  - **inlay herringbone** krem dan burgundi berbingkai kuningan di depan pintu (`inlayRect`), menggantikan keset hijau;
  - **karpet di jalur kasir dihapus** (`drawRug` dibuang), dan antrean tetap berjalan di lantai papan;
  - alas balok berlis kuningan dan bata walnut;
  - kusen pintu walnut bergaris kuningan, gagang kuningan;
  - **latar, vinyet, dan bayangan efek** kini gelap hangat (`backdropColor`, `vignette`, `SHADOW_INK`).
- **Langkah 2, perabot dan cahaya:**
  - **rak:** badan dan papan walnut, lis kuningan di tepi atas depan, isi redup (`PRODUCTS`: burgundi, madu, sage, kaca, mawar muda, marmer); jumlah isi tetap mengikuti stok;
  - **meja kasir:** permukaan marmer, badan walnut berpanel, lis kuningan, kaki walnut gelap; bangku berdudukan walnut dengan kaki kuningan; komputer, scanner, laci, struk, dan layar tetap;
  - **vending → kulkas:** dua berbadan krem enamel, satu bening kebiruan, tutup walnut, kaca bening; papan "MINUM", lampu kedip, botol, dan tombol tetap;
  - **rona hangat** (`lighting.ts` `warmTint`): lapisan oranye soft-light di Beranda, siang 0,22 dan senja 0,32, malam tidak ada; tidak menangkap klik;
  - **sinar matahari siang** lebih keemasan (posisi tetap).
- **Tes:**
  - **baru:** lantai tanpa karpet di jalur antrean, inlay di depan pintu, pola papan, palet bahan pada rak, meja, kulkas, dan ruangan, serta rona hangat;
  - **disesuaikan:** latar, dan gagang pintu kuningan.
  - **Hasil:** Vitest 249 lulus, Pest 423 lulus; `npm run build`, tsc, lint, dan Pint bersih.
- **Dicoba di browser** (1093 × 614, `?waktu=siang|senja|malam`):
  - tampilan sesuai v4;
  - klik pelanggan menampilkan kartunya;
  - pos Kasir dan Inventaris terbuka;
  - konsol bersih di tab baru.

### Batasan dan hal yang perlu diketahui

- **Bentuk isi rak** masih "barang berdiri" dari sprite lama, hanya warnanya yang diganti. Papan "MINUM" tetap ada.
- **Rak terlihat cukup kosong** karena isinya mengikuti stok contoh yang sedikit.
- **Proses Vite menumpuk di Windows:** menghentikan tugas latar tidak mematikan proses anaknya. Empat proses lama sudah dimatikan dengan `taskkill /T`.
- **MariaDB XAMPP** mati tiap kali sesi berganti, lalu dinyalakan ulang dengan `mysqld --standalone`.

### Saran untuk tahap berikutnya

- **Pemilik mencoba di browsernya**, termasuk FPS di DevTools Performance (siang dan malam). (5F dan 5G sudah di-push; yang tersisa hanya pengukuran FPS.)
- **Bila ingin dipoles** (Sonnet, upaya sedang; perlu persetujuan karena mengubah sprite):
  - isi rak berbentuk toples, botol, dan kaleng sungguhan;
  - papan kulkas tanpa tulisan "MINUM".

---

## Tahap 5F: Diorama toko 2.5D bergaya HD-2D (25 Nov 2026)

Status: **ketiga langkah selesai; di-commit atas izin pemilik sebelum Tahap 5G (`e7ace4c`, tanpa baris Co-Authored-By) dan sudah di-push ke GitHub (`origin/main`).** Pengukuran FPS di browser pemilik masih ditunggu.

### Keputusan pemilik

- **2.5D di Canvas:** tanpa paket baru, tanpa three.js.
- **Warna:** sprite tetap 24 warna palet; warna campuran hanya untuk efek (cahaya, bayangan, bloom, blur).
- **Latar:** biru gelap dengan vinyet.
- **Tidak berubah:** denah toko, karakter, klik pelanggan, tombol pos, siang/senja/malam, bunyi, data stok di rak, dan loop 30 FPS.
- **Teknis:**
  - bloom di kanvas kecil yang hanya digambar ulang bila ada yang berubah;
  - tilt-shift memakai `backdrop-filter`, dengan cadangan `@supports`;
  - bayangan tanpa `ctx.filter`;
  - kanvas tetap `pixelated`;
  - saat malam, sinar matahari hilang, oklusi dan bayangan melemah, dan muncul kolam cahaya di bawah lampu;
  - tanpa tombol kualitas.
- **Ukuran (catatan Langkah 1):** kanvas 464 dengan alas 17 px juga dicoba. Skalanya hanya naik 3,4% (1,279 → 1,323 di 1093×614), jadi tetap 480 dengan alas 23 px.

### Yang sudah selesai

- **Langkah 1, balok toko melayang:**
  - kanvas 768 × 432 → **768 × 480** (`CANVAS_H`); `ORIGIN` tetap, jadi semua posisi lama sama;
  - alas balok setebal **23 px** berpola bata (`room-sprite.ts` `drawBase`/`baseFaceColor`): lis hijau, garis bayangan, tiga lapis bata selang-seling, garis bawah, hanya warna palet; sisi kiri terang dan sisi kanan gelap;
  - **bayangan jatuh** lembut di bawah balok (`render/depth.ts` `drawBlockShadow`, lapisan bertumpuk);
  - latar kanvas dan layar biru malam `C(24)` (`backdropColor` sama di semua waktu);
  - **vinyet** CSS di Beranda (`lighting.ts` `vignette`), makin pekat saat senja dan malam, di atas kanvas dan di bawah tombol pos.
- **Perbaikan layar pendek (catatan Langkah 1):** di 1093 × 614 (1366 × 768 dengan skala Windows 125%), tombol Keluar di menu ikon terpotong (sampai 660 px). Ini masalah lama. Pada tinggi layar ≤ 680 px, tombol menu kini 40 px dan jaraknya lebih rapat (`side-menu.tsx`, `dashboard.tsx`), sehingga menu berakhir di 554 px.
- **Langkah 2, kedalaman** (`render/depth.ts`):
  - **oklusi sudut:** lantai di kaki kedua dinding dan pojok belakang, kaki dinding, dan sudut tegak; digambar di "ruang lantai" lewat `setTransform`, sehingga gradasinya sejajar dinding;
  - **bayangan kontak perabot:** jejak tiap perabot sedikit dilebarkan, bergeser menjauhi jendela (makin tinggi makin jauh), dan dipotong ke bidang lantai;
  - **bayangan karakter:** belah ketupat keras diganti elips lembut pra-render, ikut memudar bersama pelanggan di pintu;
  - **kekuatan:** siang 100%, senja 80%, malam 60% (`shadowStrength`).
- **Langkah 3, cahaya:**
  - **sinar matahari dari jendela** (`render/sunlight.ts`):
    - siang kuning, jatuh di lantai kosong di samping penjaga Inventaris; senja oranye, lebih panjang; malam tidak ada;
    - wujudnya berkas di udara (selubung cembung kaca + bidang lantai) dan bidang lantai berpinggir lembut;
  - **kolam cahaya** di lantai di bawah kedua lampu dinding saat senja dan malam;
  - **bloom:**
    - `renderGlow` menggambar kaca jendela dan pintu, lampu, papan "MINUM" yang menyala, layar kedua meja, dan koin ke kanvas **192 × 120**;
    - kanvas itu digambar ulang hanya bila kuncinya berubah (`glowKey`);
    - `DioramaCanvas` memperbesarnya dengan CSS `blur` + `mix-blend-mode: screen`, dengan kepekatan menurut waktu;
  - **tilt-shift:** 22% atas dan 18% bawah area diorama (`.diorama-tilt` di `app.css`, blur sekitar 1,2 × skala); tanpa dukungan `backdrop-filter`, diganti gradasi gelap tipis;
  - **hanya di Beranda:** bloom, tilt-shift, dan vinyet; halaman Diorama lab tetap memakai balok, bayangan, dan sinar.

### Pemeriksaan sebelum commit (25 Nov 2026)

- **Konsol:** muat ulang penuh di tab baru, konsol bersih (tanpa "SHORT is not defined"). Galat lama itu dari versi sementara `side-menu.tsx` yang sudah diperbaiki.
- **Fungsi tetap jalan:**
  - klik pelanggan menampilkan kartunya ("Ninja berjubah awan merah, Hanya melihat-lihat");
  - pos Kasir dan pos Inventaris membuka panelnya.
- **Lapisan:**
  - kartu "Hari Ini" dan menu ikon di luar lapisan diorama, dilukis sesudahnya;
  - tombol pos di lapisan z-2 di atas tilt-shift (z auto);
  - tidak ada yang ikut buram, dicek dengan perbesaran gambar.
- **Performa:**
  - **FPS sungguhan tidak bisa diukur di panel pratinjau**, karena jendela Claude tidak tampil di layar dan browser memperlambat halaman (rAF 3,7/detik);
  - sebagai gantinya, beban diukur langsung: 300 bingkai dirender berturut-turut dengan kode yang sama;
  - **median 0,7 ms (siang) dan 1,4 ms (malam) per bingkai**, rata-rata 3,6–5,2 ms, bloom rata-rata 0,15 ms dan digambar ulang di 25 dari 300 bingkai;
  - ada lonjakan acak 15–85 ms, tetapi bagian yang diukur (perabot, karakter, bayangan, cahaya malam, drawImage) masing-masing < 1 ms saat lonjakan, jadi lonjakan itu dari halaman yang diperlambat atau pembersihan memori, bukan dari kode diorama;
  - batas 30 FPS = 33 ms per bingkai;
  - **perlu dikonfirmasi pemilik** di browsernya dengan DevTools Performance, siang (`?waktu=siang`) dan malam (`?waktu=malam`).
- **Hasil pemeriksaan:**
  - `npm run build` (vite build) berhasil;
  - Pest 423 lulus; Vitest 245 lulus;
  - tsc bersih; lint bersih (2 peringatan lama di `docs/referensi-karakter/alat`); Pint bersih.
- **`git status`:** hanya berkas Tahap 5F, tanpa berkas tak sengaja. `public/build` diabaikan git.
  - **diubah:** `app.css`, `side-menu.tsx`, `diorama-canvas.tsx`, `fit.test.ts`, `iso.ts`, `lighting.ts`, `placeholder-renderer.ts`, `room-sprite.ts`, `room.test.ts`, `dashboard.tsx`;
  - **baru:** `render/depth.ts`, `render/depth.test.ts`, `render/sunlight.ts`, `render/sunlight.test.ts`.

### Batasan dan hal yang perlu diketahui

- **Ukuran tampilan:** di 1366 × 768 skala diorama turun dari sekitar 1,78 ke 1,6 karena kanvas lebih tinggi (tinggi layar yang membatasi).
- **Sinar matahari saat senja** sebagian jatuh di balik meja Inventaris, karena jendela berada di ujung dinding yang padat perabot.
- **Isi rak** masih bergambar buku, bukan barang dagangan seperti di prompt HD-2D. Itu bagian sprite rak yang sudah ada dan tidak diubah di tahap ini.
- **Riwayat kerja:** saat membandingkan ukuran, `git checkout` sempat mengembalikan `iso.ts` ke versi commit. Perubahannya dipulihkan dan dicek ulang.

### Saran untuk tahap berikutnya

- **Pemilik mencoba di browsernya:** FPS di DevTools Performance (siang dan malam), di layar 1366 × 768 dengan skala 125% bila ada. (Commit dan push sudah dilakukan.)
- **Bila ingin dipoles lagi** (Sonnet, upaya sedang): isi rak menjadi barang dagangan dan jendela kedua agar sinar matahari jatuh di area lebih lapang. Perlu persetujuan, karena mengubah sprite dan denah.

---

## Tahap 10: REST API kasir dan stok, checkout all-or-nothing (24 Nov 2026)

Status: **selesai, hasil dan dokumen menunggu persetujuan pemilik, belum di-commit.**
- **Pemicu:** soal tugas Tema 3 (Smart Koperasi System) mewajibkan "Klien App Kasir, REST API perhitungan total & mutasi stok". Bagian "30% Hard Problem"-nya meminta checkout multi-barang yang di-rollback seluruhnya bila satu barang gagal.
- **Keputusan pemilik:**
  - token Sanctum;
  - layar kasir ikut memakai API;
  - kunci berurutan (anti-deadlock);
  - API stok = checkout + baca mutasi.
- **Aturan uang dan stok tidak berubah:** harga dari server, stok tidak boleh minus, ledger hanya-tambah.

**Catatan riwayat git:** atas permintaan pemilik, baris `Co-Authored-By: Claude` dihapus dari ke-34 commit lama, lalu di-force-push ke GitHub (`MainAjah/kasir-pixel`). Hash commit lama yang disebut di catatan tahap sebelumnya tidak cocok lagi. Branch lokal `cadangan-sebelum-rewrite` menyimpan riwayat lama.

### Yang sudah selesai

- **Paket dan skema:**
  - `laravel/sanctum` lewat `php artisan install:api`: `config/sanctum.php`, `routes/api.php`, satu migration baru `personal_access_tokens` (sudah dijalankan di database `kasir` atas izin pemilik);
  - `statefulApi()` di `bootstrap/app.php`;
  - `HasApiTokens` di `User`;
  - migration lama tidak diubah.
- **Endpoint `/api/v1`** (dokumentasi di `docs/api.md`):
  - `POST`/`DELETE token`;
  - `GET produk` dan `produk/{id}`;
  - `POST keranjang/hitung` (perhitungan total, tidak menyimpan);
  - `POST penjualan` (checkout);
  - `GET penjualan/{id}`;
  - `GET produk/{id}/mutasi` (admin).

  Dijaga `auth:sanctum` + `role:` yang sama dengan rute web. `EnsureUserIsActive` kini menjawab 403 JSON untuk API.
- **Logika:**
  - `App\Actions\Pos\PriceCart` (baru): perhitungan harga yang dipindah apa adanya dari `CompleteSale`, dipakai bersama oleh endpoint hitung dan checkout;
  - `CompleteSale` mengunci semua produk keranjang sekaligus menurut urutan id sebelum menulis apa pun, dan transaksinya dicoba ulang paling banyak 3 kali bila database melaporkan deadlock;
  - `StockException::insufficient()` membawa barang yang gagal (`productId`, `productName`, `available`, `requested`), dan `AdjustStock` mengirim id produknya. Pesan tidak berubah.
- **Jawaban checkout:**
  - `201` berisi nota dan `receipt_url`;
  - `409` bila stok kurang, dengan `rolled_back` dan `failed_item`;
  - `422` untuk aturan kasir dan validasi.
- **Layar kasir:**
  - Proses Pembayaran memanggil `POST /api/v1/penjualan` (`lib/checkout.ts`, cookie sesi + `X-XSRF-TOKEN`);
  - bila berhasil, membuka struk dan memasang flash `sale.completed`, sehingga kartu Transaksi Berhasil dan diorama tetap jalan;
  - bila gagal, baris barang penyebabnya ditandai merah ("Barang ini membatalkan transaksi") dan keranjang tetap utuh.

  Rute web lama `POST /kasir/penjualan` dibiarkan sebagai cadangan beserta tesnya.
- **Tes:**
  - **Pest baru** `tests/Feature/Api/` (30 tes):
    - token: benar, salah, nonaktif, dicabut;
    - akses 401/403 per peran dan nota kasir lain;
    - panggilan lewat sesi;
    - produk, hitung total (harga server, dua satuan, tidak menulis), checkout sukses;
    - **skenario soal persis:** 5 barang, barang ke-4 habis dibeli kasir lain di antara hitung dan bayar → 409, tanpa sisa nota, baris, pembayaran, atau mutasi, dan stok kelima barang tetap;
    - urutan kunci terbalik dan dua satuan;
    - aturan kasir 422.
  - **Vitest baru** `lib/checkout.test.ts`.
  - **Hasil:** 423 tes Pest dan 227 tes Vitest lulus; Pint, tsc, dan lint bersih.
- **Dicoba sungguhan:**
  - **browser sebagai kasir:** keranjang dengan Keripik melebihi stok → 409, baris merah, dan stok Air mineral tidak berubah. Setelah jumlah dibetulkan → Transaksi Berhasil.
  - **curl dengan token:** hitung 4 barang dengan barang ke-4 Cokelat stok 0 → checkout 409 dengan `failed_item` Cokelat, stok keempat barang tetap, tanpa token 401, lalu token dicabut.
- **Dokumen:**
  - `docs/api.md` (baru);
  - bagian REST API di README;
  - `docs/desain.md` bagian 3 baru (all-or-nothing, kunci berurutan, coba ulang), sehingga nomor bagian lain bergeser;
  - `docs/presentasi.md`: langkah demo skenario soal (dua jendela atau Postman) dan pertanyaan 19–23.

### Batasan dan hal yang perlu diketahui

- **Deadlock** sungguhan tidak bisa diuji dengan Pest satu koneksi. Pencegahannya dijelaskan dan didemokan dengan dua jendela.
- **Data `kasir`** bertambah satu penjualan dari uji coba browser (Air mineral 1 + Keripik 1, Rp 12.000), dan ada satu token uji yang sudah dicabut.
- **Data demo** hanya 4 produk, dan Cokelat stoknya 0. Untuk demo dua jendela, isi dulu stok Cokelat (langkah di `docs/presentasi.md`).
- **MariaDB XAMPP** beberapa kali mati di sesi ini dan dinyalakan ulang dengan `mysqld --standalone`.

### Saran untuk tahap berikutnya

- **Latihan demo** skenario soal dengan `migrate:fresh --seed`, termasuk Postman.
- **Temuan review Tahap 9** (halaman `/`, akun demo hanya lokal, teks login, `.env.example`, sisa starter kit) masih menunggu keputusan pemilik: Sonnet, upaya sedang, satu sesi.
- **Bonus Tahap 7/8** bila waktu masih ada.

---

## Tahap 9: Review ringan, README, bahan presentasi (24 Nov 2026)

Status: **selesai, disetujui pemilik.** Dokumen di-commit (dd0a76e). Tahap 7 dan 8 (bonus) dilewati atas keputusan pemilik. Kode tidak diubah, tidak ada paket baru, dan logika, angka, serta hak akses tetap.

### Yang sudah selesai

- **Review ringan (hanya membaca):**
  - Pest 393 lulus (`kasir_test`), Vitest 223 lulus;
  - tsc, Pint, dan lint bersih; 2 peringatan lint hanya di `docs/referensi-karakter/alat/*.js`.
- **`README.md`:**
  - gambaran dan tiga peran, fitur per peran;
  - kebutuhan sistem;
  - instal dari nol di XAMPP/MariaDB, akun demo dengan peringatan;
  - menjalankan aplikasi dan tes, struktur folder, catatan aset.
- **`docs/desain.md`:**
  - ledger hanya-tambah (`AppendOnly`), void di `sale_voids`, harga dari server, uang bilangan bulat, hak akses, diorama;
  - batasan yang jujur: tanpa trigger database, keserentakan sederhana, polling 5 detik, bunyi tanpa tombol senyap;
  - tabel hal yang sengaja tidak dibuat.
- **`docs/presentasi.md`:** persiapan, alur demo sekitar 6 menit (kasir lalu admin), poin per fitur, dan 19 pertanyaan dosen beserta jawabannya.

### Temuan review yang belum diperbaiki (menunggu keputusan pemilik)

| Keparahan | Temuan |
| --- | --- |
| Sedang | Halaman `/` masih sambutan bawaan Laravel (bahasa Inggris). Naskah demo memakai `/login`. |
| Sedang | `DatabaseSeeder` membuat 3 akun demo bersandi `password` di semua lingkungan (data contoh sudah dibatasi `local`). |
| Sedang | Karakter (zombie, gurita) dan gambar barang tampak dari karya/merek lain; dicatat sebagai aset khusus tugas. |
| Rendah | Login, lupa sandi, dan Settings masih bawaan starter kit berbahasa Inggris; Appearance tidak berpengaruh. |
| Rendah | Tombol "Simpanan anggota" di kasir "segera hadir"; halaman Anggota belum bertema pixel. |
| Rendah | 10 berkas sisa starter kit tidak terpakai (`nav-main`, `nav-footer`, beberapa `ui/*` dan layout). |
| Rendah | `.env.example` masih `APP_NAME=Laravel`, `DB_DATABASE=_scaffold` (dijelaskan di README). |

Tidak ditemukan rahasia yang ter-commit (`.env` di-ignore) dan tidak ada rute aplikasi tanpa penjagaan.

### Catatan

- MySQL XAMPP sempat mati sehingga Pest menggantung. Dinyalakan lagi dengan `mysqld --standalone`, lalu tes diulang dan lulus.
- Alur penjualan dan pembatalan di naskah demo tidak dicoba di browser supaya database `kasir` tidak berubah. Label tombolnya sudah dicocokkan dengan kode.

### Saran untuk tahap berikutnya

Semua tahap inti dan Tahap 9 selesai.

- **Pilihan kecil sebelum presentasi** (Sonnet, upaya sedang, satu sesi):
  - arahkan `/` ke login;
  - batasi akun demo ke `local`;
  - terjemahkan teks login;
  - rapikan `.env.example`;
  - hapus sisa starter kit.

  Semuanya perlu izin satu per satu.
- **Bila waktu masih ada:** bonus Tahap 7 (SHU dan pinjaman, Sonnet upaya sedang, plan mode dulu) atau Tahap 8 (Reverb).
- **Latihan demo** sekali dengan `migrate:fresh --seed`.

---

## Tahap 5E-2: Tema pixel bagian 2, inventaris dan halaman tabel (23 Nov 2026)

Status: **selesai, ketiga langkah disetujui pemilik, sudah di-commit (746871a).** Tidak ada migration, tidak ada paket npm atau composer baru, dan tidak ada perubahan aturan uang, stok, atau hak akses. Server hanya mendapat bacaan baru: kartu angka, daftar Stok Keluar, detail penerimaan, dan `image_url`. Semua penulisan stok tetap lewat `AdjustStock` dan `ReceiveStock` yang tidak disentuh.

### Yang sudah selesai

- **Langkah 1, Inventaris (Produk):**
  - **Kepala bersama** (`components/inventory/inventory-header.tsx`):
    - 4 kartu angka: Total produk, Stok tersedia, Stok menipis, Stok habis;
    - tab Daftar Barang, Stok Masuk, Stok Keluar. Dua tab terakhir hanya tampil untuk admin.
  - **Sumber angka kartu:** `App\Actions\Inventory\InventoryStats`, hanya membaca produk aktif.
    - Stok dari `Product::withStock` dan status dari `InventoryReport::statusFor`, jadi menipis + habis = angka "Stok menipis" di Beranda.
    - Stok tersedia = jumlah stok (satuan dasar) dari produk yang stoknya > 0.
  - **Tabel Daftar Barang:**
    - gambar barang per baris (`ProductThumb`); bila belum ada gambar, ikon kardus pixel;
    - lencana Aman/Menipis/Habis (`stockStatus` yang sama dengan kasir);
    - ikon Kartu stok dan Ubah (Ubah khusus admin);
    - pagination "Menampilkan x–y dari z".
  - **Tombol dan potret:** tombol "Tambah Produk" tetap ada (admin). Potret gurita di kanan bawah (`GuardCorner`, disembunyikan di layar kecil).
  - **Halaman baru Stok Keluar** (`/stok-keluar`, hanya admin, hanya membaca):
    - mutasi keluar dari penjualan dan koreksi minus, dengan nomor nota dan tanda "dibatalkan" untuk penjualan yang di-void;
    - controller `StockOutController`, relasi baru `StockMovement::saleItem()`.
- **Langkah 2, Barang masuk, Supplier, Penyesuaian stok:**
  - **Detail penerimaan baru** (`/penerimaan-barang/{id}`, hanya admin, hanya membaca):
    - supplier dengan kontak dan alamat, tanggal, pencatat, dan catatan;
    - daftar item dengan satuan input, konversi, qty dasar, dan harga beli, beserta total;
    - nomor di daftar Barang masuk menaut ke halaman ini.
  - **Form bergaya pixel:** Barang masuk, Penyesuaian stok, Supplier, dan Produk memakai `PixelPanel` dan kelas `.pixel-form` (isian bertepi tinta, fokus biru tua).
  - **Halaman lain:** daftar Supplier, Kartu stok, dan Kategori ikut diberi gaya.
  - Judul breadcrumb koreksi stok menjadi "Penyesuaian stok", sama dengan menu.
- **Langkah 3, Laporan, Pengguna, Hak akses:**
  - **Laporan penjualan dan inventaris:**
    - kartu angka berikon dengan warna palet;
    - tombol periode bergaya tab; Ekspor CSV dan Terapkan bergaya tombol pixel;
    - tabel berkepala krem; batang harian kunyit;
    - potret di kanan bawah: zombie di laporan penjualan, gurita di laporan inventaris;
    - kartu laporan inventaris memakai 5 kolom hanya di layar sangat lebar (di 1366 px tersusun 3 + 2), supaya "Nilai stok" tidak terpotong.
  - **Pengguna:** tombol Tambah pengguna, ikon Ubah, dan tombol Aktifkan/Nonaktifkan seperti di Supplier. Form pengguna memakai panel pixel.
  - **Hak akses:**
    - kartu peran berbingkai pixel;
    - centang matriks dalam kotak hijau daun;
    - tombol Simpan ganti peran bergaya pixel.
- **Komponen bersama baru** (`components/pixel/`):
  - `styles.ts`: kelas tombol utama dan kedua, tombol ikon, tombol Aktifkan/Nonaktifkan, tab, isian, serta kepala, badan, dan baris tabel;
  - `pixel-glyph.tsx`: glif 8 × 8 untuk ubah, kartu, cari, awas, habis, masuk, keluar, tambah;
  - `pixel-panel.tsx` dan `guard-corner.tsx`.
- **Komponen lama yang berubah tampilannya:**
  - `StatCard`: ikon dan warna, dipakai juga di laporan;
  - `Pagination`: kotak pixel dan keterangan jumlah;
  - `BigPortrait`: opsi `flip`;
  - `PeriodFilter`.
- **Perubahan lain:**
  - grup menu Inventaris kini ikut menyala di `/stok-keluar` (`MenuGroup.paths`);
  - **AccessMap** mendapat baris "Stok keluar (daftar mutasi)" untuk admin.
- **Judul ganda:** judul di isi halaman-halaman di atas diganti satu kalimat keterangan, karena judul sudah ada di header. Usulan ini tercatat "perlu izin" di 5E-1 dan terlihat di tiap langkah yang disetujui.
- **Tes:**
  - **Pest baru:** `Inventory/InventoryHeaderTest` dan `Inventory/StockReceiptDetailTest`. Isinya: kartu angka, `image_url`, isi Stok Keluar (termasuk penjualan yang dibatalkan), detail penerimaan, serta 403 untuk kasir dan bendahara.
  - **Vitest:** `menu.test.ts` ditambah pemeriksaan tautan aktif Stok Keluar.
  - **Hasil:** 393 tes Pest dan 223 tes Vitest lulus; Pint, tsc, dan lint (`resources/js`) bersih.
- **Dicoba di browser** (1366 × 768):
  - **sebagai admin:** semua halaman di atas;
  - **sebagai kasir:** hanya tab Daftar Barang, tanpa aksi dan tanpa Tambah Produk.

### Batasan dan hal yang perlu diketahui

- **Tidak dibuat:** Stock Opname, menu Pembelian, Pengaturan, dan Koperasi, sesuai permintaan. Halaman Anggota tidak disentuh.
- **Tanpa potret:** Pengguna dan Hak akses tidak diberi potret penjaga karena tidak termasuk pos mana pun. Mudah ditambahkan bila diinginkan.
- **Font pixel hilang setelah Vitest:** masih terjadi, karena usul perbaikannya belum diizinkan. Jalankan ulang Vite setelah `npx vp test`.
- **Peringatan lint lama:** peringatan di `docs/referensi-karakter/alat/*.js` sudah ada sejak sebelumnya dan bukan bagian tahap ini.
- **Komentar migration:** komentar di migration gambar produk yang menyebut "rak diorama" tetap dibiarkan, karena migration lama tidak diubah tanpa izin.
- **Belum digayakan:** dialog batal penjualan di riwayat kasir masih komponen bawaan (dari 5E-1).

### Saran untuk tahap berikutnya

**Tahap 7** (bonus: SHU dan pinjaman sederhana): **Sonnet, upaya sedang**, sesuai tabel di `claude.md`.

- **Plan mode lebih dulu:** tahap ini menyentuh uang dan simpanan, jadi aturan pinjaman, angsuran, dan pembagian SHU perlu disetujui sebelum ada kode.
- **Ledger:** pinjaman dan SHU mengikuti pola ledger yang hanya bisa ditambah (`savings_ledger`, `PostSaving`), dengan tes Pest wajib.
- **Pos Koperasi** di Beranda masih ditunda. Bila halaman Anggota ikut diberi gaya pixel, pakai ulang `components/pixel/` dan `PixelTable`.
- **Bila bonus Tahap 7 dan 8 dilewati,** lanjut ke **Tahap 9** (review ringan, README, bahan presentasi): Sonnet, upaya sedang.
- Mulai sesi baru setelah mengganti model.

---

## Tahap 6D: Tambah produk dari sidebar dan pos Kasir (23 Nov 2026)

**Revisi 23 Nov 2026 (setelah 5E-2), atas permintaan pemilik:** pilihan "Tambah produk" di pos Kasir dan menu "Tambah Produk" di grup Kasir pada sidebar **dihapus lagi**. Form tambah produk (dengan pemilih gambar) tetap ada lewat Inventaris → Produk → tombol Tambah Produk, dan tetap khusus admin. Tes `DashboardPostTest` dan `menu.test.ts` disesuaikan.

Status: **selesai, disetujui pemilik, sudah di-commit (e383815).** Tugas kecil di luar tabel tahap: CRUD produk sudah ada sejak Tahap 2, jadi yang dikerjakan hanya memunculkannya. Tidak ada migration, tidak ada paket baru, dan aturan akses tidak berubah. Rute tambah produk tetap `role:admin`, dan kasir tidak mendapat hak mengelola produk.

### Yang sudah selesai

- **Sidebar:** menu "Tambah Produk" di grup Kasir, hanya untuk admin (`components/layout/menu.ts`), menuju form tambah produk yang sudah ada (`/produk/baru`). Ubah dan nonaktifkan produk tetap lewat Inventaris → Produk, atau tautan "Kembali" di form; tidak ada halaman baru.
- **Pos Kasir di diorama:** pilihan "Tambah produk" ditambahkan ke `App\Enums\Post` dengan `admin_only`. `DashboardPostController` dan `PostPanel` tidak diubah, karena mekanisme `note` yang sama dengan "Laporan penjualan" langsung berlaku: aktif untuk admin, redup "khusus admin" untuk kasir.
- **Revisi pemilik:** form tambah produk bisa langsung memilih gambar barang, dengan pratinjau dan tombol Batal pilih.
  - Gambar ikut terkirim saat Simpan, lalu dipasang `SetProductImage` setelah `SaveProduct` (tidak berubah) membuat produk.
  - Aturan berkas sama dengan unggah gambar (`ProductImageRequest::IMAGE_RULES`). Gambar tidak sah menggagalkan simpan tanpa membuat produk.
  - Form ubah tetap memakai bagian Unggah/Lepas gambar tersendiri. Keterangan "rak diorama" di bagian gambar dihapus, karena gambar di rak dibatalkan.
- **AccessMap tidak diubah:** baris "Tambah dan ubah produk" (admin, `products.create`) sudah ada, dan tes kecocokan tetap lulus.
- **Tes:**
  - `DashboardPostTest`: pilihan pos untuk admin dan kasir, serta kasir 403 di `GET /produk/baru` dan `POST /produk`;
  - `ProductImageTest`: tambah produk dengan gambar, tanpa gambar, dan gambar tidak sah;
  - `menu.test.ts`: menu hanya untuk admin, beserta tautan aktifnya.
  - Hasil: 384 tes Pest dan 223 tes Vitest lulus; Pint, tsc, dan lint bersih.
- **Dicoba di browser:**
  - **sebagai admin:** menu tampil dan menyala di form; pos Kasir menampilkan "Tambah produk" aktif; pratinjau gambar di form tambah (form tidak disimpan);
  - **sebagai kasir:** menu tidak tampil, pilihan pos redup "khusus admin", dan `/produk/baru` 403.

### Catatan

- Komentar di migration `2026_11_23_090000_add_image_path_to_products_table` masih menyebut "rak diorama". Dibiarkan, karena migration yang sudah ada tidak diubah tanpa izin, dan itu hanya komentar.

---

## Tambahan: gambar barang dan data contoh empat produk (23 Nov 2026)

Status: **disetujui pemilik, sudah di-commit (1c337f4).** Ada satu migration baru (migration lama tidak diubah) yang sudah dijalankan di database lokal `kasir` atas izin pemilik. Aturan uang, stok, dan penjualan tidak berubah.

### Keputusan pemilik

- **Barang yang dipertahankan:** Air mineral 600 ml (gambar botol), Cokelat batang (gambar Choco Cat), Biskuit kelapa (gambar Biscoff), Keripik singkong (gambar keripik). Barang lain akan ditambah pemilik sendiri lewat aplikasi.
- **Penghapusan:** 18 produk lain dihapus lunak; riwayat penjualan dan ledger tetap utuh.
- **Penyimpanan gambar:** kolom gambar di produk, diunggah lewat form Produk.
- **Rak diorama:** bungkus mini **dibatalkan**. Rak tetap mengikuti stok nyata seperti rancangan 5D-1, jadi kini tampak cukup kosong karena barang rak tinggal tiga. Diorama tidak diubah.

### Yang sudah selesai

- **Skema:** migration `2026_11_23_090000_add_image_path_to_products_table` (kolom `image_path`, boleh kosong). `Product::imageUrl()` mengembalikan `/storage/...`, jadi mengikuti host yang dipakai.
- **Unggah gambar** (hanya admin):
  - rute `POST` dan `DELETE /produk/{id}/gambar`, terpisah dari simpan produk sehingga `SaveProduct` tidak berubah;
  - Action `SetProductImage`: nama berkas acak di disk `public/produk`, berkas lama dihapus, dicatat di `activity_logs`;
  - validasi PNG/WebP/GIF/JPG, paling besar 2 MB dan 2000 × 2000.
- **Form Produk:** bagian "Gambar barang" dengan pratinjau, Unggah gambar, dan Lepas gambar (hanya saat ubah; produk baru disimpan dulu).
- **Kasir:** katalog membawa `image_url`, dan kartu grid menampilkan gambar (paling besar 48 px). Tanpa gambar tetap ikon kardus.
- **Gambar keempat barang:** latarnya dibuang dengan `docs/referensi-antarmuka/ikon-menu/ikon.cjs`, yang mendapat opsi baru `BG_WHITE` untuk latar putih murni (badan botol bening tetap utuh). Watermark dan kartu latar ikut terbuang. Hasilnya di `database/seeders/gambar-produk/{SKU}.png`, sedangkan gambar asli dan pratinjaunya di `docs/referensi-antarmuka/gambar-barang/` (folder pemilik).
- **Database lokal `kasir`:**
  - migration dijalankan;
  - `php artisan storage:link` (tautan `public/storage`);
  - 18 produk dihapus lunak (dicatat `product.deleted`): DM-001 sampai DM-008, DM-102 sampai DM-106, DM-204, DM-301 sampai DM-304;
  - keempat barang diberi gambar.
- **Seeder data contoh:** hanya empat produk (stok penuh, setengah, sedikit, kosong), dan gambarnya dipasang otomatis.
- **Tes:**
  - Pest baru `Inventory/ProductImageTest`: simpan, tampil di form dan katalog kasir, ganti menghapus berkas lama, lepas, berkas ditolak, kasir dan bendahara 403. Tes memakai PNG kecil dari base64 karena ekstensi GD tidak terpasang.
  - `DemoDataTest` disesuaikan: empat produk bergambar, disk `public` dipalsukan, dan simulasi 5 kali, bukan 20, karena stok contoh lebih sedikit.
  - Hasil: 383 tes Pest dan 222 tes Vitest lulus; Pint, tsc, dan lint bersih.

### Batasan dan hal yang perlu diketahui

- **Kategori kosong:** Sembako dan Kebutuhan rumah kini tanpa produk, tetapi masih ada di halaman Kategori (tidak dihapus).
- **Latar gambar unggahan:** gambar yang diunggah dipakai apa adanya; aplikasi tidak membuang latarnya. Pakai PNG berlatar transparan.
- **Penyimpanan di server lain:** perlu `php artisan storage:link` sekali, dan folder `storage/app/public/produk` ikut dicadangkan.
- **Hak cipta:** gambar barang tampak berasal dari internet (merek Biscoff dan gaya Choco Cat). Aman untuk tugas dan demo, jangan dipublikasikan atau dikomersialkan.

---

## Tahap 5E-1: Tema pixel bagian 1, kerangka dan halaman kasir (22–23 Nov 2026)

Status: **selesai, ketiga langkah disetujui pemilik, sudah di-commit (fb0fd71).** Tidak ada migration, tidak ada paket npm atau composer baru, dan tidak ada perubahan aturan uang, stok, atau simpanan: `CompleteSale`, harga dari server, stok, dan pembatalan (khusus admin) tidak disentuh.

### Keputusan pemilik

- **Font:** Pixelify Sans lewat Bunny Fonts, dengan mekanisme yang sama seperti Instrument Sans (`vite.config.ts`, izin pemilik). Dipakai untuk judul, angka besar, dan tombol; tabel dan isian tetap Instrument Sans.
- **Tema selalu terang:** mode gelap tidak dipasang. Pengaturan Appearance di Settings kini tidak berpengaruh.
- **Susunan menu:** Beranda; Kasir (Transaksi, Riwayat transaksi); Inventaris (Produk, Barang masuk, Penyesuaian stok, Supplier, Kategori); Laporan (Penjualan, Inventaris); Anggota; Admin (Pengguna, Hak akses, Diorama lab). Tiap peran hanya melihat menu yang boleh dibukanya.
- **Gaya menu samping**, ditetapkan setelah beberapa revisi:
  - kayu C20, lalu oak gelap: keduanya ditolak;
  - pilihan akhir: **gaya kafe cokelat kopi** dari prototipe `docs/prototipe/sidebar-kopi-senja.html`, dengan tekstur serat kayu alami bergaya pixel;
  - **9 warna kopi di luar palet diizinkan khusus untuk menu** (token `--color-kopi-*` di `app.css`). Palet diorama tetap 24 warna, dan warna kopi tidak boleh dipakai di sprite.
- **Tombol Simpanan anggota:** tampil nonaktif dengan keterangan "segera hadir". Pembayaran tetap hanya tunai.
- **Grid produk:** **server mengirim katalog** saat layar kasir dibuka (hanya baca).

### Yang sudah selesai

- **Langkah 1, kerangka semua halaman:**
  - **Menu samping** (`app-sidebar.tsx`, susunan di `components/layout/menu.ts`):
    - papan kopi bersudut bertangga 6 px dengan bingkai 3 px yang ikut bertangga (`drop-shadow` di `.sidebar-kopi`);
    - tekstur serat `resources/images/kopi-serat.svg`: ubin 64 × 96 digambar 3×, hanya warna kopi;
    - garis putus-putus; grup aktif berlatar karamel tua dengan bingkai karamel; hover naik-turun 2 px dengan `steps(2)`, mati bila pengguna meminta gerak dikurangi;
    - ikon pixel baru "beranda" dan "toko", dan kotak pengguna di bawah;
    - mode ikon 66 px dan laci di HP.
  - **Header** (`app-sidebar-header.tsx`): judul halaman dalam font pixel, keterangan dari menu, serta tanggal dan jam (diperbarui tiap 15 detik, aman untuk SSR).
  - **Dibuang:** tautan Repository dan Documentation bawaan starter kit.
- **Langkah 2, halaman kasir** (`components/pos/*`):
  - **Kolom cari:** satu kolom untuk cari sekaligus scanner, dan selalu kembali fokus seperti sebelumnya. Saat Enter: barcode persis dari katalog masuk langsung; satu-satunya barang yang cocok ikut masuk; bila tidak ada yang cocok, server ditanya seperti scan biasa.
  - **Tab kategori:** Semua, kategori menurut abjad, dan Lainnya untuk barang tanpa kategori.
  - **Grid produk:**
    - lencana stok: aman (daun), menipis (kunyit), habis (bata);
    - barang yang habis tidak bisa diklik;
    - satuan lain tampil sebagai tombol "+ dus".
  - **Keranjang:**
    - − dan + serta isian jumlah, tombol hapus, dan peringatan bila jumlah melebihi stok;
    - subtotal dan total besar;
    - pilihan anggota (opsional);
    - Tunai, dan Simpanan anggota yang nonaktif;
    - uang diterima dengan tombol cepat Pas, 20rb, 50rb, 100rb, lalu Proses Pembayaran.
  - **Potret zombie** di kiri bawah dengan balon "Total belanja".
  - **Server:** `PosController` mengirim `catalog`, yaitu produk aktif dengan kategori, stok dari ledger (satu kueri `withStock`), dan satuan (dasar lebih dulu). `PosProduct::unit()` kini bisa menerima stok yang sudah diketahui.
- **Langkah 3, Transaksi Berhasil dan riwayat:**
  - **Halaman struk** kini memakai kerangka aplikasi. Kartu "Transaksi Berhasil!" muncul hanya tepat setelah bayar, ditandai flash `sale.completed` untuk nota itu (tanpa perubahan server). Isinya zombie, centang, total, tunai dan kembalian, Cetak Struk, dan Transaksi Baru (langsung terfokus, jadi cukup tekan Enter).
  - **Struk dari riwayat:** hanya kertas struk dengan Cetak Struk dan Kembali ke riwayat. Saat dicetak, hanya kertas struk 80 mm yang keluar.
  - **Riwayat transaksi:**
    - tab Semua, Hari Ini, 7 Hari, Bulanan (`?periode=`, memakai `ReportPeriod` zona WIB; nilai lain dianggap Semua);
    - tabel pixel dengan lencana Selesai/Batal;
    - aturan cakupan tetap: kasir melihat penjualannya sendiri, admin melihat shift yang terbuka; pembatalan tetap khusus admin.
- **Tes:**
  - **Pest baru:** katalog (produk aktif, kategori, satuan, stok, tidak dikirim tanpa shift) dan saringan periode riwayat (termasuk batas 00.30 WIB).
  - **Vitest baru:** `layout/menu`, `layout/kopi-serat` (ubin hanya warna kopi, 9 token), dan `pos/catalog` (status stok, tab, saringan, barcode).
  - **Hasil:** 378 tes Pest dan 221 tes Vitest lulus; Pint, tsc, dan lint bersih.
- **Dicoba di browser** (1366 × 768 dan HP):
  - menu per peran (admin, kasir); laci HP; mode ikon;
  - grid: klik kartu, "+ dus", cari lalu Enter, tab kategori, Pas membuat Proses Pembayaran aktif;
  - riwayat: keempat tab; struk dari riwayat; dialog batal sebagai admin (ditutup tanpa membatalkan);
  - kartu Transaksi Berhasil, dengan flash dipasang dari browser lewat `router.flash`.

### Tambahan setelah commit fb0fd71: ikon menu dari gambar pemilik (disetujui, di-commit e9d6e6a)

- **Revisi ikon Beranda (belum di-commit):** diganti gambar toko baru dari pemilik (`asli/beranda-2.png`, sudah berlatar transparan; `ikon.cjs` kini menganggap piksel transparan sebagai latar). Warnanya dirata-ratakan dan diberi garis tepi tinta 1 piksel seperti ikon Kasir. Ukurannya 32 × 26.
- **Revisi ikon Kasir (di-commit 8eb0a9f):** diganti gambar komputer baru dari pemilik (`asli/kasir-2.png`). Latar hitamnya dibuang lewat opsi baru `BG_DARK` di `ikon.cjs`, potongan kabel kecil ikut dibuang, warnanya dirata-ratakan supaya layar biru dan logo masih terlihat, lalu diberi garis tepi tinta 1 piksel (opsi `OUTLINE`). Ukurannya 30 × 32.

- **Ikon gambar:** Beranda (toko), Kasir (komputer), Inventaris (ransel), dan Laporan (gulungan) memakai gambar pemilik tanpa latar. Anggota dan Admin tetap memakai ikon pixel lama.
- **Pengolahan:** latar dibuang, termasuk pola kotak-kotak dan celah yang terkurung tali atau kabel. Gambar komputer diubah dulu dari WebP lewat codec Windows. Setiap gambar lalu disusutkan ke kisi paling besar 32 piksel dengan warna terbanyak per sel; khusus toko, warnanya dirata-ratakan. Hasilnya tampil 1:1.
- **Ukuran (revisi pemilik):** semua kotak ikon menu, termasuk logo, berukuran 32 × 32 px, sama dengan avatar profil, sehingga teks menu sejajar.
- **Berkas:**
  - ikon aplikasi di `resources/images/menu/`, dipasang lewat `image` di `components/layout/menu.ts`;
  - gambar asli, hasil olahan beserta pratinjau 8×, dan alat `ikon.cjs` di `docs/referensi-antarmuka/ikon-menu/` (folder pemilik, tidak di-commit). Alat itu butuh `png.cjs`, yaitu salinan `docs/referensi-karakter/alat/png.js`.
- **Warna dan pemakaian:** ikon memakai warna asli gambar, bukan 24 warna palet, seperti karakter. Gambarnya tampak dari internet: aman untuk tugas dan demo, tetapi jangan dipublikasikan atau dikomersialkan tanpa izin pembuatnya.
- **Tes:** Vitest `layout/menu` memastikan keempat menu memakai ikon gambar. Seluruhnya 222 tes Vitest lulus; tsc dan lint bersih.

### Batasan dan hal yang perlu diketahui

- **Belum dicoba sungguhan:**
  - Proses Pembayaran tidak saya klik, supaya tidak mencatat penjualan di database `kasir`;
  - Cetak Struk belum dicoba ke printer.
- **Font pixel hilang setelah Vitest:** setiap kali `npx vp test` dijalankan, plugin font milik Vite ikut berjalan lalu menghapus `public/fonts-manifest.dev.json` milik server pengembangan. Akibatnya font pixel hilang sampai Vite dijalankan ulang. Hasil build produksi tidak terpengaruh. Usul perbaikan satu baris (daftar font kosong saat Vitest) belum dipasang, menunggu izin.
- **Proses Vite tertinggal di Windows:** menghentikan tugas latar belakang tidak ikut menghentikan proses anak Vite. Hentikan dengan `taskkill /T` pada proses `npm run dev`.
- **Judul ganda:** judul di dalam isi halaman lain (misalnya Produk) masih dobel dengan judul header. Isi halaman sengaja tidak diubah; bisa dirapikan di 5E-2.
- **Komponen bawaan:** dialog batal dan paginasi masih bergaya komponen bawaan (warna tema, sudut kotak).
- **Di HP:** keranjang kasir ada di bawah grid. Layar kasir dirancang untuk PC atau tablet mendatar.
- **Prototipe:** `docs/prototipe/sidebar-kopi-senja.html` adalah prototipe mandiri (pemutar musik, merek "Kopi Senja"). Entri "prototipe" ditambahkan ke `.claude/launch.json` untuk membukanya.
- **Server lokal:** `php artisan serve` berjalan di port **8000** (database `kasir`), ditambah Vite dan MariaDB. Browser pratinjau masuk sebagai admin.

### Saran untuk tahap berikutnya

**Tahap 5E-2** (tema pixel bagian 2: inventaris dengan kartu angka dan tab Daftar Barang, Stok Masuk, dan Stok Keluar; detail barang masuk; supplier; laporan 6C; pengguna; hak akses; potret penjaga Inventaris (gurita) di kanan bawah): **Sonnet, upaya tinggi**, memakai skill desain (frontend-design).

- **Pakai ulang:** `PixelTable` dan `Badge`, `StockBadge` dan `stockStatus` (`components/pos/catalog.ts`), gaya tab dan tombol dari layar kasir, `BigPortrait post="inventaris"`, serta token palet `px-*` dan utilitas `pixel-frame`.
- **Usulan yang perlu izin lebih dulu:**
  - pisahkan tab, tombol, dan dialog pixel menjadi komponen bersama;
  - rapikan judul ganda di isi halaman;
  - pasang perbaikan font saat Vitest.
- Tampilkan satu halaman contoh (misalnya Inventaris) sebelum diterapkan ke halaman lain.
- Mulai sesi baru setelah mengganti model.

---

## Tahap 6C: Laporan penjualan dan inventaris, ringkasan di Beranda (22 Nov 2026)

Status: **selesai, disetujui pemilik, sudah di-commit (c0166ab).** Tidak ada migration, tidak ada perintah yang mengubah database, dan tidak ada paket baru. Laporan hanya membaca; ledger, aturan stok, dan data penjualan tidak diubah.

### Keputusan pemilik

- Nilai stok memakai **harga jual** (stok × harga jual satuan dasar).
- "Laporan penjualan" di pos Kasir: **nonaktif dengan keterangan "khusus admin"** untuk selain admin.
- CSV: pemisah **titik koma (;)** dan penanda UTF-8.
- Tambahan saat persetujuan rencana: sel teks CSV yang diawali `=`, `+`, `-`, `@` diberi awalan `'`; saldo periode harus memakai urutan yang sama dengan `Product::withStock` dan tepat untuk mutasi berwaktu sama.

### Yang sudah selesai

- **Periode** (`App\Support\ReportPeriod`): hari ini, 7 hari, bulan ini, rentang bebas (maks. 366 hari, tidak di masa depan, "sampai" ≥ "dari"); tanggal dalam zona tampilan (WIB), kueri dalam UTC.
- **Laporan penjualan** (`/laporan/penjualan`, `App\Actions\Reports\SalesReport`): total, jumlah transaksi, rata-rata (dibulatkan ke rupiah terdekat), penjualan per hari (hari tanpa penjualan tetap tampil), 10 produk terlaris (menurut `base_qty`), per kasir, filter kasir. **Penjualan sah = tanpa baris `sale_voids`**; yang dibatalkan tidak dihitung di angka mana pun dan tampil terpisah (nomor, waktu, kasir, total, alasan, pembatal).
- **Laporan inventaris** (`/laporan/inventaris`, `App\Actions\Reports\InventoryReport`): produk aktif; stok = `Product::withStock` (mutasi `id` terbesar); status kosong ≤ 0, menipis ≤ minimum, aman di atasnya; nilai stok; daftar "Perlu diisi"; mutasi per periode: masuk = opening + receipt, keluar = sale + sale_void (bersih), penyesuaian = adjustment. Saldo awal/akhir periode = **jumlah qty** sebelum awal / sampai akhir periode (tidak bergantung urutan; Barang masuk boleh bertanggal mundur), dengan identitas saldo awal + mutasi = saldo akhir.
- **Satu sumber dengan Beranda:** `TodaySummary` kini hanya memanggil `SalesReport::summary(ReportPeriod::today())` dan `InventoryReport::lowStockCount()`; polling Beranda ikut otomatis.
- **CSV** (`/laporan/penjualan/csv`, `/laporan/inventaris/csv`, `App\Support\CsvWriter`): satu baris per penjualan (Selesai/Dibatalkan) dan satu baris per produk; pengaman rumus pada teks, angka tetap angka.
- **Menu dan pos:** ikon Laporan di Beranda (admin) menuju laporan penjualan; sidebar admin: Laporan penjualan dan Laporan inventaris; pos Kasir "Laporan penjualan" aktif untuk admin, "khusus admin" untuk lainnya (server mengirim `note` per pilihan, `PostPanel` menampilkannya); `AccessMap` mendapat dua baris laporan.
- **Tes:** Pest baru `Reports/SalesReportTest` dan `Reports/InventoryReportTest` (total dicocokkan langsung dengan tabel `sales`, void terpisah, rata-rata, per hari dan per kasir = total, terlaris, filter kasir, batas zona waktu, validasi rentang, isi CSV dan pengaman rumus, status di batas, nilai stok, mutasi per jenis, mutasi berwaktu sama dan bertanggal mundur, identitas saldo, Beranda = laporan, kasir dan bendahara 403 di keempat rute, tamu diminta masuk); `DashboardPostTest`, `SupplierTest`, dan tes Vitest `post-access` diperbarui. Seluruhnya 375 tes Pest dan 209 tes Vitest lulus; Pint, tsc, dan lint bersih.
- **Dicoba di browser:** sebagai admin, laporan penjualan Hari ini, 7 hari, dan Bulan ini (Rp 24.500, 2 transaksi, sama dengan Beranda), CSV (2 baris, total Selesai Rp 24.500), laporan inventaris (stok menipis 8 = Beranda, Beras 61 sesuai ledger), pos Kasir → Laporan penjualan; sebagai kasir, keempat rute laporan 403, ikon Laporan tidak tampil, pilihan "khusus admin".

### Batasan dan hal yang perlu diketahui

- Penjualan dihitung menurut tanggal penjualan; penjualan yang dibatalkan dianggap batal walau pembatalannya di hari lain.
- Laporan inventaris hanya produk aktif; filter periode hanya memengaruhi tabel mutasi (stok dan status selalu saat ini).
- Kasir kini tidak punya ikon Laporan di Beranda; riwayat penjualan tetap lewat ikon Kasir dan pos Kasir.
- Server MariaDB, Vite, dan `php artisan serve --port=8010` (database `kasir`) berjalan dari sesi ini; browser pratinjau masuk sebagai admin.

### Saran untuk tahap berikutnya

**Tahap 5E-1** (tema pixel bagian 1: kerangka semua halaman dengan menu samping dan header, halaman kasir, layar Transaksi Berhasil, riwayat transaksi, dengan potret kasir; mengikuti foto referensi di `claude.md`): **Sonnet, upaya tinggi**, memakai skill desain (frontend-design). Sesuai aturan persetujuan visual, tampilkan satu halaman contoh (halaman kasir) dengan tema pixel lebih dulu sebelum diterapkan ke halaman lain. Yang perlu diingat: hanya 24 warna palet; font pixel 3 × 5 yang ada belum punya huruf D, G, V (perlu diputuskan: lengkapi huruf sendiri atau pakai font pixel lain dengan izin bila berupa paket/berkas luar); karakter penjaga wajib (zombie, gurita) dipakai apa adanya; komponen tabel admin sementara ada di `components/admin/pixel-table.tsx` dan `components/reports/period-filter.tsx`. Tahap 5E-2 (inventaris, barang masuk, supplier, laporan, pengguna, hak akses) menyusul di sesi terpisah. Mulai sesi baru setelah mengganti model.

---

## Tahap 6B: Kelola pengguna, hak akses, supplier (22 Nov 2026)

Status: **selesai, disetujui pemilik, sudah di-commit (b907ab9).** Tidak ada paket baru. Dua migration baru (migration lama tidak diubah), sudah dijalankan di database lokal `kasir` atas izin pemilik. Aturan uang, stok, dan simpanan tidak berubah: Barang masuk tetap lewat `AdjustStock`. Tidak ada peran yang ditambah atau dihapus.

### Keputusan pemilik

- Halaman Hak akses memakai **tabel dari kode** (`App\Support\AccessMap`), tanpa permission spatie baru; penjaga sungguhan tetap middleware peran dan Gate `open-post`.
- Pengguna dengan shift kas terbuka **boleh** dinonaktifkan; shift-nya tetap terbuka.
- Pemasok di Barang masuk: **pilihan supplier + teks bebas**.
- Berkas `docs/referensi-karakter/olahan/9-penjaga-inventaris-pratinjau.png` **dihapus** (tidak berdampak ke aplikasi).

### Yang sudah selesai

- **Kelola pengguna** (`/pengguna`, `Admin\UserController`, Action `SaveUser`, `ChangeUserRole`, `SetUserActive`, `UserException`): daftar, tambah, ubah (nama, email, peran, kata sandi opsional), nonaktifkan dan aktifkan (tidak pernah dihapus). Aturan di server: admin tidak bisa menonaktifkan atau mengganti peran sendiri; admin aktif terakhir tidak bisa dinonaktifkan atau diturunkan; peran hanya salah satu dari tiga yang ada. Pengguna nonaktif ditolak saat masuk dan sesinya dikeluarkan (sudah ada: Fortify + `EnsureUserIsActive`). Dicatat di `activity_logs` (`user.*`).
- **Hak akses** (`/hak-akses`, `Admin\AccessController`): kartu tiga peran dengan jumlah pengguna, tabel centang fitur × peran (hanya baca), dan penggantian peran per pengguna dengan aturan yang sama. Tes memastikan tabel sama persis dengan penjaga rute.
- **Supplier** (`/supplier`, `Inventory\SupplierController`, Action `SaveSupplier`, `SetSupplierActive`): data master nama, kontak, alamat, catatan; tambah, ubah, nonaktifkan, aktifkan; jumlah penerimaan per supplier. Tabel `suppliers` (soft delete sesuai konvensi, tanpa tombol hapus).
- **Hubungan ke Barang masuk:** kolom baru `stock_entries.supplier_id` (opsional). `ReceiveStock` menerima `supplierId` (harus aktif) dan menyalin namanya ke `supplier_name`; tanpa supplier, teks bebas dipakai seperti dulu. Form punya pilihan supplier dan isian "atau tulis nama pemasok"; daftar penerimaan menandai "(supplier terdaftar)".
- **Beranda dan menu:** pilihan Supplier di pos Inventaris aktif (`App\Enums\Post`); menu ikon Beranda admin: Pengguna (aktif) dan Hak akses (ikon kunci baru, warna palet); sidebar halaman lain: Supplier, Pengguna, Hak akses. Tabel admin memakai bingkai pixel sederhana (`components/admin/pixel-table.tsx`); tema pixel lengkap di 5E.
- **Tes:** Pest baru `Admin/UserManagementTest`, `Admin/AccessTest`, `Inventory/SupplierTest` (akses admin vs kasir dan bendahara, aturan diri sendiri dan admin terakhir, supplier terhubung ke stok masuk dan ledger tetap), Vitest `pixel-icons`; `DashboardPostTest` diperbarui. Seluruhnya 347 tes Pest dan 209 tes Vitest lulus; Pint, tsc, dan lint bersih.
- **Dicoba di browser:** sebagai kasir, `/pengguna`, `/hak-akses`, `/supplier` 403 dan ikon admin tidak tampil; sebagai admin, halaman Pengguna, Hak akses, tambah supplier, Barang masuk dengan supplier, dan pos Inventaris → Supplier.

### Batasan dan hal yang perlu diketahui

- Data yang ditambahkan saat dicoba di database `kasir`: supplier contoh "CV Sumber Rejeki" dan penerimaan BM-20261122-0001 (1 sak Beras 5 kg dari supplier itu; stok beras menjadi 61).
- **Cacat dari 5D-1, sudah diperbaiki atas izin pemilik:** setelah pukul 17.00, warna di sekeliling kanvas Beranda tetap warna siang walau diorama sudah senja atau malam. Penyebab: Beranda dirender lebih dulu di server (SSR) sebagai siang, dan React tidak memperbarui atribut yang berbeda saat hidrasi. Perbaikan di `use-time-of-day.ts`: server dan browser sama-sama mulai dari siang, lalu langsung diganti ke jam browser setelah halaman aktif. Dicek di browser pukul 19.00: latar ikut malam, tanpa peringatan hidrasi baru.
- "Laporan penjualan" di pos Kasir masih "segera hadir" dan ikon Laporan di Beranda masih menuju riwayat penjualan; keduanya untuk 6C.
- Server MariaDB, Vite, dan `php artisan serve --port=8010` (database `kasir`) masih berjalan dari sesi ini; browser pratinjau masuk sebagai admin.

### Saran untuk tahap berikutnya

**Tahap 6C** (laporan penjualan dan inventaris dengan filter tanggal dan ekspor CSV, ringkasan angka di dasbor): **Sonnet, upaya sedang**, sesuai tabel di `claude.md`. Hanya membaca data (penjualan tanpa yang dibatalkan, stok dari ledger), jadi cukup mulai dengan rencana singkat; plan mode disarankan untuk menyepakati isi laporan dan kolom CSV. Setelah halaman laporan ada, aktifkan "Laporan penjualan" di `App\Enums\Post`, arahkan ikon Laporan di Beranda ke halaman laporan, dan tambahkan baris laporan di `AccessMap`. Ekspor CSV bisa memakai fitur bawaan PHP/Laravel tanpa paket baru. Mulai sesi baru setelah mengganti model.

---

## Tahap 5D-2: Tombol pos, karakter besar, akses per peran, suasana (22 Nov 2026)

Status: **selesai, ketiga langkah dan revisi bunyi disetujui pemilik, sudah di-commit (9deb50d).** Tidak ada paket baru, tidak ada migration atau seeder baru, dan tidak ada perubahan aturan uang, stok, atau simpanan. Semua yang baru di server hanya membaca.

### Yang sudah selesai

- **Langkah 1, tombol pos dan panel karakter besar** (tanpa balon "..."):
  - pos Kasir di meja Kasir 1 dijaga zombie; pos Inventaris di meja Kasir 2 (keputusan pemilik: usulan A), yang kini menyala dengan layar "STOK" (ikut berpendar saat malam) dan dijaga **gurita biru** dari gambar pemilik (`9-penjaga-inventaris.png`, 19 × 46, latar putih dibuang lewat `docs/referensi-karakter/alat/extract.js`, sel 12 px). Gurita didaftarkan sebagai penjaga (`role: 'penjaga'`), tidak masuk giliran pelanggan;
  - tombol berlabel di depan meja ("KASIR · Penjualan dan Transaksi", "INVENTARIS · Stok dan Barang masuk"), tombol HTML biasa di atas kanvas (`postAnchor`), ikut bergeser dan membesar; di layar sempit hanya judulnya;
  - panel karakter besar (`PostPanel`, Radix Dialog yang sudah ada): diorama diredupkan, penjaga diperbesar skala bulat (dicermin bila perlu supaya menghadap dialog), kotak dialog kecil (lebar 320 px) dengan nama petugas, sapaan, dan pilihan fitur; pilihan tanpa halaman ("Laporan penjualan", "Supplier") nonaktif dengan "segera hadir". Fokus mulai di pilihan pertama, panah atas dan bawah memindah pilihan, Esc menutup;
  - ukuran potret (revisi pemilik): disamakan menurut luas, bukan tinggi (`portraitScale`), supaya gurita yang kurus tampak sebesar zombie; di 1366 × 768 zombie 9× (243 × 369 px) dan gurita 10× (190 × 460 px), keduanya lebih tinggi dari kotak dialog.
- **Langkah 2, akses per peran dijaga di server:**
  - `App\Enums\Post` adalah satu-satunya sumber aturan: Kasir untuk admin dan kasir, Inventaris hanya admin, bendahara belum punya pos (Koperasi ditunda); sama dengan penjaga rute halaman tujuannya. Gate `open-post` (AppServiceProvider) memakainya;
  - `GET /beranda/pos/{pos}` (`dashboard.post`) mengirim pilihan fitur hanya bila diizinkan, selain itu 403 dengan pesan ("Pos Inventaris hanya untuk Admin."); pilihan dan tautannya kini hanya ada di server;
  - di diorama, penolakan tampil sebagai papan kecil di atas tombol pos selama 3,5 detik (`role="status"`), panel tidak dibuka. Dicoba di browser sebagai admin dan sebagai kasir.
- **Langkah 3, suasana:**
  - bunyi 8-bit dari kode (Web Audio, tanpa berkas suara): bip pindai, koin dan laci, dengung batal, alarm kejar, lonceng pintu (`soundCues` murni, `ChipSound`, `useSceneSound`). **Revisi pemilik: selalu menyala, tanpa tombol senyap.** Karena browser hanya mengizinkan suara setelah ada interaksi, suara terbuka pada klik, sentuhan, atau tombol keyboard pertama di halaman (diperiksa di browser: konteks audio "running" setelah klik pertama);
  - **revisi pemilik: mode hemat daya dibuang seluruhnya** (tidak ada tombol, gambar diam, maupun ikon antrean). Ini menyimpang dari `claude.md` (tombol mute, mati bawaan, dan hemat daya untuk HP lemah) atas keputusan pemilik; animasi tetap dibatasi 30 FPS dan berhenti saat tab tersembunyi seperti sebelumnya;
  - klik pelanggan: kartu di atas kepala berisi nama karakter dan barang yang dibeli (nomor faktur, barang, total); pembeli dari peristiwa acak ditandai "bukan transaksi nyata", figuran "Hanya melihat-lihat"; kursor tangan di atas pelanggan.
- **Tes:** Pest baru `DashboardPostTest` (9: aturan tiap peran, isi jawaban, penolakan dengan pesan, tamu, pos tak dikenal, semua pilihan aktif bisa dibuka peran yang berhak, halaman inventaris tetap 403 untuk kasir). Vitest baru `posts`, `post-access`, `mood` (bunyi dan klik pelanggan), dan pembaruan `reference` (9 karakter). Seluruhnya 312 tes Pest dan 207 tes Vitest lulus; Pint, tsc, dan lint bersih.

### Batasan dan hal yang perlu diketahui

- Bunyi tidak bisa saya dengar sendiri; yang dites adalah kapan berbunyi dan bahwa konteks audio menyala setelah klik pertama. Mohon dicoba langsung: klik sekali di mana saja di Beranda, lalu tunggu pelanggan masuk atau dilayani.
- Tanpa tombol senyap, bunyi hanya bisa dimatikan lewat pengaturan suara perangkat atau tab browser.
- Pelanggan hanya bisa diklik dengan mouse atau sentuh, belum lewat keyboard.
- Kasir tetap bisa membaca daftar Produk lewat menu ikon kiri (diizinkan sejak Tahap 3); yang dibatasi adalah pos Inventaris dan halaman tulis inventaris.
- Gambar gurita mirip tokoh kartun terkenal; seperti karakter lain (lihat README referensi), aman untuk tugas kuliah dan demo, jangan dipublikasikan atau dikomersialkan tanpa izin.
- `docs/referensi-karakter/olahan/9-penjaga-inventaris-pratinjau.png` adalah pratinjau yang dibuat alat ekstraksi; karakter lain tidak menyimpan berkas pratinjau, jadi berkas itu tidak ikut di-commit (masih ada di folder, belum dihapus).
- Browser pratinjau terakhir masuk sebagai `kasir@kasir.test`. Server `php artisan serve --port=8010` (database `kasir`) dan server Vite masih berjalan.

### Saran untuk tahap berikutnya

**Tahap 6B** (peran koperasi/admin: kelola pengguna dan hak akses, supplier sebagai data master yang dihubungkan ke stok masuk): **Sonnet, upaya sedang**, sesuai tabel di `claude.md`. Mulai di plan mode karena menyentuh skema (tabel supplier, kolom supplier di penerimaan barang) dan hak akses. Catatan untuk 6B: aturan pos ada di `App\Enums\Post`; bila hak akses dibuat bisa diatur admin, Gate `open-post` cukup diganti membaca hak akses itu. Setelah halaman Pengguna dan Supplier ada, ikon Pengguna di menu kiri dan pilihan "Supplier" di pos Inventaris tinggal diaktifkan. Mulai sesi baru setelah mengganti model.

---

## Tahap 5D-1: Beranda dengan diorama data nyata (22 Nov 2026)

Status: **selesai, keempat langkah disetujui pemilik, sudah di-commit (074eb58).** Tidak ada paket baru, tidak ada migration, dan tidak ada perubahan aturan uang, stok, atau simpanan. Semua yang baru di server hanya membaca. Halaman awal publik (5F) dicoret, jadi komponen diorama cukup satu mode: data nyata.

### Yang sudah selesai

- **Langkah 1, Beranda layar penuh** (`/dashboard`, semua peran, tanpa sidebar, bar atas, atau bar bawah):
  - diorama memenuhi layar (`DioramaCanvas fit="screen"`): sebesar mungkin yang muat, kelipatan bulat piksel layar bila masih mengisi ≥ 90%, sekelilingnya diwarnai sama dengan latar kanvas (`backdropColor`, ikut gelap saat senja dan malam);
  - kartu "Hari Ini" di kiri atas (`TodaySummary`): penjualan dan jumlah transaksi hari ini menurut zona tampilan (tanpa yang dibatalkan), stok menipis (produk aktif dengan stok ≤ minimum, termasuk kosong). Bingkai pixel, judul dan angka memakai huruf pixel 3 × 5 milik diorama;
  - menu ikon kiri dengan ikon 12 × 12 buatan sendiri (warna palet): Produk, Stok (penerimaan barang), Laporan (sementara riwayat penjualan), Pengguna (redup, menyusul 6B). Tambahan yang disetujui bersama langkah 1: Kasir, Anggota, Keluar. Tiap ikon hanya tampil untuk peran yang berhak (penjaga tetap middleware);
  - label sidebar halaman lain "Dashboard" menjadi "Beranda"; pratinjau 4× ikon dan kartu di `/diorama-lab`.
- **Langkah 2, rak dan vending sesuai stok nyata** (batas disetujui pemilik):
  - `ShelfStock` (server): kosong 0; sedikit 1 sampai stok minimum (sama dengan "stok menipis"); setengah sampai 3× minimum; penuh di atasnya; minimum 0 memakai patokan 5; produk nonaktif tidak ikut. Kategori "Minuman" ke vending (urut nama), lainnya ke rak (urut kategori lalu nama);
  - `shelfFills` (diorama): dibagi rata ke 10 potongan rak (Rak A lalu Rak B) dan 3 vending; potongan berisi beberapa produk memakai rata-rata dibulatkan ke bawah. `/diorama-lab` tetap penuh;
  - **perbaikan karakter:** saat server Vite berjalan, gambar karakter pemilik disajikan dari asal lain sehingga kanvas "tercemar" dan diorama memakai sosok cadangan. `reference-loader` kini memakai `crossOrigin = 'anonymous'` dan tetap selesai bila satu gambar gagal. Karakter pelanggan dan zombie penjaga kasir adalah karakter wajib (keputusan pemilik);
  - **peristiwa acak** (diminta pemilik): saat sepi muncul rombongan 3 sampai 5 pembeli, pembeli yang kabur setelah pindaian pertama lalu dikejar penjaga, atau pembeli tunggal (`world.stagePretend`, `ambient`). Hanya animasi: tidak menulis data, tidak mengubah total harian, layar mini, atau "+N"; penjualan sungguhan selalu didahulukan. Di lab ada tombol "Rombongan (acak)", "Kabur dikejar (acak)", dan centang "Peristiwa acak saat sepi".
- **Langkah 3, polling 5 detik** (baca-saja):
  - `GET /beranda/peristiwa?sale=&void=` (`dashboard.feed`, semua peran login, throttle 120/menit, `DashboardFeed`): penjualan dan pembatalan setelah kursor (paling banyak 10 penjualan terbaru), angka Hari Ini, isi rak, kursor baru. Kursor awal dibawa Beranda, jadi penjualan lama tidak diputar ulang;
  - `useDashboardFeed`: penjualan baru diputar sebagai `sale.completed`, pembatalan sebagai `sale.voided` (yang ganda dibuang adaptor); kartu, total layar mini, dan rak ikut diperbarui; berhenti saat tab tersembunyi dan menyusul saat tampil lagi. Sudah dicoba dengan satu "Simulasi pesanan" sungguhan (INV-20261122-0002) dari tab lain.
- **Langkah 4, siang, senja, malam dari jam browser** (`timeOfDayAt`, diperiksa tiap 30 detik): siang 06.00–16.59, senja 17.00–18.59 dan fajar 05.00–05.59, malam 19.00–04.59, memakai lapisan malam 5C. `/dashboard?waktu=senja|malam|siang` memaksa waktu untuk demo dan presentasi.
- **Tes:** Pest baru `BerandaTest` (7), `ShelfStockTest` (21), `DashboardFeedTest` (11), dan Vitest baru `fit`, `shelves`, `ambient`, `poll`, `clock` (semua di `kasir_test` atau murni). Seluruhnya 303 tes Pest dan 185 tes Vitest lulus; Pint, tsc, lint, dan build bersih.

### Batasan dan hal yang perlu diketahui

- Zona waktu: browser pemilik memakai WITA, server menghitung "Hari Ini" dengan WIB (`APP_DISPLAY_TIMEZONE` bawaan `Asia/Jakarta`). Bila koperasinya di WITA, isi `APP_DISPLAY_TIMEZONE=Asia/Makassar` di `.env` (belum diubah).
- Huruf pixel 3 × 5 membuat "N" mirip "W" di judul "HARI INI"; font pixel yang lebih baik bisa di 5E.
- Pembeli dari peristiwa acak terlihat seperti pembeli biasa (membayar dengan koin) walau tidak ada penjualan di belakangnya; angka di layar tetap nyata. Saat klik pelanggan dibuat di 5D-2, pembeli pura-pura perlu ditandai (`sale.pretend`).
- Pembeli yang kabur di Beranda hanya dari peristiwa acak; layar kasir belum memancarkan `sale.abandoned`.
- Tombol "Simulasi pesanan" masih hanya di `/diorama-lab`, belum di Beranda (catatan Tahap 6 menyebut perlu dijangkau dari dasbor; bisa masuk bubble atau tombol admin di 5D-2 bila pemilik setuju).
- Ikon Pengguna redup sampai halaman kelola pengguna ada (6B); Laporan sementara menuju riwayat penjualan sampai 6C.
- Server Vite (`npm run dev`) dan `php artisan serve --port=8010` (database `kasir`) masih berjalan dari sesi ini.

### Saran untuk tahap berikutnya

**Tahap 5D-2** (bubble di atas karakter Kasir dan Inventaris, karakter besar dari potret yang sama diperbesar tanpa ekspresi tambahan, akses per peran dijaga di server, cadangan tombol keyboard, bunyi 8-bit dengan tombol senyap (mati bawaan), mode hemat daya, klik pelanggan): **Sonnet, upaya tinggi**, sesuai tabel di `claude.md`. Pindah ke Opus (upaya tinggi) hanya bila tampilan karakter besar atau bubble sulit dibuat rapi. Karakter pelanggan dan penjaga kasir tetap karakter dari gambar pemilik. Mulai sesi baru setelah mengganti model.

---

## Tahap 6: Data contoh dan tombol "Simulasi pesanan" (22 Nov 2026)

Status: **selesai, disetujui pemilik, sudah di-commit (db3b072).** Pemilik sudah mencoba tombolnya dan berfungsi. Tidak ada paket baru, tidak ada migration baru, dan tidak ada perubahan aturan uang, stok, atau simpanan (semua tulisan lewat Action yang sudah ada).

### Yang sudah selesai

- **Seeder data contoh** (`database/seeders/DemoDataSeeder.php`):
  - 4 kategori (Sembako, **Minuman**, Makanan ringan, Kebutuhan rumah) dan 22 produk lewat `SaveProduct`; tiap produk punya satuan dasar, harga, dan barcode 13 digit unik; 3 produk punya satuan dus (isi 12, 24, 40);
  - stok awal lewat `AdjustStock` (saldo awal), `min_stock` 10, dengan campuran: **kosong** 0 (produk tanpa mutasi), **sedikit** 6, **setengah** 25, **penuh** 60 (`DemoDataSeeder::LEVELS`). Batas tingkat isi untuk rak di 5D tetap keputusan 5D;
  - 5 anggota lewat `CreateMember`, dengan simpanan pokok, wajib, dan sukarela lewat `PostSaving`;
  - satu shift demo terbuka untuk kasir contoh (kas awal Rp 200.000) lewat `OpenShift`.
- **Hanya lingkungan lokal:** seeder tidak melakukan apa-apa bila `APP_ENV` bukan `local` (menampilkan peringatan), dan `DatabaseSeeder` hanya memanggilnya di lokal. Aman dijalankan ulang: SKU dan nama anggota yang sudah ada dilewati.
- **Tombol "Simulasi pesanan"** (hanya admin, di `/diorama-lab`):
  - `Actions/Pos/SimulateSale`: memilih 1 sampai 3 produk aktif yang punya stok, satuan (dasar, kadang dus) dan jumlah (1 sampai 3) dibatasi sisa stok dalam satuan dasar, lalu menjual lewat `CompleteSale` atas nama `kasir@kasir.test` dengan shift demo-nya (dibuka bila belum ada). Stok tidak pernah dipaksa minus; bila tidak ada stok, muncul pesan dan tidak ada penjualan;
  - rute `POST /diorama-lab/simulasi` (`diorama.simulate`, admin, throttle 60/menit), `Diorama/SimulateSaleController`;
  - peristiwa `sale.completed` dititipkan lewat flash seperti layar kasir, jadi diorama di halaman yang sama langsung memutar pesanan itu. Berbeda dengan tombol uji lain, ini penjualan sungguhan (tercatat, stok berkurang).
- **Tes:** 14 tes Pest baru (`tests/Feature/Demo/DemoDataTest.php`): seeder tidak berjalan di luar lokal dan tidak mengubah database tes, isi dan campuran stok, ledger konsisten, idempotensi; simulasi (shift demo, stok tidak pernah minus lewat 150 pesanan, hanya produk aktif berstok, pesan bila kosong), tombol (admin saja, flash peristiwa). Seluruhnya 264 tes Pest dan 146 tes Vitest lulus; Pint, tsc, lint, dan build bersih.

### Cara memakai di lokal

Tes memakai database `kasir_test` dan tidak menyentuh data demo. Untuk mengisi database lokal `kasir` (setelah migrasi dan akun demo ada):

```text
php artisan db:seed --class=DemoDataSeeder
```

Database lokal `kasir` sudah berisi data contoh. Akun demo: `admin@kasir.test`, `kasir@kasir.test`, `bendahara@kasir.test` (kata sandi `password`). Jangan menjalankan server pengembangan dengan `DB_DATABASE=kasir_test`: database itu dikosongkan oleh tes.

### Batasan dan hal yang perlu diketahui

- Tombol simulasi tidak dibatasi ke lingkungan lokal (sesuai permintaan: hanya admin). Bila dijalankan di database nyata, ia membuat penjualan sungguhan atas nama kasir contoh.
- Penjualan simulasi masuk shift demo yang terbuka terus; tutup shift itu lewat layar kasir bila perlu.
- Berkas `claude.md` berubah di working tree (bagian halaman awal publik, arti koperasi, tahap 5F/6B/6C); itu bukan dari tahap ini.

### Urutan berikutnya (diubah pemilik)

1. **Tahap 5D lebih dulu** (Sonnet, upaya tinggi): jam browser untuk siang/senja/malam, bunyi 8-bit (mute, mati bawaan), rak dan vending terisi sesuai stok nyata (memakai data contoh ini), komponen diorama dengan dua mode (data nyata dan pertunjukan), mode hemat daya.
2. **Tahap 6B** (Sonnet, sedang): kelola pengguna, hak akses, supplier.
3. **Tahap 6C** (Sonnet, sedang): laporan penjualan dan inventaris, ringkasan di dasbor.
4. Setelahnya sesuai `claude.md`: 5E, 5F, lalu 7 sampai 9.

### Wajib dicatat: diorama harus tampil di dasbor

Diorama saat ini hanya ada di `/diorama-lab` (halaman uji admin). Pada 5D, diorama **harus dipasang di dasbor (`/dashboard`) sebagai header besar** di bagian atas halaman, memakai data nyata, bukan hanya di `/diorama-lab`. `/diorama-lab` tetap sebagai halaman pratinjau. Tombol "Simulasi pesanan" tetap berguna untuk demo dan perlu bisa dijangkau dari dasbor (admin saja).

Disarankan memulai sesi baru untuk 5D setelah mengganti model dan upaya.

---

## Tahap 5C: Sprite dan animasi (21–22 Nov 2026, selesai)

Dikerjakan satu elemen per langkah, masing-masing diperlihatkan di `/diorama-lab` dengan perbesaran 4× dan disetujui pemilik. Tidak ada lagi kotak pengganti dari 5B di diorama.

### Langkah 1: pelanggan dan potongan rak (disetujui)

- **Palet:** `sprites/palette.ts` berisi 24 warna rancangan. Semua sprite buatan kode hanya memakai warna ini (dites).
- **Infrastruktur:**
  - `sprites/pixels.ts`: sprite sebagai matriks piksel murni, grid huruf → peran warna, cermin.
  - `sprites/sprite-cache.ts`: dilukis sekali ke kanvas cadangan, lalu dipakai ulang tiap bingkai.
- **Pelanggan buatan kode** `sprites/customer-sprite.ts` (bingkai 26 × 46, tinggi tokoh ±42):
  - depan dan belakang; diam (2 bingkai), jalan (4), lari (4), ambil barang (2);
  - arah kanan dan kiri lewat cermin;
  - variasi lewat tukar palet kulit (3), rambut (7), baju (7), celana (4).
  - Di diorama, lari dipakai saat kabur dan kejar ketinggalan.
- **Potongan rak** `sprites/rack-sprite.ts`: dipindahkan dari rancangan 5A yang disetujui, dengan isi 4 tingkat (kosong, sedikit, setengah, penuh). Di diorama sementara penuh; isi menurut stok di 5D.
- **Lab:** `components/diorama/sprite-lab.tsx` menampilkan pratinjau 4×. Di diorama, pelanggan dan rak sudah memakai sprite.
- **Tes:** 14 tes sprite baru (`sprites/sprites.test.ts`); seluruhnya 81 tes Vitest lulus.

### Langkah 2: karakter dari gambar pemilik (disetujui)

- **Gambar dipakai apa adanya.** Kedelapan PNG olahan disalin ke `sprites/referensi/` (sama persis dengan `docs/referensi-karakter/olahan/`), tidak dijadikan kostum dan tidak digambar ulang.
- **Cara 1, transformasi saja** (`sprites/reference-sprite.ts`):
  - naik-turun, memipih dan memanjang (skala tetangga-terdekat, tetap tajam), miring per baris, cermin, dan bayangan di lantai;
  - titik pijak dari letak kaki sebenarnya;
  - profil gerak per karakter: langkah (ninja, pahlawan bertopeng, bajak laut), hentak (monster), seret (zombie), memantul pelan (bintang laut), lompat (ikan), melayang (pahlawan berzirah);
  - jumlah bingkai sama dengan pelanggan buatan kode.
- **Pemuat gambar:** `sprites/reference-loader.ts` membaca PNG lewat Vite ke matriks piksel, sekali saja.
- **Penjaga kasir = zombie:** diam di meja, lari saat mengejar, jalan saat pulang; angguk dan geleng lewat geser kecil.
- **Calon cara 2** bila nanti terlihat kaku: bajak laut dan pahlawan bertopeng (kaki terlihat).
- **Pelanggan di diorama:** ketujuh karakter bergiliran menurut nomor pelanggan, dan setiap giliran kedelapan pelanggan buatan kode.
- **Arah hadap (koreksi pemilik):**
  - arah asli tiap gambar diperiksa ulang: ninja, pahlawan bertopeng (sedikit menoleh), bajak laut, dan berzirah ke kanan; monster, ikan, bintang laut (wajah di sisi kiri kepala), dan zombie ke kiri; semua dicermin mengikuti arah jalan;
  - bintang laut memantul pelan dengan sedikit condong ke depan (goyangan kiri-kanan sebelumnya terlihat seperti jeli);
  - saat berjalan, arah tampilan mengikuti tujuan jalur, bukan tiap langkah, supaya tidak berbalik bolak-balik di jalur bertangga; saat berdiri menghadap kasir atau rak.
- **Hasil pemeriksaan:**
  - **Ukuran:** tinggi 26 sampai 56 px; pelanggan buatan kode 42 px. Pahlawan bertopeng dan monster sekitar 1,3× lebih besar; dibiarkan, karena mengecilkan pixel art dengan skala tidak bulat merusak gambarnya.
  - **Warna:** tidak ada yang tepat di palet 24 (82 sampai 1.104 warna, kebanyakan derau). Dipaksa ke palet merusak identitas (zombie jadi ungu), jadi tetap warna asli sesuai pengecualian D6.
- **Lab:** `components/diorama/reference-lab.tsx` (pratinjau 4×, perbandingan ukuran dan warna) dan `components/diorama/sprite-cells.tsx` (kerangka pratinjau bersama).
- **Tes:** 14 tes baru (`sprites/reference.test.ts`); seluruhnya 95 tes Vitest lulus.

### Elemen: lantai, dinding, dan pintu (disetujui)

- **Bentuk dari rancangan 5A** (`sprites/room-sprite.ts`):
  - lantai kotak mint dan krem dengan nat dan garis kilau;
  - karpet antrean terakota bermotif zig-zag kunyit dan keset hijau bergaris;
  - dua dinding belakang setinggi 80 px dengan list atas dan plint;
  - pintu kaca berkusen kayu dengan pantulan dan gagang dorong.
- **Tambahan:** alas diorama setebal 6 px di tepi depan lantai, supaya ruangan terbaca sebagai potongan diorama.
- **Warna, pilihan pemilik dari tiga skema:**
  - dipilih **langit dan lavender**: dinding lavender (berpintu) dan biru langit, list putih, plint dan alas hijau, lantai mint memakai hijau palet;
  - hanya palet 24 (dites);
  - dinding krem dan krem kecokelatan dari 5A diganti karena terlalu cokelat untuk visi "ceria dan pastel".
- **Diorama:** latar (lantai dan dinding) dirender sekali dari sprite ini. Lab menampilkan potongan 4× (sudut pintu; sudut depan dengan karpet dan alas).
- **Tes:** 4 tes baru (`sprites/room.test.ts`); seluruhnya 106 tes Vitest lulus.

### Elemen: meja kasir, scanner, dan layar mini (disetujui)

- **Bentuk dari rancangan 5A** (`sprites/counter-sprite.ts`):
  - **kasir 1:** monitor dari belakang, keyboard bertuts, scanner datar, scanner genggam, laci uang, printer struk, kantong terlipat, layar mini;
  - **kasir 2:** tutup, layar "TUTUP"; bangku kosong.
  - Hanya palet 24 warna (dites).
- **Hidup mengikuti penjaga:**
  - laser berkedip dan barang kecil meluncur di atas kaca saat memindai, dengan garis laser melintang di barang;
  - LED scanner genggam berkedip lalu hijau ("bip");
  - struk keluar saat membayar.
- **Layar mini:**
  - hijau = total harian, menghitung naik atau turun mengikuti total nyata; kuning = total belanja sesaat saat membayar;
  - jutaan disingkat (1,2JT, 12,5JT, 125JT) agar paling banyak 7 karakter.
- **Gerak zombie di meja (cara 1):** menyapa (membungkuk), pindai (condong ke scanner), bungkus (menoleh ke kantong), terima koin (meraih), batal dan di pintu (menggeleng). Penjaga kini punya penanda kemajuan aksi (`Cashier.progress`).
- **Perubahan dari 5A:**
  - scanner datar dipindah ke belakang meja di depan penjaga, karena di posisi lama tertutup layar mini;
  - laser bata pastel dengan pendar merah muda (palet tidak punya merah terang);
  - tulisan "HARI INI" di pojok diorama dihapus karena total harian kini di layar mini.
- **Lab:** `components/diorama/counter-lab.tsx`, pratinjau 4×: siklus melayani, pembatalan, kasir tutup, contoh angka layar.
- **Tes:** 9 tes baru (`sprites/counter.test.ts`); seluruhnya 115 tes Vitest lulus.

### Elemen: vending machine (disetujui)

- **Bentuk dari rancangan 5A** (`sprites/vending-sprite.ts`):
  - tiga mesin (merah, biru, hijau) di depan dinding;
  - papan nama "MINUM", kaca dengan lima baris rak dan pantulan, panel tombol dengan layar harga, lubang koin dan uang kertas, pintu ambil, pelat bawah.
- **Botol, isi empat tingkat:** kaleng dari 5A diganti botol (tutup, badan berwarna, label). Isinya 0, 1, 3, atau 5 botol per baris untuk kosong, sedikit, setengah, penuh. Di diorama sementara penuh; isi menurut stok di 5D.
- **Lampu berkedip pelan:** papan nama, lampu di atas kaca, dan layar harga berganti menyala (kuning lampu) dan redup (krem) tiap 1,2 detik, dengan fase berbeda tiap mesin.
- Hanya palet 24 warna. Kaca versi malam dari 5A tidak dipakai (siang dan malam di 5D).
- **Lab:** `components/diorama/vending-lab.tsx`, pratinjau 4× dengan latar dinding biru langit: tiga mesin berjajar dan empat tingkat isi.
- **Tes:** 4 tes baru (`sprites/vending.test.ts`); seluruhnya 119 tes Vitest lulus.

### Elemen: barang bawaan, kantong, dan koin (disetujui)

- **Barang bawaan** (`sprites/goods-sprite.ts`):
  - kotak kecil bertutup terang; warnanya dari nama produk (FNV-1a dengan pengaduk akhir), jadi produk yang sama selalu berwarna sama;
  - melayang dari papan rak (atau pintu ambil vending machine) ke tangan saat diambil, lalu bertumpuk di tangan dan ikut naik-turun badan;
  - berkurang satu per satu saat dipindai; barang di scanner berwarna sesuai produk yang sedang dipindai.
- **Kantong belanja:** kertas cokelat muda dengan tali dan logo daun hijau. Setelah membayar, kantong melayang dari tumpukan di meja ke tangan, lalu dibawa pulang.
- **Koin:** berputar 4 bingkai (muka, miring, tepi, miring) sambil melengkung terbang dari tangan ke laci uang; berkilau saat mendarat.
- **Tangan:** letak tangan ke arah hadap, setinggi pinggang; untuk karakter dari gambar pemilik mengikuti ukuran gambarnya.
- Hanya palet 24 warna (dites).
- **Lab:** `components/diorama/goods-lab.tsx`, pratinjau 4×: warna per produk, mengambil dari rak, meluncur di scanner, kantong ke tangan, koin terbang, bingkai putaran koin.
- **Tes:** 8 tes baru (`sprites/goods.test.ts`); seluruhnya 127 tes Vitest lulus.

### Elemen: hiasan, jendela dan pintu siang-senja-malam (disetujui)

- **Hiasan** (`sprites/decor-sprite.ts`), letaknya dari rancangan 5A:
  - **jendela** di dinding kanan, kusen kayu bersilang: siang (langit biru, awan, pepohonan), senja (langit lavender ke kunyit, matahari terbenam), malam (langit biru malam, bulan sabit, bintang, siluet pohon);
  - **jam dinding bundar** berbingkai kayu dengan tanda 12-3-6-9; jarum menunjuk 10.10 (siang), 17.40 (senja), 21.00 (malam);
  - **empat lukisan:** gunung dan sawah, laut senja (dinding kanan), buah, bunga (dinding kiri); tiga warna 5A di luar palet diganti warna palet;
  - **dua lampu dinding** (baru di 5C): mati saat siang, menyala saat senja dan malam dengan lingkaran cahaya hangat yang miring mengikuti dinding;
  - **tanaman pot** (dua buah): pot terakota berbibir kunyit, rumpun daun rimbun dua warna hijau.
- **Pintu kaca** (`sprites/room-sprite.ts`, permintaan pemilik): kaca menampilkan pemandangan luar menurut waktu seperti jendela: langit, pepohonan, rumput, dan trotoar berpaving. Bingkai, kusen, dan gagang tetap; pantulan kaca meredup di malam hari.
- **Lapisan malam** (`render/lighting.ts`, rancangan bagian 8):
  - lapisan biru malam `#3a3d6b` tembus pandang 42% saat malam, setengahnya saat senja;
  - latar (ruangan, hiasan, lapisan biru, kaca jendela dan pintu yang tetap terang, lampu dinding menyala) dirender sekali per waktu;
  - benda dan aktor digambar di lapisan terpisah, diredupkan dengan biru yang sama, lalu ditempel ke latar, jadi pelanggan yang lewat tetap menutupi kaca pintu;
  - papan nama vending (tetap berkedip) dan layar mini kasir 1 digambar ulang terang, dengan pendar kuning di lantai depan vending dan di sekitar layar.
- **Waktu dipilih manual** (`RenderOptions.timeOfDay`, bawaan siang): tombol Siang, Senja, Malam di lab. Jam browser menyusul di 5D.
- Papan nama vending dan muka layar mini dipisah menjadi fungsi sendiri (`drawVendingLights`, `drawCounterScreen`) supaya bisa digambar ulang terang; tampilan siang tidak berubah.
- Hanya palet 24 warna (dites).
- **Lab:** `components/diorama/decor-lab.tsx`, pratinjau 4×: jendela dan pintu dalam tiga waktu, jam, lampu mati dan menyala, empat lukisan, tanaman siang dan malam, potongan diorama sungguhan (pojok jendela dalam tiga waktu; dinding kiri, dinding kanan, dan meja kasir pada waktu terpilih).
- **Saran yang belum dipakai:** malam lebih biru gelap dengan campuran *multiply*, senja dengan rona kunyit. Nilai 5A tetap dipakai sampai pemilik memutuskan.
- **Tes:** 19 tes baru (`sprites/decor.test.ts`); seluruhnya 146 tes Vitest lulus.

### Saran untuk tahap berikutnya

Semua elemen 5C sudah disetujui. Tahap berikutnya **5D** (suasana dan hubungan data: siang dan malam dari jam browser, bunyi, rak dan vending machine terisi sesuai stok nyata). Model **Sonnet**, upaya **tinggi**.

---

## Tahap 5B: Mesin diorama (21 Nov 2026)

Status: **selesai, disetujui pemilik.** Tidak ada paket baru: tes JavaScript memakai Vitest yang sudah ikut di dalam `vite-plus` (`vite-plus/test`).

### Yang sudah selesai

- **Mesin murni** di `resources/js/diorama/` (tanpa DOM, bisa dites):
  - `engine/iso.ts`: proyeksi isometrik (kanvas 768 × 432, tile 64 × 32, asal (336, 88)), pixel-snap, arah hadap.
  - `engine/grid.ts`: BFS 4 arah dengan urutan tetangga tetap.
  - `engine/depth.ts`: urutan gambar menurut `gx + gy`; seri perabot → aktor → efek → `gx` kecil; objek panjang dipotong per tile; efek +0,1.
  - `engine/queue.ts`: antrean 5 slot, slot 0 = titik dilayani (9,7); yang di belakang maju saat depan keluar.
  - `engine/feed.ts`: `DioramaFeed` menormalkan peristiwa (rupiah bulat, jumlah ≥ 1, yang cacat dibuang), membuang penjualan selesai atau batal yang sama bila datang dua kali, dan `connect(onStoreEvent)` untuk berlangganan pemancar browser.
  - `engine/world.ts`: `DioramaWorld` menyatukan semuanya: maksimal 5 pelanggan tampil, sisanya "+N"; maksimal 2 pelanggan latar; latar memberi tempat bila toko penuh; reservasi titik ambil; total harian; layar pelanggan.
  - `engine/loop.ts`: loop 30 FPS lewat `requestAnimationFrame`, berhenti saat tab tersembunyi, langkah dibatasi 0,1 detik.
  - `actors/customer.ts`: state machine pelanggan sesuai rancangan (`muncul` → `masuk` → `ke_rak` ⇄ `ambil` → `ke_antrean` → `antre` → `dilayani` → `dipindai` → `bayar` → `ambil_kantong` → `keluar` → `hilang`), kejar ketinggalan ×3, lajur keluar gy = 8.
  - `actors/cashier.ts`: penjaga kasir (`diam`, `menyapa`, `pindai`, `bungkus`, `terima_koin`, `batal`) dengan antrean aksi terbatas.
  - `scenes/store-scene.ts`: denah sebagai data (perabot, titik ambil, slot antrean, pintu, area penjaga).
- **Renderer gambar pengganti** `render/placeholder-renderer.ts` dan `render/pixel.ts`: kotak isometrik berwarna untuk lantai (kotak mint dan krem, D7), dinding dengan pintu, rak, vending machine, meja kasir, bangku, tanaman, pelanggan, dan penjaga; laser scanner, koin, gelembung "×", "+N", layar pelanggan, total harian. Lantai dan dinding dirender sekali ke kanvas latar.
- **React:** `components/diorama/diorama-canvas.tsx` (skala bulat menurut lebar wadah, `image-rendering: pixelated`) dan `components/diorama/use-diorama.ts` (membuat dunia dan adaptor, berlangganan `onStoreEvent`).
- **Halaman `/diorama-lab`** (hanya admin, menu "Diorama lab"):
  - tombol uji: pelanggan baru, pindai barang, bayar, batalkan, pelanggan latar, pesanan lengkap, 7 pesanan sekaligus;
  - pilihan: latar otomatis, jalur pelanggan, tile terlarang, nomor pelanggan;
  - panel keadaan: penjaga, antrean, "+N", total harian, layar pelanggan, tabel pelanggan.
  - Tombol uji memasukkan peristiwa palsu langsung ke `DioramaFeed`, tidak lewat `emitStoreEvent`, jadi tidak ada yang dikirim ke server dan tidak ada data yang ditulis.
- **Tes:**
  - 56 tes Vitest untuk logika murni (`npx vp test`): BFS dan denah, kedalaman, antrean, adaptor, jam bingkai, penjaga, dan state machine lewat dunia (alur lengkap, kejar, batas 5 dan "+N", latar, batal, tile terlarang).
  - 4 tes Pest akses `/diorama-lab` (admin boleh, kasir dan bendahara 403, tamu ke login). Seluruh suite Pest: 250 tes lulus.
  - `tsc`, `vp lint`, dan `pint` bersih; `npm run build` berhasil.
- **Dicoba di browser** (`http://localhost:8010/diorama-lab`, database `kasir_test`):
  - 7 pesanan: 5 pelanggan antre di karpet, "+2", semua dilayani lalu toko sepi;
  - alur manual: pelanggan menunggu di kasir setelah pindaian habis, bayar menampilkan total di layar pelanggan, batal menurunkan total harian sementara pelanggan yang sudah bayar tetap membawa kantong;
  - tidak ada error di konsol, tidak ada permintaan ke `/kasir/peristiwa`. Database `kasir` tidak tersentuh.

### Tambahan setelah persetujuan: pelanggan tidak membayar dikejar penjaga

Status: **selesai, disetujui pemilik.**

- **Pelanggan:** state baru `kabur`. Pelanggan yang membawa barang lari ke pintu lewat lajur keluar (×2,5).
- **Penjaga kasir:** kini punya posisi dan tiga state baru, `mengejar` → `di_pintu` → `kembali`, lalu `diam` di (9,5) menghadap pembeli seperti semula.
  - Ia keluar dari balik meja lewat (8,5), mengejar sampai pintu dengan kecepatan sedikit di bawah pelanggan sehingga tidak tertangkap, berhenti 1,5 detik, lalu pulang.
  - Selama pergi, kasir tidak melayani dan pembeli di titik dilayani menunggu.
- **Pemicu:**
  - transaksi terbuka ditinggalkan, yaitu transaksi baru dibuka sebelum yang lama dibayar;
  - tombol uji baru "Kabur tanpa bayar" (peristiwa `sale.abandoned` di adaptor; layar kasir belum memancarkannya).
- **Yang tidak dikejar:**
  - pelanggan yang belum mengambil barang (keluar biasa);
  - pembatalan penjualan;
  - pelanggan latar, yang kini hanya melihat-lihat dan tidak membawa barang keluar.
- **Kode baru:** `engine/movement.ts` (gerak bersama pelanggan dan penjaga) dan `guardExit` di denah. Gelembung "!!" di atas penjaga.
- **Tes:** 67 tes Vitest lulus (11 baru); `tsc`, lint, dan build bersih.
- **Dilihat dan disetujui pemilik** di `/diorama-lab`. Saat saya memeriksa, jendela aplikasi tersembunyi (`document.hidden`), jadi loop diorama berhenti sesuai rancangan.

### Batasan dan hal yang perlu diketahui

- **Keputusan perilaku yang saya ambil:**
  - "Pelanggan baru" saat transaksi sebelumnya belum dibayar berarti keranjang lama dikosongkan: pelanggan lama pergi tanpa kantong. Diubah oleh tambahan di atas: kini yang sudah membawa barang kabur dan dikejar. Layar kasir sungguhan memancarkan `sale.opened` saat barang pertama masuk keranjang kosong.
  - Kejar ketinggalan berlaku setiap kali `sale.completed` datang sebelum pelanggan membayar (bukan hanya saat masih di jalan), supaya animasi tidak tertinggal dari kasir.
  - Pindaian yang diperlihatkan dibatasi 6 per pelanggan.
  - Antrean urut kedatangan di antrean, bukan urut nomor penjualan; tiap pelanggan memutar penjualannya sendiri.
- **Belum dikerjakan (tahap lain):** sprite sungguhan (5C); siang dan malam, bunyi, isi rak menurut stok, endpoint keadaan awal dan polling, mode statis dan hemat daya (5D); diorama di dasbor.
- **Wadah lebih sempit dari 768 px:** kanvas diperkecil (bukan skala bulat), jadi bisa sedikit kabur.
- **Animasi bergantung pada `requestAnimationFrame`:** saat jendela atau tab tidak terlihat, browser memperlambat atau menghentikannya. Ini sesuai rancangan (loop berhenti saat tab tersembunyi).
- `vite.config.ts` mendapat blok `test` (Vitest bawaan vite-plus). Jalankan tes JavaScript dengan `npx vp test`.
- `kasir_test` diisi ulang dengan akun demo untuk mencoba di browser. Database ini dikosongkan setiap kali `php artisan test` dijalankan.

### Saran untuk tahap berikutnya

- **Tahap 5C** (sprite dan animasi): **Opus, upaya tinggi.**
  - Ganti `PlaceholderRenderer` dengan renderer sprite; mesinnya tidak perlu diubah.
  - Mulai dari satu karakter dan satu rak di `/diorama-lab`, perlihatkan, tunggu persetujuan.
  - Karakter referensi dari `docs/referensi-karakter/olahan/`.
- Mulai di sesi baru setelah model diganti.

---

## Tahap 5A: Rancangan diorama isometrik (21 Nov 2026)

Status: **selesai, disetujui pemilik (revisi 5).** Belum ada kode aplikasi dan tidak ada paket baru.

### Yang sudah selesai

- **Rancangan tertulis** `docs/diorama-rancangan.md`, acuan 5B sampai 5E:
  - kanvas 768 × 432, tile isometrik 64 × 32, grid toko 12 × 9;
  - denah: 2 rak, 3 vending machine, 2 meja kasir (kasir 2 tutup), pintu kaca, lukisan, jam, jendela, karpet antrean;
  - jalur pelanggan (BFS 4 arah), state machine pelanggan dan penjaga kasir;
  - daftar sprite, palet 24 warna, aturan urutan kedalaman;
  - hubungan ke `resources/js/lib/store-events.ts` dan ke stok ledger;
  - kinerja dan mode hemat, keputusan D1 sampai D7, risiko, rencana berkas 5B sampai 5E.
- **Halaman rancangan** `docs/diorama-rancangan.html`: statis, dibuka langsung di browser. Isinya: denah isometrik (label, koordinat, jalur contoh, tile terlarang, malam, skala), meja kasir dari dekat, galeri karakter, contoh kedalaman, palet, state machine, dan peristiwa.
- **Referensi karakter** `docs/referensi-karakter/`: 8 gambar dari pemilik (`asli/`), hasil olahan tanpa latar (`olahan/`), dan skrip Node tanpa paket tambahan (`alat/`).
- **Lima revisi** atas koreksi pemilik; riwayatnya ada di bagian atas dokumen rancangan.

### Keputusan yang disetujui

| Kode | Keputusan |
| --- | --- |
| D1 | Canvas 2D bawaan browser, tanpa PixiJS dan tanpa paket baru |
| D2 | Keadaan awal dari server + polling baca-saja 10 detik sampai Reverb (Tahap 8) |
| D3 | Paling banyak 2 pelanggan latar saat sepi |
| D4 | Kategori yang namanya mengandung "minum" ke vending machine, sisanya ke rak |
| D5 | Kanvas 768 × 432, tile 64 × 32 |
| D6 | 8 karakter dari gambar pemilik, warna asli, satu pose + cermin; zombie sebagai penjaga kasir |
| D7 | Lantai kotak mint dan krem dengan karpet antrean terakota |

### Batasan dan hal yang perlu diketahui

- **Hak cipta:** karakter referensi milik pemegang hak masing-masing, dan gambar sumbernya kemungkinan karya penggemar. Hanya untuk tugas dan demo kelas, tidak dipublikasikan. Gambar no. 6 memuat nama pembuat polanya; dicatat di `docs/referensi-karakter/README.md`.
- **Pengecualian aturan sprite `CLAUDE.md`:** karakter referensi memakai warna aslinya (di luar palet) dan bukan buatan Claude Code, atas permintaan pemilik.
- **Karakter referensi hanya satu pose:** arah kiri dan kanan memakai cermin, gerak jalan berupa ayunan.
- **Pratinjau menampilkan 8 pelanggan sekaligus** agar semua karakter terlihat. Saat berjalan tetap paling banyak 5, sisanya "+N".
- **`docs/diorama-rancangan.html` adalah berkas rakitan.** Semua kodenya ada di dalam berkas itu (sprite sebagai data URL), jadi perubahan berikutnya dilakukan langsung di berkas tersebut.
- `docs/visi-diorama.md` (tulisan pemilik) tidak diubah.

### Saran untuk tahap berikutnya

- **Tahap 5B** (mesin diorama): **Sonnet, upaya tinggi.**
  - Cakupan: game loop 30 FPS, proyeksi isometrik, urutan kedalaman, jalur jalan BFS, state machine aktor, dan adaptor `DioramaFeed` dengan event palsu dari tombol "simulasi pesanan".
  - Acuan: `docs/diorama-rancangan.md` bagian 1 sampai 4, 8 sampai 10, dan 13.
  - Sprite boleh berupa kotak sementara dulu. Sprite sungguhan dikerjakan di 5C (Opus, upaya tinggi) dengan halaman `/diorama-lab`.
- Mulai di sesi baru setelah model diganti.

---

## Tahap 4: Anggota dan simpanan (21 Nov 2026)

Status: **selesai, menunggu persetujuan.**

### Yang sudah selesai

- **Migration baru** (3 berkas, tidak ada migration lama yang diubah): `members`, `savings_ledger`, dan `sales.member_id` (nullable, FK ke `members`).
- **Config** `config/koperasi.php` (keputusan Q3): tarif pokok, wajib per bulan, dan setoran sukarela minimal, bisa diganti lewat `.env`. **Angka bawaan (Rp 100.000, Rp 25.000, Rp 1.000) hanya contoh saya, bukan aturan koperasi sungguhan.**
- **Ledger simpanan** (`savings_ledger`): hanya bisa ditambah, `balance_after` di tiap baris, baris pembalik dengan `reverses_entry_id` unik, saldo tidak pernah minus. Hanya `App\Actions\Savings\PostSaving` yang menulis ke tabel ini.
- **Aturan yang ditegakkan** (asumsi S1 sampai S12 di rencana, kini tertulis di `docs/skema.md` bagian 5): pokok sekali sebesar tarif; wajib satu bulan per setoran sebesar tarif (tunggakan sejak bulan bergabung boleh, bulan depan tidak, bulan sama sekali saja); sukarela bebas selama saldo cukup; pokok dan wajib tidak bisa ditarik manual; keluar anggota menarik semua saldo dalam satu transaksi lalu menutup keanggotaan; setelah keluar hanya pembalikan; pembalikan wajib beralasan, sekali saja, dan tidak boleh membuat saldo minus.
- **Action** (`app/Actions/Savings/`): `PostSaving` (`deposit`, `withdraw`, `withdrawForExit`, `reverse`), `ExitMember`, `CreateMember` (nomor `A-000001` berurutan, tidak dipakai ulang termasuk anggota yang di-soft-delete), `UpdateMember`.
- **Halaman admin dan bendahara** (`/anggota`): daftar dengan pencarian, saring status, saldo per jenis, penanda "Pokok belum dibayar"; form daftar dan ubah; buku simpanan per anggota (saldo per jenis, form setor/tarik dengan nominal tarif terisi otomatis dan pilihan bulan wajib, riwayat dengan saring jenis, dialog balik, dialog keluar anggota). Komponen kecil di `components/members/`, helper di `lib/savings.ts`, tipe di `types/members.ts`. Antarmuka polos, tema pixel di 5E.
- **Layar kasir:** pemilih anggota opsional (`components/pos/member-picker.tsx` dengan hook `hooks/use-member-search.ts`), `member_id` ikut dikirim saat bayar, dan struk memuat nama dan nomor anggota. Anggota yang sudah keluar atau tidak ada menolak penjualan. Pencarian kasir (`GET /kasir/anggota/cari`) hanya mengembalikan id, nomor, dan nama anggota aktif, maksimal 8.
- **Hak akses:** admin dan bendahara mengelola anggota dan simpanan; kasir 403 di `/anggota*`; bendahara tetap tidak bisa memakai layar kasir. Menu "Anggota" untuk admin dan bendahara.
- **Log aktivitas:** `member.created`, `member.updated`, `member.exited`, `savings.reversed`.
- **Tes:** 246 tes lulus (73 baru di `tests/Feature/Savings/`; tes Tahap 1 sampai 3 tidak diubah). `pint` dan `tsc` bersih, `npm run build` berhasil.
- **Dicoba di browser** pada `kasir_test` (bukan `kasir`): bendahara membuka buku simpanan, setor pokok (Rp 100.000 terisi otomatis), setor wajib (bulan ditandai sudah dibayar), tarik sukarela melebihi saldo ditolak dengan pesan, opsi "Tarik" dinonaktifkan untuk pokok; kasir 403 di `/anggota`, memilih anggota di layar kasir, scan barcode, bayar, struk memuat anggota. Ledger dan penjualan dicek langsung di database. Database `kasir` tidak tersentuh.
- `docs/skema.md` diperbarui (3.3 `member_id`, 3.4, bagian 5 T1 sampai T9, bagian 7).

### Batasan dan hal yang perlu diketahui

- **Aturan simpanan adalah asumsi saya** (belum divalidasi dengan bendahara sungguhan); nominal config hanya contoh. Daftar asumsi ada di bagian 5 `docs/skema.md`.
- **Perlindungan hanya di model dan Action** (tanpa trigger): `savings_ledger` tidak bisa diubah lewat Eloquent, tetapi query langsung bisa. Tes hanya menguji sisi model.
- **Tidak dibuat:** kartu anggota QR dan `qr_token`, bayar belanja dengan simpanan, diskon atau poin anggota, anggota bergabung kembali, ekspor, UI hapus anggota (anggota hanya keluar, nomor tidak pernah dipakai ulang).
- Membalik penarikan keluar anggota meninggalkan anggota `exited` dengan saldo (sesuai aturan "hanya pembalikan yang boleh" setelah keluar); status tidak berubah kembali.
- Pembatasan bulan wajib di form hanya 36 bulan terakhir; server tidak membatasi selama bulan itu sejak bulan bergabung.
- Tes `Member::flushEventListeners()` pada tes atomik keluar anggota memakai `Member::clearBootedModels()` supaya tidak bocor ke tes lain; seluruh suite hijau.
- Tes berjalan di `kasir_test` dan mengosongkannya; data demo ada di `kasir`. Server MariaDB XAMPP harus menyala.

### Saran untuk tahap berikutnya

- **Tahap 5A** (rancang diorama, plan mode, belum ada kode): **Opus, upaya tinggi.** Sebelum 5A, tulis ide diorama di `docs/visi-diorama.md` (suasana, isi toko, siapa yang berkeliling, apa yang dilakukan kasir). Event siap dipakai: `resources/js/lib/store-events.ts` (`sale.opened`, `item.scanned`, `sale.completed`, `sale.voided`).
- Mulai di sesi baru setelah model diganti.

---

## Tahap 3: Kasir (21 Nov 2026)

Status: **selesai, menunggu persetujuan.**

### Yang sudah selesai

- **Migration baru** (3 berkas, tidak ada migration lama yang diubah): `cash_shifts`; `sales`, `sale_items`, `payments`, `sale_voids`; FK `stock_movements.sale_item_id` ke `sale_items`. `ProductUnit::isInUse()` sekarang juga memeriksa `sale_items`.
- **Action** (`app/Actions/Pos/`): `OpenShift`, `CloseShift`, `CompleteSale`, `VoidSale`. Stok selalu lewat `AdjustStock` (`handle` untuk penjualan, `reverse` untuk pembatalan).
- **Aturan uang dan stok yang ditegakkan:** harga dari server (browser hanya kirim satuan dan jumlah); penjualan tunai dengan kembalian; stok kurang menolak seluruh penjualan dengan rollback penuh; satu shift aktif per kasir; `expected_cash` = kas awal + pembayaran tunai penjualan yang tidak dibatalkan (kembalian tidak dihitung), dibekukan saat tutup, selisih bertanda, catatan wajib bila selisih tidak nol; pembatalan hanya admin, hanya selama shift penjualan itu masih terbuka, alasan wajib, sekali saja, lewat `sale_voids` dan mutasi `sale_void`.
- **Layar kasir** (`/kasir`): form buka shift; kolom scan yang selalu fokus (scanner USB mengetik lalu Enter; barcode dus menambah satuan dus); pencarian manual; keranjang dengan ubah jumlah dan peringatan stok; bayar tunai dengan kembalian; tutup shift dengan selisih; riwayat penjualan dengan dialog batal (admin); struk 80 mm yang dicetak dari browser. Antarmuka polos dengan komponen starter kit.
- **Hak akses:** `/kasir` untuk kasir dan admin; bendahara 403; pembatalan hanya admin; kasir hanya melihat penjualan dan struknya sendiri; kasir boleh membaca `/produk` (tombol kelola disembunyikan), halaman inventaris lain tetap admin.
- **Titik pemicu event:** event Laravel `SaleOpened`, `ItemScanned`, `SaleCompleted`, `SaleVoided` (`app/Events/`, muatan data biasa). `SaleCompleted` dan `SaleVoided` dipancarkan dari Action hanya setelah commit; `SaleOpened` dan `ItemScanned` dikirim browser lewat `POST /kasir/peristiwa` (tanpa database). Pemancar di browser: `resources/js/lib/store-events.ts` (`emitStoreEvent`, `onStoreEvent`), dengan jembatan `store-event-bridge.tsx` untuk peristiwa selesai dan batal. Tidak ada kode diorama.
- **Tes:** 173 tes lulus (82 baru di `tests/Feature/Pos/`; tes Tahap 2 hanya disesuaikan agar memakai `SaleItem` sungguhan karena FK baru). `pint` dan `tsc` bersih, `npm run build` berhasil.
- **Dicoba di browser** pada `kasir_test` (bukan `kasir`): buka shift, ketik barcode pcs dan dus lalu Enter, barcode tak dikenal, bayar 120.000 untuk total 113.000 (kembalian 7.000), struk, batal oleh admin (stok kembali 100), tutup shift dengan selisih tanpa catatan ditolak. Ledger dan penjualan dicek langsung di database. Database `kasir` tidak tersentuh.
- `docs/skema.md` diperbarui (3.3, K3, K4, K6, K7, bagian 7).

### Batasan dan hal yang perlu diketahui

- **Perlindungan hanya di model dan Action** (tanpa trigger): `sales`, `sale_items`, `payments`, `sale_voids`, dan shift yang sudah tertutup tidak bisa diubah lewat Eloquent, tetapi query langsung bisa. Tes hanya menguji sisi model.
- **Diskon dan `sales.member_id` ditunda** (keputusan rencana Tahap 3). `member_id` ditambah di Tahap 4.
- **Keranjang hidup di browser**: hilang bila halaman dimuat ulang.
- **Relai `POST /kasir/peristiwa`** dipanggil tiap barang dipindai (dibatasi 240 per menit per pengguna). Gagal diabaikan, tidak memperlambat kasir.
- Tampilan layar kasir sempit (lebar sekitar 1000 px dengan sidebar) membuat tabel keranjang bisa digulir ke samping. Fungsional; rapikan di 5E bila perlu.
- Admin melihat di riwayat hanya penjualan di shift yang masih terbuka (sesuai rencana); penjualan shift tertutup tidak bisa dibatalkan.
- **Nama metode controller berakhiran `Form`** bentrok dengan varian `.form` Wayfinder (sudah dihindari: `closing`). Perintah `php artisan wayfinder:generate --with-form` dipakai untuk regenerasi manual; `npm run build` melakukannya otomatis.
- Tes berjalan di `kasir_test` dan mengosongkannya; data demo ada di `kasir`. Server MariaDB XAMPP harus menyala.

### Saran untuk tahap berikutnya

- **Tahap 4** (anggota dan `savings_ledger`): **Sonnet, upaya sedang**, dimulai di **plan mode** (aturan kerja: logika simpanan). Rencananya perlu menetapkan tarif di `config/koperasi.php` (keputusan Q3), `members.member_number`, `PostSaving` satu pintu, dan kolom `sales.member_id` dengan FK.
- Mulai di sesi baru setelah model diganti.

---

## Tahap 2: Produk, satuan, ledger stok (21 Nov 2026)

Status: **selesai, menunggu persetujuan.**

### Yang sudah selesai

- **Migration baru** (5 berkas, tidak ada migration lama yang diubah): `categories`, `products` + `product_units`, `stock_entries`, `stock_movements`, `activity_logs`.
- **Ledger stok** (`stock_movements`): hanya bisa ditambah, `balance_after` di tiap baris, baris pembalik dengan `reverses_movement_id` unik, saldo tidak boleh minus untuk jenis mutasi apa pun (keputusan Q2). Hanya `App\Actions\Inventory\AdjustStock` yang menulis ke tabel ini.
- **Action:** `AdjustStock` (`handle` dan `reverse`), `ReceiveStock` (dokumen penerimaan bernomor `BM-yyyymmdd-nnnn` plus mutasi), `SaveProduct` (produk dan satuan), `LogActivity`.
- **Halaman admin** (polos, komponen starter kit, teks bahasa Indonesia): daftar produk dengan stok dan penanda "Menipis" serta pencarian nama, SKU, barcode; form produk dengan banyak satuan; penerimaan barang; koreksi stok dan saldo awal; kartu stok; kategori. Menu samping muncul hanya untuk admin. Rute di `routes/inventory.php`, semuanya `role:admin`.
- **Keputusan Q1 sampai Q4** sudah masuk ke `docs/skema.md` (barcode satu kolom, stok kurang ditolak, tarif simpanan di config, `stock_entries` hanya penerimaan). `activity_logs` dibuat sekarang.
- **Tes:** 91 tes lulus (47 baru di `tests/Feature/Inventory/`), `tsc` bersih, `pint` bersih, `npm run build` berhasil. Alur dicoba di browser pada database `kasir_test` (bukan `kasir`): buat produk dua satuan, terima 2 dus (isi 40) menjadi saldo 80, koreksi melebihi saldo ditolak dengan pesan.

### Batasan yang perlu diketahui

- **Perlindungan ledger hanya di model dan Action.** Tidak ada trigger database. Query langsung (`DB::table()->update()`, SQL manual) bisa mengubah atau menghapus baris ledger, dan tes **tidak** menguji itu. Ini tertulis di `docs/skema.md` bagian 1 butir 7. Yang ditegakkan database hanya `CHECK (qty <> 0)`, `balance_after` tak bertanda, dan unique `reverses_movement_id`.
- **Zona waktu:** database menyimpan UTC; tampilan dan input tanggal memakai `config('app.display_timezone')` (`Asia/Jakarta`, bisa diubah lewat `APP_DISPLAY_TIMEZONE`). Sempat salah di tampilan pertama (jam tampil UTC) dan sudah diperbaiki beserta tesnya.
- **Tidak ada UI pembalikan mutasi.** `AdjustStock::reverse()` sudah ada dan teruji, dipakai `VoidSale` di Tahap 3. Di Tahap 2 koreksi dilakukan lewat mutasi `adjustment`.
- `ProductUnit::isInUse()` baru memeriksa `stock_movements`. Tahap 3 wajib menambah pengecekan `sale_items` di sana, dan menambah FK `stock_movements.sale_item_id` lewat migration baru.
- Produk tidak bisa dihapus dari UI, hanya dinonaktifkan (`is_active`). Kasir dan bendahara belum bisa melihat produk; akses baca untuk kasir menyusul di Tahap 3.
- Tes berjalan di MariaDB 10.4 `kasir_test`, jadi **`php artisan test` mengosongkan `kasir_test`**. Data demo ada di `kasir` dan tidak tersentuh.
- Server MariaDB harus menyala (XAMPP) sebelum menjalankan tes atau aplikasi.
- Berkas `resources/js/pages/settings/profile.tsx` ikut terformat ulang oleh formatter proyek (tanpa perubahan perilaku).

### Saran untuk tahap berikutnya

- **Tahap 3** (kasir: keranjang, scan barcode, pembayaran tunai, struk, tutup kasir, `sales`, `sale_items`, `payments`, `cash_shifts`, `sale_voids`): **Sonnet, upaya sedang.** Logika uang dan pembatalan menyentuh ledger stok, jadi rencana tertulis dulu dan tunggu persetujuan sebelum kode (aturan kerja untuk uang dan stok). Pindah ke Opus dengan upaya tinggi bila logika pembatalan atau tutup kasir bermasalah.
- Mulai di sesi baru setelah model diganti.

---

## Persiapan sebelum Tahap 2 (21 Nov 2026)

Status: **selesai, belum di-commit** (commit pertama `454d968` hanya berisi Tahap 0 dan 1).

- `git init` dan commit pertama. `.env` tidak ikut. `claude.md` ikut lewat `git add -f` karena `.gitignore` bawaan memuat `/CLAUDE.md` (cocok juga untuk `claude.md` di Windows).
- Dimatikan: pendaftaran publik, hapus akun sendiri, verifikasi email. 2FA dan passkey tetap aktif. `User` tidak lagi `MustVerifyEmail`. Berkas yang ikut dihapus: `register.tsx`, `verify-email.tsx`, `delete-user.tsx`, `ProfileDeleteRequest.php`, dan tes pendaftaran dan verifikasi email. Gantinya: `tests/Feature/Auth/FeaturesDisabledTest.php`.
- Tes pindah ke MariaDB database `kasir_test` (`phpunit.xml`, dengan `force="true"` agar tidak pernah menyentuh database `kasir`). Database `kasir` (3 akun demo) dicek tidak berubah setelah tes. Database kosong `kasir_testing` yang saya buat di Tahap 1 sudah dihapus.
- Hasil: 44 tes lulus (sebelumnya 54, selisihnya tes fitur yang dimatikan), `tsc` dan `npm run build` bersih.
- Keputusan skema: Q1 satu kolom `barcode` unik di `product_units`; Q2 penjualan ditolak bila stok kurang; Q3 tarif simpanan di berkas config; Q4 `sale_voids` disetujui, `stock_entries` hanya catatan penerimaan barang tanpa saldo.

## Tahap 1: Scaffold, login, tiga peran (21 Nov 2026)

Status: **selesai, menunggu persetujuan.**

### Yang sudah selesai

- Proyek Laravel **13.43** dengan React starter kit resmi (Inertia 3 + React + Tailwind + TypeScript), Fortify untuk login, Pest untuk tes. Tanpa laravel-boost.
- Database: MariaDB 10.4 dari XAMPP (driver `mysql`), database `kasir`. Konfigurasi di `.env`.
- Paket `spatie/laravel-permission` 8.5 terpasang, migration tabel peran sudah dijalankan.
- Tiga peran: `app/Enums/Role.php` (`admin`, `kasir`, `bendahara`), dibuat oleh `database/seeders/RoleSeeder.php`.
- Akun demo dari `DatabaseSeeder` (kata sandi `password`): `admin@kasir.test`, `kasir@kasir.test`, `bendahara@kasir.test`.
- `users` ditambah `is_active` dan soft delete lewat migration baru (`2026_11_21_040000_...`), sesuai `docs/skema.md` 3.1.
  - Akun nonaktif atau yang sudah dihapus tidak bisa login (`FortifyServiceProvider::authenticateUsing`).
  - Akun yang dinonaktifkan saat sedang login langsung dikeluarkan (`app/Http/Middleware/EnsureUserIsActive.php`).
- Middleware `role`, `permission`, `role_or_permission` terdaftar di `bootstrap/app.php`. Contoh: `->middleware('role:admin')`.
- Peran pengguna dibagikan ke frontend sebagai `auth.roles` (tipe `Role` di `resources/js/types/auth.ts`).
- Tes: `tests/Feature/RoleTest.php` (12 tes: seeder, middleware peran, akun nonaktif, soft delete, data peran di Inertia). Tes bawaan hapus akun disesuaikan ke soft delete.
- Hasil: **54 tes lulus**, `tsc --noEmit` bersih, `npm run build` berhasil. Login `kasir@kasir.test` dicoba di browser: masuk ke dasbor dan `auth.roles` = `["kasir"]`.
- `.claude/launch.json` untuk menjalankan `php artisan serve` di port 8000.

### Cara menjalankan

1. Nyalakan MySQL di XAMPP Control Panel.
2. `php artisan migrate:fresh --seed` (hanya bila ingin mengulang data dari awal).
3. `composer run dev`, lalu buka http://localhost:8000.

### Yang belum dan catatan

- **MariaDB 10.4, bukan MySQL 8.** XAMPP membawa MariaDB. `CHECK` constraint dan `lockForUpdate()` yang dibutuhkan skema berjalan di MariaDB 10.4, jadi tidak ada yang menghalangi. Bila dosen meminta MySQL 8 secara khusus, tinggal ganti server, tanpa ubah kode.
- **Tes memakai SQLite in-memory** (bawaan `phpunit.xml`). Database `kasir_testing` sudah dibuat di MariaDB tetapi belum dipakai. Usulan: pindahkan tes ke MariaDB di Tahap 2 agar `CHECK` constraint ikut teruji. Perlu persetujuan.
- **Fitur bawaan starter kit yang masih aktif dan perlu keputusan Anda:**
  - pendaftaran publik (`/register`): siapa pun bisa membuat akun tanpa peran. Usulan: matikan, akun dibuat admin.
  - hapus akun sendiri di halaman pengaturan. Usulan: matikan.
  - verifikasi email, 2FA, passkey. Usulan: matikan verifikasi email (tidak ada server email); 2FA dan passkey boleh dibiarkan.
- Teks antarmuka masih bahasa Inggris dari starter kit. Belum ada halaman berbeda per peran (itu datang bersama modul di tahap berikutnya).
- Belum ada repositori git. Usulan: `git init` dan commit pertama sebelum Tahap 2.
- Keputusan Q1 sampai Q4 di `docs/skema.md` bagian 9 masih perlu dijawab sebelum Tahap 2.

### Saran untuk tahap berikutnya

- **Tahap 2** (produk, satuan, `stock_movements` berbasis ledger, beserta tes Pest): **Sonnet, upaya sedang**, dimulai di **plan mode**. Pindah ke Opus dengan upaya tinggi bila logika ledger bermasalah.
- Mulai di sesi baru setelah model diganti.

---

## Tahap 0: Skema dan aturan ledger, versi tugas (21 Nov 2026)

Status: selesai. Rancangan ada di `docs/skema.md`.

- Keputusan: satu koperasi, MySQL, tiga peran (`admin`, `kasir`, `bendahara`).
- Dihapus untuk versi tugas: trigger database, kolom gudang, retur setelah shift tutup, penguncian anti-deadlock, `client_uuid`, tes keserentakan, QRIS, `cash_shift_entries`, `document_sequences`, NIK, status `inactive`, peran tambahan.
- Dipertahankan: ledger stok dan simpanan yang hanya bisa ditambah, `balance_after`, baris pembalik dengan `reverses_*_id` unik, penjualan tidak pernah diedit (pembatalan lewat `sale_voids`).
