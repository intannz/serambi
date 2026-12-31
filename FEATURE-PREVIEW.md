# Jadwal Salat dan Ibadah Harian
Baseline: Serambi_Textured_Source.zip dari Library, SHA-256 ffa1cea4bcd55164c2e1777348e31ed701a82029648993f4f95808e73d3a2105.

## Cara mencoba
- Ekstrak ZIP. Buka jadwal.html atau ibadah.html, atau index.html untuk beranda terkunci. Semua 11 halaman disertakan.
- HTML standalone masing-masing fitur menyertakan CSS, font, gambar dan JS. Tautan antarhalaman tetap relatif; gunakan ZIP jika ingin berpindah halaman.
- MyQuran membutuhkan koneksi internet untuk pengambilan jadwal pertama; cache bulan/kota yang cocok dapat dipakai offline. Tidak ada jam salat contoh. Jika browser membatasi akses API dari file lokal, gunakan saat website tersedia pada origin HTTP/HTTPS.
- Browser dapat memisahkan localStorage pada setiap URL file://. Untuk menguji sinkronisasi penuh antarhalaman gunakan satu origin HTTP/HTTPS; untuk penggunaan offline/pindah perangkat, gunakan backup JSON.

## Perubahan
- Template halaman fitur: sticky navbar monokrom, header tekstur biru/terakota, kartu overlap, logo dan ilustrasi lama, footer, tema mengikuti key preferensi beranda. Auto berdasarkan jadwal cache/aktual, atau batas estetika fallback yang sama dengan header (bukan penetapan jadwal).
- Jadwal: kota bawaan enam pilihan lama, waktu hari ini independen dari bulan yang ditampilkan, countdown berdasarkan jam kota WIB dan jadwal valid, otomatis mencari Subuh besok setelah Isya, indikator waktu terakhir/berikutnya, jadwal bulanan, imsak, lintasan waktu ilustratif, penanganan data kosong dan cache. Lintasan bukan posisi astronomis.
- Ibadah: target default dan snapshot per tanggal, aktivitas sunnah/pribadi, Ramadan sesuai kalender aplikasi, tanggal lampau, status berhalangan yang dikecualikan dari denominator, riwayat mingguan/bulanan, target tilawah, empat tahap sprite PNG, apresiasi tenang, empat ayat referensi yang berputar per tanggal. Refleksi bukan bagian ayat.
- Store v2 tetap kompatibel dengan data lama. Rekaman baru menambahkan plan dan excused opsional serta worshipPlan di settings. Progress lama tetap berlaku sebelum tracker baru aktif; progress baru dihitung atas checklist yang berlaku. Pencapaian hitungan tasbih dicatat ketika counter mencapai target. Counter masih memiliki siklus reset manual yang sudah ada. Data tilawah harian dan puasa menggunakan field lama.
- index.html, css/home-editorial.css, js/home-editorial.js, renderer, header, logo, kalender, aset lama dan 8 halaman fitur lain tidak berubah. js/app.js diperluas minimal untuk integrasi penyimpanan bersama, tasbih, backup restore, dan progres.

## QC
- Lulus Node VM: tests/features.cjs (interaksi target dan tanggal, status berhalangan, bunga, integrasi tilawah & tasbih, perubahan kota, independensi jadwal hari ini, pergantian bulan, cache kosong/tersedia, countdown, theme, roundtrip normalisasi v2), tests/logic.cjs, tests/calendar.cjs, tests/homepage-logic.cjs, termasuk progres baru di homepage dan ekspor cadangan.
- Uji sintaks inline dan source JS, pemeriksaan referensi file, ID duplikat, dan kesamaan byte homepage/renderer/halaman lainnya dilakukan.
- Belum ada pengujian visual aktual desktop/Android; Chromium tidak terinstal di lingkungan lokal. Media query dan scroll tabel disiapkan untuk desktop/mobile, tetapi bukan bukti render aktual. API MyQuran diuji via mock, bukan permintaan live; isi jadwal dan daftar kota asli tidak diubah. Tidak ada screenshot yang diklaim.
- Tidak melakukan push, deploy, atau mengubah repository.

## Integrasi navbar
- Navbar beranda disamakan pada semua 11 halaman, dengan Pengaturan di menu dan dropdown ikon tema di sebelah suara. Kontrol tema sebelumnya di footer/body dihapus. Key preferensi tema lama dipertahankan. Mode otomatis halaman non-beranda memakai jadwal MyQuran dengan cache; tanpa data hanya fallback warna. Suara kampung tetap hanya dimainkan di beranda; kontrol di halaman lain menyimpan preferensi, tunduk pada kebijakan autoplay browser.
- Halaman selain tiga yang telah disetujui hanya mendapat navbar dan adaptasi tema dasar; konten dan fungsi aslinya tidak diubah.
- Pengujian VM universal-nav, features, homepage-logic, logic, calendar, navigation lulus. Render desktop/mobile aktual belum teruji: Chromium executable tidak tersedia. Tidak ada klaim screenshot atau integrasi API live.
