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
Saat menu utama terbuka, APK bertanya ke `api/rilis.js` di situs dan menampilkan pop-up kalau ada versi lebih baru. Tombol unduh di web dan di APK memakai `api/unduh.js`, yang mengalihkan ke berkas APK terbaru di Releases. Keduanya selalu mengikuti rilis terbaru, jadi tidak ada yang perlu diubah saat merilis. Daftar "yang baru" diambil dari baris berpoin di `RELEASE_NOTES.md`; bagian bahasa Inggris ditulis sesudah baris `English`. Repo harus publik. Jangan menaruh alamat repo di tampilan web atau aplikasi.

## Tekstur dan karakter
- Tekstur jalan, bangunan, dan kendaraan dibuat oleh `tools/gen_textures.py`.
- Karakter manusia dibuat oleh `tools/karakter/pemain.py` (pemain) dan `tools/karakter/warga.py` (warga, pengendara). Tubuh dasar, kulit, rambut, sebagian pakaian dan sepatunya memakai aset inti [MakeHuman](http://www.makehumancommunity.org) (CC0, domain publik); jersey, helm, topi, kerudung, caping, kacamata, jam, dan pose jarinya dibuat sendiri.
- Motor, mobil, angkot, pickup, truk, bus, bajaj, becak, dan gerobak dimodelkan sendiri di `tools/kendaraan` (Python), lalu disimpan ke `public/model` dengan bayangan sela dan tiga tingkat detail. Tidak ada merek sungguhan.
- Tanah, aspal, rumput, dan kerikil: `tools/tanah.py`. Genteng, bata, pintu, kaca, jendela, isi warung: `tools/bangunan.py`. Dedaunan: `tools/daun.py`. Jalankan setelah `gen_textures.py`, karena berkasnya menimpa versi lama.
- Perabot rumah: `python3 tools/perabot/bangun.py` menulis tekstur dan model ke `public/model/perabot.*`. Dimuat hanya saat masuk rumah atau membuka toko perabot.
- Bentuk bangunan rinci (dekat) dan ringan (jauh) ada di `src/world/props.js` dan `src/world/bagian.js`.

## Suara

`python3 tools/suara.py [mesin jalan sepeda klakson alam orang air pesta]` menyintesis semua bunyi ke `public/snd/*.ogg` (butuh numpy, scipy, ffmpeg). `src/audio.js` memutar dan menempatkannya di ruang: tiap kendaraan dekat punya mesin sendiri dengan gigi, beban, jarak, dan doppler.

## Cerita
Bab ada di `src/game/cerita.js` (babak satu) dan `src/game/babak2.js` (babak dua). Tiap bab berisi larik misi `L` dan `rk`, ringkasan bab yang tampil di aplikasi Cerita. Misi antar punya `ulang`, kalimat pemberi tugas kalau antarannya telat. Kalau susunan misi berubah, naikkan `VR` di `cerita.js` dan tambah tabel pindahan seperti `LAMA3` supaya simpanan lama tetap berada di titik yang sama. Pesan sampingan (langganan, usaha, Togar) menunggu `cerita.tenang`.

## Servis sendiri
Panel, masukan jari, dan kameranya di `src/ui/servis.js`. Pekerjaannya di `src/game/tambal.js` (ban), `src/game/urus.js` (rantai dan rem), dan `src/game/setel.js` (setang, ruji, pindah gigi): masukan pemain memajukan waktu gerakan, jadi tangan hanya bergerak karena jari pemain. Tombol Otomatis dan montir bengkel memakai `src/game/otomatis.js`, jadi gerakan montir sama persis dengan pemain. Kerusakan karena jatuh dan lubang diatur `benturan()` dan `guncang()` di `src/game/rawat.js`.

## Warga dan kegiatannya
- Rupa warga tambahan (`orang10` sampai `orang19`) dan yang sedang bekerja (`g_*`) didaftarkan di `src/orang/tambahan.js`. Badannya dibuat `tools/karakter/warga2.py` (tambah `hd` untuk Ultra). Dimuat menyusul lewat `wargaDatang()` supaya game cepat terbuka; ukuran tekstur geraknya ada di `TITIK` (`src/vehicles/models.js`), jadi naikkan angka itu kalau menambah jenis baru.
- Pose semua warga ada di satu tekstur bilangan bulat `uVP`: letak 16 bit dan arah permukaan 8 bit.
- `src/orang/kegiatan.js` mengatur penduduk per petak 80 m: rumah asal, jadwal menurut jam, tempat kerja, jalan yang dilewati, berteduh, dan menyapa. Kalimat sapaannya di `src/orang/sapaan.js`.

## Kejadian acak
`src/game/acak.js` memilih kejadian dan mengurus tandanya. Kejadian baru cukup ditulis sebagai satu kelas di `src/game/kejadian.js` dengan `bisa()`, `mulai()`, `step()`, dan `aksi()`, lalu didaftarkan di `KEJADIAN`.

## Roda, jalan, dan genggaman
- Data roda `aSw = (y, z, 1/r, mode)` dibuat di `src/vehicles/muat.js` dan dibaca di `src/gfx/material.js`. Mode 2 = roda berputar, 2.32 sampai 2.48 = pedal. Titik tengah roda depan disimpan sebagai `2 + x * 0.25`; jangan sampai masuk rentang pedal.
- Tinggi jalan yang terlihat (punggung jalan dan aspal persimpangan) diambil dari `lapis()` di `src/world/map.js`. Dipakai lalu lintas dan sepeda pemain supaya ban menapak pas.
- Menyalip lewat jalur seberang hanya boleh kalau `aman()` di `src/vehicles/traffic.js` lolos.
- Tangan menggenggam benda: `pegang()` untuk batang, `pegangHP()` untuk ponsel, keduanya di `src/orang/boneka.js`. `ujung()` di `src/game/tambal.js` menaruh ujung jari tengah tepat di titik sasaran; arah punggung tangan ikut dikirim.
- Berjalan dan berlari: `poseJalan()` di `src/orang/warga.js`, dipakai pemain, warga, dan tokoh. Berjalan dihitung dari telapak yang diam di tanah, lalu lutut dan pinggul mengikuti. Panjang langkah selalu diambil dari `panjangLangkah()` supaya telapak tidak meluncur; iramanya dari `amAlami()`.
- Melambai: `melambai()` di `src/orang/gerak.js`, dipakai di atas sepeda, berjalan kaki, dan oleh tokoh.
- Payung: warga `payung0` sampai `payung3` di `src/vehicles/models.js`, siapa yang memakainya diatur `src/orang/pejalan.js`.

## Medan dan mutu grafis
- Medan punya tiga lapis: petak dekat 8 m, jala tengah 20 m, dan jala jauh 60 m (`src/world/terrain.js`). Peralihannya halus lewat atribut `aK`. Titik jala kasar diturunkan di dekat jalan supaya aspal tidak tertembus.
- Angka tiap mutu ada di `QS` (`src/main.js`). Ultra hanya untuk PC; Otomatis memilihnya kalau kartu grafisnya kuat, lalu `ringankan()` menurunkannya kalau ternyata berat.
- Efek Ultra: `src/gfx/pascaultra.js` (bloom, sinar matahari, kedalaman fokus, kabur gerak), `bayang.js` (bayangan lembut), `kubus.js` (pantulan sekitar). Tekstur 1024 dan model halusnya ada di `public/hd`, dibuat `tools/tekstur_hd.py`, `tools/karakter/warga.py`, dan `tools/kendaraan/bangun.py`. Folder itu dihapus dari APK oleh `scripts/postbuild.mjs` dan tidak ikut disimpan untuk main luring.
- Mutu `hemat` dan `rendah` memakai pencahayaan murah di `src/gfx/murah.js`. Tebakan mutu awal ada di `tebak()`, ketajaman yang menyesuaikan diri di `adapt()`, dan pembatas FPS di `batas()`, semuanya di `src/main.js`.
- Jalan dan trotoar disatukan per petak oleh `padukanRuas()`; benda besar yang berdiri sendiri didaftarkan lewat `ikutRuas()` supaya ikut disembunyikan saat jauh.
- Hujan ada di `src/world/cuaca.js`: butir dekat (`hujan`), tirai di kejauhan (`tirai`), dan percikan di tanah (`percik`). Jumlahnya per mutu ada di `QS`.
- Kurva warna semua mutu ada di `src/gfx/warna.js` (`EV`, `JENUH`, `PEKAT`).
- Debu, kerikil, dan lumpur: `src/world/debu.js`. Hilang sendiri kalau tanah basah atau di dekat air. Kedalaman air dibaca lewat `mukaAir()` di `src/world/wilayah.js`.
- Genangan dihitung dengan rumus yang sama di dua tempat: `src/world/genang.js` (suara, cipratan, gesekan) dan shader jalan di `src/world/roads.js`. Ubah keduanya sekaligus.
- Cermin rumah: `src/gfx/cermin.js`. Hanya cermin terdekat yang terlihat yang digambar.

## Menambah tempat tanpa menggeser bangunan lama
`scatter()` di `src/world/place.js` memakai satu deret acak untuk seluruh peta, jadi jalan baru bisa menggeser semua bangunan sesudahnya, termasuk rumah pemain. Kebun sawit karena itu disembunyikan dulu dengan `tahapAwal(true)`, lalu dimunculkan di `susulan()`. Koperasi desa (`src/world/kopdes.js`) ditaruh paling akhir di `situs.js`, dan masuk ke ujung daftar `LM` supaya nomor tempat di simpanan lama tetap cocok.

## Acara dan jam server
Acara musiman ada di `src/game/acara.js`, Tahun Baru di `src/game/tahunbaru.js`, kembang api di `src/world/kembangapi.js`. Tanggalnya dari `src/core/waktu.js`: selama daring jamnya diambil dari `api/waktu.js`, luring memakai jam HP. Untuk mencoba tanggal lain di server dev, buka konsol lalu `(await import('/src/core/waktu.js')).andai('2026-12-31T23:59')`.

## Main online
Ruang berkode dan ruang umum memakai jalur yang sama: MQTT publik, isi pesan dienkripsi dengan kunci dari kode ruang (`src/net/ruang.js`). Satu ruang paling banyak `MAKS` orang. Main online tidak menyimpan daftar ruang: pencari bertanya di topik lobi, ruang umum yang masih punya tempat menjawab, dan kalau tidak ada yang menjawab dibuat ruang umum baru. Obrolan di ruang umum hanya kalimat siap pakai, dan nama disaring oleh `src/net/saring.js`. Laporan pemain lewat `api/lapor.js` disimpan di Upstash yang sama dengan peringkat; tanpa Upstash main online tetap jalan, hanya laporannya yang tidak tercatat.

## Peringkat mingguan
`api/peringkat.js` (Vercel Function) menyimpan data di Upstash Redis lewat REST. Butuh variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN`, terisi sendiri saat Upstash disambungkan ke project Vercel. Tanpa itu halaman peringkat hanya menampilkan pesan belum tersedia. Klien ada di `src/game/peringkat.js`; urutan lomba di kedua berkas harus sama. Angka dibatasi server menurut laju yang masuk akal, dan data tiap minggu terhapus setelah 15 hari.

## Jumlah kunjungan
`src/ui/kunjung.js` memakai Abacus, layanan penghitung gratis tanpa akun. Web dan APK menambah angka yang sama. Di web hanya jalan di `gowes-nusantara.vercel.app`, dan angkanya disembunyikan kalau layanannya mati. Untuk menampilkannya, beri elemen atribut `data-kj` lalu panggil `kunjungan()`.

## Kendali
Joystick dan pilihan menu dengan tombol ada di `src/ui/kendali.js`. Di APK, joystick dibaca oleh `Joystick.java` lalu dikirim lewat `window.__pad`.
