// Paket warga Kandangan (Banjar Hulu): sarung dan peci, kerudung dengan kain sasirangan, tanggui di kepala petani dan pendayung, serta kegiatan setempat (banjar_giat.js).
// Susunannya sama dengan paket di ranah.js. Ucapannya ada di game/banjar_data.js.
import * as giat from './banjar_giat.js';
import './taman_giat.js';
const UNI = ['badan', 'hijab'], UDA = ['badan', 'rambut', 'peci'], UDS = [...UDA, 'sandang'], RMB = ['badan', 'rambut'], PT = '#ffffff';
const WB = { baju: 1, kepala: 4, kulit: 5 }, WU = { baju: 1, kepala: 4, celana: 6, kulit: 5 }, WL = { baju: 1, celana: 3, aksen: 6, kulit: 7 }, WA = { baju: 1, celana: 6, aksen: 6, kulit: 7 }, WP = { baju: 1, celana: 3, kulit: 7 }, WK = { kulit: 5 };
const SK = { celana: PT, aksen: PT }, HT = { kepala: '#15161a' }, JLN = { am: 0.94, ay: [0.9, 0.85], kaki: 0.12, lentur: 0.1, pinggul: 0.9 }, KAIN = { rok: 0.75, kaki: 0.05, lebar: -0.02 }, TANI = { sepatu: '#1e2723', kaus: '#232d28' };
const JGT = { p: [-0.165, 1.235, 0.115], el: [-0.55, -0.9, -0.35], f: [0.5, 0.2, -0.6] }, BLK = [{ p: [0.0, 0.985, -0.185], el: [-0.9, -0.1, -0.55], f: [0, 0.2, -1] }, { p: [0.02, 1.0, -0.165], el: [0.9, -0.1, -0.55], f: [0, 0.2, -1] }];
const PYG = { p: [-0.185, 1.13, 0.235], ke: [-0.1, 2.06, 0.09], el: [-0.5, -1, -0.25], sr: 0.1, r: 0.0135 }, o = (n, g, w, p, t) => [[[n, g, w, p, null, t]]];
const SRG = { rok: 0.7, kaki: 0.16, lebar: 0 }; // langkah orang bersarung
const RUPA = {
  orang1: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.82, ay: [0, 0.9], pinggul: 1.6, lentur: 0.05, tg: [JGT, null] }, WU) },
  orang2: { opsi: o('angku', UDA, { ...HT, rambut: '#1a1614' }, { ...SRG, am: 0.72, ay: [0, 0], L: -0.02, lentur: 0.1, pinggul: 1.0, tg: BLK }, WA) },
  orang3: { opsi: o('bundo', UNI, SK, { ...KAIN, am: 0.76, ay: [0.7, 0.2], siku: 0.03, berat: [0, 1], pinggul: 1.4, lentur: 0.1, L: 0.02 }, WB) },
  orang5: { opsi: o('petani', RMB, { ...TANI, celana: '#5a5048', kulit: 'gelap' }, { am: 0.92, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, L: 0.1, lentur: 0.22, pinggul: 0.9, tg: [{ p: [-0.1693, 1.379, 0.35], ke: [-0.15, 1.812, -0.72], el: [-0.5, -1, 0.1], sr: 0.1 }, null] }, WP), benda: ['cangkul', 'tanggui'] },
  orang6: { opsi: o('angku', UDS, { ...HT, rambut: '#c8c4bc' }, { rok: 0.7, am: 0.5, ay: [0, 0.5], tekuk: 0.16, kaki: 0.18, L: 0.2, lentur: 0.46, pinggul: 1.2, angguk: 0.1, tongkat: 1 }, WA) },
  orang7: { v: 0.74, opsi: o('maktuo', UNI, { ...SK, kulit: 'gelap' }, { ...KAIN, am: 0.6, ay: [0.25, 0.25], siku: 0.35, L: 0.16, lentur: 0.3, pinggul: 1.3, angguk: 0.04 }, WB), benda: ['bakul', 'tanggui'] },
  payung1: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.78, ay: [0, 0.8], pinggul: 1.5, lentur: 0.06, tg: [PYG, null] }, WU) },
};
const TOPI = (n, k, w = {}) => o('petani', RMB, { ...TANI, ...w }, k, WP);
export const RUPA2_KD = {
  orang11: { v: 1.22, opsi: o('mbak', UNI, { kulit: 'kuning' }, { ...JLN, am: 0.88, kaki: 0.05, lebar: -0.03, pinggul: 1.7, lentur: 0.03 }, { baju: 1, kepala: 4, celana: 3, kulit: 5 }) },
  orang13: { opsi: o('angku', UDS, { ...HT, rambut: '#c9c6bf' }, { rok: 0.7, am: 0.6, ay: [0, 0], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, pinggul: 1.0, angguk: 0.08, tg: BLK }, WA) },
  orang14: { opsi: o('maktuo', UNI, { ...SK, kulit: 'gelap' }, { ...KAIN, am: 0.52, ay: [0.5, 0.5], siku: 0.1, tekuk: 0.1, L: 0.12, lentur: 0.34, pinggul: 1.3, angguk: 0.08 }, WB) },
  orang15: { opsi: o('uda', UDA, HT, { ...JLN, am: 0.82, ay: [0.75, 0.75], kaki: 0.24, L: -0.03 }, WL) },
  orang17: { opsi: o('gadih', ['badan', 'hijab', 'tas'], { baju: '#f4f4f0', celana: '#a82020', kepala: '#f4f4f0', aksen: '#c8568a' }, { ...JLN, rok: 0.6, am: 0.96, ay: [0.9, 0.9], lompat: 0.03, kaki: 0.06, pinggul: 1.3, L: 0.03 }, WK) },
  g_sapu: { opsi: o('bundo', UNI, SK, { ...KAIN, am: 0.72, ay: [0, 0.6], pinggul: 1.35, lentur: 0.12 }, WB) },
  g_tanam: { asal: 'orang1', benda: ['bibit', 'bibit1', 'tanggui'], opsi: o('uni', UNI, {}, { ...KAIN, am: 0.78, ay: [0.8, 0.1], lebar: 0.01, lentur: 0.18 }, WU) },
  g_macul: { benda: ['pacul', 'galian', 'ciprat', 'tanggui'], opsi: TOPI(0, { am: 0.86, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, L: 0.06, lentur: 0.18 }) },
  g_jemur: { opsi: o('uni', UNI, {}, { ...KAIN, am: 0.8, ay: [0.8, 0.8], pinggul: 1.6, lentur: 0.05 }, WU) },
  g_ngopi: { opsi: o('angku', UDA, { ...HT, rambut: '#1a1614' }, { ...SRG, am: 0.7, ay: [0.6, 0.6], L: -0.02 }, WA) },
  g_kakek: { opsi: o('angku', UDS, { ...HT, rambut: '#c9c6bf' }, { am: 0.6, ay: [0.5, 0.5], tekuk: 0.08, kaki: 0.16, L: 0.06, lentur: 0.28, rok: 0.7 }, WA) },
};
export const BARU_KD = {
  g_dodol: { v: 1.0, asal: 'orang18', giat: 'dodol', laju: 0.1, benda: ['pengaduk'], opsi: o('bapak', RMB, { kulit: 'gelap', sepatu: '#3c3024' }, { ...JLN, am: 0.84, kaki: 0.2, lebar: 0.02 }, WP) },
  g_anyam: { v: 0.95, asal: 'orang3', giat: 'anyam', laju: 0.12, benda: ['dingklik', 'ktpt', 'janur'], opsi: o('bundo', [...UNI, 'pangku', 'duduk'], SK, { ...KAIN, am: 0.74, ay: [0.6, 0.6], pinggul: 1.35, lentur: 0.1 }, WB) },
  g_panggang: { v: 0.95, asal: 'orang3', giat: 'panggang', laju: 0.15, benda: ['kipasb'], opsi: o('uni', UNI, {}, { ...KAIN, am: 0.78, ay: [0.7, 0.7], pinggul: 1.5, lentur: 0.08 }, WU) },
  g_lamang: { v: 0.95, asal: 'orang2', giat: 'lamang', laju: 0.085, benda: ['dingklik', 'bumbung'], opsi: o('uda', [...UDA, 'duduk'], HT, { ...JLN, am: 0.8, kaki: 0.2, lebar: 0.02, L: -0.02 }, WL) },
  g_balogo: { v: 1.2, anak: 1, asal: 'orang4', giat: 'balogo', laju: 0.15, benda: ['campa', 'logo', 'logo2'], opsi: o('sd', RMB, { sepatu: '#4a3626' }, { ...JLN, am: 1.0, kaki: 0.1, pinggul: 1.2 }, WP) },
  g_ayun: { v: 0.95, asal: 'orang1', giat: 'ayun', laju: 0.125, benda: ['dingklik', 'ayunan'], opsi: o('uni', [...UNI, 'pangku', 'duduk'], {}, { ...KAIN, am: 0.78, ay: [0.8, 0.8], pinggul: 1.5, lentur: 0.06 }, WU) },
  g_berayun: { v: 1.25, anak: 1, asal: 'orang4', giat: 'berayun', laju: 0.19, benda: ['kursiayun', 'rantaiatas', 'rantaibawah'], opsi: o('sd', RMB, { sepatu: '#3a3a44' }, { ...JLN, am: 1.0, kaki: 0.1, pinggul: 1.2 }, WP) },
  g_santai: { v: 0.95, asal: 'orang3', giat: 'santai', laju: 0.075, benda: [], opsi: o('bundo', [...UNI, 'pangku', 'duduk'], SK, { ...KAIN, am: 0.76, ay: [0.7, 0.7], pinggul: 1.4, lentur: 0.08 }, WB) },
  g_jukung: { v: 0.8, asal: 'orang7', giat: 'jukung', laju: 0.14, benda: ['jukung', 'dayung', 'tanggui'], opsi: o('bundo', [...UNI, 'pangku', 'duduk'], SK, { ...KAIN }, WB) },
  g_lunta: { v: 0.8, asal: 'orang0', giat: 'lunta', laju: 0.12, benda: ['jukung2', 'gulung', 'jala', 'talij', 'tanggui'], opsi: o('pria', RMB, { sepatu: '#6a4a34', kulit: 'gelap' }, { ...JLN }, WP) },
};
export const PAKET_KD = {
  RUPA, giat, HEWAN: /^komodo$/, CADANG: { hemat: 980e3, biasa: 2860e3, hd: 3790e3 }, RUMAH: null,
  daftar: (hm) => ['orang11', 'orang13', 'orang14', 'orang17', 'orang18', 'orang19', 'orang16', 'g_ngopi', 'g_sapu', 'g_dodol', 'g_anyam', 'g_jukung', 'g_lamang', 'g_ayun', 'g_berayun', 'g_santai', 'g_panggang', 'g_balogo', 'g_lunta', 'g_bocah', 'g_tanam', 'g_macul', 'orang15', 'g_jemur', 'g_ronda', 'g_aduk', 'g_layang', 'g_kakek', 'g_mancing'].filter((n) => !hm || !/^(g_berayun|g_santai|g_mancing|g_kakek|g_jemur|g_layang|orang16|g_ronda|orang15|g_lunta)$/.test(n)),
  HUNI: [['ibu', ['orang3'], 5, 2], ['ibu2', ['orang1', 'orang11'], 3, 3], ['tani', ['orang5'], 4, 0], ['ibutani', ['orang1'], 2.6, 0], ['tukang', ['orang18'], 1.4, 1.2], ['kerja', ['orang8', 'orang11', 'orang1'], 1.2, 5], ['sd', ['orang17', 'orang4'], 3, 1.8], ['layang', ['orang4'], 1.8, 0.4], ['sma', ['orang19'], 1.6, 1.6], ['muda', ['orang0', 'orang11'], 1.4, 3], ['kakek', ['orang13', 'orang6'], 2.6, 1.4], ['nenek', ['orang14', 'orang7'], 2.2, 1], ['santai', ['orang2'], 2.2, 2.4]],
  JADWAL: {
    ibutani: [[6.2, 11.2, 'tanam'], [11.5, 13.1, 'warung'], [13.3, 16.4, 'tanam'], [16.7, 18.1, 'ngobrol']],
    dodol: [[6, 11.9, 'dodol'], [12.8, 17.6, 'dodol']], lamang: [[6.3, 11.6, 'lamang'], [13, 17.9, 'lamang']], anyam: [[6, 11.8, 'anyam'], [13, 17.8, 'anyam']], panggang: [[6.8, 13.6, 'panggang'], [15.4, 20.6, 'panggang']],
    ayun: [[7.4, 9.6, 'sapu'], [9.8, 12.4, 'ayun'], [13, 16.6, 'ayun'], [16.8, 18.2, 'ngobrol']], balogo: [[8.6, 11.6, 'balogo'], [14.4, 18, 'balogo']], tonton: [[8.6, 11.6, 'tonton'], [14.4, 18, 'tonton']], jukung: [[5.6, 18.2, 'jukung']], lunta: [[5.6, 11.4, 'lunta'], [14, 18.2, 'lunta']],
  },
  KEG: { tanam: { t: 'g_tanam', cl: 1 }, dodol: { t: 'g_dodol', cl: 1, diam: 1 }, anyam: { t: 'g_anyam', cl: 1, diam: 1 }, panggang: { t: 'g_panggang', cl: 1, diam: 1 }, lamang: { t: 'g_lamang', cl: 1, diam: 1 }, balogo: { t: 'g_balogo', cl: 1, diam: 1 }, tonton: { t: 'g_bocah', cl: 1 }, ayun: { t: 'g_ayun', cl: 1, diam: 1 }, jukung: { t: 'g_jukung', cl: 1, diam: 1 }, lunta: { t: 'g_lunta', cl: 1, diam: 1 } },
  UTAMA: /^(dodol|anyam|panggang|lamang|balogo|tonton|ayun|jukung|lunta)$/, BATAS: { tanam: 0.2, dodol: 0.2, anyam: 0.14, panggang: 0.14, lamang: 0.16, balogo: 0.1, tonton: 0.2, ayun: 0.16, jukung: 0.16, lunta: 0.12 },
  KENDARA: {}, BUANG: /^(becak|payung2)$/,
  KOTA: ['orang0', 'orang0', 'orang1', 'orang1', 'orang2', 'orang2', 'orang3', 'orang4', 'orang6', 'orang8', 'orang8', 'orang9', 'orang10', 'orang11', 'orang11', 'orang13', 'orang14', 'orang15', 'orang17', 'orang19'], DESA: ['orang0', 'orang1', 'orang1', 'orang2', 'orang2', 'orang3', 'orang3', 'orang4', 'orang5', 'orang5', 'orang6', 'orang7', 'orang13', 'orang14', 'orang15', 'orang17', 'orang18', 'orang19'],
  // tokoh cerita memakai pakaian setempat
  TOKOH: {
    iyan: ['uda', UDA, { ...HT, baju: '#3a5a7a', celana: '#3a3430' }], nini: ['maktuo', UNI, { ...SK, baju: '#6a3a6a', kepala: '#efe6d2' }], idah: ['bundo', UNI, { ...SK, baju: '#2f7a5a', kepala: '#f0d070' }],
    basri: ['angku', UDS, { ...HT, baju: '#e0d8c4', celana: '#5a4a48', aksen: '#7a5a4a', rambut: '#c0bcb4', kulit: 'gelap' }],
  },
};
