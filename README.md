# PAL: Play and Learn

Kumpulan game belajar yang berjalan langsung di browser: https://sykrn.github.io/pal/

| Game | Materi | Link |
| --- | --- | --- |
| Kereta Baca | Belajar membaca untuk anak TK, dengan pengenal suara | https://sykrn.github.io/pal/keretabaca/ |
| Pulau Kode | Dasar coding: urutan, pengulangan, jika, plus tantangan otomatis di Pulau Sakura | https://sykrn.github.io/pal/pulaukode/ |
| Rimba Angka | Matematika persiapan OSN SD kelas 3 dan 4 | https://sykrn.github.io/pal/rimbaangka/ |
| Odisei Qubit | Komputasi kuantum untuk mahasiswa sarjana (Indonesia dan Inggris) | https://sykrn.github.io/pal/odiseiqubit/ |

## Menambah game

1. Buat folder baru dengan `index.html` dan `cover.jpg` (1200 x 675).
2. Salin satu blok `<a class="g">` di `index.html` utama, lalu ganti isinya.
3. Tambahkan file game ke daftar `FILES` di `sw.js` dan naikkan angka `CACHE` supaya bisa dimainkan offline.

Semua game berbagi satu alamat situs. Beri kunci `localStorage` awalan nama game (contoh: `pulau-kode-`) supaya save tidak saling menimpa.

## Komponen pihak ketiga

- three.js (lisensi MIT)
- Gambar di Kereta Baca: Fluent Emoji, Microsoft (lisensi MIT)
- Suara di Kereta Baca (`keretabaca/suara.mp3`): dibuat dengan Piper, suara id_ID news_tts, dilatih dari data INDspeech News TTS (https://github.com/s-sakti/data_indsp_news_tts), lisensi CC BY-NC-SA 4.0, jadi hanya untuk pemakaian nonkomersial
- Pendengar di perangkat di Kereta Baca (`keretabaca/telinga/`): Whisper tiny, OpenAI, ekspor ONNX oleh Xenova; ONNX Runtime Web, Microsoft. Rincian di `keretabaca/telinga/LISENSI.txt`
- Font Lilita One, Nunito, Saira Semi Condensed, IBM Plex Sans, IBM Plex Mono, Andika, dan Grandstander (SIL Open Font License)
