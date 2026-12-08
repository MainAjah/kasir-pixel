# Cetak struk: ukuran kertas

Ditulis di Tahap B7 (8 Des 2026). Saat ini belum ada printer struk. Struk dicetak lewat printer biasa atau tidak dicetak sama sekali, jadi ukuran kertas di kode **tidak diubah**. Berkas ini menjelaskan keadaan sekarang dan cara mengubahnya nanti.

## Keadaan sekarang

- **Lembar gaya cetak:** `resources/css/struk-cetak.css`. Lembar ini dipasang sebagai `<style media="print">` hanya selama struk tampil, yaitu di halaman struk dan di layar kasir setelah bayar.
- **Aturan kertas tertulis `@page { size: 80mm auto; margin: 4mm; }`.** Nilai `80mm auto` tidak sah menurut CSS, karena `size` hanya menerima satu atau dua panjang, nama kertas, atau orientasi. Akibatnya Chrome mengabaikan seluruh baris `size`.
  - Ukuran kertas mengikuti pilihan di dialog cetak (A4 atau Letter).
  - Tes Tahap B7: PDF dengan `preferCSSPageSize` keluar berukuran Letter (612 × 792 pt).
  - Margin 4 mm tetap berlaku.
- **Hasil di kertas A4** (tangkapan `.playwright-mcp/b7/cetak/struk10-media-cetak-a4.png`, tidak di-commit):
  - Struk satu halaman, hitam di atas putih, terbaca.
  - Struk mulai kira-kira 7 cm dari kiri, karena menu samping yang disembunyikan tetap memakan lebar, lalu memanjang sampai tepi kanan.
  - Untuk printer biasa ini cukup, tetapi belum rapi.
- **Isi struk:** dari `resources/js/components/pos/receipt-paper.tsx` (`#struk`), lebar layar maksimal 80 mm.

## Bila nanti memakai printer termal

Ubah dua tempat, lalu uji PDF-nya.

1. **`resources/css/struk-cetak.css`:** ganti aturan `@page` dengan ukuran yang sah, yaitu dua panjang (lebar dan tinggi).
   - Termal 80 mm: `@page { size: 80mm 297mm; margin: 4mm; }`
   - Termal 58 mm: `@page { size: 58mm 297mm; margin: 3mm; }`
   - Tinggi 297 mm hanyalah batas satu halaman. Printer termal memotong kertas sesuai isi bila driver-nya diatur "receipt" atau "continuous".
2. **Lebar isi:**
   - Untuk 58 mm, ganti `max-w-[80mm]` di `receipt-paper.tsx` menjadi `max-w-[58mm]`, dan pola kelas di `resources/js/components/hd2d/struk.test.ts` ikut disesuaikan.
   - Agar struk mulai di tepi kiri kertas, tambahkan `left: 0; right: auto;` dan lebar tetap (mis. `width: 72mm`) di aturan `#struk` lembar cetak.
3. **Uji:**
   - Buka struk di Chrome, lalu Cetak, lalu "Simpan sebagai PDF".
   - Pastikan ukuran kertas yang dipilih sama dengan aturan `@page` dan struk satu halaman.
   - Untuk uji otomatis, pakai `page.pdf({ preferCSSPageSize: true })` di Playwright dan periksa `MediaBox`: 80 mm = 226,8 pt, 58 mm = 164,4 pt.

## Bila tetap printer biasa (A4)

Tidak perlu `@page` khusus. Bila ingin struk di tengah atau di kiri atas kertas, ubah posisi `#struk` di lembar cetak seperti pada langkah 2. Hanya tampilan cetak yang berubah; isi struk tetap.
