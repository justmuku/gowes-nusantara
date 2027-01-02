// Kantor, sekolah, bank, dan puskesmas di bagian utara dan timur Kandangan. Letaknya mengikuti peta, rupanya mengikuti gaya kantor setempat; tiap tempat punya papan nama sendiri.
import { Geo } from '../gfx/geo.js';
import { dua as dua2, RC } from './props.js';
import { KDG } from './daerah.js';
import { daftar } from './banjar2.js';
import { KT, TN } from './kota_isi.js';
import { papanN, pagarKD, bendera, atap, sisi, gedungKD, tepiJalan, PUTIH, EMAS } from './bagiankd.js';
const dua = (f) => { if (KDG) dua2(f); }, G = () => new Geo(), KACA = 0x2a3a44;
const lantai = (g, a, b, col, tex = 'concrete') => g.s(tex, col, 0.9).box(0, -0.9, 0, a * 2, 0.93, b * 2, 2.4, 'tfblr');
// pagar muka dengan bukaan di x0..x1 dan padatannya
const muka = (g, A, B, x0, x1, o) => { pagarKD(g, [-A + 0.3, B - 0.4], [x0, B - 0.4], o); pagarKD(g, [x1, B - 0.4], [A - 0.3, B - 0.4], o); };
const pmuka = (A, B, x0, x1) => [[(-A + x0) / 2, B - 0.4, (x0 + A) / 2, 0.25, 1.5], [(x1 + A) / 2, B - 0.4, (A - x1) / 2, 0.25, 1.5]];

// kantor satu atau dua lantai: gedung di belakang, serambi di tengah, halaman, tiang bendera, papan nama di dinding atau di kaki tiang
function kantor(n, A, B, p) {
  const { w = A * 2 - 7, d = 11, lt = 1, t = 3.8, c = PUTIH, c1 = null, lis = 0xdad5c8, at = 0xc89a88, tex = 'genteng', naik = 2.8, serambi = 'pelana', i, tegak = 0xf2f1ea, pg = {}, x0 = -3.2, x1 = 3.2, lt0 = 0xbdbbb2, tl = 0, papanB = 0, far = 800, lagi = null } = p, z = -B + 2.5 + d / 2, zf = z + d / 2;
  dua(() => {
    const g = G(); lantai(g, A, B, lt0); if (tl) tepiJalan(g, A, B, Math.max(1.7, tl)); const y = gedungKD(g, 0, z, w, d, { lt, t, c, c1, lis }); if (tex === 'datar') { g.s('white', lis, 0.6).box(0, y, z, w + 0.9, 0.9, d + 0.9); g.s('concrete', 0xc2c0b8, 0.85).box(0, y + 0.9, z, w + 0.5, 0.05, d + 0.5, 2, 't'); } else atap(g, 0, y + 0.05, z, w, d, naik, tex, at, 0.9);
    // serambi
    const h = serambi === 'tinggi' ? y - 0.3 : 3.6, sw = Math.min(8, w * 0.36); g.s('ubin', 0xe4dfd2, 0.45).box(0, 0, zf + 1.7, sw, 0.36, 3.4, 1, 'tflr'); g.s('plaster', tegak, 0.7); for (const s of [-1, 1]) for (const q of serambi === 'tinggi' ? [0.5, 0.94] : [0.9]) g.box(s * (sw / 2) * q, 0.3, zf + 3, 0.42, h - 0.3, 0.42, 0, 'fblr'); g.s('white', lis, 0.6).box(0, h, zf + 1.6, sw + 0.8, 0.36, 4); if (serambi === 'pelana') { g.push(0, 0, zf + 1.4, Math.PI / 2); atap(g, 0, h + 0.36, 0, 4, sw, 1.5, tex === 'datar' ? 'genteng' : tex, at, 0.4); g.pop(); }
    g.s('white', KACA, 0.15, 0.4).box(0, 0.38, zf + 0.06, 3.2, 2.5, 0.08, 0, 'f'); g.s('white', 0xf0eee8, 0.5); for (const x of [-1.6, 0, 1.6]) g.box(x, 0.38, zf + 0.1, 0.08, 2.5, 0.06, 0, 'flr');
    if (papanB) papanN(g, i, 0, lt > 1 ? y - 1.15 : h - 0.95, zf + (lt > 1 ? 0.12 : 3.66), Math.min(7.2, w * 0.5), Math.min(0.9, w * 0.0625)); else { const X = (-A + x0) / 2, W = Math.min(6.4, x0 + A - 1.4); g.s('concrete', 0xe2ded2, 0.8).box(X, 0, B - 1.5, W + 0.5, 1.95, 0.4, 2); g.s('plaster', p.pn || lis, 0.7).box(X, 1.95, B - 1.5, W + 0.8, 0.14, 0.7); papanN(g, i, X, 0.95, B - 1.27, W, W / 8, 0.02); }
    bendera(g, x1 + 2, zf + (B - zf) * 0.55, 8.5); muka(g, A, B, x0, x1, { h: 1.25, ...pg }); const X = (x1 + A) / 2; g.s('rumput', 0xbfd69a, 0.95).box(X, 0, B - 2.4, A - x1 - 1.4, 0.12, 2.8, 2, 'tfblr'); g.s('hutan', 0x7aa84a, 0.95); for (let k = 0; k < 4; k++) g.ball(x1 + 1.6 + k * (A - x1 - 3) / 3, 0.42, B - 1.9, 0.55, 0.45, 0.5, 7, 5); if (lagi) lagi(g, { z, zf, w, d, y, A, B });
    daftar(n, g, A * 2, B * 2, far);
  });
  KT[n] = [[0, z, w / 2 + 0.1, d / 2 + 0.1, lt * t + 2], ...pmuka(A, B, x0, x1), [x1 + 2, zf + (B - zf) * 0.55, 0.6, 0.6, 8], ...(papanB ? [] : [[(-A + x0) / 2, B - 1.5, Math.min(6.4, x0 + A - 1.4) / 2 + 0.3, 0.3, 2]]), ...(p.padat || [])];
  TN[n] = p.pohon || [['mangga', A - 2.6, B - 5.5, 0.72], ['glodokan', -A + 1.8, zf + 3, 0.8]];
}
// sekolah: ruang kelas mengelilingi lapangan upacara, selasar bertiang di depan kelas, gapura bernama di muka
function sekolah(n, A, B, p) {
  const { i, c = 0xf4f0e0, c1 = 0x9fc0dc, lis = 0x3a6aa8, at = 0xc89a88, lt = 2, tl = 0 } = p, w = A * 2 - 4, db = 8.5, zb = -B + 1.6 + db / 2, ds = 8, zs0 = zb + db / 2 + 2, zs1 = B - 7, ls = zs1 - zs0, zm = (zs0 + zs1) / 2, xs = A - 1.4 - ds / 2;
  dua(() => {
    const g = G(); lantai(g, A, B, 0xc6c2b6, 'paving'); if (tl) tepiJalan(g, A, B, Math.max(1.7, tl)); const y = gedungKD(g, 0, zb, w, db, { lt, t: 3.6, c, c1, lis }); atap(g, 0, y + 0.05, zb, w, db, 2.6, 'genteng', at, 1.2);
    for (const s of [-1, 1]) { const q = gedungKD(g, s * xs, zm, ds, ls, { lt: 1, t: 3.6, c, c1: null, lis }); atap(g, s * xs, q + 0.05, zm, ds, ls, 2.3, 'genteng', at, 1.3); g.s('plaster', c1, 0.75).box(s * xs, 0.3, zm, ds + 0.06, 1.0, ls + 0.06, 0, 'fblr'); g.s('white', lis, 0.55); const X = s * (xs - ds / 2 - 1.15), m = Math.round(ls / 3.2); for (let k = 0; k <= m; k++) g.box(X, 0, zs0 + k * ls / m, 0.2, 3.5, 0.2, 0, 'fblr'); g.s('wood', 0x7a4e34, 0.7); for (let k = 0; k < 3; k++) { g.push(s * (xs - ds / 2), 0, zs0 + (k + 0.5) * ls / 3, -s * Math.PI / 2); g.box(0, 0.35, 0.05, 1.3, 2.3, 0.08, 1, 'f'); g.pop(); } }
    { const X = zb + db / 2 + 1.2, m = Math.round(w / 4); g.s('white', lis, 0.55); for (let k = 0; k <= m; k++) g.box(-w / 2 + 0.3 + k * (w - 0.6) / m, 0, X, 0.22, y, 0.22, 0, 'fblr'); if (lt > 1) { g.s('concrete', 0xdcd8cc, 0.8).box(0, 3.75, X - 0.6, w, 0.16, 1.4); g.s('white', lis, 0.55).box(0, 4.85, X, w, 0.08, 0.08, 0).box(0, 4.4, X, w, 0.05, 0.05, 0); } }
    // lapangan upacara bergaris, tiang bendera, ring basket
    const lx = (xs - ds / 2 - 2.6) * 2, lz = Math.min(ls - 2, 22); g.s('white', 0x4a8a6a, 0.85).box(0, 0.03, zm, lx, 0.012, lz, 0, 't'); g.s('white', 0xf0f0ea, 0.7); for (const s of [-1, 1]) g.box(s * (lx / 2 - 0.4), 0.046, zm, 0.08, 0.01, lz - 0.8, 0, 't').box(0, 0.046, zm + s * (lz / 2 - 0.4), lx - 0.8, 0.01, 0.08, 0, 't'); g.box(0, 0.046, zm, lx - 0.8, 0.01, 0.08, 0, 't'); bendera(g, 0, zs0 - 0.2, 9); for (const s of [-1, 1]) { const z = zm + s * (lz / 2 - 0.3); g.s('white', 0x3a5a8a, 0.5, 0.4).cyl([0, 0, z], [0, 3.2, z], 0.08, 0.07, 8); g.s('white', 0xf4f4f0, 0.5).box(0, 2.8, z - s * 0.35, 1.7, 1.05, 0.05); g.s('white', 0xd8502c, 0.45, 0.4).torus(0, 3.0, z - s * 0.68, 0.24, 0.018, 16, 5, 'y'); }
    // gapura bernama dan pagar
    for (const s of [-1, 1]) { g.s('plaster', c, 0.75).box(s * 3.6, -0.3, B - 0.6, 0.9, 4.5, 0.9, 2, 'fblr'); g.s('plaster', lis, 0.7).box(s * 3.6, 4.2, B - 0.6, 1.2, 0.18, 1.2).box(s * 3.6, 0, B - 0.6, 0.96, 0.8, 0.96, 0, 'fblr'); } g.s('plaster', c, 0.75).box(0, 3.1, B - 0.6, 6.4, 1.6, 0.5, 2); papanN(g, i, 0, 3.27, B - 0.33, 6.2, 0.78, 0.03); atap(g, 0, 4.75, B - 0.6, 8, 1, 0.7, 'genteng', at, 0.35); muka(g, A, B, -4.2, 4.2, { h: 1.3, ti: c, tp: lis, td: c }); g.s('rumput', 0xbfd69a, 0.95); for (const s of [-1, 1]) g.box(s * (A + 4) / 2, 0, B - 3, A - 6, 0.12, 3.6, 2, 'tfblr');
    daftar(n, g, A * 2, B * 2, 850);
  });
  KT[n] = [[0, zb, w / 2 + 0.1, db / 2 + 0.1, 9], ...[-1, 1].map((s) => [s * xs, zm, ds / 2 + 0.1, ls / 2 + 0.1, 6]), ...[-1, 1].map((s) => [s * 3.6, B - 0.6, 0.5, 0.5, 4.4]), ...pmuka(A, B, -4.2, 4.2), [0, zs0 - 0.2, 0.6, 0.6, 9]];
  TN[n] = [['mangga', -A + 4.5, B - 3.4, 0.75], ['mangga', A - 5, B - 3.2, 0.8], ['glodokan', -8, B - 3, 0.85], ['glodokan', 8.5, B - 3, 0.9], ...(p.pohon || [])];
}

const SEGI = { td: 0xf0eee6, ti: 0xf3f1ea, tp: 0xe2b24c };
kantor('kdkodim', 24, 20, { i: 15, w: 34, d: 11, lt: 1, t: 4.2, c: 0xe6ead8, c1: 0xa8b890, lis: 0x4a6a3a, tex: 'spandek', at: 0x4f7a48, naik: 3.2, serambi: 'tinggi', pg: { ti: 0xe6ead8, tp: 0x3a5a2c, td: 0xa8b890, uj: EMAS }, pn: 0x2b3a24, x0: -5, x1: 2, pohon: [['beringin', 15, 8, 0.55], ['mangga', -19, 7, 1], ['glodokan', -8, 15, 0.95], ['glodokan', 8, 15, 1], ['glodokan', 20, 15.5, 0.9]], lagi: (g, { A, B }) => { g.s('plaster', 0xe6ead8, 0.78).box(-1.2 + 5, 0, B - 3.4, 2.6, 2.7, 2.6, 2, 'fblr'); atap(g, 3.8, 2.75, B - 3.4, 2.6, 2.6, 1, 'spandek', 0x4f7a48, 0.5); g.s('white', KACA, 0.15, 0.4).box(3.8, 1.1, B - 2.08, 1.8, 1.1, 0.05, 0, 'f'); g.s('white', 0x3a5a2c, 0.6); for (let k = 0; k < 2; k++) g.box(-12 + k * 24, 0, -1, 0.2, 0.01, 0.2); } });
kantor('kdbkd', 17, 16, { i: 20, lt: 2, c: 0xf2f4f0, lis: 0x3a8a6a, at: 0x8aa0a8, serambi: 'tinggi', pg: { ti: 0xf4f4f0, tp: 0xf4f4f0, td: 0xf4f4f0 } });
kantor('kdbank', 11, 11, { i: 33, w: 17, d: 11, lt: 3, t: 3.6, c: 0xe8ecec, c1: 0x1f7a68, lis: 0x0f6a5a, tex: 'datar', serambi: 'datar', papanB: 1, pg: { ti: 0xe8ecec, tp: 0x0f6a5a, h: 0.9 }, x0: -4.5, x1: 4.5, pohon: [['glodokan', 9.2, 8, 0.7]], lagi: (g, { zf, y }) => { g.s('white', 0x1f4a50, 0.12, 0.5).box(0, 4.2, zf + 0.08, 9, 5.2, 0.08, 0, 'f'); g.s('white', 0xd8e4e4, 0.4, 0.3); for (let k = 0; k <= 6; k++) g.box(-4.5 + k * 1.5, 4.2, zf + 0.13, 0.07, 5.2, 0.06, 0, 'flr'); for (let k = 0; k <= 3; k++) g.box(0, 4.2 + k * 1.73, zf + 0.13, 9, 0.07, 0.06, 0, 'ftu'); g.s('plaster', 0x0f6a5a, 0.6).box(6.6, 0, zf + 2, 2.2, 2.8, 1.8, 0, 'blrt'); g.s('white', KACA, 0.15, 0.4).box(6.6, 0.1, zf + 2.92, 1.8, 2.1, 0.05, 0, 'f'); g.s('white', 0xffe27a, 0.5, 2).box(6.6, 2.3, zf + 2.93, 2.2, 0.45, 0.05, 0, 'f'); } });
kantor('kddinkes', 15, 14, { i: 38, c: 0xf4f6f2, c1: 0xcfe4d6, lis: 0x2f8a62, at: 0xb88878, tl: 1, pg: { ti: 0xf4f6f2, tp: 0x2f8a62, td: 0xcfe4d6 } });
kantor('kdputr', 16, 14, { i: 47, lt: 2, d: 10, c: 0xf0ead8, lis: 0xd8a82c, at: 0xa8705c, serambi: 'tinggi', pg: { ti: 0xf0ead8, tp: 0xd8a82c } });
kantor('kdkelkota', 12, 12, { i: 39, w: 16, d: 9, c: 0xf2efe2, lis: 0x8a5a3a, tl: 1, pg: SEGI, x0: -2.6, x1: 2.6 });
kantor('kdpolsek', 14, 13, { i: 41, c: 0xf2f0e6, c1: 0xd8c8a0, lis: 0x5a4a30, at: 0x6a5a50, pg: { ti: 0xf2f0e6, tp: 0x2a2a2c, td: 0xd8c8a0 }, x0: -2.8, x1: 2.8 });
kantor('kddisdik', 16, 14, { i: 43, lt: 2, d: 10, c: 0xf4f0de, lis: 0x2f5fa0, at: 0xc08a78, serambi: 'tinggi', pg: { ti: 0xf4f0de, tp: 0x2f5fa0 } });
kantor('kdpuskes', 16, 16, { i: 16, tl: 2.8, lt: 2, d: 12, c: 0xf4f3ee, lis: 0xb04a38, at: 0xa06a5c, tegak: 0xb04a38, serambi: 'tinggi', lt0: 0xc8beb0, pg: { ti: 0xb04a38, tp: 0xc8685a, td: 0xb04a38 }, pn: 0xb04a38, lagi: (g, { zf, w, y }) => { g.s('plaster', 0xb04a38, 0.72); for (let k = 0; k <= 7; k++) { const x = -w / 2 + k * w / 7; if (Math.abs(x) > 3) g.box(Math.max(-w / 2 + 0.25, Math.min(w / 2 - 0.25, x)), 0.3, zf + 0.06, 0.5, y - 0.3, 0.3, 0, 'flr'); } g.box(0, 3.9, zf + 0.05, w, 0.5, 0.26, 0, 'ftu').box(0, y - 0.4, zf + 0.05, w, 0.4, 0.26, 0, 'ftu'); g.s('white', 0x2f9a5a, 0.5).box(0, y - 0.2, zf + 3.66, 0.35, 1.1, 0.06, 0, 'f').box(0, y + 0.17, zf + 3.66, 1.1, 0.35, 0.06, 0, 'f'); }, pohon: [['mangga', 12.5, 8, 0.8], ['mangga', -12.8, 4, 0.7], ['bugenvil', 7, 13.4, 0.6]] });
kantor('kdpdam', 13, 13, { i: 40, w: 17, d: 9, c: 0xf0f4f8, c1: 0xa8cce8, lis: 0x2f78b8, tex: 'spandek', at: 0x5a8ccc, tl: 1, pg: { ti: 0xf0f4f8, tp: 0x2f78b8 }, x0: -2.8, x1: 2.8, lagi: (g) => { const x = 9.6, z = -8.4; g.s('concrete', 0xd4d2ca, 0.85); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(x + a * 1.5, 0, z + b * 1.5, 0.35, 8.5, 0.35, 0, 'fblr'); for (const y of [3, 6]) g.box(x, y, z, 3.3, 0.25, 3.3, 0); g.s('white', 0x3a86c8, 0.45).cyl([x, 8.5, z], [x, 12, z], 2.1, 2.1, RC ? 20 : 10).cyl([x, 12, z], [x, 12.9, z], 2.1, 0.2, RC ? 20 : 10); }, padat: [[9.6, -8.4, 1.8, 1.8, 12]] });
kantor('kdbpn', 14, 13, { i: 44, c: 0xf4eeda, lis: 0x9a7a2c, at: 0x9a6a4a, tl: 1, pg: { ti: 0xf4eeda, tp: 0x9a7a2c }, x0: -2.8, x1: 2.8 });
kantor('kdcamat', 16, 15, { i: 17, tl: 2.8, d: 11, c: 0xf6f4ec, lis: 0x7a3a2c, at: 0xb87a6a, naik: 3.6, serambi: 'pelana', pg: SEGI });
kantor('kdpustaka', 14, 13, { i: 37, lt: 2, d: 10, t: 3.5, c: 0xf2ead4, c1: 0xe4cfa4, lis: 0x8a5a2c, at: 0xa8705c, serambi: 'tinggi', tl: 1, pg: { ti: 0xf2ead4, tp: 0x8a5a2c }, x0: -2.8, x1: 2.8 });
sekolah('kdsmp1', 20, 20, { i: 18, c: 0xf2f0e4, c1: 0x5a86c0, lis: 0x24508a }); sekolah('kdsmp2', 27, 24, { i: 19, c: 0xf4eed8, c1: 0x6a9ac8, lis: 0x2a5a90, tl: 1 });
sekolah('kdsma1', 27, 24, { i: 34, c: 0xf6f2e6, c1: 0xb8b4d8, lis: 0x4a4a8c, tl: 1 }); sekolah('kdsma2', 27, 24, { i: 36, c: 0xf2eede, c1: 0xa8c0d8, lis: 0x3a5a8a, tl: 1 }); sekolah('kdsma3', 27, 24, { i: 45, c: 0xf4f0e0, c1: 0xc8d4b0, lis: 0x5a7a3a, tl: 1 }); sekolah('kdsmk1', 27, 24, { i: 35, c: 0xf2f2e8, c1: 0x9ac8a8, lis: 0x2a7a4c, tl: 1 });
