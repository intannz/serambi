# Preview visual beranda Serambi

## Membuka
- Ekstrak ZIP dan buka `index.html`. Semua 11 halaman dan tautan asli ikut tersedia.
- Preview satu file `Serambi_Homepage_Offline.html` berisi seluruh aset dan rendering beranda; tautan halaman tetap asli, jadi ekstrak ZIP untuk menjalankan halaman lain.
- Jam aktual default pada beranda, termasuk file lokal. Tampilan dev tetap tersedia via `?dev=1`. Mode lokal hanya menggunakan tombol Waktu nyata yang sudah ada; renderer HTML/CSS/JS asli tidak diubah.
- Jadwal aktual membutuhkan koneksi MyQuran atau cache yang masih cocok. Tanpa data, jadwal tidak diisi dengan waktu contoh. Browser dapat memisahkan localStorage pada URL file://; untuk konsistensi antarhalaman gunakan origin HTTP yang sama ketika siap.

## Perubahan
Hanya `index.html`, stylesheet dan script khusus beranda, plus aset `assets/home/*.webp` dan dokumen/test/build preview baru. Semua 10 halaman fitur lainnya tidak diubah. Navbar, blok kampung, pengaturan dan kode renderer diambil dari source GitHub terbaru; tidak ada perubahan pada file CSS header, kode Three.js, NPC, audio, kalender, atau app global. Warna jembatan gradasi pada body mengikuti label fase header yang sudah ada. Aset miniatur sembilan gambar generatif dari sesi desain Serambi yang disetujui; bukan GLB atau aset pihak ketiga. Total WebP 474.734 byte.

## QC
- Header, navbar, kontrol uji identik sebagai potongan HTML; hash file renderer, header CSS, app, kalender, navigasi, favicon dan sepuluh halaman identik dengan GitHub pada saat pengambilan.
- Seluruh href sebelumnya dipertahankan, tidak ada ID ganda, semua file referensi ada, sembilan WebP 480×480 RGBA identik dengan koleksi aset sebelumnya.
- Node VM: uji progres, tanggal, perubahan warna sesuai fase, ringkasan juz/dzikir/jurnal, backup JSON v2, penolakan impor rusak, pembatalan dan pemulihan dengan konfirmasi; lulus. Tes logika aplikasi dan kalender yang sudah ada juga lulus.
- Pemeriksaan sintaks Node untuk script baru dan hasil inline; lulus.
- Belum tervalidasi secara visual di Chrome atau perangkat fisik: executable Chromium lokal tidak tersedia dan browser cloud menolak URL file://. Tidak ada tangkapan layar aktual dari preview baru. Uji tampilan, WebGL real-time, interaksi browser asli, API live dan mobile perlu dilakukan setelah pengguna membuka file.
- Tidak ada perubahan pada GitHub atau Vercel.

## Revisi Adaptive Editorial
- Auto: Sahur/dini hari, Maghrib, Isya dan larut malam menggunakan tema gelap; Subuh, pagi, Dzuhur dan Asar tema terang. Pilihan manual disimpan dengan key terpisah `serambi-home-theme`; tidak mengubah aktivitas atau jam kampung.
- Warna transisi berdasarkan estimasi palet setiap fase, bukan sampling piksel WebGL. Pseudo-element body overlap 16px di margin terbawah header (pointer-events none); HTML dan CSS/JS header sendiri tetap identik.
- Komposisi card asimetris 7/5, tasbih tinggi dua baris, kalender horizontal, doa/zakat kecil, jurnal panoramik. Seluruh aset dan tautan sama. Footer menyesuaikan tema body.
- Uji Node VM: kedelapan fase, manual override, simpan preferensi, reset auto, serta ekspor/impor dan state lama: lulus. Uji sintaks script standalone dan pemeriksaan identitas header/tautan/aset: lulus.
- Belum diuji secara visual di browser/perangkat; tidak mengklaim hasil screenshot atau performa. Pengguna dapat membuka HTML standalone untuk memeriksa komposisi pada kedua tema.

## Revisi Textured Chromatic
- Preview terbaru: `Serambi_Textured_Homepage.html`. Aset di-inline untuk uji beranda dari file lokal; halaman fitur tetap tersedia di ZIP.
- Gradasi diletakkan di belakang teks jam dan informasi header, bukan di atasnya. Tema terang memakai jembatan warna gelap fase menuju krem; tema gelap berakhir pada warna dasar navy yang sama. Nama fase, jam, tanggal, dan teks scroll diberi bayangan lembut.
- Grain kertas halus dan tekstur kain mendukung warna utama; radial gradient dibatasi sebagai aksen. Ilustrasi kartu asli tetap dipakai.
- Countdown Ramadan dan progres hari ini dibuat dua panel berwarna berbeda. Countdown menggunakan hasil kalender aplikasi, termasuk keadaan sebelum, saat, dan setelah Ramadan; progress tetap dari penyimpanan lokal. Panah dekoratif CTA beranda dihapus tanpa mengubah href.
- Verifikasi terhadap arsip Chromatic sumber: blok header, navbar, dunia dan seluruh href identik; seluruh file halaman lain, renderer, aset dan kalender tidak berubah. Perubahan CSS header terbatas pada lapisan gradasi dan keterbacaan teks dari stylesheet beranda.
- Uji Node VM untuk delapan fase, countdown, pilihan tema, backup/restore, progres, logika Quran dan kalender lulus. Tata letak visual, animasi WebGL dan pengujian browser Android fisik belum diuji, karena Chromium executable tidak tersedia di lingkungan ini.
- Tidak ada push GitHub atau deploy.
