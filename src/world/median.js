// Taman tengah Jl. A. Yani Kandangan di sisi Lapangan Lambung Mangkurat: kanstin jingga-putih berisi tanah, diputus di simpang dan di dua bukaan putar balik.
import { KDG } from './daerah.js';
import { edges, nodes, pointAt } from './map.js';
let siap = null;
export function medanKD() {
  if (siap) return siap; siap = []; if (!KDG) return siap;
  for (const e of edges) { if (e.t.id !== 0 || !/Yani/.test(e.name || '')) continue; const m = pointAt(e, e.len / 2, 0, {}); if (Math.hypot(m.x, m.z) > 260 || m.z > 0) continue; const a = (nodes[e.a]?.r || 8) + 12, b = e.len - (nodes[e.b]?.r || 8) - 12; if (b - a < 14) continue; const n = Math.max(1, Math.round((b - a) / 48)), l = (b - a + 9) / n; for (let i = 0; i < n; i++) siap.push({ e, s0: a + i * l, s1: a + (i + 1) * l - 9 }); }
  return siap;
}
// warna kanstin dan ubin menurut kawasannya: pusat kota jingga-putih, sekitar Kantor Pos dan kantor keuangan hijau-putih, selebihnya hitam-putih
export const warnaKanstin = (x, z) => (!KDG ? null : Math.hypot(x - 112, z + 307) < 60 || (Math.hypot(x - 95, z + 88) < 34) ? [0x1f5a3c, 0xe8e6dc, 0] : Math.hypot(x, z) < 345 ? [0xe0722c, 0xf0ede2, 1] : null);
export const WM = 0.55;
