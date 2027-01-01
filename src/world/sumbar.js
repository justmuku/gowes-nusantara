// Peta Sumatera Barat: pantai barat & Kota Muaro Ameh, lembah air terjun, Kota Bukik Ambun di tepi ngarai, danau kaldera dengan Kelok 22,
// Nagari Gonjong, Istano, jalan layang Kelok Tujuah, tebing Lembah Ngalau, dan dua gunung. Satuan meter; +x timur, +z selatan, laut di barat.
import { clamp, smooth, lerp, fbm, hash2 } from '../core/util.js';
import { KDG } from './daerah.js';
import { SUNGAI_KD } from './kandangan.js';
export const BATAS_SB = { x0: -3500, x1: 3300, z0: -3400, z1: 3100 };
const g1 = (v, c, w) => Math.exp(-(((v - c) / w) ** 2)), spot = (x, z, cx, cz, r) => 1 - smooth(r * 0.75, r * 1.1, Math.hypot(x - cx, z - cz));
const boxf = (x, z, x0, x1, z0, z1, f) => smooth(x0 - f, x0, x) * (1 - smooth(x1, x1 + f, x)) * smooth(z0 - f, z0, z) * (1 - smooth(z1, z1 + f, z));

// ---- laut di barat: tanjung di selatan muara, lalu teluk pelabuhan ----
export const pantaiX = (z) => -2420 + Math.sin(z / 610) * 26 - 210 * g1(z, 2010, 130) + 175 * g1(z, 2420, 170) - 60 * g1(z, -1500, 300);
export const lautSB = (x, z) => pantaiX(z) - x;

// ---- danau kaldera ----
export const TALAGO = { x: -650, z: -1850, a: 640, b: 500, y: 88 };
export const qT = (x, z) => { const dx = x - TALAGO.x, dz = z - TALAGO.z; return Math.hypot(dx / TALAGO.a, dz / TALAGO.b) * (1 + 0.035 * Math.sin(Math.atan2(dz, dx) * 5 + 1.3)); };
export const EMBUNG = { x: 2660, z: 420, r: 74, y: 118.2 };
export const DANAU_SB = [{ x: TALAGO.x, z: TALAGO.z, r: 690, y: TALAGO.y, c: 0x1f6478, rz: 560 }, { x: EMBUNG.x, z: EMBUNG.z, r: EMBUNG.r + 14, y: EMBUNG.y, c: 0x2c7a72 }];
const elips = (sd, q, off = 0) => { const a = sd * Math.PI / 180; let r = q; for (let k = 0; k < 6; k++) r = q / (1 + 0.035 * Math.sin(Math.atan2(TALAGO.b * Math.sin(a), TALAGO.a * Math.cos(a)) * 5 + 1.3)); return [TALAGO.x + Math.cos(a) * (TALAGO.a * r + off), TALAGO.z + Math.sin(a) * (TALAGO.b * r + off)]; };

// ---- sungai: tiap titik [x, z, muka air, setengah lebar, setengah lebar dasar lembah, kecuraman dinding] ----
const licin = (P, n = 8) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n; o.push(b.map((_, j) => (j < 2 ? 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u) : lerp(b[j], c[j], u)))); } } o.push(P[P.length - 1].slice()); return o; };
export const SUNGAI = KDG ? SUNGAI_KD : [
  // Batang Ameh: dari ujung ngarai, jatuh jadi air terjun, menyusur lembah, sampai muara
  { nama: 'Batang Ameh', P: licin([[352, -1010, 156, 4, 26, 1.1], [300, -860, 154, 5, 52, 5.5], [196, -690, 151, 6, 60, 7], [238, -500, 148, 6, 58, 7], [212, -300, 145, 6.5, 62, 7], [140, -110, 142, 6.5, 60, 7], [196, 90, 139, 7, 62, 7], [168, 270, 136, 7, 58, 7], [70, 430, 133, 7, 54, 6], [8, 560, 131, 7, 40, 3.4], [-28, 660, 129.5, 6, 24, 2.4], [-52, 716, 129, 5, 15, 2.6], [-58, 730, 88, 6, 20, 2.4], [-84, 800, 85, 7, 36, 1.5], [-170, 900, 78, 6.5, 40, 1.2], [-330, 985, 64, 6.5, 40, 1.05], [-520, 1080, 47, 7, 42, 0.95], [-690, 1225, 31, 7.5, 96, 0.8], [-850, 1390, 17, 8, 96, 0.6], [-1010, 1560, 6, 10, 70, 0.5], [-1180, 1700, 0.4, 17, 90, 0.5], [-1420, 1770, 0.35, 26, 110, 0.5], [-1700, 1755, 0.35, 34, 110, 0.5], [-1960, 1752, 0.35, 40, 100, 0.5], [-2240, 1765, 0.35, 52, 100, 0.5], [-2470, 1775, 0.35, 70, 120, 0.5], [-2700, 1780, 0.35, 90, 140, 0.5]]) },
  // Batang Talago: danau mengalir ke laut
  { nama: 'Batang Talago', P: licin([[-1240, -1842, 88, 5, 30, 0.9], [-1330, -1850, 87, 5, 30, 0.9], [-1430, -1880, 80, 5, 34, 0.8], [-1560, -1965, 66, 5, 34, 0.75], [-1690, -2075, 47, 5.5, 34, 0.7], [-1830, -2140, 29, 6, 38, 0.6], [-1980, -2170, 14, 7, 50, 0.5], [-2120, -2200, 4, 9, 90, 0.5], [-2260, -2215, 0.35, 13, 120, 0.5], [-2460, -2220, 0.35, 24, 140, 0.5], [-2660, -2225, 0.35, 40, 140, 0.5]]) },
  // Batang Ngalau: dari kaki air terjun tebing ke embung
  { nama: 'Batang Ngalau', P: licin([[2606, -1330, 139, 7, 40, 6], [2590, -1230, 136, 4, 86, 6.5], [2640, -1040, 133, 3.5, 118, 6.5], [2560, -840, 130.5, 3.5, 126, 6.5], [2610, -620, 128, 4, 130, 6.5], [2570, -400, 126, 4, 134, 6], [2630, -190, 123.5, 4, 138, 5.5], [2590, 20, 121, 4.5, 140, 4], [2630, 220, 119, 5, 150, 2], [2656, 360, 118.4, 7, 165, 1], [2660, 420, 118.2, 10, 170, 0.8]]) },
  // lembah tanpa sungai: dilewati jalan ke dataran tinggi
  { kering: 1, P: licin([[-64, 842, 90, 0, 24, 1.1], [90, 1005, 107, 0, 34, 0.7], [262, 968, 126, 0, 44, 0.55], [390, 890, 140, 0, 44, 0.5], [480, 990, 152, 0, 48, 0.45], [610, 1040, 166, 0, 70, 0.4], [780, 940, 184, 0, 50, 0.4], [730, 790, 199, 0, 40, 0.4], [605, 650, 214, 0, 40, 0.4], [740, 555, 226, 0, 40, 0.4], [860, 420, 237, 0, 50, 0.4]]) },
  { kering: 1, P: licin([[610, 1040, 166, 0, 60, 0.4], [760, 1070, 180, 0, 44, 0.4], [900, 1010, 196, 0, 44, 0.35], [1050, 930, 213, 0, 44, 0.3], [1190, 950, 226, 0, 60, 0.3]]) },
  { kering: 1, P: licin([[262, 968, 126, 0, 26, 1.0], [215, 860, 128, 0, 24, 1.0], [140, 740, 130, 0, 26, 1.2], [44, 600, 131.5, 0, 30, 1.6]]) },
  { kering: 1, P: licin([[2506, 190, 121, 0, 40, 0.6], [2510, 400, 126, 0, 50, 0.5], [2440, 560, 142, 0, 40, 0.5], [2290, 530, 160, 0, 36, 0.5], [2230, 620, 173, 0, 36, 0.5], [2330, 730, 188, 0, 36, 0.5], [2230, 830, 206, 0, 40, 0.4], [2080, 800, 224, 0, 60, 0.4]]) },
];
// hash ruas sungai supaya tinggi tanah tetap cepat dihitung
const SC = 120, SJ = 420, SG = new Map();
SUNGAI.forEach((R, r) => { const L = [0]; for (let i = 1; i < R.P.length; i++) L.push(L[i - 1] + Math.hypot(R.P[i][0] - R.P[i - 1][0], R.P[i][1] - R.P[i - 1][1])); R.L = L; for (let i = 0; i < R.P.length - 1; i++) { const a = R.P[i], b = R.P[i + 1], J = Math.min(SJ, Math.max(a[4], b[4]) + 240); for (let u = Math.floor((Math.min(a[0], b[0]) - J) / SC); u <= Math.floor((Math.max(a[0], b[0]) + J) / SC); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - J) / SC); v <= Math.floor((Math.max(a[1], b[1]) + J) / SC); v++) { const k = u * 1000 + v; if (!SG.has(k)) SG.set(k, []); SG.get(k).push([r, i]); } } });
const HS = [];
// sungai di sekitar titik: untuk tiap sungai jarak ke tengahnya dan sifatnya di situ
export function sungaiDekat(x, z) {
  HS.length = 0; const c = SG.get(Math.floor(x / SC) * 1000 + Math.floor(z / SC)); if (!c) return HS; let o = null, r0 = -1;
  for (const [r, i] of c) { const P = SUNGAI[r].P, a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (r !== r0) { r0 = r; o = { r, d: 1e9 }; HS.push(o); } if (d < o.d) { o.d = d; o.i = i; o.t = t; } }
  for (const o of HS) { const P = SUNGAI[o.r].P, a = P[o.i], b = P[o.i + 1]; o.y = lerp(a[2], b[2], o.t); o.w = lerp(a[3], b[3], o.t); o.f = lerp(a[4], b[4], o.t); o.k = lerp(a[5], b[5], o.t); o.kr = SUNGAI[o.r].kering; } return HS;
}
// tanah yang diratakan jalan tidak boleh membendung sungai: alurnya digali lagi, kecuali di badan jalan
export function alurSB(x, z, h, tepi) { if (KDG) return alurKD(x, z, h, tepi); if (tepi < 0.6) return h; for (const o of sungaiDekat(x, z)) { if (o.kr) continue; const c = 1 - smooth(o.w - 2, o.w + 5, o.d); if (c > 0) h = lerp(h, Math.min(h, o.y - 1.1 - Math.min(5, o.w * 0.07)), c * smooth(0.6, 3, tepi)); } return h; }
// Sungai Amandit: dasar sungai, lalu tebing tanah yang naik sampai rata dengan kampung di tepinya
function alurKD(x, z, h, tepi) { for (const o of sungaiDekat(x, z)) { const a = smooth(o.w + 17, o.w + 3, o.d), k = smooth(0.4, 5, tepi); if (a <= 0 || k <= 0) continue; const t = o.d < o.w + 3 ? o.y - 0.5 - 2.4 * smooth(o.w + 3, o.w - 5, o.d) : lerp(h, o.y - 0.5, a); h = lerp(h, Math.min(h, t), k); } return h; }
// muka air sungai atau danau di titik ini
export function airSB(x, z) { if (KDG) { for (const o of sungaiDekat(x, z)) if (o.d < o.w + 1.5) return o.y; return -1e9; } if (x > -660 - 700 && x < 60 && z > -2420 && z < -1290 && qT(x, z) < 1.03) return TALAGO.y; if (Math.hypot(x - EMBUNG.x, z - EMBUNG.z) < EMBUNG.r + 14) return EMBUNG.y; for (const o of sungaiDekat(x, z)) if (!o.kr && o.d < o.w + 1.5 && o.y > 0.4) return o.y; return -1e9; }

// ---- gunung ----
export const MARAWA = { x: 1720, z: -2330, r: 1230, t: 420, kw: 95 }, SINGGASANO = { x: 560, z: 2230, r: 1060, t: 330, kw: 0 };
function kerucut(G, x, z) { const dx = x - G.x, dz = z - G.z, d = Math.hypot(dx, dz); if (d > G.r * 1.15) return 0; const a = Math.atan2(dz, dx), u = d / G.r, al = Math.abs(fbm(Math.cos(a) * 3.1 + G.x, Math.sin(a) * 3.1 + d / 800, 3)) * 52 * smooth(0.1, 0.45, u) * smooth(1.12, 0.6, u); let h = G.t * Math.max(0, 1 - u) ** 1.55 - al; if (G.kw) { const R = G.kw * (1 + 0.12 * Math.sin(a * 3 + 1)); if (d < R) h = G.t * (1 - R / G.r) ** 1.55 - 34 * (1 - (d / R) ** 2); } return Math.max(0, h); }

// ---- tinggi tanah alami ----
const MX = -1805, MZ = 1235, TERAS = [[1500, 1130, 300], [2050, 1250, 330], [1150, 700, 260], [2350, 330, 170]];
export const terasDi = (x, z) => { let m = 0; for (const [a, b, r] of TERAS) if (Math.abs(x - a) < r * 1.1 && Math.abs(z - b) < r * 1.1) m = Math.max(m, spot(x, z, a, b, r)); return m; };
export function tinggiSB(x, z) {
  const L = lautSB(x, z), dr = -L; // dr = meter dari pantai ke darat
  // dataran pantai lalu Bukit Barisan
  let h = 3.2 + smooth(30, 900, dr) * 7 + fbm(x / 420, z / 420, 3) * 3.2 * smooth(60, 400, dr);
  const kaki = smooth(-1190 + fbm(z / 300, 5, 2) * 110, -480, x), gn = Math.abs(fbm(x / 330 + 7, z / 330, 4));
  const tinggi = 236 + fbm(x / 520 + 3, z / 520, 3) * 13 + 22 * smooth(-720, -1040, z) * smooth(1500, 900, x); // dataran tinggi
  const punggung = g1(x, -520, 400) * smooth(-760, -420, z) * (52 + 70 * (1 - gn) + fbm(x / 170, z / 170, 3) * 26);
  h = lerp(h, tinggi, kaki) + punggung + smooth(-1500, -900, x) * smooth(200, -100, x) * fbm(x / 110, z / 110, 3) * 15;
  // batas timur, utara, dan selatan: dinding bukit
  { const e = Math.max(x - (BATAS_SB.x1 - 420), BATAS_SB.z0 + 420 - z, z - (BATAS_SB.z1 - 380)) * smooth(-1900, -900, x); if (e > 0) h += Math.min(e, 460) * 0.42 * (0.75 + 0.5 * gn); }
  h += kerucut(MARAWA, x, z) + kerucut(SINGGASANO, x, z);
  // tanjung berbukit di selatan muara (Bukik Karambia)
  { const d = Math.hypot((x + 2290) / 1.0, (z - 2040) / 0.95); if (d < 420) h += 74 * smooth(300, 40, d + fbm(x / 90, z / 90, 2) * 40); }
  // punggung bukit pesisir selatan
  if (z > 1850 && x < -300) h += smooth(1900, 2200, z) * smooth(-2010, -1500, x) * smooth(-300, -900, x) * 90 * (0.6 + 0.8 * gn);
  // kaldera danau
  { const q = qT(x, z); if (q < 2.7) { const an = Math.atan2(z - TALAGO.z, x - TALAGO.x), brt = Math.max(0, -Math.cos(an)), bibir = 286 - brt * 160 + fbm(Math.cos(an) * 2.2 + 4, Math.sin(an) * 2.2, 3) * 26, dn = q < 1 ? TALAGO.y - 1 - 22 * (1 - q * q) : TALAGO.y + 0.4 + (q - 1) * 11 + (bibir - TALAGO.y - 4) * smooth(1.13, 2.18, q) ** 0.86 + smooth(1.2, 1.5, q) * smooth(2.1, 1.7, q) * (fbm(x / 90, z / 90, 3) * 17 + Math.abs(fbm(Math.cos(an) * 7, Math.sin(an) * 7 + q, 2)) * 13); h = lerp(dn, Math.max(h, lerp(bibir - 12, h, smooth(2.1, 2.6, q))), smooth(2.06, 2.32, q)); } }
  // Kota Muaro Ameh, bandara, dan Kota Bukik Ambun diratakan
  { const k = boxf(x, z, -2330, -1400, 830, 1640, 150); if (k > 0) h = lerp(h, 6.2 + fbm(x / 160, z / 160, 2) * 0.5, k); const b = boxf(x, z, -2160, -1640, -1010, -170, 90); if (b > 0) h = lerp(h, 6, b); const t = boxf(x, z, 372, 930, -640, -70, 130); if (t > 0) h = lerp(h, 238 + fbm(x / 170, z / 170, 2) * 0.8, t); const n = boxf(x, z, 1500, 2060, 230, 640, 170); if (n > 0) h = lerp(h, 232 + fbm(x / 200, z / 200, 2) * 1.6, n); const p = boxf(x, z, -2290, -2010, 2260, 2520, 60) * smooth(-10, 40, dr); if (p > 0) h = lerp(h, 3.6, p); }
  // Lembah Ngalau: dasar rata, dinding tegak; lereng tempat jalan layang turun
  { const e = boxf(x, z, 2040, 2540, -310, 30, 46); if (e > 0) { const t = clamp((x - 2058) / 442); h = lerp(h, 222 - 98.5 * t - 25 * Math.sin(Math.PI * t) ** 0.8 - 4 * Math.abs(fbm(x / 60, z / 60, 2)) - smooth(0.05, 0.2, t) * smooth(1, 0.9, t) * 3, e); } }
  // lereng ujung ngarai: jalan kecil naik berkelok
  { const e = boxf(x, z, 345, 560, -985, -790, 40); if (e > 0) h = lerp(h, 156 + 99 * clamp((x - 348) / 205), e); }
  // sawah berundak
  { const k = terasDi(x, z); if (k > 0) { const q = 3, u = h / q, f = Math.floor(u); h = lerp(h, (f + smooth(0.70, 1, u - f)) * q, k); } else { const m = Math.max(boxf(x, z, 960, 2300, -260, 1300, 120), boxf(x, z, -2300, -1300, -2000, 760, 120)); if (m > 0) { const q = 1.5, u = h / q, f = Math.floor(u); h = lerp(h, (f + smooth(0.72, 1, u - f)) * q, 0.7 * m); } } }
  // sungai memotong lembah dan ngarai
  for (const o of sungaiDekat(x, z)) {
    const br = 1 + 0.16 * fbm(x / 46, z / 46, 2) * (o.k > 3 ? 1 : 0.4), bk = o.y + 1.15, d = o.d; let hv = bk + Math.max(0, d - o.w - 3) * 0.035 + Math.max(0, d - o.f * br) * o.k; if (o.k > 3) hv = Math.min(hv, bk + 60 + Math.max(0, d - o.f * br - 11) * 1.1 * (0.6 + Math.abs(fbm(x / 30, z / 30, 2)))) ; hv = lerp(hv, Math.max(h, hv) + 14, smooth(o.f + 130, o.f + 232, d)); if (o.k > 2) h = Math.min(h, hv); else { const m = Math.max(0, 14 - Math.abs(h - hv)) / 14; h = Math.min(h, hv) - m * m * 3.5 * smooth(o.w + 10, o.f + 30, d); } if (o.kr) continue;
    const c = 1 - smooth(o.w - 2.5, o.w + 5, d); if (c > 0) h = lerp(h, o.y - 1.1 - Math.min(5, o.w * 0.07), c);
  }
  { const d = Math.hypot(x - EMBUNG.x, z - EMBUNG.z); if (d < 170) h = lerp(EMBUNG.y - 0.4 - 5 * Math.max(0, 1 - (d / EMBUNG.r) ** 2) + Math.max(0, d - EMBUNG.r) * 0.03, h, smooth(EMBUNG.r + 25, 165, d)); }
  // pantai & laut
  const c = fbm(z / 340, 7, 2) * 24, t = smooth(-130 + c, 40 + c, L); h = lerp(h, lerp(3, -5, smooth(-40 + c, 90 + c, L)), t * (1 - smooth(18, 60, h) * smooth(60, 0, L))); if (L > 60) h = Math.min(h, -4) - Math.min(28, (L - 60) * 0.03);
  return h;
}

// ---- sifat wilayah ----
export const NAGARI = [['Nagari Gonjong', 1780, 430, 330], ['Nagari Pasie', -2230, 240, 210], ['Nagari Tapian Danau', -190, -2220, 170], ['Nagari Limau Manih', -720, -1245, 150], ['Nagari Ngalau', 2510, -760, 150], ['Nagari Sawah Laweh', 1180, 960, 190], ['Nagari Lembah Anau', -790, 1190, 130], ['Nagari Muaro Talago', -2130, -2100, 170], ['Nagari Koto Marawa', 1040, -1210, 180], ['Nagari Teluk', -2010, 2560, 170], ['Nagari Koto Bandara', -1500, -560, 150], ['Nagari Batu Limo', 620, 1010, 120], ['Istano Ranah Ambun', 1975, 745, 125]];
// jarak ke jalan petak kota terdekat: bagian dalam blok berupa halaman hijau, bukan lantai batu
const GM = [[-2150, -1920, -1690, -1460], [890, 1120, 1350, 1580]], GB = [[430, 650, 880], [-580, -350, -130]], petak = (x, z, [X, Z]) => { let d = 1e9; for (const a of X) d = Math.min(d, Math.abs(x - a)); for (const b of Z) d = Math.min(d, Math.abs(z - b)); return d; };
export function sifatSB(x, z) {
  const kM = boxf(x, z, -2230, -1410, 830, 1640, 50), kB = boxf(x, z, 372, 930, -630, -80, 45), kt0 = Math.max(kM, kB), dlm = kt0 > 0 ? smooth(30, 44, kM > kB ? petak(x, z, GM) : petak(x, z, GB)) : 0, kota = kt0 * (1 - dlm), L = lautSB(x, z), pantai = smooth(-150, -60, L) * (1 - smooth(0.16, 0.5, spot(x, z, -2290, 2040, 260)) * smooth(-34, -62, L));
  let kampung = 0; for (const [, a, b, r] of NAGARI) if (Math.abs(x - a) < r * 1.1 && Math.abs(z - b) < r * 1.1) kampung = Math.max(kampung, spot(x, z, a, b, r)); kampung = Math.max(kampung, dlm * kt0) * (1 - kota);
  const q = x < 900 && z < -600 ? qT(x, z) : 9, dMa = Math.hypot(x - MARAWA.x, z - MARAWA.z) / MARAWA.r, dSi = Math.hypot(x - SINGGASANO.x, z - SINGGASANO.z) / SINGGASANO.r, maMa = smooth(0.98, 0.72, dMa), maSi = smooth(0.98, 0.76, dSi);
  const ux = x + fbm(x / 170, z / 170 + 9, 2) * 110, uz = z + fbm(x / 170 + 5, z / 170, 2) * 110, barisan = smooth(-1330, -1080, ux) * smooth(250, -60, x) * smooth(-700, -420, uz), dindingT = q < 2.3 ? smooth(1.16, 1.36, q) : 0, tepi = Math.max(smooth(2820, 2960, ux), smooth(BATAS_SB.z0 + 520, BATAS_SB.z0 + 330, uz), smooth(BATAS_SB.z1 - 560, BATAS_SB.z1 - 380, uz)) * smooth(-1900, -1300, ux), tanjung = spot(x, z, -2290, 2040, 260), pesisir = smooth(2020, 2260, uz) * smooth(-1980, -1780, ux);
  const teh = spot(x, z, 1290, 1720, 430) * (1 - kampung), abu = smooth(0.42, 0.24, dMa) * 0.95;
  const ng = x > 2250 && z < 420 && z > -1500 ? smooth(118, 150, Math.abs(x - 2600)) * smooth(330, 240, Math.abs(x - 2600)) : 0, lem = Math.max(ng, x > -40 && x < 420 && z > -1000 && z < 640 ? dindingNgarai(x, z) : 0);
  let hutan = Math.max(barisan, dindingT, maMa, maSi, tepi, tanjung * 0.9, pesisir) * (1 - teh) * (1 - abu) * (1 - kampung) * (1 - kota) * (1 - pantai);
  const gunung = Math.max(maMa, maSi * 0.9, x > -120 && L < 0 ? 0.0 : 0, dindingT * 0.25) * (1 - kota) * (1 - kampung * 0.8);
  return { sawit: 0, kota, kampung, gunung, teh, hutan, pantai, abu, sabana: 0, karst: lem * (1 - kota) * (1 - kampung), kota2: 0, kota3: kB, minang: 1, gadang: spot(x, z, 1780, 430, 330), blok: dlm * kt0, sejuk: x > -100 && x < 2300 ? 1 : 0 };
}
function dindingNgarai(x, z) { for (const o of sungaiDekat(x, z)) if (o.r === 0 && o.k > 3) return smooth(o.f - 6, o.f + 2, o.d) * smooth(o.f + 34, o.f + 20, o.d); return 0; }
export function sawahSB(x, z, r) {
  if (r.kota > 0.05 || r.kampung > 0.15 || r.hutan > 0.1 || r.teh > 0.1 || r.pantai > 0.1 || r.abu > 0.1 || r.karst > 0.1 || r.gunung > 0.1) return false; if (terasDi(x, z) > 0.4) return true;
  if (x > 2440 && x < 2780 && z > -1200 && z < 300) return fbm(x / 210 + 2, z / 210, 2) > -0.35; if (x > -2170 && x < -1630 && z > -1020 && z < -160) return false;
  return (x > 850 || x < -1100) && fbm(x / 520 + 9, z / 520 - 4, 2) > -0.3;
}

// ---- jaringan jalan ----
export const KELOK = []; // letak tikungan Kelok 22: [x, z, arah keluar x, z]
export const SAMBUNG_SB = [];
const susur = (r, x0, x1, off, langkah = 62) => { // titik jalan sejajar sungai; off>0 = kanan arah hilir
  const R = SUNGAI[r], P = R.P, cari = (x) => { let b = 0, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - x[0], p[1] - x[1]); if (d < bd) { bd = d; b = i; } }); return R.L[b]; }, a = cari(x0), b = cari(x1), n = Math.max(1, Math.round(Math.abs(b - a) / langkah)), o = [];
  for (let k = 0; k <= n; k++) { const s = lerp(a, b, k / n); let i = 0; while (i < P.length - 2 && R.L[i + 1] < s) i++; const u = clamp((s - R.L[i]) / (R.L[i + 1] - R.L[i])), i0 = Math.max(0, i - 2), i1 = Math.min(P.length - 1, i + 3), dx = P[i1][0] - P[i0][0], dz = P[i1][1] - P[i0][1], l = Math.hypot(dx, dz) || 1; o.push([lerp(P[i][0], P[i + 1][0], u) - dz / l * off, lerp(P[i][1], P[i + 1][1], u) + dx / l * off]); } return o;
};
export function jalanSB(node, edge) {
  // ---- Kota Muaro Ameh ----
  const X = [-2150, -1920, -1690, -1460], Z = [890, 1120, 1350, 1580], m = (i, j) => 'm' + i + j, HM = ['Jl. Pasa Ateh', 'Jl. Bagindo', 'Jl. Kampung Cino', 'Jl. Batang Ameh'], VM = ['Jl. Samudera Lama', 'Jl. Hang Muaro', 'Jl. Pemuda', 'Jl. Simpang Haru'];
  X.forEach((x, i) => Z.forEach((z, j) => node(m(i, j), x, z))); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i < 3) edge(m(i, j), m(i + 1, j), j === 1 ? 'raya' : 'kota', [], HM[j]); if (j < 3) edge(m(i, j), m(i, j + 1), i === 1 ? 'raya' : 'kota', [], VM[i]); }
  node('tapiU', -2318, 800); node('tapiS', -2300, 1610); node('tapiT', -2322, 1120);
  edge('tapiU', 'tapiT', 'kota', [[-2326, 960]], 'Jl. Tapi Lauik'); edge('tapiT', 'tapiS', 'kota', [[-2322, 1370]], 'Jl. Tapi Lauik'); edge('tapiT', m(0, 1), 'kota', [], 'Jl. Bagindo'); edge('tapiS', m(0, 3), 'kota', [[-2225, 1592]], 'Jl. Batang Ameh');
  // ---- muara, tanjung, pelabuhan ----
  node('muaroU', -1920, 1690, 7.4); node('muaroS', -1936, 1822, 7.4); node('karambia', -1960, 2010); node('taluak', -2070, 2300); node('teluk', -1990, 2560); node('manih', -2120, 2800);
  edge(m(1, 3), 'muaroU', 'kota', [], 'Jl. Hang Muaro'); edge('muaroU', 'muaroS', 'jbtkota', [], 'Jembatan Muaro'); edge('muaroS', 'karambia', 'desa', [[-1930, 1900]], 'Jl. Taluak Ameh'); edge('karambia', 'taluak', 'desa', [[-1985, 2110], [-2040, 2210]], 'Jl. Taluak Ameh'); edge('taluak', 'teluk', 'desa', [[-2050, 2430]], 'Jl. Taluak Ameh'); edge('teluk', 'manih', 'desa', [[-1995, 2680], [-2060, 2760]], 'Jl. Pantai Karang Manih');
  node('telukB', -2085, 2620); edge('teluk', 'telukB', 'gang', [[-2030, 2610]], 'Nagari Teluk'); edge('telukB', 'manih', 'gang', [[-2130, 2700]], 'Nagari Teluk'); node('puncakK', -2262, 2052); edge('karambia', 'puncakK', 'gang', [[-2050, 1965], [-2140, 1930], [-2215, 1935], [-2300, 1965], [-2330, 2040], [-2310, 2110]], 'Jalan Bukik Karambia');
  // ---- pesisir utara: Nagari Pasie, bandara, muara Batang Talago ----
  node('pasieS', -2210, 470); node('pasieU', -2190, 40); node('bandaraJ', -1560, -420); node('koto', -1560, -800); node('utaraS', -2150, -1420); node('talagoS', -2150, -2150, 6.2); node('talagoU', -2150, -2262, 6.2); node('utara', -2190, -2620);
  edge('tapiU', 'pasieS', 'desa', [[-2300, 640]], 'Jl. Lintas Pantai'); edge('pasieS', 'pasieU', 'desa', [[-2180, 250]], 'Jl. Lintas Pantai'); edge('pasieU', 'bandaraJ', 'desa', [[-2010, -60], [-1690, -130], [-1580, -250]], 'Jl. Lintas Pantai'); edge(m(2, 0), 'bandaraJ', 'raya', [[-1680, 640], [-1610, 300], [-1545, 0], [-1540, -230]], 'Jl. Bandara Ranah Ameh'); edge('bandaraJ', 'koto', 'desa', [[-1545, -610]], 'Jl. Lintas Pantai'); edge('koto', 'utaraS', 'desa', [[-1640, -980], [-1810, -1110], [-2010, -1190]], 'Jl. Lintas Pantai');
  edge('utaraS', 'talagoS', 'desa', [[-2200, -1620], [-2250, -1830], [-2200, -2020]], 'Jl. Lintas Pantai'); edge('talagoS', 'talagoU', 'jbtdesa', [], 'Jembatan Batang Talago');
  node('pasieB', -2290, 250); edge('pasieS', 'pasieB', 'gang', [[-2282, 400]], 'Nagari Pasie'); edge('pasieB', 'pasieU', 'gang', [[-2284, 110]], 'Nagari Pasie');
  // terminal bandara & pelabuhan: jalan masuk melingkar
  node('termB', -1716, -650); node('termB2', -1716, -462); edge('bandaraJ', 'termB2', 'kota', [[-1610, -424], [-1680, -428]], 'Jl. Terminal Bandara'); edge('termB2', 'termB', 'kota', [], 'Jl. Terminal Bandara'); edge('termB', 'koto', 'kota', [[-1680, -688], [-1610, -740]], 'Jl. Terminal Bandara');
  // ---- lembah: jalan raya ke Bukik Ambun ----
  node('lubuk', -1010, 1400, 20); node('anau', -738, 1172); node('aiaB', -128, 868, 90.5); node('aiaT', -64, 842, 91.5); node('batuLimo', 610, 1040); node('ambunS', 830, 150);
  edge(m(3, 1), 'lubuk', 'raya', [[-1290, 1140], [-1140, 1280]], 'Jl. Raya Muaro Ameh'); edge('lubuk', 'anau', 'desa', susur(0, [-900, 1440], [-800, 1340], 30).sort((a, b) => a[0] - b[0]), 'Jl. Lembah Anau'); edge('anau', 'aiaB', 'desa', susur(0, [-170, 900], [-620, 1160], 27).sort((a, b) => a[0] - b[0]), 'Jl. Lembah Anau'); edge('aiaB', 'aiaT', 'jbtdesa', [], 'Jembatan Aia Tajun');
  node('ngaraiS', 262, 968); edge('aiaT', 'ngaraiS', 'desa', [[10, 905], [90, 1010], [190, 1030]], 'Jl. Panorama Lembah'); edge('ngaraiS', 'batuLimo', 'desa', [[340, 890], [430, 905], [480, 990], [540, 1050]], 'Jl. Panorama Lembah'); edge('batuLimo', 'ambunS', 'desa', [[720, 1010], [800, 900], [730, 800], [620, 740], [600, 640], [700, 575], [820, 540], [870, 430], [800, 320], [790, 230]], 'Jl. Panorama Lembah');
  // ---- Kota Bukik Ambun ----
  const BX = [430, 650, 880], BZ = [-580, -350, -130], b = (i, j) => 'b' + i + j, HB = ['Jl. Janjang Ampek', 'Jl. Jam Gonjong', 'Jl. Pasa Bawah'], VB = ['Jl. Panorama Ngarai', 'Jl. Minang', 'Jl. Bukik Apik']; BX.forEach((x, i) => BZ.forEach((z, j) => node(b(i, j), x, z))); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i < 2) edge(b(i, j), b(i + 1, j), j === 1 ? 'raya' : 'kota', [], HB[j]); if (j < 2) edge(b(i, j), b(i, j + 1), 'kota', [], VB[i]); }
  edge('ambunS', b(2, 2), 'desa', [[850, 10]], 'Jl. Panorama Lembah');
  // ---- ngarai: jalan kecil di dasar ----
  node('mulut', 48, 584); node('dasarA', 232, 60, 141.2); node('dasarB', 160, 28, 141.2); node('ujung', 330, -905); node('ngaraiU', 560, -1010);
  // ---- utara: bibir kaldera, Kelok 22, lingkar danau ----
  const th = 33 * Math.PI / 180, A = elips(33, 2.2), B0 = elips(33, 1.16), D = [B0[0] - A[0], B0[1] - A[1]], dl = Math.hypot(...D), d = [D[0] / dl, D[1] / dl], t = [-d[1], d[0]], n = 22, jr = dl / (n + 1), pts = []; void th;
  for (let k = 0; k <= n; k++) { const s = k % 2 ? 1 : -1, P = (u, v) => [A[0] + d[0] * v + t[0] * u, A[1] + d[1] * v + t[1] * u], v0 = (k + 0.5) * jr, w = 44 + 9 * Math.sin(k * 1.7); if (k) pts.push(P(-s * w, v0 - jr * 0.04)); pts.push(P(0, v0)); if (k < n) { pts.push(P(s * w, v0 + jr * 0.04)); const q = P(s * (w + jr * 0.52), v0 + jr / 2); pts.push(q); KELOK.push([q[0], q[1], t[0] * s, t[1] * s]); } }
  node('ambunPagi', A[0] - d[0] * 34, A[1] - d[1] * 34); node('kelokB', ...elips(33, 1.10)); edge(b(1, 0), 'ngaraiU', 'desa', [[640, -760], [600, -900]], 'Jl. Raya Talago'); edge('ngaraiU', 'ambunPagi', 'desa', [[590, -1110]], 'Jl. Raya Talago'); edge('ambunPagi', 'kelokB', 'desa', pts, 'Kelok 22');
  const ling = (a, b, q = 1.10) => { const o = []; for (let x = a; x <= b + 0.01; x += 12) o.push(elips(x, q)); return o; }; node('danauT', ...elips(-32, 1.10)); node('danauU', ...elips(-92, 1.10)); node('danauBU', ...elips(-173.4, 1.115), 92.2); node('danauBS', ...elips(-181.2, 1.115), 92.2); node('danauS', ...elips(94, 1.10));
  edge('danauT', 'kelokB', 'desa', ling(-20, 21), 'Jl. Lingkar Danau'); edge('danauU', 'danauT', 'desa', ling(-80, -44), 'Jl. Lingkar Danau'); edge('danauBU', 'danauU', 'desa', ling(-164, -104), 'Jl. Lingkar Danau'); edge('danauBS', 'danauBU', 'jbtdesa', [], 'Jembatan Danau'); edge('kelokB', 'danauS', 'desa', ling(45, 82), 'Jl. Lingkar Danau'); edge('danauS', 'danauBS', 'desa', ling(106, 168), 'Jl. Lingkar Danau');
  edge('danauBU', 'talagoU', 'desa', [...susur(1, [-1430, -1880], [-2000, -2172], 24)], 'Jl. Batang Talago'); edge('talagoU', 'utara', 'desa', [[-2190, -2430]], 'Jl. Lintas Pantai');
  // ---- dataran tinggi timur ----
  node('gonjongB', 1510, 330); node('gonjongT', 2030, 420); node('gonjongU', 1770, 250); node('gonjongS', 1760, 610); node('istano', 2010, 860); node('laweh', 1190, 950); node('teh', 1390, 1500);
  edge(b(2, 1), 'gonjongB', 'desa', [[1010, -330], [1120, -190], [1190, 20], [1330, 200]], 'Jl. Nagari Gonjong'); edge('gonjongB', 'gonjongU', 'desa', [[1640, 262]], 'Jl. Nagari Gonjong'); edge('gonjongU', 'gonjongT', 'desa', [[1910, 290]], 'Jl. Nagari Gonjong'); edge('gonjongT', 'istano', 'desa', [[2085, 560], [2060, 720]], 'Jl. Istano');
  edge('gonjongB', 'gonjongS', 'gang', [[1540, 470], [1630, 580]], 'Nagari Gonjong'); edge('gonjongS', 'gonjongT', 'gang', [[1900, 590]], 'Nagari Gonjong'); edge('gonjongU', 'gonjongS', 'gang', [[1762, 430]], 'Nagari Gonjong');
  edge('istano', 'laweh', 'desa', [[1900, 990], [1690, 1040], [1500, 985], [1330, 1000]], 'Jl. Sawah Laweh'); edge('laweh', 'batuLimo', 'desa', [[1050, 930], [900, 1010], [760, 1070]], 'Jl. Sawah Laweh'); edge('laweh', 'teh', 'desa', [[1220, 1090], [1330, 1160], [1270, 1280], [1360, 1380]], 'Jl. Kebun Teh Singgasano'); edge('teh', 'istano', 'desa', [[1560, 1540], [1760, 1440], [1870, 1270], [2010, 1130], [2040, 980]], 'Jl. Kebun Teh Singgasano');
  // ---- Kelok Tujuah: jalan layang berliku turun ke Lembah Ngalau ----
  node('tujuahA', 2058, -140, 226); node('tujuahB', 2500, -130, 126.5); { const L = []; for (let k = 0; k < 6; k++) { const x = 2098 + k * 62, s = k % 2 ? 1 : -1; L.push([x, -140 - s * 66], [x + 8, -140 + s * 66], [x + 34, -140 + s * 98]); } L.push([2478, -150]); edge('gonjongU', 'tujuahA', 'desa', [[1790, 110], [1880, -20], [1980, -110]], 'Jl. Kelok Tujuah'); edge('tujuahA', 'tujuahB', 'viaduk', L, 'Kelok Tujuah'); }
  node('ngalauS', 2506, 190); node('ngalauT', 2490, -640); node('ngalauU', 2520, -1190); node('ngalauE', 2690, -760); edge('tujuahB', 'ngalauT', 'desa', [[2502, -300], [2470, -470]], 'Jl. Lembah Ngalau'); edge('ngalauT', 'ngalauU', 'desa', [[2476, -830], [2540, -1010]], 'Jl. Lembah Ngalau'); edge('tujuahB', 'ngalauS', 'desa', [[2510, 40]], 'Jl. Lembah Ngalau');
  edge('ngalauS', 'istano', 'gravel', [[2512, 400], [2440, 560], [2290, 530], [2230, 620], [2330, 730], [2230, 830], [2110, 800]], 'Jalur Sawah Ngalau');
  // ---- Gunung Marawa: nagari di kaki, jalur kerikil ke bibir kawah ----
  node('koto2', 1010, -1200); edge('ngaraiU', 'koto2', 'desa', [[760, -1040], [880, -1130]], 'Jl. Koto Marawa'); edge('koto2', b(2, 0), 'desa', [[1070, -1040], [1020, -860], [900, -720]], 'Jl. Koto Marawa');
  node('kawahM', 1660, -2222); edge('koto2', 'kawahM', 'gravel', [[1160, -1330], [1300, -1390], [1420, -1330], [1580, -1370], [1700, -1470], [1640, -1560], [1460, -1540], [1300, -1580], [1280, -1690], [1420, -1720], [1620, -1680], [1800, -1660], [1900, -1740], [1820, -1830], [1640, -1800], [1470, -1830], [1430, -1930], [1560, -1960], [1730, -1910], [1880, -1950], [1870, -2050], [1720, -2040], [1570, -2060], [1530, -2150], [1590, -2200]], 'Jalur Marawa');
  // jalan dasar ngarai (menyeberang sungai sekali lewat jembatan kayu)
  edge('ngaraiS', 'mulut', 'gang', [[232, 890], [206, 820], [132, 730], [80, 648]], 'Jalan Dasar Ngarai'); edge('mulut', 'dasarA', 'gang', [[62, 480], [130, 380], [206, 270], [228, 150]], 'Jalan Dasar Ngarai'); edge('dasarA', 'dasarB', 'jbtgang', [], 'Jembatan Kayu Ngarai'); edge('dasarB', 'ujung', 'gang', [[112, -60], [96, -150], [160, -290], [190, -500], [150, -650], [200, -800], [262, -880]], 'Jalan Dasar Ngarai'); edge('ujung', 'ngaraiU', 'gang', [[352, -965], [374, -985], [394, -960], [396, -830], [416, -806], [436, -830], [438, -950], [458, -974], [478, -950], [480, -830], [500, -806], [520, -830], [524, -930], [536, -985]], 'Jalan Dasar Ngarai');
  // ---- rimba Barisan ----
  edge('danauS', 'anau', 'trail', [[-670, -1215], [-560, -1180], [-600, -1130], [-800, -1115], [-790, -1060], [-560, -1035], [-560, -985], [-780, -960], [-780, -910], [-590, -880], [-600, -820], [-690, -620], [-560, -480], [-660, -300], [-540, -140], [-640, 40], [-520, 200], [-620, 380], [-500, 520], [-580, 700], [-470, 820], [-590, 930], [-700, 1010], [-690, 1100]], 'Trek Rimbo Barisan');
}
