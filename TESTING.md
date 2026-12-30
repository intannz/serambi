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
