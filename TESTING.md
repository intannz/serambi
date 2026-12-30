# Catatan pengujian v0.6

Pengujian dilakukan 30 Desember 2026.

| Pemeriksaan | Hasil |
| --- | --- |
| Sintaks semua JavaScript dan skrip pengujian (Node --check) | Lulus |
| 11 HTML, ID unik, seluruh tautan dan aset lokal tersedia | Lulus (pemeriksaan statis) |
| Progres ibadah, penyimpanan antarpanggilan dengan storage tiruan, target halaman, pemilihan juz | Lulus (Node VM) |
| Validasi dan migrasi payload JSON cadangan | Lulus (Node VM); dialog unduh/unggah browser belum teruji |
| Jadwal: data mock valid/tidak valid dan cache saat offline | Lulus (Node VM) |
| Kalkulator pendapatan dan emas, termasuk haul | Lulus (Node VM) |
| Pergantian fase Maghrib dan malam Idulfitri, pengulangan pemicu azan | Lulus (Node VM, objek Audio tiruan; bukan pemutaran nyata) |
| Render satu frame 3D desa di fase Maghrib | Lulus (native Canvas PNG, ditinjau secara visual) |
| Lima MP3 dapat dibaca ffprobe | Lulus; durasi azan 102,4 detik, takbir 79,8 detik, ambience masing-masing 8 detik |
| Endpoint MyQuran Jakarta Februari 2027 | HTTP 200, status true, 28 baris dengan imsak dan lima waktu salat |
| Pemeriksaan pola credential / token / private key pada source | Tidak ditemukan pola yang diperiksa; bukan audit keamanan penuh |
| Browser Chromium / Playwright, mobile, file://, audio aktual | **Belum lulus pengujian**: binary Chromium tidak tersedia pada runner. Skrip smoke tersedia untuk dijalankan pada lingkungan dengan browser. |

## Menjalankan ulang
- Pemeriksaan logika: `npm install --no-save @napi-rs/canvas`, lalu `node tests/logic.cjs`.
- Smoke browser (opsional): pasang Playwright dan Chromium, jalankan server pada port 8765, lalu `node tests/smoke.cjs`. Sesuaikan executable browser dengan mesin. Skrip ini belum berhasil dijalankan end-to-end pada runner saat pengembangan.
- Tidak ada pengujian lintas browser/mobile fisik, uji CORS browser pada API, waktu salat nyata di perangkat, atau performa FPS jangka panjang. Server bukan syarat untuk menampilkan aplikasi offline, tetapi konsistensi penyimpanan multi-halaman file:// bergantung pada browser.

## Pengujian v0.7 (30 Desember 2026)
- `node tests/calendar.cjs`: lulus KHGT 1448, migrasi default lama, pengaturan manual, batas Maghrib 8 Maret / Subuh 9 Maret dan jadwal kosong.
- `node tests/logic.cjs`: lulus logika ibadah, Quran, progres, validasi backup, jadwal mock/cache dan zakat.
- `tests/smoke.cjs`: Chromium dengan WebGL dimatikan, 11 halaman, localStorage lintas halaman, jurnal, download/restore JSON, jadwal mock/cache, mode real/dev, pengaturan KHGT/manual, 29 hari kalender, mobile menu halaman fitur, file://; tidak ada pageerror. API di-mock; bukan pengujian jaringan langsung.
- `tests/header.cjs`: Chromium + software WebGL, model GLB benar-benar dimuat, render Maghrib, 15 pohon lolos cek footprint konservatif rumah/masjid, lebar viewport 1000px, screenshot aktual, tidak ada pageerror. Satu dari 16 pohon awal dihapus karena posisi aman tidak ditemukan. Tidak mengklaim pemeriksaan collision mesh sempurna.
- `tests/offline.cjs`: Chromium, file:// langsung dengan model tersemat, viewport 390×844, menu responsif, tidak ada pageerror. Tidak perlu server. Konsistensi localStorage lintas file tetap tergantung browser.
- Pemeriksaan statis 11 file HTML, ID unik, tautan/aset lokal; lulus. Scan pola GitHub/OpenAI/Google/AWS/private key tidak menemukan kecocokan; bukan audit menyeluruh. Atribusi lama dan MIT vendor dipertahankan.
- Keterbatasan: tidak ada pengujian GPU/perangkat mobile fisik, audio terdengar langsung, FPS target, atau jadwal MyQuran jaringan nyata pada v0.7. Fallback statis berasal dari checkpoint Maghrib sebelum koreksi posisi pohon. Kalender KHGT hanya snapshot resmi 1448 H; tahun berikutnya perlu pembaruan data atau mode manual.

Jalankan smoke dengan server lokal port 8766 dan header dengan port 8767 (misalnya `python -m http.server 8766`); set CHROMIUM_PATH ke executable Chromium. Tes offline tidak memerlukan server.
