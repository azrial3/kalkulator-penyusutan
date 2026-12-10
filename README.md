# Kalkulator Penyusutan Aset

Kalkulator penyusutan adalah alat untuk menghitung penurunan nilai aset
tetap, seperti mesin, kendaraan, dan peralatan, selama umur manfaatnya.
Masukkan harga perolehan, nilai residu, dan umur manfaat, lalu kalkulator
ini menyusun beban penyusutan dan nilai buku aset untuk setiap tahun.

Coba langsung: https://azrial3.github.io/kalkulator-penyusutan/

## Fitur

- Tiga metode penyusutan: garis lurus, saldo menurun ganda, dan jumlah
  angka tahun.
- Preset kelompok harta pajak Indonesia untuk mengisi umur manfaat.
- Kolom harga dan residu dengan pemisah ribuan otomatis.
- Kolom nama aset opsional, judul hasil mengikuti nama aset yang
  dimasukkan.
- Rincian penyusutan per tahun, ringkasan total, dan grafik nilai buku.
- Unduh hasil perhitungan sebagai CSV untuk dibuka di Excel atau
  Google Sheets, nama berkasnya mengikuti nama aset.
- Semua perhitungan berjalan di browser, data tidak dikirim ke mana pun.

## Cara pakai

1. Buka lamannya.
2. Pilih kelompok harta bila ingin umur manfaat terisi otomatis, atau isi
   manual.
3. Isi nama aset bila ingin, kolom ini opsional. Lalu isi harga
   perolehan, nilai residu, umur manfaat, metode, serta bulan dan tahun
   mulai dipakai.
4. Tekan **Hitung penyusutan**. Tabel per tahun, ringkasan, dan grafik
   nilai buku akan tampil.
5. Tekan **Unduh CSV** untuk menyimpan hasilnya.

## Metode yang didukung

- **Garis lurus**: beban penyusutan sama setiap tahun.
- **Saldo menurun ganda**: tarif dua kali garis lurus atas nilai buku awal
  tahun, dengan tahun terakhir mengambil sisa sampai tepat di nilai residu.
- **Jumlah angka tahun**: beban menurun mengikuti bobot sisa umur manfaat.

Semua nilai dibulatkan ke rupiah utuh. Total beban selama umur manfaat
selalu sama dengan harga perolehan dikurangi nilai residu, dan nilai buku
akhir tidak pernah di bawah nilai residu.

## Preset kelompok harta

Preset mengikuti Pasal 11 Undang-Undang Pajak Penghasilan dan PMK Nomor
72 Tahun 2023: Kelompok 1 empat tahun, Kelompok 2 delapan tahun,
Kelompok 3 enam belas tahun, Kelompok 4 dua puluh tahun, bangunan
permanen dua puluh tahun, dan bangunan tidak permanen sepuluh tahun.
Tarif saldo menurun fiskal adalah dua kali tarif garis lurus kelompoknya.
Bangunan secara fiskal hanya boleh disusutkan dengan metode garis lurus,
jadi memilih preset bangunan akan mengunci metodenya. Jumlah angka tahun
adalah metode akuntansi komersial dan tidak dipakai untuk penyusutan
fiskal, jadi metode itu nonaktif selama preset pajak dipilih. Preset
hanya mengisi umur manfaat dan pengguna tetap bisa mengubahnya manual.

## Dasar aturan dan batasan

Penyusutan ada dua macam. Penyusutan komersial dipakai untuk laporan
keuangan perusahaan, sedangkan penyusutan fiskal dipakai untuk
menghitung pajak. Keduanya menghitung aset yang sama, tetapi aturannya
berbeda, jadi hasilnya sering tidak sama.

Penyusutan komersial mengikuti PSAK 216 tentang Aset Tetap. Nomor ini
adalah penomoran baru dari PSAK 16, berlaku sejak 1 Januari 2024, dan
isinya tidak berubah karena penomoran. Tujuannya membagi harga perolehan
aset, setelah dikurangi nilai residu, ke tahun-tahun selama aset
dipakai. Umur manfaat dan nilai residu adalah estimasi perusahaan dan
ditinjau berkala. Metodenya bisa garis lurus, saldo menurun, atau unit
produksi, dan penyusutan dimulai saat aset siap digunakan.

Penyusutan fiskal mengikuti Pasal 11 Undang-Undang Pajak Penghasilan
dan PMK Nomor 72 Tahun 2023. Umur manfaat dan tarifnya mengikuti
kelompok harta yang ditetapkan pemerintah, bukan estimasi perusahaan.
Metodenya hanya garis lurus dan saldo menurun, bangunan hanya boleh
garis lurus, dan umumnya tidak ada nilai residu. Penyusutan dimulai
pada bulan pengeluaran.

| Hal | Komersial | Fiskal |
| --- | --- | --- |
| Dasar aturan | PSAK 216 Aset Tetap | Pasal 11 UU PPh dan PMK 72 Tahun 2023 |
| Umur manfaat | Estimasi perusahaan | Mengikuti kelompok harta dari pemerintah |
| Metode | Garis lurus, saldo menurun, unit produksi | Garis lurus dan saldo menurun, bangunan hanya garis lurus |
| Nilai residu | Boleh ada, sesuai estimasi | Umumnya tidak ada |
| Mulai disusutkan | Saat aset siap digunakan | Pada bulan pengeluaran |

Karena hasilnya bisa berbeda, selisih penyusutan komersial dan fiskal
disesuaikan lewat koreksi fiskal saat menghitung penghasilan kena
pajak.

Cara memakai kalkulator ini: untuk penyusutan komersial pilih Manual
pada kelompok harta, lalu isi umur manfaat dan nilai residu sesuai
estimasi perusahaan. Untuk penyusutan fiskal pilih preset kelompok
harta yang sesuai dan isi nilai residu nol. Preset pajak akan membatasi
pilihan metode mengikuti aturan fiskal.

Batasan kalkulator ini: metode unit produksi tidak disediakan.
Komponen aset yang signifikan dengan umur manfaat berbeda harus
disusutkan terpisah, jadi hitung komponen seperti itu satu per satu.
Pada metode saldo menurun fiskal, nilai sisa buku pada akhir masa
manfaat disusutkan sekaligus, dan kalkulator ini sudah menerapkannya.
Periksa aturan terbaru sebelum memakai hasil hitungan untuk keperluan
pajak.

## Contoh hasil

Harga perolehan Rp100.000.000, nilai residu Rp10.000.000, umur manfaat
5 tahun, metode garis lurus:

| Tahun | Beban | Akumulasi | Nilai buku |
| --- | ---: | ---: | ---: |
| 2026 | 18.000.000 | 18.000.000 | 82.000.000 |
| 2027 | 18.000.000 | 36.000.000 | 64.000.000 |
| 2028 | 18.000.000 | 54.000.000 | 46.000.000 |
| 2029 | 18.000.000 | 72.000.000 | 28.000.000 |
| 2030 | 18.000.000 | 90.000.000 | 10.000.000 |

Total beban penyusutan Rp90.000.000 dan nilai buku akhir Rp10.000.000.

## Keamanan

Semua perhitungan berjalan di browser pengguna, data yang dimasukkan tidak dikirim ke server mana pun. Laman ini juga memakai kebijakan keamanan konten yang membatasi sumber skrip dan berkas yang boleh dimuat.

## Lisensi

MIT. Lihat berkas [LICENSE](LICENSE).
