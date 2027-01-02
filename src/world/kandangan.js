// Peta Kandangan, Hulu Sungai Selatan: letak jalan, sungai, jembatan, dan bangunan mengikuti data OpenStreetMap (© OpenStreetMap contributors).
// Satuan meter, seukuran aslinya; +x timur, +z selatan, titik nol di Simpang Tugu Dodol.
import { clamp, smooth, lerp, fbm } from '../core/util.js';
import { TP_KDG, NM_KDG, SP_KDG, RS_KDG, SG_KDG, PADAT_KDG, POHON_KDG } from './kandangan_data.js';
export const BATAS_KD = { x0: -3340, x1: 3360, z0: -3590, z1: 3700 };
export const TUGU_KT = { x: -932.35, z: 2823.3, r: 25 }, MASJID_IC = { x: -1182.9, z: 2919.4, yaw: 1.1965 };
// Lahan bangunan besar yang diratakan: a0..a1 = melebar (ke kiri-kanan bangunan), b0..b1 = memanjang (+ = ke muka)
export const LAHAN_KD = [
  { t: 'kdtaqwa', x: 268, z: 9.5, yaw: 1.16, a: [-24, 24], b: [-25, 31] }, { t: 'kdpasar', x: 222, z: 262, yaw: 0.284, a: [-43, 43], b: [-54, 54] },
  { t: 'kdterminal', x: 733, z: -797, yaw: -Math.PI / 2, a: [-104, 28], b: [-130, 26] }, { t: 'kdstadion', x: 127, z: 1662, yaw: -0.37, a: [-70, 54], b: [-83, 83] },
  { t: 'kdolahraga', x: -85, z: 1680, yaw: 0, a: [-75, 106], b: [-72, 74] }, { t: 'kdmuseum', x: -535, z: 1352, yaw: 1.25, a: [-18, 18], b: [-14, 26] },
  { t: 'kdbupati', x: -1, z: 84, yaw: 2.39, a: [-31, 31], b: [-24, 45] }, { t: 'kdketupat2', x: 678, z: -510, yaw: 2.97, a: [-4.2, 4.2], b: [-4.2, 4.2] },
];
// jarak ke tepi lahan (0 = di dalam)
const luarLahan = (q, x, z) => { const dx = x - q.x, dz = z - q.z, c = Math.cos(q.yaw), s = Math.sin(q.yaw), a = dx * c - dz * s, b = dx * s + dz * c; return Math.hypot(Math.max(q.a[0] - a, 0, a - q.a[1]), Math.max(q.b[0] - b, 0, b - q.b[1])); };
export const diLahanKD = (x, z, m = 0) => LAHAN_KD.some((q) => Math.abs(x - q.x) < 200 && Math.abs(z - q.z) < 200 && luarLahan(q, x, z) <= m);
// Sungai Amandit: dari tenggara ke barat laut. Titik: [x, z, muka air, setengah lebar, setengah lebar dasar lembah, kecuraman tepi]
export const SUNGAI_KD = [{ nama: 'Sungai Amandit', P: SG_KDG.map(([x, z], i) => [x, z, lerp(9.6, 8.0, i / (SG_KDG.length - 1)), 12, 20, 0.5]) }];
// kepadatan bangunan dan pepohonan per petak 40 m, mengikuti rupa daerahnya dari udara
const C = 40, NX = Math.ceil((BATAS_KD.x1 - BATAS_KD.x0) / C), NZ = Math.ceil((BATAS_KD.z1 - BATAS_KD.z0) / C);
const halus = (A, x, z) => { const u = clamp((x - BATAS_KD.x0) / C - 0.5, 0, NX - 1.001), v = clamp((z - BATAS_KD.z0) / C - 0.5, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = i * NZ + j, q = (n) => A.charCodeAt(n) - 48; return lerp(lerp(q(k), q(k + NZ), a), lerp(q(k + 1), q(k + NZ + 1), a), b) / 9; };
export const padatKD = (x, z) => halus(PADAT_KDG, x, z), pohonKD = (x, z) => halus(POHON_KDG, x, z);
// jalan utama pusat kota, per petak 12 m: tepinya bertrotoar
const J = 12, JX0 = -1000, JZ0 = -1400, JN = 190, JL = new Uint8Array(JN * JN);
const inti = (x, z) => 1 - smooth(0.82, 1.05, Math.hypot((x - 60) / 690, (z + 270) / 690));
{ const P = (n) => SP_KDG[n]; for (const r of RS_KDG) { if (r[2] > 1) continue; const q = [P(r[0])]; for (let i = 4; i < r.length; i += 2) q.push([r[i], r[i + 1]]); q.push(P(r[1])); for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n), u = Math.floor((x - JX0) / J), v = Math.floor((z - JZ0) / J); for (let d = -3; d <= 3; d++) for (let e = -3; e <= 3; e++) if (d * d + e * e <= 9 && u + d >= 0 && v + e >= 0 && u + d < JN && v + e < JN) JL[(u + d) * JN + v + e] = 1; } } } }
const utama = (x, z) => { const u = (x - JX0) / J - 0.5, v = (z - JZ0) / J - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= JN - 1 || j >= JN - 1) return 0; const a = u - i, b = v - j, k = i * JN + j; return lerp(lerp(JL[k], JL[k + JN], a), lerp(JL[k + 1], JL[k + JN + 1], a), b); };
export function sifatKD(x, z) {
  const q = inti(x, z), kota = q > 0 ? q * smooth(0.25, 0.75, utama(x, z)) : 0, pd = smooth(0.06, 0.3, padatKD(x, z)), kampung = Math.max(pd, q) * (1 - kota);
  const n = pohonKD(x, z), tepi = Math.max(smooth(BATAS_KD.x0 + 260, BATAS_KD.x0 + 90, x), smooth(BATAS_KD.x1 - 260, BATAS_KD.x1 - 90, x), smooth(BATAS_KD.z0 + 260, BATAS_KD.z0 + 90, z), smooth(BATAS_KD.z1 - 260, BATAS_KD.z1 - 90, z));
  const ic = 1 - smooth(120, 200, Math.hypot(x - MASJID_IC.x - 60, z - MASJID_IC.z - 22)), tk = 1 - smooth(45, 80, Math.hypot(x - TUGU_KT.x, z - TUGU_KT.z));
  const hutan = Math.max(smooth(0.35, 0.7, n) * 0.9, tepi) * (1 - kota) * (1 - kampung) * (1 - ic) * (1 - tk);
  return { sawit: 0, kota, kampung, gunung: 0, teh: 0, hutan, pantai: 0, abu: 0, sabana: 0, karst: 0, kota2: 0, kota3: 0, blok: q * (1 - kota), lapang: Math.max(ic, tk) };
}
export const sawahKD = (x, z, r) => r.kota < 0.05 && r.kampung < 0.12 && r.hutan < 0.08 && !(r.lapang > 0.02) && pohonKD(x, z) < 0.3 && padatKD(x, z) < 0.05;
// dataran rendah 12 m di atas laut; makin ke timur tanah naik pelan ke arah Pegunungan Meratus
export function tinggiKD(x, z) { let h = tinggi0(x, z); for (const q of LAHAN_KD) { if (Math.abs(x - q.x) > 190 || Math.abs(z - q.z) > 190) continue; const d = luarLahan(q, x, z); if (d < 26) h = lerp(q.y ??= tinggi0(q.x, q.z), h, smooth(4, 26, d)); } return h; }
export const BUNDAR2 = { n: 299, x: 678, z: -510, r: 9, y: 11.96 }; // ketiga simpul cincinnya sama tinggi, supaya aspal di kaki tugunya rata
function tinggi0(x, z) {
  let h = 12 + fbm(x / 520, z / 520, 3) * 1.5 + smooth(1500, 3600, x) * 5 + smooth(3180, 3760, x) * 22;
  const q = inti(x, z); if (q > 0) h = lerp(h, 12.2, q * 0.85);
  { const d = Math.hypot(x - TUGU_KT.x, z - TUGU_KT.z); if (d < 120) h = lerp(12.3, h, smooth(60, 120, d)); } { const d = Math.hypot(x - MASJID_IC.x - 60, z - MASJID_IC.z - 22); if (d < 190) h = lerp(12.3, h, smooth(110, 190, d)); } { const d = Math.hypot(x - BUNDAR2.x, z - BUNDAR2.z); if (d < 60) h = lerp(BUNDAR2.y, h, smooth(22, 60, d)); }
  return h;
}
// simpul jembatan yang letaknya jauh lebih tinggi daripada jalan di kedua sisinya: jalannya menanjak 72 m sebelum sampai ke sana
const TINGGI_JBT = new Set(); export const TANJAK = { dasar: 12.45, jauh: 72 };
// Jembatan Antaludin sepanjang aslinya: ujung baratnya digeser 24 m menyusuri jalan yang bersambung dengannya
{ const J = RS_KDG.find((r) => r[2] === 4 && [0, 1].every((i) => Math.hypot(SP_KDG[r[i]][0] + 90, SP_KDG[r[i]][1] - 58) < 32)), u = SP_KDG[J[0]][0] < SP_KDG[J[1]][0] ? 0 : 1, k = J[u], R = RS_KDG.find((r) => r !== J && (r[0] === k || r[1] === k)), P = []; for (let i = 4; i < R.length; i += 2) P.push([R[i], R[i + 1]]);
  const balik = R[0] === k; if (!balik) P.reverse(); const lalu = [SP_KDG[k]]; let sisa = 24, a = SP_KDG[k]; while (P.length) { const d = Math.hypot(P[0][0] - a[0], P[0][1] - a[1]); if (d > sisa) break; sisa -= d; a = P.shift(); lalu.push(a); } const b = P[0] || SP_KDG[R[balik ? 1 : 0]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); SP_KDG[k] = [a[0] + (b[0] - a[0]) * sisa / d, a[1] + (b[1] - a[1]) * sisa / d];
  TINGGI_JBT.add(J[0]).add(J[1]); if (!balik) P.reverse(); R.splice(4, R.length, ...P.flat()); const T = []; for (let i = 4; i < J.length; i += 2) T.push([J[i], J[i + 1]]); J.splice(4, J.length, ...(u ? [...T, ...lalu] : [...lalu.reverse(), ...T]).flat()); }
export function jalanKD(node, edge) {
  const jb = new Set(); for (const r of RS_KDG) if (r[2] > 3) { jb.add(r[0]); jb.add(r[1]); }
  SP_KDG.forEach(([x, z], i) => i !== BUNDAR2.n && node('h' + i, x, z, jb.has(i) ? (TINGGI_JBT.has(i) ? 16.1 : 12.9) : 0));
  // Bundaran Tugu Ketupat II: simpang Jl. Brigjend H.M. Yusi, Jl. Melati, dan Jl. Al-Falah. Ujung ketiga jalannya dipotong di cincin kecil
  const B = BUNDAR2, L = []; const ujung = (p, P) => { while (P.length > 1 && Math.hypot(P[0][0] - B.x, P[0][1] - B.z) < B.r + 9) P.shift(); const a = Math.atan2(P[0][1] - B.z, P[0][0] - B.x), id = 'hk' + L.length; L.push([id, a]); node(id, B.x + Math.cos(a) * B.r, B.z + Math.sin(a) * B.r, B.y); return id; };
  for (const r of RS_KDG) { const p = []; for (let i = 4; i < r.length; i += 2) p.push([r[i], r[i + 1]]); let a = 'h' + r[0], b = 'h' + r[1]; if (r[0] === B.n) { const P = [...p, SP_KDG[r[1]]]; a = ujung(p, P); p.splice(0, p.length, ...P.slice(0, -1)); } else if (r[1] === B.n) { const P = [SP_KDG[r[0]], ...p].reverse(); b = ujung(p, P); p.splice(0, p.length, ...P.slice(0, -1).reverse()); } edge(a, b, TP_KDG[r[2]], p, NM_KDG[r[3]]); }
  L.sort((p, q) => p[1] - q[1]); L.forEach(([id, a], i) => { const [ke, c] = L[(i + 1) % L.length], d = (c - a + Math.PI * 2) % (Math.PI * 2), n = Math.max(3, Math.round(d * 4)), P = []; for (let k = 1; k < n; k++) P.push([B.x + Math.cos(a + d * k / n) * B.r, B.z + Math.sin(a + d * k / n) * B.r]); edge(id, ke, 'kota', P, 'Bundaran Ketupat II'); });
}
export const SAMBUNG_KD = [];
