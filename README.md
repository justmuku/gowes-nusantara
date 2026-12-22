# Gowes Nusantara

Game bersepeda 3D dunia terbuka bertema jalanan kota dan desa Indonesia. Three.js, tanpa server, bisa dimainkan offline. Potret dan lanskap.

## Isi
- Peta 5 x 4,5 km dengan 45 km jalan: kota, kampung, sawah berundak, kebun teh, hutan pinus, puncak, pantai.
- 10 sepeda: butut, ontel, city, lipat, fixie, MTB, gravel, road, enduro, aero. Fisika, gir, ban, rem, dan suspensinya berbeda.
- Rantai mata demi mata lewat kaset dan dua pulley RD, ikut pindah gigi.
- Lalu lintas: motor sayur, galon, kerupuk, ojol, angkot, bajaj, becak, truk, bus telolet, dan lainnya.
- Kamera orang pertama, belakang, jauh, samping. Grafik watt, detak jantung, kadens, kecepatan, ketinggian.
- Jatuh dengan ragdoll fisika saat menabrak, selip, atau kena lubang. Pejalan, pesepeda, dan pemotor yang tertabrak ikut jatuh, lalu bangun lagi.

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
