// Paket warga Sumatera Barat: pakaian, sapaan, dan siapa saja yang ditemui. Nama jenisnya tetap sama (orang3, g_sapu, ...), hanya rupanya yang diganti,
// jadi semua bagian game yang menyebut jenis itu ikut memakai rupa setempat. Wilayah berikutnya cukup membuat paketnya sendiri.
// Tubuh dan pakaiannya dibuat oleh tools/karakter/warga3.py.
import { SUMBAR, KDG } from '../world/daerah.js';
import { D2, KL } from './tambahan.js';
import * as giat from './ranah_giat.js';
import { BARU_KD, PAKET_KD, RUPA2_KD } from './banjar.js';
const UNI = ['badan', 'hijab'], UDA = ['badan', 'rambut', 'peci', 'sandang'], PT = '#ffffff';
// warna yang diundi: baju, kerudung (4), dan kain bawahnya (6). Songket memakai warna teksturnya sendiri
const WB = { baju: 1, kepala: 4, kulit: 5 }, WU = { baju: 1, kepala: 4, celana: 6, kulit: 5 }, WL = { baju: 1, celana: 3, aksen: 6, kulit: 7 }, WA = { baju: 1, celana: 6, aksen: 6, kulit: 7 };
const SK = { celana: PT, aksen: PT }, HT = { kepala: '#15161a' }, CPG = { aksen: '#ecd6a4' }, JLN = { am: 0.94, ay: [0.9, 0.85], kaki: 0.12, lentur: 0.1, pinggul: 0.9 }, KAIN = { rok: 0.75, kaki: 0.05, lebar: -0.02 };
const JGT = { p: [-0.165, 1.235, 0.115], el: [-0.55, -0.9, -0.35], f: [0.5, 0.2, -0.6] }, BLK = [{ p: [0.0, 0.985, -0.185], el: [-0.9, -0.1, -0.55], f: [0, 0.2, -1] }, { p: [0.02, 1.0, -0.165], el: [0.9, -0.1, -0.55], f: [0, 0.2, -1] }];
const PYG = { p: [-0.185, 1.13, 0.235], ke: [-0.1, 2.06, 0.09], el: [-0.5, -1, -0.25], sr: 0.1, r: 0.0135 };
const DDK = { hip: [0, 0, 0], L: -0.06, lentur: 0.3, tangan: [[-0.13, 0.12, 0.3], [0.13, 0.12, 0.3]], kaki: [[-0.12, -0.32, 0.42], [0.12, -0.32, 0.42]], buka: 0.12, siku: 0.4 }; // duduk sebagai penumpang
const o = (n, g, w, p, t) => [[[n, g, w, p, null, t]]];
// ---- rupa setempat untuk jenis yang sudah ada ----
const RUPA = {
  orang1: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.82, ay: [0, 0.9], pinggul: 1.6, lentur: 0.05, tg: [JGT, null] }, WU) },
  orang2: { opsi: o('uda', UDA, HT, { am: 0.8, ay: [0, 0], kaki: 0.26, lebar: 0.01, L: -0.03, lentur: 0.1, pinggul: 1.05, tg: BLK }, WL) },
  orang3: { opsi: o('bundo', [...UNI, 'sandang'], SK, { ...KAIN, am: 0.76, ay: [0.7, 0.2], siku: 0.03, berat: [0, 1], pinggul: 1.4, lentur: 0.1, L: 0.02 }, WB) },
  // kakek bertongkat dan nenek yang manjujuang katidiang (bakul di atas kepala)
  orang6: { opsi: o('angku', UDA, { ...HT, rambut: '#c8c4bc' }, { rok: 0.7, am: 0.5, ay: [0, 0.5], tekuk: 0.16, kaki: 0.18, L: 0.2, lentur: 0.46, pinggul: 1.2, angguk: 0.1, tongkat: 1 }, WA) },
  orang7: { v: 0.78, benda: ['katidiang'], opsi: o('maktuo', UNI, { ...SK, kulit: 'gelap' }, { ...KAIN, am: 0.6, ay: [0, 0.6], L: -0.02, lentur: 0.04, pinggul: 1.3, angguk: -0.02, tg: [{ kpl: [-0.165, 0.292, 0.035], el: [-0.95, -0.15, 0.1], f: [0.55, 0.75, 0.1] }, null] }, WB) },
  payung1: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.78, ay: [0, 0.8], pinggul: 1.5, lentur: 0.06, tg: [PYG, null] }, WU) },
};
const RUPA2 = {
  orang11: { v: 1.22, opsi: o('mbak', UNI, { kulit: 'kuning' }, { ...JLN, am: 0.88, kaki: 0.05, lebar: -0.03, pinggul: 1.7, lentur: 0.03 }, { baju: 1, kepala: 4, celana: 3, kulit: 5 }) },
  orang13: { opsi: o('angku', UDA, { ...HT, rambut: '#c9c6bf' }, { rok: 0.7, am: 0.6, ay: [0, 0], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, pinggul: 1.0, angguk: 0.08, tg: BLK }, WA) },
  orang14: { opsi: o('maktuo', [...UNI, 'sandang'], { ...SK, kulit: 'gelap' }, { ...KAIN, am: 0.52, ay: [0.5, 0.5], siku: 0.1, tekuk: 0.1, L: 0.12, lentur: 0.34, pinggul: 1.3, angguk: 0.08 }, WB) },
  orang17: { opsi: o('gadih', ['badan', 'hijab', 'tas'], { baju: '#f4f4f0', celana: '#a82020', kepala: '#f4f4f0', aksen: '#c8568a' }, { ...JLN, rok: 0.6, am: 0.96, ay: [0.9, 0.9], lompat: 0.03, kaki: 0.06, pinggul: 1.3, L: 0.03 }, KL) },
  g_sapu: { opsi: o('bundo', UNI, SK, { ...KAIN, am: 0.72, ay: [0, 0.6], pinggul: 1.35, lentur: 0.12 }, WB) },
  g_tanam: { asal: 'orang1', opsi: o('uni', [...UNI, 'caping'], CPG, { ...KAIN, am: 0.78, ay: [0.8, 0.1], lebar: 0.01, lentur: 0.18 }, WU) },
  g_jemur: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.8, ay: [0.8, 0.8], pinggul: 1.6, lentur: 0.05 }, WU) },
  g_ngopi: { opsi: o('uda', UDA, HT, { ...JLN, am: 0.8, kaki: 0.24, lebar: 0.02, L: -0.02 }, WL) },
  g_kakek: { opsi: o('angku', UDA, { ...HT, rambut: '#c9c6bf' }, { am: 0.6, ay: [0.5, 0.5], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, rok: 0.7 }, WA) },
};
// orang yang sedang mengerjakan kegiatan khas sini (geraknya di ranah_giat.js)
const BARU = {
  g_tenun: { v: 0.95, asal: 'orang1', giat: 'tenun', laju: 0.2, benda: ['turak', 'suri'], opsi: o('uni', UNI, {}, { ...KAIN, am: 0.8, ay: [0.8, 0.8], pinggul: 1.6, lentur: 0.05 }, WU) },
  g_domino: { v: 1.0, asal: 'orang2', giat: 'domino', laju: 0.095, benda: ['dingklik', 'batu3', 'batu1'], opsi: o('uda', [...UDA, 'duduk'], HT, { ...JLN, am: 0.8, kaki: 0.24, lebar: 0.02, L: -0.02 }, WL) },
  g_bajak: { v: 0.62, asal: 'orang5', giat: 'bajak', laju: 0.16, benda: ['luku'], opsi: o('petani', ['badan', 'rambut', 'caping'], { sepatu: '#1e2723', kaus: '#232d28' }, { am: 0.7, kaki: 0.18, lebar: 0.03 }, { baju: 1, celana: 3, kulit: 7 }) },
  g_kopi: { v: 0.9, asal: 'orang3', giat: 'kopi', laju: 0.13, benda: ['tulak'], opsi: o('bundo', [...UNI, 'caping'], { ...SK, ...CPG }, { ...KAIN, am: 0.74, ay: [0, 0.6], pinggul: 1.35, lentur: 0.12 }, WB) },
  g_silek: { v: 1.2, asal: 'orang0', giat: 'silek', laju: 0.13, opsi: o('pandeka', ['badan', 'rambut', 'deta'], { baju: '#191a1f', kepala: '#7c1c20', celana: '#191a1f', aksen: PT }, { ...JLN, kaki: 0.16 }, KL) },
  g_pukek: { v: 1.05, asal: 'orang0', giat: 'pukek', laju: 0.12, opsi: o('bapak', ['badan', 'rambut'], { sepatu: '#3c3024' }, { ...JLN, am: 0.86, kaki: 0.2 }, { baju: 1, celana: 3, kulit: 7 }) },
  g_tumbuak: { v: 0.9, asal: 'orang3', giat: 'tumbuak', laju: 0.27, benda: ['alu'], opsi: o('bundo', UNI, SK, { ...KAIN, am: 0.74, ay: [0, 0.6], pinggul: 1.35, lentur: 0.1 }, WB) },
};
export const PAKET = KDG ? PAKET_KD : !SUMBAR ? null : {
  RUPA, giat,
  HEWAN: /^komodo$/, CADANG: { hemat: 860e3, biasa: 1640e3, hd: 2600e3 }, // tempat gerak yang tidak dipakai di sini, diberikan ke orang yang khas
  // urutan pembuatan: yang sering terlihat dulu. Di mutu Hemat sebagian kegiatan tidak ikut
  daftar: (hm) => ['orang11', 'orang13', 'orang14', 'orang17', 'orang18', 'orang19', 'orang16', 'g_ngopi', 'g_sapu', 'g_tenun', 'g_domino', 'g_bajak', 'g_tanam', 'g_kopi', 'g_silek', 'g_pukek', 'g_tumbuak', 'g_bocah', 'g_jemur', 'g_macul', 'g_ronda', 'g_aduk', 'g_layang', 'g_kakek', 'g_mancing'].filter((n) => !hm || !/^(g_mancing|g_kakek|g_jemur|g_layang|orang16|g_ronda)$/.test(n)),
  // rumah gadang dan rumah bergonjong juga berpenghuni
  RUMAH: /^(mgrumah|mgadang)(\d)/,
  HUNI: [['ibu', ['orang3'], 5, 2], ['ibu2', ['orang1', 'orang11'], 3, 3], ['tani', ['orang5'], 3.4, 0], ['ibutani', ['orang1'], 3.4, 0], ['tukang', ['orang18'], 1.4, 1.2], ['kerja', ['orang8', 'orang11', 'orang1'], 1.2, 5], ['sd', ['orang17', 'orang4'], 3, 1.8], ['layang', ['orang4'], 1.4, 0.3], ['sma', ['orang19'], 1.6, 1.6], ['muda', ['orang0', 'orang11'], 1.4, 3], ['kakek', ['orang13', 'orang6'], 2.6, 1.2], ['nenek', ['orang14', 'orang7'], 2.2, 1], ['santai', ['orang2'], 2.2, 2.2]],
  JADWAL: {
    ibutani: [[6.2, 11.2, 'tanam'], [11.5, 13.1, 'warung'], [13.3, 16.4, 'tanam'], [16.7, 18.1, 'ngobrol']], tenun: [[6.2, 7.8, 'sapu'], [8.2, 11.8, 'tenun'], [13.2, 16.9, 'tenun'], [17.1, 18.3, 'ngobrol']],
    kopi: [[6, 7.2, 'ngobrol'], [7.6, 9.4, 'kopi'], [10.4, 12, 'kopi'], [13.6, 15.8, 'kopi'], [16.4, 17.8, 'ngobrol']], tumbuak: [[6.6, 8.8, 'tumbuak'], [9.2, 10.4, 'warung'], [15, 17.4, 'tumbuak']],
    domino: [[9.8, 12.2, 'domino'], [13.4, 17.9, 'domino'], [19.2, 22.8, 'domino']], silek: [[6, 7.4, 'silek'], [16, 18.3, 'silek']], bajak: [[6.4, 11.4, 'bajak'], [13.4, 16.8, 'bajak']], pukek: [[6, 9.6, 'pukek'], [15.2, 18.1, 'pukek']],
  },
  KEG: { tanam: { t: 'g_tanam', cl: 1 }, tenun: { t: 'g_tenun', cl: 1, diam: 1 }, domino: { t: 'g_domino', cl: 1, diam: 1 }, bajak: { t: 'g_bajak', cl: 0 }, kopi: { t: 'g_kopi', cl: 1 }, silek: { t: 'g_silek', cl: 1, diam: 1 }, pukek: { t: 'g_pukek', cl: 1, diam: 1 }, tumbuak: { t: 'g_tumbuak', cl: 1, diam: 1 } },
  UTAMA: /^(tenun|domino|bajak|kopi|silek|pukek|tumbuak)$/, // didahulukan muncul: inilah yang membedakan ranah ini
  BATAS: { tanam: 0.3, tenun: 0.25, domino: 0.32, bajak: 0.1, kopi: 0.15, silek: 0.3, pukek: 0.45, tumbuak: 0.2 },
  // bendi menggantikan delman, angkot ramai stiker, dan gerobak sate menggantikan gerobak bakso
  KENDARA: {
    delman: { m: 'bendi', w: 7, hias: 1, cat: ['#7c1820', '#1b1b20', '#c08a1c', '#1c4a34'], opsi: [[['angku', UDA, { ...HT, baju: '#1e1e24', celana: '#2a2628', aksen: '#8a2a1e', kulit: 'gelap' }, { hip: [0, 1.135, -0.6], L: 0.1, lentur: 0.3, tangan: [[-0.11, 1.35, -0.22], [0.11, 1.35, -0.22]], kaki: [[-0.13, 0.81, -0.2], [0.13, 0.81, -0.2]], buka: 0.15, siku: 0.4 }, { x: 0, y: 0, z: -0.4, ry: 0 }], ['bundo', [...UNI, 'sandang'], { ...SK, baju: '#b0523a', kepala: '#f0dcb0' }, DDK, { x: 0.23, y: 1.135, z: -1.78, ry: 0 }], ['uda', UDA, { ...HT, baju: '#d8d0b8', celana: '#3a3e48', aksen: '#6a3a30' }, DDK, { x: -0.23, y: 1.135, z: -1.78, ry: 0 }]]] },
    angkot: { m: 'angkotsb', w: 14, cat: ['#e0306a', '#2f9a48', '#1f6fc0', '#e8a81c', '#7a3ab0', '#d83a2a', '#18a0a0'], opsi: [[['uni', UNI, { baju: '#c87898', kepala: '#f0e4d0', celana: '#4a3a5a' }, DDK, { x: -0.5, y: 0.82, z: -0.1, ry: Math.PI / 2 }], ['angku', UDA, { ...HT, baju: '#d0c8b0', celana: '#5a4a48', aksen: '#7a5a4a' }, DDK, { x: -0.5, y: 0.82, z: -0.72, ry: Math.PI / 2 }]]] },
    gerobak: { m: 'sate', w: 5, dagang: 'sate', opsi: [[['uda', ['badan', 'rambut', 'peci'], { ...HT, baju: '#c8402e', celana: '#3a3a40', kulit: 'gelap' }, { tangan: [[-0.2, 1.085, 0.335], [0.2, 1.085, 0.335]], L: 0.12 }, { x: 0, y: 0, z: -0.78, ry: 0 }]]] },
  },
  // yang tidak ada di Ranah Minang tidak ikut dimuat, jadi memorinya terpakai untuk yang khas di sini
  BUANG: /^(becak|bentor|bajaj|mieayam|payung2)$/,
  KOTA: ['orang0', 'orang0', 'orang1', 'orang1', 'orang2', 'orang3', 'orang4', 'orang6', 'orang8', 'orang8', 'orang9', 'orang11', 'orang11', 'orang13', 'orang14', 'orang17', 'orang19'],
  DESA: ['orang0', 'orang1', 'orang1', 'orang2', 'orang2', 'orang3', 'orang3', 'orang4', 'orang5', 'orang6', 'orang7', 'orang7', 'orang13', 'orang14', 'orang17', 'orang18', 'orang19'],
  TANYA: ['Indak baa? Palan-palan tagaknyo.', 'Ondeh! Ado nan luko?', 'Lubangnyo memang dalam. Bisa tagak?', 'Siko, awak bantu.'], PESAN: ['Elok-elok di jalan yo.', 'Palan-palan sajo, banyak lubang.', 'Alhamdulillah indak parah.'],
  // ucapan warga dengan logat Minang (terjemahannya di i18n/en.js)
  SAPA: {
    pagi: ['Pagi, Diak! Rancak bana sapedanyo.', 'Pagi-pagi alah bagowes. Sehat taruih yo.', 'Udaronyo sajuak, kan?'],
    siang: ['Angek bana hari ko. Singgah lu, minum.', 'Ka ma, Diak? Elok-elok di jalan yo.', 'Singgah lu, makan. Samba ladonyo baru siap.'],
    sore: ['Ka ma, Diak? Alah patang ko.', 'Singgah lu, minum kawa.', 'Patang-patang memang lamak bagowes.'],
    malam: ['Alah malam ko. Elok-elok di jalan yo, Diak.', 'Lampunyo jan lupo dihiduikan.', 'Palan-palan sajo, jalannyo kalam.'],
    hujan: ['Bataduah lu, Diak. Hujannyo labek!', 'Awas lincia, Diak!', 'Ondeh, kahujanan pulo!'],
    jatuh: ['Ondeh mandeh! Indak baa, Diak?', 'Palan-palan tagaknyo, Diak.', 'Ado nan sakik? Duduak lu.'],
    anak: ['Kak, sapedanyo rancak bana!', 'Kak, bunyian loncengnyo!', 'Balumbo wak, Kak!', 'Awak punyo sapeda juo di rumah!'],
    tua: ['Dulu Angku kuaik bagowes sampai ka kota.', 'Elok-elok yo, Nak.', 'Sehat-sehat taruih yo, Nak.'],
    nenek: ['Ka ma, Nak?', 'Lah makan, Nak?', 'Singgah lu, Nak, minum kawa.'],
    sapu: ['Baru disapu, lah jatuah pulo daunnyo.', 'Awas kanai abunyo, Diak.', 'Tumpang lalu, Diak, sadang mambarasiahan laman.'],
    jemur: ['Mumpuang angek, manjamua kain lu.', 'Mudah-mudahan indak hujan hari ko.'],
    siram: ['Bungo di muko ko baru kambang.', 'Awas kanai aia yo!'],
    sawah: ['Doakan padinyo manjadi yo, Diak!', 'Lah salasai batanam, tingga mananti hujan.', 'Awas lincia, banyak luluak.'],
    ngopi: ['Singgah lu, Diak, minum kopi!', 'Kopi angek, udaro sajuak. Lamak bana.', 'Santai lu, Diak. Jan ngebut.'],
    aduk: ['Saketek lai siap dindiangnyo, Diak.', 'Awas kanai semen, Diak!'],
    awasi: ['Rumah ko rancananyo siap bulan muko.', 'Elok-elok, Diak, banyak bahan bangunan.'],
    mancing: ['Sst, lari ikannyo beko.', 'Dari tadi baru dapek ciek.', 'Nan paralu tu saba, Diak.'],
    main: ['Kak, sato main bola!', 'Oper, oper!', 'Awas bolanyo, Kak!'],
    layang: ['Kak, caliak layang-layang awak, tinggi bana!', 'Anginnyo sadang rancak!'],
    senam: ['Sato senam, Diak!', 'Ciek, duo, tigo, ampek!'],
    jaga: ['Salamaik jalan, Diak. Elok-elok manyubarang.', 'Latakan sapedanyo di siko, aman.'],
    ronda: ['Aman, Diak. Kampuang ko kami jago.', 'Pulang malam yo? Elok-elok di jalan.'],
    warung: ['Gorengannyo baru diangkek, Diak!', 'Ka mambali a, Diak?', 'Teh talua ciek, Da!'],
    berangkat: ['Pai lu yo!', 'Ondeh, hampia talambek!'],
    pulang: ['Akhianyo pulang juo.', 'Litak, tapi sanang.'],
    tenun: ['Songket ko siap sasudah tigo bulan, Diak.', 'Manyusun banang ameh ko paralu saba.', 'Motif ko namonyo pucuak rabuang.'],
    domino: ['Balak anam! Jalan taruih!', 'Duduak lu, Diak. Main ciek ronde.', 'Sia nan kalah, inyo mambuek kopi.'],
    bajak: ['Kabau ko lah tau jalannyo surang.', 'Sudah mambajak, baru batanam.'],
    kopi: ['Kopi ko dijamua tigo hari, Diak.', 'Harum, kan? Kopi dari ladang surang.'],
    silek: ['Alam takambang jadi guru.', 'Langkahnyo palan-palan, mato ka lawan.', 'Sato baraja silek, Diak?'],
    pukek: ['Sato maelo pukek, Diak!', 'Ciek, duo, elo!', 'Ikannyo rami hari ko!'],
    tumbuak: ['Manumbuak padi bantuak ko, baru lamak nasinyo.', 'Barek alu ko, Diak. Cubolah.'],
  },
  // tokoh cerita dan langganan memakai pakaian setempat
  TOKOH: {
    desi: ['uni', UNI, { baju: '#b8483a', kepala: '#f0d8a0', celana: '#4a2028' }], rani: ['uni', UNI, { baju: '#c8602a', kepala: '#f4e6d0', celana: '#3a3a40' }],
    malin: ['angku', UDA, { ...HT, baju: '#7a4a34', celana: '#5a5048', aksen: '#8a6a4a', rambut: '#a8a49c' }], datuak: ['angku', UDA, { baju: '#1c1a1c', celana: '#6a2a20', aksen: '#8a2a1e', kepala: '#5a1a16', rambut: '#8a8680', kulit: 'gelap' }],
    upiak: ['maktuo', [...UNI, 'sandang'], { ...SK, baju: '#7a2438', kepala: '#e8c878' }],
  },
};
export const busana = (T) => { for (const [n, org] of Object.entries(PAKET?.TOKOH || {})) if (T[n]) T[n].org = org; return T; };
if (PAKET) { for (const [n, r] of Object.entries(KDG ? RUPA2_KD : RUPA2)) D2[n] = { ...D2[n], ...r }; for (const [n, r] of Object.entries(KDG ? BARU_KD : BARU)) D2[n] = { ...r, ped: 1, n, tambahan: 1 }; }
