// Jl. Rahmah Bahran di sisi barat Taman Darmansyah Zauhidhie, sejajar Jl. A. Yani. Di data petanya jalan ini dulu terbuang karena terlalu dekat dengan Jl. A. Yani.
// Jalannya baru dimunculkan setelah kota tersusun, dengan undian sendiri, jadi rumah di bagian kota yang lain tidak ikut bergeser.
import { KDG } from './daerah.js';
import { edges, nodes, ubahJalan, nearestRoad, terrainH } from './map.js';
import { P } from './props.js';
import { rng } from '../core/util.js';
import { rgb } from '../gfx/geo.js';
import { papanKD } from './papan_kd.js';
export const NAMA_RB = 'Jl. Rahmah Bahran';
const di = (x, z) => x > -330 && x < -60 && z > -330 && z < -10, dekat = (x, z) => Object.values(nodes).reduce((b, n) => { const d = Math.hypot(n.x - x, n.z - z); return d < b[1] ? [n, d] : b; }, [null, 9])[0];
const titik = (e, x, z) => { let k = 0, b = 1e9; for (let i = 0; i <= e.n; i++) { const d = Math.hypot(e.x[i] - x, e.z[i] - z); if (d < b) { b = d; k = i; } } return k; };
// tambah Jl. Rahmah Bahran: dari Jl. Singakarsa ke simpang Jl. Musyawarah, lewat ujung jalan penghubung ke Jl. A. Yani yang dulu buntu
function sambung({ simpul, ruasBaru, potong }) {
  const U = dekat(-260, -255), H = dekat(-209, -173), Y = dekat(-211, -208), gang = edges.find((e) => e.t.id === 3 && (e.a === Y.id || e.b === Y.id)), sk = edges.find((e) => e.t.id === 1 && [e.a, e.b].every((k) => k !== H.id) && titik(e, -152, -82) > 2 && Math.hypot(e.x[titik(e, -152, -82)] + 152, e.z[titik(e, -152, -82)] + 82) < 12);
  // gang yang dulu memotong tempat Tugu Adipura sekarang mulai dari jalan ini
  const aw = gang.a === Y.id, k = titik(gang, -223.4, -193.9); simpul('rbgang', gang.x[k], gang.z[k], gang.y[k]); edges[gang.i] = aw ? potong(gang, k, gang.n, 'rbgang', gang.b) : potong(gang, 0, k, gang.a, 'rbgang');
  const m = titik(sk, -152, -82); simpul('rbsel', sk.x[m], sk.z[m], sk.y[m]); edges[sk.i] = potong(sk, 0, m, sk.a, 'rbsel'); edges.push(potong(sk, m, sk.n, 'rbsel', sk.b)); for (const e of [edges[sk.i], edges[edges.length - 1]]) e.mundur = 0.75;
  // trotoar: tidak ada di jalan penghubung dan di sepanjang pagar Tugu Adipura; taman tengah Jl. A. Yani diteruskan di muka taman
  const AY = edges.filter((e) => e.t.id === 0), ruas = (a, b) => AY.find((e) => [a.id, b.id].every((k) => k === e.a || k === e.b)), J = dekat(-194, -191), T = dekat(-153, -165); for (const e of [ruas(U, Y), ruas(Y, J)]) e.tepi = [-280, -170]; ruas(J, T).rb2 = 1; edges.find((e) => e.t.id === 1 && (e.a === H.id || e.b === H.id))._ly = null;
  { const q = edges.find((e) => e.t.id > 0 && e.t.id < 3 && (e.a === U.id ? e.x[e.n] : e.b === U.id ? e.x[0] : 1e9) < U.x - 20); if (q) q.mundur = 3.3; } // ujung trotoar Jl. Singakarsa mundur mengikuti tikungan simpangnya
  const s = { _ly: null, rb: 1 }; ruasBaru('rbsel', H.id, 'desa', [[-171.5, -112.5], [-188.6, -138.5], [-203.6, -163]], NAMA_RB, s); ruasBaru(H.id, 'rbgang', 'desa', [], NAMA_RB, s); ruasBaru('rbgang', U.id, 'desa', [[-239.3, -218.8], [-249.6, -236.8]], NAMA_RB, s);
}
const WALL = ['#eee7d7', '#dfcfae', '#c6d1c4', '#b8cacd', '#e2c0a9', '#f1eee7', '#d0d6b6', '#e4d199'].map(rgb);
// dipanggil setelah kota tersusun: jalan dimunculkan, bangunan yang tertimpa dicabut, lalu kiri-kanannya diisi
export function munculkanRahmah(w, hapusBenda, hapusPadat) {
  if (!KDG) return; const D = []; for (const c of w.cells) for (const o of c) if (di(o.x, o.z)) D.push([o, terrainH(o.x, o.z)]);
  // simpang ke gang itu tinggal bercabang tiga, jadi lampu lalu lintasnya dilepas
  { const Y = dekat(-211, -208), sg = Y.signal; if (sg) { w.signals = w.signals.filter((q) => q !== sg); delete Y.signal; const tl = (o) => sg.poles.some((q) => Math.abs(q.x - o.x) < 0.05 && Math.abs(q.z - o.z) < 0.05); hapusBenda(w, (o) => o.t === 'lampumerah' && tl(o)); hapusPadat(w, (h) => h.kind === 'tiang' && tl(h)); } }
  ubahJalan(sambung); const baru = edges.filter((e) => e.rb), cabut = new Set();
  // tapak yang menyentuh badan jalan: diperiksa di sekeliling tepinya, bukan hanya di tengahnya
  const kena = (o) => { const p = P[o.t], s = o.s || 1; if (!p?.w || p.w * p.d < 3) { const n = nearestRoad(o.x, o.z); return n.e?.rb && n.edge < 0.9; } const a = p.w / 2 * s, b = p.d / 2 * s, c = Math.cos(o.yaw), k = Math.sin(o.yaw); for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) { const n = nearestRoad(o.x + c * a * u + k * b * v, o.z - k * a * u + c * b * v); if (n.e?.rb && n.edge < 1.5) return true; } return false; };
  for (const [o] of D) if (!/^kd(?!p\d)/.test(o.t) && kena(o)) cabut.add(o);
  hapusBenda(w, (o) => cabut.has(o)); const ada = (h) => { for (const o of cabut) if (Math.abs(o.x - h.x) < 0.06 && Math.abs(o.z - h.z) < 0.06) return true; return false; }; hapusBenda(w, (o) => /^kdp\d/.test(o.t) && ada(o)); hapusPadat(w, ada); w.lamps = w.lamps.filter((l) => { if (!di(l.x, l.z)) return true; const n = nearestRoad(l.x, l.z); return !(n.e?.rb && n.edge < 1) && ![...cabut].some((o) => o.t === 'lampu' && Math.hypot(o.x - l.x, o.z - l.z) < 2); });
  for (const [o, h] of D) { if (cabut.has(o)) continue; const d = terrainH(o.x, o.z) - h; if (Math.abs(d) > 0.005) o.y += d; }
  const r = rng(1984), n0 = w.cells.map((c) => c.length); for (const e of baru) w.tepiRuas(e, r, () => r.pick(WALL));
  w.cells.forEach((c, i) => { for (const o of c.slice(n0[i])) { const k = papanKD(o); if (k >= 0) w.put('kdp' + k, o.x, o.z, o.yaw, o.s, undefined, o.y); } });
}
