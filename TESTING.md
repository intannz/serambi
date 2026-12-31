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

## Dzikir dan Doa
- Node VM: penghitung, pergantian model, target, riwayat, reset, favorit, pencarian, cache API tiruan dan normalisasi backup lulus (`tests/devotion.cjs`).
- Three.js GLTFLoader asli, renderer/DOM tiruan: dua model, 33 bahan unik, perubahan warna 0/1/33/34/reset, LCD, raycast tombol dan kamera statis lulus (`tests/tasbih-model.cjs`).
- Regresi: Jadwal, Ibadah, kalender, backup, menu dan preferensi tema lintas halaman diuji dengan simulasi DOM. Beranda/Jadwal/Ibadah dipertahankan.
- Dokumentasi kontrak EQuran.id diperiksa. Endpoint JSON langsung tidak dapat diakses saat pengujian, sehingga respons nyata, CORS dan kelengkapan data belum terverifikasi. UI menampilkan status cache/lokal; data koleksi lama yang belum memiliki rujukan ditandai.
- Chromium lokal tidak memiliki binary executable, sehingga tangkapan layar aktual halaman, visual mobile, sentuhan layar nyata dan WebGL GPU belum teruji. Breakpoint CSS dan struktur navigasi diperiksa statis. Fallback gambar tidak berubah warna/LCD statis; angka pada panel tetap dinamis. Mode file:// dapat membatasi penyimpanan lintas halaman dan loading GLB; gunakan HTML standalone untuk aset tertanam atau server lokal opsional untuk fitur multipage.

## Integrasi penuh (31 Desember 2026)
- Lulus Node/VM: calendar, logic, features, devotion, tasbih-model, universal-nav (10 halaman), homepage-logic, navigation, final (24 awal bulan dengan interval 29/30 hari, rollover dan takbir 1449, empat jenis kalkulator). Tes renderer memakai mock renderer; bukan uji GPU.
- Node --check seluruh JS dan service worker; seluruh tautan/aset lokal pada 10 HTML tersedia. Renderer header07.js, world08.js dan CSS header07.css identik byte dengan baseline. Pemeriksaan pola rahasia tidak menemukan kecocokan; bukan audit keamanan menyeluruh.
- Respons nyata HTTP: EQuran v2 daftar 114 surah, detail Al-Fatihah 7 ayat dan enam qari, tafsir Al-Fatihah dengan array ayat/teks, doa 227 item, MyQuran Jakarta Februari 2027. Semua endpoint JSON memberi Access-Control-Allow-Origin: *. HEAD audio ayat contoh HTTP 200 audio/mpeg; playback browser dan kualitas speaker belum diuji.
- Lisensi: sumber KHGT resmi 1448–1449, dokumentasi dan syarat EQuran, sumber BAZNAS, atribusi lama CC0/CC BY. Audio Quran tidak dibundel.
- Aset hari besar: WebP RGBA (alpha 0–255), total sekitar 96 KB. Hasil resize dari tiga PNG transparan asli.
- Belum lulus/tersedia: Chromium lokal wrapper ada tetapi binary /usr/lib/chromium/chromium tidak ada; screenshot aktual desktop/mobile, WebGL, pemutaran audio, interaksi sentuh, install service worker dan uji offline browser end-to-end belum dapat dilaksanakan. Preview offline dibuat dan referensi lokal diperiksa; file:// storage lintas halaman bergantung pada browser. Reader memerlukan internet untuk bacaan baru. Tidak mengubah header renderer atau melakukan deploy manual.
- Jejak dzikir lama yang belum pernah disimpan per ketukan tidak bisa direkonstruksi secara lengkap. Data manual lama tetap dihormati; kalender agenda KHGT memiliki cakupan 16 Juni 2026–24 Mei 2028.


## Final Polish — 1 Januari 2027

Baseline main `262172cde386a69d690451ba1156b83412f4d42e`. Tidak ada backend/akun baru; permintaan API langsung dari browser. Data lokal, kartu dan aset lama dipertahankan.

- **Lulus lokal (Node/VM):** calendar, logic, devotion, features, final, homepage-logic, landscape-seam, navigation, universal-nav, tasbih-model, polish. Semua JS diperiksa sintaks. Fixture menguji jadwal lokal dan cache, indikator Subuh/Maghrib dan tengah malam, penanda ayat tanpa hitung ganda, pemisahan halaman manual, 5 mode, pagination, tafsir satu ayat, media element tiruan (queue/jeda/iframe), jurnal tambah/baca/edit metadata/hapus/favorit/filter, migrasi/backup, tiga tema dan 10 route.
- **Geometri:** Three.js raycast desktop/portrait dan tasbih GLB berjalan tanpa renderer. Telinga NPC dihentikan pada sumber mesh; gamis tetap memakai pose duduk terpisah tanpa mesh celana; belum ada inspeksi visual seluruh animasi.
- **Verifikasi sumber:** dokumentasi MyQuran v2 https://api.myquran.com/v2/doc; EQuran v2 https://equran.id/apidev/v2 (data ayat, audioFull, tafsir); kalender KHGT resmi https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1448 dan https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1449 (awal Ramadan 8 Februari 2027 dan 28 Januari 2028 cocok).
- **Keterbatasan:** Chromium lokal tidak mempunyai /usr/lib/chromium/chromium; tes visual Playwright, WebGL aktual, viewport mobile nyata, dan playback/lock screen perangkat tidak bisa diklaim lulus dari tes lokal. Media Session dan navigasi persisten telah diimplementasikan, diuji dengan objek audio/DOM mock, namun membutuhkan validasi browser nyata. Sumber CORS/media streaming aktual belum dibuktikan oleh unit test. Mode file:// tidak menjamin storage lintas halaman atau audio persisten. Cetak halaman offline hanya memuat data API bila jaringan atau cache tersedia. 
- Kalender tetap mencantumkan Ayyamul Bidh Ramadan sebagai agenda dalam Ramadan; arsip puasa memakai panjang bulan yang sebenarnya. Tidak mengubah KHGT data bulan.
