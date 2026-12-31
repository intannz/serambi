# Atribusi aset

## Azan
- Judul: Muslim calling to prayer.ogg
- Pembuat/uploader: Aishatu98
- Tanggal karya: 15 Juli 2026
- Sumber: https://commons.wikimedia.org/wiki/File:Muslim_calling_to_prayer.ogg
- Lisensi: CC0 1.0 Universal — https://creativecommons.org/publicdomain/zero/1.0/
- Perubahan: transkode Ogg Vorbis ke MP3 mono, penyesuaian volume +8 dB dengan limiter; tidak memotong isi bacaan.
- File: assets/azan.mp3.
- Deskripsi sumber adalah rekaman panggilan salat. Bukan klaim berasal dari masjid Indonesia.

## Takbir Idulfitri
- Judul: Takbeerat of Eid al-Fitr 1434 AH at the Mosque of Epinay-Sur-Seine - 8 August 2013.webm
- Pembuat: Faculté d'islamologie De Paris FSIP
- Sumber: https://commons.wikimedia.org/wiki/File:Takbeerat_of_Eid_al-Fitr_1434_AH_at_the_Mosque_of_Epinay-Sur-Seine_-_8_August_2013.webm
- Lisensi: CC BY 3.0 Unported — https://creativecommons.org/licenses/by/3.0/
- Pada halaman sumber, lisensi YouTube terdahulu dikonfirmasi oleh YouTubeReviewBot tanggal 13 Februari 2020.
- Perubahan: ekstraksi trek audio dari WebM; konversi MP3 mono dan volume -7 dB. Tidak memotong isi bacaan.
- File: assets/takbir.mp3.
- Atribusi tidak menyiratkan dukungan pembuat terhadap Serambi.

## Ambience dan visual
- assets/pagi.mp3, pasar.mp3, malam.mp3: suara generatif orisinal dari Sound, dibagi menjadi tiga bagian 8 detik, level disesuaikan dan fade singkat pada ujung. Prompt meminta ambience tanpa musik, nyanyian, atau ujaran yang dapat dimengerti. Tidak menggunakan sumber audio pihak ketiga lain.
- Model, kode renderer, UI, tekstur prosedural: orisinal Serambi, bukan ekstrak dari Bola Kampung atau game lain.
- Preview adalah render aktual geometri dari prototipe, bukan mockup ImageGen.

## Identitas dan konten
- logo.webp dan favicon.png diambil sebagai potongan aset desain "Header Logo Serambi Hijau Minimalis.png" yang disetujui pemilik proyek; tidak menggunakan logo Canva lama.
- Kumpulan bacaan diadaptasi dari RamadhanChallange milik pemilik proyek; belum menjalani kajian sanad/rujukan tambahan. 
- MyQuran digunakan sebagai API jadwal; tidak membundel data jadwal API dalam repositori.

## Header v0.7
Lihat preview/v0.7-header/README.md dan vendor/LICENSE-three.txt (MIT). Rumah GLB orisinal, logo pintu dari kit branding yang disetujui, fallback tangkapan render aktual versi checkpoint. Audio sama dengan v0.6.

## Font header
- Lora, Regular, © The Lora Project Authors; SIL Open Font License 1.1. Sumber paket Fontsource: https://fontsource.org/fonts/lora.
- DM Sans, Regular dan Medium; SIL Open Font License 1.1. Sumber paket Fontsource: https://fontsource.org/fonts/dm-sans.
- Berkas WOFF2 Latin lokal; lisensi lengkap di `assets/fonts/LICENSE-lora.txt` dan `assets/fonts/LICENSE-dm-sans.txt`.
- Favicon: siluet pintu Serambi yang sudah disetujui pemilik proyek, hitam dengan latar putih opak. Daun, cabang dan pakaian dibuat secara prosedural dalam kode; tidak ada aset eksternal baru.

## Aset fitur Ibadah
- assets/home/bunga-lily.png: aset generatif dari sesi desain Serambi, “Tahapan Pertumbuhan Bunga Lily Gaya Voxel.png”, disetujui pengguna. Empat tahap ditampilkan sebagai sprite CSS dari PNG transparan asli, bukan model 3D editable.
- Ilustrasi jam matahari dan sajadah memakai aset beranda yang sudah ada, tanpa perubahan.

## Bekal hari ini
Teks Arab ayat diperiksa dengan halaman Quran.com; bagian Indonesia diberi label “Makna ringkas” (parafrasa editorial, bukan edisi terjemahan resmi), dan refleksi aplikasi ditampilkan terpisah.
- QS. Asy-Syarh: 5 — https://quran.com/id/melapangkan/5
- QS. Ar-Ra'd: 28 (penggalan) — https://quran.com/id/guruh-petir/28
- QS. Al-Baqarah: 153 — https://quran.com/id/sapi-betina/153
- QS. Az-Zumar: 53 (penggalan) — https://quran.com/id/para-rombongan/53

## Dzikir dan Doa
- Model tasbih kayu dan digital, render transparan: geometri/material orisinal Serambi, dibuat dengan Blender; tidak memakai model pihak ketiga.
- Bacaan daring: [EQuran.id Doa & Dzikir API](https://equran.id/apidev/doa), sumber per bacaan ditampilkan bila tersedia. Cache hanya lokal di peramban; bukan himpunan API yang dibundel.
- Koleksi luring berasal dari halaman Doa/Dzikir Serambi sebelumnya; rujukan yang belum diverifikasi diberi penanda.

## Integrasi halaman dan perayaan
- assets/holiday/ketupat.webp, domba.webp, iftar.webp: gambar generatif asli sesi Serambi yang disetujui pengguna, dioptimalkan WebP dengan alpha; bukan model 3D.
- EQuran.id v2: https://equran.id/apidev/v2, data Quran dari Kemenag RI menurut dokumentasi provider. https://equran.id/terms — tidak membundel rekaman, tafsir, atau terjemahan lengkap. Cache per permintaan di browser; audio streaming dari CDN provider.
- KHGT 1448/1449: https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1448 dan https://khgt.muhammadiyah.or.id/kalendar-hijriah?year=1449, dihisab Majelis Tarjih dan Tajdid PP Muhammadiyah. Awal bulan ditranskripsi dari setiap tanggal 13 dikurangi 12 hari, dicocokkan dengan batas Ramadan/Syawal. Cakupan 16 Juni 2026–24 Mei 2028.
- BAZNAS RI https://baznas.go.id/ — acuan nisab dan haul, nominal tahun 2026 bukan nilai tetap untuk 2027.

## Ikon CRUD
Bentuk ikon garis jurnal diadaptasi dari Lucide (https://lucide.dev/license, ISC; ikon turunan Feather memakai MIT). Tidak ada paket eksternal baru. Lisensi: https://github.com/lucide-icons/lucide/blob/main/LICENSE.

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Feather, Copyright (c) 2013–2022 Cole Bemis. MIT License.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
