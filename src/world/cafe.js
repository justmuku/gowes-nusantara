// Kedai kopi yang bisa dimasuki: muka kaca, teras berpayung, bar dengan mesin espresso, meja duduk, dan rak sepeda.
// Depan menghadap +z. Kaca, papan bertulisan, sepeda parkir, dan uap digambar terpisah di game/cafe.js.
// Ruang dalam: x -5..5, z -4..2; teras z 2..5,6. Lantai F di atas tanah.
import { SUMBAR, KDG } from './daerah.js';
import { Geo } from '../gfx/geo.js';
import { P, dua, RC } from './props.js';
import { pasangLantai } from './lantai.js';
import { gonjong } from './minang.js';
import { edges, nearestRoad, pointAt, terrainH } from './map.js';

export const F = 0.18, TINGGI = 3.3, BAR = 0.975, MEJA = 0.72;
export const NAMA_CAFE = KDG ? 'Warung Kopi Amandit' : SUMBAR ? 'Lapau Kopi Ranah' : 'Kedai Kopi Kayuh';
export const DALAM = { x: 4.86, zb: -3.86, zf: 2 };
// meja: [x, z, teras, kursi kiri untuk pemain, kursi kanan untuk pemain]. Kursi yang bukan untuk pemain diduduki warga yang ngopi
export const MEJAKU = [[-2.6, 0.25, 0, 1, 1], [2.5, -0.15, 0, 1, 0], [2.95, -2.7, 0, 1, 1], [-2.8, 3.85, 1, 1, 1], [3.1, 3.85, 1, 1, 0]];
export const KURSI = MEJAKU.flatMap(([x, z, , a, b]) => [a && { x: x - 0.56, z, arah: Math.PI / 2, mx: x, mz: z }, b && { x: x + 0.56, z, arah: -Math.PI / 2, mx: x, mz: z }].filter(Boolean));
export const TAMU = MEJAKU.filter((m) => !m[4]).map(([x, z]) => ({ x: x + 0.62, z, arah: -Math.PI / 2 }));
export const RAK = [[-4.0, 6.25], [-2.75, 6.25]]; // dua sepeda pengunjung di depan teras
// kaca muka: [x kiri, x kanan] tiap bidang; sela 0,4..2,0 adalah pintu yang terbuka
export const KACA = [[-4.9, -3.15], [-3.05, -1.3], [-1.2, 0.35], [2.05, 3.45], [3.55, 4.9]];

const PI = Math.PI, C = Math.cos, S = Math.sin;
const cakram = (R, x, y, z, n = 16) => R.map(([r, h]) => Array.from({ length: n }, (_, i) => [x + C(i / n * 2 * PI) * r, y + h, z + S(i / n * 2 * PI) * r]));
const cangkir = (g, x, y, z, warna = 0xf4f2ec, isi = 0) => { g.s('white', warna, 0.18).loft(cakram([[0.022, 0], [0.03, 0.006], [0.038, 0.06], [0.041, 0.072], [0.037, 0.072], [0.033, 0.058], [0.02, 0.01]], x, y, z, 12), { capB: false }); if (RC) g.push(x + 0.044, y + 0.038, z, 0, PI / 2).torus(0, 0, 0, 0.019, 0.006, 12, 5, 'y').pop(); if (isi) g.s('white', 0x8a5a34, 0.25).cyl([x, y + 0.056, z], [x, y + 0.059, z], 0.033, 0.033, 12); };
const kursi = (g, x, z, arah, teras) => { g.push(x, F, z, arah); const kayu = teras ? 0x6a4a30 : 0xb98a58; g.s('jati', kayu, 0.5).cyl([0, 0.42, 0], [0, 0.455, 0], 0.2, 0.2, RC ? 18 : 8); g.s('white', 0x1d1f22, 0.4, 0.7); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl([a * 0.17, 0, b * 0.17], [a * 0.12, 0.43, b * 0.12], 0.014, 0.014, 6); if (RC) { g.torus(0, 0.16, 0, 0.19, 0.008, 20, 5, 'y'); g.path([[-0.13, 0.44, -0.13], [-0.16, 0.68, -0.18], [-0.12, 0.82, -0.2], [0, 0.86, -0.21], [0.12, 0.82, -0.2], [0.16, 0.68, -0.18], [0.13, 0.44, -0.13]], 0.014, 7); g.s('jati', kayu, 0.5).path([[-0.15, 0.7, -0.18], [0, 0.72, -0.215], [0.15, 0.7, -0.18]], 0.028, 7); } g.pop(); };
const meja = (g, x, z, teras) => { g.s(teras ? 'white' : 'jati', teras ? 0x2c2e30 : 0xc8985c, teras ? 0.35 : 0.3, teras ? 0.6 : 0).cyl([x, F + MEJA - 0.035, z], [x, F + MEJA, z], 0.37, 0.37, RC ? 28 : 10); g.s('white', 0x1d1f22, 0.35, 0.7).cyl([x, F, z], [x, F + MEJA - 0.03, z], 0.028, 0.028, 8).cyl([x, F, z], [x, F + 0.025, z], 0.22, 0.2, RC ? 20 : 8); if (RC) { g.s('white', 0xc8b48a, 0.6).cyl([x, F + MEJA, z + 0.2], [x, F + MEJA + 0.09, z + 0.2], 0.026, 0.03, 10); g.s('white', 0x4f7a34, 0.7); for (let i = 0; i < 7; i++) g.ball(x + C(i * 2.4) * 0.025, F + MEJA + 0.115 + (i % 3) * 0.018, z + 0.2 + S(i * 2.4) * 0.025, 0.022, 0.014, 0.022, 6, 4); } };
const pot = (g, x, y, z, r, h) => { g.s('concrete', 0x8a857c, 0.75).loft(cakram([[r * 0.7, 0], [r, h], [r * 0.9, h], [r * 0.82, h - 0.05]], x, y, z, RC ? 16 : 8), { capB: false }); g.s('white', 0x3a2a1c, 0.95).cyl([x, y + h - 0.07, z], [x, y + h - 0.05, z], r * 0.85, r * 0.85, 10); const n = RC ? 34 : 8; for (let i = 0; i < n; i++) { const a = i * 2.39996, e = 0.35 + (i % 7) * 0.16, l = r * (1.3 + (i % 5) * 0.28), c = [0x3f6b2a, 0x4f8034, 0x5d9440, 0x35591f][i % 4]; const P0 = [x, y + h - 0.05, z], P1 = [x + C(a) * C(e) * l * 0.7, y + h - 0.05 + S(e) * l * 1.5, z + S(a) * C(e) * l * 0.7], P2 = [x + C(a) * C(e) * l * 1.35, y + h - 0.05 + S(e) * l * 1.75, z + S(a) * C(e) * l * 1.35], sx = -S(a) * r * 0.28, sz = C(a) * r * 0.28; g.s('white', c, 0.6); if (RC) g.path([P0, P1], 0.006, 4, false); const M = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2 + 0.02, (P1[2] + P2[2]) / 2], A = [M[0] + sx, M[1], M[2] + sz], B = [M[0] - sx, M[1], M[2] - sz]; g.tri3(P1, A, P2).tri3(P1, P2, B).tri3(P1, P2, A).tri3(P1, B, P2); } };
const gantung = (g, x, z, y) => { g.s('white', 0x17181a, 0.6).cyl([x, y + 0.2, z], [x, TINGGI + F, z], 0.006, 0.006, 4, false); g.s('white', 0x1f2a26, 0.35, 0.5).loft(cakram([[0.04, 0.2], [0.06, 0.16], [0.17, 0.02], [0.175, 0], [0.16, 0.005]], x, y, z, RC ? 20 : 8), { capA: false, capB: false }); g.s('white', 0xffe2a8, 0.3, 2).ball(x, y + 0.035, z, 0.055, 0.05, 0.055, 10, 7); };

// ---- mesin espresso dua kepala: muka kerjanya menghadap barista (-z), punggungnya berkilap menghadap tamu ----
function mesin(g, x, y, z) {
  const krom = (c = 0xd8dde2, r = 0.14) => g.s('white', c, r, 0.95);
  g.s('white', 0x2a2d31, 0.4, 0.5).box(x, y, z, 0.9, 0.05, 0.46); for (const a of [-0.4, 0.4]) for (const b of [-0.18, 0.18]) g.cyl([x + a, y - 0.001, z + b], [x + a, y + 0.02, z + b], 0.025, 0.025, 8);
  g.s('white', 0xb8321f, 0.18, 0.35).box(x, y + 0.14, z + 0.12, 0.86, 0.3, 0.2); krom(); g.box(x, y + 0.155, z + 0.222, 0.8, 0.03, 0.006).box(x, y + 0.4, z + 0.222, 0.8, 0.012, 0.006); for (const s of [-0.445, 0.445]) g.box(x + s, y + 0.05, z, 0.02, 0.4, 0.45);
  g.box(x, y + 0.44, z + 0.01, 0.92, 0.035, 0.47); g.box(x, y + 0.05, z - 0.02, 0.86, 0.09, 0.05); // badan atas, nampan penghangat cangkir
  for (const [a, b] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.24], [0.45, 0.24]]) g.cyl([x + a, y + 0.475, z + b], [x + a, y + 0.53, z + b], 0.006, 0.006, 5); g.path([[x - 0.45, y + 0.53, z - 0.22], [x - 0.45, y + 0.53, z + 0.24], [x + 0.45, y + 0.53, z + 0.24], [x + 0.45, y + 0.53, z - 0.22]], 0.006, 5);
  if (RC) for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) cangkir(g, x - 0.3 + i * 0.2, y + 0.475, z - 0.12 + k * 0.13, i % 3 ? 0xf4f2ec : 0x274a3c);
  // nampan tetes berkisi
  krom(0xb8bec4, 0.3); g.box(x, y + 0.05, z - 0.2, 0.84, 0.035, 0.18); if (RC) for (let i = 0; i < 24; i++) g.box(x - 0.39 + i * 0.034, y + 0.085, z - 0.2, 0.01, 0.006, 0.16);
  for (const s of [-0.21, 0.21]) { krom(); g.cyl([x + s, y + 0.3, z - 0.12], [x + s, y + 0.36, z - 0.12], 0.062, 0.062, 16).box(x + s, y + 0.33, z - 0.07, 0.11, 0.07, 0.1); krom(0xc8ccd2, 0.2); g.cyl([x + s, y + 0.255, z - 0.12], [x + s, y + 0.3, z - 0.12], 0.05, 0.055, 16); g.cyl([x + s, y + 0.225, z - 0.12], [x + s, y + 0.256, z - 0.12], 0.03, 0.038, 12); g.s('white', 0x141414, 0.35).cyl([x + s, y + 0.272, z - 0.16], [x + s, y + 0.255, z - 0.28], 0.017, 0.022, 10).ball(x + s, y + 0.253, z - 0.295, 0.024, 0.024, 0.026, 10, 7); krom(); g.cyl([x + s - 0.015, y + 0.225, z - 0.12], [x + s - 0.016, y + 0.2, z - 0.12], 0.006, 0.006, 6).cyl([x + s + 0.015, y + 0.225, z - 0.12], [x + s + 0.016, y + 0.2, z - 0.12], 0.006, 0.006, 6); }
  for (const s of [-1, 1]) { krom(); g.ball(x + s * 0.4, y + 0.34, z - 0.11, 0.024, 0.024, 0.024, 10, 7); g.path([[x + s * 0.4, y + 0.34, z - 0.11], [x + s * 0.43, y + 0.3, z - 0.17], [x + s * 0.45, y + 0.14, z - 0.2]], 0.009, 7); g.s('white', 0x141414, 0.4).cyl([x + s * 0.4, y + 0.375, z - 0.12], [x + s * 0.4, y + 0.375, z - 0.2], 0.022, 0.022, 10).path([[x + s * 0.43, y + 0.27, z - 0.18], [x + s * 0.436, y + 0.22, z - 0.19]], 0.014, 6); }
  for (const s of [-0.055, 0.055]) { krom(); g.cyl([x + s, y + 0.37, z - 0.1], [x + s, y + 0.37, z - 0.122], 0.04, 0.04, 18); g.s('white', 0xfbfaf6, 0.5).cyl([x + s, y + 0.37, z - 0.122], [x + s, y + 0.37, z - 0.1225], 0.033, 0.033, 18); g.s('white', 0xc02018, 0.5).cyl([x + s, y + 0.37, z - 0.124], [x + s + 0.018, y + 0.388, z - 0.124], 0.0018, 0.0012, 4); }
  g.s('white', 0x46e070, 0.4, 1.6).ball(x - 0.13, y + 0.4, z - 0.1, 0.008, 0.008, 0.006, 6, 4);
}
function penggiling(g, x, y, z) { g.s('white', 0x202326, 0.3, 0.4).box(x, y, z, 0.19, 0.3, 0.26); g.s('white', 0xd0d4da, 0.2, 0.9).cyl([x, y + 0.3, z], [x, y + 0.34, z], 0.075, 0.075, 16); g.box(x, y + 0.14, z - 0.14, 0.06, 0.09, 0.04).box(x, y + 0.03, z - 0.17, 0.12, 0.012, 0.09); g.s('white', 0x3a1e10, 0.5).loft(cakram([[0.05, 0], [0.082, 0.07]], x, y + 0.34, z, 14)); if (RC) for (let i = 0; i < 40; i++) g.s('white', [0x3a1e10, 0x4a2814, 0x2c160a][i % 3], 0.4).ball(x + C(i * 2.4) * 0.074 * Math.sqrt((i + 0.5) / 40), y + 0.412 + (i % 3) * 0.004, z + S(i * 2.4) * 0.074 * Math.sqrt((i + 0.5) / 40), 0.011, 0.007, 0.007, 6, 4); g.s('white', 0x17181a, 0.35).cyl([x, y + 0.535, z], [x, y + 0.556, z], 0.108, 0.1, 18); }
const croissant = (g, x, y, z, a) => { g.push(x, y, z, a); for (let i = -2; i <= 2; i++) { const k = 1 - Math.abs(i) * 0.24; g.s('white', i % 2 ? 0xc8812e : 0xdb9a40, 0.45).ball(i * 0.03, 0.026 * k, Math.abs(i) * Math.abs(i) * 0.007, 0.024, 0.027 * k, 0.038 * k, 10, 6); } g.pop(); };
const kue = (g, x, y, z) => { g.s('white', 0x5a3018, 0.6).cyl([x, y, z], [x, y + 0.05, z], 0.07, 0.07, 14); g.s('white', 0xf6ead0, 0.5).cyl([x, y + 0.05, z], [x, y + 0.062, z], 0.071, 0.071, 14); g.s('white', 0xc02030, 0.35).ball(x, y + 0.07, z, 0.015, 0.013, 0.015, 8, 5); };

function bangun() {
  const g = new Geo(), H = TINGGI, Y = F + H, sb = SUMBAR;
  const lantai = sb ? 'parket' : 'parket', dinding = sb ? ['jati', 0x9a6a42] : ['brick', 0xd8b8a0], putih = sb ? ['jati', 0xc89a68] : ['plaster', 0xf2ece0];
  // pondasi, lantai dalam, dek teras
  g.s('concrete', 0xb8b2a6, 0.9).box(0, -1.5, 0.7, 10.5, 1.5 + F - 0.012, 9.9, 2, 'fblr'); g.s('concrete', 0xc0bab0, 0.9).quad([-5.25, F - 0.012, 5.65], [5.25, F - 0.012, 5.65], [5.25, F - 0.012, -4.25], [-5.25, F - 0.012, -4.25], [0, 0, 5, 5]);
  g.s(lantai, sb ? 0xb88a5c : 0xd0b08c, 0.32).quad([-5, F, 2], [5, F, 2], [5, F, -4], [-5, F, -4], [0, 0, 5, 3]);
  for (let i = 0; i < 26; i++) g.s('wood', [0xa87c54, 0x946a44, 0xb48a60][i % 3], 0.7).box(-5.07 + i * 0.4056, F - 0.02, 3.82, 0.39, 0.02, 3.6, 0.9, 't');
  g.s('concrete', 0xc8c2b6, 0.92).quad([-1, 0.02, 6.5], [2.6, 0.02, 6.5], [2.6, F - 0.01, 5.65], [-1, F - 0.01, 5.65], [0, 0, 2, 0.5]);
  // dinding: luar dan dalam. Kanan berjendela lebar
  const tembok = (ax, az, bx, bz, y0, y1, [t, c], k = 1.2) => { const L = Math.hypot(bx - ax, bz - az); g.s(t, c, 0.88).quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [0, 0, L / k, (y1 - y0) / k]); };
  tembok(-5.15, -4.15, -5.15, 2, -0.1, Y + 0.45, dinding); tembok(-5, 2, -5, -4, F, Y, dinding); tembok(5.15, -4.15, -5.15, -4.15, -0.1, Y + 0.45, dinding); tembok(-5, -4, 5, -4, F, Y, putih, 2);
  for (const s of [[5.15, 2, 5.15, -4.15, -0.1, Y + 0.45, dinding], [5, -4, 5, 2, F, Y, putih, 2]]) { const [ax, az, bx, bz, y0, y1, m, k] = s, naik = az < bz, z1 = -1.6, z2 = 1.0, a = naik ? z1 : z2, b = naik ? z2 : z1; tembok(ax, az, ax, a, y0, y1, m, k); tembok(ax, a, ax, b, y0, F + 0.85, m, k); tembok(ax, a, ax, b, F + 2.55, y1, m, k); tembok(ax, b, ax, bz, y0, y1, m, k); }
  g.s('white', 0x1c1d1f, 0.4, 0.6); for (const x of [5, 5.15]) { for (const z of [-1.6, -0.73, 0.13, 1.0]) g.box(x, F + 0.85, z, 0.05, 1.7, 0.05); g.box(x, F + 0.82, -0.3, 0.09, 0.05, 2.7).box(x, F + 2.53, -0.3, 0.09, 0.05, 2.7); }
  g.s('jati', 0x8a5c38, 0.4).box(5.02, F + 0.79, -0.3, 0.2, 0.04, 2.8, 1);
  // ujung dinding samping di muka, balok di atas kaca, rangka hitam
  g.s(dinding[0], dinding[1], 0.88); for (const s of [-1, 1]) g.box(s * 5.075, -0.1, 2.0, 0.19, Y + 0.55, 0.2, 1.2, 'fblr');
  g.s('white', 0x1c1d1f, 0.38, 0.65); for (const x of [-4.95, -3.1, -1.25, 0.4, 2.0, 3.5, 4.95]) g.box(x, F, 2.0, 0.07, 2.62, 0.09); g.box(0, F + 2.6, 2.0, 10, 0.09, 0.11); for (const [a, b] of KACA) { g.box((a + b) / 2, F, 2.0, b - a + 0.1, 0.09, 0.09); g.box((a + b) / 2, F + 2.12, 2.0, b - a, 0.045, 0.06); }
  g.s('jati', 0x8a5c38, 0.45); for (let i = 0; i < 50; i++) g.box(-4.9 + i * 0.2, F + 2.69, 2.02, 0.12, H - 2.69 + 0.04, 0.06, 1, 'flr'); g.s('white', 0x1c1d1f, 0.7).quad([-5, F + 2.69, 1.985], [5, F + 2.69, 1.985], [5, Y, 1.985], [-5, Y, 1.985]); g.quad([5, F + 2.69, 1.97], [-5, F + 2.69, 1.97], [-5, Y, 1.97], [5, Y, 1.97]);
  // daun pintu terbuka ke luar
  g.push(2.0, F, 2.04, PI * 0.5); g.s('white', 0x1c1d1f, 0.38, 0.65).box(-0.03, 0.02, 0, 0.06, 2.55, 0.05).box(-1.52, 0.02, 0, 0.06, 2.55, 0.05).box(-0.78, 0.02, 0, 1.5, 0.14, 0.05).box(-0.78, 2.5, 0, 1.5, 0.07, 0.05); g.s('white', 0xd8c89a, 0.25, 0.9).path([[-1.4, 0.9, 0.06], [-1.4, 1.35, 0.06]], 0.016, 8); g.pop();
  // plafon berbalok
  g.s('plaster', sb ? 0xe8d8bc : 0xf6f2ea, 0.9).quad([-5, Y, -4], [5, Y, -4], [5, Y, 2], [-5, Y, 2], [0, 0, 5, 3]); g.s('jati', 0x6a4428, 0.6); for (const x of [-3.4, -1.1, 1.2, 3.5]) g.box(x, Y - 0.14, -1, 0.14, 0.14, 6, 1.2, 'lru');
  if (sb) {
    g.s('white', 0x2a2422, 0.7).box(0, Y, -1.0, 10.6, 0.12, 6.5);
    gonjong(g, { y: Y + 0.14, L: 5.9, Lt: 6.9, W: 3.7, H: 1.15, U: 1.35, z: -1.0 }); gonjong(g, { y: Y + 0.95, L: 3.0, Lt: 3.9, W: 1.9, H: 0.95, U: 1.25, z: -1.0 });
    g.s('ukir', 0xffffff, 0.75).quad([-5.1, Y - 0.02, 2.08], [5.1, Y - 0.02, 2.08], [5.1, Y + 0.44, 2.08], [-5.1, Y + 0.44, 2.08], [0, 0, 6, 1]); for (const s of [-1, 1]) g.push(s * 5.17, 0, -1, s * PI / 2).quad([-3, F + 0.02, 0], [3, F + 0.02, 0], [3, F + 0.8, 0], [-3, F + 0.8, 0], [0, 0, 4, 1]).pop();
  } else {
    g.s('concrete', 0x4a4c4e, 0.9).box(0, Y + 0.16, -1.05, 10.3, 0.1, 6.2, 2, 't'); g.s('white', 0x2a2c2e, 0.6, 0.3); g.box(0, Y + 0.45, 2.06, 10.5, 0.08, 0.2).box(0, Y + 0.45, -4.1, 10.5, 0.08, 0.2).box(-5.1, Y + 0.45, -1.05, 0.2, 0.08, 6.1).box(5.1, Y + 0.45, -1.05, 0.2, 0.08, 6.1);
    g.s('white', 0x23403a, 0.75).quad([-5.1, Y - 0.04, 2.08], [5.1, Y - 0.04, 2.08], [5.1, Y + 0.45, 2.08], [-5.1, Y + 0.45, 2.08]); g.s('white', 0x9aa0a4, 0.5, 0.6); for (const x of [-2.6, 3.0]) { g.box(x, Y + 0.16, -2.4, 0.9, 0.45, 0.7); g.cyl([x, Y + 0.61, -2.4], [x, Y + 0.64, -2.4], 0.26, 0.26, 16); }
  }
  // kanopi teras
  for (let i = 0; i < 20; i++) { const x0 = -5.1 + i * 0.51, c = i % 2 ? 0xf0e8d8 : sb ? 0x8a1c14 : 0x2f5a4a; g.s('kain', c, 0.85).quad([x0, F + 2.38, 3.05], [x0 + 0.51, F + 2.38, 3.05], [x0 + 0.51, F + 2.66, 2.08], [x0, F + 2.66, 2.08], [0, 0, 1, 2]).quad([x0 + 0.51, F + 2.375, 3.05], [x0, F + 2.375, 3.05], [x0, F + 2.655, 2.08], [x0 + 0.51, F + 2.655, 2.08], [0, 0, 1, 2]); g.quad([x0, F + 2.24, 3.055], [x0 + 0.51, F + 2.24, 3.055], [x0 + 0.51, F + 2.38, 3.055], [x0, F + 2.38, 3.055]).quad([x0 + 0.51, F + 2.24, 3.05], [x0, F + 2.24, 3.05], [x0, F + 2.38, 3.05], [x0 + 0.51, F + 2.38, 3.05]); }
  // ---- meja bar: bilah kayu tegak di muka, permukaan batu ----
  g.s('white', 0x23211f, 0.7).box(-2.5, F, -1.93, 4.2, BAR - 0.05, 0.5); g.s('jati', 0xb4845a, 0.45); if (RC) for (let i = 0; i < 52; i++) g.box(-4.575 + i * 0.0815, F + 0.08, -1.665, 0.055, BAR - 0.16, 0.035, 0.9, 'flr'); else g.box(-2.5, F + 0.08, -1.67, 4.2, BAR - 0.16, 0.02, 0.9, 'f');
  g.s('concrete', 0xe8e4dc, 0.18).box(-2.5, F + BAR - 0.05, -1.91, 4.34, 0.05, 0.66, 1.6); g.s('white', 0xd8c89a, 0.3, 0.9).path([[-4.6, F + 0.2, -1.52], [-0.4, F + 0.2, -1.52]], 0.018, 8); for (const x of [-4.4, -2.5, -0.6]) g.cyl([x, F, -1.52], [x, F + 0.2, -1.52], 0.014, 0.014, 6);
  const T = F + BAR; mesin(g, -2.75, T, -1.9); penggiling(g, -3.55, T, -1.92); if (RC) penggiling(g, -3.83, T, -1.92);
  // seduh manual: dripper di atas server kaca, ceret leher angsa
  for (const x of [-4.4, -4.14]) { g.s('jati', 0x8a5c38, 0.5).box(x, T, -1.85, 0.17, 0.015, 0.17).box(x - 0.07, T, -1.85, 0.015, 0.19, 0.04).box(x, T + 0.175, -1.85, 0.16, 0.014, 0.12); g.s('white', 0xf2efe8, 0.2).loft(cakram([[0.022, 0], [0.066, 0.075], [0.072, 0.078], [0.06, 0.076]], x, T + 0.19, -1.85, 14), { capB: false }); g.s('white', 0x3a1c0e, 0.1).cyl([x, T + 0.017, -1.85], [x, T + 0.075, -1.85], 0.05, 0.044, 14); }
  g.s('white', 0x1a1c1e, 0.25, 0.7).loft(cakram([[0.07, 0], [0.078, 0.02], [0.055, 0.13], [0.03, 0.15]], -4.42, T, -2.1, 16)); g.path([[-4.36, T + 0.04, -2.1], [-4.3, T + 0.08, -2.1], [-4.28, T + 0.15, -2.1], [-4.24, T + 0.17, -2.1]], [0.012, 0.009, 0.007, 0.005], 8); g.path([[-4.46, T + 0.13, -2.1], [-4.52, T + 0.14, -2.1], [-4.51, T + 0.05, -2.1]], 0.011, 7);
  // etalase kue: rangka kuningan (kacanya digambar terpisah)
  g.s('jati', 0x8a5c38, 0.45).box(-1.25, T, -1.9, 0.92, 0.04, 0.46, 1); g.s('white', 0xc8a860, 0.25, 0.9); for (const a of [-1.71, -0.79]) for (const b of [-2.12, -1.68]) g.box(a, T + 0.04, b, 0.015, 0.38, 0.015); for (const b of [-2.12, -1.68]) g.box(-1.25, T + 0.41, b, 0.93, 0.015, 0.015); for (const a of [-1.71, -0.79]) g.box(a, T + 0.41, -1.9, 0.015, 0.015, 0.45);
  g.s('white', 0xf4f0e6, 0.3).box(-1.25, T + 0.22, -1.9, 0.9, 0.008, 0.42); for (let i = 0; i < 4; i++) { croissant(g, -1.56 + i * 0.2, T + 0.04, -1.84, 0.5); croissant(g, -1.5 + i * 0.19, T + 0.04, -2.0, -0.4); } for (let i = 0; i < 4; i++) kue(g, -1.54 + i * 0.19, T + 0.228, -1.9);
  // kasir
  g.s('white', 0x1a1c1e, 0.3, 0.4).box(-0.62, T, -1.95, 0.2, 0.012, 0.16).cyl([-0.62, T, -1.95], [-0.62, T + 0.1, -1.95], 0.014, 0.014, 6); g.push(-0.62, T + 0.16, -1.96, 0, -0.3).box(0, -0.085, 0, 0.3, 0.2, 0.018).s('white', 0x9fd0c0, 0.2, 1.4).box(0, -0.07, -0.011, 0.26, 0.17, 0.002, 0, 'b').pop();
  g.s('white', 0xd8c89a, 0.3, 0.8).cyl([-0.46, T, -1.7], [-0.46, T + 0.14, -1.7], 0.048, 0.048, 12);
  // ---- rak belakang: lemari, rak kayu, stoples kopi, cangkir, karung biji ----
  g.s('white', 0x23403a, 0.55).box(-2.5, F, -3.74, 4.4, 0.86, 0.46); g.s('jati', 0x9a6c44, 0.4).box(-2.5, F + 0.86, -3.73, 4.5, 0.04, 0.52, 1.2); g.s('white', 0xd8c89a, 0.3, 0.9); for (let i = 0; i < 5; i++) { g.box(-4.26 + i * 0.88, F + 0.56, -3.5, 0.18, 0.018, 0.02); g.s('white', 0x17302a, 0.6).box(-3.82 + i * 0.88, F + 0.06, -3.508, 0.012, 0.74, 0.004); g.s('white', 0xd8c89a, 0.3, 0.9); }
  for (const y of [1.42, 1.86]) { g.s('jati', 0x9a6c44, 0.45).box(-2.5, F + y, -3.86, 4.3, 0.035, 0.26, 1.2); g.s('white', 0x1c1d1f, 0.4, 0.7); for (const x of [-4.55, -2.5, -0.45]) g.box(x, F + y - 0.14, -3.97, 0.02, 0.14, 0.02).box(x, F + y - 0.01, -3.87, 0.02, 0.012, 0.22); }
  if (RC) { for (let i = 0; i < 9; i++) { const x = -4.4 + i * 0.3; g.s('white', [0x3a1e10, 0x5a3018, 0x2c160a, 0x6a4a20][i % 4], 0.5).cyl([x, F + 1.458, -3.86], [x, F + 1.63, -3.86], 0.066, 0.066, 14); g.s('white', 0xc8d4d8, 0.05, 0.3).torus(x, F + 1.66, -3.86, 0.066, 0.005, 18, 5, 'y'); g.s('jati', 0xc8985c, 0.5).cyl([x, F + 1.665, -3.86], [x, F + 1.695, -3.86], 0.058, 0.058, 14); g.s('white', 0xf0e8d0, 0.8).box(x, F + 1.5, -3.792, 0.07, 0.055, 0.002, 0, 'f'); }
    for (let i = 0; i < 9; i++) { cangkir(g, -1.6 + i * 0.13, F + 1.458, -3.86, i % 2 ? 0xf4f2ec : 0x274a3c); if (i < 8) cangkir(g, -1.53 + i * 0.13, F + 1.53, -3.86, 0xf4f2ec); }
    for (let i = 0; i < 12; i++) { const x = -4.35 + i * 0.34, c = [0x8a2a14, 0x2f5a4a, 0xd8a040, 0x3a3230][i % 4]; g.s('white', c, 0.6).box(x, F + 1.895, -3.86, 0.15, 0.23 - (i % 3) * 0.02, 0.08); g.s('white', 0xf0e8d0, 0.8).box(x, F + 1.95, -3.818, 0.1, 0.07, 0.002, 0, 'f'); }
    for (let i = 0; i < 6; i++) cangkir(g, -4.3 + i * 0.11, F + 0.9, -3.66, 0xf4f2ec); g.s('white', 0xd8dde0, 0.2, 0.9); for (const x of [-0.75, -0.95]) g.cyl([x, F + 0.9, -3.68], [x, F + 1.07, -3.68], 0.055, 0.042, 12); }
  for (const [x, z, a] of [[0.25, -3.6, 0.2], [0.75, -3.66, -0.4]]) { g.s('karung', 0xd8c8a0, 0.95).loft(cakram([[0.17, 0], [0.22, 0.14], [0.2, 0.38], [0.15, 0.46], [0.18, 0.52], [0.15, 0.5]], x, F, z, 14), { capB: false }); g.s('white', 0x3a1e10, 0.6).cyl([x, F + 0.43, z], [x, F + 0.45, z], 0.15, 0.15, 14); if (RC) for (let i = 0; i < 30; i++) g.s('white', [0x3a1e10, 0x4a2814][i % 2], 0.4).ball(x + C(i * 2.4 + a) * 0.13 * Math.sqrt(i / 30), F + 0.46, z + S(i * 2.4 + a) * 0.13 * Math.sqrt(i / 30), 0.014, 0.008, 0.009, 6, 4); }
  // lampu gantung
  for (const x of [-4.0, -2.9, -1.8, -0.7]) gantung(g, x, -1.85, F + 2.25); for (const [x, z, teras] of MEJAKU) if (!teras) gantung(g, x, z, F + 2.1);
  // meja & kursi
  for (const [x, z, teras, a, b] of MEJAKU) { meja(g, x, z, teras); if (a) kursi(g, x - 0.56, z, PI / 2, teras); if (b) kursi(g, x + 0.56, z, -PI / 2, teras); }
  // cangkir di meja tamu
  for (const q of TAMU) cangkir(g, q.x - 0.46, F + MEJA, q.z - 0.12, 0xf4f2ec, 1);
  // tanaman
  pot(g, 4.55, F, 1.55, 0.2, 0.42); pot(g, -4.6, F, 1.5, 0.18, 0.38); pot(g, 4.5, F, -3.5, 0.24, 0.5); pot(g, 0.1, F, 2.35, 0.17, 0.4); pot(g, 2.3, F, 2.35, 0.17, 0.4); for (const x of [-4.85, -1.0, 0.95, 4.85]) pot(g, x, F, 5.25, 0.2, 0.34);
  // hiasan dinding: peta rute dan bingkai
  for (const [x, w, h] of [[1.75, 0.62, 0.82], [2.55, 0.42, 0.56], [3.15, 0.42, 0.56]]) { g.s('jati', 0x3a2416, 0.45).box(x, F + 1.75 - h / 2, -3.975, w + 0.07, h + 0.07, 0.03); g.s('white', 0xf0e8d4, 0.8).box(x, F + 1.785 - h / 2, -3.956, w, h, 0.004, 0, 'f'); g.s('white', 0x2f5a4a, 0.7); if (RC) g.path([[x - w * 0.38, F + 1.6, -3.95], [x - w * 0.1, F + 1.82, -3.95], [x + w * 0.05, F + 1.68, -3.95], [x + w * 0.36, F + 1.9, -3.95]], 0.008, 4); g.s('white', 0xc84a2a, 0.6).ball(x + w * 0.36, F + 1.9, -3.95, 0.022, 0.022, 0.006, 8, 5); }
  // gantungan sepeda di dinding bata kiri: dua pasak kayu
  g.s('jati', 0x6a4428, 0.5); for (const z of [-0.75, 0.35]) g.box(-4.88, F + 1.72, z, 0.24, 0.05, 0.08);
  // ---- teras: payung, lampu untai, rak sepeda ----
  for (const [x, z, teras] of MEJAKU) if (teras) { g.s('white', 0x6a5a48, 0.4, 0.3).cyl([x, F + MEJA, z - 0.02], [x, F + 2.22, z - 0.02], 0.018, 0.018, 8); const n = 10, c = sb ? 0x8a1c14 : 0xe8dcc0, R = 0.95; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, A = [x + C(a) * R, F + 1.98, z + S(a) * R], B = [x + C(b) * R, F + 1.98, z + S(b) * R], T0 = [x, F + 2.26, z]; g.s('kain', c, 0.85).tri3(A, T0, B).tri3(B, T0, A).quad([A[0], A[1] - 0.09, A[2]], [B[0], B[1] - 0.09, B[2]], B, A).quad([B[0], B[1] - 0.09, B[2]], [A[0], A[1] - 0.09, A[2]], A, B); if (RC) g.s('white', 0x6a5a48, 0.4, 0.3).cyl(T0, A, 0.006, 0.006, 4, false); } g.s('white', 0xc8a860, 0.3, 0.8).ball(x, F + 2.29, z, 0.03, 0.04, 0.03, 8, 6); }
  g.s('white', 0x1c1d1f, 0.5, 0.5); for (const x of [-5.1, 5.1]) g.cyl([x, F, 5.5], [x, F + 2.75, 5.5], 0.035, 0.03, 8);
  for (const x of [-5.1, 5.1]) for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8, P0 = (t) => [x, F + 2.72 - S(t * PI) * 0.22, 5.5 - t * 3.42]; g.s('white', 0x151515, 0.7).cyl(P0(a), P0(b), 0.004, 0.004, 4, false); const q = P0(a + 0.0625); g.s('white', 0xffd890, 0.3, 2).ball(q[0], q[1] - 0.045, q[2], 0.028, 0.038, 0.028, 8, 6); }
  for (let i = 0; i < 16; i++) { const a = i / 16, P0 = (t) => [-5.1 + t * 10.2, F + 2.72 - S(t * PI) * 0.34, 5.5]; g.s('white', 0x151515, 0.7).cyl(P0(a), P0(a + 1 / 16), 0.004, 0.004, 4, false); const q = P0(a + 1 / 32); g.s('white', 0xffd890, 0.3, 2).ball(q[0], q[1] - 0.045, q[2], 0.028, 0.038, 0.028, 8, 6); }
  g.s('white', 0x3a3e42, 0.35, 0.8); for (const x of [-4.62, -3.38, -2.14]) g.path([[x, 0, 6.05], [x, 0.62, 6.05], [x, 0.74, 6.2], [x, 0.74, 6.4], [x, 0.62, 6.55], [x, 0, 6.55]], 0.022, 8, false);
  return g;
}

dua(() => { const g = bangun(); if (RC || !P.cafe) P.cafe = { geo: g.rapikan(0.006).build(), w: 10.6, d: 11, far: 700, near: 0 }; else P.cafe.jauh = g.rapikan(0.02).build(); });

// ---- letak: di tepi jalan kota yang datar, dekat tempat mulai ----
const DEPAN = 7.3; // jarak pusat bangunan ke tepi trotoar
export const diCafe = (q, a, b) => [q.x + C(q.yaw) * a + S(q.yaw) * b, q.z - S(q.yaw) * a + C(q.yaw) * b];
export const keCafe = (q, x, z) => { const dx = x - q.x, dz = z - q.z, c = C(q.yaw), s = S(q.yaw); return [dx * c - dz * s, dx * s + dz * c]; };
export function pasangCafe(w, hapusBenda, hapusPadat) {
  const T = KDG ? [120, -420] : SUMBAR ? [760, -330] : [300, 150]; let best = null, bs = 1e9;
  const sesak = (x, z) => w.LM.some((l) => Math.hypot(l[2] - x, l[3] - z) < 30) || w.lahan.some((l) => Math.hypot(l.x - x, l.z - z) < Math.hypot(l.hw, l.hd) + 9) || (w.rumahku || []).some((r) => Math.hypot(r.x - x, r.z - z) < 24) || (w.bengkel || []).some((r) => Math.hypot(r.x - x, r.z - z) < 17) || (w.kopdes || []).some((r) => Math.hypot(r.x - x, r.z - z) < 40);
  // bangunan besar yang tapaknya menimpa lahan cafe (pusatnya boleh di luar lahan)
  const tertimpa = (q) => { const titik = []; for (let a = -6; a <= 6; a += 1.5) for (let b = -5.5; b <= 6.5; b += 1.5) titik.push(diCafe(q, a, b)); return w.cells.some((c) => c.some((o) => { const d = P[o.t]; if (!d || !(d.w > 6) || Math.abs(o.x - q.x) > 45 || Math.abs(o.z - q.z) > 45) return false; const k = C(o.yaw), m = S(o.yaw), hw = d.w * (o.s || 1) / 2 + 0.2, hd = d.d * (o.s || 1) / 2 + 0.2; return titik.some(([X, Z]) => { const dx = X - o.x, dz = Z - o.z; return Math.abs(dx * k - dz * m) < hw && Math.abs(dx * m + dz * k) < hd; }); })); };
  for (const R of [450, 1100, 2600]) { for (const e of edges) { if (e.t.layang || e.t.id > 3) continue; for (let s = 16; s < e.len - 16; s += 4) { const c = pointAt(e, s, 0, {}), D = Math.hypot(c.x - T[0], c.z - T[1]); if (D > R || D > bs) continue;
    for (const sd of [1, -1]) { const p = pointAt(e, s, sd * (e.t.hw + DEPAN + 1.2), {}), q = { x: p.x, z: p.z, yaw: Math.atan2(p.tz * sd, -p.tx * sd) }; if (sesak(q.x, q.z)) continue; let lo = 1e9, hi = -1e9, ok = true; for (const a of [-5.6, 0, 5.6]) for (const b of [-4.6, 0, 3, 7]) { const [X, Z] = diCafe(q, a, b), h = terrainH(X, Z); lo = Math.min(lo, h); hi = Math.max(hi, h); if (nearestRoad(X, Z).edge < 0.9) ok = false; } const jalan = pointAt(e, s, 0, {}).y; if (!ok || lo < 1 || hi - lo > 0.6 || Math.abs(hi - jalan) > 0.6 || tertimpa(q)) continue;
      const k = D + (hi - lo) * 400 + Math.abs(hi - jalan) * 200; if (k < bs) { bs = k; best = { ...q, y: hi - 0.05, e, s, sd }; } } } } if (best) break; }
  w.cafe = null; if (!best) return; const q = w.cafe = { nama: NAMA_CAFE, x: best.x, z: best.z, yaw: best.yaw, y: best.y };
  const kena = (o) => { const [a, b] = keCafe(q, o.x, o.z); return Math.abs(a) < 7.4 && b > -6.4 && b < DEPAN + 1.6; }; hapusBenda(w, kena); hapusPadat(w, kena);
  w.put('cafe', q.x, q.z, q.yaw, 1, [1, 1, 1], q.y);
  const hit = (a, b, hw, hd, h, k) => { const [X, Z] = diCafe(q, a, b); return w.hit(X, Z, hw, hd, q.yaw, h, k); };
  hit(-5.08, -1.05, 0.12, 3.1, 4, 'bangunan'); hit(5.08, -1.05, 0.12, 3.1, 4, 'bangunan'); hit(0, -4.08, 5.1, 0.12, 4, 'bangunan'); hit(-2.32, 2.0, 2.72, 0.07, 4, 'bangunan'); hit(3.55, 2.0, 1.55, 0.07, 4, 'bangunan'); hit(2.0, 2.8, 0.05, 0.76, 2.6, 'pagar');
  hit(-2.5, -1.91, 2.18, 0.34, 1.1, 'pagar'); hit(-2.5, -3.74, 2.22, 0.24, 0.9, 'pagar'); hit(0.5, -3.64, 0.5, 0.24, 0.5, 'pagar');
  for (const [x, z] of MEJAKU) hit(x, z, 0.24, 0.24, MEJA, 'pagar'); for (const s of [-5.1, 5.1]) hit(s, 5.5, 0.06, 0.06, 2.7, 'tiang'); hit(-3.38, 6.3, 1.35, 0.14, 0.75, 'pagar');
  { const [X, Z] = diCafe(q, 0, 0.7); q.kunci = w.hit(X, Z, 5.4, 5.2, q.yaw, 0.05, 'bangunan'); }
  { const [X, Z] = diCafe(q, 0, 0.7); pasangLantai({ x: X, z: Z, yaw: q.yaw, hw: 5.2, hd: 4.95, y: q.y + F, landai: 0.85 }); }
  for (const [a, b, h] of [[-2.5, -1.6, 2.6], [2.6, -1.2, 2.6], [0, 3.9, 2.6]]) { const [X, Z] = diCafe(q, a, b); w.lamps.push({ x: X, z: Z, y: q.y + h, tr: 0.3, sinar: 0.6 }); }
  { const [a, b] = diCafe(q, 1.2, 2.0), g = pointAt(best.e, best.s, best.sd * (best.e.t.hw - 0.7), {}); q.px = a; q.pz = b; q.jx = g.x; q.jz = g.z; q.jy = g.y; }
  w.LM.push(['cafe', q.nama, q.x, q.z, q.yaw]);
}
