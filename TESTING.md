# Pengujian header Serambi

Tanggal pengujian: 30 Desember 2026. Browser Chromium headless dengan SwiftShader (bukan GPU fisik), viewport desktop dan 390 × 844. Source baseline: commit 7033713af6d552edc9865a9c14e68ab9543e9481.

## Hasil aktual
- `node tests/calendar.cjs`: lulus KHGT, migrasi default lama, pilihan manual, batas malam takbir.
- `node tests/navigation.cjs`: lulus collision OBB/circle, lintasan A*, pengecualian bangku, aturan makan.
- `tests/header-motion.cjs`: simulasi deterministik seed 84125, 360 langkah × 0,1 detik per skenario (12 skenario: sahur, subuh, pagi, dzuhur, asar, persiapan berbuka, maghrib, isya, larut, hari biasa, takbir, pagi Idulfitri). Seluruh 12 skenario: 0 sampel posisi NPC aktif mengenai footprint penghalang, 0 pasangan NPC berjarak <0,24 unit, dan 0 NPC berjalur tertahan >2 detik di akhir skenario setelah koreksi jalur bangku. Jumlah NPC bergerak >1 unit: Subuh 21, Pagi 17, Dzuhur 22, Asar 26, persiapan 26, berbuka 13, Isya 28, larut 28; sahur 8 NPC duduk (animasi tangan, bukan berpindah posisi), sisanya di dalam. 16 reservasi unik saat berbuka, dilepas saat Isya. 15 pohon di luar footprint konservatif bangunan. 12 NPC perempuan, semua berhijab dan tidak memiliki mesh kaki/celana di dalam gamis. Anak-anak bermain, bola bergerak; aktivitas makan tidak muncul pada skenario puasa sebelum Maghrib. Mode standalone tidak melakukan request HTTP pada simulasi awal, kontrol terlihat, tanpa body/footer, tidak overflow horizontal pada viewport mobile, 0 pageerror.
- `tests/live-browser.cjs`: animasi tidak dibekukan pada jam simulasi 08:05; posisi 29 NPC berubah selama pengamatan (termasuk muncul/berpindah dari status dalam rumah), jam tidak berubah sampai laju waktu diaktifkan. Laju 360× memajukan jam, dua uji pemutaran azan berhasil (Promise media play terpenuhi). 0 pageerror. Pengukuran software hanya sekitar 1 FPS di lingkungan headless; bukan hasil benchmark GPU fisik. Renderer menurunkan resolusi dan MSAA adaptif.
- `tests/realtime.cjs`: mock API dengan jam 17:50 WIB dan Maghrib 18:02. Saat 17:50 larangan makan aktif; 18:03 makan diizinkan. Ini uji logika dengan respons tiruan, bukan pengukuran jadwal aktual.
- `tests/offline.cjs`: beranda terintegrasi file://, GLB, viewport mobile dan menu responsif lulus.
- `tests/smoke.cjs`: regresi 11 halaman dengan WebGL dimatikan (fallback), progres, data lintas halaman HTTP, tilawah, dzikir, zakat, jurnal, backup/restore, mock/cache MyQuran, KHGT/manual, menu mobile, file:// lulus tanpa pageerror.
- Perbandingan byte: semua 10 halaman lain, bagian main/footer index, js/app.js, js/calendar.js, js/props.js, css/style.css dan css/home.css tetap sama dengan baseline.
- Pemeriksaan pola token GitHub, webhook Discord, private key, dan nilai rahasia literal di source non-vendor: tidak ada kecocokan. Aset suara lama dan lisensinya dipertahankan; font lokal OFL dilampirkan. Tidak ada musik atau aset suara baru.

## Batasan
- Collision menggunakan footprint/bounding shape, bukan pengecekan semua segitiga mesh atau cloth physics. Tidak menjamin tanpa clipping untuk setiap seed, perangkat, pose atau kombinasi pergantian waktu.
- Rutinitas bersifat prosedural, tidak menampilkan interior rumah atau mensimulasikan gerakan kain fisik; NPC yang masuk rumah tidak dirender.
- Kontak bayangan lokal dan bloom selektif warna/luminansi, bukan SSAO atau ray tracing. GPU fisik dan ponsel fisik belum diuji. Profil rendah mengurangi resolusi, MSAA, bloom demi performa.
- API MyQuran hidup tidak terverifikasi dari lingkungan pengujian browser. Dokumentasi sumber dan kalender KHGT resmi diperiksa; jaringan jadwal diuji melalui mock/cache. Cakupan saat ini enam kota WIB. Takbir tidak dijalankan otomatis tanpa jadwal tanggal/kota terverifikasi.
- Audio perlu aksi pengguna; uji headless tidak mengukur kualitas audio melalui speaker. Fallback adalah gambar diam Maghrib, tidak menjalankan animasi 3D.
- Tidak melakukan deploy Vercel manual; integrasi deployment dari GitHub (jika dikonfigurasi) dapat berjalan otomatis.

## Menjalankan tes
Instal Playwright/Chromium di lingkungan pengujian. Atur `CHROMIUM_PATH` jika diperlukan. Dari direktori repo, jalankan `python3 tools/build_standalone.py` untuk membuat HTML di folder induk, lalu `node tests/header-motion.cjs` dan `node tests/live-browser.cjs`. Buat direktori `qc/` dahulu bila belum ada. Untuk smoke test, jalankan local server port 8766. Tes mock API tidak memakai jadwal salat sungguhan.
