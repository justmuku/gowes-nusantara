// Order, warung, makanan, lomba, dan ucapan warga di Kandangan, Hulu Sungai Selatan. Hanya dipakai kalau wilayah itu yang sedang dimuat.
import { KP_KDG } from '../world/kandangan_data.js';
export const PUSAT_KD = [['Tugu Dodol', 0, 0, 150], ['Pasar Losbatu', 222, 262, 150], ['Terminal Kandangan', 733, -797, 190], ['Tugu Ketupat', -931, 2804, 240], ['Islamic Center', -1180, 2940, 230], ['Stadion Ganda', 60, 1670, 210], ['Museum Rakyat', -535, 1352, 130], ['Kandangan Kota', 60, -60, 520], ...KP_KDG.map(([n, x, z]) => [n, x, z, 620])];
export { tokoKD } from '../world/papan_kd.js';
export const WARUNG_KD = { warung0: 'Warung Acil Imah', warung1: 'Warung Kopi Julak', warung2: 'Toko Sembako Berkah', tenda: 'Soto Banjar Amang Udin', ruko1: 'Bakso & Mie Ayam', ruko2: 'RM Padang Salero', ruko3: 'Apotek Sehat', kopdes: 'Koperasi Merah Putih' };
export const SAJI_KD = { warung0: ['Katupat kandangan 2 porsi', 'Nasi haruan 3 porsi', 'Apam dan untuk 20 biji'], warung1: ['Lamang dan telur asin 4', 'Kopi susu 4 gelas', 'Mi rebus telur 2'], tenda: ['Soto Banjar 3 porsi', 'Soto Banjar + es teh', 'Nasi itik 2 porsi'], ruko1: ['Bakso kuah 2 porsi', 'Mie ayam pangsit 2', 'Bakso urat jumbo'], ruko2: ['Nasi padang komplit', 'Nasi rendang 2', 'Nasi ayam pop 3'] };
export const ORANG_KD = ['Amang Udin', 'Acil Imah', 'Julak Ahmad', 'Galuh Nisa', 'Utuh Rahman', 'Pak Guru Syamsul', 'Hajah Rusmini', 'Kai Sabran', 'Nini Ijah', 'Kaka Hilda', 'Pambakal Hasan', 'Amang Sani', 'Acil Norma', 'Paman Sarkani', 'Ading Mina'];
// yang berbeda dari order di wilayah pertama
export const JENIS_KD = { makan: { isi: ['Katupat kandangan 2 porsi', 'Soto Banjar + es teh', 'Nasi haruan baubar', 'Nasi itik 2 porsi'] }, sayur: { nama: 'Titipan sayur Acil Norma', isi: ['Kangkung, waluh, cabai 16 kg', 'Pisang 2 tandan'] }, es: { nama: 'Es kelapa keburu cair', isi: ['Es kelapa muda 5 gelas', 'Es dawet 4 gelas'] }, paket: { isi: ['Kain sasirangan 3 lembar', 'Dodol kandangan 4 dus', 'Sepatu bola'] }, kurir: { isi: ['Oleh-oleh dodol kandangan', 'Kain sasirangan', 'Dokumen kantor kecamatan'] } };
export const JAJAN_KD = { // menu tambahan: [nama, harga, perut, tenaga, bisa dibawa]
  katupat: ['Katupat kandangan', 20000, 0.8, 0.22], haruan: ['Nasi haruan baubar', 22000, 0.84, 0.2], sotobjr: ['Soto Banjar', 20000, 0.72, 0.24], itik: ['Nasi itik', 24000, 0.86, 0.2], dodolk: ['Dodol kandangan', 8000, 0.3, 0.22, 1], lamangk: ['Lamang Kandangan', 9000, 0.4, 0.14, 1], apam: ['Apam Barabai', 6000, 0.24, 0.12, 1], wadai: ['Wadai untuk', 5000, 0.22, 0.08, 1],
};
export const TOKO_KD = { warung0: ['Warung Acil Imah', ['katupat', 'haruan', 'wadai', 'esteh', 'air']], warung1: ['Warung Kopi Julak', ['kopi', 'lamangk', 'apam', 'pisgor', 'air']], warung2: ['Toko Sembako Berkah', ['dodolk', 'roti', 'isotonik', 'air', 'pisang']], tenda: ['Soto Banjar Amang Udin', ['sotobjr', 'itik', 'jeruk', 'esteh', 'air']], kdwarkop: ['Warung Kopi Al Falah', ['kopi', 'pisgor', 'wadai', 'mirebus', 'esteh', 'air']], kdkios: ['Kios Pulsa Melati', ['air', 'isotonik', 'roti', 'cokelat']] };
// jalur dibuat dari titik peta: nd mencari simpang terdekat, chain menyambungnya lewat jalan yang ada
export const LOMBA_KD = (chain, nd) => { const TK = [-932, 2790], BD = [-71, 46], TL = [101, -85], /* Jl. A. Yani di barat daya dan timur laut Tugu Dodol */
  J = (...p) => { const o = []; for (const l of chain(...p.map(([x, z]) => nd(x, z)))) if (o.length && o.at(-1).e === l.e && o.at(-1).rev !== l.rev) o.pop(); else o.push(l); return o; }; /* jalan buntu yang dilewati bolak-balik dibuang */ return [
  { id: 'kdpasar', nama: 'Kriterium Losbatu', ket: 'Tiga putaran pusat kota: Tugu Dodol, masjid agung, lalu dekat pasar. Tikungannya rapat, jaga ban.', jenisKet: 'Semua sepeda', fee: 25000, had: [360000, 210000, 110000], pw: [155, 240], n: 8, path: () => { const l = J(TL, [197, -148], [251, -72], [304, 6], [273, 79], [246, 136], [231, 155], [153, 199], [58, 63], TL); return [...l, ...l, ...l]; }, cda: 0.4, jam: 6.6, lv: 2 },
  { id: 'kdkampung', nama: 'Gowes Sepeda Tua Gambah', ket: 'Dari Gambah masuk kota dengan sepeda tua. Yang kalah menraktir apam.', jenis: ['butut', 'ontel', 'city', 'lipat'], jenisKet: 'Butut, ontel, city, lipat', fee: 10000, had: [260000, 150000, 80000], pw: [125, 195], n: 7, path: () => J([-341, -2786], [46, -2022], [-23, -1249], [-9, -220]), cda: 0.54, jam: 7.5, lv: 1 },
  { id: 'kdtugu', nama: 'Dari Dodol ke Ketupat', ket: 'Tiga kilometer Jl. A. Yani, dari Tugu Dodol sampai Bundaran Tugu Ketupat. Datar dan cepat.', jenisKet: 'Semua sepeda', fee: 45000, had: [780000, 450000, 240000], pw: [185, 275], n: 8, path: () => J(BD, TK), cda: 0.37, jam: 16.4, lv: 3 },
  { id: 'kdgerbang', nama: 'Sprint Gerbang Utara', ket: 'Dari gerbang utara lurus ke pusat kota. Simpan tenaga untuk lintasan terakhir.', jenis: ['road', 'aero', 'fixie'], jenisKet: 'Road, aero, fixie', fee: 70000, had: [1500000, 870000, 470000], pw: [210, 305], n: 8, path: () => J([1180, -3095], TL), cda: 0.34, jam: 6.3, lv: 5 },
  { id: 'kdamandit', nama: 'Susur Kampung Amandit', ket: 'Menyeberangi Sungai Amandit dua kali lewat Amawang, Jl. Raya Marabahan, dan Jl. Bukhari.', jenisKet: 'Semua sepeda', fee: 80000, had: [1900000, 1100000, 590000], pw: [215, 308], n: 7, path: () => J(TL, [-1052, -503], [-1402, 349], [-2416, 110], [-465, 948], BD), cda: 0.37, jam: 7, lv: 6 },
  { id: 'kdtour', nama: 'Tour de Hulu Sungai', ket: 'Hampir sembilan kilometer menyisir timur kota: Tabihi, Karang Jawa, Jambu Hilir, Baluti, lalu finis di Losbatu.', jenis: ['road', 'aero', 'gravel'], jenisKet: 'Road, aero, gravel', fee: 160000, had: [4600000, 2650000, 1420000], pw: [255, 360], n: 9, path: () => J([703, -797], [1463, -1314], [1914, -538], [2558, 461], [2751, 1039], [1306, 845], [237, 1504], [153, 199]), cda: 0.33, jam: 6.2, lv: 9 },
]; };
// ucapan warga dengan logat Banjar Hulu (terjemahannya di i18n/en.js)
export const SAPA_KD = {
  pagi: ['Pagi, Ka! Sehat tarus lah.', 'Pagi-pagi sudah basapida, rancak lah kaya ini?', 'Nyaman banar hawanya pagi ini.'],
  siang: ['Panas banar, Ka. Banaung dulu.', 'Singgah, Ka, minum banyu dulu.', 'Hati-hati di jalan lah!'],
  sore: ['Handak ka mana, Ka?', 'Singgah, Ka! Ada wadai.', 'Sore-sore nyaman banar basapida.'],
  malam: ['Sudah malam, Ka. Hati-hati di jalan.', 'Lampunya hidupakan, Ka. Jalannya kadap.', 'Lambat-lambat haja, Ka.'],
  hujan: ['Hujan labat, Ka! Banaung dulu.', 'Awas licin, Ka!', 'Uma ai, kahujanan jua!'],
  jatuh: ['Uma ai! Kada papa kah, Ka?', 'Lambat-lambat haja bangunnya, Ka.', 'Mana nang sakit? Duduk dulu.'],
  anak: ['Ka, sapidanya bagus banar!', 'Ka, bunyiakan belnya!', 'Balumba kita, Ka!', 'Ulun ada jua sapida di rumah!'],
  tua: ['Bahari Kai kuat basapida sampai Barabai.', 'Hati-hati lah, Nak.', 'Sehat-sehat tarus lah, Nak.'],
  nenek: ['Hati-hati di jalan lah, Cu.', 'Sudah makan kah, Cu?', 'Singgah dulu, Cu, ada wadai.'],
  sapu: ['Hanyar disapu, sudah gugur pulang daunnya.', 'Awas kana habunya, Ka.'],
  jemur: ['Mumpung panas, bajamur dulu.', 'Mudahan kada hujan hari ini.'],
  siram: ['Kambangnya hanyar mamakar, Ka.', 'Awas kana banyu lah!'],
  sawah: ['Mudahan banihnya bagus, Ka.', 'Awas licin, banyak licak.'],
  ngopi: ['Mangupi dulu, Ka!', 'Duduk dulu, jangan tatarusan.', 'Kupi panas, wadai hangat. Nyaman banar.'],
  aduk: ['Satumat lagi tuntung, Ka.', 'Awas kana semen, Ka!'],
  awasi: ['Rumah ini bulan hadap tuntung, Ka.'],
  mancing: ['Jangan ribut, Ka. Kaina iwaknya bukah.', 'Hanyar dapat haruan saikung.', 'Sabar haja kuncinya.'],
  main: ['Ka, umpat main bal!', 'Oper, oper!'],
  layang: ['Ka, lihati kalayangan ulun, tinggi banar!', 'Anginnya bagus banar!'],
  senam: ['Umpat senam, Ka!', 'Satu, dua, talu, ampat!'],
  jaga: ['Selamat jalan, Ka. Hati-hati manyubarang.', 'Silakan liwat, Ka.'],
  ronda: ['Aman haja, Ka. Kampung ini kami jaga.', 'Bulik malam lah, Ka? Hati-hati.'],
  warung: ['Katupatnya hanyar masak, Ka!', 'Handak manukar apa, Ka?', 'Dodolnya gasan oleh-oleh, Ka?'],
  berangkat: ['Badahulu lah, Ka!', 'Uma ai, parak talambat!'],
  dodol: ['Kada bulih ampih maaduk, kaina hangit.', 'Ampat jam maaduk hanyar jadi dodol, Ka.', 'Rasai dulu, Ka. Dodolnya masih hangat.'],
  anyam: ['Janurnya hanyar ditatak samalam, Ka.', 'Maanyam katupat ini pakai parasaan, lain pakai mata.', 'Isuk ada selamatan, katupatnya saratus bigi.'],
  panggang: ['Haruan babanam, Ka! Hanyar masak.', 'Baranya jangan kaganalan, kaina hangus.', 'Katupat lawan haruan, kadada lawannya.'],
  lamang: ['Lamang harus diputar tarus, Ka, supaya masaknya rata.', 'Satumat lagi masak. Makan lawan hintalu asin.', 'Buluhnya dari Loksado, Ka.'],
  balogo: ['Jangan di muka, Ka, kaina kana logo!', 'Nah, rabah logonya!', 'Umpat balogo, Ka?'],
  tonton: ['Giliran ulun imbah ini!', 'Kurang labih, kurang labih!', 'Siapa kalah manggandong, Ka.'],
  ayun: ['Sst, hanyar haja guring.', 'Guring-guring anakku guring...', 'Lambat-lambat haja, Ka. Inya baguring.'],
  jukung: ['Handak ka pasar, Ka, lewat banyu haja.', 'Umpat kah, Ka? Jukungnya masih lapang.'],
  lunta: ['Jangan ribut, Ka. Kaina iwaknya bukah.', 'Samalam dapat papuyu sabakul.'],
  pulang: ['Bulik jua akhirnya.', 'Uyuh, tapi himung.'],
};
export const TANYA_KD = ['Kada papa kah? Lambat-lambat haja bangunnya.', 'Uma ai! Ada nang luka kah?', 'Lubangnya memang dalam. Kawa badiri?', 'Sini, ulun bantu.'], PESAN_KD = ['Hati-hati di jalan lah.', 'Lambat-lambat haja, banyak lubang.', 'Syukur haja kada parah.'];
