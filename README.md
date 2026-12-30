# Serambi

**Di antara waktu dan doa.** Serambi adalah pengembangan RamadhanChallange (Ramadhanify), ruang pendamping ibadah sehari-hari berbahasa Indonesia dengan desa 3D bergaya pixel art yang hidup mengikuti waktu salat.

## Fitur
- Beranda sinematik: rumah, masjid, pepohonan, lampu dan NPC dengan delapan fase waktu. Suasana berubah berdasarkan jadwal MyQuran dan waktu kota.
- Ibadah: daftar lima salat, puasa, tiga dzikir, target halaman Al-Qur’an, progres empat kategori dan streak harian.
- Al-Qur’an: target halaman harian, 30 juz dan riwayat jumlah khatam.
- Jadwal: imsakiyah bulanan dari MyQuran berdasarkan enam kota awal (WIB), cache offline.
- Doa: lima bacaan dari proyek sebelumnya. Dzikir: sepuluh bacaan dan tasbih 33/100/1000.
- Zakat: estimasi penghasilan dan emas, nisab dan haul.
- Kalender Ramadan, jurnal pribadi, pengaturan, backup/restore JSON, halaman tentang dan atribusi.

## Jalankan
Buka `index.html` langsung dari folder hasil ekstraksi; tidak perlu instalasi, CDN atau Live Server. Semua halaman, model dan audio ada di repositori. Untuk penyimpanan lintas halaman yang konsisten, gunakan origin HTTP yang sama, misalnya `python3 -m http.server 8000` dari folder proyek (opsional). Perilaku localStorage pada URL file:// berbeda menurut browser, sehingga progres antarhalaman offline langsung tidak dijamin. Jadwal membutuhkan internet saat pertama kali dimuat; cache hanya berlaku pada origin dan kota/bulan terkait.

Pengguna biasa melihat waktu nyata. Untuk pengujian saja, buka `index.html?dev=1` atau file lokal: panel kontrol menyediakan fase, kamera, siklus, uji azan dan simulasi Idulfitri. Audio mati secara default dan perlu klik ikon suara. Azan Maghrib dipicu saat waktu terverifikasi memasuki Maghrib dengan halaman terbuka dan suara aktif; tidak berfungsi sebagai alarm latar belakang. Takbir hanya pada tanggal malam Idulfitri yang diisi pengguna (sesuaikan dengan keputusan resmi). Bila jadwal belum tersedia, desa memakai jam perkiraan, **bukan jadwal ibadah resmi** dan azan otomatis tidak aktif. Perkiraan awal Ramadan 2027 adalah 8 Februari, dapat diubah; bukan penetapan resmi.

## Data dan privasi
Tidak ada akun, server database, CRM atau telemetri. Catatan disimpan melalui localStorage. MyQuran menerima permintaan kota dan bulan saja. Backup JSON versi 2 dapat diunduh dari Pengaturan; versi 1 Serambi juga dapat dipulihkan. Cadangkan sebelum mengganti perangkat atau menghapus data browser. File cadangan berisi catatan pribadi dalam teks biasa. Data RamadhanChallange di origin lama tidak dapat diambil otomatis oleh Serambi.

## Struktur
11 halaman HTML; `css/` untuk gaya; `js/app.js` untuk fungsi utama, `js/village.js` untuk renderer perspektif 3D Canvas 2D (bukan WebGL), `js/props.js` untuk objek 3D kartu; `assets/` berisi logo, favicon dan audio lokal.

## Atribusi
Lihat [ATTRIBUTION.md](ATTRIBUTION.md). Sumber fitur dan bacaan: [RamadhanChallange](https://github.com/intannz/RamadhanChallange) oleh pemilik proyek. Tidak menyalin aset Canva dari proyek lama. Aset pihak ketiga mengikuti lisensi masing-masing, bukan lisensi umum source. Tidak menetapkan lisensi kode baru tanpa keputusan pemilik.

## Pengujian
Lihat [TESTING.md](TESTING.md) untuk hasil dan keterbatasan pengujian aktual.
