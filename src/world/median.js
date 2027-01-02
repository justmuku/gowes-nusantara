// Taman tengah Jl. A. Yani Kandangan di sisi Lapangan Lambung Mangkurat (kanstin jingga-putih) dan Jl. H.M. Yusi di utara Tugu Ketupat II (kanstin hijau-putih): berisi tanah, diputus di simpang dan di bukaan putar balik.
// Juga trotoar di sekeliling kedua bundaran Tugu Ketupat.
import { KDG } from './daerah.js';
import { edges, nodes, pointAt } from './map.js';
const BB = [-932.35, 2823.3], BK = [678, -510]; // pusat bundaran Tugu Ketupat besar dan kecil
let siap = null;
export function medanKD() {
  if (siap) return siap; siap = []; if (!KDG) return siap;
  for (const e of edges) { if (e.t.id !== 0) continue; const m = pointAt(e, e.len / 2, 0, {}), Y = /Yusi/.test(e.name || '') && m.z > -1100; if (!Y && (!/Yani/.test(e.name || '') || Math.hypot(m.x, m.z) > 260 || m.z > 0)) continue; const tp = (n) => (e.rb2 ? 1 : n?.r || 8) + (Y && n && Math.hypot(n.x - BK[0], n.z - BK[1]) < 14 ? 3 : 12), a = tp(nodes[e.a]), b = e.len - tp(nodes[e.b]); if (b - a < 14 && !(e.rb2 && b - a > 8)) continue; const n = Math.max(1, Math.round((b - a) / 48)), l = (b - a + 9) / n; for (let i = 0; i < n; i++) siap.push({ e, s0: a + i * l, s1: a + (i + 1) * l - 9, hijau: Y }); }
  // pintu terminal bus: taman tengahnya terputus supaya yang keluar bisa langsung menyeberang
  for (const [x, z, r] of [[701, -782, 7]]) for (let i = siap.length - 1; i >= 0; i--) { const q = siap[i], p = {}; let b = 1e9, t = 0; for (let k = q.s0; k <= q.s1; k++) { pointAt(q.e, k, 0, p); const d = Math.hypot(p.x - x, p.z - z); if (d < b) { b = d; t = k; } } if (b > r + 2) continue; const D = [{ ...q, s1: t - r }, { ...q, s0: t + r }].filter((o) => o.s1 - o.s0 > 4); siap.splice(i, 1, ...D); }
  return siap;
}
// warna kanstin dan ubin menurut kawasannya: pusat kota jingga-putih, sekitar Kantor Pos dan kantor keuangan hijau-putih, selebihnya hitam-putih
export const warnaKanstin = (x, z) => (!KDG ? null : Math.hypot(x - 112, z + 307) < 60 || (Math.hypot(x - 95, z + 88) < 34) ? [0x1f5a3c, 0xe8e6dc, 0] : Math.hypot(x - BB[0], z - BB[1]) < 120 ? [0x5a5850, 0xdad7cc, 2] : Math.hypot(x - 24, z + 262) < 61 ? [0x2c6a48, 0xe8e6dc, 3] : Math.hypot(x, z) < 345 ? [0xe0722c, 0xf0ede2, 1] : null);
export const WM = 0.55;
// trotoar di tepi luar kedua bundaran Tugu Ketupat dan pangkal jalan yang keluar darinya: [awal, akhir, sisi (0 = keduanya)]
export function tepiKD(e) {
  if (!KDG) return null; const p = (s, o = 0) => pointAt(e, s, o, {}), luar = ([x, z]) => { const a = p(e.len / 2, 2), b = p(e.len / 2, -2); return Math.hypot(a.x - x, a.z - z) > Math.hypot(b.x - x, b.z - z) ? 1 : -1; }, m = p(e.len / 2); if (e.t.id === 2 && (Math.hypot(m.x - 17, m.z + 250) < 9 || Math.hypot(m.x - 57, m.z + 303) < 9)) return [0, e.len, 0]; // Jl. Pemuda di muka Taman Palidangan
  if (e.tepi !== undefined) return e.tepi ? [0, e.len, luar(e.tepi)] : null; // di muka Tugu Adipura hanya sisi seberangnya yang bertrotoar
  if (e.name === 'Bundaran Hamalau') return [0, e.len, luar(BB)]; if (e.name === 'Bundaran Ketupat II') return m.x > 684 ? [0, e.len, 1 * luar(BK)] : null;
  const A = p(0), B = p(e.len), pangkal = (q, [x, z], r) => Math.hypot(q.x - x, q.z - z) < r; for (const [q, aw] of [[A, 1], [B, 0]]) { const l = pangkal(q, BB, 38) ? (e.t.id === 2 ? 74 : 28) : pangkal(q, BK, 12) && e.t.id === 0 ? 46 : 0; if (!l) continue; const sd = pangkal(q, BK, 12) ? (p(e.len / 2, 2).x > m.x ? 1 : -1) : 0; return aw ? [0, Math.min(e.len, l), sd] : [Math.max(0, e.len - l), e.len, sd]; }
  return null;
}
