# Serambi

> Di antara waktu dan doa.

Serambi adalah ruang pendamping ibadah digital yang menghadirkan suasana kampung Indonesia dalam diorama 3D. Waktu berjalan, cahaya berganti, dan warga menjalani keseharian — menemani perjalanan ibadah dari pagi hingga malam.

Dirancang untuk penggunaan sehari-hari, sepanjang tahun, tanpa akun dan dengan penyimpanan lokal.

## Jelajahi Serambi

| Ruang | Yang dapat dilakukan |
| --- | --- |
| Beranda | Menikmati kampung 3D yang hidup mengikuti waktu dan melihat ringkasan aktivitas harian. |
| Jadwal Salat | Melihat jadwal hari ini dan bulanan, memilih kota, serta mengetahui waktu salat berikutnya. |
| Ibadah Harian | Menetapkan target, mencatat ibadah, melihat riwayat dan pertumbuhan bunga lily, serta membaca bekal ayat harian. |
| Al-Qur'an | Mencatat tilawah dan perjalanan khatam. |
| Dzikir | Menghitung dzikir dengan tasbih kayu 33 butir atau counter digital 3D, memilih bacaan, dan melihat riwayat target. |
| Doa | Mencari bacaan berdasarkan kategori, membaca Arab, latin, arti dan sumber, serta menyimpan favorit. |
| Zakat | Menghitung zakat melalui kalkulator. |
| Kalender | Melihat kalender Ramadan dan hitung mundur hari penting. |
| Jurnal | Menyimpan catatan dan refleksi pribadi. |
| Pengaturan | Mengatur kota, kalender, serta mencadangkan dan memulihkan data. |
| Tentang | Mengenal Serambi dan sumber yang digunakan. |

## Sebuah kampung yang hidup

Diorama Three.js menampilkan delapan fase cahaya, rutinitas warga, aktivitas anak-anak, serta suasana khusus Ramadan dan Idulfitri. Azan Maghrib dan takbir malam Idulfitri mengikuti kondisi waktu yang sesuai.

Tampilan editorial bertekstur, ilustrasi miniatur, dan navigasi bersama menyatukan seluruh halaman. Pilih tema terang, gelap, atau otomatis melalui ikon pada navbar. Ikon volume tersedia khusus di beranda.

## Mulai menggunakan

Unduh atau klon repository ini, lalu buka `index.html`.

```bash
git clone https://github.com/intannz/serambi.git
cd serambi
```

Model, font, dan audio tersedia secara lokal. Jadwal salat memerlukan internet pada pengambilan pertama; cache yang sesuai dapat digunakan kembali.

Untuk penyimpanan lintas halaman yang lebih konsisten, jalankan server lokal opsional:

```bash
python3 -m http.server 8000
```

Buka http://localhost:8000. Browser dapat memisahkan penyimpanan antarberkas pada mode `file://`.

## Waktu dan kalender

Jadwal berasal dari [MyQuran API v2](https://api.myquran.com/v2/doc), yang menyatakan sumber jadwalnya Bimas Islam Kementerian Agama RI. Kota awal: Jakarta, Tangerang Selatan, Bandung, Surabaya, Semarang, Medan (semuanya WIB). Data percobaan bukan jadwal ibadah aktual. Jika API atau cache yang sesuai tanggal/kota tidak tersedia, aktivitas hanya perkiraan, tidak ada azan otomatis atau makan NPC berpuasa sebelum jadwal terverifikasi. Azan otomatis memerlukan halaman terbuka, suara aktif setelah interaksi pengguna dan transisi menuju Maghrib; bukan alarm latar belakang. Takbir hanya malam Idulfitri.

Default kalender mengikuti [KHGT Muhammadiyah 1448 H](https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1448): 1 Ramadan 8 Februari 2027, 29 hari, 1 Syawal 9 Maret 2027. Malam takbiran mulai Maghrib 8 Maret sampai Subuh 9 Maret sesuai jadwal kota. Pilihan manual tetap tersedia untuk penyesuaian. Tidak memprediksi tahun berikutnya secara otomatis.

## Dzikir dan doa

Bacaan daring memakai [EQuran.id Doa & Dzikir API](https://equran.id/apidev/doa); hasil valid disimpan dalam cache browser, dengan koleksi lokal lama sebagai cadangan. Sumber dari API ditampilkan sebagaimana tersedia; koleksi lama diberi catatan jika rujukan belum diverifikasi. Favorit, pilihan tasbih dan riwayat sesi disertakan dalam backup JSON. Mencapai target menandai Dzikir di Ibadah Harian pada tanggal setempat. Target merupakan bantuan pencatatan, bukan ketentuan jumlah untuk setiap bacaan.

## Privasi dan penyimpanan

Catatan disimpan di browser melalui localStorage. Serambi tidak membutuhkan akun, CRM, server database atau telemetri. Permintaan jadwal membawa ID kota dan bulan ke MyQuran. Permintaan bacaan ke EQuran.id tidak mengirim riwayat ibadah atau favorit. Cache bacaan dapat dibuat ulang dan tidak disertakan di backup. Cadangkan data dari Pengaturan sebelum berganti perangkat, browser atau menghapus data. File cadangan JSON memuat catatan pribadi dalam teks biasa; simpan dengan aman. Format backup v2 serta kompatibilitas pemulihan v1 dipertahankan.

## Dibangun dengan

- HTML, CSS, dan JavaScript
- Three.js untuk dunia 3D
- MyQuran API untuk jadwal salat
- EQuran.id Doa & Dzikir API untuk bacaan
- LocalStorage dan JSON untuk penyimpanan dan cadangan
- Lora dan DM Sans sebagai tipografi lokal

## Struktur proyek

```text
serambi/
├── index.html             # Beranda
├── *.html                 # Halaman fitur lainnya
├── assets/                # Identitas, ilustrasi, font dan audio
├── css/                   # Tampilan dan sistem desain
├── js/                    # Logika aplikasi, kalender dan dunia 3D
├── preview/               # Model dan dependensi lokal
├── tests/                 # Pengujian
└── tools/                 # Utilitas build preview
```

## Catatan pengembangan

Jam nyata aktif secara default pada HTTP/HTTPS. Gunakan `index.html?dev=1` untuk menguji fase waktu, Ramadan, Idulfitri, kecepatan simulasi, rutinitas warga dan audio. Preview header mandiri dapat dibangun melalui `python3 tools/build_standalone.py`.

Mode otomatis mengikuti fase kampung atau waktu kota pilihan. Jika jadwal valid tidak tersedia, batas waktu perkiraan hanya digunakan untuk tema, bukan sebagai jadwal ibadah. Preferensi tema disimpan lokal.

- [Pengujian dan batasan](TESTING.md)
- [Catatan fitur Jadwal dan Ibadah](FEATURE-PREVIEW.md)
- [Sumber dan lisensi aset](ATTRIBUTION.md)

---

*Di antara waktu dan doa, ada ruang untuk bertumbuh.*
