# Serambi v0.7 — Chromatic Living Diorama | Header preview

Pratinjau independen header, berdasarkan model GLB tahap 0 dan konsep visual terbaru. Tidak mengubah source produksi v0.6 maupun Vercel.

## Cara membuka
- Standalone: buka `Serambi_v0.7_Header_Offline.html` langsung di browser. Semua model, dependensi, logo, fallback dan audio tertanam.
- Source: ekstrak ZIP lalu buka `source/index.html`. Tidak perlu CDN, npm, atau server untuk preview lokal.
- Klik ikon pengaturan atau panah turun untuk menguji delapan fase (Sahur, Subuh, Pagi, Dzuhur, Ashar, Maghrib, Isya, Larut malam). Klik fase untuk masuk ke simulasi yang bersangkutan. Waktu nyata menggunakan jam WIB dan jadwal MyQuran (kota-kota v0.6); cache yang tanggalnya cocok dipakai saat offline. Jika jadwal belum tersedia, status menyebut perkiraan dan azan otomatis tidak dipicu.
- Sound icon: audio mati secara default. Setelah diaktifkan, tombol uji azan dapat memutar kembali rekaman. Takbir hanya untuk tanggal Idulfitri yang diatur pada data v0.6 atau tombol uji eksplisit malam Idulfitri pada preview. Audio merupakan rekaman/ambience dari proyek pengguna v0.6 (lihat atribusi).
- Menu navigasi menampilkan struktur visual 11 halaman; karena ini header saja, tombol fitur menampilkan keterangan integrasi belum dilakukan, bukan membuka halaman yang belum ada di paket.
- Kamera tetap. Portrait membuat framing berbeda (bukan kontrol kamera).
- Panel pengembangan adalah area uji sementara, **bukan redesign body**.

## Implementasi
`village.js` mengelola Three.js r128, static batching, instancing, warga artikulasi, jadwal, pencahayaan, late-night window lights, simulasi, audio, dan post-processing. Tujuh rumah mengambil model rumah-master.glb yang dibuat pada tahap 0; masjid, kios, warung, pos ronda, jalan, vegetasi, meja dan NPC adalah mesh procedural 3D. Tidak menggunakan gambar sebagai GLB. Anak memiliki gerak berlari dan bola berpindah, pembeli/vendor dan warga duduk memiliki animasi tangan. Rute warga mengikuti jalan dan aktivitas; bukan physics/gameplay. Transisi dari tombol fase memulai keadaan representatif, sedangkan perubahan waktu aktual memindahkan NPC melalui jalur.

Logo black/white dan favicon merupakan ekstraksi piksel siluet dari mockup branding pintu yang disetujui, dengan latar checkerboard dihilangkan dan alpha nyata. Raster, bukan vector tracing. Navbar sticky monokrom di atas scene, berubah ke warna hitam dengan blur ketika mencapai panel uji.

## Sumber dan lisensi
- Three.js r128 dan GLTFLoader: MIT, lihat vendor/LICENSE-three.txt.
- Rumah GLB: dibuat untuk Serambi pada tahap 0; script Blender disertakan pada tools/build_house.py.
- Brand: diambil dari mockup "Kit Branding Serambi: Logo dan UI Website.png" yang disetujui pengguna. Tidak mengubah geometri/tipografinya selain masker alpha.
- Audio: aset lama dari source Serambi v0.6. Atribusi rekaman ada pada ATTRIBUTION-v06.md. Catatan logo lama pada dokumen itu hanya berlaku pada v0.6.
- Fallback gambar: tangkapan aktual canvas dari scene 3D tahap ini, bukan mockup gambar generatif.
- Tidak menetapkan lisensi publik baru atas nama pemilik proyek. Tidak ada kredensial.

## Rebuild
`python tools/build_offline.py` membangun asset-data.js dan HTML standalone dari aset lokal di source. `tools/test.cjs` menjalankan pemeriksaan Playwright/Chromium; set CHROMIUM_PATH ke executable browser yang tersedia. Software renderer saja belum membuktikan performa perangkat sebenarnya.

## Checkpoint Git
Source dari arsip Library SHA-256 `376f29699d07ee2d34bf775aa72ec501286a49995570a9271e965064bd7a6ed3`. File generated `asset-data.js` tidak disimpan karena menduplikasi aset biner; jalankan `python tools/build_offline.py` sebelum membuka preview. Kode renderer, CSS, HTML, model, logo, audio dan tools tetap sama dengan versi disetujui. 
