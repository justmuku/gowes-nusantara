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
- Bentuk bangunan rinci (dekat) dan ringan (jauh) ada di `src/world/props.js` dan `src/world/bagian.js`.

## Suara

`python3 tools/suara.py [mesin jalan sepeda klakson alam orang]` menyintesis semua bunyi ke `public/snd/*.ogg` (butuh numpy, scipy, ffmpeg). `src/audio.js` memutar dan menempatkannya di ruang: tiap kendaraan dekat punya mesin sendiri dengan gigi, beban, jarak, dan doppler.
