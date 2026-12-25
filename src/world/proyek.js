// Rumah yang sedang dibangun: dinding bata belum diplester, tiang cor dengan besi mencuat, perancah bambu, dan bahan bangunan di halamannya.
// Menggantikan sebagian kecil rumah biasa, dipasang setelah dunia tersusun, jadi bangunan lain tidak bergeser. Tukang mengaduk semen hanya di sini (orang/kegiatan.js).
import { Geo } from '../gfx/geo.js';
import { P, RC, dua } from './props.js';
import { nearestRoad, region, terrainH } from './map.js';
import { pasangLantai } from './lantai.js';
import { tepi } from './bagian.js';
import { hash2, rng } from '../core/util.js';
const PI = Math.PI, G = () => new Geo(), W1 = [1, 1, 1], daftar = (n, g, w, d, far) => { if (!RC && P[n]) P[n].jauh = g.rapikan(0.022).build(); else P[n] = { geo: g.rapikan(0.007).build(), w, d, far, near: 0 }; };
const L0 = 0.25, X = 3.4, Z = 3.0, T = 0.13; // tinggi lantai, setengah lebar & dalam dinding, tebal bata

// ---- dinding bata setebal T sepanjang sumbu x, terbuka di atas. K: [[sampai x, tinggi], ...]; hol: [[x, y, lebar, tinggi], ...]. Sisi atas, sisi samping, dan tebal lubangnya ikut digambar ----
function tembok(g, x0, K, hol = [], col = 0xffffff) {
  g.s('brick', col, 0.92); const c = [...g.c], k = 1.6, un = (a) => [...new Set(a.map((q) => Math.round(q * 1e4) / 1e4))].sort((p, q) => p - q), x1 = K[K.length - 1][0], xs = un([x0, ...K.map((q) => q[0]), ...hol.flatMap((h) => [h[0], h[0] + h[2]])]).filter((q) => q >= x0 && q <= x1), ys = un([L0, L0 + 0.4, ...K.map((q) => L0 + q[1]), ...hol.flatMap((h) => [h[1], h[1] + h[3]])]);
  const H = (x) => L0 + K.find((q) => x < q[0])[1], isi = (i, j) => { if (i < 0 || j < 0 || i >= xs.length - 1 || j >= ys.length - 1) return false; const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; return y < H(x) && !hol.some((h) => x > h[0] && x < h[0] + h[2] && y > h[1] && y < h[1] + h[3]); };
  const m = (A, n, uv, a) => { const o = A.map((p, i) => { g.c = c.map((q) => q * a[i]); return g.v(...p, ...n, ...uv[i]); }); g.tri(o[0], o[1], o[2]); g.tri(o[0], o[2], o[3]); }, ao = (y) => 0.8 + 0.2 * Math.min(1, (y - L0) / 0.4), t = T / 2;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { if (!isi(i, j)) continue; const a = xs[i], b = xs[i + 1], y = ys[j], z = ys[j + 1], p = ao(y), q = ao(z);
    m([[a, y, t], [b, y, t], [b, z, t], [a, z, t]], [0, 0, 1], [[a / k, y / k], [b / k, y / k], [b / k, z / k], [a / k, z / k]], [p, p, q, q]); m([[b, y, -t], [a, y, -t], [a, z, -t], [b, z, -t]], [0, 0, -1], [[-b / k, y / k], [-a / k, y / k], [-a / k, z / k], [-b / k, z / k]], [p, p, q, q]);
    if (!isi(i, j + 1)) m([[a, z, t], [b, z, t], [b, z, -t], [a, z, -t]], [0, 1, 0], [[a / k, 0], [b / k, 0], [b / k, 0.06], [a / k, 0.06]], [0.95, 0.95, 0.95, 0.95]); if (j && !isi(i, j - 1)) m([[a, y, -t], [b, y, -t], [b, y, t], [a, y, t]], [0, -1, 0], [[a / k, 0], [b / k, 0], [b / k, 0.06], [a / k, 0.06]], [0.6, 0.6, 0.6, 0.6]);
    if (!isi(i + 1, j)) m([[b, y, t], [b, y, -t], [b, z, -t], [b, z, t]], [1, 0, 0], [[0, y / k], [0.08, y / k], [0.08, z / k], [0, z / k]], [0.85, 0.85, 0.9, 0.9]); if (!isi(i - 1, j)) m([[a, y, -t], [a, y, t], [a, z, t], [a, z, -t]], [-1, 0, 0], [[0, y / k], [0.08, y / k], [0.08, z / k], [0, z / k]], [0.85, 0.85, 0.9, 0.9]); }
  g.c = c;
}
// kusen kayu di lubang [x, y, l, t]; bw = ada ambang bawah (jendela)
const kusen = (g, [x, y, w, h], bw = 1) => { g.s('white', 0x9a6e44, 0.75); const d = T + 0.03, q = 0.07; g.box(x + q / 2, y, 0, q, h, d, 0.8).box(x + w - q / 2, y, 0, q, h, d, 0.8).box(x + w / 2, y + h - q, 0, w, q, d, 0.8); if (bw) { g.box(x + w / 2, y, 0, w, q, d, 0.8); g.box(x + w / 2, y, 0, 0.05, h, d * 0.8, 0.8); } };
// tiang cor: beton kasar, besi tulangan mencuat di atasnya
const kolom = (g, x, z, h, besi = 0.55) => { g.s('concrete', 0xa8a49a, 0.95).box(x, L0, z, 0.19, h, 0.19, 1); if (!besi) return; g.s('karat', 0x8a5a3c, 0.7, 0.4); for (const a of [-1, 1]) for (const b of RC ? [-1, 1] : [0]) g.cyl([x + a * 0.06, L0 + h - 0.02, z + b * 0.06], [x + a * 0.065 + 0.02 * b, L0 + h + besi * (0.86 + 0.14 * a * b), z + b * 0.066], 0.009, 0.009, 4, false); if (RC) g.torus(x, L0 + h + 0.2, z, 0.085, 0.004, 4, 3, 'y'); };
// balok kayu miring di bidang yz, dari (z0, y0) ke (z1, y1)
const miring = (g, x, z0, y0, z1, y1, w, h) => { const L = Math.hypot(z1 - z0, y1 - y0); g.push(x, y0, z0, 0, -Math.atan2(y1 - y0, z1 - z0)).box(0, 0, L / 2, w, h, L, 0.8).pop(); };
// bambu: sedikit melengkung, ruasnya terlihat dari dekat
const bambu = (g, a, b, r = 0.034) => { g.s('white', 0xb0925a, 0.6); g.cyl(a, b, r, r * 0.86, RC ? 7 : 4, false); if (RC) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.floor(L / 0.42), at = (t) => a.map((q, i) => q + (b[i] - q) * t); g.s('white', 0x7e6638, 0.7); for (let i = 1; i <= n; i++) { const t = i / (n + 1); g.cyl(at(t - 0.006 / L * 2), at(t + 0.006 / L * 2), r * 1.12, r * 1.12, 7, false); } } };
// perancah bambu sepanjang x0..x1 di depan dinding z: dua baris tiang, palang, silang, dan papan pijakan
function perancah(g, x0, x1, z, H, papan) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.4)), d = 0.8, at = (i) => x0 + (x1 - x0) * i / n; for (let i = 0; i <= n; i++) { for (const q of [0, d]) bambu(g, [at(i), -0.1, z + q], [at(i) + 0.03, H + 0.35 * (i % 2), z + q - 0.03 * (q ? 1 : 0)]); for (const y of papan) bambu(g, [at(i) + 0.05, y - 0.06, z - 0.1], [at(i) + 0.05, y - 0.06, z + d + 0.18], 0.028); }
  for (const y of papan) for (const q of [0.05, d - 0.05]) bambu(g, [x0 - 0.22, y - 0.12, z + q], [x1 + 0.22, y - 0.12, z + q], 0.03); bambu(g, [x0 - 0.2, papan[papan.length - 1] + 0.95, z + d], [x1 + 0.2, papan[papan.length - 1] + 0.95, z + d], 0.028); bambu(g, [x0, 0.1, z + d + 0.05], [x1, H - 0.2, z + d + 0.05], 0.028);
  g.s('woodold', 0xc8b494, 0.9); for (const y of papan) for (let i = 0; i < 3; i++) g.box((x0 + x1) / 2 + (i - 1) * 0.09, y - 0.03, z + 0.17 + i * 0.235, x1 - x0 + 0.3, 0.032, 0.215, 1);
}
const tangga = (g, x, z, h, my = 0.24) => { for (const s of [-1, 1]) bambu(g, [x + s * 0.2, 0, z], [x + s * 0.17, h, z - h * my], 0.026); for (let y = 0.35; y < h - 0.1; y += 0.34) bambu(g, [x - 0.24, y, z - y * my], [x + 0.24, y, z - y * my], 0.017); };
const alas = (g) => { g.s('batu', 0xaca498, 0.92).box(0, -2.2, 0, X * 2 + 0.3, 2.4, Z * 2 + 0.3, 2, 'fblr'); g.s('concrete', 0x9a958a, 0.95).box(0, L0 - 0.05, 0, X * 2 + 0.22, 0.05, Z * 2 + 0.22, 1.6, 'fblrt'); };
const PT = [-0.7, L0, 1.0, 2.15], J1 = [-2.85, L0 + 0.95, 1.25, 1.2]; // pintu depan, jendela kiri

// ---- tahap satu: dinding baru naik sebagian, kusen berdiri lebih dulu ----
dua(() => {
  const g = G(); alas(g); const J2 = [1.35, L0 + 0.95, 1.25, 1.2];
  g.push(0, 0, Z); tembok(g, -X, [[-3.05, 2.6], [-1.6, 2.45], [-1.15, 2.6], [-0.7, 2.45], [0.3, 0.02], [0.75, 1.75], [1.1, 1.45], [1.35, 1.2], [2.6, 0.95], [3.0, 1.2], [X, 1.45]], [J1, PT]); kusen(g, J1); kusen(g, PT, 0); kusen(g, J2); g.pop();
  g.s('white', 0xa88356, 0.8); for (const x of [0.36, 1.45, 2.5]) miring(g, x, Z - 1.3, L0 + 0.02, Z - 0.06, L0 + (x < 1 ? 1.75 : 1.95), 0.045, 0.045); // penyangga kusen
  g.push(-X, 0, 0, -PI / 2); tembok(g, -Z, [[-1.6, 2.15], [-0.4, 2.45], [1.4, 2.6], [Z, 2.45]], [[0.2, L0 + 0.95, 1.1, 1.2]]); kusen(g, [0.2, L0 + 0.95, 1.1, 1.2]); g.pop();
  g.push(X, 0, 0, PI / 2); tembok(g, -Z, [[-2.2, 1.45], [-1.2, 1.2], [0.2, 0.95], [1.5, 1.2], [2.4, 1.45], [Z, 1.75]]); g.pop();
  g.push(0, 0, -Z, PI); tembok(g, -X, [[-2.3, 1.75], [-1.2, 1.45], [0.4, 1.75], [1.8, 2.15], [X, 2.45]], [[1.95, L0 + 0.95, 1.0, 1.05]]); g.pop();
  g.push(-1.0, 0, 0, PI / 2); tembok(g, -Z + 0.1, [[-1.8, 1.2], [-0.4, 1.45], [0.4, 0.02], [1.6, 1.2], [Z - 0.1, 1.75]]); g.pop();
  for (const [x, z] of [[-X, Z], [X, Z], [-X, -Z], [X, -Z], [-1.0, Z], [-1.0, -Z]]) kolom(g, x, z, x > 0 && z > 0 ? 2.5 : 2.85);
  perancah(g, 0.95, 3.35, Z + 0.24, 3.3, [1.75]); if (RC) { tangga(g, 1.9, -0.6, 2.3); g.s('concrete', 0xa8563a, 0.95); const r = rng(311); for (let i = 0; i < 26; i++) g.push(1.0 + r() * 2.0, L0 + (i > 18 ? 0.055 : 0), 0.4 + r() * 1.6, r() * 3).box(0, 0, 0, 0.215, 0.052, 0.105, 0.5, 'fblrt').pop(); for (let i = 0; i < 7; i++) g.push(1.3 + i * 0.26, 1.755, Z + 0.62 + (i % 2) * 0.13, 0.2 * (r() - 0.5)).box(0, 0, 0, 0.215, 0.052, 0.105, 0.5, 'fblrt').pop(); }
  daftar('proyek0', g, 7.6, 6.8, 900);
});
// ---- tahap dua: dinding penuh, balok keliling dicor, rangka atap terpasang, genteng baru sebagian ----
dua(() => {
  const g = G(), H = 2.95, Y = L0 + H + 0.17, nk = 1.75, sl = nk / Z, ov = 0.75; alas(g); const J2 = [1.1, L0 + 0.95, 1.6, 1.2], muka = (hol, L) => { tembok(g, -L, [[L, H]], hol); for (const h of hol) kusen(g, h, h[1] > L0 + 0.1 ? 1 : 0); };
  g.push(0, 0, Z); muka([J1, PT, J2], X); g.pop(); g.push(0, 0, -Z, PI); muka([[-2.4, L0 + 0.95, 1.1, 1.2], [1.2, L0, 0.95, 2.1]], X); g.pop();
  for (const s of [-1, 1]) { g.push(s * X, 0, 0, s * PI / 2); muka([[-0.6, L0 + 0.95, 1.2, 1.2]], Z); g.push(0, H + 0.17, 0); const n = RC ? 14 : 7, K = []; for (let i = 0; i < n; i++) { const a = -Z + 2 * Z * i / n, b = a + 2 * Z / n; K.push([b, Math.max(0.03, nk * (1 - Math.max(Math.abs(a), Math.abs(b)) / Z) - 0.02)]); } tembok(g, -Z, K); g.pop(); g.pop(); }
  g.push(-1.0, 0, 0, PI / 2); tembok(g, -Z + 0.1, [[-0.6, H - 0.1], [0.4, 0.02], [Z - 0.1, H - 0.1]]); g.pop();
  g.s('concrete', 0xaaa69c, 0.95); for (const s of [-1, 1]) g.box(0, L0 + H, s * Z, X * 2 + 0.2, 0.17, 0.18, 1).box(s * X, L0 + H, 0, 0.18, 0.17, Z * 2, 1); for (const [x, z] of [[-X, Z], [X, Z], [-X, -Z], [X, -Z], [-1.0, Z], [-1.0, -Z]]) kolom(g, x, z, H, 0);
  // muka depan kanan sudah diplester kasar
  g.s('plaster', 0x9c988e, 0.95); for (const [a, y, w, h] of [[0.32, L0, 0.78, H], [1.1, L0, 1.6, 0.94], [2.7, L0, 0.78, H], [1.1, L0 + 2.17, 1.6, H - 2.17]]) g.box(a + w / 2, y, Z + T / 2 + 0.008, w, h, 0.02, 2, 'flrt');
  // kayu atap: nok, gording, usuk, reng
  g.s('white', 0xb48c5c, 0.8).box(0, Y + nk - 0.1, 0, X * 2 + 1, 0.14, 0.09, 0.8); for (const s of [-1, 1]) { g.box(0, Y + nk * 0.5 - 0.09, s * Z * 0.5, X * 2 + 1, 0.12, 0.08, 0.8); g.box(0, Y - 0.02, s * Z, X * 2 + 1, 0.07, 0.11, 0.8); }
  const n = RC ? 15 : 9; for (const s of [-1, 1]) { for (let i = 0; i <= n; i++) miring(g, -X - 0.42 + (X * 2 + 0.84) * i / n, s * (Z + ov), Y - sl * ov + 0.05, 0, Y + nk + 0.05, 0.05, 0.07); if (RC) { const L = Math.hypot(Z + ov, sl * (Z + ov)), m = Math.floor(L / 0.31); for (let i = 0; i <= m; i++) { const t = i / m; g.push(0, Y - sl * ov + 0.13 + sl * (Z + ov) * t, s * (Z + ov) * (1 - t), 0, s * Math.atan(sl)).box(0, 0, 0, X * 2 + 0.96, 0.022, 0.034, 0.8, 'fbtu').pop(); } } }
  { const x0 = -X - 0.5, za = -Z - ov - 0.02, ya = Y - sl * ov + 0.17; let x1 = x0; for (const [w, t] of [[2.2, 1], [1.1, 0.62], [1.1, 0.34]]) { const a = x1, b = x1 + w, zb = za * (1 - t), yb = ya + sl * (Z + ov) * t; g.s('genteng', 0xffffff, 0.8).quad([b, ya, za], [a, ya, za], [a, yb, zb], [b, yb, zb], [0, 0, w / 2.2, (Z + ov) * 1.16 * t / 2.2]); g.s('genteng', 0x8a6a5a, 0.9).quad([a, ya - 0.03, za], [b, ya - 0.03, za], [b, yb - 0.03, zb], [a, yb - 0.03, zb], [0, 0, w / 2.2, 1]); if (RC) tepi(g, [b, ya, za], [a, ya, za], [0, sl / Math.hypot(1, sl), 1 / Math.hypot(1, sl)], 'genteng'); x1 = b; } }
  perancah(g, 0.95, 3.35, Z + 0.24, 4.1, [1.75, 2.95]); if (RC) tangga(g, 0.45, Z + 1.05, 3.5, 0.22); daftar('proyek1', g, 7.6, 6.8, 900);
});

// ---- bahan bangunan ----
const u1 = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
dua(() => { // gundukan pasir, melebar tidak rata, dengan sisa sekop di satu sisi
  const g = G(), n = RC ? 26 : 12, R = [[1.32, -0.25], [1.2, 0.02], [1.06, 0.13], [0.86, 0.3], [0.62, 0.47], [0.4, 0.59], [0.2, 0.66], [0.04, 0.68]]; g.s('pasir', 0xb8a88e, 1); g.loft(R.map(([r, y], k) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = 1 + 0.12 * Math.sin(a * 2 + 0.8) + 0.06 * Math.sin(a * 5 + k * 0.4), s = 0.22 * Math.max(0, Math.cos(a - 1.9)) ** 3 * Math.min(1, k / 3); return [Math.cos(a) * r * q * (1 - s), y * (1 - s * 0.7), Math.sin(a) * r * q * 0.82 * (1 - s)]; })), { capA: false, uv: (v, u, p) => [p[0] / 1.5, p[2] / 1.5] }); daftar('gundukpasir', g, 2.5, 2.1, 260);
});
dua(() => { // tumpukan bata merah, baris atasnya sudah diambil sebagian
  const g = G(), r = rng(77), W = [0xa8543a, 0x9a4a32, 0xb4624a, 0x8e4630, 0xac5c40], bw = 0.222, bh = 0.056, bd = 0.108; if (!RC) { g.s('concrete', 0xa2523a, 0.95).box(0, -0.15, 0, 1.12, 0.71, 0.45, 0.5, 'fblrt'); return daftar('tumpukbata', g, 1.2, 0.5, 200); }
  g.s('concrete', 0x8e4630, 0.95).box(0, -0.2, 0, 1.1, 0.2, 0.43, 0.5, 'fblr'); const n = 10; for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { if (k === n - 1 && i > 2 || k === n - 2 && i > 3) continue; const luar = i === 0 || i === 4 || j === 0 || j === 3 || k > n - 4; if (!luar) continue; g.s('concrete', W[Math.floor(r() * 5)], 0.95).push((i - 2) * bw + (r() - 0.5) * 0.008, k * bh, (j - 1.5) * bd + (r() - 0.5) * 0.008, (r() - 0.5) * 0.03).box(0, 0, 0, bw - 0.006, bh - 0.004, bd - 0.005, 0.5, (j === 3 ? 'f' : '') + (j === 0 ? 'b' : '') + (i === 0 || i >= 2 && k > n - 4 ? 'l' : '') + (i === 4 || i >= 2 && k > n - 4 ? 'r' : '') + (k > n - 4 ? 't' : '')).pop(); }
  for (const [x, z, a] of [[0.72, 0.1, 0.4], [0.68, -0.16, 1.2], [0.9, 0.02, 2.3], [-0.2, 0.36, 0.2]]) g.s('concrete', W[Math.floor(r() * 5)], 0.95).push(x, 0, z, a).box(0, 0, 0, bw, bh, bd, 0.5, 'fblrt').pop(); daftar('tumpukbata', g, 1.2, 0.5, 200);
});
dua(() => { // sak semen bertumpuk di atas palet kayu
  const g = G(), n = RC ? 12 : 6; g.s('woodold', 0xb8a484, 0.9); for (const z of [-0.24, 0, 0.24]) g.box(0, -0.06, z, 1.24, 0.13, 0.08, 0.8); for (let i = 0; i < 5; i++) g.box(-0.5 + i * 0.25, 0.07, 0, 0.18, 0.022, 0.64, 0.8);
  const sak = (x, y, z, ry, k) => { g.push(x, y, z, ry); g.s('karung', [0xc4beae, 0xb6b0a0, 0xcac4b6][k % 3], 0.95); const B = [[-0.31, 0.2], [-0.285, 0.72], [-0.2, 1], [0, 1.04], [0.2, 1], [0.285, 0.72], [0.31, 0.2]]; g.loft(B.map(([a, q]) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, c = Math.cos(t), s = Math.sin(t), p = (v, e) => Math.sign(v) * Math.abs(v) ** e; return [a, 0.068 + p(s, 0.7) * 0.066 * q, p(c, 0.55) * 0.2 * (0.86 + 0.14 * q)]; }))); if (RC) g.s('white', 0x8c3a30, 0.9).quad([-0.12, 0.138, 0.1], [0.12, 0.138, 0.1], [0.12, 0.138, -0.1], [-0.12, 0.138, -0.1]); g.pop(); };
  const S = [[-0.3, 0, 0, 0], [0.31, 0, 0, 0.03], [-0.29, 1, 0.02, 0.04], [0.3, 1, -0.02, -0.05], [-0.27, 2, 0, -0.03], [0.33, 2, 0.02, 0.12], [-0.24, 3, 0.03, 0.2]]; S.forEach(([x, k, z, a], i) => sak(x, 0.09 + k * 0.128, z, a, i)); daftar('saksemen', g, 1.3, 0.7, 200);
});
// adukan semen di atas tripleks, dengan ember di sampingnya. Benda diam: orangnya boleh bergeser, adukannya tetap di tempat. Asalnya di tengah adukan
dua(() => {
  const g = G(), bg = (x, z) => 0.5 * Math.sin(x * 31 + 1.3 * Math.sin(z * 23)) * Math.sin(z * 37 + 0.7) + 0.32 * Math.sin(x * 67 + z * 41) + 0.22 * Math.sin(x * 23 - z * 83 + 2); g.s('wood', 0x8a7658, 0.9).box(0.02, -0.1, 0.03, 1.24, 0.112, 0.98); const n = RC ? 34 : 14, RR = [[0.5, 0.0], [0.49, 0.022], [0.46, 0.045], [0.42, 0.068], [0.37, 0.088], [0.32, 0.1], [0.26, 0.1], [0.2, 0.086], [0.14, 0.066], [0.08, 0.052], [0.02, 0.048]];
  g.push(0, 0.012, 0); g.s('white', 0x5a5853, 0.62).loft(RR.map(([r, y], k) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = 1 + 0.1 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 5 + 0.6) + 0.035 * Math.sin(a * 11 + k * 0.5), x = Math.cos(a) * r * q * 1.06, z = Math.sin(a) * r * q * 0.8, t = Math.min(1, k / 3); return [x, Math.max(0.001, y * (1 + 0.28 * Math.sin(a - 0.6)) + t * 0.021 * bg(x, z)), z]; })), { capA: false });
  if (RC) for (let i = 0; i < 26; i++) { const a = i * 2.4 + 0.4, q = 0.62 + 0.5 * u1(i + 7), s = 0.012 + 0.022 * u1(i + 31); g.s('white', [0x5e5c57, 0x514f4b, 0x66635d][i % 3], 0.66).push(Math.cos(a) * q * 0.5, 0.004 + 0.075 * Math.max(0, 1.08 - q), Math.sin(a) * q * 0.4, u1(i) * 6, u1(i + 3) * 3, 0).ball(0, 0, 0, s * 1.4, s * 0.7, s, 5, 4).pop(); }
  g.s('white', 0x23262a, 0.7).push(-0.6, 0, 0.36).cyl([0, 0, 0], [0, 0.25, 0], 0.105, 0.14, 14).s('white', 0x4c5458, 0.12).cyl([0, 0.2, 0], [0, 0.204, 0], 0.132, 0.132, 14).pop(); g.pop(); daftar('adukan', g, 1.3, 1.0, 160);
});

// ---- letak ----
export const ADUK_X = 0.04, ADUK_Z = 0.98; // letak adukan terhadap orang yang mengaduk (menghadap +z), sama dengan gerakannya di orang/tambahan.js
export const ke = (q, a, b) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.x + c * a + s * b, q.z - s * a + c * b]; };
const RUMAH = /^rumah[0-4]$/, JARAK = 300;
export function pasangProyek(w, hapusBenda, hapusPadat) {
  w.proyek = []; const C = [], p = P.proyek0, F = p.d / 2, BP = w.rumahku.find((q) => q.id === 'bapak') || { x: 780, z: 840 };
  for (const c of w.cells) for (const o of c) { if (!RUMAH.test(o.t)) continue; const u = P[o.t]; if (u.w < p.w || u.d < p.d) continue; const [x, z] = ke(o, 0, -(u.d - p.d) / 2); C.push({ o, x, z, yaw: o.yaw, u: hash2(Math.round(o.x * 3), Math.round(o.z * 3)), db: Math.hypot(x - BP.x, z - BP.z) }); }
  // yang pertama tidak jauh dari rumah pertama pemain, sisanya tersebar rata
  C.sort((a, b) => a.u - b.u); const awal = C.filter((q) => q.db > 70 && q.db < 280).sort((a, b) => Math.abs(a.db - 130) - Math.abs(b.db - 130)); const coba = (q) => {
    if (w.proyek.some((s) => Math.hypot(s.x - q.x, s.z - q.z) < JARAK) || w.rumahku.some((s) => Math.hypot(s.x - q.x, s.z - q.z) < 26)) return false; const [fx, fz] = ke(q, 0, F), n = nearestRoad(fx, fz); if (!n.e || n.e.t.id > 4 || n.e.t.layang) return false; const kota = region(q.x, q.z).kota > 0.5, tp = kota ? 2.9 : 0.75, ok = (a, b, r = 0.2) => { const [x, z] = ke(q, a, b); if (nearestRoad(x, z).edge < tp + r) return false; for (const h of w.near(x, z)) { if (h.h < 0.3 || Math.hypot(h.x - q.o.x, h.z - q.o.z) < 0.01 || h.kind === 'pohon' || h.kind === 'pagar') continue; const dx = x - h.x, dz = z - h.z; if (Math.abs(dx * h.c - dz * h.s) < h.hw + r && Math.abs(dx * h.s + dz * h.c) < h.hd + r) return false; } return true; };
    const dz = F + 1.5; for (const [a, b] of [[-3.2, dz], [-0.8, dz], [-1.6, dz + 0.55], [0.6, F + 1.75]]) if (!ok(a, b, 0.25)) return false; // halaman depannya cukup untuk bekerja
    let lo = 1e9, hi = -1e9; for (const [a, b] of [[-2.6, dz], [-1.6, dz], [-1.0, dz + 0.5], [-1.0, dz - 0.5], [-2.2, dz - 0.5], [-2.2, dz + 0.5]]) { const h = terrainH(...ke(q, a, b)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 0.13) return false; let y = -1e9, yl = 1e9; for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const h = terrainH(...ke(q, a * p.w / 2, b * F)); y = Math.max(y, h); yl = Math.min(yl, h); } if (y - yl > 1.3 || Math.abs(hi - y) > 0.6) return false; y -= 0.05;
    // ganti rumahnya, kosongkan halamannya
    hapusBenda(w, (k) => k === q.o); hapusPadat(w, (h) => h.kind === 'bangunan' && Math.hypot(h.x - q.o.x, h.z - q.o.z) < 0.01); { const lb = Math.min(6, nearestRoad(fx, fz).edge), [x, z] = ke(q, 0, F + lb / 2 - 0.2); w.sapu(x, z, p.w / 2 + 0.4, lb / 2 + 0.3, q.yaw); w.cabut(/^(pagar|tembok|umbul|tong)$/, x, z, p.w / 2 + 1, lb / 2 + 0.6, q.yaw); pasangLantai({ x, z, yaw: q.yaw, hw: p.w / 2 + 0.2, hd: lb / 2 + 0.1, y: -1e9 }); }
    const o = w.put('proyek' + (w.proyek.length % 2), q.x, q.z, q.yaw, 1, W1, y); w.hit(q.x, q.z, X + 0.1, Z + 0.1, q.yaw, 5, 'bangunan'); pasangLantai({ x: q.x, z: q.z, yaw: q.yaw, hw: X + 0.3, hd: Z + 0.3, y: -1e9 }); { const [x, z] = ke(q, 2.15, Z + 0.68); w.hit(x, z, 1.35, 0.5, q.yaw, 3, 'pagar'); }
    // orang yang mengaduk menghadap ke samping (+x bangunan); adukannya tepat di jangkauan sekopnya
    const yk = q.yaw + PI / 2, [kx, kz] = ke(q, -1.6 - ADUK_Z, dz), k = { x: kx, z: kz, yaw: yk }, [mx, mz] = ke(k, ADUK_X, ADUK_Z), s = { o, x: q.x, z: q.z, yaw: q.yaw, aduk: k, adukan: { x: mx, z: mz }, awasi: null }; o.pk = s; w.put('adukan', mx, mz, yk, 1, W1, hi + 0.004); w.hit(mx, mz, 0.6, 0.47, yk, 0.31, 'pagar');
    const taruh = (t, a, b, ry, hw, hd, h, kind) => { for (const [e, f] of [[0, 0], [-hw, -hd], [hw, hd], [-hw, hd], [hw, -hd]]) if (!ok(a + e, b + f, 0.05)) return false; const [x, z] = ke(q, a, b); w.put(t, x, z, q.yaw + ry, 1, W1); w.hit(x, z, hw, hd, q.yaw, h, kind); return true; };
    taruh('saksemen', -2.45, F + 0.32, 0.04, 0.62, 0.34, 0.62, 'pagar'); taruh('gundukpasir', 2.35, F + 2.55, q.u * 6, 1.0, 0.85, 0.6, 'batu') || taruh('gundukpasir', X + 1.45, 0.4, q.u * 6, 0.85, 1.0, 0.6, 'batu') || taruh('gundukpasir', -X - 1.45, 0.2, q.u * 6, 0.85, 1.0, 0.6, 'batu'); taruh('tumpukbata', -X - 0.62, 1.9, PI / 2, 0.25, 0.6, 0.55, 'pagar') || taruh('tumpukbata', X + 0.62, 1.4, PI / 2, 0.25, 0.6, 0.55, 'pagar');
    { const [x, z] = ke(q, 0.15, F + 1.75); s.awasi = { x, z, yaw: q.yaw + PI - 0.35 }; } w.proyek.push(s); return true;
  };
  for (const q of awal) if (coba(q)) break; for (const q of C) if (w.proyek.length < 90) coba(q);
}
