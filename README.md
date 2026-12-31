# Serambi

Di antara waktu dan doa. Serambi adalah ruang ibadah digital berbahasa Indonesia, dengan desa miniatur yang bergerak mengikuti waktu salat dan suasana Ramadan.

## Fitur
- Beranda: living village Three.js, jadwal dan progres, cadangan, impor serta reset data.
- Jadwal Salat: MyQuran, pilihan kota, jadwal bulanan dan cache.
- Ibadah Harian: target ibadah, pertumbuhan bunga, catatan harian.
- Al-Qur'an: daftar surah, ayat, transliterasi, terjemahan, tafsir, enam qari, audio per ayat/surah, bookmark, posisi baca, target halaman dan khatam.
- Dzikir: dua tasbih 3D, perubahan warna butir, riwayat sesi dan rekap hitungan harian. Hitungan sesi mulai kembali pada pergantian hari waktu kota; arsip harian tetap ada.
- Doa: pencarian, kategori, favorit, cache bacaan.
- Zakat: estimasi fitrah, penghasilan, emas dan tabungan. Nominal keuangan tidak disimpan. Masukkan nisab/harga sesuai tahun dan daerah.
- Kalender KHGT 1448–1449 H: agenda, tanggal Hijriah, arsip puasa, pengingat dalam aplikasi.
- Jurnal: catatan pribadi per tanggal, pencarian dan filter bulan.
- Tentang: identitas, sumber dan atribusi.

## Menjalankan
Ekstrak source, buka index.html. Untuk penyimpanan lintas halaman yang konsisten, gunakan origin HTTP lokal (misalnya `python3 -m http.server 8766`) atau hosting HTTPS. HTML standalone dibuat lewat tools/build_homepage_preview.py dan tools/build_feature_preview.py. Mode file:// tergantung kebijakan browser untuk localStorage dan GLB; tidak membutuhkan Live Server untuk tampilan preview. Data dari API baru memerlukan jaringan; salinan yang sudah diperoleh dapat terbaca offline. Service worker di HTTPS menyimpan shell/aset setelah berhasil dipasang, tidak menyimpan data pribadi atau audio Quran.

## Data & privasi
Catatan local-first pada key serambi-v2, tanpa akun/database. Format cadangan v2 kompatibel dengan format sebelumnya; migrasi riwayat dzikir lama memakai sesi lengkap yang tersedia, tidak dapat mengetahui hitungan parsial historis yang tidak pernah disimpan. Kalender default KHGT 1448–1449; pengaturan manual dari cadangan lama tidak dihapus. Tanggal berbeda dari kalender pemerintah mungkin terjadi. Jangan mengandalkan pengingat ketika web tertutup; popup internal tidak membutuhkan izin notifikasi. Backup di perangkat sebelum menghapus data atau mengganti perangkat.

## Struktur
- index.html dan sembilan halaman fitur
- css/: gaya visual dan tema
- js/: kalender, state, API, desa 3D, fitur dan integrasi
- assets/: logo, model, gambar, font, suara
- tests/: pengujian regresi
- tools/: pembuat preview offline
- sw.js: cache shell untuk HTTPS

Rujukan dan lisensi: [ATTRIBUTION.md](ATTRIBUTION.md). Hasil uji dan batasan: [TESTING.md](TESTING.md). Source: https://github.com/intannz/serambi.
