// Orang tambahan (tubuh dari tools/karakter/warga2.py) dan orang yang sedang mengerjakan sesuatu: menyapu, menanam padi, mencangkul, menjemur, menyiram, ngopi, main, dan lainnya.
// Dipanggang sedikit demi sedikit sesudah game berjalan (muatTambahan di vehicles/models.js), jadi pembukaan game tidak bertambah lama.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { poseJalan, poseDiam, poseDuduk, raih } from './warga.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), RMB = ['badan', 'rambut'], HIJ = ['badan', 'hijab'], CAP = ['badan', 'rambut', 'caping'];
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
  g_sapu: { v: 0.95, asal: 'orang3', giat: 'sapu', laju: 0.55, benda: 'sapu', opsi: [[['ibu', HIJ, {}, { am: 0.74, ay: [0, 0.6], kaki: 0.14, pinggul: 1.4, lentur: 0.12 }, null, BHR]]] },
  g_tanam: { v: 0.8, asal: 'orang5', giat: 'tanam', laju: 0.4, benda: ['bibit', 'bibit1'], opsi: [[['petani', CAP, { sepatu: '#1e2723', kaus: '#232d28' }, { am: 0.8, ay: [0.8, 0.1], kaki: 0.2, lebar: 0.03, lentur: 0.2 }, null, BCG]]] },
  g_macul: { v: 0.95, asal: 'orang5', giat: 'macul', laju: 0.4, benda: ['pacul', 'galian', 'ciprat'], opsi: [[['petani', CAP, { sepatu: '#1e2723', kaus: '#232d28' }, { am: 0.86, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, L: 0.06, lentur: 0.18 }, null, BCG]]] },
  g_jemur: { v: 1.0, asal: 'orang1', giat: 'jemur', laju: 0.34, benda: 'cucian', opsi: [[['mbak', HIJ, { kulit: 'kuning' }, { am: 0.8, ay: [0.8, 0.8], kaki: 0.05, lebar: -0.02, pinggul: 1.7, lentur: 0.05 }, null, BH]]] },
  g_siram: { v: 0.95, asal: 'orang15', giat: 'siram', laju: 0.24, benda: ['gembor', 'airsiram'], opsi: [[['gemuk', RMB, { sepatu: '#3c3024' }, { ...JLN, am: 0.78, ay: [0, 0.75], berat: [1, 0], kaki: 0.26, lebar: 0.05, L: -0.04, pinggul: 1.3 }, null, BC]]] },
  g_ngopi: { v: 0.98, asal: 'orang2', giat: 'ngopi', laju: 0.13, benda: ['dingklik', 'cangkir'], opsi: [[['bapak', RMB, {}, { ...JLN, am: 0.8, kaki: 0.26, lebar: 0.02, L: -0.02 }, null, BC]]] },
  g_kakek: { v: 0.7, tua: 1, asal: 'orang13', giat: 'ngopi', laju: 0.11, benda: ['dingklik', 'cangkir'], opsi: [[['kakek', ['badan', 'rambut', 'peci'], { celana: '#3d4a3c', kepala: '#15161a', rambut: '#c9c6bf', sepatu: '#5c4636', kaus: '#4a3a2e' }, { am: 0.6, ay: [0.5, 0.5], tekuk: 0.1, kaki: 0.24, L: 0.08, lentur: 0.3, rok: 0.7 }, null, BKG]]] },
  g_bocah: { v: 1.3, anak: 1, lariGiat: 1, asal: 'orang4', opsi: [[['sd', RMB, { sepatu: '#4a3626' }, { ...JLN, am: 1.05, lompat: 0.03, kaki: 0.1, pinggul: 1.2, L: 0.05 }, null, BC]]] },
  g_layang: { v: 1.25, anak: 1, asal: 'g_bocah', giat: 'layang', laju: 0.5, benda: 'kaleng', opsi: [[['sd', RMB, { sepatu: '#4a3626' }, { ...JLN, am: 1.0, kaki: 0.1, pinggul: 1.2 }, null, BC]]] },
  g_senam: { v: 1.1, asal: 'orang3', giat: 'senam', laju: 0.26, opsi: [[['mbak', HIJ, { kulit: 'kuning', sepatu: '#e8e8e2' }, { ...JLN, am: 0.86, kaki: 0.06, pinggul: 1.6 }, null, BH]]] },
  g_mancing: { v: 1.0, asal: 'orang0', giat: 'mancing', laju: 0.12, benda: ['dingklik', 'joran'], opsi: [[['pria', CAP.slice(0, 2), { sepatu: '#3c3024' }, { ...JLN, am: 0.9, ay: [0, 0.8] }, null, BC]]] },
  g_aduk: { v: 1.05, asal: 'orang18', giat: 'aduk', laju: 0.4, benda: ['sekop', 'adukan', 'gumpal', 'proyek'], opsi: [[['pria', RMB, { kulit: 'gelap', sepatu: '#2b2620', kaus: '#2f2a24' }, { ...JLN, am: 0.9, ay: [0, 0.8], kaki: 0.2, lebar: 0.02, lentur: 0.14 }, null, BCG]]] },
  g_ronda: { v: 0.92, asal: 'orang0', giat: 'ronda', laju: 0.4, benda: ['senter', 'kentongan', 'tabuh'], opsi: [[['pria', RMB, { sepatu: '#3c3024' }, { ...JLN, am: 0.82, ay: [0, 0.7], kaki: 0.16 }, null, BC]]] },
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
  // tempat mengaduk: tripleks, adukan basah dengan lekuk di tengah, dan ember di sampingnya. Asalnya di tengah adukan
  adukan: () => { const u = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }, bg = (x, z) => 0.5 * Math.sin(x * 31 + 1.3 * Math.sin(z * 23)) * Math.sin(z * 37 + 0.7) + 0.32 * Math.sin(x * 67 + z * 41) + 0.22 * Math.sin(x * 23 - z * 83 + 2), g = new Geo().s('wood', 0x8a7658, 0.9).box(0.02, -0.012, 0.03, 1.24, 0.024, 0.98), n = 34, RR = [[0.5, 0.0], [0.49, 0.022], [0.46, 0.045], [0.42, 0.068], [0.37, 0.088], [0.32, 0.1], [0.26, 0.1], [0.2, 0.086], [0.14, 0.066], [0.08, 0.052], [0.02, 0.048]]; g.s('white', 0x5a5853, 0.62).loft(RR.map(([r, y], k) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = 1 + 0.1 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 5 + 0.6) + 0.035 * Math.sin(a * 11 + k * 0.5), x = Math.cos(a) * r * q * 1.06, z = Math.sin(a) * r * q * 0.8, t = Math.min(1, k / 3); return [x, Math.max(0.001, y * (1 + 0.28 * Math.sin(a - 0.6)) + t * 0.021 * bg(x, z)), z]; })), { capA: false }); for (let i = 0; i < 26; i++) { const a = i * 2.4 + 0.4, q = 0.62 + 0.5 * u(i + 7), s = 0.012 + 0.022 * u(i + 31); g.s('white', [0x5e5c57, 0x514f4b, 0x66635d][i % 3], 0.66).push(Math.cos(a) * q * 0.5, 0.004 + 0.075 * Math.max(0, 1.08 - q), Math.sin(a) * q * 0.4, u(i) * 6, u(i + 3) * 3, 0).ball(0, 0, 0, s * 1.4, s * 0.7, s, 5, 4).pop(); } g.s('white', 0x23262a, 0.7).push(-0.60, 0, 0.36).cyl([0, 0, 0], [0, 0.25, 0], 0.105, 0.14, 14).s('white', 0x4c5458, 0.12).cyl([0, 0.2, 0], [0, 0.204, 0], 0.132, 0.132, 14).pop(); return g; },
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
const pasang = (b, k, a, e, x = null) => { _y.subVectors(a, e).normalize(); (x ? _x.copy(x) : _x.set(1, 0, 0)).addScaledVector(_y, -_x.dot(_y)).normalize(); _z.crossVectors(_x, _y); ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeBasis(_x, _y, _z).setPosition(a); }, taruh = (b, k, x, y, z, ry = 0, rx = 0) => { ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z); }, hilang = (b, ...K) => { b.bd ||= {}; for (const k of K) b.bd[k] = null; };
export const letak2 = (b, k, M) => M.copy(b.bd?.[k] || NOL);
// tangan menggenggam batang a-e pada jarak l dari a
const pegang = (b, i, a, e, l, pole, r = 0.0125, sr = 0.2) => { const d = V().subVectors(e, a).normalize(), p = a.clone().addScaledVector(d, l); b.pegang(i, p, d.multiplyScalar(-1), pole, sr, r); };
// menggenggam seperti kapak: jempol ke arah mata alat (ujung e), bukan ke pangkalnya
const genggamAlat = (b, i, a, e, l, pole, r = 0.0165, sr = 0.2) => { const d = V().subVectors(e, a).normalize(); b.pegang(i, a.clone().addScaledVector(d, l), d, pole, sr, r); };
const S = (f, n = 8) => { const a = f / n * 6.2832; return [Math.cos(a), Math.sin(a)]; };
// daftar titik berputar yang dilebur halus
const urut = (L, f) => { const n = L.length, x = f / 8 * n, i = Math.floor(x) % n, u = x - Math.floor(x), k = u * u * (3 - 2 * u); return L[i].map((v, j) => v + (L[(i + 1) % n][j] - v) * k); };
// posisi duduk di dingklik
const DDK = { hip: [0, 0.505, -0.02], L: 0.02, lentur: 0.4, kaki: [[-0.15, 0.082, 0.33], [0.15, 0.082, 0.36]], buka: 0.42, ft: 0, siku: 0.5 };
const duduk = (b, t, o = {}) => { const k = b.kaki, w = Math.sin(t * 6.2832); poseDuduk(b, { ...DDK, hip: [0, 0.43 + 0.085 * k, -0.02], tangan: [[-0.17, 0.56, 0.27], [0.17, 0.56, 0.27]], angguk: 0.06 + 0.03 * w, look: 0.35 * Math.sin(t * 6.2832 + 0.8), ...o }); };
// [berjalan (f 0..15), menunggu (0..7), bekerja (0..7)] tiap pekerjaan
// banyaknya bingkai pekerjaan (kelipatan 8); yang tidak disebut 8
export const NK = { macul: 32, aduk: 32, tanam: 16 };
// titik kunci [saat 0..1, nilai...] dilebur halus tanpa melampaui nilainya (Hermite monoton), berputar
const kunci = (K, u) => { const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > u) i--; const at = (j) => K[(j + n) % n], tt = (j) => at(j)[0] + Math.floor(j / n), x = u < K[0][0] ? u + 1 : u; if (u < K[0][0]) i = n - 1; const t0 = tt(i), t1 = tt(i + 1), h = t1 - t0, w = (x - t0) / h, sl = (j, k) => (at(j + 1)[k] - at(j)[k]) / (tt(j + 1) - tt(j)), m = (j, k) => { const p = sl(j - 1, k), q = sl(j, k); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }, a = w * w * (3 - 2 * w), out = []; for (let k = 1; k < K[0].length; k++) { const p0 = at(i)[k], p1 = at(i + 1)[k], b = w * (1 - w) * (1 - w) * h, c = w * w * (w - 1) * h; out.push(p0 + (p1 - p0) * a + m(i, k) * b + m(i + 1, k) * c); } return out; };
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
const jepitKe = (b, i, T, el, f) => { const p = V(...T), t = V(...T); for (let n = 0; n < 4; n++) { raih(b, i, { p: p.toArray(), d: 1, el, f, gm: b.cubit }); b.kulitkan(0); p.add(t).sub(b.titikJepit(i)); } return b.titikJepit(i); };
// benda diletakkan supaya titik h (ruang benda) berada di T, dengan putaran r
const gantungkan = (b, k, T, h, r) => { const m = ((b.bd ||= {})[k] ||= new THREE.Matrix4()).makeRotationFromEuler(r), o = V(...h).applyMatrix4(m); m.setPosition(T.x - o.x, T.y - o.y, T.z - o.z); return m; };
const GB = [0, 0.052, -0.02], EU = (x, y = 0, z = 0) => new THREE.Euler(x, y, z, 'YXZ');
// menuang dari gembor: tangan kanan menggenggam pegangannya
const pegangGembor = (b, G, rx, ry) => { const m = gantungkan(b, 'gembor', G, GB, EU(rx, ry)); b.pegang(0, G, V(0, 0, 1).transformDirection(m), V(-0.7, -0.7, -0.4), 0.12, 0.0125); return m; };
// kaleng gulungan benang digenggam tangan kiri
const kaleng = (b, G) => { const X = V(-0.35, 0.9, 0.25).normalize(); b.pegang(1, G, X, V(0.8, -0.8, -0.3), 0.1, 0.0395); const z = V(0, 0, 1).addScaledVector(X, -X.z).normalize(); ((b.bd ||= {}).kaleng ||= new THREE.Matrix4()).makeBasis(X, V().crossVectors(z, X), z).setPosition(G); };
// mulut, di ruang badan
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
const GIAT = {
  sapu: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 0.9, 0.12], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.25, 1.28, -0.32), e = V(-0.27, 0.16, 0.46); pegang(b, 0, a, e, 0.56, V(-0.6, -0.5, -0.6)); b.kulitkan(0); pasang(b, 'sapu', a, e); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.33, 0, 0.26), a = V(-0.27, 1.37, 0.2); pegang(b, 0, a, e, 0.34, V(-0.7, -0.7, -0.3)); b.kulitkan(0); pasang(b, 'sapu', a, e); },
    kerja(b, f, p) { const [c, s] = S(f); poseDiam(b, f / 8, { ...p, L: 0.27, lentur: 0.36, kpl: [0.2, 0.12 - 0.1 * s, 0], py: 0.26 * s - 0.16, lebar: 0.03 }); const e = V(0.07 + 0.29 * s, 0.015 + 0.05 * Math.max(0, c), 0.72 - 0.05 * c), a = e.clone().addScaledVector(V(-0.14 - 0.135 * s, 1, -0.248).normalize(), 1.38); pegang(b, 0, a, e, 0.17, V(-0.9, -0.5, -0.3)); for (let l = 0.54; l > 0.36; l -= 0.02) { pegang(b, 1, a, e, l, V(0.8, -0.7, -0.25)); if (b.arms[1][0].position.distanceTo(b.end) < (b.UA + b.FA) * 0.965) break; } b.kulitkan(0); pasang(b, 'sapu', a, e); },
  },
  tanam: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, berat: [0, 1] }); hilang(b, 'bibit1'); gantungkan(b, 'bibit', b.tgn[1].position, [0, 0, 0], EU(1.35, 0.1)); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const G = V(0.17, 0.98, 0.3); b.pegang(1, G, V(-0.15, 0.95, 0.25).normalize(), V(0.7, -0.8, -0.3), 0.1, 0.021); b.kulitkan(0); hilang(b, 'bibit1'); gantungkan(b, 'bibit', G, [0, 0, 0], EU(0.25, 0, 0.15)); },
    // ambil dari ikatan di tangan kiri, tancapkan ke lumpur, lepas, lalu kembali
    kerja(b, f, p) {
      const u = f / NK.tanam, [x, y, z, pg, L] = kunci(TANAM, u); poseDiam(b, 0.25, { ...p, L, lentur: 0.72, jongkok: 0.36, lebar: 0.08, kpl: [0.62, -0.08, 0], tapak: [[-0.2, 0, -0.1, 0, -0.3, [-0.3, 0.1, 1]], [0.2, 0, 0.1, 0, 0.3, [0.3, 0.1, 1]]] });
      const G = V(0.17, 0.33, 0.46), X = V(-0.25, 0.9, 0.3).normalize(); b.pegang(1, G, X, V(0.9, 0.1, -0.5), 0.1, 0.021); const T = jepitKe(b, 0, [x, y, z], [-0.9, 0.35, -0.4], [-0.75, 0.1, 0.35]); gantungkan(b, 'bibit', G, [0, 0, 0], EU(0.3, 0, 0.25));
      if (pg > 0.5) gantungkan(b, 'bibit1', u > 0.44 ? V(...BENAM) : T, [0, 0.08, 0], EU(0.12, 0)); else hilang(b, 'bibit1');
    },
  },
  macul: {
    jalan(b, f, p) { hilang(b, 'galian', 'ciprat'); poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.2, 1.24, 0.24], d: 1, el: [-0.6, -0.9, 0], f: [-0.4, 0.8, 0.4] }, null] }); const y = 1.44 * b.C.R['upperarm01.L'].y / 1.404, a = V(-0.17, y - 0.12, 0.34), e = V(-0.16, y + 0.1, -0.66); genggamAlat(b, 0, a, e, 0.12, V(-0.6, -1, 0.1)); b.kulitkan(0); pasang(b, 'pacul', a, e, V(-1, 0, 0)); },
    diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.24, 0.03, 0.36), a = V(-0.22, 1.05, 0.28); pegang(b, 0, a, e, 0.03, V(-0.8, -0.5, -0.4), 0.017); b.kulitkan(0); pasang(b, 'pacul', a, e); garapan(b, 0); },
    // satu ayunan penuh: angkat, tahan sebentar di atas, hantam, lalu congkel tanahnya ke arah kaki. 32 bingkai supaya hantaman yang cepat tetap mulus
    kerja(b, f, p) { const u = f / NK.macul; ayunMacul(b, p, kunci(MACUL, u)); b.kulitkan(0); garapan(b, u); },
  },
  jemur: {
    jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'cucian'); }, diam(b, f, p) { poseDiam(b, f / 8, p); hilang(b, 'cucian'); },
    kerja(b, f, p) { const [c, s] = S(f); poseDiam(b, f / 8, { ...p, kpl: [-0.16, 0.1 * s, 0], L: 0.03 }); const A = jepitKe(b, 0, [-0.215 + 0.025 * s, 1.645 + 0.01 * c, 0.465], [-0.8, -0.8, -0.1], [-0.35, -0.2, -0.9]), B = jepitKe(b, 1, [0.215 + 0.02 * c, 1.645 + 0.01 * s, 0.465], [0.8, -0.8, -0.1], [0.35, -0.2, -0.9]); taruh(b, 'cucian', (A.x + B.x) / 2, (A.y + B.y) / 2 + 0.014, (A.z + B.z) / 2, 0.03 * s, 0.04 * c - 0.02); },
  },
  siram: {
    jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'airsiram'); gantungkan(b, 'gembor', b.tgn[0].position, GB, EU(0.03)); },
    diam(b, f, p) { poseDiam(b, f / 8, { ...p, berat: [1, 0] }); hilang(b, 'airsiram'); gantungkan(b, 'gembor', b.tgn[0].position, GB, EU(0.03)); },
    kerja(b, f, p) { const [c, s] = S(f); poseDiam(b, f / 8, { ...p, L: 0.12, lentur: 0.22, kpl: [0.34, 0.15 * s, 0], py: 0.12 * s }); const m = pegangGembor(b, V(-0.14 + 0.14 * s, 0.96 + 0.012 * c, 0.43 + 0.03 * c), 0.56 + 0.05 * c, 0.12 * s); b.kulitkan(0); const h = V(0, -0.045, 0.285).applyMatrix4(m); taruh(b, 'airsiram', h.x, h.y, h.z, 0.12 * s); },
  },
  ngopi: {
    jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'cangkir'); },
    diam(b, f) { duduk(b, f / 8); taruh(b, 'dingklik', 0, 0, -0.05); hilang(b, 'cangkir'); },
    // cangkir di pangkuan, diangkat sampai bibirnya menyentuh mulut, diteguk, lalu diturunkan
    kerja(b, f, p) { const [w, t] = urut([[0, 0], [0.02, 0], [0.55, 0.04], [1, 0.42], [1, 0.62], [0.5, 0.05]], f), tl = p?.rok > 0.6 ? [0.17, 0.655, 0.25] : [0.17, 0.56, 0.27]; duduk(b, f / 8, { tangan: [[-0.2, 0.7, 0.3], tl], angguk: 0.1 - t * 0.2, look: 0.3 * (1 - w) * Math.sin(f / 8 * 6.2832) }); const M = mulut(b), y = V(0, Math.cos(t), -Math.sin(t)), c = V(-0.13, 0.76 * b.kaki + 0.02, 0.36).lerp(M.addScaledVector(y, -0.036).add(V(0, 0, 0.036)), w); b.pegang(0, c, y, V(-0.8, -0.75, -0.1), 0.12, 0.033); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); gantungkan(b, 'cangkir', c, [0, 0, 0], EU(-t, 0)); b.bd.cangkir.multiply(new THREE.Matrix4().makeRotationY(1.5)); },
  },
  layang: {
    // tangan kiri memegang kaleng gulungan, tangan kanan menarik dan mengulur benangnya
    jalan(b, f, p) { poseJalan(b, f / 16, p); kaleng(b, V(0.15, 0.62 * b.C.R['upperarm01.L'].y, 0.2)); b.kulitkan(0); },
    diam(b, f, p) { GIAT.layang.kerja(b, f, p, 0.25); },
    kerja(b, f, p, k = 1) { const [c, s] = S(f), q = b.C.R['upperarm01.L'].y; poseDiam(b, f / 8, { ...p, L: -0.05, kpl: [-0.42, 0.1 * s, 0] }); const G = V(-0.03, q * (0.93 + 0.1 * s * k), 0.27 + 0.05 * c * k); b.pegang(0, G, V(0.02, 0.72, 0.69).normalize(), V(-0.9, -0.7, -0.2), 0.12, 0.0125); kaleng(b, V(0.13, q * 0.74, 0.22)); b.kulitkan(0); },
  },
  senam: {
    jalan: (b, f, p) => poseJalan(b, f / 16, p), diam: (b, f, p) => poseDiam(b, f / 8, p),
    // tangan ke atas, ke samping, silang di depan, ke samping, sambil melangkah kiri-kanan
    kerja(b, f, p) { const q = b.C.R['upperarm01.L'].y, [ax, ay, az, gx, jk] = urut([[0.14, q + 0.44, 0.06, 0.05, 0], [0.5, q + 0.02, 0.05, 0.0, 0.08], [0.06, q - 0.14, 0.34, -0.05, 0.02], [0.5, q + 0.02, 0.05, 0.0, 0.08]], f); poseDiam(b, f / 8, { ...p, gx, jongkok: jk, lebar: 0.06, sp: gx * 0.8, kpl: [0.02, gx * 2, 0], tg: [{ p: [-ax, ay, az], d: 1, el: [-0.8, -0.5, -0.4], f: [-0.3, 0.6, -0.6] }, { p: [ax, ay, az], d: 1, el: [0.8, -0.5, -0.4], f: [0.3, 0.6, -0.6] }] }); },
  },
  mancing: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.24, 0.92, 0.1], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'dingklik'); const a = V(-0.25, 0.78, -0.22), e = V(-0.26, 1.7, 2.2); pegang(b, 0, a, e, 0.36, V(-0.5, -0.6, -0.6)); b.kulitkan(0); pasang(b, 'joran', a, e); },
    diam(b, f) { GIAT.mancing.kerja(b, f, null, 0.3); },
    kerja(b, f, p, k = 1) { const [, s] = S(f); duduk(b, f / 8, { L: 0.1, look: 0.12 * s, angguk: 0.14, tangan: [[-0.1, 0.72, 0.36], [0.14, 0.66, 0.3]] }); const a = V(0.01, 0.7, 0.2), e = V(-0.04, 1.35 + 0.05 * s * k, 2.6); genggamAlat(b, 0, a, e, 0.19, V(-0.9, -0.6, -0.2), 0.0125); genggamAlat(b, 1, a, e, 0.05, V(0.9, -0.6, -0.2), 0.0125); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'joran', a, e); },
  },
  aduk: {
    jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.27, 0.86, 0.08], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'adukan', 'gumpal'); const a = V(-0.27, 1.02, -0.42), e = V(-0.28, 0.66, 0.72); genggamAlat(b, 0, a, e, 0.5, V(-0.5, -0.6, -0.6)); b.kulitkan(0); pasang(b, 'sekop', a, e); },
    diam(b, f, p) { poseDiam(b, f / 8, p); taruh(b, 'adukan', 0.04, 0.012, 0.98); hilang(b, 'gumpal'); const e = V(-0.3, 0, 0.26), a = V(-0.25, 1.14, 0.22); pasang(b, 'sekop', a, e); b.pegang(0, a, V(1, 0, 0), V(-0.8, -0.6, -0.3), 0.1, 0.0145); b.kulitkan(0); },
    // sorong sekop ke bawah adukan, angkat, balikkan, tepuk, lalu tarik lagi
    kerja(b, f, p) {
      const u = f / NK.aduk, K = kunci(ADUK, u); ayunAduk(b, p, K); b.kulitkan(0); taruh(b, 'adukan', 0.04, 0.012, 0.98); const s = Math.min(1, Math.max(0, (u - 0.24) / 0.08)) * Math.min(1, Math.max(0, (0.66 - u) / 0.05)), jt = Math.max(0, u - 0.52) * 2.5, m = (b.bd.gumpal ||= new THREE.Matrix4()).copy(b.bd.sekop).multiply(new THREE.Matrix4().makeTranslation(0, -1.0, 0.004));
      if (jt > 0) m.elements[13] = Math.max(0.12, m.elements[13] - 4.9 * jt * jt); m.scale(V(1, 1, 1).multiplyScalar(Math.max(1e-3, s)));
    },
  },
  ronda: {
    jalan(b, f, p) { const s = Math.sin(f / 16 * 6.2832); poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.19, 1.02, 0.33], d: 1, el: [-0.6, -0.9, -0.2], f: [-0.6, 0.7, 0] }, null] }); hilang(b, 'kentongan', 'tabuh'); const g = V(-0.18, 1.05, 0.38), d = V(0.12 * s + 0.1, -0.22, 1).normalize(); b.pegang(0, g, d, V(-0.6, -0.9, -0.2), 0.1, 0.0155); b.kulitkan(0); pasang(b, 'senter', g, g.clone().sub(d)); },
    diam(b, f, p) { const [c, s] = S(f); poseDiam(b, f / 8, { ...p, kpl: [0.02, 0.4 * s, 0], tg: [{ p: [-0.19, 1.08, 0.33], d: 1, el: [-0.6, -0.9, -0.2], f: [-0.6, 0.7, 0] }, null] }); hilang(b, 'kentongan', 'tabuh'); const g = V(-0.17 + 0.03 * s, 1.1, 0.37), d = V(0.45 * s, -0.12 + 0.05 * c, 1).normalize(); b.pegang(0, g, d, V(-0.6, -0.9, -0.2), 0.1, 0.0155); b.kulitkan(0); pasang(b, 'senter', g, g.clone().sub(d)); },
    // memukul kentongan: dua ketukan tiap putaran
    kerja(b, f, p) { const u = [0, 0.55, 1, 0.55, 0, 0.55, 1, 0.55][f]; poseDiam(b, f / 8, { ...p, kpl: [0.14, 0.1, 0] }); hilang(b, 'senter'); const k = V(0.1, 1.12, 0.36), h = V(-0.05 - 0.13 * u, 1.17 + 0.05 * u, 0.42 - 0.02 * u), t = h.clone().add(V(0.86 - 0.3 * u, 0.0 + 0.55 * u, -0.12).normalize()); b.pegang(1, k.clone().add(V(0, 0.12, -0.0)), V(0, 1, 0), V(0.8, -0.8, -0.2), 0.1, 0.041); genggamAlat(b, 0, h, t.clone(), 0, V(-0.8, -0.8, -0.2), 0.0125); b.kulitkan(0); taruh(b, 'kentongan', k.x, k.y, k.z, -1.2); pasang(b, 'tabuh', h, t); },
  },
};
export function klipGiat(v, p) { const g = GIAT[v.giat], F = []; for (let f = 0; f < 16; f++) F.push((b) => { g.jalan(b, f, p); }); for (let f = 0; f < 8; f++) F.push((b) => { g.diam(b, f, p); }); for (let f = 0; f < (NK[v.giat] || 8); f++) F.push((b) => { g.kerja(b, f, p); }); return F; }
