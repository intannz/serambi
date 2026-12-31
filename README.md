# Serambi

Di antara waktu dan doa. Serambi adalah ruang ibadah digital berbahasa Indonesia, dengan desa miniatur yang bergerak mengikuti waktu salat dan suasana Ramadan.

## Fitur
- Beranda: living village Three.js, jadwal dan progres, cadangan, impor serta reset data.
- Jadwal Salat: MyQuran, pilihan kota, jadwal bulanan dan cache, lintasan ilustratif dengan sumbu waktu lokal 24 jam.
- Ibadah Harian: target ibadah, pertumbuhan bunga, catatan harian.
- Al-Qur'an: lima mode terpisah (Baca, Murottal, Tafsir, Penanda, Tilawah & Khatam), pagination 5/10/20/semua ayat, penanda ayat unik, bookmark, posisi baca, enam qari, antrean dan repeat. Target ayat dan halaman fisik dicatat terpisah; juz tetap bisa ditandai manual.
- Dzikir: dua tasbih 3D, perubahan warna butir, riwayat sesi dan rekap hitungan harian. Hitungan sesi mulai kembali pada pergantian hari waktu kota; arsip harian tetap ada.
- Doa: pencarian, kategori, favorit, cache bacaan.
- Zakat: estimasi fitrah, penghasilan, emas dan tabungan. Nominal keuangan tidak disimpan. Masukkan nisab/harga sesuai tahun dan daerah.
- Kalender KHGT 1448–1449 H: agenda, tanggal Hijriah, arsip puasa, pengingat dalam aplikasi.
- Jurnal: satu catatan pribadi per tanggal, judul opsional, suasana hati, favorit, filter dan autosave.
- Tentang: identitas, sumber dan atribusi.

## Menjalankan
Ekstrak source, buka index.html. Untuk penyimpanan lintas halaman yang konsisten, gunakan origin HTTP lokal (misalnya `python3 -m http.server 8766`) atau hosting HTTPS. HTML standalone dibuat lewat tools/build_homepage_preview.py dan tools/build_feature_preview.py. Mode file:// tergantung kebijakan browser untuk localStorage dan GLB; tidak membutuhkan Live Server untuk tampilan preview. Data dari API baru memerlukan jaringan; salinan yang sudah diperoleh dapat terbaca offline. Service worker di HTTPS menyimpan shell/aset setelah berhasil dipasang, tidak menyimpan data pribadi atau audio Quran.

### Audio murottal
Mulai pemutaran dari halaman Al-Qur’an. Saat pindah halaman menggunakan link internal, pemutar tetap pada dokumen induk, halaman aktif menggunakan iframe se-origin; alamat dan riwayat navigasi tetap mengikuti halaman. Tutup mini player untuk kembali ke navigasi dokumen biasa. Azan/takbir yang diaktifkan pada beranda menjeda murottal; pengguna dapat melanjutkannya. Media Session menyediakan metadata dan aksi kontrol jika browser mendukung. Refresh, penutupan browser, file:// dan perpindahan ke tab independen tidak menjamin audio persisten. Kontrol layar terkunci tergantung OS/browser.

## Data & privasi
Catatan local-first pada key serambi-v2, tanpa akun/database. Format cadangan v2 kompatibel dengan format sebelumnya; atribut opsional jurnal dan penanda ayat tetap disimpan dan dipulihkan. Ayat yang ditandai ulang pada hari yang sama dihitung sekali; mendengarkan atau scroll tidak menambah catatan. migrasi riwayat dzikir lama memakai sesi lengkap yang tersedia, tidak dapat mengetahui hitungan parsial historis yang tidak pernah disimpan. Kalender default KHGT 1448–1449; pengaturan manual dari cadangan lama tidak dihapus. Tanggal berbeda dari kalender pemerintah mungkin terjadi. Jangan mengandalkan pengingat ketika web tertutup; popup internal tidak membutuhkan izin notifikasi. Backup di perangkat sebelum menghapus data atau mengganti perangkat.

## Struktur
- index.html dan sembilan halaman fitur
- css/: gaya visual dan tema
- js/: kalender, state, API, desa 3D, fitur dan integrasi
- assets/: logo, model, gambar, font, suara
- tests/: pengujian regresi
- tools/: pembuat preview offline
- sw.js: cache shell untuk HTTPS

Rujukan dan lisensi: [ATTRIBUTION.md](ATTRIBUTION.md). Hasil uji dan batasan: [TESTING.md](TESTING.md). Source: https://github.com/intannz/serambi.
