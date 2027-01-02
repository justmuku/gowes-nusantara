// Bangunan penting Kandangan selain tugu dan Islamic Center. Letak, arah, denah, dan warna atapnya mengikuti rupa dari udara.
import { Geo } from '../gfx/geo.js';
import { P, dua, RC } from './props.js';
import { LAHAN_KD } from './kandangan.js';
import { nearestRoad } from './map.js';
import { tamanKT2 } from './tuguketupat.js';
const PI = Math.PI, G = () => new Geo();
export const daftar = (n, g, w, d, far) => { if (!RC && P[n]) P[n].jauh = g.rapikan(0.022).build(); else P[n] = { geo: g.rapikan(0.007).build(), w, d, far, near: 0 }; };
const PT = 0xf3f1ea, KR = 0xefe2c4, MRH = 0xb4472f, KACA = 0x3e5a66;
// atap limas: setengah lebar a, setengah dalam b, bubungan ca x cb
export const limas = (g, x, y, z, a, b, h, ca, cb) => { g.push(x, y, z); g.loft([[a, b, 0], [a, b, 0.14], [ca, cb, h]].map(([p, q, v]) => [[-p, v, -q], [p, v, -q], [p, v, q], [-p, v, q]]).reverse()); g.pop(); };
// atap pelana, bubungan sejajar sumbu z
export const pelana = (g, x, y, z, a, b, h, tx, col, dd = PT, bwh = 0) => { g.s(tx, col, 0.7, 0.1); const k = Math.hypot(a, h) / 3, m = b * 2 / 3; for (const s of [1, -1]) { const A = [x + s * a, y, z + b], B = [x + s * a, y, z - b], C = [x, y + h, z - b], D = [x, y + h, z + b]; s > 0 ? g.quad(A, B, C, D, [0, 0, m, k]) : g.quad(B, A, D, C, [0, 0, m, k]); if (bwh) { const t = (p) => [p[0], p[1] - 0.05, p[2]]; s > 0 ? g.quad(t(B), t(A), t(D), t(C), [0, 0, m, k]) : g.quad(t(A), t(B), t(C), t(D), [0, 0, m, k]); } } g.s('plaster', dd, 0.8); g.tri3([x - a, y, z + b - 0.3], [x + a, y, z + b - 0.3], [x, y + h, z + b - 0.3]); g.tri3([x + a, y, z - b + 0.3], [x - a, y, z - b + 0.3], [x, y + h, z - b + 0.3]); };
// atap lengkung, sumbu sejajar z
const lungkup = (g, x, y, z, a, b, h, tx, col) => { const n = RC ? 14 : 6, V = (i, q) => { const t = i / n * PI; return [x + Math.cos(t) * a, y + Math.sin(t) * h, q]; }; g.s(tx, col, 0.45, 0.25); for (let i = 0; i < n; i++) { g.quad(V(i, z + b), V(i, z - b), V(i + 1, z - b), V(i + 1, z + b), [0, i / n * 6, b / 2, (i + 1) / n * 6]); g.s('plaster', PT, 0.8); g.tri3([x, y, z + b - 0.2], V(i, z + b - 0.2), V(i + 1, z + b - 0.2)); g.tri3([x, y, z - b + 0.2], V(i + 1, z - b + 0.2), V(i, z - b + 0.2)); g.s(tx, col, 0.45, 0.25); } };
// deret jendela pada muka +z
export const jendela = (g, x0, x1, n, y, w, h, z, bk = PT) => { for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; if (RC) g.s('white', bk, 0.55).box(x, y - 0.1, z, w + 0.24, h + 0.2, 0.1, 0, 'flrtu'); g.s('white', KACA, 0.16, 0.35).box(x, y, z + 0.05, w, h, 0.05, 0, 'f'); if (RC) g.s('white', bk, 0.55).box(x, y, z + 0.09, 0.06, h, 0.04, 0, 'flr').box(x, y + h * 0.62, z + 0.09, w, 0.06, 0.04, 0, 'ftu'); } };
export const keliling = (g, f) => { for (const a of [0, PI / 2, PI, -PI / 2]) { g.push(0, 0, 0, a); f(a); g.pop(); } };
export const lengkungP = (g, x, y, z, w, h, c) => { const r = w / 2, n = RC ? 10 : 5; g.s('white', c, 0.5); g.quad([x - r, y, z], [x + r, y, z], [x + r, y + h - r, z], [x - r, y + h - r, z]); for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI; g.tri3([x, y + h - r, z], [x + Math.cos(a) * r, y + h - r + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + h - r + Math.sin(b) * r, z]); } };

// ---- Terminal dan pasarnya. Sumbu a = ke selatan, b = ke barat (menghadap Jl. H.M. Yusi) ----
dua(() => {
  const g = G(); g.s('aspal', 0xd8d8d6, 0.95).box(-38, -0.9, -52, 132, 1.05, 156, 4, 'tfblr');
  // gedung terminal: atap merah, teras bertiang, lis biru
  g.s('plaster', PT, 0.78).box(0, 0.1, -4, 20, 4.6, 22, 3, 'fblr'); g.s('genteng', 0xc0543c, 0.7); limas(g, 0, 4.7, 0, 13, 17.5, 4.4, 0.1, 9); g.s('white', 0x3b73bd, 0.5).box(0, 4.3, 0, 25.6, 0.5, 34.6); g.s('ubin', 0xe8e4d8, 0.4).box(0, 0, 0, 25, 0.3, 34, 1.2, 'tfblr'); g.s('white', 0x2f66b0, 0.5); for (const x of [-11.5, -4, 4, 11.5]) g.cyl([x, 0.2, 15.6], [x, 4.4, 15.6], 0.2, 0.2, 9); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.cyl([s * 11.8, 0.2, 9 - i * 7], [s * 11.8, 4.4, 9 - i * 7], 0.18, 0.18, 8);
  jendela(g, -9, 9, 4, 1.3, 2.4, 1.9, 7.05); g.s('wood', 0x7a4e34, 0.7).box(0, 0.25, 7.05, 2.4, 2.7, 0.1, 1, 'f'); for (const a of [PI / 2, -PI / 2]) { g.push(0, 0, -4, a); jendela(g, -10, 10, 5, 1.3, 2.2, 1.9, 10.03); g.pop(); } for (const x of [-7, 0, 7]) { g.s('white', 0x2f66b0, 0.5).box(x, 0.65, 12, 4.4, 0.08, 0.5); g.box(x, 0.72, 11.75, 4.4, 0.5, 0.06); g.s('white', 0x8a8e90, 0.4, 0.5); for (const q of [-1.8, 1.8]) g.box(x + q, 0.3, 12, 0.08, 0.36, 0.45); }
  // jalur bus dengan kanopi
  for (const x of [22]) { g.s('concrete', 0xd2d0c8, 0.9).box(x, 0, -6, 3, 0.3, 40, 2, 'tfblr'); g.s('spandek', 0x5b95cc, 0.45, 0.2).box(x, 3.6, -6, 5, 0.14, 40, 2); g.s('white', PT, 0.5); for (let i = 0; i < 7; i++) g.cyl([x, 0.2, -24 + i * 6], [x, 3.6, -24 + i * 6], 0.1, 0.1, 7); }
  g.s('white', 0xf2f2ea, 0.7); for (let i = 0; i < 7; i++) g.box(-16, 0.155, -20 + i * 5, 8, 0.01, 0.14, 0, 't');
  // los pedagang beratap seng beraneka
  for (let i = 0; i < 9; i++) { const a = -63 + i * 5; for (let k = 0; k < 9; k++) { const b = -7 - k * 7.8, c = [0x9a9c98, 0x8a6a54, 0xb8bab4, 0x6f8494, 0xa88a70][(i * 3 + k * 7) % 5]; pelana(g, a, 2.5 + ((i + k) % 3) * 0.18, b, 2.3, 3.8, 0.75, 'seng', c, 0xb0a890, 1); g.s('white', 0x8a7456, 0.9); for (const s of [-1, 1]) for (const q of RC ? [-3.4, 3.4] : [3.4]) g.box(a + s * 2, 0.1, b + q, 0.12, 2.6, 0.12, 0, 'fblr'); g.s('woodold', 0xd8c8a8, 0.9).box(a, 0.1, b, 3, 0.85, 6.4, 1); if (RC) for (let m = 0; m < 6; m++) g.s('white', [0xd8482c, 0xe8a03a, 0x5a9a3a, 0xb8c84a, 0x8a5a9a, 0xd8d0b0][(m + i + k) % 6], 0.7).box(a + (m % 2 - 0.5) * 1.4, 0.95, b - 2.2 + (m >> 1) * 2.1, 1.1, 0.22, 1.5); } }
  // gudang putih dan bangunan kelabu
  for (const [a, b, w, d, h, c, t] of [[-84, -42, 36, 24, 6.5, 0xf2f2ee, 1], [-71, -99, 30, 58, 8, 0xf4f4f0, 0], [-17, -106, 20, 38, 6.5, 0xb4b6b4, 1], [20, -60, 11, 38, 4.5, 0x3f78be, 1]]) { g.push(a, 0, b, t ? PI / 2 : 0); const x = t ? d : w, z = t ? w : d, [hw, hd] = [x / 2, z / 2], pj = hw > hd; g.s('plaster', PT, 0.8).box(0, 0, 0, x, h, z, 3, 'fblr'); g.pop(); g.push(a, 0, b, (t ? PI / 2 : 0) + (pj ? PI / 2 : 0)); pelana(g, 0, h, 0, Math.min(hw, hd) + 0.8, Math.max(hw, hd) + 0.8, 2.6, 'plaster', c); g.s('rolling', 0xd8dcdc, 0.6).box(0, 0.1, Math.max(hw, hd) + 0.03, 4.6, 4, 0.08, 1.5, 'f'); g.pop(); }
  daftar('kdterminal', g, 30, 34, 1100);
});

// ---- Stadion: lapangan berlintasan lari, tribun barat beratap, tribun terbuka biru-hijau ----
dua(() => {
  const g = G(), n = RC ? 20 : 8, R = 31, L = 42, lin = (r, l, y, tx, c, k) => { g.s(tx, c, 0.95); const P0 = []; for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const a = i / n * PI; P0.push([s * Math.cos(a) * r, s * (l + Math.sin(a) * r)]); } for (let i = 0; i < P0.length; i++) { const a = P0[i], b = P0[(i + 1) % P0.length]; g.tri3([0, y, 0], [b[0], y, b[1]], [a[0], y, a[1]], [0, 0, b[0] / k, b[1] / k, a[0] / k, a[1] / k]); } };
  g.s('rumput', 0xc4cf94, 0.95).box(-8, -1, 0, 124, 1.03, 166, 3, 'tfblr'); lin(R + 8, L, 0.06, 'tanah', 0xd09468, 6); lin(R, L, 0.09, 'rumput', 0xa8d070, 4);
  g.s('white', 0xf6f6f0, 0.7); const gr = (x, z, w, d) => g.box(x, 0.095, z, w, 0.01, d, 0, 't'); for (const s of [-1, 1]) { gr(s * 29, 0, 0.14, 100); gr(0, s * 50, 58, 0.14); gr(0, s * 34, 40, 0.14); for (const q of [-20, 20]) gr(q, s * 42, 0.14, 16); } gr(0, 0, 58, 0.14); for (let i = 0; i < (RC ? 40 : 14); i++) { const a = i / (RC ? 40 : 14) * PI * 2; g.push(Math.sin(a) * 9.15, 0.095, Math.cos(a) * 9.15, a); g.box(0, 0, 0, (RC ? 1.45 : 4.2), 0.01, 0.14, 0, 't'); g.pop(); }
  for (const s of [-1, 1]) { g.s('white', 0xffffff, 0.4); for (const x of [-3.66, 3.66]) g.cyl([x, 0, s * 50], [x, 2.44, s * 50], 0.07, 0.07, 8).cyl([x, 2.44, s * 50], [x, 0.05, s * 52], 0.03, 0.03, 5); g.cyl([-3.66, 2.44, s * 50], [3.66, 2.44, s * 50], 0.07, 0.07, 8); }
  // tribun barat
  const tr = (x, z, pj, und, c) => { for (let i = 0; i < und; i++) { g.s('concrete', 0xc8c8c2, 0.9).box(x - i * 0.85, 0, z, 0.86, 0.8 + i * 0.5, pj, 2, 'trfb'); g.s('white', c[i % c.length], 0.55).box(x - i * 0.85 + 0.1, 0.8 + i * 0.5, z, 0.42, 0.12, pj - 1, 0, 'tr'); } }; tr(-45, 0, 64, 16, [0xe8e6dc, 0xd8d4c6]); for (const s of [-1, 1]) tr(-45, s * 46, 25, 12, [0x3fb4c4, 0x2c98b4]);
  g.s('plaster', PT, 0.8).box(-62, 0, 0, 7, 9.5, 64, 3, 'fblr'); g.s('concrete', 0xb8b8b2, 0.9); g.s('seng', 0x9fa4a4, 0.5, 0.3); { const a = [-43, 12.6], b = [-66, 14.2]; g.quad([a[0], a[1], 34], [a[0], a[1], -34], [b[0], b[1], -34], [b[0], b[1], 34], [0, 0, 22, 8]); g.quad([a[0], a[1] - 0.25, -34], [a[0], a[1] - 0.25, 34], [b[0], b[1] - 0.25, 34], [b[0], b[1] - 0.25, -34], [0, 0, 22, 8]); g.s('white', 0x2f66b0, 0.5).box(a[0], a[1] - 0.5, 0, 0.3, 0.9, 68); } g.s('white', 0xe2e4e2, 0.4, 0.3); for (let i = 0; i < 9; i++) { const z = -32 + i * 8; g.cyl([-58, 6, z], [-59, 13.6, z], 0.16, 0.16, 7).cyl([-58.4, 9.5, z], [-46, 12.6, z], 0.08, 0.08, 5); }
  g.push(-65.5, 0, 0, -PI / 2); jendela(g, -30, 30, RC ? 14 : 6, 5.6, 2.6, 1.8, 0.05); g.s('wood', 0x5a4634, 0.7).box(0, 0.1, 0.05, 5, 3.4, 0.1, 1, 'f'); g.pop();
  // empat tiang lampu sorot
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx > 0 ? 44 : -46, z = sz * 66; g.s('white', 0xc8ccce, 0.4, 0.6).cyl([x, 0, z], [x, 26, z], 0.42, 0.22, 8); g.push(x, 26, z, Math.atan2(-x, -z), 0.35); g.box(0, 0, 0, 4.4, 2.8, 0.25); g.s('white', 0xf8f6e8, 0.3, 0.6); for (let i = 0; i < 8; i++) g.box(-1.5 + (i % 4), 0.35 + (i >> 2) * 1.2, 0.16, 0.75, 0.85, 0.08, 0, 'f'); g.pop(); }
  daftar('kdstadion', g, 124, 166, 1500);
});
// ---- Kolam renang dan GOR di sebelah stadion ----
dua(() => {
  const g = G(); g.s('concrete', 0xe0ded6, 0.92).box(-2, -0.9, -2, 146, 0.95, 116, 3, 'tfblr');
  // kolam: pelataran ubin merah-putih, kolam besar dan kolam anak, gedung ganti beratap merah
  { g.push(-42, 0.05, -28); const nx = RC ? 15 : 6, nz = RC ? 27 : 10, W = 46, D = 84; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i + 0.5) / nx * W - W / 2 - 4, z = (j + 0.5) / nz * D - D / 2; if (Math.abs(x + 4) < 11.5 && z > -24 && z < 30 || Math.abs(x + 4) < 8 && z < -28) continue; g.s('ubin', (i + j) % 2 ? 0xd88a76 : 0xf0ece2, 0.5).box(x, 0, z, W / nx, 0.06, D / nz, 1, 't'); }
    for (const [z, w, d] of [[3, 22, 52], [-35, 15, 12]]) { g.s('ubin', 0xf6f6f2, 0.4); for (const s of [-1, 1]) g.box(-4 + s * (w / 2 + 0.5), 0, z, 1, 0.35, d + 2, 1, 'tfblr').box(-4, 0, z + s * (d / 2 + 0.5), w, 0.35, 1, 1, 'tfblr'); g.s('white', 0x2fa8b8, 0.06, 0.05).box(-4, 0, z, w, 0.2, d, 0, 't'); g.s('white', 0xf0f0f0, 0.5); if (w > 20) for (let i = 1; i < 8; i++) g.box(-4 - w / 2 + i * w / 8, 0.2, z, 0.12, 0.02, d, 0, 't'); } if (RC) for (let i = 0; i < 8; i++) g.s('white', 0xf4f4f0, 0.5).box(-4 - 9.6 + i * 2.75, 0.3, -23.6, 0.6, 0.5, 0.6);
    g.s('plaster', PT, 0.8).box(24, 0, 2, 9, 4.2, 66, 3, 'fblr'); pelana(g, 24, 4.2, 2, 5.8, 34, 2.4, 'genteng', 0xa85a48); g.push(19.5, 0, 2, -PI / 2); jendela(g, -31, 31, RC ? 14 : 6, 1.2, 1.8, 1.7, 0.03); g.pop(); g.s('white', 0xd8d4c6, 0.7); for (const s of [-1, 1]) g.box(-4 + s * 23.4, 0, 0, 0.2, 2.1, 84).box(-4, 0, s * 42.4, 46.8, 2.1, 0.2); g.pop(); }
  // GOR: lengkung putih besar, sambungan pendek, dan aula kedua
  for (const [x, z, a, b, h, r] of [[35, 37, 17, 27, 6.5, 7], [60, 40, 10, 15, 5.5, 4], [91, 50, 13.5, 16, 5.5, 5]]) { if (x > 70) { g.s('concrete', 0xc4c2ba, 0.92).box(x - 8, -0.9, z - 2, 46, 0.95, 42, 4, 'tfblr'); } g.s('plaster', 0xeef0ee, 0.75).box(x, 0, z, a * 2, h, b * 2, 3, 'fblr'); g.s('white', 0x2f66b0, 0.5).box(x, h - 0.9, z, a * 2 + 0.15, 0.7, b * 2 + 0.15); lungkup(g, x, h, z, a + 0.8, b + 0.6, r, 'plaster', 0xffffff); for (const y of [0, PI]) { g.push(x, 0, z, y); jendela(g, -a + 1, a - 1, Math.round(a / 2.6), h - 3.2, 2, 1.5, b + 0.03); g.s('white', 0x35454e, 0.3, 0.3).box(0, 0.05, b + 0.03, 5, 3, 0.1, 0, 'f'); g.s('white', 0xd8dcda, 0.6).box(0, 3.3, b + 1.3, 7, 0.25, 2.8); g.pop(); } }
  daftar('kdolahraga', g, 146, 116, 1200);
});
// ---- Museum Rakyat HSS: bekas gedung juang, atap seng kelabu, teras bertiang, halaman dengan tiang bendera dan meriam ----
dua(() => {
  const g = G(); g.s('paving', 0xe2dcd0, 0.9).box(0, -0.8, 6, 36, 0.92, 40, 2, 'tfblr'); g.s('ubin', 0xd8b8a0, 0.5).box(0, 0, -3, 33, 0.55, 17, 1.2, 'tfblr'); g.s('plaster', 0xf6f3e8, 0.78).box(0, 0.5, -4.5, 31, 4.3, 12, 3, 'fblr'); g.s('concrete', 0x9aa2a4, 0.6); limas(g, 0, 4.8, -3, 17.6, 9.8, 4.4, 9, 0.1); g.s('white', 0x3a7a54, 0.55).box(0, 4.45, -3, 34.6, 0.4, 19);
  // serambi muka menjorok beratap pelana
  g.s('ubin', 0xd8b8a0, 0.5).box(0, 0, 7.6, 11, 0.55, 5, 1.2, 'tfblr'); g.s('white', 0xf8f6ee, 0.6); for (const x of [-15.6, -10.5, -4.9, 4.9, 10.5, 15.6]) g.cyl([x, 0.5, 4.9], [x, 4.5, 4.9], 0.24, 0.2, 10); for (const x of [-4.9, 4.9]) g.cyl([x, 0.5, 9.6], [x, 4.5, 9.6], 0.26, 0.22, 10); pelana(g, 0, 4.7, 5.8, 6.4, 5, 2.9, 'concrete', 0x9aa2a4, 0xf6f3e8); g.s('white', 0x3a7a54, 0.55).box(0, 4.35, 10.5, 12.2, 0.5, 0.25).box(0, 5.3, 10.56, 6.6, 1.0, 0.1);
  for (let i = 0; i < 3; i++) g.s('concrete', 0xd8d4ca, 0.8).box(0, 0, 10.4 + (2 - i) * 0.4, 7, 0.17 * (i + 1), 0.5, 1, 'ftlr'); g.s('wood', 0x3f6a4c, 0.65).box(0, 0.55, 1.52, 2.6, 3, 0.1, 1, 'f'); jendela(g, -14.6, -3, 4, 1.3, 1.5, 2.1, 1.53, 0x3a7a54); jendela(g, 3, 14.6, 4, 1.3, 1.5, 2.1, 1.53, 0x3a7a54); for (const a of [PI / 2, -PI / 2]) { g.push(0, 0, -4.5, a); jendela(g, -5, 5, 3, 1.3, 1.4, 2.1, 15.52, 0x3a7a54); g.pop(); }
  g.s('white', 0xe4e6e6, 0.35, 0.5).cyl([11, 0, 19], [11, 9, 19], 0.07, 0.04, 8); g.s('white', 0xd01f2a, 0.7).box(11.95, 8.1, 19, 1.8, 0.6, 0.03); g.s('white', 0xffffff, 0.7).box(11.95, 7.5, 19, 1.8, 0.6, 0.03); g.s('concrete', 0xd8d4ca, 0.8).box(11, 0.1, 19, 1.6, 0.5, 1.6, 1);
  g.s('white', 0x24292c, 0.5, 0.6).cyl([-10, 1.0, 17], [-10, 1.5, 19.6], 0.2, 0.13, 10); g.s('wood', 0x5a3a26, 0.8).box(-10, 0.5, 17.4, 0.5, 0.5, 1.8); for (const s of [-1, 1]) g.s('wood', 0x6a4630, 0.8).cyl([-10 + s * 0.38, 0.62, 17.6], [-10 + s * 0.5, 0.62, 17.6], 0.52, 0.52, 14); for (const s of [-1, 1]) { g.s('plaster', 0xf6f3e8, 0.75).box(s * 11, 0, 25.6, 13, 1.1, 0.3, 2); g.box(s * 4.2, 0, 25.6, 0.7, 2.4, 0.7, 2); g.s('hutan', 0x7aa84a, 0.95).box(s * 11, 0.1, 24.6, 12, 0.7, 0.9, 1); }
  daftar('kdmuseum', g, 36, 40, 900);
});
// padatan: [a, b, setengah lebar, setengah dalam, tinggi]
const PADAT = {
  kdtaqwa: [[0, 0, 19.5, 21.5, 16], [0, 0, 22.3, 24.3, 0.9]], kdpasar: [[-20, 6, 18.2, 44.3, 9], [21, -20, 18.7, 21.2, 12], [21, 27, 18.7, 21.2, 12], [8, -46, 4, 4, 9], [0, 51.2, 38, 0.9, 1.4]],
  kdterminal: [[0, -4, 10.2, 11.2, 8], [22, -6, 1.4, 20, 0.3], [-84, -42, 18, 12, 8], [-71, -99, 15, 29, 10], [-17, -106, 10, 19, 8], [20, -60, 5.5, 19, 6], ...Array.from({ length: 9 }, (_, i) => [-63 + i * 5, -38, 1.5, 34.5, 1])],
  kdstadion: [[-53, 0, 9, 32, 12], [-50, -46, 5.5, 12.5, 6], [-50, 46, 5.5, 12.5, 6]], kdolahraga: [[-46, -25, 11.6, 26.6, 0.35], [-46, -63, 8, 6.6, 0.35], [-18, -26, 4.7, 33.2, 6], [-69.4, -28, 0.2, 42, 2.1], [-46, 14.4, 23.4, 0.2, 2.1], [-46, -70.4, 23.4, 0.2, 2.1], [35, 37, 17.2, 27.2, 12], [60, 40, 10.2, 15.2, 9], [91, 50, 13.7, 16.2, 9]],
  kdmuseum: [[0, -4.5, 15.6, 6.1, 8], [11, 19, 0.5, 0.5, 9], [-10, 17.6, 0.7, 1.6, 1.4], [-11, 25.3, 6.5, 0.7, 1.1], [11, 25.3, 6.5, 0.7, 1.1]], kdbupati: [[0, 0, 27.1, 20.1, 11], ...[-7, -3.5, 3.5, 7].map((x) => [x, 25, 0.5, 0.5, 7])], kdketupat2: [[0, 0, 2.95, 2.95, 8]],
};
export const ada2 = (t) => !!PADAT[t];
export function pasang2(w, l, ke, W1) { const t = l[0], L = LAHAN_KD.find((q) => q.t === t), q = { x: l[2], z: l[3], yaw: l[4] }; const kt = t === 'kdketupat2'; w.put(t, q.x, q.z, q.yaw, 1, W1, kt ? nearestRoad(q.x + 9, q.z).y + 0.03 : L.y); if (kt) { const T = tamanKT2(); w.hit(T[0], T[1], 4.8, 1.1, T[2], 1.2, 'bangunan'); for (let k = 0; k < 4; k++) w.hit(q.x, q.z, 3.98, 1.6, k * PI / 4, k ? 1.4 : 8, 'bangunan'); w.lamps.push({ x: q.x, z: q.z, y: L.y + 7, k: 1, tr: 0.55, sinar: 0.01 }); for (let k = 0; k < 4; k++) { const [x, z] = ke(q, Math.sin(PI / 4 + k * PI / 2) * 3.3, Math.cos(PI / 4 + k * PI / 2) * 3.3); w.lamps.push({ x, z, y: L.y + 3.5, k: 1, tr: 0.12, sinar: 1 }); } } for (const [a, b, hw, hd, h] of PADAT[t]) { const [X, Z] = ke(q, a, b); w.hit(X, Z, hw, hd, q.yaw, h, 'bangunan'); } }
// Masjid Agung Taqwa digeser sedikit menjauhi pertigaan supaya pelataran dan kanopinya tidak masuk badan jalan. Dilakukan setelah kota tersusun,
// jadi letak rumah dan toko di peta tidak ikut berubah; badan padatnya mengikuti sudutnya yang serong
export function geserTaqwa(w, hapusBenda, hapusPadat) {
  const [o] = hapusBenda(w, (k) => k.t === 'kdtaqwa'); if (!o) return; hapusPadat(w, (h) => h.kind === 'bangunan' && h.x === o.x && h.z === o.z); const x = o.x - 2.7, z = o.z + 1.2; w.put('kdtaqwa', x, z, o.yaw, 1, o.tint, o.y); const l = w.LM.find((q) => q[0] === 'kdtaqwa'); l[2] = x; l[3] = z;
  for (const [a, b, h] of [[17.1, 18.6, 16], [22.3, 18, 2], [16.3, 23.9, 2], [19.4, 21, 2]]) w.hit(x, z, a, b, o.yaw, h, 'bangunan');
}
