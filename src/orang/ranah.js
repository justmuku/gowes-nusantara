// Paket warga Sumatera Barat: pakaian, sapaan, dan siapa saja yang ditemui. Nama jenisnya tetap sama (orang3, g_sapu, ...), hanya rupanya yang diganti,
// jadi semua bagian game yang menyebut jenis itu ikut memakai rupa setempat. Wilayah berikutnya cukup membuat paketnya sendiri.
// Tubuh dan pakaiannya dibuat oleh tools/karakter/warga3.py.
import { SUMBAR } from '../world/daerah.js';
import { D2, KL } from './tambahan.js';
const UNI = ['badan', 'hijab'], UDA = ['badan', 'rambut', 'peci', 'sandang'], PT = '#ffffff';
// warna yang diundi: baju, kerudung (4), dan kain bawahnya (6). Songket memakai warna teksturnya sendiri
const WB = { baju: 1, kepala: 4, kulit: 5 }, WU = { baju: 1, kepala: 4, celana: 6, kulit: 5 }, WL = { baju: 1, celana: 3, aksen: 6, kulit: 7 }, WA = { baju: 1, celana: 6, aksen: 6, kulit: 7 };
const SK = { celana: PT, aksen: PT }, HT = { kepala: '#15161a' }, JLN = { am: 0.94, ay: [0.9, 0.85], kaki: 0.12, lentur: 0.1, pinggul: 0.9 }, KAIN = { rok: 0.75, kaki: 0.05, lebar: -0.02 };
const JGT = { p: [-0.165, 1.235, 0.115], el: [-0.55, -0.9, -0.35], f: [0.5, 0.2, -0.6] }, BLK = [{ p: [0.0, 0.985, -0.185], el: [-0.9, -0.1, -0.55], f: [0, 0.2, -1] }, { p: [0.02, 1.0, -0.165], el: [0.9, -0.1, -0.55], f: [0, 0.2, -1] }];
const PYG = { p: [-0.185, 1.13, 0.235], ke: [-0.1, 2.06, 0.09], el: [-0.5, -1, -0.25], sr: 0.1, r: 0.0135 };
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
  payung2: { opsi: o('bundo', [...UNI, 'sandang'], SK, { ...KAIN, am: 0.74, ay: [0, 0.22], siku: 0.02, berat: [0, 1], pinggul: 1.35, lentur: 0.12, L: 0.03, tg: [PYG, null] }, WB) },
};
const RUPA2 = {
  orang11: { v: 1.22, opsi: o('mbak', UNI, { kulit: 'kuning' }, { ...JLN, am: 0.88, kaki: 0.05, lebar: -0.03, pinggul: 1.7, lentur: 0.03 }, { baju: 1, kepala: 4, celana: 3, kulit: 5 }) },
  orang12: { opsi: o('uni', UNI, { celana: '#23262e' }, { ...KAIN, am: 0.86, ay: [0, 0.9], pinggul: 1.6, lentur: 0.03, tg: [JGT, null] }, WB) },
  orang13: { opsi: o('angku', UDA, { ...HT, rambut: '#c9c6bf' }, { rok: 0.7, am: 0.6, ay: [0, 0], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, pinggul: 1.0, angguk: 0.08, tg: BLK }, WA) },
  orang14: { opsi: o('maktuo', [...UNI, 'sandang'], { ...SK, kulit: 'gelap' }, { ...KAIN, am: 0.52, ay: [0.5, 0.5], siku: 0.1, tekuk: 0.1, L: 0.12, lentur: 0.34, pinggul: 1.3, angguk: 0.08 }, WB) },
  orang15: { opsi: o('uda', ['badan', 'rambut'], {}, { ...JLN, am: 0.84, ay: [0.75, 0.75], kaki: 0.22, lebar: 0.02, L: -0.04, lentur: 0.06, pinggul: 1.2 }, { baju: 1, celana: 3, kulit: 5 }) },
  orang17: { opsi: o('gadih', ['badan', 'hijab', 'tas'], { baju: '#f4f4f0', celana: '#a82020', kepala: '#f4f4f0', aksen: '#c8568a' }, { ...JLN, rok: 0.6, am: 0.96, ay: [0.9, 0.9], lompat: 0.03, kaki: 0.06, pinggul: 1.3, L: 0.03 }, KL) },
  g_sapu: { opsi: o('bundo', UNI, SK, { ...KAIN, am: 0.72, ay: [0, 0.6], pinggul: 1.35, lentur: 0.12 }, WB) },
  g_tanam: { asal: 'orang1', opsi: o('uni', [...UNI, 'caping'], {}, { ...KAIN, am: 0.78, ay: [0.8, 0.1], lebar: 0.01, lentur: 0.18 }, WU) },
  g_jemur: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.8, ay: [0.8, 0.8], pinggul: 1.6, lentur: 0.05 }, WU) },
  g_siram: { opsi: o('uda', ['badan', 'rambut'], {}, { ...JLN, am: 0.8, ay: [0, 0.75], berat: [1, 0], kaki: 0.22, lebar: 0.02, L: -0.03, pinggul: 1.15 }, { baju: 1, celana: 3, kulit: 5 }) },
  g_ngopi: { opsi: o('uda', UDA, HT, { ...JLN, am: 0.8, kaki: 0.24, lebar: 0.02, L: -0.02 }, WL) },
  g_kakek: { opsi: o('angku', UDA, { ...HT, rambut: '#c9c6bf' }, { am: 0.6, ay: [0.5, 0.5], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, rok: 0.7 }, WA) },
};
export const PAKET = !SUMBAR ? null : {
  RUPA,
  // yang tidak ada di Ranah Minang tidak ikut dimuat, jadi memorinya terpakai untuk yang khas di sini
  BUANG: /^(becak|bentor|bajaj|mieayam)$/,
  KOTA: ['orang0', 'orang0', 'orang1', 'orang1', 'orang2', 'orang3', 'orang4', 'orang6', 'orang8', 'orang9', 'orang10', 'orang11', 'orang11', 'orang12', 'orang13', 'orang14', 'orang15', 'orang17', 'orang19'],
  DESA: ['orang0', 'orang1', 'orang1', 'orang2', 'orang2', 'orang3', 'orang3', 'orang4', 'orang5', 'orang6', 'orang7', 'orang7', 'orang13', 'orang14', 'orang15', 'orang17', 'orang18', 'orang19'],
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
};
if (PAKET) for (const [n, r] of Object.entries(RUPA2)) D2[n] = { ...D2[n], ...r };
