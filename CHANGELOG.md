# Final Polish — 1 Januari 2027

- Hero: bayangan tulisan konsisten, label Ramadan satu baris dan jarak ringkas; fade compact dipertahankan. Telinga NPC berhijab disembunyikan.
- Jadwal: lintasan 24 jam, matahari/bulan simbolis, waktu aktual dan jadwal terpilih.
- Quran: mode baca/murottal/tafsir/penanda/progres, pagination, penanda unik, target ayat dan catatan halaman terpisah, antrean dan player persisten.
- Zakat: kontras kartu estimasi tanpa mengganti palet terracotta. Kalender: agenda kronologis, kategori dan seleksi tanggal. Jurnal: CRUD, judul, suasana, favorit, filter dan autosave. Tentang: ruang antarbagian dan sumber.
- Backup kompatibel v2, service worker cache baru, preview offline.

# Changelog v0.8 Living World Update
## Perilaku
- 30 NPC berperan individual; variasi berdasarkan tanggal dan interval tugas; bukan pergantian semua NPC serentak.
- Grid A* dengan obstacle box berotasi dan circle, validasi tiap segmen langkah, avoidance NPC, penundaan dan retry.
- 16 anchor kursi unik, pendekatan dari sisi bangku, posisi pelvis sesuai ketinggian kursi serta gesture makan/minum. Meja diberi jarak dan dipindahkan sedikit, bukan rombak layout desa.
- Ramadan: sahur sebelum Subuh, siang tidak makan, persiapan 16 menit sebelum Maghrib, baru berbuka saat waktu diizinkan. Hari biasa bisa makan siang. Festival Idulfitri melalui mode dev atau tanggal kalender; malam takbir terverifikasi tetap memakai logika v0.7.
- Anak bermain bola dengan target pergerakan dan operan jika ada pemain dekat bola; sebagian istirahat. Warga menuju area masjid bertahap; tidak ada simulasi detail interior atau gerakan salat lengkap.
## Visual
- 3D procedural foreground: pot bunga, kerikil, rumput, sepeda parkir, kucing/ayam, kain jemuran bergerak, meja dengan runner dan piring, perbaikan pakaian; GLB rumah sama.
- Tekstur rumah mipmap/anisotropic, menerima bayangan, desktop shadow 2048, bloom warm-luminance, contact shadow lokal, awan bergerak, adaptive resolution.
- Logo, navbar, komposisi kamera, palet delapan fase, audio, body, 11 halaman, backup dan KHGT dipertahankan.
## Batasan
- Collision berbasis batas sederhana, tidak menjamin mesh anggota tubuh 100% bebas penetrasi. Crowd dapat membuat NPC tertahan.
- Bukan rig skeletal, tidak ada simulasi cairan/fisika bola penuh, SSAO layar, salat Id teranimasi lengkap, atau navigasi interior. Tidak menambah model GLB baru.
- Belum mengukur FPS pada GPU/HP fisik; hasil software render jauh di bawah target. Fallback statis berupa frame Maghrib aktual.

## Jadwal & Ibadah — Textured Editorial
- feat: overlapping card pada jadwal, countdown dan jadwal bulanan independen.
- feat: personal worship tracker dengan target per tanggal, status berhalangan, riwayat dan bunga.
- feat: bekal harian dengan referensi ayat dan refleksi terpisah.
- feat: perluas store v2, kompatibilitas backup, pencatatan target tasbih.
- test: logika fitur, integrasi dan regresi beranda; lihat FEATURE-PREVIEW.md.

## Integrasi halaman dan navigasi
- feat: jadwal dan ibadah terhubung dengan beranda melalui state lokal v2.
- feat: navbar monokrom sticky konsisten di 11 halaman; ikon tema otomatis, terang, gelap dan preferensi lintas halaman.
- fix: palet fase Ashar/Asar sama pada tema otomatis beranda.
- test: regresi tracker, jadwal, tema, backup, kalender dan navigasi.

## Dzikir dan Doa
- Dua model GLB asli, tasbih kayu berubah ungu per butir, kamera tetap, LCD dan tombol dinamis.
- Halaman editorial ungu dan hijau, pencarian, kategori, favorit, riwayat, cache serta integrasi Ibadah Harian dan backup.

## Integrasi fitur
- Reader Quran, kalkulator zakat, kalender KHGT, jurnal, halaman tentang.
- Rekap dzikir harian, backup kompatibel, reset di beranda, hapus Pengaturan dari navigasi.
- Footer universal adaptif, popup perayaan, gambar WebP transparan, cache shell.
