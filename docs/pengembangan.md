# Catatan pengembangan

## Cara dapat uang
Order antar (7 jenis), 7 balapan, barang bekas di pinggir jalan, bonus 12 tempat wisata, tantangan harian. Angkanya ada di `src/game/jobs.js`, harga sepeda dan part di `src/bike/catalog.js`.

## Jalankan
```
npm install
npm run dev
```

## APK
Setiap push ke `main`, GitHub Actions membuat APK dan menaruhnya di halaman Releases (`.github/workflows/android.yml`). Tidak perlu secret apa pun. Kunci tanda tangan ada di `android/app/gowes.keystore`; jangan diganti supaya APK baru bisa dipasang menimpa yang lama.

## Versi baru
Saat menu utama terbuka, APK mengecek rilis terbaru di GitHub dan menampilkan pop-up kalau ada versi lebih baru. Daftar "yang baru" diambil dari baris berpoin di `RELEASE_NOTES.md`, jadi tulis perubahan di sana sebelum push. Repo harus publik.

## Tekstur dan karakter
- Tekstur jalan, bangunan, dan kendaraan dibuat oleh `tools/gen_textures.py`.
- Karakter manusia dibuat oleh `tools/karakter/pemain.py` (pemain) dan `tools/karakter/warga.py` (warga, pengendara). Tubuh dasar, kulit, rambut, sebagian pakaian dan sepatunya memakai aset inti [MakeHuman](http://www.makehumancommunity.org) (CC0, domain publik); jersey, helm, topi, kerudung, caping, kacamata, jam, dan pose jarinya dibuat sendiri.
- Motor, mobil, angkot, pickup, truk, bus, bajaj, becak, dan gerobak dimodelkan sendiri di `tools/kendaraan` (Python), lalu disimpan ke `public/model` dengan bayangan sela dan tiga tingkat detail. Tidak ada merek sungguhan.
- Tanah, aspal, rumput, dan kerikil: `tools/tanah.py`. Genteng, bata, pintu, kaca, jendela, isi warung: `tools/bangunan.py`. Dedaunan: `tools/daun.py`. Jalankan setelah `gen_textures.py`, karena berkasnya menimpa versi lama.
- Perabot rumah: `python3 tools/perabot/bangun.py` menulis tekstur dan model ke `public/model/perabot.*`. Dimuat hanya saat masuk rumah atau membuka toko perabot.
- Bentuk bangunan rinci (dekat) dan ringan (jauh) ada di `src/world/props.js` dan `src/world/bagian.js`.

## Suara

`python3 tools/suara.py [mesin jalan sepeda klakson alam orang]` menyintesis semua bunyi ke `public/snd/*.ogg` (butuh numpy, scipy, ffmpeg). `src/audio.js` memutar dan menempatkannya di ruang: tiap kendaraan dekat punya mesin sendiri dengan gigi, beban, jarak, dan doppler.

## Cerita
Bab ada di `src/game/cerita.js` (babak satu) dan `src/game/babak2.js` (babak dua). Tiap bab berisi larik misi `L`. Angka `o` pada misi menandai nomor misi yang sama di versi lama, dipakai sekali untuk memindahkan simpanan. Kalau menambah misi di tengah bab, jangan mengubah `o`.

## Servis sendiri
Panel, masukan jari, dan kameranya di `src/ui/servis.js`. Pekerjaannya di `src/game/tambal.js` (ban) dan `src/game/urus.js` (rantai dan rem): masukan pemain memajukan waktu gerakan, jadi tangan hanya bergerak karena jari pemain.

## Roda, jalan, dan genggaman
- Data roda `aSw = (y, z, 1/r, mode)` dibuat di `src/vehicles/muat.js` dan dibaca di `src/gfx/material.js`. Mode 2 = roda berputar, 2.32 sampai 2.48 = pedal. Titik tengah roda depan disimpan sebagai `2 + x * 0.25`; jangan sampai masuk rentang pedal.
- Tinggi jalan yang terlihat (punggung jalan dan aspal persimpangan) diambil dari `lapis()` di `src/world/map.js`. Dipakai lalu lintas dan sepeda pemain supaya ban menapak pas.
- Menyalip lewat jalur seberang hanya boleh kalau `aman()` di `src/vehicles/traffic.js` lolos.
- Tangan menggenggam benda: `pegang()` untuk batang, `pegangHP()` untuk ponsel, keduanya di `src/orang/boneka.js`.
