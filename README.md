# PAL: Play and Learn

Kumpulan game belajar yang berjalan langsung di browser: https://sykrn.github.io/pal/

| Game | Materi | Link |
| --- | --- | --- |
| Pulau Kode | Dasar coding: urutan, pengulangan, jika | https://sykrn.github.io/pal/pulaukode/ |
| Rimba Angka | Matematika persiapan OSN SD kelas 3 dan 4 | https://sykrn.github.io/pal/rimbaangka/ |
| Odisei Qubit | Komputasi kuantum untuk mahasiswa sarjana | https://sykrn.github.io/pal/odiseiqubit/ |

## Menambah game

1. Buat folder baru dengan `index.html` dan `cover.jpg` (1200 x 675).
2. Salin satu blok `<a class="g">` di `index.html` utama, lalu ganti isinya.
3. Tambahkan file game ke daftar `FILES` di `sw.js` dan naikkan angka `CACHE` supaya bisa dimainkan offline.

Semua game berbagi satu alamat situs. Beri kunci `localStorage` awalan nama game (contoh: `pulau-kode-`) supaya save tidak saling menimpa.

## Komponen pihak ketiga

- three.js (lisensi MIT)
- Font Lilita One, Nunito, Saira Semi Condensed, IBM Plex Sans, dan IBM Plex Mono (SIL Open Font License)
