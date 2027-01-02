// Sekitar kedua Tugu Ketupat Kandangan: taman "I love Kandangan", tanah kosong berpapan penunjuk, warung kopi, kios pulsa, dan rumah di tepi bundaran kecil;
// padang rumput berpagar batu kali, jalan berpohon, rumah putih, dan tembok jingga di sekeliling bundaran Hamalau. Rupa dan letaknya mengikuti keadaan di jalannya.
import { Geo } from '../gfx/geo.js';
import { P, T, dua as dua2, RC } from './props.js';
import { KDG } from './daerah.js';
import { daftar, jendela, lengkungP, pelana } from './banjar2.js';
import { KT, TN } from './kota_isi.js';
import { HURUF } from './kota_data.js';
import { papanN, pagarKD, atap, sisi, HITAM } from './bagiankd.js';
import { edges, nearestRoad, pointAt, terrainH } from './map.js';
import { TUGU_KT } from './kandangan.js';
import { rng } from '../core/util.js';
import { ac, rumpun, rimbun } from './daun.js';
const dua = (f) => { if (KDG) dua2(f); }, PI = Math.PI, sin = Math.sin, cos = Math.cos, G = () => new Geo(), KACA = 0x2a3a44, W1 = [1, 1, 1];
const lantai = (g, x, z, w, d, col = 0xc6c3ba, tex = 'concrete', y = 0.03) => g.s(tex, col, 0.9).box(x, y - 0.9, z, w, 0.9, d, 2.4, 'tfblr');

// ---- Taman "I love Kandangan" ----
// Pusat bundaran ada di (0, TR) pada sumbu taman. Bagian-bagiannya melengkung mengikuti jalan, lalu lurus menyusuri Jl. H.M. Yusi.
const TR = 24, TB = [-0.6, 0.62]; 
const garis = (r) => { const n = RC ? 22 : 9, L = []; for (let i = 0; i <= n; i++) { const t = TB[0] + (TB[1] - TB[0]) * i / n; L.push([sin(t) * r, TR - cos(t) * r]); } const [a, b] = [sin(TB[1]) * 15.6, TR - cos(TB[1]) * 15.6], d = [0.93, -0.37], k = r - 15.6; L.push([a + d[1] * k + d[0] * 5.4, b - d[0] * k + d[1] * 5.4]); return L; };
// lajur di antara dua garis sejajar (r0 > r1), setinggi y; tepinya ditutup kalau tp
function lajur(g, r0, r1, y, tex, col, tp = 0, i0 = 0, i1 = 99) {
  const A = garis(r0), B = garis(r1); i1 = Math.min(i1, A.length - 1); g.s(tex, col, 0.92); let s = 0; for (let i = i0; i < i1; i++) { const a = A[i], b = A[i + 1], c = B[i + 1], d = B[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); g.quad([d[0], y, d[1]], [c[0], y, c[1]], [b[0], y, b[1]], [a[0], y, a[1]], [s / 2, 0, (s + l) / 2, (r0 - r1) / 2]); if (tp) { g.quad([b[0], -0.3, b[1]], [a[0], -0.3, a[1]], [a[0], y, a[1]], [b[0], y, b[1]], [s / 2, 0, (s + l) / 2, 0.3]); g.quad([d[0], -0.3, d[1]], [c[0], -0.3, c[1]], [c[0], y, c[1]], [d[0], y, d[1]], [s / 2, 0, (s + l) / 2, 0.3]); } s += l; }
  if (tp) for (const [i, k] of [[i0, 1], [i1, 0]]) { const a = k ? A[i] : B[i], b = k ? B[i] : A[i]; g.quad([a[0], -0.3, a[1]], [b[0], -0.3, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]); }
}
const diGaris = (r, f) => { const L = garis(r); let s = 0; const K = [0]; for (let i = 1; i < L.length; i++) K.push(s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const u = f * s; let i = 1; while (i < L.length - 1 && K[i] < u) i++; const t = (u - K[i - 1]) / (K[i] - K[i - 1] || 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t]; };
// rumpun bunga: gundukan daun bertabur bunga kecil
const bunga = (g, x, y, z, s, c, r) => { rimbun(g, x, y + s * 0.3, z, s, s * 0.62, 54, 0.07, [0x6f9a44, 0x86b454, 0x5a8438], s, 0.75); g.s('white', c, 0.75); for (let i = 0; i < (RC ? 11 : 4); i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.9, k = RC ? 0.05 : 0.1; g.ball(x + cos(a) * s * q, y + s * (0.36 + 0.6 * Math.sqrt(1 - q * q)), z + sin(a) * s * q, k, k * 0.7, k, 4, 2); } };
// pagar tanaman kotak: permukaannya ditaburi helai daun kecil
const kotakDaun = (g, x, y, z, w, h, d, W) => { g.s(RC ? 'white' : 'hutan', RC ? 0x76a044 : W[0], 0.95).box(x, y, z, w - 0.06, h - 0.04, d - 0.06, 0.7, 'fblrt'); if (!RC) return; const n = Math.round(w * h * 150); for (let i = 0; i < n; i++) { const k = i % 9, u = ac(i, x) - 0.5, v = ac(i, x + 3), q = k < 6 ? [x + u * w, y + v * h, z + (k % 2 ? 1 : -1) * d / 2, 0, k % 2 ? 1 : -1] : k < 8 ? [x + u * w, y + h, z + (v - 0.5) * d, 1, 0] : [x + (i % 2 ? 1 : -1) * w / 2, y + v * h, z + u * d, 0, 2], a = ac(i, 7) * 6.28, s = 0.055 + 0.035 * ac(i, 8), e = (m, t) => { const c = cos(a) * m * s - sin(a) * t * s * 0.5, l = sin(a) * m * s + cos(a) * t * s * 0.5, o = 0.05 * (ac(i, m + t * 3) - 0.3); return q[3] ? [q[0] + c, q[1] + o, q[2] + l] : q[4] === 2 ? [q[0] + o * (i % 2 ? 1 : -1), q[1] + c, q[2] + l] : [q[0] + c, q[1] + l, q[2] + o * q[4]]; }, N = q[3] ? [0.2 * (u - 0.1), 1, 0.2] : q[4] === 2 ? [i % 2 ? 1 : -1, 0.5, 0] : [0, 0.5, q[4]]; g.s('white', W[i % W.length], 0.8); const o = [e(-1, 0), e(0, -1), e(1, 0), e(0, 1)], A = [0, 1, 2].map((m) => o[1][m] - o[0][m]), B = [0, 1, 2].map((m) => o[2][m] - o[0][m]), hd = (A[1] * B[2] - A[2] * B[1]) * N[0] + (A[2] * B[0] - A[0] * B[2]) * N[1] + (A[0] * B[1] - A[1] * B[0]) * N[2], k4 = (hd > 0 ? o : [o[0], o[3], o[2], o[1]]).map((p) => g.v(...p, ...N, 0, 0)); g.tri(k4[0], k4[1], k4[2]); g.tri(k4[0], k4[2], k4[3]); } };
dua(() => {
  const g = G(), r = rng(771), A = 16.5, B = 9.5;
  g.s('rumput', 0xc4dc9c, 0.95).box(0, -0.6, -3.6, 33, 0.63, 11.8, 2, 'tfblr');
  // dinding rendah jingga-oker, tanaman hias, bata berumput, pot besar merah berbunga putih lalu ungu
  lajur(g, 15.85, 15.6, 0.42, 'plaster', 0xdc9a4e, 1); lajur(g, 17.3, 15.85, 0.24, 'tanah', 0x9a7a5c); lajur(g, 19.5, 17.3, 0.07, 'paving', 0xa4ac84); lajur(g, 23.6, 22.1, 0.045, 'paving', 0xe2d6bc); lajur(g, 19.75, 19.5, 0.5, 'plaster', 0xc23a34, 1, RC ? 4 : 2, RC ? 21 : 8); lajur(g, 22.1, 19.75, 0.42, 'tanah', 0x8a6a4c, 1, RC ? 4 : 2, RC ? 21 : 8);
  for (let i = 0; i < 44; i++) { const [x, z] = diGaris(16.5 + (i % 2) * 0.36, (i + 0.5) / 44), k = i % 11; if (k === 3 || k === 8) rumpun(g, x, 0.2, z, RC ? 22 : 7, 0.6, RC ? 0.032 : 0.06, 0.66, [0xa4b47c, 0xbcc89a, 0x8c9c64], 0); else if (k === 5 || k === 0) rimbun(g, x, 0.5, z, 0.46, 0.4, 210, 0.058, k ? [0xc8d048, 0xe0dc62, 0xa8b83c] : [0x7cac48, 0x94c25a, 0x649238], 0.46, 0.8); else rimbun(g, x, 0.3, z, 0.34, 0.2, 100, 0.05, [[0xa83a50, 0xc2566a, 0x8a2c40], [0x86b452, 0x9cc866, 0x6e9a40], [0xb85a48, 0xa04436, 0xd07a5c]][i % 3], 0.28, 0.8); }
  for (let i = 0; i < 40; i++) { const f = 0.17 + 0.66 * (i + 0.5) / 40, d = (i % 3) * 0.5, [x, z] = diGaris(20.1 + d, f); bunga(g, x, 0.42, z, 0.33 + r() * 0.06, 0xf8f6ec, r); } for (let i = 0; i < 24; i++) { const [x, z] = diGaris(21.75, 0.18 + 0.64 * (i + 0.5) / 24); bunga(g, x, 0.42, z, 0.27, 0x8a5ac8, r); }
  // tiang-tiang warna di kedua ujungnya
  for (const [f, c] of [[0.045, 0x5cb054], [0.1, 0xe0662c], [0.155, 0x2f58b0], [0.86, 0x2f58b0], [0.905, 0xe0662c], [0.95, 0x5cb054]]) { const [x, z] = diGaris(18.5, f), a = Math.atan2(-x, TR - z); g.push(x, 0, z, a); g.s('plaster', c, 0.6).box(0, 0, 0, 0.34, 1.55, 0.34, 0, 'fblrt'); g.s('concrete', 0xd4d0c6, 0.8).box(0, 0, 0, 0.62, 0.14, 0.62, 1); g.pop(); }
  // jalan setapak krem di belakang huruf, tembok krem, dan pagar tanaman berbentuk kotak
  lantai(g, 0, -2.1, 29, 2.6, 0xe2d6bc, 'paving', 0.06); g.s('plaster', 0xeadfc4, 0.82).box(-0.6, -0.3, -5, 29.4, 1.55, 0.2, 2, 'fblrt'); g.s('plaster', 0xf2ead6, 0.75); for (let i = 0; i <= 7; i++) g.box(-15 + i * 4.1, -0.3, -5, 0.34, 1.72, 0.34, 1, 'fblrt');
  for (let i = 0; i < 13; i++) kotakDaun(g, -14.2 + i * 2.15, 0.2, -4.2, i % 3 === 1 ? 1.5 : 1.85, 1.5 + (i % 2) * 0.1, 0.62, [[0x86b452, 0x9cc866, 0x6e9a40], [0x90bc58, 0x78a446, 0xa6d070], [0x7ca84a, 0x94be60, 0x668e3a]][i % 3]);
  for (const x of [-11, -6.4, 6.8, 11.4]) { g.s('plaster', 0xd8d2c4, 0.8).cyl([x, 0.05, -3.05], [x, 0.5, -3.05], 0.24, 0.34, 10); bunga(g, x, 0.5, -3.05, 0.36, x > 0 ? 0xb06ad0 : 0xf0f0ea, r); }
  // rangka huruf: dua batang mendatar dan kaki-kakinya; hurufnya dipasang di tuguketupat.js
  g.s('white', 0x8a8e92, 0.5, 0.35); g.box(HURUF[0], 0.5, HURUF[1] - 0.16, 11.4, 0.05, 0.05); g.box(HURUF[0], 1.62, HURUF[1] - 0.16, 11.4, 0.05, 0.05); for (let i = 0; i < 9; i++) g.box(HURUF[0] - 5.6 + i * 1.4, 0, HURUF[1] - 0.16, 0.05, 1.66, 0.05);
  daftar('kdtaman2', g, 33, 19, 700);
});
KT.kdtaman2 = [[-0.6, -5, 14.8, 0.35, 1.8], [0, 1, 5.9, 0.2, 1.7]]; TN.kdtaman2 = [['kelapa', -4.6, -7.6, 0.86], ['kelapa', 1.6, -8.2, 0.94], ['mangga', 9.4, -7.4, 0.66], ['mangga', -11, -7.6, 0.7], ['pisang', 13.4, -7, 0.85], ['pisang', -7.6, -7.2, 0.8]];

// ---- Tanah kosong di sudut timur laut: papan penunjuk jalan hijau, baliho, gubuk terpal, rangka spanduk, gudang seng. Sumbunya lurus ke timur (+x) dan selatan (+z) ----
const pipa = (g, x, z, h, r = 0.05) => g.cyl([x, -0.2, z], [x, h, z], r, r, RC ? 8 : 5);
// papan penunjuk bermuka ke arah ry; i = baris papan nama
const penunjuk = (g, x, z, ry, i, w, y, tinggi) => { g.push(x, 0, z, ry); g.s('white', 0xa8a49a, 0.5, 0.4); for (const s of [-1, 1]) pipa(g, s * w * 0.4, -0.06, tinggi); papanN(g, i, 0, y, 0, w, w / 4, 0.05); g.pop(); };
dua(() => {
  const g = G(), r = rng(93); penunjuk(g, -13.6, 2.2, -2.3, 48, 2.9, 2.5, 3.3);
  // gubuk terpal tempat orang berteduh
  { const x = -8.6, z = -1.6; g.s('wood', 0x8a6a4a, 0.85); for (const a of [-1.3, 1.3]) for (const b of [-0.95, 0.95]) g.cyl([x + a, -0.2, z + b], [x + a * 1.02, b > 0 ? 2.25 : 1.95, z + b], 0.045, 0.04, 6); g.box(x, 0.42, z - 0.4, 2.3, 0.05, 0.7, 1).box(x, 0.2, z - 0.4, 0.06, 0.24, 0.6, 1); g.s('terpal', 0x9ab0c8, 0.85); g.quad([x - 1.7, 2.3, z + 1.3], [x + 1.7, 2.22, z + 1.35], [x + 1.65, 1.92, z - 1.25], [x - 1.65, 2.0, z - 1.3], [0, 0, 1.6, 1.2]); g.quad([x - 1.65, 1.98, z - 1.3], [x + 1.65, 1.9, z - 1.25], [x + 1.7, 2.2, z + 1.35], [x - 1.7, 2.28, z + 1.3], [0, 0, 1.6, 1.2]); g.s('white', 0x2f78c0, 0.5).cyl([x + 1.1, 0, z + 0.5], [x + 1.1, 0.34, z + 0.5], 0.16, 0.2, 10); }
  // rangka spanduk bambu dengan dua spanduk
  { const x = -12.2, z = -11; g.push(x, 0, z, -PI / 2 + 0.25); g.s('wood', 0x9a7a52, 0.85); for (const a of [-2.3, 0, 2.3]) g.cyl([a, -0.2, 0], [a, 4.4, 0], 0.05, 0.045, 6); for (const y of [1.3, 2.7, 4.2]) g.cyl([-2.5, y, 0], [2.5, y, 0], 0.035, 0.035, 5); papanN(g, 51, 0, 2.95, 0.08, 4.5, 1.1, 0.02); papanN(g, 54, 0, 1.45, 0.08, 4.5, 1.1, 0.02); g.pop(); }
  // papan hijau tinggi dan baliho kuning di sisi Jl. Al Falah, menghadap bundaran
  penunjuk(g, -4.4, 12.6, -PI / 2 - 0.35, 49, 3.4, 4.3, 5.3);
  { g.push(-0.8, 0, 9.6, -PI / 2 - 0.4); g.s('white', 0x5a5e62, 0.5, 0.4); for (const s of [-1, 1]) { for (const q of [-0.35, 0.35]) pipa(g, s * 1.9, q - 0.5, 6.6, 0.06); for (let y = 0.4; y < 6; y += 1.1) g.cyl([s * 1.9, y, -0.85], [s * 1.9, y + 1.1, -0.15], 0.025, 0.025, 4, false); } g.s('white', 0x8a8e90, 0.6, 0.2).box(0, 2.1, -0.06, 5.2, 4.4, 0.08, 0, 'bltru'); g.s('white', 0xf0c02c, 0.6).box(0, 2.15, 0, 5.1, 4.3, 0.06, 0, 'flrtu'); papanN(g, 50, 0, 4.6, 0.06, 4.9, 1.22, 0.01);
    // lukisan dodol dan ketupat di baliho itu
    g.s('white', 0x8a1a1a, 0.6).box(0, 2.3, 0.05, 4.9, 2.1, 0.02, 0, 'f'); for (let i = 0; i < 15; i++) { const x = -2.1 + (i % 5) * 0.42, y = 2.5 + Math.floor(i / 5) * 0.56; g.s('white', [0x3a1a0c, 0xe8b030, 0x2f7a3a][(i + Math.floor(i / 5)) % 3], 0.5).box(x, y, 0.08, 0.34, 0.44, 0.04, 0, 'flrtu'); g.s('white', 0xf6e8c0, 0.5).box(x, y + 0.14, 0.105, 0.34, 0.1, 0.01, 0, 'f'); } for (const [x, y] of [[0.75, 3.3], [1.75, 3.3], [1.25, 3.0]]) { const s = 0.5; g.s('white', 0x6a9a3a, 0.6).quad([x - s, y, 0.09], [x, y - s, 0.09], [x + s, y, 0.09], [x, y + s, 0.09]); g.s('white', 0xd4e48a, 0.6); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2 === 0) { const c = [x + (a - b) * s / 3, y + (a + b - 2) * s / 3], k = s / 3 * 0.96; g.quad([c[0] - k, c[1], 0.1], [c[0], c[1] - k, 0.1], [c[0] + k, c[1], 0.1], [c[0], c[1] + k, 0.1]); } } g.pop(); }
  // gudang seng pucat di belakang, sumur kecil, dan jalan setapak tanah
  { const x = 9.5, z = -12.2; g.s('spandek', 0xd4dcd6, 0.6, 0.15).box(x, 0, z, 10, 2.5, 5, 1.6, 'fblr'); g.push(x, 0, z, PI / 2); pelana(g, 0, 2.5, 0, 2.9, 5.5, 1.1, 'spandek', 0xcfe0e6, 0xc8c4b8); g.pop(); g.s('wood', 0x7a6a58, 0.85).box(x - 2, 0, z + 2.54, 1.1, 2, 0.06, 1, 'f'); g.s('white', 0x3a3a38, 0.7).box(x + 1.8, 1.1, z + 2.54, 1.3, 0.8, 0.05, 0, 'f'); }
  g.s('concrete', 0x8a867c, 0.9).box(4.2, -0.2, -2.6, 1.7, 0.62, 1.2, 1, 'fblrt'); g.s('hutan', 0x86a850, 0.95); for (let i = 0; i < 4; i++) g.ball(3.7 + i * 0.33, 0.5, -2.6 + (i % 2) * 0.2, 0.24, 0.16, 0.24, 6, 4);
  daftar('kdsudut', g, 31, 35, 900);
});
KT.kdsudut = [[-13.6, 2.2, 0.35, 0.95, 3.4], [-8.6, -1.6, 1.4, 1.1, 2.3], [-12.2, -11, 0.4, 2.4, 4.4], [-4.4, 12.6, 0.6, 1.4, 5.3], [-0.8, 9.6, 1.0, 2.3, 6.6], [9.5, -12.2, 5.1, 2.6, 3.6], [4.2, -2.6, 0.9, 0.65, 0.6]];
TN.kdsudut = [['mangga', -6.2, -4.6, 0.82], ['mangga', -3.4, 7.4, 0.5], ['pisang', 11.4, -5.4, 0.9], ['kelapa', 12.8, 2.6, 0.95], ['kelapa', 13.6, 9.6, 0.85], ['perdu', 12.4, 13.6, 0.9], ['perdu', 7.2, 15, 0.8], ['mangga', 13.2, -3.2, 0.7]];

// ---- Warung kopi Jl. Al Falah: rumah warung beratap genteng merah, dinding seng pucat, tirai lipat, bangku panjang ----
dua(() => {
  const g = G(); lantai(g, 0, 0, 17, 12, 0xbab6ac); g.s('spandek', 0xdfe2de, 0.6, 0.12).box(0, 0, -2, 14, 2.9, 6.4, 1.6, 'blr'); g.s('spandek', 0xdfe2de, 0.6, 0.12).box(-5.6, 0, 1.22, 2.8, 2.9, 0.06, 1.4, 'f').box(5.2, 0, 1.22, 3.6, 2.9, 0.06, 1.4, 'f'); g.s('plaster', 0xe4d8c2, 0.85).box(0.1, 0.02, -2.4, 7.4, 2.9, 0.1, 2, 'f'); atap(g, 0, 2.95, -2, 14, 6.4, 2.1, 'genteng', 0xf0c4b4, 0.9); g.s('genteng', 0xf0c4b4, 0.8); g.quad([-7.6, 2.5, 4.3], [7.6, 2.5, 4.3], [7.6, 3.05, 1.1], [-7.6, 3.05, 1.1], [0, 0, 7, 1.5]); g.s('white', 0x8a8078, 0.8); g.quad([7.6, 2.46, 4.3], [-7.6, 2.46, 4.3], [-7.6, 3.0, 1.1], [7.6, 3.0, 1.1]); g.s('wood', 0x8a6a4a, 0.8); for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) g.box(x, 0, 4.1, 0.12, 2.5, 0.12, 1, 'fblr');
  papanN(g, 52, 0, 2.1, 4.34, 5.6, 0.7, 0.05); // meja saji, rak, bangku
  g.s('wood', 0xa8744a, 0.7).box(0, 0, 0.2, 6.6, 0.95, 0.6, 1); g.s('white', 0xd8e0e0, 0.1, 0.2).box(-1.8, 0.95, 0.2, 2.2, 0.55, 0.45, 0, 'fblr'); for (let i = 0; i < 8; i++) g.s('white', [0xc88a4a, 0xe0b060, 0x8a4a2a, 0xe8d8b0][i % 4], 0.6).ball(-2.7 + i * 0.26, 1.03, 0.25, 0.1, 0.07, 0.1, 6, 4); for (let i = 0; i < 7; i++) g.s('white', [0xc83028, 0x2a6ab0, 0xe8b030, 0x2f8a4a][i % 4], 0.5).box(0.4 + i * 0.36, 0.95, 0.15, 0.16, 0.3, 0.16, 0); g.s('wood', 0x7a5a3a, 0.8); for (const y of [1.2, 1.7, 2.2]) g.box(0.1, y, -2.2, 6.6, 0.04, 0.3, 1); for (let i = 0; i < 26; i++) g.s('white', [0xd84a30, 0xf0c030, 0x2f7ac0, 0xe8e4d8, 0x3a8a4a][i % 5], 0.5).box(-3 + (i % 13) * 0.5, 1.24 + Math.floor(i / 13) * 0.5, -2.2, 0.26, 0.32, 0.18, 0, 'flrt');
  for (const x of [-4.6, 2.4]) { g.s('wood', 0xb08458, 0.75).box(x, 0.4, 2.7, 1.5, 0.04, 0.72, 1); for (const s of [-1, 1]) for (const q of [-1, 1]) g.box(x + s * 0.66, 0.03, 2.7 + q * 0.28, 0.06, 0.37, 0.06, 1); g.s('white', 0xf2ede0, 0.4).cyl([x - 0.1, 0.44, 2.72], [x - 0.1, 0.46, 2.72], 0.1, 0.14, 12); for (let i = 0; i < 4; i++) g.s('white', [0xd89a4a, 0xc07a32][i % 2], 0.7).ball(x - 0.14 + (i % 2) * 0.08, 0.48, 2.69 + Math.floor(i / 2) * 0.07, 0.045, 0.025, 0.03, 6, 4); for (const [a, b] of [[-0.45, 0.12], [0.3, -0.14], [0.48, 0.16]]) g.s('white', 0x3a2014, 0.25).cyl([x + a, 0.44, 2.7 + b], [x + a, 0.53, 2.7 + b], 0.03, 0.036, 9); }
  daftar('kdwarkop', g, 17, 12, 650);
});
KT.kdwarkop = [[0, -2, 7.1, 3.3, 4], [0, 0.2, 3.4, 0.35, 1], [-4.6, 2.7, 0.75, 0.36, 0.5], [2.4, 2.7, 0.75, 0.36, 0.5]]; TN.kdwarkop = [];

// ---- Kios pulsa Jl. Melati: dinding semen kelabu, atap sirap landai, teras berisi etalase, kanopi seng parkir di sampingnya ----
dua(() => {
  const g = G(); lantai(g, 0, 0, 19, 10, 0xaaa69c); g.s('concrete', 0x9a9a98, 0.92).box(-3.6, 0, -1, 9.4, 3.5, 6.6, 2.4, 'fblr'); atap(g, -3.6, 3.5, -1, 9.4, 6.6, 1.6, 'genteng', 0xdcb0a0, 0.5); g.s('spandek', 0xb89a80, 0.7, 0.1); g.quad([-8.5, 2.75, 4.6], [1.3, 2.75, 4.6], [1.3, 3.3, 2.2], [-8.5, 3.3, 2.2], [0, 0, 5, 1.2]); g.quad([1.3, 2.71, 4.6], [-8.5, 2.71, 4.6], [-8.5, 3.26, 2.2], [1.3, 3.26, 2.2], [0, 0, 5, 1.2]); g.s('wood', 0x7a6048, 0.8); for (const x of [-8.2, -3.6, 1]) g.box(x, 0, 4.4, 0.1, 2.75, 0.1, 1, 'fblr');
  g.s('white', 0x1e2024, 0.7).box(-2, 0.1, 2.32, 5, 2.4, 0.05, 0, 'f'); papanN(g, 53, -2.4, 2.45, 2.44, 5.4, 0.68, 0.06); for (const [x, c] of [[-4.2, 0xd8302a], [-3.0, 0x2a6ac0], [-1.8, 0xf0c02c], [-0.6, 0x2f9a5a]]) g.s('white', c, 0.5).box(x, 0, 3.36, 1.05, 0.95, 0.5, 0, 'fblr').s('white', 0xd8e4e8, 0.08, 0.2).box(x, 0.95, 3.36, 1.08, 0.05, 0.54, 0); for (let i = 0; i < 14; i++) g.s('white', [0xf0f0ec, 0xe84a3a, 0x3a7ad0, 0xf0c030, 0x8a3ab0][i % 5], 0.5).box(-4.1 + (i % 7) * 0.62, 1.3 + Math.floor(i / 7) * 0.5, 2.37, 0.42, 0.36, 0.03, 0, 'f'); g.s('white', 0xd8302a, 0.45).cyl([0.6, 0, 3.9], [0.6, 0.45, 3.9], 0.2, 0.16, 10).cyl([-5.6, 0, 3.8], [-5.6, 0.45, 3.8], 0.2, 0.16, 10);
  g.s('white', 0x6a6a68, 0.6, 0.3); for (const x of [2.6, 8.8]) for (const z of [-3.6, 3.2]) pipa(g, x, z, z > 0 ? 2.5 : 2.2, 0.045); g.s('seng', 0xc8b8a8, 0.8, 0.1); g.quad([2, 2.6, 3.8], [9.3, 2.6, 3.8], [9.3, 2.15, -4.2], [2, 2.15, -4.2], [0, 0, 3.5, 4]); g.quad([9.3, 2.56, 3.8], [2, 2.56, 3.8], [2, 2.11, -4.2], [9.3, 2.11, -4.2], [0, 0, 3.5, 4]);
  daftar('kdkios', g, 19, 10, 650);
});
KT.kdkios = [[-3.6, -1, 4.8, 3.4, 4], [-2.4, 3.36, 2.5, 0.3, 1]]; TN.kdkios = [['pisang', 8.2, -4.2, 0.8]];

// ---- Rumah-rumah di tepi bundaran: krem dua lantai berjendela lengkung, putih dua lantai, dan rumah bertiang merah muda ----
function rumah2(n, A, B, p) {
  dua(() => {
    const g = G(), w = A * 2 - 4, d = B * 2 - 5.5, z = -B + 1 + d / 2, zf = z + d / 2, { c, c1 = c, lis, at, jl = 0x7a4a34, lengkung = 0 } = p; lantai(g, 0, 0, A * 2, B * 2, p.lt || 0xc2beb2, 'paving'); g.s('concrete', 0xc9c4b8, 0.85).box(0, -0.4, z, w + 0.3, 0.75, d + 0.3, 2, 'tfblr'); g.s('plaster', c1, 0.78).box(0, 0.35, z, w, 3.4, d, 3, 'fblr'); g.s('plaster', c, 0.78).box(0, 3.75, z, w, 3.3, d, 3, 'fblr'); g.s('white', lis, 0.6).box(0, 3.6, z, w + 0.24, 0.26, d + 0.24, 0, 'fblrtu'); atap(g, 0, 7.1, z, w, d, 2.5, 'genteng', at, 0.95);
    // muka: pintu, jendela, balkon bertiang
    const jl2 = (x, y, W, H, Z) => { if (lengkung) { lengkungP(g, x, y - 0.1, Z, W + 0.24, H + 0.22, lis); lengkungP(g, x, y, Z + 0.03, W, H, KACA); if (RC) g.s('white', jl, 0.55).box(x, y, Z + 0.05, 0.06, H, 0.03, 0, 'f').box(x, y + H * 0.52, Z + 0.05, W, 0.06, 0.03, 0, 'f'); } else jendela(g, x - W / 2, x + W / 2, 1, y, W, H, Z, lis); };
    for (const x of [-0.36, 0.1, 0.36]) jl2(x * w, 4.7, x === 0.1 ? 1.9 : 1.4, 1.7, zf + 0.02); for (const x of [-0.36, 0.36]) jl2(x * w, 1.35, 1.5, 1.6, zf + 0.02); g.s('wood', jl, 0.6).box(0.04 * w, 0.36, zf + 0.05, 1.7, 2.4, 0.08, 1, 'flrt'); sisi(g, 0, z, w, d, (W, D, k) => { if (k) jendela(g, -W + 1, W - 1, RC ? 2 : 1, 4.6, 1.4, 1.6, D + 0.02, lis); if (k && RC) jendela(g, -W + 1, W - 1, 2, 1.3, 1.4, 1.5, D + 0.02, lis); });
    g.s('plaster', c, 0.78).box(0, 3.45, zf + 1.1, w * 0.72, 0.3, 2.2, 1); g.s('plaster', lis, 0.7); for (const x of [-0.33, -0.12, 0.2, 0.33]) g.box(x * w, 0.35, zf + 2.05, 0.26, 3.1, 0.26, 0, 'fblr').box(x * w, 3.75, zf + 2.05, 0.2, 2.9, 0.2, 0, 'fblr'); g.s('genteng', at, 0.8); { const a = w * 0.4; g.quad([-a, 6.55, zf + 2.7], [a, 6.55, zf + 2.7], [a, 7.25, zf - 0.1], [-a, 7.25, zf - 0.1], [0, 0, a, 1.3]); g.s('white', 0x8a8078, 0.8).quad([a, 6.5, zf + 2.7], [-a, 6.5, zf + 2.7], [-a, 7.2, zf - 0.1], [a, 7.2, zf - 0.1]); } g.s('white', p.pg || 0xf2efe6, 0.5, 0.2); g.box(0, 4.6, zf + 2.1, w * 0.68, 0.07, 0.07).box(0, 3.9, zf + 2.1, w * 0.68, 0.05, 0.05); const m = RC ? 26 : 8; for (let i = 0; i <= m; i++) g.box(-w * 0.34 + i * w * 0.68 / m, 3.76, zf + 2.1, 0.035, 0.86, 0.035, 0, 'fblr');
    pagarKD(g, [-A + 0.3, B - 0.35], [-1.8, B - 0.35], p.pagar || {}); pagarKD(g, [2.2, B - 0.35], [A - 0.3, B - 0.35], p.pagar || {}); for (const x of [-A + 1.4, -A + 2.8, A - 1.4]) { g.s('plaster', 0xb86a4a, 0.8).cyl([x, 0, B - 1.5], [x, 0.4, B - 1.5], 0.2, 0.3, 9); g.s('hutan', 0x7aa84a, 0.95).ball(x, 0.72, B - 1.5, 0.36, 0.4, 0.36, 7, 5); }
    daftar(n, g, A * 2, B * 2, 800);
  });
  const d = B * 2 - 5.5; KT[n] = [[0, -B + 1 + d / 2, A - 1.9, d / 2 + 0.1, 9], [(-A + 0.3 - 1.8) / 2, B - 0.35, (A - 2.1) / 2, 0.22, 1.5], [(A + 1.9) / 2, B - 0.35, (A - 2.5) / 2, 0.22, 1.5]]; TN[n] = p.pohon || [];
}
rumah2('kdrumahkrem', 8.5, 7, { c: 0xecd9a8, c1: 0xe6cf9a, lis: 0xfaf6ea, at: 0xf0b8a8, lengkung: 1, pagar: { td: 0xe6cf9a, ti: 0xf4ecd6, tp: 0xc87a4a, h: 1.1 } });
rumah2('kdrumahputih', 8, 7, { c: 0xf3f2ee, lis: 0xdcdad2, at: 0xe4e2dc, lt: 0xb8b4a8, pagar: { td: 0xe8e6de, h: 1.1 } });
dua(() => {
  const g = G(), A = 8.5, B = 6.2, PK = 0xd8848c; lantai(g, 0, 0, A * 2, B * 2, 0xbcb8ac); g.s('plaster', 0xf0e2d8, 0.8).box(-1.4, 0, -2.2, 13, 3.5, 6.6, 3, 'fblr'); atap(g, -1.4, 3.5, -2.2, 13, 6.6, 2.4, 'genteng', 0xeab0a4, 0.8); jendela(g, -7.4, 0.2, RC ? 3 : 2, 1.1, 1.6, 1.5, 1.12, 0xf6f0e8); g.s('wood', 0x7a4630, 0.6).box(1.4, 0.05, 1.14, 1.5, 2.3, 0.08, 1, 'flrt'); // serambi bertiang merah muda yang menjorok ke jalan
  g.s('ubin', 0xd8b0a8, 0.5).box(3.4, -0.2, 2.9, 7.6, 0.42, 4.4, 1, 'tflr'); g.s('plaster', PK, 0.65); for (const x of [0, 3.4, 6.8]) for (const z of [1.4, 4.6]) g.box(x, 0.2, z, 0.5, 2.9, 0.5, 0, 'fblr'); g.s('white', 0xf4eee6, 0.6); for (const x of [0, 3.4, 6.8]) for (const z of [1.4, 4.6]) g.box(x, 1.0, z, 0.54, 0.12, 0.54, 0).box(x, 2.9, z, 0.62, 0.2, 0.62, 0); atap(g, 3.4, 3.15, 3, 7.4, 4.2, 1.5, 'genteng', 0xeab0a4, 0.6); g.s('white', HITAM, 0.5, 0.4); for (let i = 0; i < (RC ? 20 : 7); i++) g.box(0.4 + i * 6 / (RC ? 19 : 6), 0.25, 4.6, 0.03, 1.0, 0.03, 0, 'fblr'); g.box(3.4, 1.22, 4.6, 6.6, 0.05, 0.05);
  pagarKD(g, [-A + 0.3, B - 0.35], [-0.8, B - 0.35], { td: PK, ti: 0xf4eee6, tp: PK, h: 1.1 });
  daftar('kdrumahpink', g, 17, 12.4, 700);
});
KT.kdrumahpink = [[-1.4, -2.2, 6.6, 3.4, 5], [3.4, 2.9, 3.7, 2.1, 4], [-4.5, 5.85, 3.8, 0.22, 1.4]]; TN.kdrumahpink = [['perdu', -6.8, 3.4, 0.9], ['pisang', 7.4, -4.6, 0.85]];

// ---- Rumah berpagar tembok jingga bertiang cokelat di sudut tenggara bundaran Hamalau ----
dua(() => {
  const g = G(), A = 12, B = 8; lantai(g, 0, 2.5, 8, 11, 0xc4c0b4, 'paving'); g.s('plaster', 0xf2dcae, 0.8).box(0, 0, -3.2, 15, 3.5, 7, 3, 'fblr'); atap(g, 0, 3.5, -3.2, 15, 7, 2.6, 'genteng', 0xd8a294, 0.9); jendela(g, -7, -1.6, RC ? 2 : 1, 1.1, 1.7, 1.5, 0.32, 0xfaf4e6); jendela(g, 1.6, 7, RC ? 2 : 1, 1.1, 1.7, 1.5, 0.32, 0xfaf4e6); g.s('wood', 0x6a3a24, 0.6).box(0, 0.05, 0.34, 1.7, 2.4, 0.08, 1, 'flrt'); g.s('plaster', 0xe08a44, 0.7); for (const x of [-2.6, 2.6]) g.box(x, 0, 2.5, 0.34, 2.8, 0.34, 0, 'fblr'); atap(g, 0, 2.85, 1.6, 6, 3, 1.2, 'genteng', 0xd8a294, 0.5);
  // tembok jingga, tiang merah cokelat bertopi, jeruji tegak cokelat tua
  for (const [a, b] of [[[-A + 0.3, B - 0.4], [-2.4, B - 0.4]], [[2.4, B - 0.4], [A - 0.3, B - 0.4]], [[A - 0.3, B - 0.4], [A - 0.3, -B + 0.4]], [[-A + 0.3, -B + 0.4], [-A + 0.3, B - 0.4]]]) pagarKD(g, a, b, { td: 0xe8a060, ti: 0x8a3428, tp: 0xd8c8b0, bs: 0x3a2622, h: 1.55, tb: 0.72, jr: 2.9, lt: 0.44 });
  g.s('rumput', 0xbfd69a, 0.95).box(-7.6, 0, 4.2, 7, 0.06, 5.6, 2, 't').box(7.6, 0, 4.2, 7, 0.06, 5.6, 2, 't');
  daftar('kdpagarjg', g, 24, 16, 800);
});
KT.kdpagarjg = [[0, -3.2, 7.6, 3.6, 5], [-7.1, 7.6, 4.7, 0.25, 1.7], [7.1, 7.6, 4.7, 0.25, 1.7], [11.7, 0, 0.25, 7.6, 1.7], [-11.7, 0, 0.25, 7.6, 1.7], [0, 1.9, 2.9, 1.2, 3.4]]; TN.kdpagarjg = [['mangga', -8, 3.6, 0.6], ['bugenvil', 7.4, 5.4, 0.7], ['bugenvil', 9.8, 2.6, 0.6]];

// ---- Benda lepas di sekeliling bundaran Hamalau ----
dua(() => { // dinding batu kali rendah, 5,2 m: batu-batu pipih tak beraturan dalam adukan semen, puncaknya diplester
  const g = G(), r = rng(31), C = [0xd8cdb8, 0xb4aa98, 0xcbb898, 0xa39c8e, 0xe0d8c6, 0xbfa98a]; g.s('plaster', 0xc9c1b0, 0.95).box(0, -0.6, 0, 5.2, 1.45, 0.4, 1.6, 'fblr'); g.s('plaster', 0xd6d0c2, 0.9).box(0, 0.85, 0, 5.3, 0.09, 0.52, 1.5);
  const B = RC ? 4 : 2, H = 0.9 / B; for (const sd of [-1, 1]) for (let k = 0; k < B; k++) { let x = -2.58 + r() * 0.12 * k; while (x < 2.4) { const w = Math.min((RC ? 0.24 : 0.6) + r() * 0.3, 2.58 - x), cx = x + w / 2, cy = -0.03 + (k + 0.5) * H + (r() - 0.5) * 0.03, m = RC ? 7 : 4, a0 = r() * 1.5, V = Array.from({ length: m }, (_, i) => { const a = a0 + i / m * PI * 2, q = 0.9 + r() * 0.16, c = cos(a), d = sin(a), e = Math.max(Math.abs(c), Math.abs(d)) ** 0.55; return [cx + sd * c * q * w * 0.47 / e, cy + d * q * H * 0.47 / e, sd * 0.203]; }), T0 = [cx, cy, sd * (0.225 + r() * 0.03)]; g.s('concrete', C[Math.floor(r() * 6)], 0.95); for (let i = 0; i < m; i++) { const A = V[i], D = V[(i + 1) % m]; g.tri3(T0, A, D, [T0[0], T0[1], A[0], A[1], D[0], D[1]]); } x += w; } }
  daftar('kdbatukali', g, 5.2, 0.5, 420);
});
dua(() => { // pot pohon trotoar: bis beton berlis hijau dan putih
  const g = G(), k = RC ? 14 : 7; g.s('plaster', 0xe6e4da, 0.85).cyl([0, -0.3, 0], [0, 0.24, 0], 0.46, 0.46, k, false); g.s('plaster', 0x3a8a5a, 0.8).cyl([0, 0.24, 0], [0, 0.44, 0], 0.47, 0.47, k, false); g.s('tanah', 0x8a6a4c, 0.95).cyl([0, 0.36, 0], [0, 0.38, 0], 0.44, 0.44, k);
  daftar('kdbis', g, 0.95, 0.95, 220);
});
dua(() => { // guci tanah liat di taman tengah Jl. H.M. Yusi
  const g = G(), k = RC ? 14 : 7, R = [[0.2, 0], [0.36, 0.18], [0.42, 0.34], [0.34, 0.5], [0.28, 0.56], [0.34, 0.62]]; g.s('concrete', 0x8a7a6c, 0.85); for (let i = 0; i < R.length - 1; i++) g.cyl([0, R[i][1], 0], [0, R[i + 1][1], 0], R[i][0], R[i + 1][0], k, false); g.s('tanah', 0x8a6a4c, 0.95).cyl([0, 0.54, 0], [0, 0.57, 0], 0.27, 0.27, k);
  daftar('kdguci', g, 0.85, 0.85, 200);
});
dua(() => { const g = G(); for (const [x, z, h] of [[0, 0, 0.56], [0.1, 0.85, 0.46], [-0.1, -0.9, 0.5]]) rumpun(g, x, 0, z, RC ? 18 : 7, h, RC ? 0.03 : 0.055, 0.62, [0xa4b47c, 0xbcc89a, 0x8c9c64], 0); daftar('kdlidah', g, 1, 2.2, 180); });
dua(() => { // papan penyuluhan biru di atas satu tiang
  const g = G(); g.s('white', 0x6a7078, 0.5, 0.4).cyl([0, -0.3, 0], [0, 2.5, 0], 0.06, 0.06, 8); g.s('white', 0x1f5fa8, 0.55).box(0, 2.4, 0, 1.7, 2.1, 0.08, 0); papanN(g, 54, 0, 4.0, 0.05, 1.6, 0.4, 0.01); for (let i = 0; i < 6; i++) { const x = -0.52 + (i % 3) * 0.52, y = 3.55 - Math.floor(i / 3) * 0.6; g.s('white', 0xf2f4f2, 0.6).cyl([x, y, 0.045], [x, y, 0.055], 0.2, 0.2, RC ? 16 : 8); g.s('white', [0x2f8a4a, 0xd84a30, 0xf0b030][i % 3], 0.6).box(x, y - 0.1, 0.065, 0.14, 0.2, 0.01, 0, 'f'); }
  daftar('kdpapanbiru', g, 1.7, 0.2, 420);
});
dua(() => { // rambu wajib memutari bundaran
  const g = G(), k = RC ? 24 : 10; g.s('white', 0xd8dad8, 0.5, 0.3).cyl([0, -0.3, 0], [0, 2.7, 0], 0.04, 0.04, 8); g.s('white', 0xf2f4f2, 0.5).cyl([0, 2.45, 0.03], [0, 2.45, 0.05], 0.35, 0.35, k).cyl([0, 2.45, -0.02], [0, 2.45, 0.02], 0.33, 0.33, k); g.s('white', 0x1b4fb0, 0.45).cyl([0, 2.45, 0.05], [0, 2.45, 0.06], 0.325, 0.325, k); g.s('white', 0xf6f8f6, 0.45); for (let i = 0; i < 3; i++) { const Q = (t, q) => { const a = -(i * 2.0944 + t * 1.35); return [cos(a) * q, 2.45 + sin(a) * q, 0.066]; }, m = RC ? 7 : 3; for (let j = 0; j < m; j++) g.quad(Q((j + 1) / m, 0.16), Q(j / m, 0.16), Q(j / m, 0.23), Q((j + 1) / m, 0.23)); g.tri3(Q(1, 0.12), Q(1, 0.275), Q(1.3, 0.195)); } g.s('white', 0x1b4fb0, 0.5).box(0, 1.72, 0.04, 0.8, 0.26, 0.03, 0); g.s('white', 0xf6f8f6, 0.5).box(0, 1.83, 0.058, 0.6, 0.045, 0.01, 0, 'f');
  daftar('kdrambu', g, 0.8, 0.2, 260);
});

// ---- pemasangan di sekeliling bundaran Hamalau, sesudah kota tersusun ----
export function pasangKetupat(w, tanam, hapusBenda, hapusPadat) {
  const r = rng(905), { x: X, z: Z } = TUGU_KT, arah = (c, q) => { const a = c * PI / 180; return [X + sin(a) * q, Z - cos(a) * q]; }, putih = w.cells.flat().find((o) => o.t === 'kdrumahputih');
  // rumah dan ruko acak yang memenuhi tepi bundaran dicabut: aslinya padang rumput dan jalan berpohon
  const U = edges.find((e) => e.t.id === 2 && [0, e.len].some((s) => { const p = pointAt(e, s, 0, {}); return Math.hypot(p.x - X, p.z - Z) < 38; })), luar = (o) => { const d = Math.hypot(o.x - X, o.z - Z); if (d > 110) return false; if (d < 70) return true; if (o.x < X - 3 && d < 95 && o.z < Z + 62) return true; const n = nearestRoad(o.x, o.z); return o.z < Z - 30 && o.z > Z - 102 && n.e === U && n.edge < 30; };
  const bangun = (o) => { const p = P[o.t]; return (/^kdp\d/.test(o.t) || (!/^kd/.test(o.t) && p && p.w * p.d > 3)) && luar(o); }, B = hapusBenda(w, (o) => bangun(o) || (/^(pagar|tembok|umbul|tong|bangku|payung|bendera)$/.test(o.t) && luar(o))), ada = (h) => B.some((o) => Math.abs(o.x - h.x) < 0.06 && Math.abs(o.z - h.z) < 0.06); hapusPadat(w, (h) => h.kind === 'bangunan' && ada(h)); const sisa = B.filter((o) => P[o.t]?.w > 3); hapusPadat(w, (h) => h.kind === 'bangunan' && Math.hypot(h.x - X, h.z - Z) < 110 && sisa.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < 5) && !w.LM.some((l) => Math.hypot(l[2] - h.x, l[3] - h.z) < 30) && !(putih && Math.hypot(putih.x - h.x, putih.z - h.z) < 12));
  const kosong = (x, z, m) => !w.penuh(x, z, m) && !w.near(x, z).some((h) => Math.hypot(h.x - x, h.z - z) < h.r + m), y0 = (x, z) => terrainH(x, z);
  // dinding batu kali di barat, menghadap padang rumput; terputus di dua tempat
  for (let c = 214, q = 47; c < 346; c += 5.3 / q * 180 / PI) { if (Math.abs(c - 268) < 4) continue; const [x, z] = arah(c, q), yaw = Math.atan2(X - x, Z - z); w.put('kdbatukali', x, z, yaw, 1, W1, y0(x, z)); w.hit(x, z, 2.6, 0.24, yaw, 0.95, 'bangunan'); }
  // pohon kecil di belakang trotoar, bangku, papan penyuluhan, rambu
  for (const [c, q, t, k] of [[219, 41, 'mangga', 0.62], [236, 41.3, 'mangga', 0.5], [250, 41, 'mangga', 0.66], [274, 41.2, 'mangga', 0.58], [289, 41, 'bugenvil', 0.9], [306, 41.2, 'mangga', 0.64], [321, 41, 'bugenvil', 0.8], [334, 41.2, 'mangga', 0.7], [347, 41.4, 'mangga', 0.6], [44, 42, 'mangga', 0.62], [66, 43, 'perdu', 1.1], [82, 46, 'kelapa', 0.95], [94, 42, 'mangga', 0.5], [134, 42, 'mangga', 0.6], [176, 41.5, 'mangga', 0.62], [58, 52, 'kelapa', 0.85], [75, 56, 'kelapa', 1], [38, 50, 'pisang', 0.9], [51, 47, 'pisang', 0.8], [90, 55, 'perdu', 1], [240, 62, 'mangga', 0.9], [285, 70, 'mangga', 1], [322, 66, 'kelapa', 1], [338, 58, 'mangga', 0.95], [262, 82, 'kelapa', 1.05], [300, 84, 'mangga', 1]]) { const [x, z] = arah(c, q); if (nearestRoad(x, z).edge > 3.9 && kosong(x, z, 0.8)) tanam(w, r, t, x, z, k); }
  const taruh = (t, c, q, balik, hw, hd, h) => { const [x, z] = arah(c, q), yaw = Math.atan2(X - x, Z - z) + balik; w.put(t, x, z, yaw, 1, W1, y0(x, z)); w.hit(x, z, hw, hd, yaw, h, 'tiang'); };
  for (const c of [228, 262, 298, 314, 54]) taruh('kdbangku', c, 39.2, 0, 0.9, 0.35, 0.9); taruh('kdpapanbiru', 282, 41.5, 0, 0.2, 0.2, 4.5); taruh('kdpapanbiru', 27, 42.5, 0.5, 0.2, 0.2, 4.5);
  // Jl. Sudirman yang masuk dari utara: pohon berjajar dalam bis beton di kedua trotoarnya, semak dan kebun di belakangnya
  if (U) { const aw = Math.hypot(pointAt(U, 0, 0, {}).x - X, pointAt(U, 0, 0, {}).z - Z) < 38, S = (d) => (aw ? d : U.len - d), q = {}; for (const sd of [-1, 1]) for (let d = 12 + (sd > 0 ? 3 : 0); d < 100; d += 8.6) { pointAt(U, S(d), sd * (U.t.hw + (d < 74 ? 2.0 : 1.9)), q); if (!kosong(q.x, q.z, 0.7)) continue; const y = d < 74 ? q.y + 0.17 : y0(q.x, q.z); w.put('kdbis', q.x, q.z, 0, 1, W1, y); tanam(w, r, 'pelindung', q.x, q.z, 1.05 + r() * 0.15, y + 0.3); }
    const J = ['mangga', 'pisang', 'kelapa', 'mangga', 'bambu', 'perdu', 'pisang']; for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, d = 8 + r() * 86, o = U.t.hw + 8 + r() * 24; pointAt(U, S(d), sd * o, q); const t = J[Math.floor(r() * J.length)], m = t === 'bambu' ? 3.2 : 2.2; if (nearestRoad(q.x, q.z).edge < 7 || Math.hypot(q.x - X, q.z - Z) < 44 || (putih && Math.hypot(putih.x - q.x, putih.z - q.z) < 13) || !kosong(q.x, q.z, m)) continue; tanam(w, r, t, q.x, q.z, 0.75 + r() * 0.3); } }
  // baji di selatan Tugu Ketupat kecil: aslinya rumah di balik pohon jambu dan pisang, bukan ruko
  { const C = hapusBenda(w, (o) => /^(ruko|warung|kdp)\d/.test(o.t) && Math.hypot(o.x - 679, o.z + 484) < 17); hapusPadat(w, (h) => h.kind === 'bangunan' && C.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < 0.06)); for (const [t, x, z, k] of [['mangga', 677.6, -488.6, 0.72], ['mangga', 683.4, -484.6, 0.62], ['pisang', 680.4, -489.4, 0.8], ['pisang', 673.8, -484.4, 0.85], ['perdu', 675.4, -490.6, 1], ['perdu', 682.6, -489, 0.9], ['bugenvil', 678.9, -492.3, 0.55], ['mangga', 688.6, -478.6, 0.66], ['pisang', 685.8, -480.2, 0.8]]) if (nearestRoad(x, z).edge > 1.6 && kosong(x, z, 0.5)) tanam(w, r, t, x, z, k); }
  // rambu bundaran di tiap jalan masuk, di kiri arah datang
  for (const e of edges) for (const [s, a] of [[0, 1], [e.len, -1]]) { const p = pointAt(e, s, 0, {}); if (e.name === 'Bundaran Hamalau' || Math.hypot(p.x - X, p.z - Z) > 38) continue; const q = pointAt(e, s + a * 10, 0, {}), l = Math.hypot(p.x - q.x, p.z - q.z), ix = (p.x - q.x) / l, iz = (p.z - q.z) / l, o = e.t.hw + 2.1, x = q.x + iz * o, z = q.z - ix * o; w.put('kdrambu', x, z, Math.atan2(-ix, -iz), 1, W1, q.y + 0.17); w.hit(x, z, 0.1, 0.1, 0, 2.8, 'tiang'); }
  // tamu warung kopi, masing-masing di dingkliknya
  { const o = w.cells.flat().find((k) => k.t === 'kdwarkop'), L = w.duduk = []; if (o) { const c = cos(o.yaw), s = sin(o.yaw); for (const [a, b, t] of [[-5.0, 3.5, PI], [-4.1, 3.52, PI], [-5.72, 2.7, PI / 2], [2.1, 3.5, PI], [3.5, 2.66, -PI / 2]]) L.push(['g_ngopi', o.x + a * c + b * s, o.z - a * s + b * c, o.y + 0.03, o.yaw + t]); } }
  // dinding rendah taman "I love Kandangan" melengkung, jadi padatannya dipasang per ruas
  { const o = w.cells.flat().find((k) => k.t === 'kdtaman2'); if (o) { const c = cos(o.yaw), s = sin(o.yaw), G2 = garis(15.72), H2 = (A, hw) => { for (let i = 0; i < A.length - 1; i++) { const [a, b] = A[i], [a1, b1] = A[i + 1], m = [(a + a1) / 2, (b + b1) / 2], l = Math.hypot(a1 - a, b1 - b); w.hit(o.x + m[0] * c + m[1] * s, o.z - m[0] * s + m[1] * c, l / 2, hw, o.yaw + Math.atan2(-(b1 - b), a1 - a), 0.42, 'pembatas'); } }, jarang = (L) => L.filter((_, i) => i % 3 === 0 || i === L.length - 1); H2(jarang(G2), 0.14); } }
}
