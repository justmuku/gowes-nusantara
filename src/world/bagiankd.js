// Bagian bangunan kantor Kandangan: papan nama, pagar tiang putih bertopi kuning, dinding berjendela, atap, tiang bendera, menara, dan pola ketupat. Rupanya mengikuti bangunan aslinya.
import { RC, hip } from './props.js';
import { jendela } from './banjar2.js';
import { kain } from '../gfx/bendera.js';
const PI = Math.PI;
export const KREM = 0xeadfc6, PUTIH = 0xf3f1ea, BATA = 0xb8704c, HITAM = 0x23272a, EMAS = 0xd9ab48, TOSCA = 0x2f9488, BIRU = 0x5a8ccc, MERAHT = 0xc96a52;
// papan nama baris ke-i (tools/papan_kd3.py), menghadap +z, tepi bawah di y
export const papanN = (g, i, x, y, z, w, h, t = 0.08, col = 0xffffff) => { const k = i % 8; g.s('concrete', 0x6a6a6a, 0.7).box(x, y - 0.04, z - t / 2 - 0.004, w + 0.1, h + 0.08, t, 1, 'lrtub'); g.s('papankd' + (4 + (i >> 3)), col, 0.55, 2); g.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], [0, 1 - (k + 1) / 8, 1, 1 - k / 8]); };
// pagar lurus dari a ke b [x, z]: dinding rendah, jeruji besi, tiang bertopi
export function pagarKD(g, a, b, o = {}) {
  const { h = 1.3, tb = 0.42, td = 0xe9e4d4, ti = 0xf3f1ea, tp = 0xe2b24c, bs = HITAM, uj = 0, jr = 3, wajik = 0, segi = 0, awal = 1, akhir = 1, lt = 0.4 } = o, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / jr)); g.push(a[0], 0, a[1], Math.atan2(-dz, dx));
  g.s('plaster', td, 0.82).box(l / 2, -0.4, 0, l, tb + 0.4, 0.18, 2, 'fblrt');
  if (segi) { // jeruji bermotif segi enam bersarang
    g.s('white', 0x1c1e20, 0.55, 0.3).box(l / 2, tb, 0, l, 0.05, 0.05).box(l / 2, h - 0.08, 0, l, 0.05, 0.05); for (let i = 0; i < n; i++) { const c = (i + 0.5) * l / n, y = (tb + h) / 2; for (const [r, t] of RC ? [[0.4, 0.07], [0.22, 0.06]] : [[0.36, 0.1]]) for (let k = 0; k < 6; k++) { const p = k * PI / 3, q = p + PI / 3, x0 = c + Math.cos(p) * r, y0 = y + Math.sin(p) * r, x1 = c + Math.cos(q) * r, y1 = y + Math.sin(q) * r; g.push((x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0)).box(0, -t / 2, 0, r + 0.03, t, 0.05, 0).pop(); } for (const s of [-1, 1]) for (const e of RC ? [0.42, 0.66, 0.9] : [0.7]) { const w = l / n / 2 - 0.2; if (e * w > 0.42) g.box(c + s * e * w, tb, 0, 0.07, h - tb, 0.05, 0, 'flrb'); } }
  } else { g.s('white', bs, 0.5, 0.5).box(l / 2, h - 0.16, 0, l, 0.045, 0.045, 0, 'fbtu').box(l / 2, tb + 0.1, 0, l, 0.045, 0.045, 0, 'fbtu'); const m = Math.round(l / (RC ? 0.17 : 0.6)); for (let i = 1; i < m; i++) { const x = i / m * l; g.box(x, tb, 0, RC ? 0.024 : 0.05, h - tb, RC ? 0.024 : 0.03, 0, 'fblr'); } if (uj && RC) { g.s('white', uj, 0.35, 0.7); for (let i = 1; i < m; i++) { const x = i / m * l; g.tri3([x - 0.035, h, 0.013], [x + 0.035, h, 0.013], [x, h + 0.13, 0.013]); g.tri3([x + 0.035, h, -0.013], [x - 0.035, h, -0.013], [x, h + 0.13, -0.013]); } } }
  if (wajik) { g.s('white', 0x3a3a3a, 0.7); for (let i = 0; i < n; i++) { const c = (i + 0.5) * l / n; for (const s of [1, -1]) { const z = s * 0.1, q = [[c - 0.45 * s, tb / 2 + 0.02, z], [c, 0.07, z], [c + 0.45 * s, tb / 2 + 0.02, z], [c, tb - 0.04, z]]; g.quad(...q); } } }
  for (let i = awal ? 0 : 1; i <= (akhir ? n : n - 1); i++) { const x = i / n * l; g.s('plaster', ti, 0.78).box(x, -0.4, 0, lt, h + 0.55, lt, 2, 'fblr'); g.s('plaster', tp, 0.7).box(x, h + 0.15, 0, lt + 0.14, 0.1, lt + 0.14, 0); if (RC) { g.push(x, h + 0.25, 0); const r = lt / 2 + 0.02; for (let k = 0; k < 4; k++) { g.push(0, 0, 0, k * PI / 2); g.tri3([-r, 0, r], [r, 0, r], [0, 0.13, 0]); g.pop(); } g.pop(); } }
  g.pop();
}
export const bendera = (g, x, z, h = 9) => { g.s('concrete', 0xd8d4ca, 0.8).box(x, -0.1, z, 1.3, 0.45, 1.3, 1).box(x, 0.35, z, 0.8, 0.25, 0.8, 1); g.s('white', 0xe4e6e6, 0.35, 0.5).cyl([x, 0.2, z], [x, h, z], 0.07, 0.04, 8); g.s('white', 0xe0b040, 0.3, 0.7).ball(x, h + 0.04, z, 0.085, 0.085, 0.085, 8, 6); const t = Math.min(0.7, h * 0.066); [0xd01818, 0xfafafa].forEach((c, k) => { g.s('kain', c, 0.8); kain(g, RC ? 14 : 7, RC ? 4 : 2, t * 3, 1, (q, v) => [x + 0.05, h - 0.1 - (k + v) * t, z, q * t * 3]); }); };
// atap limas yang bubungannya mengikuti sisi panjang; w sejajar x, d sejajar z
export const atap = (g, x, y, z, w, d, naik, tex = 'genteng', col = 0xffffff, ov = 0.9) => { if (w >= d) hip(g, x, y, z, w, d, naik, tex, col, ov); else { g.push(x, y, z, PI / 2); hip(g, 0, 0, 0, d, w, naik, tex, col, ov); g.pop(); } };
// muka sisi-sisi sebuah kotak berpusat (x, z): f(setengah lebar, jarak muka, nomor sisi) dengan sumbu menghadap keluar
export const sisi = (g, x, z, w, d, f) => { [[0, w / 2, d / 2], [PI / 2, d / 2, w / 2], [PI, w / 2, d / 2], [-PI / 2, d / 2, w / 2]].forEach(([a, W, D], i) => { g.push(x, 0, z, a); f(W, D, i); g.pop(); }); };
// badan gedung bertingkat dengan deret jendela di keempat sisinya
export function gedungKD(g, x, z, w, d, o = {}) {
  const { lt = 2, t = 3.7, y0 = 0.35, c = PUTIH, c1 = null, lis = 0xdad5c8, jw = 1.7, jh = 1.7, jrk = 3.4, bk = PUTIH, muka = null } = o;
  g.s('concrete', 0xc9c4b8, 0.85).box(x, -0.5, z, w + 0.3, 0.5 + y0, d + 0.3, 2, 'tfblr'); for (let i = 0; i < lt; i++) g.s('plaster', i === 0 && c1 !== null ? c1 : c, 0.78).box(x, y0 + i * t, z, w, t, d, 3, 'fblr');
  sisi(g, x, z, w, d, (W, D, k) => { for (let i = 0; i < lt; i++) { if (k === 0 && muka && muka(i, W, D)) continue; const n = Math.max(1, Math.round((W * 2 - 1.2) / (RC ? jrk : jrk * 1.6))); jendela(g, -W + 0.6, W - 0.6, n, y0 + i * t + 1.0, RC ? jw : jw * 1.3, jh, D + 0.02, bk); } for (let i = 1; i < lt; i++) g.s('white', lis, 0.6).box(0, y0 + i * t - 0.14, D, W * 2 + 0.24, 0.24, 0.26, 0, 'ftu'); });
  return y0 + lt * t;
}
// lengkung lancip (muka +z)
export function lancip(g, x, y, z, w, h, c, r = 0.5, m = 0) {
  const a = w / 2, n = RC ? 6 : 3, s = y + h - w * 0.95, P = [[x - a, y], [x + a, y]], V = (t, k) => { const u = t * PI / 3; return [x + k * a * (2 * Math.cos(u) - 1), s + w * 0.95 * Math.sin(u) / 0.866]; }; for (let i = 0; i <= n; i++) P.push(V(i / n, 1)); for (let i = n - 1; i >= 0; i--) P.push(V(i / n, -1));
  g.s('white', c, r, m); const q = [x, y + h * 0.45, z]; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length]; if (Math.hypot(A[0] - B[0], A[1] - B[1]) > 1e-4) g.tri3(q, [A[0], A[1], z], [B[0], B[1], z]); }
}
// dinding mengikuti cincin titik P (bawah, y0) ke Q (atas, y1), tiap sisinya datar
export function cincin(g, P, y0, Q, y1, k = 3, balik = false) { const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = Q[(i + 1) % n], d = Q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.hypot(d[0] - a[0], d[1] - a[1], y1 - y0), uv = [0, 0, l / k, t / k]; if (l < 1e-3) continue; balik ? g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], uv) : g.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], uv); } }
export const serong = (a, b, s) => [[-a + s, -b], [a - s, -b], [a, -b + s], [a, b - s], [a - s, b], [-a + s, b], [-a, b - s], [-a, -b + s]];
export const segi8 = (x, z, r) => Array.from({ length: 8 }, (_, k) => { const t = -PI * 0.625 + k * PI / 4; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; });
// permukaan putar berpola belah ketupat dua warna. prof(t) -> [jari-jari, tinggi]
export function polaKetupat(g, x, y, z, prof, n, m, c1, c2, r = 0.35, lg = 0.1) {
  const V = (a, j) => { const [R, h] = prof(Math.min(1, j / m)), t = (a + (j % 2) * 0.5) / n * PI * 2; return [x + Math.cos(t) * R, y + h, z + Math.sin(t) * R]; };
  for (let j = -1; j < m; j++) { g.s('white', j % 2 ? c1 : c2, r, lg); for (let i = 0; i < n; i++) { const o = j % 2 ? 1 : 0, L = V(o ? i : i - 1, j + 1), K = V(o ? i + 1 : i, j + 1); const A = j >= 0 ? V(i, j) : null, T = j + 2 <= m ? V(i, j + 2) : null; if (A) g.tri3(K, A, L); if (T) g.tri3(L, T, K); } }
}
// tepi jalan di muka tapak: paving dengan kanstin hitam-putih rata tanah, B = batas tapak, l = jaraknya ke aspal
export const tepiJalan = (g, A, B, l) => { g.s('paving', 0xcfcbc2, 0.9).box(0, -0.6, B + l / 2, A * 2, 0.65, l, 2.4, 'tflr'); const n = Math.round(A * 2 / 1.1), w = A * 2 / n; for (let i = 0; i < n; i++) g.s('concrete', i % 2 ? 0x35332f : 0xe8e6dc, 0.8).box(-A + (i + 0.5) * w, -0.5, B + l - 0.13, w, 0.62, 0.26, 0, 'fbtlr'); };
// bidang datar bersegi banyak menghadap ke atas
export const datar = (g, P, y) => { const c = [0, 1].map((k) => P.reduce((a, p) => a + p[k], 0) / P.length), m = [c[0], y, c[1]]; P.forEach((a, i) => { const b = P[(i + 1) % P.length], A = [a[0], y, a[1]], B = [b[0], y, b[1]], k = (B[2] - m[2]) * (A[0] - m[0]) - (B[0] - m[0]) * (A[2] - m[2]), uv = (p) => [p[0], p[2]]; k > 0 ? g.tri3(m, B, A, [...uv(m), ...uv(B), ...uv(A)]) : g.tri3(m, A, B, [...uv(m), ...uv(A), ...uv(B)]); }); };
