// Di kiri dan kanan Jembatan Antaludin: BNN, Palang Merah, dan Subdenzibang di sebelah barat; Taman Sejiwa di tepi sungai; taman Lapangan Lambung Mangkurat dan muka Kantor Bupati di sebelah timur.
// Letak, warna, dan susunannya mengikuti keadaan di jalannya.
import { Geo } from '../gfx/geo.js';
import { P, dua as dua2, RC } from './props.js';
import { KDG } from './daerah.js';
import { daftar, jendela } from './banjar2.js';
import { KT, TN } from './kota_isi.js';
import { papanN, pagarKD, atap, sisi, bendera, HITAM } from './bagiankd.js';
import { edges, pointAt, nearestRoad, terrainH } from './map.js';
import { rng } from '../core/util.js';
import { rumpun, rimbun } from './daun.js';
import { jenisJembatan } from './jembatankd.js';
import { LOT_KD } from './kota_data.js';
const dua = (f) => { if (KDG) dua2(f); }, PI = Math.PI, sin = Math.sin, cos = Math.cos, G = () => new Geo(), W1 = [1, 1, 1], HJ = [0x6f9a44, 0x86b454, 0x5a8438], MR = [0xb8582c, 0xd07a34, 0x9a4424];
const lantai = (g, x, z, w, d, col = 0xb9b6ac, tex = 'concrete', y = 0.03) => g.s(tex, col, 0.9).box(x, y - 0.9, z, w, 0.9, d, 2.4, 'tfblr');
const tiang = (g, x, z, h, c = 0xe8e8e4, r = 0.045) => g.s('white', c, 0.5, 0.2).cyl([x, -0.2, z], [x, h, z], r, r, RC ? 8 : 5);
// dinding berwarna dengan jendela dan pintu: L = [[jenis, x, lebar, tinggi, y]]
const bukaan = (g, z, L, bk, daun = 0x2a3a44) => { for (const [j, x, w, h, y] of L) { if (j === 'j') jendela(g, x - w / 2, x + w / 2, Math.max(1, Math.round(w / 1.3)), y, 1.05, h, z, bk); else { g.s('white', bk, 0.6).box(x, 0, z, w + 0.24, h + 0.12, 0.1, 0, 'flrt'); g.s('white', daun, 0.55).box(x, 0.02, z + 0.04, w, h, 0.05, 0, 'f'); g.s('white', bk, 0.6).box(x, 0.02, z + 0.07, 0.05, h, 0.03, 0, 'flr'); } } };
const kanopi = (g, x, z, w, d, y0, y1, c, tex = 'seng') => { for (const a of [-1, 1]) for (const b of [-1, 1]) tiang(g, x + a * (w / 2 - 0.15), z + b * (d / 2 - 0.15), b > 0 ? y1 : y0, 0xd8dad8, 0.04); g.s('white', 0xa8aaa8, 0.5, 0.3); for (const b of [-1, 1]) g.box(x, (b > 0 ? y1 : y0) - 0.06, z + b * (d / 2 - 0.15), w, 0.07, 0.07); g.s(tex, c, 0.6, 0.2); const e = 0.25, A = [x - w / 2 - e, y0, z - d / 2 - e], B = [x + w / 2 + e, y0, z - d / 2 - e], C = [x + w / 2 + e, y1, z + d / 2 + e], D = [x - w / 2 - e, y1, z + d / 2 + e], T = (p) => [p[0], p[1] - 0.03, p[2]]; g.quad(D, C, B, A, [0, 0, w / 2, d / 2]); g.quad(T(A), T(B), T(C), T(D), [0, 0, w / 2, d / 2]); };
// deret bendera segitiga merah putih pada bambu miring
const umbulBambu = (g, x, z, ry, n = 8) => { g.push(x, 0, z, ry, 0, 0.16); g.s('wood', 0xc8b078, 0.85).cyl([0, -0.2, 0], [0, 3.9, 0], 0.025, 0.014, 5); for (let i = 0; i < n; i++) { const y = 3.75 - i * 0.44; g.s('kain', i % 2 ? 0xf6f4f0 : 0xd0202a, 0.85); g.tri3([0.02, y, 0], [0.02, y - 0.4, 0], [0.52, y - 0.34, 0.02]); g.tri3([0.02, y, -0.004], [0.52, y - 0.34, 0.016], [0.02, y - 0.4, -0.004]); } g.pop(); };
const semak = (g, x, z, s, W, y = 0) => rimbun(g, x, y + s * 0.55, z, s, s * 0.72, RC ? 130 : 0, 0.062, W, s * 0.9, 0.75);

// ---- BNN Kabupaten: gedung biru rendah beratap genteng cokelat, spanduk di atas pintu, papan putih di tepi jalan ----
dua(() => {
  const g = G(), A = 11, B = 9.8, z = -4.9, w = 18.6, d = 7.6, f = z + d / 2; lantai(g, 0, 0, A * 2 - 0.4, B * 2 - 0.4, 0x8f8d88);
  g.s('plaster', 0x1f58bc, 0.72).box(0, 0, z, w, 3.25, d, 3, 'fblr'); g.s('plaster', 0x2c3c5c, 0.8).box(0, 0, z, w + 0.06, 0.42, d + 0.06, 2, 'fblrt'); g.s('concrete', 0x9a978e, 0.85).box(0, 0, f + 0.75, w, 0.16, 1.5, 2, 'tflr'); atap(g, 0, 3.25, z, w, d, 1.75, 'genteng', 0xb88878, 1.15);
  g.s('white', 0x1d4fa8, 0.6).box(0, 3.12, f + 1.1, w + 0.7, 0.16, 0.05, 0, 'fb');
  bukaan(g, f + 0.02, [['p', -3.1, 1.7, 2.25, 0], ['j', -0.1, 2.7, 1.25, 1.0], ['j', 5.4, 2.7, 1.25, 1.0], ['j', -7.0, 2.7, 1.25, 1.0]], 0xe6ecf2); g.s('plaster', 0xe6ecf2, 0.75); for (const x of [-8.9, -4.6, 1.7, 3.3, 8.9]) g.box(x, 0, f + 1.35, 0.13, 3.1, 0.13, 0, 'fblr');
  papanN(g, 60, 0.8, 2.52, f + 1.43, 7.4, 0.5, 0.04); papanN(g, 61, 2.6, 3.34, f + 1.5, 6.8, 1.7, 0.04); papanN(g, 61, -5.0, 3.34, f + 1.5, 5.2, 1.3, 0.04);
  sisi(g, 0, z, w, d, (W, D, k) => { if (k === 1 || k === 3) jendela(g, -W + 0.8, W - 0.8, 2, 1.0, 1.05, 1.25, D + 0.02, 0xe6ecf2); });
  // pos rak kecil, pendingin ruangan, kursi tunggu
  if (RC) { g.s('white', 0xe8eaec, 0.5).box(3.9, 1.0, f + 0.35, 0.75, 1.0, 0.35).box(-1.95, 0.16, f + 0.5, 0.75, 1.7, 0.35); g.s('white', 0x8a9298, 0.5, 0.3); for (let i = 0; i < 4; i++) g.box(-1.95, 0.42 + i * 0.4, f + 0.69, 0.68, 0.03, 0.02); for (const x of [6.4, 7.05, 7.7]) { g.s('white', 0x2a62b8, 0.5).box(x, 0.56, f + 0.55, 0.46, 0.05, 0.44).box(x, 0.6, f + 0.35, 0.46, 0.44, 0.05); g.s('white', 0x8a9298, 0.4, 0.5).box(x, 0.16, f + 0.55, 0.05, 0.4, 0.05); } }
  // papan nama putih, pagar besi pendek, tanaman, bendera
  for (const x of [-5.9, -2.5]) tiang(g, x, B - 1.1, 1.0, 0xd8dadc, 0.045); papanN(g, 56, -4.2, 1.0, B - 1.06, 3.5, 1.35, 0.05); pagarKD(g, [-0.9, B - 0.5], [6.4, B - 0.5], { h: 0.95, tb: 0.24, td: 0x9aa098, ti: 0xb4b8b0, tp: 0x9aa098, lt: 0.2, jr: 2.4 }); bendera(g, 1.2, 4.6, 7.6);
  const r = rng(551); for (let i = 0; i < 15; i++) { const x = -A + 0.9 + i * 1.28, zz = B - 1.5 - (i % 2) * 0.55; if (x < 7) semak(g, x, zz, 0.34 + r() * 0.16, i % 4 === 1 ? [0xc8d048, 0xdcd860, 0xa8b83c] : i % 4 === 3 ? [0xa84a5a, 0xc46a72, 0x8a3644] : HJ); } for (const [x, s] of [[-9.6, 1], [-7.4, 1], [-0.8, 1]]) umbulBambu(g, x, B - 0.7, s * 0.4);
  kanopi(g, 7.6, 2.6, 5.4, 5.6, 2.35, 2.75, 0xc4c8c8);
  daftar('kdbnn', g, A * 2, B * 2, 800);
});
KT.kdbnn = [[0, -4.9, 9.4, 3.9, 3.3], [1.2, 4.6, 0.6, 0.6, 7], [-4.2, 8.7, 1.8, 0.15, 2.4], [2.75, 9.3, 3.7, 0.15, 1]]; TN.kdbnn = [['mangga', -7.9, 6.3, 0.78], ['mangga', -9.6, 1.6, 0.7], ['pisang', 9.9, -8.6, 0.8]];

// ---- Palang Merah dan Unit Donor Darah: rumah lama berdinding krem beratap asbes, berpintu hijau, halaman mobil ambulans ----
dua(() => {
  const g = G(), A = 11, B = 10.5, z = -5.4, w = 19, d = 7.6, f = z + d / 2; lantai(g, 0, 0, A * 2 - 0.4, B * 2 - 0.4, 0xa9a69c);
  g.s('plaster', 0xe9e4d2, 0.8).box(0, 0, z, w, 3.3, d, 3, 'fblr'); g.s('plaster', 0xa62a2c, 0.8).box(0, 0, z, w + 0.05, 0.5, d + 0.05, 2, 'fblrt'); atap(g, 0, 3.3, z, w, d, 1.9, 'seng', 0xa89a88, 1.0);
  bukaan(g, f + 0.02, [['p', 1.5, 1.9, 2.3, 0], ['j', -1.8, 2.7, 1.3, 0.95], ['j', 5.6, 4.0, 1.3, 0.95], ['j', -6.4, 4.0, 1.3, 0.95]], 0xf4f4ee, 0x2f7a58);
  // serambi bertiang putih dengan atap landai
  g.s('concrete', 0xb4b0a6, 0.85).box(1.5, 0, f + 1.3, 6.4, 0.18, 2.6, 2, 'tflr'); for (const x of [-1.5, 0.5, 2.5, 4.5]) g.s('plaster', 0xf4f2ea, 0.75).box(x, 0, f + 2.35, 0.24, 2.75, 0.24, 0, 'fblr'); g.s('plaster', 0xf4f2ea, 0.75).box(1.5, 2.6, f + 2.35, 6.6, 0.3, 0.3); g.push(1.5, 2.9, f + 1.35); atap(g, 0, 0, 0, 6.8, 2.9, 0.9, 'seng', 0xa89a88, 0.25); g.pop(); papanN(g, 57, 1.5, 2.02, f + 2.52, 4.4, 0.6, 0.03);
  kanopi(g, -6.6, 2.7, 6.6, 6.6, 2.5, 3.0, 0xb8b4aa);
  // papan tegak UDD, papan nama di tepi jalan, pagar rendah bertiang
  tiang(g, 6.7, B - 0.9, 4.6, 0xd4d6d6, 0.06); g.push(6.7, 0, B - 0.8); papanN(g, 58, 0, 3.3, 0, 2.1, 0.72, 0.1); papanN(g, 57, 0, 2.62, 0, 2.1, 0.6, 0.1); g.pop(); for (const x of [-9.4, -6.6]) tiang(g, x, B - 1.1, 1.1, 0xd4d6d6); papanN(g, 57, -8.0, 1.1, B - 1.05, 3.0, 0.95, 0.05);
  pagarKD(g, [-A + 0.3, B - 0.4], [3.6, B - 0.4], { h: 1.15, tb: 0.42, td: 0xb0a89c, ti: 0xa09a90, tp: 0x8c867c, lt: 0.28, jr: 2.9 }); pagarKD(g, [8.4, B - 0.4], [A - 0.3, B - 0.4], { h: 1.15, tb: 0.42, td: 0x9a3a34, ti: 0xa8443c, tp: 0x8a322c, lt: 0.3, jr: 2.2 });
  bendera(g, -2.2, 6.0, 7); const r = rng(552); for (let i = 0; i < 9; i++) semak(g, -A + 1.2 + i * 1.5, B - 1.9, 0.36 + r() * 0.2, i % 3 === 1 ? MR : HJ);
  daftar('kdpmi', g, A * 2, B * 2, 800);
});
KT.kdpmi = [[0, -5.4, 9.6, 3.9, 3.4], [-3.7, 10.1, 7.1, 0.2, 1.2], [9.5, 10.1, 1.2, 0.2, 1.2], [6.7, 9.6, 0.15, 0.15, 4.6], [-2.2, 6.0, 0.6, 0.6, 7]]; TN.kdpmi = [['glodokan', -4.6, 8.0, 0.7], ['mangga', -9.8, 7.6, 0.6], ['perdu', 9.6, 7.8, 1.1]];

// ---- Subdenzibang: gedung hijau muda beratap hijau tua di halaman rumput berpohon, papan batu gelap ----
dua(() => {
  const g = G(), A = 15, B = 17; g.s('rumput', 0xbcd294, 0.95).box(0, -0.9, 0, A * 2 - 0.3, 0.95, B * 2 - 0.3, 2, 'tfblr'); lantai(g, 2, -4.6, 24, 4.2, 0xb8a88c, 'tanah', 0.08); lantai(g, 10.6, 6.5, 4.4, 20, 0xb8a88c, 'tanah', 0.08);
  { const x = 1, z = -11, w = 20, d = 7.6, f = z + d / 2; g.s('plaster', 0xbfe0b4, 0.78).box(x, 0, z, w, 3.5, d, 3, 'fblr'); g.s('plaster', 0x2f6a44, 0.8).box(x, 0, z, w + 0.05, 0.55, d + 0.05, 2, 'fblrt'); atap(g, x, 3.5, z, w, d, 2.5, 'spandek', 0x3f6a52, 1.0); g.push(x, 0, f); bukaan(g, 0.02, [['p', 0, 1.7, 2.3, 0], ['j', -4.6, 5.2, 1.25, 1.05], ['j', 4.6, 5.2, 1.25, 1.05]], 0xf2f6ee, 0x2a5a3c); g.s('concrete', 0xb4b2a8, 0.85).box(0, 0, 0.9, 7, 0.2, 1.8, 2, 'tflr'); for (const a of [-3.2, 3.2]) g.s('plaster', 0xf0f4ec, 0.75).box(a, 0.2, 1.6, 0.26, 2.75, 0.26, 0, 'fblr'); g.s('spandek', 0x3f6a52, 0.6).box(0, 2.95, 0.95, 7.4, 0.14, 2.2); g.pop(); }
  { const x = -11.4, z = -1.2, w = 5.2, d = 9; g.s('plaster', 0xe4e2d2, 0.8).box(x, 0, z, w, 2.9, d, 3, 'fblr'); atap(g, x, 2.9, z, w, d, 1.5, 'genteng', 0xc89a86, 0.7); g.push(x + w / 2, 0, z, PI / 2); bukaan(g, 0.02, [['p', 0, 0.95, 2.1, 0], ['j', -2.7, 1.3, 1.15, 1.0], ['j', 2.7, 1.3, 1.15, 1.0]], 0x8a5a3c, 0x6a4028); g.pop(); kanopi(g, x + 4.1, z + 0.4, 2.8, 5, 2.3, 2.45, 0x3a7ac8, 'spandek'); }
  // papan batu, patung kecil hijau, tepi jalan setapak dari tong semen
  g.s('batu', 0x6a6c66, 0.85).box(0.4, -0.2, 6.2, 5.6, 1.95, 0.5, 2, 'fblrt'); g.s('concrete', 0xa8a498, 0.85).box(0.4, -0.1, 6.35, 6.6, 0.35, 1.2, 2); papanN(g, 59, 0.4, 0.5, 6.5, 5.2, 0.95, 0.03); g.s('plaster', 0x2f7a50, 0.7).box(-7.4, 0, 9.5, 1.5, 0.9, 1.5, 1).box(-7.4, 0.9, 9.5, 1.0, 0.7, 1.0, 1).cyl([-7.4, 1.6, 9.5], [-7.4, 2.5, 9.5], 0.34, 0.26, RC ? 12 : 6);
  g.s('concrete', 0xb4b0a4, 0.9); for (let i = 0; i < 22; i++) g.cyl([-9 + i * 0.82, -0.1, -2.1], [-9 + i * 0.82, 0.42, -2.1], 0.27, 0.27, RC ? 10 : 6); for (let i = 0; i < 20; i++) g.cyl([8.1, -0.1, -1.4 + i * 0.86], [8.1, 0.42, -1.4 + i * 0.86], 0.27, 0.27, RC ? 10 : 6);
  bendera(g, 3.6, 1.6, 9); const r = rng(553); for (let i = 0; i < 12; i++) semak(g, -A + 1.6 + i * 2.0, B - 1.1 - r() * 0.8, 0.4 + r() * 0.25, i % 3 === 0 ? [0xc8a83c, 0xdcc050, 0xa88c2c] : HJ); daftar('kdzibang', g, A * 2, B * 2, 900);
});
KT.kdzibang = [[1, -11, 10.1, 3.9, 3.6], [-11.4, -1.2, 2.7, 4.6, 3], [0.4, 6.2, 2.9, 0.4, 1.8], [-7.4, 9.5, 0.8, 0.8, 2], [3.6, 1.6, 0.6, 0.6, 9]]; TN.kdzibang = [['kelapa', -3.5, 2.6, 0.95], ['kelapa', -12.6, 8.4, 1], ['mangga', -3.4, 11.6, 0.8], ['mangga', 5.6, 10.6, 0.85], ['glodokan', 12.9, -6.5, 0.9], ['mangga', -12.2, 13.4, 0.75], ['kelapa', 13.4, 13.5, 0.9], ['pisang', -6.6, -6.6, 0.8]];

// ---- Taman Sejiwa: bangku-bangku di bawah pohon besar di tepi Sungai Amandit ----
dua(() => {
  const g = G(), A = 8.5, B = 6.5; g.s('rumput', 0xb4cc8c, 0.95).box(0, -1.4, 0, A * 2, 1.44, B * 2, 2, 'tfblr'); lantai(g, 0, 1.2, 15, 1.8, 0xc8bfae, 'paving', 0.07); for (const a of [-1, 1]) lantai(g, a * 4.4, -1.6, 2.4, 3.8, 0xc8bfae, 'paving', 0.065);
  for (const x of [-1.9, 1.9]) tiang(g, x, 4.9, 1.9, 0x2a6a4c, 0.05); papanN(g, 63, 0, 1.0, 4.96, 4.2, 0.85, 0.05);
  for (const [x, z, a] of [[-4.4, -2.4, 0], [4.4, -2.4, 0], [-6.2, 3.1, PI], [6.2, 3.1, PI]]) { g.push(x, 0, z, a); g.s('wood', 0xa8744a, 0.75); for (let i = 0; i < 3; i++) g.box(0, 0.48, -0.16 + i * 0.16, 1.7, 0.045, 0.13, 1); for (let i = 0; i < 2; i++) g.box(0, 0.68 + i * 0.18, -0.26 - i * 0.03, 1.7, 0.13, 0.04, 1); g.s('white', 0x2c2e30, 0.5, 0.4); for (const s of [-0.7, 0.7]) g.box(s, 0, 0, 0.06, 0.48, 0.42).box(s, 0.48, -0.25, 0.05, 0.5, 0.05); g.pop(); }
  const r = rng(554); for (let i = 0; i < 10; i++) semak(g, -A + 1 + i * 1.65, -B + 1 + r() * 0.6, 0.38 + r() * 0.2, i % 3 === 1 ? MR : HJ); daftar('kdsejiwa', g, A * 2, B * 2, 500);
});
KT.kdsejiwa = [[0, 4.9, 2.1, 0.12, 1.9], [-4.4, -2.4, 0.9, 0.3, 0.9], [4.4, -2.4, 0.9, 0.3, 0.9]]; TN.kdsejiwa = [['beringin', -6.6, -4.6, 0.72], ['mangga', 6.9, -4.4, 0.9], ['mangga', -7, 5, 0.75]];

// ---- Taman di tepi Lapangan Lambung Mangkurat: pergola putih, bak tanaman, tanaman pangkas bertingkat, dan lengkung bunga ----
const pangkas = (g, x, z, W) => { g.s('wood', 0x7a5c40, 0.85).cyl([x, 0, z], [x, 1.9, z], 0.05, 0.035, 6); for (const [y, r, k] of [[0.95, 0.5, 0.2], [1.35, 0.4, 0.17], [1.72, 0.3, 0.16], [2.05, 0.2, 0.2]]) rimbun(g, x + (k - 0.18) * 1.5, y, z, r, k, RC ? Math.round(150 * r) : 0, 0.055, W, r, 0.8); };
const lengkungBunga = (g, x, z, w, h) => { g.s('wood', 0x6a5038, 0.85); const n = RC ? 13 : 7, Q = (t) => [x - cos(t) * w / 2, 1.0 + sin(t) * (h - 1.0), z]; for (const s of [-1, 1]) g.cyl([x + s * w / 2, 0, z], [x + s * w / 2, 1.1, z], 0.045, 0.04, 6); for (let i = 0; i <= n; i++) { const [a, b, c] = Q(i / n * PI); rimbun(g, a, b, c, 0.24, 0.2, RC ? 46 : 0, 0.055, i % 3 ? [0xa85a30, 0xc8743c, 0x88a040] : HJ, 0.22, 0.8); } };
function pergola(g, x, z, ry) { // dua tiang persegi, balok berukir, bangku, dan pagar kisi
  g.push(x, 0, z, ry); const PT = 0xf4f4f0; g.s('white', PT, 0.6); for (const a of [-1.7, 1.7]) for (const b of [-0.75, 0.75]) g.box(a, 0, b, 0.13, 2.45, 0.13, 0, 'fblr'); for (const b of [-0.85, 0.85]) g.box(0, 2.3, b, 4.3, 0.34, 0.06).box(0, 2.66, b, 4.5, 0.06, 0.12); for (const a of [-2.1, 2.1]) g.box(a, 2.3, 0, 0.06, 0.34, 1.7); for (let i = 0; i < 7; i++) g.box(-1.95 + i * 0.65, 2.6, 0, 0.07, 0.07, 2.0);
  if (RC) { g.s('white', 0x9aa4a0, 0.7); for (const b of [-1, 1]) for (let i = 0; i < 6; i++) { const c = -1.75 + i * 0.7, zz = b * 0.884; g.push(c, 2.47, zz, b > 0 ? 0 : PI); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; g.tri3([0, 0, 0], [cos(a - 0.35) * 0.13, sin(a - 0.35) * 0.13, 0], [cos(a + 0.35) * 0.13, sin(a + 0.35) * 0.13, 0]); } g.pop(); } }
  g.s('white', PT, 0.6).box(0, 0.45, -0.3, 2.9, 0.06, 0.5).box(0, 0.78, -0.56, 2.9, 0.36, 0.05); for (const a of [-1.3, 1.3]) g.box(a, 0, -0.3, 0.08, 0.45, 0.45); g.pop();
}
function kisi(g, x0, x1, z) { const n = Math.round((x1 - x0) / 0.42), d = (x1 - x0) / n; g.s('white', 0xf4f4f0, 0.6).box((x0 + x1) / 2, 0.86, z, x1 - x0, 0.07, 0.07).box((x0 + x1) / 2, 0.12, z, x1 - x0, 0.06, 0.06); for (const x of [x0, (x0 + x1) / 2, x1]) g.box(x, -0.2, z, 0.1, 1.2, 0.1); for (let i = 0; i < n; i++) { const a = x0 + i * d, b = a + d; for (const [p, q] of [[a, b], [b, a]]) g.cyl([p, 0.15, z], [q, 0.87, z], 0.018, 0.018, RC ? 5 : 3, false); } }
dua(() => {
  const g = G(), A = 22, B = 6.8, r = rng(555); g.s('rumput', 0xaed083, 0.95).box(0, -0.9, 0, A * 2, 0.94, B * 2, 2, 'tfblr'); lantai(g, 0, B - 1.2, A * 2, 2.4, 0xc4beb0, 'concrete', 0.06); for (const x of [-15, -2, 13]) lantai(g, x, 0.4, 2.2, 8, 0xc4beb0, 'concrete', 0.055); lantai(g, 0, -B + 0.9, A * 2, 1.8, 0xb0aca2, 'paving', 0.055);
  // dua undak bak tanaman krem bertopi jingga
  for (const [z, h, L] of [[-1.5, 0.62, [[-20.8, -16.4], [-13.5, -3.4], [-0.6, 11.6], [14.4, 20.8]]], [-3.5, 0.85, [[-20.8, -16.4], [-13.5, -3.4], [-0.6, 11.6], [14.4, 20.8]]]]) for (const [a, b] of L) { const c = (a + b) / 2, w = b - a; g.s('plaster', 0xece6d6, 0.8).box(c, -0.1, z, w, h, 1.1, 2, 'fblr'); g.s('plaster', 0xd89a44, 0.75); for (const s of [-1, 1]) g.box(c, h - 0.1, z + s * 0.5, w + 0.1, 0.08, 0.16); g.s('tanah', 0x8a6c50, 0.95).box(c, h - 0.2, z, w - 0.1, 0.1, 0.9, 1, 't'); for (let x = a + 0.45, i = 0; x < b - 0.3; x += 0.82, i++) semak(g, x, z + (r() - 0.5) * 0.25, 0.27 + r() * 0.09, [[0xd06a2c, 0xe89040, 0xb04e20], HJ, [0xd8d058, 0xe8e070, 0xb8b040], [0x6f9a44, 0xd8dc90, 0x5a8438]][(i + (z < -2 ? 2 : 0)) % 4], h - 0.15); }
  // bak hitam di tepi trotoar berisi asoka merah, tanaman pangkas, lengkung bunga, pergola, pagar kisi
  for (const x of [-11, 1.6, 9]) { g.s('concrete', 0x3c3a38, 0.85).box(x, -0.1, 2.6, 3.4, 0.85, 1.5, 1, 'fblr'); g.s('tanah', 0x6a5440, 0.95).box(x, 0.6, 2.6, 3.2, 0.08, 1.3, 1, 't'); g.s('white', 0xd8c8a4, 0.7); for (const a of [-1.05, 0, 1.05]) g.cyl([x + a, 0.34, 3.34], [x + a, 0.34, 3.37], 0.11, 0.11, 10); for (const a of [-1.1, 0, 1.1]) semak(g, x + a, 2.6, 0.55, a ? HJ : [0x86b454, 0xb83a30, 0x5a8438], 0.6); }
  for (const [x, z, m] of [[-18.6, 1.4, 0], [-7.6, 1.2, 1], [5.4, 1.2, 0], [18.6, 1.4, 1]]) pangkas(g, x, z, m ? MR : HJ); for (const x of [-8.4, -4.8, 4, 7.6]) lengkungBunga(g, x, -2.5, 2.6, 2.7); for (const x of [-18, 16.6]) pergola(g, x, 3.0, 0); kisi(g, -21.4, -15.6, B - 2.7); kisi(g, 14.2, 21.4, B - 2.7);
  // lampion wajik warna-warni pada kawat
  for (const x of [-21, -7, 7, 21]) tiang(g, x, -5.2, 3.6, 0x4a4e52, 0.04); g.s('white', 0x2a2c2e, 0.6); for (let k = 0; k < 3; k++) { const a = -21 + k * 14, Q = (t) => [a + t * 14, 3.55 - 0.5 * sin(t * PI), -5.2]; g.path([0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(Q), 0.008, 3, false); for (const t of [0.17, 0.39, 0.61, 0.83]) { const [x, y, z] = Q(t), c = [0xd0302c, 0x2f8a4a, 0x7a3a9a, 0xe0a82c, 0x2f6ac0][(k * 4 + Math.round(t * 6)) % 5]; g.s('white', c, 0.6); for (const s of [1, -1]) g.quad([x - s * 0.24, y - 0.34, z + s * 0.012], [x, y - 0.58, z + s * 0.012], [x + s * 0.24, y - 0.34, z + s * 0.012], [x, y - 0.1, z + s * 0.012]); g.s('white', 0xf6f0da, 0.6); for (const s of [1, -1]) g.quad([x - s * 0.11, y - 0.34, z + s * 0.016], [x, y - 0.45, z + s * 0.016], [x + s * 0.11, y - 0.34, z + s * 0.016], [x, y - 0.23, z + s * 0.016]); } }
  daftar('kdtamanlap', g, A * 2, B * 2, 700);
});
KT.kdtamanlap = [...[-1.5, -3.5].flatMap((z) => [[-18.6, z, 2.2, 0.6, 0.6], [-8.45, z, 5.1, 0.6, 0.6], [5.5, z, 6.1, 0.6, 0.6], [17.6, z, 3.2, 0.6, 0.6]]), ...[-11, 1.6, 9].map((x) => [x, 2.6, 1.7, 0.75, 1.2]), [-18.5, 4.1, 2.9, 0.1, 0.9], [17.8, 4.1, 3.6, 0.1, 0.9], [-18, 2.7, 1.6, 0.4, 0.9], [16.6, 2.7, 1.6, 0.4, 0.9]]; TN.kdtamanlap = [];

// ---- Muka Kantor Bupati di sudut simpang Tugu Dodol: tembok melengkung bernama, bangunan kecil beratap tumpang, tiang hijau bertopi biru ----
dua(() => {
  const g = G(), A = 7.6, B = 4.2; g.s('rumput', 0xb0ca88, 0.95).box(0, -0.9, 0, A * 2, 0.94, B * 2, 2, 'tfblr'); const n = RC ? 14 : 6, R = 22, Z0 = 1.2, V = (t, d) => [sin(t) * (R + d), Z0 - R + cos(t) * (R + d)], T = 0.27, hh = (t) => 1.25 + 0.35 * cos(t / T * PI / 2);
  for (let i = 0; i < n; i++) { const a = -T + 2 * T * i / n, b = -T + 2 * T * (i + 1) / n, [x0, z0] = V(a, 0.13), [x1, z1] = V(b, 0.13), [u0, w0] = V(a, -0.13), [u1, w1] = V(b, -0.13), h0 = hh(a), h1 = hh(b); g.s('plaster', 0xefe9da, 0.8); g.quad([x0, -0.3, z0], [x1, -0.3, z1], [x1, h1, z1], [x0, h0, z0], [i / 2, 0, (i + 1) / 2, 0.8]); g.quad([u1, -0.3, w1], [u0, -0.3, w0], [u0, h0, w0], [u1, h1, w1], [i / 2, 0, (i + 1) / 2, 0.8]); g.s('plaster', 0x2f62b8, 0.7); const [p0, q0] = V(a, 0.2), [p1, q1] = V(b, 0.2), [s0, t0] = V(a, -0.2), [s1, t1] = V(b, -0.2); g.quad([p0, h0 + 0.1, q0], [p1, h1 + 0.1, q1], [s1, h1 + 0.1, t1], [s0, h0 + 0.1, t0]); g.quad([p0, h0 - 0.02, q0], [p1, h1 - 0.02, q1], [p1, h1 + 0.1, q1], [p0, h0 + 0.1, q0]); g.quad([s1, h1 - 0.02, t1], [s0, h0 - 0.02, t0], [s0, h0 + 0.1, t0], [s1, h1 + 0.1, t1]); }
  { const k = 6; for (let i = 0; i < 1; i++) papanN(g, 62, 0, 0.42, Z0 + 0.2, 8.6, 0.98, 0.1); void k; }
  for (const s of [-1, 1]) { const [x, z] = V(s * (T + 0.02), 0); g.s('plaster', 0x8cc878, 0.75).box(x, -0.3, z, 0.55, 2.1, 0.55, 1, 'fblrt'); g.s('plaster', 0x2f62b8, 0.7).box(x, 1.8, z, 0.72, 0.14, 0.72); g.s('white', 0xe0b040, 0.4, 0.5).ball(x, 2.1, z, 0.15, 0.17, 0.15, 10, 7); }
  { const z = -1.6; g.s('plaster', 0xdfe6ea, 0.75).box(0, 0, z, 2.5, 1.5, 1.7, 1, 'fblr'); g.s('plaster', 0x7ab46a, 0.75); for (const a of [-1.25, 1.25]) for (const b of [-0.85, 0.85]) g.box(a, 0, z + b, 0.2, 1.55, 0.2); g.s('genteng', 0x6c6a68, 0.85); for (const [y, w, d, h, c] of [[1.5, 1.95, 1.5, 0.62, 0.9], [2.25, 1.35, 1.0, 0.95, 0.06]]) { const q = [[-w, -d], [w, -d], [w, d], [-w, d]], t = q.map(([a, b]) => [a * c * (c > 0.5 ? 0.62 : 1), b * c * (c > 0.5 ? 0.62 : 1)]); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], e = t[(i + 1) % 4], f = t[i]; g.quad([b[0], y, z + b[1]], [a[0], y, z + a[1]], [f[0], y + h, z + f[1]], [e[0], y + h, z + e[1]], [0, 0, 1.5, 0.6]); } } g.s('plaster', 0xdfe6ea, 0.75).box(0, 2.05, z, 2.0, 0.24, 1.5, 1, 'fblr'); }
  const r = rng(556); for (let i = 0; i < 9; i++) semak(g, -4.9 + i * 1.22, 2.1 + 0.5 * (r() - 0.2), 0.3 + r() * 0.16, i % 3 === 1 ? [0xe8e0e8, 0xd8a0c0, 0x86b454] : HJ); for (const s of [-1, 1]) rumpun(g, s * 5.4, 0, 1.6, RC ? 22 : 7, 1.0, RC ? 0.035 : 0.07, 0.6, [0x8cb05a, 0xa4c470, 0x70943e], 0); for (const s of [-1, 1]) { g.s('plaster', 0xe8a82c, 0.7).cyl([s * 6.8, 0, 2.2], [s * 6.8, 0.75, 2.2], 0.42, 0.6, 6); g.s('plaster', 0x2f62b8, 0.7).cyl([s * 6.8, 0.75, 2.2], [s * 6.8, 0.9, 2.2], 0.66, 0.66, 6); semak(g, s * 6.8, 2.2, 0.5, [0xd8d0c8, 0x86b454, 0xc8b8c8], 0.8); umbulBambu(g, s * 4.9, 1.0, s * 0.5, 7); }
  daftar('kdmukabup', g, A * 2, B * 2, 700);
});
KT.kdmukabup = [[0, 1.2, 5.9, 0.3, 1.5], [0, -1.6, 1.4, 1, 2.5]]; TN.kdmukabup = [];

// potongan pagar Kantor Bupati yang mengikuti tanjakan, tiga meter; asalnya di tengah
dua(() => { const g = G(); pagarKD(g, [-1.5, 0], [1.5, 0], { h: 1.25, tb: 0.4, td: 0xe9e4d4, ti: 0xf3f1ea, tp: 0xe2b24c, lt: 0.34, jr: 3, akhir: 0 }); g.s('plaster', 0xd8d2c2, 0.85).box(0, -1.2, 0, 3, 0.9, 0.2, 2, 'fb'); daftar('kdpgrtanjak', g, 3, 0.4, 380); });
// baliho dua tiang: i = baris papan, warna bidang bawahnya
for (const [n, i, c, t] of [['kdbaliho1', 55, 0xc8302a, 4.6], ['kdbaliho2', 50, 0xf0c02c, 5.2], ['kdbaliho3', 51, 0x1f5fb8, 5.0]]) dua(() => {
  const g = G(), y = t - 3.1; for (const s of [-1, 1]) tiang(g, s * 2.2, -0.12, t, n === 'kdbaliho2' ? 0x2f6ac0 : 0x6a6e72, 0.09); g.s('white', 0x8e9294, 0.6, 0.2).box(0, y, -0.02, 6.3, 3.1, 0.12, 0, 'bltru'); g.s('white', c, 0.6).box(0, y + 0.05, 0.05, 6.2, 3.0, 0.03, 0, 'f'); papanN(g, i, 0, y + 1.25, 0.085, 5.8, 1.45, 0.01); g.s('white', 0xf6ecd2, 0.6); for (let k = 0; k < 9; k++) { const x = -2.56 + k * 0.64, h = 0.62 + y, s = 0.27; g.quad([x - s, h, 0.09], [x, h - s, 0.09], [x + s, h, 0.09], [x, h + s, 0.09]); } g.s('white', [0xe2b24c, 0x8a1a1a, 0xf0c02c][['kdbaliho1', 'kdbaliho2', 'kdbaliho3'].indexOf(n)], 0.6); for (let k = 0; k < 9; k++) { const x = -2.56 + k * 0.64, h = 0.62 + y, s = 0.14; g.quad([x - s, h, 0.1], [x, h - s, 0.1], [x + s, h, 0.1], [x, h + s, 0.1]); } daftar(n, g, 6.3, 0.3, 600);
});

// ---- Menata kedua ujung jembatan: rumah dan toko umum dicabut, pagar, pohon besar, dan baliho dipasang ----
export function isiUjungJembatan(w, tanam, hapusBenda, hapusPadat) {
  const r = rng(1859), J = edges.find((e) => e.t.layang && jenisJembatan(e) === 'antaludin'); if (!J) return; const sambung = (id) => edges.find((e) => !e.t.layang && e.t.id === 1 && (e.a === id || e.b === id)), [EB, ET] = pointAt(J, 0, 0, {}).x < pointAt(J, J.len, 0, {}).x ? [sambung(J.a), sambung(J.b)] : [sambung(J.b), sambung(J.a)], simpul = (e) => (e === EB ? (J.a === e.a || J.b === e.a) : (J.a === e.a || J.b === e.a));
  // s = jarak dari ujung jembatan; sd = +1 selatan/timur laut menurut u
  const di = (e, s, o) => { const k = simpul(e) ? s : e.len - s, p = pointAt(e, k, 0, {}), d = simpul(e) ? 1 : -1; return { x: p.x - p.tz * d * o, z: p.z + p.tx * d * o, y: p.y, tx: p.tx * d, tz: p.tz * d }; }; // o > 0 = sisi kanan saat menjauhi jembatan
  const dekat = (x, z) => { const n = nearestRoad(x, z); return n.e === EB && n.edge < 24 || n.e === ET && n.edge < 27; }, umum = (o) => /^(ruko|rumah|warung|kdp)\d/.test(o.t) && dekat(o.x, o.z);
  const B = hapusBenda(w, umum); hapusPadat(w, (h) => h.kind === 'bangunan' && B.some((o) => Math.abs(o.x - h.x) < 0.06 && Math.abs(o.z - h.z) < 0.06)); { const Q = B.map((o) => [o.x, o.z]); hapusBenda(w, (o) => P[o.t] && !/^(kd|lampu|tiang|lubang|papan)/.test(o.t) && Q.some(([x, z]) => Math.hypot(o.x - x, o.z - z) < 6.5) && nearestRoad(o.x, o.z).edge > 2.6 && (P[o.t].w || 0) < 3); }
  const diLot = (x, z, m) => LOT_KD.some((l) => { const dx = x - l[2], dz = z - l[3]; if (Math.hypot(dx, dz) > 60) return false; const c = cos(l[4]), s = sin(l[4]); return Math.abs(dx * c - dz * s) < l[5] + m && Math.abs(dx * s + dz * c) < l[6] + m; }), bupati = (x, z) => w.LM.some((l) => l[0] === 'kdbupati' && Math.hypot(x - l[2], z - l[3]) < 46);
  // timur jembatan, sisi selatan (kanan saat menuju Tugu Dodol): pagar menyusuri tanjakan dan pohon-pohon besar di baliknya
  const kn = (() => { const a = di(ET, 20, 10), b = di(ET, 20, -10); return a.z > b.z ? 1 : -1; })(); for (let s = 5; s < ET.len - 22; s += 3) { const p = di(ET, s + 1.5, kn * (ET.t.hw + 2.9)), yaw = Math.atan2(-p.tz, p.tx); if (diLot(p.x, p.z, 0.5)) continue; w.put('kdpgrtanjak', p.x, p.z, yaw, 1, W1, p.y + 0.12); w.hit(p.x, p.z, 1.5, 0.16, yaw, 1.3, 'pagar'); }
  for (let s = 3; s < ET.len - 16; s += 7.5) for (const o of [11, 18.5]) { const p = di(ET, s + r() * 3, kn * (o + r() * 2.5)); if (!diLot(p.x, p.z, 2.5) && !bupati(p.x, p.z)) tanam(w, r, r() < 0.55 ? 'beringin' : 'mangga', p.x, p.z, 0.72 + r() * 0.25); }
  { const p = di(ET, 9, -kn * (ET.t.hw + 7)), a = Math.atan2(p.tx, p.tz); w.put('kdbaliho1', p.x, p.z, a - kn * 0.35, 1, W1, terrainH(p.x, p.z) - 0.1); for (const q of [-2.2, 2.2]) w.hit(p.x + cos(a) * q, p.z - sin(a) * q, 0.15, 0.15, 0, 5, 'tiang'); }
  for (const [s, o, t, k] of [[3, 13, 'mangga', 0.9], [14, 15, 'kelapa', 1], [20, 12, 'bugenvil', 1], [5, 21, 'beringin', 0.75]]) { const p = di(ET, s, -kn * o); if (!diLot(p.x, p.z, 1)) tanam(w, r, t, p.x, p.z, k); }
  // barat jembatan: baliho dan pohon pisang, kelapa, mangga di tepi utara; pohon tua besar di antara BNN dan Palang Merah
  const kb = (() => { const a = di(EB, 20, 10), b = di(EB, 20, -10); return a.z < b.z ? 1 : -1; })(); [['kdbaliho2', 9], ['kdbaliho3', 17]].forEach(([n, s], i) => { const p = di(EB, s, kb * (EB.t.hw + 5.4 + i)), a = Math.atan2(p.tx, p.tz); w.put(n, p.x, p.z, a + kb * 0.3, i ? 0.72 : 0.8, W1, terrainH(p.x, p.z) - 0.1); w.hit(p.x, p.z, 2, 0.2, a, 5, 'tiang'); });
  for (const [s, o, t, k] of [[4, 12, 'mangga', 0.8], [12, 16, 'perdu', 1.3], [30, 12, 'pisang', 0.9], [25, 13, 'mangga', 0.75], [14, 22, 'kelapa', 1], [70, 9, 'mangga', 0.8]]) { const p = di(EB, s, kb * o); if (!diLot(p.x, p.z, 0.8) && nearestRoad(p.x, p.z).edge > 3) tanam(w, r, t, p.x, p.z, k); }
  for (const [s, o, t, k] of [[3, 11, 'mangga', 0.95], [9, 14, 'beringin', 0.8], [15, 10, 'glodokan', 0.9], [49, 11.5, 'beringin', 1.15]]) { const p = di(EB, s, -kb * o); if (!diLot(p.x, p.z, 0.2)) tanam(w, r, t, p.x, p.z, k); }
}
