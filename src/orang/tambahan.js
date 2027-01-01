// Orang tambahan (tubuh dari tools/karakter/warga2.py) dan orang yang sedang mengerjakan sesuatu: menyapu, menanam padi, mencangkul, menjemur, menyiram, ngopi, main, dan lainnya.
// Dipanggang sedikit demi sedikit sesudah game berjalan (muatTambahan di vehicles/models.js), jadi pembukaan game tidak bertambah lama.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { poseJalan, poseDiam, poseDuduk, raih } from './warga.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), RMB = ['badan', 'rambut'], HIJ = ['badan', 'hijab'], CAP = ['badan', 'rambut', 'caping'];
// bagian yang warnanya diundi per orang (lihat warnaKode di gfx/material.js)
export const BC = { baju: 1, celana: 3, kulit: 5 }, BCG = { baju: 1, celana: 3, kulit: 7 }, BH = { baju: 1, kepala: 4, celana: 3, kulit: 5 }, BHR = { baju: 1, kepala: 4, kulit: 5 }, KL = { kulit: 5 }, BK = { baju: 1, kulit: 5 }, BKG = { baju: 1, kulit: 7 };
const JLN = { am: 0.96, ay: [0.9, 0.85], kaki: 0.12, lentur: 0.1, pinggul: 0.9 };
export const D2 = {
  // ---- tubuh dan pakaian baru ----
  orang10: { v: 1.36, asal: 'orang0', opsi: [[['mhs', ['badan', 'rambut', 'tas'], { aksen: '#23262c', sepatu: '#e6e6e0' }, { ...JLN, am: 1, L: 0.03 }, null, BC]]] },
  orang11: { v: 1.24, asal: 'orang1', opsi: [[['cewek', ['badan', 'rambut2'], { sepatu: '#efe9e2', rambut: '#1a1210' }, { ...JLN, am: 0.88, kaki: 0.05, lebar: -0.03, pinggul: 1.8, lentur: 0.03 }, null, BC]]] },
  orang12: { v: 1.2, kantor: 1, asal: 'orang1', opsi: [[['kantorw', RMB, { celana: '#22262e', sepatu: '#17130f' }, { ...JLN, am: 0.86, ay: [0, 0.9], kaki: 0.04, lebar: -0.03, pinggul: 1.9, lentur: 0.03, tg: [{ p: [-0.165, 1.235, 0.115], el: [-0.55, -0.9, -0.35], f: [0.5, 0.2, -0.6] }, null] }, null, BK]]], benda: 'tas' },
  orang13: { v: 0.74, tua: 1, asal: 'orang2', opsi: [[['kakek', ['badan', 'rambut', 'peci'], { celana: '#5a3f34', kepala: '#15161a', rambut: '#c9c6bf', sepatu: '#5c4636', kaus: '#4a3a2e' }, { am: 0.6, ay: [0, 0], tekuk: 0.1, kaki: 0.24, lebar: 0.01, L: 0.08, lentur: 0.3, pinggul: 1.0, angguk: 0.08, rok: 0.7, tg: [{ p: [0.0, 0.985, -0.185], el: [-0.9, -0.1, -0.55], f: [0, 0.2, -1] }, { p: [0.02, 1.0, -0.165], el: [0.9, -0.1, -0.55], f: [0, 0.2, -1] }] }, null, BKG]]] },
  orang14: { v: 0.66, tua: 1, asal: 'orang7', opsi: [[['nenek', RMB, { celana: '#6a4a30', rambut: '#d6d3cc', sepatu: '#4a3a2e' }, { am: 0.52, ay: [0.5, 0.5], siku: 0.1, tekuk: 0.12, kaki: 0.12, L: 0.14, lentur: 0.38, pinggul: 1.3, angguk: 0.08, rok: 0.9 }, null, BKG]]] },
  orang15: { v: 1.0, asal: 'orang2', opsi: [[['gemuk', RMB, { sepatu: '#3c3024' }, { ...JLN, am: 0.82, ay: [0.75, 0.75], kaki: 0.28, lebar: 0.05, L: -0.05, lentur: 0.06, pinggul: 1.35 }, null, BC]]] },
  orang16: { v: 1.15, dinas: 1, asal: 'orang0', opsi: [[['satpam', ['badan', 'rambut', 'atribut', 'topi'], { baju: '#c9b893', celana: '#4a3323', kepala: '#1c1a18', aksen: '#15130f', sepatu: '#14110e' }, { ...JLN, am: 0.92, ay: [0.7, 0.7], kaki: 0.18, L: -0.03, lentur: 0.05 }, null, KL]]] },
  orang17: { v: 1.22, anak: 1, asal: 'orang4', opsi: [[['sdp', ['badan', 'rambut', 'tas'], { baju: '#f4f4f4', celana: '#a82020', aksen: '#c8568a', sepatu: '#1c1a1a' }, { ...JLN, am: 1.02, ay: [0.9, 0.9], lompat: 0.03, kaki: 0.08, pinggul: 1.4, L: 0.04 }, null, KL]]] },
  orang18: { v: 1.22, asal: 'orang5', benda: 'proyek', opsi: [[['pria', RMB, { kulit: 'gelap', sepatu: '#2b2620', kaus: '#2f2a24' }, { ...JLN, am: 0.96, kaki: 0.2, lebar: 0.02, lentur: 0.14 }, null, BCG]]] },
  orang19: { v: 1.16, anak: 1, asal: 'orang1', opsi: [[['siswi', HIJ, { baju: '#f4f4f2', celana: '#8b929b', kepala: '#f2f2ee', sepatu: '#17171a' }, { ...JLN, am: 0.86, ay: [0.8, 0.8], kaki: 0.05, lebar: -0.02, pinggul: 1.6, lentur: 0.04, rok: 0.8 }, null, KL]]] },
  // ---- sedang mengerjakan sesuatu: klip 1 berisi pekerjaannya, laju = putaran per detik ----
  g_sapu: { v: 0.95, asal: 'orang3', giat: 'sapu', laju: 0.145, benda: 'sapu', opsi: [[['ibu', HIJ, {}, { am: 0.74, ay: [0, 0.6], kaki: 0.14, pinggul: 1.4, lentur: 0.12 }, null, BHR]]] },
  g_tanam: { v: 0.8, asal: 'orang5', giat: 'tanam', laju: 0.36, benda: ['bibit', 'bibit1'], opsi: [[['petani', CAP, { sepatu: '#1e2723', kaus: '#232d28' }, { am: 0.8, ay: [0.8, 0.1], kaki: 0.2, lebar: 0.03, lentur: 0.2 }, null, BCG]]] },
  g_macul: { v: 0.95, asal: 'orang5', giat: 'macul', laju: 0.4, benda: ['pacul', 'galian', 'ciprat'], opsi: [[['petani', CAP, { sepatu: '#1e2723', kaus: '#232d28' }, { am: 0.86, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, L: 0.06, lentur: 0.18 }, null, BCG]]] },
  g_jemur: { v: 1.0, asal: 'orang1', giat: 'jemur', laju: 0.13, benda: 'cucian', opsi: [[['mbak', HIJ, { kulit: 'kuning' }, { am: 0.8, ay: [0.8, 0.8], kaki: 0.05, lebar: -0.02, pinggul: 1.7, lentur: 0.05 }, null, BH]]] },
  g_siram: { v: 0.95, asal: 'orang15', giat: 'siram', laju: 0.11, benda: ['gembor', 'airsiram'], opsi: [[['gemuk', RMB, { sepatu: '#3c3024' }, { ...JLN, am: 0.78, ay: [0, 0.75], berat: [1, 0], kaki: 0.26, lebar: 0.05, L: -0.04, pinggul: 1.3 }, null, BC]]] },
  g_ngopi: { v: 0.98, asal: 'orang2', giat: 'ngopi', laju: 0.085, benda: ['dingklik', 'cangkir'], opsi: [[['bapak', RMB, {}, { ...JLN, am: 0.8, kaki: 0.26, lebar: 0.02, L: -0.02 }, null, BC]]] },
  g_kakek: { v: 0.7, tua: 1, asal: 'orang13', giat: 'ngopi', laju: 0.075, benda: ['dingklik', 'cangkir'], opsi: [[['kakek', ['badan', 'rambut', 'peci'], { celana: '#3d4a3c', kepala: '#15161a', rambut: '#c9c6bf', sepatu: '#5c4636', kaus: '#4a3a2e' }, { am: 0.6, ay: [0.5, 0.5], tekuk: 0.1, kaki: 0.24, L: 0.08, lentur: 0.3, rok: 0.7 }, null, BKG]]] },
  g_bocah: { v: 1.3, anak: 1, lariGiat: 1, asal: 'orang4', opsi: [[['sd', RMB, { sepatu: '#4a3626' }, { ...JLN, am: 1.05, lompat: 0.03, kaki: 0.1, pinggul: 1.2, L: 0.05 }, null, BC]]] },
  g_layang: { v: 1.25, anak: 1, asal: 'g_bocah', giat: 'layang', laju: 0.16, benda: 'kaleng', opsi: [[['sd', RMB, { sepatu: '#4a3626' }, { ...JLN, am: 1.0, kaki: 0.1, pinggul: 1.2 }, null, BC]]] },
  g_senam: { v: 1.1, asal: 'orang3', giat: 'senam', laju: 0.26, opsi: [[['mbak', HIJ, { kulit: 'kuning', sepatu: '#e8e8e2' }, { ...JLN, am: 0.86, kaki: 0.06, pinggul: 1.6 }, null, BH]]] },
  g_mancing: { v: 1.0, asal: 'orang0', giat: 'mancing', laju: 0.08, benda: ['dingklik', 'joran'], opsi: [[['pria', CAP.slice(0, 2), { sepatu: '#3c3024' }, { ...JLN, am: 0.9, ay: [0, 0.8] }, null, BC]]] },
  g_aduk: { v: 1.05, asal: 'orang18', giat: 'aduk', laju: 0.4, benda: ['sekop', 'gumpal', 'proyek'], opsi: [[['pria', RMB, { kulit: 'gelap', sepatu: '#2b2620', kaus: '#2f2a24' }, { ...JLN, am: 0.9, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, lentur: 0.14 }, null, BCG]]] },
  g_ronda: { v: 0.92, asal: 'orang0', giat: 'ronda', laju: 0.2, benda: ['senter', 'kentongan', 'tabuh'], opsi: [[['pria', RMB, { sepatu: '#3c3024' }, { ...JLN, am: 0.82, ay: [0, 0.7], kaki: 0.16 }, null, BC]]] },
};
for (const [n, d] of Object.entries(D2)) Object.assign(d, { ped: 1, n, tambahan: 1 });
// ---- benda yang dipegang: letaknya ditentukan tiap bingkai oleh posenya (b.bd), dan bila tidak dipakai bendanya menciut hilang ----
const NOL = new THREE.Matrix4().makeScale(0, 0, 0), stk = (g, a, e, r) => g.cyl([0, a, 0], [0, e, 0], r, r, 7);
export const BENDA2 = {
  // sapu lidi bertangkai panjang: pangkal tangkai di y = 0, ujung lidi di y = -1,38
  sapu: () => { const g = new Geo().s('wood', 0xc9a878, 0.8); stk(g, 0, -0.98, 0.0115); g.s('karat', 0x8a8f98, 0.6, 0.3).cyl([0, -0.93, 0], [0, -0.99, 0], 0.021, 0.024, 9); g.s('wood', 0x6a4c2c, 0.95); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.012 + 0.055 * Math.sqrt((i + 0.5) / 16); g.cyl([Math.cos(a) * r * 0.24, -0.95, Math.sin(a) * r * 0.24], [Math.cos(a) * r, -1.38 + (i % 3) * 0.012, Math.sin(a) * r], 0.0052, 0.0022, 4, false); } return g; },
  bibit: () => bibit(9), bibit1: () => bibit(4),
  // cangkul: ujung gagang di y = 0, mata di y = -1,02 menghadap badan
  pacul: () => { const g = new Geo().s('wood', 0xb08a5a, 0.8); stk(g, 0, -1.04, 0.0165); return g.s('karat', 0x8c8f94, 0.45, 0.6).push(0, -1.02, 0, 0, 0.22).cyl([-0.032, 0, 0], [0.032, 0, 0], 0.026, 0.026, 9).box(0, -0.014, -0.115, 0.17, 0.007, 0.2, 0.4).pop(); },
  // lumpur sawah yang sudah dibalik: gundukan bergumpal, lebih tinggi di sisi kaki
  galian: () => { const u = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }, g = new Geo().s('white', 0x4f3524, 0.95), R = [[0.42, -0.05], [0.36, 0.006], [0.26, 0.028], [0.12, 0.04], [0.02, 0.043]].map(([r, y], k) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832, q = 1 + 0.14 * Math.sin(a * 2 + 0.7) + 0.09 * Math.sin(a * 5 + k); return [Math.cos(a) * r * q, y * (0.8 + 0.5 * u(i * 3 + k * 7)), Math.sin(a) * r * q * 0.62 - 0.12]; })); g.loft(R, { capA: false }); for (let i = 0; i < 30; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 30), s = 0.03 + 0.032 * u(i + 60) * (1.2 - 0.5 * q), x = Math.cos(a) * q * 0.4, z = Math.sin(a) * q * 0.27 - 0.12; g.s('white', [0x5a3d2a, 0x452e1f, 0x664630, 0x3f2b1e][i % 4], 0.92).push(x, 0.012 + 0.045 * (1 - q * q), z, u(i + 9) * 6, u(i + 20) * 3, u(i + 40) * 3).ball(0, 0, 0, s * (1 + 0.55 * u(i + 5)), s * 0.72, s, 5, 4).pop(); } return g; },
  ciprat: () => { const g = new Geo().s('white', 0x4a3222, 0.9); for (let i = 0; i < 13; i++) { const a = i * 2.4 + 0.5, q = 0.12 + 0.2 * ((i * 7) % 5) / 5, s = 0.011 + 0.012 * ((i * 5) % 7) / 7; g.ball(Math.cos(a) * q, 0.05 + 0.16 * ((i * 3) % 7) / 7, Math.sin(a) * q * 0.8 - 0.05, s * 1.2, s, s, 5, 4); } return g; },
  cucian: () => { const g = new Geo().s('kain', 0xffffff, 0.92, 0, 2), n = 7, m = 7, p = (i, j) => [(i / n - 0.5) * (0.5 + 0.03 * Math.sin(j * 0.9)), -j * 0.085 - 0.02 * Math.sin(i / n * 3.14) * (1 - j / m), 0.026 * Math.sin(i * 1.5 + j * 0.3) * (0.25 + j * 0.13)]; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = p(i, j + 1), B = p(i + 1, j + 1), C = p(i + 1, j), D = p(i, j), u = [i / n, 1 - (j + 1) / m, (i + 1) / n, 1 - j / m], z = (q, d) => [q[0], q[1], q[2] + d]; g.quad(A, B, C, D, u).quad(z(B, -0.003), z(A, -0.003), z(D, -0.003), z(C, -0.003), u); } return g; },
  // gembor: pegangannya melengkung di atas tutup, titik genggamnya (0, 0,052, -0,02) dan arahnya ke corot
  gembor: () => { const g = new Geo().s('white', 0x3a9a58, 0.45); g.cyl([0, -0.26, 0], [0, -0.06, 0], 0.082, 0.078, 14).cyl([0, -0.075, 0], [0, -0.055, 0], 0.079, 0.05, 14, false); g.path([[0, -0.21, 0.07], [0, -0.14, 0.17], [0, -0.055, 0.27]], 0.0125, 7); g.cyl([0, -0.06, 0.262], [0, -0.03, 0.3], 0.016, 0.04, 10); g.path([[0, -0.15, -0.078], [0, -0.06, -0.118], [0, 0.02, -0.1], [0, 0.05, -0.05], [0, 0.052, 0.015], [0, 0.02, 0.058], [0, -0.055, 0.07]], 0.0105, 7); return g; },
  airsiram: () => { const g = new Geo().s('white', 0xc6dfea, 0.12); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.055, b = ((i * 5) % 9 - 4) * 0.02, L = []; for (let k = 0; k <= 5; k++) { const t = k / 5; L.push([Math.sin(a) * (0.02 + 0.3 * t), -0.9 * t * t, 0.01 + (0.42 + b * 3) * t]); } g.path(L, 0.0026, 3, false); } return g; },
  dingklik: () => { const g = new Geo().s('white', 0xc8342c, 0.45), H = 0.43; g.box(0, H - 0.022, 0, 0.28, 0.022, 0.28); for (const x of [-1, 1]) for (const z of [-1, 1]) g.cyl([x * 0.118, H - 0.02, z * 0.118], [x * 0.145, 0, z * 0.145], 0.021, 0.017, 6); for (const s of [-1, 1]) g.box(s * 0.13, H - 0.075, 0, 0.012, 0.055, 0.25).box(0, H - 0.075, s * 0.13, 0.25, 0.055, 0.012); return g; },
  cangkir: () => new Geo().s('white', 0xf4f2ea, 0.25).cyl([0, -0.045, 0], [0, 0.04, 0], 0.03, 0.036, 12, false).cyl([0, -0.045, 0], [0, -0.043, 0], 0.03, 0.03, 12).s('white', 0x2a170c, 0.3).cyl([0, 0.02, 0], [0, 0.024, 0], 0.033, 0.034, 12).s('white', 0xf4f2ea, 0.25).path([[0, 0.022, 0.034], [0, 0.018, 0.056], [0, -0.012, 0.056], [0, -0.024, 0.032]], 0.005, 5),
  kaleng: () => new Geo().s('white', 0xd8a828, 0.4, 0.4).cyl([-0.05, 0, 0], [0.05, 0, 0], 0.036, 0.036, 12).s('white', 0xf0f0ea, 0.8).cyl([-0.03, 0, 0], [0.03, 0, 0], 0.041, 0.041, 12),
  joran: () => { const g = new Geo().s('wood', 0x8a6a38, 0.6); g.cyl([0, 0.12, 0], [0, -0.75, 0], 0.0125, 0.0095, 7).cyl([0, -0.75, 0], [0, -1.7, 0], 0.0095, 0.0055, 6).cyl([0, -1.7, 0], [0, -2.7, 0], 0.0055, 0.002, 5); return g; },
  // sekop: gagang silang di y = 0, ujung daun di y = -1,14; cekungannya menghadap +z
  sekop: () => { const g = new Geo().s('wood', 0xb08a5a, 0.8); stk(g, 0, -0.86, 0.0155); g.cyl([-0.064, 0, 0], [0.064, 0, 0], 0.0145, 0.0145, 9); g.s('white', 0x6d7278, 0.42, 0.55).cyl([0, -0.76, 0], [0, -0.92, -0.004], 0.0195, 0.021, 9); const R = [[-0.88, 0.052, 0.0], [-0.9, 0.098, 0.004], [-1.0, 0.108, 0.006], [-1.08, 0.1, 0.004], [-1.135, 0.052, 0.0], [-1.143, 0.01, -0.001]], n = 6, P = R.map(([y, w, c]) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return [u * w, y, -0.012 + (c + 0.016) * u * u * (w / 0.1)]; })); for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const A = P[k + 1][i], B = P[k + 1][i + 1], C = P[k][i + 1], D = P[k][i], b = (q) => [q[0], q[1], q[2] - 0.004]; g.quad(A, B, C, D, [i / n, 0, (i + 1) / n, 1]).quad(b(B), b(A), b(D), b(C), [i / n, 0, (i + 1) / n, 1]); } return g; },
  // segumpal adukan di daun sekop
  gumpal: () => { const g = new Geo(), u = (i) => { const v = Math.sin(i * 45.33 + 2) * 9871.31; return v - Math.floor(v); }; for (let i = 0; i < 7; i++) { const s = 0.034 + 0.018 * u(i); g.s('white', [0x5a5853, 0x64615b][i % 2], 0.6).ball((u(i + 3) - 0.5) * 0.11, (u(i + 5) - 0.5) * 0.12, 0.016 + 0.018 * u(i + 9), s * 1.2, s * 1.15, s * 0.7, 6, 4); } return g; },
  senter: () => new Geo().s('white', 0x24282e, 0.35, 0.3).cyl([0, -0.05, 0], [0, 0.1, 0], 0.0155, 0.0155, 10).cyl([0, 0.1, 0], [0, 0.135, 0], 0.016, 0.027, 12).s('white', 0xfff2cc, 0.2, 2).cyl([0, 0.1352, 0], [0, 0.137, 0], 0.0245, 0.0245, 12),
  kentongan: () => new Geo().s('wood', 0x9a7440, 0.6).cyl([0, -0.19, 0], [0, 0.17, 0], 0.042, 0.04, 12).s('white', 0x1c130a, 0.95).box(0, -0.12, 0.04, 0.012, 0.22, 0.004).s('wood', 0x6a4c2c, 0.8).cyl([0, 0.17, 0], [0, 0.2, 0], 0.044, 0.044, 12),
  tabuh: () => new Geo().s('wood', 0xc9a878, 0.7).cyl([0, 0.05, 0], [0, -0.24, 0], 0.0095, 0.011, 7),
};
// seikat bibit: titik pegangnya di asal, akar di bawah, daun ke +y
function bibit(n) { const g = new Geo().s('white', 0x5f9a36, 0.85); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.012 + 0.006 * (i % 3), l = 0.1 + 0.05 * ((i * 7) % 5) / 5; g.path([[Math.cos(a) * r, -0.1, Math.sin(a) * r], [Math.cos(a) * r * 1.4, 0.08, Math.sin(a) * r * 1.4], [Math.cos(a) * l * 0.7, 0.2 + l * 0.4, Math.sin(a) * l * 0.7], [Math.cos(a) * l * 1.15, 0.2, Math.sin(a) * l * 1.15]], [0.0045, 0.0045, 0.0032, 0.0012], 3, false); } return g.s('white', 0xd8cfae, 0.9).cyl([0, -0.13, 0], [0, -0.09, 0], 0.012, 0.018, 6); }
// ---- letak benda ----
const _y = V(), _x = V(), _z = V();
export const pasang = (b, k, a, e, x = null) => { _y.subVectors(a, e).normalize(); (x ? _x.copy(x) : _x.set(1, 0, 0)).addScaledVector(_y, -_x.dot(_y)).normalize(); _z.crossVectors(_x, _y); ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeBasis(_x, _y, _z).setPosition(a); }, taruh = (b, k, x, y, z, ry = 0, rx = 0) => { ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z); }, hilang = (b, ...K) => { b.bd ||= {}; for (const k of K) b.bd[k] = null; };
export const letak2 = (b, k, M) => M.copy(b.bd?.[k] || NOL);
// tangan menggenggam batang a-e pada jarak l dari a
export const pegang = (b, i, a, e, l, pole, r = 0.0125, sr = 0.2) => { const d = V().subVectors(e, a).normalize(), p = a.clone().addScaledVector(d, l); b.pegang(i, p, d.multiplyScalar(-1), pole, sr, r); };
// menggenggam seperti kapak: jempol ke arah mata alat (ujung e), bukan ke pangkalnya
// batang dari pangkal a ke ujung e, digenggam l meter dari a dengan jempol menghadap ke pangkalnya (dayung, pengaduk, sapu). Hasil: kekurangan jangkauan lengan (m)
export const genggamTegak = (b, i, a, e, l, pole, r = 0.0165) => { const d = V().subVectors(a, e).normalize(); return b.genggamBatang(i, a.clone().addScaledVector(d, -l), d, pole, r); };
export const genggamAlat = (b, i, a, e, l, pole, r = 0.0165, sr = 0.2) => { const d = V().subVectors(e, a).normalize(); b.pegang(i, a.clone().addScaledVector(d, l), d, pole, sr, r, null, 2); };
export const S = (f, n = 8) => { const a = f / n * 6.2832; return [Math.cos(a), Math.sin(a)]; };
// daftar titik berputar yang dilebur halus
export const urut = (L, f) => { const n = L.length, x = f / 8 * n, i = Math.floor(x) % n, u = x - Math.floor(x), k = u * u * (3 - 2 * u); return L[i].map((v, j) => v + (L[(i + 1) % n][j] - v) * k); };
// ---- gerak hidup: orang yang bekerja tidak pernah benar-benar diam. Semuanya berputar penuh dalam satu putaran kerja (u 0..1)
// napas: n tarikan tiap putaran; goyang: ayunan kecil tak beraturan antara -1 dan 1, s = benih supaya tiap bagian badan bergerak sendiri-sendiri
export const napas = (u, n) => { const a = ((u * n) % 1 + 1) % 1; return a < 0.42 ? -Math.cos(a / 0.42 * Math.PI) : Math.cos((a - 0.42) / 0.58 * Math.PI); };
export const goyang = (u, s = 0, n = 1) => { const a = u * 6.2832 * n; return 0.5 * Math.sin(a + s) + 0.32 * Math.sin(2 * a + s * 2.3 + 1.1) + 0.18 * Math.sin(3 * a + s * 3.7 + 0.4); };
// arah kepala untuk menatap titik P dari mata di E (ruang badan); k = bagian yang dilakukan kepala, sisanya bola mata. Hasil: angguk, toleh
export const tatap = (P, E, k = 0.8) => { const x = P[0] - E[0], y = P[1] - E[1], z = P[2] - E[2]; return [Math.atan2(-y, Math.hypot(x, z)) * k, Math.atan2(x, z) * k]; };
// 0..1 halus antara saat a dan b
export const naik = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// benda menghilang di tempatnya (menciut), bukan melesat ke kaki pemiliknya
export const ciut = (b, k, s) => { const m = b.bd?.[k]; if (m) m.scale(new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(1e-3, s))); };
// sikap tangan sekarang, dan campurannya: tangan berpindah dari satu pekerjaan ke pekerjaan lain (menggenggam, di lutut, menyeka dahi) tanpa melompat.
// t 0..1; L = lengkung jalurnya (ditambahkan paling besar di tengah)
export const sikap = (b, i) => { const m = b.tgn[i], gm = b.gp[i], w = V(gm.w.x * (i ? 1 : -1), gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(m.position); return { q: m.quaternion.clone(), w, gm, el: b.arms[i][1].position.clone().addScaledVector(V().addVectors(b.arms[i][0].position, w), -0.5).normalize() }; };
export const campurTangan = (b, i, A, B, t, L = null) => {
  const m = b.tgn[i], a = A.gm, c = B.gm, w = A.w.clone().lerp(B.w, t); if (L) w.addScaledVector(L, Math.sin(Math.PI * Math.min(1, Math.max(0, t)))); const gm = t <= 0 ? a : t >= 1 ? c : { m: new THREE.Matrix4(), w: a.w.clone().lerp(c.w, t), q: a.q.map((q, n) => q.clone().slerp(c.q[n], t)) }; if (t > 0 && t < 1) gm.m.elements.forEach((_, n, e) => { e[n] = a.m.elements[n] + (c.m.elements[n] - a.m.elements[n]) * t; });
  b.ik(b.bahu(i, w), w, b.UA, b.FA, A.el.clone().lerp(B.el, t), ...b.arms[i]); m.quaternion.copy(A.q).slerp(B.q, t); b.gp[i] = gm; m.position.copy(b.end).sub(V(gm.w.x * (i ? 1 : -1), gm.w.y, gm.w.z).applyQuaternion(m.quaternion));
};
// putar genggaman sejauh a (rad) mengelilingi batang yang lewat di g searah ax: pergelangannya yang menekuk, jarinya tetap melingkar
export const puntirTangan = (b, i, g, ax, a, pole) => { const m = b.tgn[i], gm = b.gp[i]; m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, a)); const w = V(gm.w.x * (i ? 1 : -1), gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(g); b.ik(b.bahu(i, w), w, b.UA, b.FA, pole, ...b.arms[i]); m.position.copy(g).add(b.end).sub(w); };
// posisi duduk di dingklik
const DDK = { hip: [0, 0.505, -0.02], L: 0.02, lentur: 0.4, kaki: [[-0.15, 0.082, 0.33], [0.15, 0.082, 0.36]], buka: 0.42, ft: 0, siku: 0.5 };
export const duduk = (b, t, o = {}) => { const k = b.kaki, w = Math.sin(t * 6.2832); poseDuduk(b, { ...DDK, hip: [0, 0.43 + 0.085 * k, -0.02], tangan: [[-0.17, 0.56, 0.27], [0.17, 0.56, 0.27]], angguk: 0.06 + 0.03 * w, look: 0.35 * Math.sin(t * 6.2832 + 0.8), ...o }); };
// [berjalan (f 0..15), menunggu (0..7), bekerja (0..7)] tiap pekerjaan
// banyaknya bingkai pekerjaan (kelipatan 8); yang tidak disebut 8
export const NK = { macul: 32, aduk: 32, tanam: 16, sapu: 32, jemur: 32, siram: 24, ngopi: 24, layang: 24, senam: 24, mancing: 16, ronda: 32 };
// mutu Hemat: kegiatan yang panjang dipanggang separuhnya saja; dari dekat pemeran pengganti tetap menghitung pose yang rapat
export const hematNK = () => { for (const k of Object.keys(NK)) if (!/^(macul|aduk|lunta|silek)$/.test(k) && NK[k] > 16) NK[k] = Math.max(16, Math.ceil(NK[k] / 16) * 8); };
const pecah = (f, k) => ((f / NK[k]) % 1 + 1) % 1;
// titik kunci [saat 0..1, nilai...] dilebur halus tanpa melampaui nilainya (Hermite monoton), berputar
export const kunci = (K, u) => { const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > u) i--; const at = (j) => K[(j + n) % n], tt = (j) => at(j)[0] + Math.floor(j / n), x = u < K[0][0] ? u + 1 : u; if (u < K[0][0]) i = n - 1; const t0 = tt(i), t1 = tt(i + 1), h = t1 - t0, w = (x - t0) / h, sl = (j, k) => (at(j + 1)[k] - at(j)[k]) / (tt(j + 1) - tt(j)), m = (j, k) => { const p = sl(j - 1, k), q = sl(j, k); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }, a = w * w * (3 - 2 * w), out = []; for (let k = 1; k < K[0].length; k++) { const p0 = at(i)[k], p1 = at(i + 1)[k], b = w * (1 - w) * (1 - w) * h, c = w * w * (w - 1) * h; out.push(p0 + (p1 - p0) * a + m(i, k) * b + m(i + 1, k) * c); } return out; };
// menanam: [saat, titik jepit x, y, z, memegang bibit, condong]; bibit tertancap di BENAM
const BENAM = [-0.06, 0.195, 0.445], TANAM = [[0, 0.06, 0.38, 0.47, 1, 1.2], [0.1, 0.05, 0.37, 0.47, 1, 1.2], [0.3, -0.03, 0.27, 0.46, 1, 1.32], [0.44, ...BENAM, 1, 1.44], [0.56, -0.06, 0.19, 0.445, 1, 1.45], [0.64, -0.09, 0.23, 0.44, 1, 1.4], [0.78, -0.04, 0.31, 0.45, 0, 1.28], [0.92, 0.05, 0.37, 0.47, 0, 1.2]];
// mencangkul: [saat, pangkal gagang x, y, z, sudut gagang (rad, 0 = lurus ke depan, 1,57 = tegak), miring ke kanan, jarak tangan kanan dari pangkal, condong, lengkung punggung, tekuk lutut, geser badan, kepala, putar badan]
const MACUL = [
  [0, 0.056, 0.844, 0.088, -0.84, -0.05, 0.296, 0.622, 0.419, 0.182, 0.006, 0.1, 0.121],
  [0.12, 0.047, 0.887, 0.101, -0.288, -0.08, 0.344, 0.485, 0.364, 0.128, -0.002, 0.12, 0.122],
  [0.24, 0.046, 1.018, 0.261, 0.617, -0.14, 0.352, 0.244, 0.206, 0.087, 0, 0.1, 0.036],
  [0.35, 0.037, 1.193, 0.348, 1.363, -0.22, 0.352, 0.057, 0.057, 0.034, 0.012, 0.08, -0.073],
  [0.42, 0.039, 1.198, 0.357, 1.52, -0.25, 0.359, -0.021, -0.012, 0.031, 0.009, 0.08, -0.142],
  [0.47, 0.041, 1.153, 0.365, 1.441, -0.24, 0.368, 0.049, 0.043, 0.034, 0.012, 0.1, -0.104],
  [0.52, 0.048, 1.038, 0.304, 0.709, -0.14, 0.358, 0.294, 0.242, 0.133, 0.004, 0.12, 0.041],
  [0.57, 0.048, 0.83, 0.104, -0.384, -0.06, 0.35, 0.564, 0.429, 0.2, 0.006, 0.12, 0.13],
  [0.6, 0.05, 0.781, 0.053, -0.794, -0.04, 0.324, 0.699, 0.484, 0.249, 0.012, 0.1, 0.167],
  [0.66, 0.05, 0.776, 0.055, -0.8, -0.04, 0.322, 0.71, 0.488, 0.255, 0.01, 0.1, 0.168],
  [0.78, 0.05, 0.902, 0.128, -0.96, -0.04, 0.31, 0.64, 0.47, 0.21, 0.004, 0.1, 0.155],
  [0.9, 0.052, 0.885, 0.098, -0.9, -0.04, 0.3, 0.62, 0.44, 0.19, 0.004, 0.1, 0.135],
];
// satu pose mencangkul dari nilai MACUL (tanpa saatnya)
export function ayunMacul(b, p, [ax, ay, az, sd, mr, g, L, len, jk, gz, kp, py]) {
  const d = V(mr, Math.sin(sd), Math.cos(sd)).normalize(), a = V(ax, ay, az), e = a.clone().addScaledVector(d, 1.04);
  poseDiam(b, 0.25, { ...p, L, lentur: len, jongkok: jk, gz, py, kpl: [kp, 0.05 - py * 0.6, 0], tapak: [[-0.17, 0, -0.17, 0, -0.42, [-0.25, 0.1, 1]], [0.15, 0, 0.25, 0, 0.12, [0.12, 0.1, 1]]] });
  genggamAlat(b, 1, a, e, 0.09, V(0.95, -0.55, -0.35), 0.0165, 0.3);
  // tangan kanan meluncur di gagang: sejauh yang diminta, tetapi sikunya tetap sedikit menekuk
  for (let l = g; l > 0.19; l -= 0.01) { genggamAlat(b, 0, a, e, l, V(-0.95, -0.6, -0.3), 0.0165, 0.38); if (b.arms[0][0].position.distanceTo(b.end) < (b.UA + b.FA) * 0.965) break; }
  pasang(b, 'pacul', a, e);
}
// tanah yang sedang digarap: gundukan lumpur di depan kaki dan cipratan saat mata cangkul menghantam
function garapan(b, u) {
  taruh(b, 'galian', 0, 0, 0.72); const t = (u - 0.585) * 2.5; // detik sejak hantaman
  if (t > 0 && t < 0.42) { const r = 0.35 + t * 2.1; taruh(b, 'ciprat', 0, 0.02 + 1.5 * t - 4.2 * t * t, 0.86); b.bd.ciprat.scale(new THREE.Vector3(r, 0.5 + t * 1.4, r)); } else { taruh(b, 'ciprat', 0, 0, 0.86); b.bd.ciprat.scale(new THREE.Vector3(1e-3, 1e-3, 1e-3)); }
}
// tangan menjepit tepat di titik T (ruang badan)
export const jepitKe = (b, i, T, el, f) => { const p = V(...T), t = V(...T); for (let n = 0; n < 4; n++) { raih(b, i, { p: p.toArray(), d: 1, el, f, gm: b.cubit }); b.kulitkan(0); p.add(t).sub(b.titikJepit(i)); } return b.titikJepit(i); };
// benda diletakkan supaya titik h (ruang benda) berada di T, dengan putaran r
export const gantungkan = (b, k, T, h, r) => { const m = ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeRotationFromEuler(r), o = V(...h).applyMatrix4(m); m.setPosition(T.x - o.x, T.y - o.y, T.z - o.z); return m; };
const GB = [0, 0.052, -0.02]; export const EU = (x, y = 0, z = 0) => new THREE.Euler(x, y, z, 'YXZ');
// menuang dari gembor: tangan kanan menggenggam pegangannya
const pegangGembor = (b, G, rx, ry) => { const m = gantungkan(b, 'gembor', G, GB, EU(rx, ry)); b.pegang(0, G, V(0, 0, 1).transformDirection(m), V(-0.75, -0.5, -0.5), 0.04, 0.0125, V(0, -1, 0)); return m; };
// saat menuang yang digenggam bagian belakang pegangannya: batangnya hampir tegak, jempol di atas, lengan bawah mendatar
const tuangGembor = (b, G, rx, ry) => { const m = gantungkan(b, 'gembor', G, [0, -0.03, -0.113], EU(rx, ry)); b.genggamBatang(0, G, V(0, 0.97, 0.22).transformDirection(m), V(-0.8, -0.7, -0.5), 0.0115); return m; };
// kaleng gulungan benang digenggam tangan kiri
const kaleng = (b, G) => { const X = V(-0.35, 0.9, 0.25).normalize(); b.pegang(1, G, X, V(0.8, -0.8, -0.3), 0.1, 0.0395); const z = V(0, 0, 1).addScaledVector(X, -X.z).normalize(); ((b.bd ||= {}).kaleng ||= new THREE.Matrix4()).makeBasis(X, V().crossVectors(z, X), z).setPosition(G); };
// mulut, di ruang badan
// menjemur: [saat, tinggi tangan, jauhnya, separuh jarak kedua tangan, geser x, condong, lengkung, angguk, toleh, ayunan kain, miring badan]
const JEMUR = [[0, 1.3, 0.4, 0.2, 0, 0.05, 0.14, 0.22, 0, 0, 0], [0.07, 1.36, 0.4, 0.215, 0, 0.02, 0.1, 0.2, 0, 0.25, 0], [0.1, 1.2, 0.43, 0.23, 0, 0.08, 0.2, 0.26, 0, -0.55, 0], [0.14, 1.26, 0.42, 0.225, 0, 0.06, 0.16, 0.24, 0.02, 0.18, 0], [0.18, 1.37, 0.4, 0.22, 0, 0.02, 0.1, 0.2, 0.02, 0.22, 0], [0.21, 1.21, 0.43, 0.232, 0, 0.08, 0.2, 0.26, 0, -0.5, 0], [0.26, 1.27, 0.42, 0.225, 0, 0.05, 0.14, 0.2, 0, 0.1, 0],
  [0.38, 1.6, 0.42, 0.21, 0, -0.02, 0.02, -0.22, 0, 0.06, 0], [0.43, 1.615, 0.44, 0.205, 0, 0, 0.03, -0.2, 0, 0, 0], [0.52, 1.61, 0.44, 0.22, -0.035, 0, 0.03, -0.18, -0.3, 0.01, -0.06], [0.58, 1.612, 0.44, 0.222, -0.03, 0, 0.03, -0.18, -0.28, 0, -0.05], [0.68, 1.61, 0.44, 0.222, 0.035, 0, 0.03, -0.18, 0.3, -0.01, 0.06], [0.76, 1.612, 0.44, 0.22, 0.03, 0, 0.03, -0.18, 0.26, 0, 0.05], [0.84, 1.6, 0.43, 0.21, 0, -0.01, 0.03, -0.14, 0.02, 0.03, 0], [0.95, 1.34, 0.4, 0.2, 0, 0.04, 0.12, 0.18, 0, 0.1, 0]];
// minum kopi: [saat, cangkir 0 di pangkuan .. 1 di bibir, miring cangkir, condong, lengkung, angguk, toleh, miring kepala]. Diangkat, ditiup, diteguk, diturunkan, lalu menikmati sambil menoleh
const NGOPI = [[0, 0, 0, 0.02, 0.4, 0.1, 0.1, 0], [0.1, 0.02, 0, 0.03, 0.4, 0.14, -0.05, 0], [0.16, 0.1, 0.02, 0.04, 0.4, 0.2, -0.06, 0], [0.27, 0.78, 0.04, 0.05, 0.38, 0.16, 0, 0], [0.33, 0.82, 0.04, 0.07, 0.4, 0.2, 0.01, 0.01], [0.38, 0.8, 0.04, 0.06, 0.39, 0.18, 0, 0], [0.43, 1, 0.2, 0.04, 0.36, 0.08, 0, 0], [0.48, 1, 0.5, 0.01, 0.32, -0.04, 0, 0], [0.53, 1, 0.58, 0, 0.31, -0.08, 0, 0], [0.57, 1, 0.25, 0.02, 0.34, 0.02, 0, 0], [0.64, 0.6, 0.05, 0.02, 0.37, 0.06, 0.02, 0], [0.73, 0.06, 0, 0.0, 0.38, 0.0, 0.2, 0.03], [0.8, 0.0, 0, 0.0, 0.38, -0.02, 0.42, 0.05], [0.88, 0.02, 0, 0.01, 0.39, 0.03, 0.38, 0.02]];
// menarik dan mengulur benang layang-layang: [saat, tinggi tangan kanan (bagian tinggi bahu), jauhnya, condong, toleh, angguk, lutut]
const LAYANG = [[0, 0.99, 0.33, -0.03, 0.06, -0.42, 0], [0.06, 0.985, 0.33, -0.03, 0.07, -0.43, 0], [0.1, 0.82, 0.2, -0.08, 0.08, -0.45, 0.06], [0.17, 0.95, 0.31, -0.05, 0.08, -0.44, 0.02], [0.21, 0.8, 0.19, -0.09, 0.07, -0.46, 0.07], [0.3, 0.94, 0.3, -0.05, 0.02, -0.44, 0.02], [0.5, 1.05, 0.36, -0.01, -0.08, -0.4, 0], [0.62, 1.06, 0.37, -0.01, -0.12, -0.38, 0], [0.67, 0.84, 0.2, -0.09, -0.11, -0.43, 0.06], [0.76, 0.93, 0.29, -0.05, -0.06, -0.43, 0.02], [0.9, 0.98, 0.33, -0.03, 0.02, -0.41, 0]];
// kentongan: saat-saat kena (bagian putaran): tok tok ... tok tok tok
export const TOK = [0.08, 0.2, 0.44, 0.53, 0.62];
// senam: [saat, tangan kanan x y z, tangan kiri x y z (y terhadap bahu), geser pinggul, lutut, putar badan]
const SENAM = [[0, 0.12, 0.43, 0.05, 0.12, 0.43, 0.05, 0.055, 0.0, 0], [0.06, 0.13, 0.42, 0.05, 0.13, 0.42, 0.05, 0.05, 0.05, 0], [0.19, 0.46, 0.02, 0.06, 0.46, 0.02, 0.06, 0.0, 0.1, 0], [0.25, 0.47, 0.03, 0.05, 0.47, 0.03, 0.05, -0.03, 0.04, 0], [0.31, 0.44, 0.0, 0.1, 0.44, 0.0, 0.1, -0.05, 0.08, -0.05], [0.44, -0.05, -0.12, 0.32, 0.03, -0.17, 0.36, -0.055, 0.03, -0.16], [0.5, -0.06, -0.12, 0.33, 0.02, -0.17, 0.36, -0.05, 0.07, -0.14], [0.63, 0.46, 0.02, 0.06, 0.46, 0.02, 0.06, 0.0, 0.1, 0], [0.69, 0.47, 0.03, 0.05, 0.47, 0.03, 0.05, 0.03, 0.04, 0.04], [0.76, 0.42, 0.06, 0.07, 0.42, 0.06, 0.07, 0.05, 0.08, 0.04], [0.94, 0.13, 0.42, 0.05, 0.13, 0.42, 0.05, 0.055, 0.04, 0]];
const mulut = (b, y = 0, z = 0) => { const q = b.head.quaternion, k = b.kaki; return V(0, (-0.052 + y) * k, (0.108 + z) * k).applyQuaternion(q).add(b.head.position); };
// mengaduk: [saat, pangkal x, y, z, sudut gagang, miring, jarak tangan kiri, condong, lengkung, tekuk lutut, geser, kepala, putar badan, putar daun]
const ADUK = [
  [0, -0.44, 0.866, 0.077, -0.899, 0.441, 0.512, 0.446, 0.337, 0.381, -0.057, 0.15, -0.771, 0],
  [0.1, -0.302, 0.616, -0.02, -0.559, 0.349, 0.515, 0.783, 0.432, 0.321, 0.063, 0.15, -0.674, 0],
  [0.2, -0.275, 0.545, 0.084, -0.475, 0.335, 0.534, 0.83, 0.489, 0.393, 0.037, 0.15, -0.735, 0],
  [0.27, -0.285, 0.535, 0.066, -0.392, 0.316, 0.554, 0.842, 0.428, 0.363, 0.058, 0.15, -0.685, 0],
  [0.36, -0.26, 0.663, -0.029, -0.221, 0.249, 0.564, 0.552, 0.318, 0.252, 0.032, 0.15, -0.582, 0.1],
  [0.44, -0.275, 0.718, -0.052, -0.217, 0.24, 0.567, 0.47, 0.312, 0.235, 0.013, 0.15, -0.526, 0.7],
  [0.52, -0.22, 0.769, 0.024, -0.297, 0.186, 0.567, 0.485, 0.327, 0.267, -0.057, 0.15, -0.655, 1.5],
  [0.6, -0.274, 0.728, -0.061, -0.319, 0.23, 0.565, 0.518, 0.325, 0.233, 0.016, 0.15, -0.571, 0.8],
  [0.68, -0.276, 0.73, -0.072, -0.444, 0.292, 0.525, 0.605, 0.328, 0.218, 0.073, 0.15, -0.544, 0.1],
  [0.74, -0.333, 0.895, 0.227, -0.833, 0.355, 0.514, 0.579, 0.388, 0.401, -0.076, 0.15, -0.747, 0],
  [0.8, -0.338, 0.895, 0.243, -0.866, 0.348, 0.514, 0.626, 0.397, 0.391, -0.075, 0.15, -0.741, 0],
  [0.9, -0.325, 0.936, 0.203, -0.945, 0.336, 0.508, 0.527, 0.38, 0.367, -0.102, 0.15, -0.75, 0]];
export function ayunAduk(b, p, [ax, ay, az, sd, mr, g, L, len, jk, gz, kp, py, ro]) {
  const d = V(mr, Math.sin(sd), Math.cos(sd)).normalize(), a = V(ax, ay, az), e = a.clone().addScaledVector(d, 1.14), x = V(1, 0, 0).addScaledVector(d, -d.x).normalize().applyAxisAngle(d, ro);
  poseDiam(b, 0.25, { ...p, L, lentur: len, jongkok: jk, gz, py, kpl: [kp, 0.05 - py * 0.6, 0], tapak: [[-0.17, 0, -0.18, 0, -0.4, [-0.25, 0.1, 1]], [0.16, 0, 0.2, 0, 0.12, [0.14, 0.1, 1]]] });
  pasang(b, 'sekop', a, e, x); b.pegang(0, a, x, V(-0.9, -0.35, -0.5), 0.1, 0.0145);
  for (let l = g; l > 0.3; l -= 0.01) { genggamAlat(b, 1, a, e, l, V(0.9, -0.75, -0.2), 0.0155, 0.36); if (b.arms[1][0].position.distanceTo(b.end) < (b.UA + b.FA) * 0.965) break; }
}
export const GIAT = {
  sapu: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 0.9, 0.12], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.25, 1.28, -0.32), e = V(-0.27, 0.16, 0.46); pegang(b, 0, a, e, 0.56, V(-0.6, -0.5, -0.6)); b.kulitkan(0); pasang(b, 'sapu', a, e); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.33, 0, 0.26), a = V(-0.27, 1.37, 0.2); pegang(b, 0, a, e, 0.34, V(-0.7, -0.7, -0.3)); b.kulitkan(0); pasang(b, 'sapu', a, e); },
    // empat sapuan ke kiri: ditekan cepat, diangkat sedikit, lalu kembali lebih pelan; tempatnya bergeser sedikit demi sedikit. Sesudahnya menegakkan badan sebentar sambil melihat hasilnya
    kerja(b, f, p) {
      const u = pecah(f, 'sapu'), a = Math.min(1, u / 0.82) * 4, n = Math.min(3, Math.floor(a)), t = u < 0.82 ? a - n : 1, mj = t < 0.42, x = mj ? -Math.cos(Math.PI * t / 0.42) : Math.cos(Math.PI * (t - 0.42) / 0.58), ak = mj ? 0 : Math.sin(Math.PI * (t - 0.42) / 0.58), r = naik(0.8, 0.87, u) - naik(0.93, 1, u), am = [1, 0.86, 1.08, 0.94][n], am2 = [0.86, 1.08, 0.94, 1][n], m = am + (am2 - am) * naik(0.42, 1, t), gs = Math.sin(u * 6.2832), nf = napas(u, 3);
      const q = x * m, w = mj ? Math.sin(Math.PI * t / 0.42) : 0; poseDiam(b, 0.25, { ...p, L: 0.26 - 0.12 * r + 0.03 * w, lentur: 0.34 - 0.16 * r, gx: 0.02 * q + 0.012 * gs, gz: 0.012 * w, tekuk: 0.25 * w, nap: nf, kpl: [0.24 - 0.2 * r, 0.16 - 0.14 * q + 0.35 * r * Math.sin((u - 0.8) * 31), 0.02 * q], py: -0.16 + 0.17 * q * (1 - r), pt: 0.1 * q * (1 - r), pz: -0.015 * q, lebar: 0.03 });
      const e = V(0.07 + 0.29 * q + 0.05 * gs, 0.012 + 0.06 * ak * (1 - r), 0.67 - 0.05 * w + 0.03 * Math.cos(u * 6.2832) - 0.13 * r), d = V(-0.14 - 0.135 * q - 0.05 * r, 1, -0.248 - 0.05 * r).normalize(), h = e.clone().addScaledVector(d, 1.38);
      genggamTegak(b, 0, h, e, 0.17, V(-0.9, -0.5 - 0.15 * q, -0.3), 0.0135); for (let l = 0.54; l > 0.36; l -= 0.02) { genggamTegak(b, 1, h, e, l, V(0.8, -0.7, -0.25), 0.0135); if (b.arms[1][0].position.distanceTo(b.end) < (b.UA + b.FA) * 0.965) break; } b.kulitkan(0); pasang(b, 'sapu', h, e);
    },
  },
  tanam: {
    jalan(b, f, p) { poseJalan(b, f / 16, p.rok ? { ...p, tg: [null, { p: [0.31, 0.84, 0.16], d: 1, el: [0.6, -0.6, -0.5], f: [0.9, 0.2, 0.2] }] } : { ...p, berat: [0, 1] }); hilang(b, 'bibit1'); gantungkan(b, 'bibit', b.tgn[1].position, [0, 0, 0], EU(1.35, 0.1)); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const G = V(0.17, 0.98, 0.3); b.pegang(1, G, V(-0.15, 0.95, 0.25).normalize(), V(0.7, -0.8, -0.3), 0.1, 0.021); b.kulitkan(0); hilang(b, 'bibit1'); gantungkan(b, 'bibit', G, [0, 0, 0], EU(0.25, 0, 0.15)); },
    // ambil dari ikatan di tangan kiri, tancapkan ke lumpur, lepas, lalu kembali
    kerja(b, f, p) {
      const u = pecah(f, 'tanam'), [x, y, z, pg, L] = kunci(TANAM, u), nf = napas(u, 1); poseDiam(b, 0.25, { ...p, L, lentur: 0.72 + 0.1 * (L - 1.3), jongkok: 0.36 + 0.05 * (L - 1.3), gx: -0.012 * Math.cos(u * 6.2832), pt: -0.05 + 0.09 * (x - 0), nap: nf, lebar: 0.08, kpl: [0.6 + 0.16 * (L - 1.3), -0.02 + 1.1 * (x - 0.02), 0], tapak: [[-0.2, 0, -0.1, 0, -0.3, [-0.3, 0.1, 1]], [0.2, 0, 0.1, 0, 0.3, [0.3, 0.1, 1]]] });
      const G = V(0.17, 0.35 - 0.09 * (L - 1.3), 0.46), X = V(-0.25, 0.9, 0.3).normalize(); b.pegang(1, G, X, V(0.9, 0.1, -0.5), 0.1, 0.021); const T = jepitKe(b, 0, [x, y, z], [-0.9, 0.35, -0.4], [-0.75, 0.1, 0.35]); gantungkan(b, 'bibit', G, [0, 0, 0], EU(0.3, 0, 0.25));
      if (pg > 0.5) gantungkan(b, 'bibit1', u > 0.44 ? V(...BENAM) : T, [0, 0.08, 0], EU(0.12, 0)); else hilang(b, 'bibit1');
    },
  },
  macul: {
    jalan(b, f, p) { hilang(b, 'galian', 'ciprat'); poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.2, 1.24, 0.24], d: 1, el: [-0.6, -0.9, 0], f: [-0.4, 0.8, 0.4] }, null] }); const y = 1.44 * b.C.R['upperarm01.L'].y / 1.404, a = V(-0.17, y - 0.12, 0.34), e = V(-0.16, y + 0.1, -0.66); genggamAlat(b, 0, a, e, 0.12, V(-0.6, -1, 0.1)); b.kulitkan(0); pasang(b, 'pacul', a, e, V(-1, 0, 0)); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.24, 0.03, 0.36), a = V(-0.22, 1.05, 0.28); pegang(b, 0, a, e, 0.03, V(-0.8, -0.5, -0.4), 0.017); b.kulitkan(0); pasang(b, 'pacul', a, e); garapan(b, 0); },
    // satu ayunan penuh: angkat, tahan sebentar di atas, hantam, lalu congkel tanahnya ke arah kaki. 32 bingkai supaya hantaman yang cepat tetap mulus
    kerja(b, f, p) { const u = pecah(f, 'macul'); ayunMacul(b, p, kunci(MACUL, u)); b.kulitkan(0); garapan(b, u); },
  },
  jemur: {
    jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'cucian'); }, diam(b, f, p) { poseDiam(b, f / 8, p); hilang(b, 'cucian'); },
    // kain dikibaskan dua kali di depan dada supaya tidak kusut, disampirkan ke tali, ditarik rata ke kiri dan ke kanan, lalu diturunkan dan dibetulkan lagi
    kerja(b, f, p) {
      const u = pecah(f, 'jemur'), [y, z, lb, gx, L, len, kp, ky, rx, sp] = kunci(JEMUR, u), nf = napas(u, 2), q = b.C.R['upperarm01.L'].y / 1.24, jg = naik(0.3, 0.42, u) - naik(0.86, 0.96, u); poseDiam(b, 0.25, { ...p, L, lentur: len, gx: 0.02 * goyang(u, 1) + gx * 0.35, gz: 0.1, sp: sp, nap: nf, kpl: [kp, ky, sp * 1.5], tapak: [[-0.12, 0, 0.07, 0.16 * jg, -0.12], [0.12, 0, 0.13, 0.16 * jg, 0.14]], gy: 0.02 * jg });
      const A = jepitKe(b, 0, [gx - lb, y * q + sp * 0.12, z], [-0.8, -0.8, -0.1], [-0.35, -0.2, -0.9]), B = jepitKe(b, 1, [gx + lb, y * q - sp * 0.12, z], [0.8, -0.8, -0.1], [0.35, -0.2, -0.9]); b.kulitkan(0); taruh(b, 'cucian', (A.x + B.x) / 2, (A.y + B.y) / 2 + 0.014, (A.z + B.z) / 2, 0.02 * goyang(u, 2), rx); const m = b.bd.cucian, sx = A.distanceTo(B) / 0.47; m.multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(B.y - A.y, B.x - A.x))).scale(new THREE.Vector3(sx, 1, 1));
    },
  },
  siram: {
    // dijinjing agak menjauh dari paha
    jalan(b, f, p) { const s = Math.sin(f / 16 * 6.2832); poseJalan(b, f / 16, p); hilang(b, 'airsiram'); pegangGembor(b, V(-0.375, 0.77, 0.05 + 0.05 * s), 0.02 + 0.05 * s, 0); b.kulitkan(0); },
    diam(b, f, p) { poseDiam(b, f / 8, p); hilang(b, 'airsiram'); pegangGembor(b, V(-0.375, 0.77, 0.06), 0.02, 0); b.kulitkan(0); },
    // dua kali menyapu petak bunga dari ujung ke ujung; kecepatannya tidak rata, dan gembornya makin miring saat airnya berkurang
    kerja(b, f, p) { const u = pecah(f, 'siram'), a = u * 12.5664 + 0.35 * Math.sin(u * 6.2832 + 0.6), s = Math.sin(a), c = Math.cos(a), nf = napas(u, 3); poseDiam(b, 0.25, { ...p, L: 0.12 + 0.02 * c, lentur: 0.22 + 0.02 * goyang(u, 1), gx: 0.035 * s, pz: -0.01 * s, pt: 0.05 * s, nap: nf, kpl: [0.34 + 0.03 * goyang(u, 2), 0.17 * Math.sin(a + 0.35), 0.03 * s], py: 0.12 * s }); const m = tuangGembor(b, V(-0.16 + 0.15 * s, 0.97 + 0.014 * c + 0.01 * goyang(u, 4), 0.33 + 0.03 * c), 0.55 + 0.05 * c + 0.05 * goyang(u, 0), 0.12 * s); b.kulitkan(0); const h = V(0, -0.045, 0.285).applyMatrix4(m); taruh(b, 'airsiram', h.x, h.y, h.z, 0.12 * s); },
  },
  ngopi: {
    jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'cangkir'); },
    diam(b, f) { duduk(b, f / 8); taruh(b, 'dingklik', 0, 0, -0.05); hilang(b, 'cangkir'); },
    // cangkir di pangkuan, diangkat, ditiup sebentar, bibirnya menyentuh mulut, diteguk dengan kepala sedikit menengadah, lalu diturunkan
    kerja(b, f, p) { const u = pecah(f, 'ngopi'), [w, t, L, len, kp, ky, kr] = kunci(NGOPI, u), nf = napas(u, 2), tl = p?.rok > 0.6 ? [0.17, 0.655, 0.25] : [0.17, 0.56, 0.27], gs = 0.012 * goyang(u, 3); duduk(b, 0, { L: L + 0.01 * nf, lentur: len, gx: 0.01 * goyang(u, 1), pz: 0.02 * goyang(u, 2), nap: nf, kpl: [kp + 0.01 * nf, ky, kr], tangan: [[-0.2, 0.7, 0.3], [tl[0], tl[1], tl[2] + gs]] }); const M = mulut(b), y = V(0, Math.cos(t), -Math.sin(t)), c = V(-0.13, 0.76 * b.kaki + 0.02, 0.36).lerp(M.addScaledVector(y, -0.036).add(V(0, 0, 0.036)), w); b.pegang(0, c, y, V(-0.8, -0.75 + 0.1 * w, -0.1), 0.12, 0.033); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); gantungkan(b, 'cangkir', c, [0, 0, 0], EU(-t, 0)); b.bd.cangkir.multiply(new THREE.Matrix4().makeRotationY(1.5)); },
  },
  layang: {
    // tangan kiri memegang kaleng gulungan, tangan kanan menarik dan mengulur benangnya
    jalan(b, f, p) { poseJalan(b, f / 16, p); kaleng(b, V(0.15, 0.62 * b.C.R['upperarm01.L'].y, 0.2)); b.kulitkan(0); },
    diam(b, f, p) { GIAT.layang.kerja(b, NK.layang * (0.58 + 0.03 * Math.sin(f / 8 * 6.2832)), p); },
    // dua sentakan pendek supaya layangannya naik, diulur pelan mengikuti angin, disentak sekali lagi; badan menahan dan mata tidak lepas dari langit
    kerja(b, f, p) { const u = pecah(f, 'layang'), [gy, gz, L, ky, kp, jk] = kunci(LAYANG, u), q = b.C.R['upperarm01.L'].y, nf = napas(u, 2); poseDiam(b, 0.25, { ...p, L, lentur: 0.02, tekuk: jk * 6, gx: 0.02 * goyang(u, 2), gz: 0.25 * (L + 0.04), pt: 0.6 * (L + 0.04) - 0.04, nap: nf, kpl: [kp, ky, 0.03 * goyang(u, 1)] }); const G = V(-0.03, q * gy, gz); b.pegang(0, G, V(0.02, 0.72, 0.69).normalize(), V(-0.9, -0.7, -0.2), 0.12, 0.0125); kaleng(b, V(0.13, q * (0.74 + 0.02 * (gy - 0.93)), 0.22)); b.kulitkan(0); },
  },
  senam: {
    jalan: (b, f, p) => poseJalan(b, f / 16, p), diam: (b, f, p) => poseDiam(b, f / 8, p),
    // tangan ke atas, ke samping, silang di depan, ke samping, sambil menimbang berat badan kiri-kanan; kaki yang bebas menyentuh tanah dengan ujungnya
    kerja(b, f, p) { const q = b.C.R['upperarm01.L'].y, u = pecah(f, 'senam'), [rx, ry, rz, lx, ly, lz, gx, jk, py] = kunci(SENAM, u), kr = Math.max(0, -gx / 0.055), kn = Math.max(0, gx / 0.055); poseDiam(b, 0.25, { ...p, gx, jongkok: jk, sp: -gx * 0.9, pz: gx * 0.3, pt: py, nap: napas(u, 2), kpl: [0.02 - 0.16 * (ry - 0.02), gx * 1.6, gx * 0.8], tapak: [[-0.19 - 0.02 * kn, 0.02 * kn, -0.03, 0.3 * kn, -0.16], [0.19 + 0.02 * kr, 0.02 * kr, 0.02, 0.3 * kr, 0.16]], tg: [{ p: [-rx + gx, q + ry, rz], d: 1, el: [-0.8, -0.5, -0.4], f: [-0.3, 0.6, -0.6] }, { p: [lx + gx, q + ly, lz], d: 1, el: [0.8, -0.5, -0.4], f: [0.3, 0.6, -0.6] }] }); },
  },
  mancing: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.24, 0.92, 0.1], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'dingklik'); const a = V(-0.25, 0.78, -0.22), e = V(-0.26, 1.7, 2.2); pegang(b, 0, a, e, 0.36, V(-0.5, -0.6, -0.6)); b.kulitkan(0); pasang(b, 'joran', a, e); },
    diam(b, f) { GIAT.mancing.kerja(b, NK.mancing * 0.03 * Math.sin(f / 8 * 6.2832), null); },
    // menunggu: ujung jorannya bergetar sedikit, sekali-sekali diangkat untuk merasakan umpan, lalu menoleh ke sekitar
    kerja(b, f, p) { const u = pecah(f, 'mancing'), ak = naik(0.4, 0.5, u) - naik(0.56, 0.7, u), lk = naik(0.74, 0.82, u) - naik(0.9, 0.98, u), nf = napas(u, 3); duduk(b, 0, { L: 0.1 - 0.05 * ak, lentur: 0.4 - 0.05 * ak, gx: 0.01 * goyang(u, 1), pz: 0.02 * goyang(u, 2), nap: nf, kpl: [0.16 - 0.12 * lk + 0.02 * nf, 0.06 * goyang(u, 3) + 0.5 * lk, 0.03 * goyang(u, 4)], tangan: [[-0.1, 0.72, 0.36], [0.14, 0.66, 0.3]] }); const a = V(0.01, 0.7 + 0.012 * ak, 0.2), e = V(-0.04 + 0.03 * goyang(u, 2, 2), 1.35 + 0.035 * goyang(u, 0, 2) + 0.42 * ak, 2.6 - 0.08 * ak); genggamAlat(b, 0, a, e, 0.19, V(-0.9, -0.6, -0.2), 0.0125); genggamAlat(b, 1, a, e, 0.05, V(0.9, -0.6, -0.2), 0.0125); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'joran', a, e); },
  },
  aduk: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.27, 0.86, 0.08], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'gumpal'); const a = V(-0.27, 1.02, -0.42), e = V(-0.28, 0.66, 0.72); genggamAlat(b, 0, a, e, 0.5, V(-0.5, -0.6, -0.6)); b.kulitkan(0); pasang(b, 'sekop', a, e); },
    diam(b, f, p) { poseDiam(b, f / 8, p); hilang(b, 'gumpal'); const e = V(-0.3, 0, 0.26), a = V(-0.25, 1.14, 0.22); pasang(b, 'sekop', a, e); b.pegang(0, a, V(1, 0, 0), V(-0.8, -0.6, -0.3), 0.1, 0.0145); b.kulitkan(0); },
    // sorong sekop ke bawah adukan, angkat, balikkan, tepuk, lalu tarik lagi. Adukannya benda diam di tanah (world/proyek.js), 0,98 m di depannya
    kerja(b, f, p) {
      const u = pecah(f, 'aduk'), K = kunci(ADUK, u); ayunAduk(b, p, K); b.kulitkan(0); const s = Math.min(1, Math.max(0, (u - 0.24) / 0.08)) * Math.min(1, Math.max(0, (0.66 - u) / 0.05)), jt = Math.max(0, u - 0.52) * 2.5, m = (b.bd.gumpal ||= new THREE.Matrix4()).copy(b.bd.sekop).multiply(new THREE.Matrix4().makeTranslation(0, -1.0, 0.004));
      if (jt > 0) m.elements[13] = Math.max(0.12, m.elements[13] - 4.9 * jt * jt); m.scale(V(1, 1, 1).multiplyScalar(Math.max(1e-3, s)));
    },
  },
  ronda: {
    jalan(b, f, p) { const s = Math.sin(f / 16 * 6.2832); poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.19, 1.02, 0.33], d: 1, el: [-0.6, -0.9, -0.2], f: [-0.6, 0.7, 0] }, null] }); hilang(b, 'kentongan', 'tabuh'); const g = V(-0.18, 1.05, 0.38), d = V(0.12 * s + 0.1, -0.22, 1).normalize(); b.pegang(0, g, d, V(-0.6, -0.9, -0.2), 0.1, 0.0155); b.kulitkan(0); pasang(b, 'senter', g, g.clone().sub(d)); },
    diam(b, f, p) { const [c, s] = S(f); poseDiam(b, f / 8, { ...p, kpl: [0.02, 0.4 * s, 0], tg: [{ p: [-0.19, 1.08, 0.33], d: 1, el: [-0.6, -0.9, -0.2], f: [-0.6, 0.7, 0] }, null] }); hilang(b, 'kentongan', 'tabuh'); const g = V(-0.17 + 0.03 * s, 1.1, 0.37), d = V(0.45 * s, -0.12 + 0.05 * c, 1).normalize(); b.pegang(0, g, d, V(-0.6, -0.9, -0.2), 0.1, 0.0155); b.kulitkan(0); pasang(b, 'senter', g, g.clone().sub(d)); },
    // memukul kentongan: dua ketukan, jeda, tiga ketukan, lalu mendengarkan sambil menoleh. Pemukulnya diangkat pelan, jatuh cepat, dan memantul; kentongannya ikut tersentak
    kerja(b, f, p) {
      const u = pecah(f, 'ronda'), ke = TOK.findIndex((t) => t > u - 1e-6), t1 = ke < 0 ? 1 + TOK[0] : TOK[ke], t0 = ke > 0 ? TOK[ke - 1] : ke < 0 ? TOK[4] : TOK[4] - 1, h0 = t1 - t0, x = (u - t0) / h0, tg = Math.min(1, 0.45 + h0 * 2.2), a = x < 0.62 ? tg * Math.sin(Math.PI / 2 * x / 0.62) : tg * (1 - ((x - 0.62) / 0.38) ** 2), q = Math.max(0, 1 - (u - t0) / 0.05), lk = naik(0.72, 0.8, u) - naik(0.92, 1, u), nf = napas(u, 2);
      poseDiam(b, 0.25, { ...p, L: 0.015 * q, gx: 0.015 * goyang(u, 1), pt: -0.05 * a, nap: nf, kpl: [0.16 - 0.14 * lk + 0.03 * q, 0.1 + 0.55 * lk, 0.05 * lk] }); hilang(b, 'senter'); const k = V(0.1, 1.12 - 0.006 * q, 0.36 + 0.006 * q), h = V(-0.05 - 0.13 * a, 1.17 + 0.05 * a, 0.42 - 0.02 * a), t = h.clone().add(V(0.86 - 0.3 * a, 0.0 + 0.55 * a, -0.12).normalize()); b.pegang(1, k.clone().add(V(0, 0.12, -0.0)), V(0, 1, 0), V(0.8, -0.8, -0.2), 0.1, 0.041); genggamAlat(b, 0, h, t.clone(), 0, V(-0.8, -0.8, -0.2), 0.0125); b.kulitkan(0); taruh(b, 'kentongan', k.x, k.y, k.z, -1.2, 0.02 * q); pasang(b, 'tabuh', h, t);
    },
  },
};
export function klipGiat(v, p) { const g = GIAT[v.giat], F = []; if (v.jaga) { for (let f = -24; f < NK[v.giat]; f++) F.push((b) => { g.kerja(b, Math.max(0, f), p); }); return F; } for (let f = 0; f < 16; f++) F.push((b) => { g.jalan(b, f, p); }); for (let f = 0; f < 8; f++) F.push((b) => { g.diam(b, f, p); }); for (let f = 0; f < (NK[v.giat] || 8); f++) F.push((b) => { g.kerja(b, f, p); }); return F; }
