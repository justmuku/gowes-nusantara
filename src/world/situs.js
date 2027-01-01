// Tempat yang ditambahkan setelah dunia tersusun (undiannya sendiri, jadi bangunan lama tidak bergeser):
// bengkel tambal ban di pinggir jalan dan rumah yang bisa dimasuki. Depan menghadap +z.
import { SUMBAR, KDG } from './daerah.js';
import { RUMAH_SB } from './sumbar_isi.js';
import { Geo } from '../gfx/geo.js';
import { P, sign, dua, RC } from './props.js';
import { bohlam, kursi } from './bagian.js';
import { RM, UKURAN } from './rumah_model.js';
import { edges, nodes, nearestRoad, pointAt, region, terrainH } from './map.js';
import { pasangLantai } from './lantai.js';
import { pasangKopdes } from './kopdes.js';
import { pasangCafe } from './cafe.js';
import { rng, hash2 } from '../core/util.js';
const cincin = (g, x, y, z, R, r, n = 22, m = 5, kv = 1) => g.push(x, y, z, Math.PI / 2).torus(0, 0, 0, R, r, n, m, 'x', 1, kv).pop(); // lingkaran menghadap +z
const G = () => new Geo(), daftar = (n, g, w, d, far) => { if (!RC && P[n]) P[n].jauh = g.rapikan(0.022).build(); else P[n] = { geo: g.rapikan(0.007).build(), w, d, far, near: 0 }; }, W1 = [1, 1, 1];

// ---- tambal ban ----
const ban = (g, x, y, z, R, ax = 'x', r = 0.035) => { g.s('ban', 0xffffff, 0.85); if (ax === 'z') return cincin(g, x, y, z, R, r, RC ? 24 : 12, RC ? 7 : 4, 12); g.torus(x, y, z, R, r, RC ? 24 : 12, RC ? 7 : 4, ax, 1, 12); };
dua(() => {
  const g = G(), r = rng(515); g.s('concrete', 0xb8b2a6, 0.9).box(0, -0.6, 0, 4.5, 0.65, 3.4, 1.6, 'fblrt');
  // dinding papan & anyaman, tiang kayu, atap seng
  g.s('gedek', 0xe8dcc4, 0.9); g.quad([-2.05, 0.05, -1.55], [2.05, 0.05, -1.55], [2.05, 2.2, -1.55], [-2.05, 2.2, -1.55], [0, 0, 4.6, 2.4]); g.quad([2.05, 0.05, -1.6], [-2.05, 0.05, -1.6], [-2.05, 2.2, -1.6], [2.05, 2.2, -1.6], [0, 0, 4.6, 2.4]); for (const s of [-1, 1]) { g.quad(...(s < 0 ? [[-2.05, 0.05, 0.1], [-2.05, 0.05, -1.55], [-2.05, 1.5, -1.55], [-2.05, 1.1, 0.1]] : [[2.05, 0.05, -1.55], [2.05, 0.05, 0.1], [2.05, 1.1, 0.1], [2.05, 1.5, -1.55]]), [0, 0, 1.85, 1.5]); g.quad(...(s > 0 ? [[2.03, 0.05, 0.1], [2.03, 0.05, -1.55], [2.03, 1.5, -1.55], [2.03, 1.1, 0.1]] : [[-2.03, 0.05, -1.55], [-2.03, 0.05, 0.1], [-2.03, 1.1, 0.1], [-2.03, 1.5, -1.55]]), [0, 0, 1.85, 1.5]); }
  g.s('woodold', 0xffffff, 0.85); for (const x of [-2.08, 2.08]) { g.box(x, 0, 1.45, 0.1, 2.5, 0.1, 0.8); g.box(x, 0, -1.58, 0.1, 2.24, 0.1, 0.8); if (RC) g.box(x, 1.08, -0.72, 0.07, 0.07, 1.7, 0.8); } if (RC) for (const z of [1.45, -0.05, -1.55]) g.box(0, 2.34 + (z + 1.6) * 0.075, z, 4.5, 0.07, 0.06, 0.8);
  g.s('seng', 0xe8e4dc, 0.55).quad([-2.45, 2.62, 2.0], [2.45, 2.62, 2.0], [2.45, 2.32, -1.95], [-2.45, 2.32, -1.95], [0, 0, 2, 1.6]); g.s('seng', 0x9a9890, 0.7).quad([2.45, 2.59, 2.0], [-2.45, 2.59, 2.0], [-2.45, 2.29, -1.95], [2.45, 2.29, -1.95], [0, 0, 2, 1.6]);
  sign(g, 0, 2.62, 1.86, 3.5, 0.56, 32);
  // kompresor merah
  g.push(-1.45, 0.05, -0.75, 0.12); g.s('white', 0xc8321e, 0.4, 0.3).cyl([-0.42, 0.34, 0], [0.42, 0.34, 0], 0.19, 0.19, RC ? 14 : 8); if (RC) { g.ball(-0.42, 0.34, 0, 0.07, 0.19, 0.19, 12, 8).ball(0.42, 0.34, 0, 0.07, 0.19, 0.19, 12, 8); g.s('white', 0x2a2e32, 0.5, 0.4).box(-0.12, 0.52, 0, 0.3, 0.2, 0.2).cyl([0.2, 0.55, 0], [0.2, 0.8, 0], 0.085, 0.07, 10); for (let i = 0; i < 5; i++) g.box(0.2, 0.58 + i * 0.045, 0, 0.21, 0.014, 0.21); g.s('white', 0x3a4046, 0.4, 0.6); cincin(g, 0.02, 0.66, 0.15, 0.14, 0.016, 18); g.s('white', 0xe8e4d8, 0.4).cyl([0.44, 0.55, 0.05], [0.44, 0.55, 0.075], 0.035, 0.035, 10); for (const [a, b] of [[-0.34, 0.15], [-0.34, -0.15]]) { g.s('ban', 0xffffff, 0.8).cyl([a, 0.075, b - 0.02], [a, 0.075, b + 0.02], 0.075, 0.075, 12); } g.s('white', 0x2a2e32, 0.6).box(0.34, 0, 0, 0.05, 0.17, 0.22); } g.pop();
  // meja kerja & perkakas
  g.s('wood', 0x9a7a54, 0.8).box(1.15, 0.72, -1.2, 1.6, 0.06, 0.56, 1); for (const x of [0.42, 1.88]) for (const z of [-1.42, -0.98]) g.box(x, 0.05, z, 0.07, 0.67, 0.07, 0.8);
  if (RC) {
    g.s('white', 0xc23a22, 0.45).box(0.8, 0.78, -1.2, 0.42, 0.17, 0.22, 0.2).s('white', 0x24282c, 0.6).box(0.8, 0.95, -1.2, 0.42, 0.02, 0.22).box(0.8, 0.97, -1.2, 0.14, 0.035, 0.03); g.s('white', 0x2f6fb0, 0.4).cyl([1.3, 0.78, -1.3], [1.3, 0.96, -1.3], 0.045, 0.045, 9).s('white', 0xf0c020, 0.4).cyl([1.42, 0.78, -1.26], [1.42, 0.92, -1.26], 0.035, 0.035, 9).cyl([1.42, 0.92, -1.26], [1.42, 0.98, -1.26], 0.012, 0.006, 6); g.s('white', 0xb8bec4, 0.3, 0.8); for (let i = 0; i < 6; i++) g.box(1.52 + (i % 3) * 0.1, 0.785, -1.3 + (i > 2 ? 0.2 : 0), 0.022, 0.012, 0.19);
    g.s('white', 0x3a4a5a, 0.8).box(1.15, 1.2, -1.53, 1.5, 0.8, 0.02); g.s('white', 0xb8bec4, 0.35, 0.8); for (let i = 0; i < 9; i++) { const x = 0.52 + i * 0.158, h = 0.18 + r() * 0.24; g.box(x, 1.86 - h, -1.5, 0.026, h, 0.012).box(x, 1.86, -1.5, 0.052, 0.045, 0.014); }
    g.s('white', 0x2a7fd0, 0.35).cyl([0.72, 0.05, 0.28], [0.72, 0.2, 0.28], 0.2, 0.26, 16, false); g.torus(0.72, 0.2, 0.28, 0.26, 0.014, 18, 5, 'y'); g.s('white', 0x86a8b4, 0.08, 0.1).cyl([0.72, 0.15, 0.28], [0.72, 0.155, 0.28], 0.24, 0.24, 16); kursi(g, 0.02, 0.05, 0.55, 0x2f62a8); kursi(g, -1.75, 0.05, 1.05, 0xc03028);
    g.s('white', 0x1a1c1e, 0.8).path([[-1.25, 0.5, -0.6], [-1.0, 0.12, -0.3], [-0.5, 0.075, 0.1], [-0.2, 0.075, 0.55], [-0.45, 0.075, 0.8]], 0.012, 5); bohlam(g, 0, 2.2, 0.3); g.s('white', 0xe8d8a0, 0.8).box(-0.6, 1.3, -1.53, 0.36, 0.5, 0.01, 0, 'f'); g.s('white', 0xc03028, 0.8).box(-0.6, 1.68, -1.52, 0.36, 0.12, 0.01, 0, 'f');
  }
  // ban digantung & ditumpuk
  for (const [a, y, R, z] of [[-1.68, 1.66, 0.33, -1.47], [-1.6, 1.71, 0.28, -1.4], [-1.02, 1.8, 0.19, -1.46], [-0.42, 1.68, 0.31, -1.46]]) ban(g, a, y, z, R, 'z'); for (let i = 0; i < 4; i++) ban(g, 1.72, 0.1 + i * 0.085, 0.55, 0.3 + (i % 2) * 0.012, 'y', 0.045); ban(g, 2.36, 0.33, 1.62, 0.29, 'x', 0.05); daftar('tambalban', g, 4.6, 3.6, 700);
});

dua(() => { const g = G(); g.s('white', 0x4a3a2a, 0.7); for (const x of [-1.05, 1.05]) g.cyl([x, 0, 0], [x, 1.9, 0], 0.04, 0.04, 7); sign(g, 0, 1.2, 0.06, 2.3, 0.6, 38); daftar('papankos', g, 2.4, 0.3, 500); });

// ---- letak ----
export const RUMAH = [
  { id: 'bapak', nama: 'Rumah Bapak', dekat: [780, 960], harga: 0, tint: '#e9d7b4', ket: 'Rumah masa kecilmu di Kampung Rawa.' },
  { id: 'kos', nama: 'Kos Bu Retno', dekat: [250, 330], harga: 1500000, tint: '#cfe0d0', ket: 'Dekat pusat kota, dekat order.' },
  { id: 'puncak', nama: 'Rumah Kebun Teh', dekat: [1250, -1450], tanah: 1, harga: 7500000, tint: '#f5f3ee', ket: 'Udara dingin, tanjakan di depan pintu.' },
  { id: 'lawas', nama: 'Rumah Kota Lawas', dekat: [-3900, 150], harga: 9000000, tint: '#efe2c4', ket: 'Kawasan kota tua yang tenang, tidak jauh dari benteng.' },
  { id: 'pantai', nama: 'Rumah Pantai Selatan', dekat: [640, 1600], harga: 12000000, tint: '#cfe2ea', ket: 'Angin laut masuk dari jendela, jalan pantai di depan pagar.' },
  { id: 'telaga', nama: 'Vila Telaga Sunyi', dekat: [1220, -3480], harga: 18000000, tint: '#f1efe8', besar: 1, ket: 'Rumah besar di dataran tinggi. Pagi berkabut, malam dingin.' },
  { id: 'samudra', nama: 'Rumah Besar Samudra', dekat: [3950, 250], harga: 28000000, tint: '#e6e8ea', besar: 1, ket: 'Rumah besar di kota pelabuhan, dekat order bayaran tinggi.' },
];
const RUMAH_KD = [
  { id: 'kd-kota', nama: 'Rumah Kandangan Kota', dekat: [330, -420], harga: 4500000, tint: '#cfe0d0', ket: 'Dekat pasar dan Simpang Durian Sumur.' },
  { id: 'kd-amandit', nama: 'Rumah Tepi Amandit', dekat: [520, 260], harga: 9000000, tint: '#efe2c4', ket: 'Sungai Amandit mengalir tidak jauh dari halaman.' },
  { id: 'kd-hamalau', nama: 'Rumah Hamalau', dekat: [-700, 1900], harga: 7500000, tint: '#f1e6d0', ket: 'Di antara kota dan Tugu Ketupat.' },
  { id: 'kd-jambu', nama: 'Rumah Jambu Hilir', dekat: [1150, 800], harga: 14000000, tint: '#d8e4e6', besar: 1, ket: 'Rumah besar di jalan menuju Loksado.' },
];
export const RMH = KDG ? RUMAH_KD : SUMBAR ? RUMAH_SB : RUMAH; // rumah yang ada di wilayah ini
const NB = KDG ? ['Bengkel Amang Ijul', 'Tambal Ban Julak Udin', 'Bengkel Amang Ipin', 'Tambal Ban Paman Anum', 'Bengkel Julak Amat', 'Tambal Ban Amang Sani'] : SUMBAR ? ['Tambal Ban Da Pen', 'Bengkel Ajo Buyuang', 'Tambal Ban Uda Rizal', 'Bengkel Pak Datuak', 'Tambal Ban Mak Itam', 'Bengkel Da Eri', 'Tambal Ban Pak Sutan', 'Bengkel Ajo Manih', 'Tambal Ban Da Yon'] : ['Tambal Ban Bang Ucok', 'Bengkel Cak Mul', 'Tambal Ban Mang Asep', 'Bengkel Pakde Slamet', 'Tambal Ban Bli Wayan', 'Bengkel Daeng Rusli', 'Tambal Ban Pak Haji', 'Bengkel Kang Dadang', 'Tambal Ban Bang Ipul'];
export const ke = (q, a, b) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.x + c * a + s * b, q.z - s * a + c * b]; };
export function hapusBenda(w, uji) { const buang = []; for (let i = 0; i < w.cells.length; i++) { const c = w.cells[i]; if (c.length && c.some(uji)) w.cells[i] = c.filter((o) => { if (!uji(o)) return true; buang.push(o); w.count--; return false; }); } return buang; }
export function hapusPadat(w, uji) { for (const [k, l] of w.col) if (l.some(uji)) w.col.set(k, l.filter((h) => !uji(h))); }
// daerah tanpa perkampungan (kebun teh): cari tanah yang rata di tepi jalan
function tanahKosong(w, R, hw, zb) {
  if (!R.tanah) return null; let b = null, bs = 1e9; for (const e of edges) { if (e.t.layang || e.t.id > 3) continue; for (let s = 20; s < e.len - 20; s += 5) { const c = pointAt(e, s, 0, {}), D = Math.hypot(c.x - R.dekat[0], c.z - R.dekat[1]); if (D > 620 || w.LM.some((l) => Math.hypot(l[2] - c.x, l[3] - c.z) < 45)) continue;
    for (const sd of [1, -1]) for (const o of [7, 9, 11]) { const p = pointAt(e, s, sd * (e.t.hw + o), {}), yaw = Math.atan2(p.tz * sd, -p.tx * sd), q = { x: p.x, z: p.z, yaw }; let lo = 1e9, hi = -1e9; for (const a of [-hw, 0, hw]) for (const d of [zb, 0, 4.5]) { const h = terrainH(...ke(q, a, d)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 0.75 || Math.abs(hi - c.y) > 0.8 || lo < 1) continue; const [fx, fz] = ke(q, 0, zb), n = nearestRoad(fx, fz); if (n.e && n.edge < 3) continue; if (!w.free(p.x, p.z, hw * 2 + 1, 4.5 - zb + 1, yaw, 1.2, 0.2)) continue;
      const k = (hi - lo) * 260 + Math.abs(hi - c.y) * 60 + D * 0.3 + o * 4; if (k < bs) { bs = k; b = { tanah: 1, ...q, y: hi - 0.1 }; } } } } return b;
}
// rumah menggantikan rumah biasa yang tapaknya cukup, supaya selalu dapat tempat di tepi jalan
const BIASA = /^rumah[0-5]$/;
function taruhRumah(w, R) {
  const M = UKURAN[R.besar ? 'besar' : 'kecil'], S = w.situs, hw = M.x + (R.besar ? 1.1 : 0.35), zb = M.zb - 0.35, tindih = (o, q) => { const p = P[o.t]; if (!p?.w) return false; const c = Math.cos(q.yaw), s = Math.sin(q.yaw), dx = o.x - q.x, dz = o.z - q.z, a = Math.abs(dx * c - dz * s), d = dx * s + dz * c, u = Math.abs(Math.cos(o.yaw - q.yaw)), v = Math.abs(Math.sin(o.yaw - q.yaw)), ow = (p.w * u + p.d * v) / 2, od = (p.d * u + p.w * v) / 2; return a < hw + ow && d > zb - od && d < 4.45 + od; };
  const letak = (o) => { const dp = P[o.t].d / 2 - 4.7, [x, z] = ke(o, 0, dp); return { x, z, yaw: o.yaw }; }, sekitar = (q) => { const L = []; for (const c of w.sel(q.x - 14, q.z - 14, 28)) for (const o of c) L.push(o); return L; };
  let b = null, bd = 1e9; for (const c of w.cells) for (const o of c) { if (o.t !== 'rumah0' && o.t !== 'rumah1' && o.t !== 'rumah4') continue; const d = Math.hypot(o.x - R.dekat[0], o.z - R.dekat[1]); if (d > (R.besar ? 900 : 520) || d > bd) continue; const [fx, fz] = ke(o, 0, 5), n = nearestRoad(fx, fz); if (!n.e || n.edge > 6.5 || n.e.t.id > 3) continue; const q = letak(o); let lo = 1e9, hi = -1e9; for (const p of [-hw, hw]) for (const e of [zb, 4.5]) { const h = terrainH(...ke(q, p, e)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > (R.besar ? 1.1 : 0.75)) continue; if (R.besar || S.length > 3) { const T = sekitar(q).filter((k) => k !== o && tindih(k, q)); if (T.some((k) => !BIASA.test(k.t) && P[k.t]?.w > 1.6)) continue; } bd = d; b = o; }
  if (!b) b = tanahKosong(w, R, hw, zb); if (!b) return; const { x, z } = b.tanah ? b : letak(b), q = { j: 'rumah', ...R, R: M, x, z, yaw: b.yaw, y: b.y }, ganti = b.tanah ? [] : [b, ...(R.besar || S.length > 3 ? sekitar(q).filter((k) => k !== b && BIASA.test(k.t) && tindih(k, q)) : [])]; for (const g of ganti) { hapusBenda(w, (o) => o === g); hapusPadat(w, (h) => h.kind === 'bangunan' && Math.hypot(h.x - g.x, h.z - g.z) < 0.01); }
  { let hi = -1e9; for (const p of [-hw, hw]) for (const e of [zb, 4.4]) hi = Math.max(hi, terrainH(...ke(q, p, e))); if (R.besar) q.y = Math.max(q.y, hi - 0.12); }
  const depan = (o) => { const dx = o.x - x, dz = o.z - z, c = Math.cos(q.yaw), s = Math.sin(q.yaw), a = dx * c - dz * s, d = dx * s + dz * c; return Math.abs(a) < hw + 0.3 && d > zb - 0.1 && d < 9.5; }; hapusBenda(w, (o) => depan(o) && !/^(lubang|polisitidur|akar|lampu|tiang)/.test(o.t)); hapusPadat(w, (h) => depan(h) && h.kind !== 'bangunan' && h.kind !== 'tiang');
  w.put(R.besar ? 'rumahbesar' : 'rumahku', x, z, q.yaw, 1, w.warna(R.tint), q.y); const hit = (a, d, hw, hd, h, k) => { const [X, Z] = ke(q, a, d); return w.hit(X, Z, hw, hd, q.yaw, h, k); }, m = (M.zf + M.zb) / 2, L = (M.zf - M.zb) / 2, [d0, d1] = [M.pintu[0] - 0.56, M.pintu[0] + 0.56];
  hit(-M.x, m, 0.14, L, 5, 'bangunan'); hit(M.x, m, 0.14, L, 5, 'bangunan'); hit(0, M.zb, M.x, 0.14, 5, 'bangunan'); hit((-M.x + d0) / 2, M.zf, (M.x + d0) / 2, 0.12, 5, 'bangunan'); hit((M.x + d1) / 2, M.zf, (M.x - d1) / 2, 0.12, 5, 'bangunan'); { const a = M.tiang[0], c = -1.0; hit((a + c) / 2, 4.2, (c - a) / 2, 0.08, 0.9, 'pagar'); hit((1.7 - a) / 2, 4.2, (-a - 1.7) / 2, 0.08, 0.9, 'pagar'); } const cz = (4.45 + M.zb - 0.3) / 2, hd = (4.45 - M.zb + 0.3) / 2, [kx, kz] = ke(q, 0, cz); q.kunci = w.hit(kx, kz, M.x + 0.45, hd + 0.25, q.yaw, 0.1, 'bangunan');
  q.lantai = pasangLantai({ x: kx, z: kz, yaw: q.yaw, hw: M.x + 0.25, hd, y: q.y + M.f, landai: 0.9 }); for (const a of R.besar ? [-2.3, 2.3] : [0]) { const [X, Z] = ke(q, a, -0.9); w.lamps.push({ x: X, z: Z, y: q.y + M.H - 0.9, tr: R.besar ? 0.2 : 0.24, sinar: 0.7 }); } { const [A, B] = ke(q, M.pintu[0], 3.6); w.lamps.push({ x: A, z: B, y: q.y + 2.45, tr: 0.2 }); }
  { const [X, Z] = ke(q, M.pintu[0], 7), n = nearestRoad(X, Z), p = pointAt(n.e, n.s, 0, {}), sd = (x - p.x) * -p.tz + (z - p.z) * p.tx > 0 ? 1 : -1, g = pointAt(n.e, n.s, sd * (n.e.t.hw - 0.7), {}); q.jx = g.x; q.jz = g.z; q.jy = g.y; q.e = n.e; q.se = n.s; if (R.id === 'kos') { const [a, b2] = ke(q, 3.1, 5.4); if (nearestRoad(a, b2).edge > 0.3) w.put('papankos', a, b2, q.yaw, 1, W1); } }
  S.push(q); w.rumahku.push(q);
}
export function isiSitus(w) {
  const r = rng(60606), S = w.situs = []; w.bengkel = []; w.rumahku = [];
  for (const R of RMH.slice(0, 3)) if (!R.tanah) taruhRumah(w, R); // tiga rumah pertama didahulukan supaya letak bengkel di simpanan lama tidak berubah
  // bengkel: berjarak cukup rata di jalan yang ramai
  const jarak = (x, z) => w.bengkel.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.z - z)), 1e9), p = P.tambalban; let n = 0;
  for (const putar of SUMBAR ? [-1, 0, 1] : [0, 1]) for (const e of edges) { // di Sumatera Barat, bengkel Mak Itam di dekat air terjun didahulukan
    if (e.t.layang || e.t.id > 4) continue; const A = nodes[e.a], B = nodes[e.b], hw = e.t.hw; for (let s = A.r + 16 + hash2(e.i, 7) * 20; s < e.len - B.r - 16; s += 9) {
      const c = pointAt(e, s, 0, {}), g = region(c.x, c.z), ramai = g.kota > 0.5 || g.kampung > 0.4; if (putar < 0 && (w.bengkel.length || Math.hypot(c.x + 196, c.z - 872) > 230)) continue; if (!putar && !ramai) continue; if (g.pantai > 0.85 && (SUMBAR || c.z > 1500 && c.z < 2600)) continue; if (jarak(c.x, c.z) < (ramai ? 520 : 1050)) continue;
      for (const sd of r() < 0.5 ? [1, -1] : [-1, 1]) { const o = hw + (g.kota > 0.5 && e.t.id < 2 ? 3.2 : 1.35) + p.d / 2, q = pointAt(e, s, sd * o, {}), yaw = Math.atan2(q.tz * sd, -q.tx * sd); let lo = 1e9, hi = -1e9; for (const [a, b] of [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]]) { const h = terrainH(...ke({ x: q.x, z: q.z, yaw }, a, b)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 0.4 || Math.abs(hi - c.y) > 0.7 || lo < 1) continue; if (!w.free(q.x, q.z, p.w, p.d, yaw, g.kota > 0.5 ? 2.8 : 1, 0.2)) continue;
        const y = hi - 0.02, t = { j: 'bengkel', nama: NB[n++ % NB.length], x: q.x, z: q.z, yaw, y }; w.put('tambalban', q.x, q.z, yaw, 1, W1, y); const [hx, hz] = ke(t, 0, -1.15); w.hit(hx, hz, 2.15, 0.5, yaw, 2.3, 'bangunan'); const [ax, az] = ke(t, 1.72, 0.55); w.hit(ax, az, 0.32, 0.32, yaw, 0.5, 'pagar'); t.kunci = w.hit(q.x, q.z, p.w / 2, p.d / 2, yaw, 0.1, 'bangunan'); pasangLantai({ x: q.x, z: q.z, yaw, hw: 2.25, hd: 1.7, y: y + 0.05, landai: 0.5 }); const j = pointAt(e, s, sd * (hw - 0.7), {}); t.jx = j.x; t.jz = j.z; t.jy = j.y; { const [X, Z] = ke(t, 0, 0.3); w.lamps.push({ x: X, z: Z, y: y + 2.2, tr: 0.4 }); } if (putar < 0) { t.nama = 'Tambal Ban Mak Itam'; t.itam = 1; } S.push(t); w.bengkel.push(t); break; }
    }
  }
  // yang terdekat dari Rumah Bapak milik Mbah Karyo, tokoh cerita
  { const h = w.rumahku.find((q) => q.id === 'bapak') || { x: 780, z: 960 }, b = [...w.bengkel].sort((a, c) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(c.x - h.x, c.z - h.z))[0]; if (b && !SUMBAR && !KDG) { b.nama = 'Tambal Ban Mbah Karyo'; b.karyo = 1; } }
  // warung Bu Tini di Kampung Rawa, sejalan antara rumah dan tambal ban
  { const h = w.rumahku.find((q) => q.id === 'bapak'), k = w.bengkel.find((q) => q.karyo), p0 = P.warung0; if (h && k) { let b = null, bs = 1e9; for (const e of edges) { if (e.t.layang || e.t.id > 4) continue; for (let s = 14; s < e.len - 14; s += 7) for (const sd of [1, -1]) { const q = pointAt(e, s, sd * (e.t.hw + 1.4 + p0.d / 2), {}), dk = Math.hypot(q.x - k.x, q.z - k.z), dh = Math.hypot(q.x - h.x, q.z - h.z), nilai = Math.abs(dk - 170) + Math.abs(dh - 110) * 0.7; if (dk < 100 || dk > 330 || dh > 330 || nilai > bs) continue; const yaw = Math.atan2(q.tz * sd, -q.tx * sd); if (Math.abs(terrainH(q.x, q.z) - q.y) > 0.8 || !w.free(q.x, q.z, p0.w, p0.d, yaw, 1, 0.2)) continue; bs = nilai; b = { x: q.x, z: q.z, yaw }; } } if (b && w.build('warung0', b.x, b.z, b.yaw, w.warna('#e9d7b4'), 1, null, 0.2)) w.tini = b; } }
  for (const R of SUMBAR || KDG ? RMH.slice(3) : [...RMH.slice(3), RMH[2]]) taruhRumah(w, R);
  // warung singgah di jalan yang jauh dari permukiman (pegunungan, kawah, telaga): dari satu warung ke warung berikutnya paling jauh sekitar satu kilometer
  { const ADA = []; for (const c of w.cells) for (const o of c) if (/^(warung\d|ruko[12]|tenda)$/.test(o.t)) ADA.push(o); const jauh = (x, z, d) => ADA.every((o) => Math.hypot(o.x - x, o.z - z) > d), U = ['warung1', 'warung0', 'warung1', 'warung2'], K = []; let n = 0;
    for (const e of edges) { if (e.t.layang || e.t.id > 3) continue; for (let s = 16; s < e.len - 16; s += 9) for (const sd of [1, -1]) { const p = P.warung1, o = sd * (e.t.hw + 1.5 + p.d / 2), q = pointAt(e, s, o, {}); if (q.y < 2 || !jauh(q.x, q.z, 700)) continue; const yaw = Math.atan2(q.tz * sd, -q.tx * sd); let lo = 1e9, hi = -1e9; for (const [a, b] of [[-2.7, -2.7], [2.7, -2.7], [-2.7, 2.7], [2.7, 2.7], [0, 0]]) { const h = terrainH(...ke({ x: q.x, z: q.z, yaw }, a, b)); lo = Math.min(lo, h); hi = Math.max(hi, h); } const jl = pointAt(e, s, 0, {}).y; if (hi - lo > 1.25 || hi - jl > 0.75 || jl - hi > 0.5 || Math.abs(q.tx * 0 + (pointAt(e, s + 6, 0, {}).y - pointAt(e, s - 6, 0, {}).y) / 12) > 0.085) continue; K.push({ x: q.x, z: q.z, yaw, m: hi - lo + Math.abs(hi - jl) }); } }
    K.sort((a, b) => a.m - b.m); for (const k of K) { if (!jauh(k.x, k.z, 1000) || nearestRoad(k.x, k.z).edge < 1) continue; const t = U[n % 4], p = P[t]; if (!w.free(k.x, k.z, p.w, p.d, k.yaw, 1, 0.1)) continue; const o = w.build(t, k.x, k.z, k.yaw, w.warna('#e9d7b4'), 1, null, 0.1); if (!o) continue; ADA.push(o); n++; (w.singgah ||= []).push(o); } }
  pasangKopdes(w, hapusBenda, hapusPadat);
  pasangCafe(w, hapusBenda, hapusPadat);
  // toko sepeda juga melayani servis
  for (const l of w.LM) if (l[0] === 'tokosepeda') { const q = { x: l[2], z: l[3], yaw: l[4] }, [X, Z] = ke(q, 0, 8), n2 = nearestRoad(X, Z), a = n2.e ? pointAt(n2.e, n2.s, 0, {}) : { x: X, z: Z, y: 0 }; w.bengkel.push({ j: 'bengkel', toko: 1, nama: l[1], ...q, y: w.lahan.find((k) => k.l === l)?.y ?? 0, jx: a.x, jz: a.z, jy: a.y }); }
}
