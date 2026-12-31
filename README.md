# Serambi

**Di antara waktu dan doa.** Serambi adalah ruang pendamping ibadah berbahasa Indonesia, dengan kampung diorama 3D yang mengikuti waktu salat.

## Fitur
- Beranda: kampung real-time Three.js, kamera tetap, delapan fase cahaya, aktivitas warga, azan Maghrib dan takbir malam Idulfitri.
- Jadwal salat bulanan berdasarkan kota, dengan cache offline.
- Ibadah harian dengan target yang dapat disesuaikan, riwayat, pertumbuhan bunga lily, apresiasi dan bekal ayat harian; target tilawah, khatam, kumpulan doa, dzikir dan tasbih digital.
- Kalkulator zakat, kalender Ramadan, jurnal, pengaturan serta backup/restore JSON.
- 11 halaman, tanpa akun atau database eksternal.

## Menjalankan
Buka `index.html` langsung dari folder source. Model, font dan audio tersedia lokal; tidak perlu CDN atau Live Server. Untuk localStorage yang konsisten antarhalaman, gunakan origin HTTP yang sama (misalnya `python3 -m http.server 8000`, opsional). Browser dapat memisahkan penyimpanan pada URL file://.

Pada situs HTTP/HTTPS, jam nyata aktif secara default. Untuk pengujian, buka `index.html?dev=1` atau file lokal. Pilih Ramadan, hari biasa atau Idulfitri, fase waktu, slider, laju waktu (diam/1×/5×/10×/60×/360×), jeda warga atau acak rutinitas. Jam simulasi diam tidak menghentikan animasi warga. Tombol uji azan dapat dipakai berulang. Pengujian standalone khusus header dapat dibangun dengan `python3 tools/build_standalone.py`; hasilnya `Serambi_Header_Test.html` di folder induk.

## Waktu dan kalender
Jadwal berasal dari [MyQuran API v2](https://api.myquran.com/v2/doc), yang menyatakan sumber jadwalnya Bimas Islam Kementerian Agama RI. Kota awal: Jakarta, Tangerang Selatan, Bandung, Surabaya, Semarang, Medan (semuanya WIB). Data percobaan bukan jadwal ibadah aktual. Jika API atau cache yang sesuai tanggal/kota tidak tersedia, aktivitas hanya perkiraan, tidak ada azan otomatis atau makan NPC berpuasa sebelum jadwal terverifikasi. Azan otomatis memerlukan halaman terbuka, suara aktif setelah interaksi pengguna dan transisi menuju Maghrib; bukan alarm latar belakang. Takbir hanya malam Idulfitri.

Default kalender mengikuti [KHGT Muhammadiyah 1448 H](https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1448): 1 Ramadan 8 Februari 2027, 29 hari, 1 Syawal 9 Maret 2027. Malam takbiran mulai Maghrib 8 Maret sampai Subuh 9 Maret sesuai jadwal kota. Pilihan manual tetap tersedia untuk penyesuaian. Tidak memprediksi tahun berikutnya secara otomatis.

## Privasi
Catatan disimpan di browser melalui localStorage. Serambi tidak membutuhkan akun, CRM, server database atau telemetri. Permintaan jadwal membawa ID kota dan bulan ke MyQuran. Cadangkan data dari Pengaturan sebelum berganti perangkat, browser atau menghapus data. File cadangan JSON memuat catatan pribadi dalam teks biasa; simpan dengan aman. Format backup v2 serta kompatibilitas pemulihan v1 dipertahankan.

## Struktur
- `index.html`: header kampung dan beranda.
- `js/header07.js`: renderer real-time, pencahayaan, NPC, audio, kontrol waktu.
- `js/world08.js`: navigasi collision-aware dan aturan makan Ramadan.
- `js/calendar.js`: kalender KHGT dan manual.
- `js/app.js`, `js/props.js`: fitur ibadah, penyimpanan lokal dan ilustrasi kartu.
- `js/universal-nav.js`, `css/universal-nav.css`: navigasi bersama dan tema adaptif.
- `js/feature-editorial.js`, `css/feature-editorial.css`: jadwal salat dan tracker ibadah.
- `preview/v0.7-header/`: checkpoint, GLB dan vendor Three.js r128.
- `assets/`: identitas, font lokal, fallback aktual dan audio.
- `tools/build_standalone.py`: build HTML khusus header tanpa server.

Lihat [ATTRIBUTION.md](ATTRIBUTION.md) untuk sumber dan lisensi aset serta [TESTING.md](TESTING.md) untuk pengujian dan batasannya.

### Preview Jadwal dan Ibadah
Buka `jadwal.html` atau `ibadah.html` setelah ekstraksi ZIP. Jadwal pertama memerlukan internet; cache yang sesuai dapat dipakai offline. Catatan tersimpan lokal. Lihat [catatan preview dan QC](FEATURE-PREVIEW.md) untuk kompatibilitas backup dan keterbatasan browser file lokal.

### Tema dan navigasi
Seluruh halaman memakai navbar Serambi yang sama. Klik ikon tema pada navbar (di samping volume pada beranda) untuk memilih Terang, Gelap, atau Otomatis. Otomatis mengikuti fase kampung pada beranda dan waktu salat kota pilihan pada halaman lain, menggunakan jadwal cache jika tersedia. Tanpa jadwal valid, batas waktu hanya dipakai untuk warna tampilan, bukan untuk menetapkan waktu salat. Pengaturan tema tetap tersimpan secara lokal. Ikon volume hanya tersedia di beranda karena audio kampung hanya diputar di sana. Halaman lain memakai navbar yang sama tanpa ikon volume. Tidak ada pemilih tema tambahan di konten atau footer. Browser dapat meminta interaksi untuk memutar suara.
