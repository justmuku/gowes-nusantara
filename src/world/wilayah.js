// Wilayah di luar peta awal: Kota Samudra & pelabuhan, Gunung Candra, Telaga Sunyi & candi, Kota Lawas, perbukitan karst,
// Pulau Karang di seberang jembatan, sabana, dan Sirkuit Mandala. Satuan meter; +x timur, +z selatan.
import { clamp, smooth, lerp, fbm, hash2 } from '../core/util.js';
import { SUMBAR, KDG } from './daerah.js';
import { BATAS_KD, SAMBUNG_KD } from './kandangan.js';
import { BATAS_SB, DANAU_SB, lautSB, SAMBUNG_SB, airSB } from './sumbar.js';
export const BATAS = KDG ? BATAS_KD : SUMBAR ? BATAS_SB : { x0: -5000, x1: 5400, z0: -5000, z1: 4500 };
export const SEA_Z = SUMBAR || KDG ? 1e6 : 1800; // garis pantai kira-kira di wilayah pertama (lautnya di selatan)
// meter ke arah laut dari garis pantai kira-kira: positif = di laut. Dipakai suara ombak, pasir, dan air
export const laut = KDG ? () => -1e5 : SUMBAR ? lautSB : (x, z) => z - SEA_Z;
export const TELAGA = { x: 500, z: -3950, r: 430, y: 168 }, KAWAH = { x: 3800, z: -3300, r: 285, atas: 432, air: 338 }, PULAU = { x: 2150, z: 3560, a: 900, b: 640 };
export const DANAU = KDG ? [] : SUMBAR ? DANAU_SB : [{ x: TELAGA.x, z: TELAGA.z, r: TELAGA.r + 60, y: TELAGA.y - 0.6, c: 0x1f6a78 }, { x: KAWAH.x, z: KAWAH.z, r: 205, y: KAWAH.air, c: 0x3fa69a }];
const boxf = (x, z, x0, x1, z0, z1, f) => smooth(x0 - f, x0, x) * (1 - smooth(x1, x1 + f, x)) * smooth(z0 - f, z0, z) * (1 - smooth(z1, z1 + f, z));
// bandara dan pelabuhan penumpang. +b lokal menghadap jalan; a0..a1 = ujung landasan, muka = jarak ke tepi jalan, b0..b1 = pangkal dan ujung dermaga
export const LAPANGAN = SUMBAR ? { bandara: { x: -1778, z: -560, yaw: Math.PI / 2, muka: 56.5, a0: -370, a1: 430, lebar: 36 }, pelabuhan: { x: -2135, z: 2335, yaw: Math.PI / 2, muka: 58, b0: -118, b1: -214 } }
  : { bandara: { x: 2960, z: 306, yaw: Math.PI, muka: 42, a0: -300, a1: 455, lebar: 36 }, pelabuhan: { x: 4300, z: 1662, yaw: Math.PI, muka: 97, b0: -147, b1: -196, bk: -112 } }; // bk = pangkal lama, acuan kamera keberangkatan
// tanah bandara di wilayah pertama diratakan belakangan, setelah kota dan desa selesai disusun
export const rataBandara = (x, z) => (KDG ? 0 : SUMBAR ? (x > -2010 && x < -1660 && z > -1050 && z < -130 ? boxf(x, z, -1945, -1716, -1000, -180, 30) : 0) : x > 2430 && x < 3330 && z > 220 && z < 520 ? boxf(x, z, 2495, 3268, 268, 462, 48) : 0);
// permukaan laut atau danau di titik ini, -1e9 kalau tidak ada; dalamnya = angka ini dikurangi tinggi tanah
export const mukaAir = (x, z) => { if (laut(x, z) > -60) return 0.35; if (SUMBAR || KDG) return airSB(x, z); for (const d of DANAU) if (Math.hypot(x - d.x, z - d.z) < d.r) return d.y; return -1e9; };
const spot = (x, z, cx, cz, r) => 1 - smooth(r * 0.75, r * 1.1, Math.hypot(x - cx, z - cz));
export const kota2 = (x, z) => (x > 3100 && x < 4800 && z > -600 && z < 1100 ? boxf(x, z, 3285, 4615, -415, 915, 60) : 0);
export const kota3 = (x, z) => (x < -3300 && x > -4500 && z > -350 && z < 700 ? boxf(x, z, -4300, -3500, -140, 440, 50) : 0);
export const jarakPulau = (x, z) => { const dx = (x - PULAU.x) / PULAU.a, dz = (z - PULAU.z) / PULAU.b; return Math.hypot(dx, dz) + fbm(x / 260 + 4, z / 260, 2) * 0.16; }; // <1 di darat

// ---- jaringan jalan ----
export function jalanBaru(node, edge) {
  // Kota Samudra: petak 5x5, dua jalan raya bersilang
  const X = [3350, 3650, 3950, 4250, 4550], Z = [-350, -50, 250, 550, 850], s = (i, j) => 's' + i + j, HN = ['Jl. Layar', 'Jl. Dermaga', 'Jl. Samudra', 'Jl. Mutiara', 'Jl. Karang'], VN = ['Jl. Nakhoda', 'Jl. Kompas', 'Jl. Bahari', 'Jl. Jangkar', 'Jl. Cakrawala'];
  X.forEach((x, i) => Z.forEach((z, j) => node(s(i, j), x, z))); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (i < 4) edge(s(i, j), s(i + 1, j), j === 2 ? 'raya' : 'kota', [], HN[j]); if (j < 4) edge(s(i, j), s(i, j + 1), i === 2 ? 'raya' : 'kota', [], VN[i]); }
  // jalan pintas cepat dari Lintas Timur, pesisir, pelabuhan
  edge('timur', s(0, 2), 'raya', [[2420, 330], [2760, 250], [3080, 255]], 'Bypass Samudra');
  node('pelabuhan', 3960, 1500); node('tanjung', 2860, 1560); node('pantaiE', 4900, 1440); node('timurJ', 4980, 300);
  edge(s(2, 4), 'pelabuhan', 'raya', [[3950, 1180]], 'Jl. Pelabuhan'); edge('pantaiT', 'tanjung', 'desa', [[2060, 1580], [2460, 1500]], 'Jl. Pantai Timur'); edge('tanjung', 'pelabuhan', 'desa', [[3220, 1590], [3600, 1500]], 'Jl. Pantai Timur'); edge('pelabuhan', 'pantaiE', 'desa', [[4340, 1560], [4660, 1500]], 'Jl. Pantai Timur');
  edge('pantaiE', 'timurJ', 'desa', [[5080, 1120], [5040, 700]], 'Jl. Tanjung Fajar'); edge('timurJ', s(4, 2), 'kota', [[4760, 260]], 'Jl. Samudra');
  // utara: lereng Gunung Candra, sabana, laut pasir
  node('lerengS', 3900, -1180); node('posKawah', 3480, -1960); node('bibir', 3830, -3000); node('sabana', 4720, -2060); node('padang', 4880, -3180); node('utaraT', 3700, -4420); node('barisan', 2560, -3080); node('simpangTinggi', 2240, -2320);
  edge(s(2, 0), 'lerengS', 'desa', [[3990, -620], [3860, -880]], 'Jl. Raya Candra'); edge('lerengS', 'posKawah', 'desa', [[3820, -1420], [3560, -1560], [3420, -1760]], 'Jl. Raya Candra');
  edge('posKawah', 'bibir', 'desa', [[3700, -2060], [4080, -2110], [4270, -2190], [4120, -2290], [3640, -2300], [3400, -2380], [3480, -2480], [3880, -2470], [4180, -2540], [4100, -2650], [3680, -2640], [3480, -2720], [3600, -2820], [3900, -2790], [4040, -2870], [3940, -2960]], 'Tanjakan Kawah Candra');
  edge('timurJ', 'sabana', 'desa', [[5060, -260], [4900, -760], [5000, -1240], [4760, -1640]], 'Jl. Sabana Timur'); edge('sabana', 'posKawah', 'gravel', [[4420, -1900], [4060, -1880], [3760, -1840]], 'Jalur Sabana');
  edge('sabana', 'padang', 'gravel', [[4960, -2420], [4860, -2800]], 'Jalur Sabana'); edge('padang', 'utaraT', 'gravel', [[4900, -3700], [4560, -4180], [4120, -4300]], 'Lautan Pasir'); edge('utaraT', 'barisan', 'gravel', [[3240, -4360], [2780, -4060], [2580, -3560]], 'Lautan Pasir');
  edge('barisan', 'posKawah', 'gravel', [[2720, -2700], [2960, -2360], [3240, -2100]], 'Lautan Pasir'); edge('barisan', 'bibir', 'trail', [[2820, -3160], [3080, -3010], [3300, -3100], [3440, -2990], [3560, -3050], [3680, -2990]], 'Setapak Kawah');
  // dataran tinggi: Telaga Sunyi, candi, sambung ke puncak & kebun teh
  node('telagaS', 480, -3400); node('telagaT', 1090, -3880); node('telagaU', 560, -4520); node('telagaB', -90, -4010); node('desaTelaga', 1240, -3440); node('candi', -420, -3420); node('baratTinggi', -1780, -3260);
  edge('puncak', 'telagaS', 'desa', [[300, -2380], [480, -2600], [340, -2860], [520, -3120]], 'Jl. Dataran Tinggi'); edge('telagaS', 'desaTelaga', 'desa', [[760, -3370], [1000, -3380]], 'Jl. Lingkar Telaga'); edge('desaTelaga', 'telagaT', 'desa', [[1230, -3660]], 'Jl. Lingkar Telaga'); edge('telagaT', 'telagaU', 'desa', [[1060, -4180], [860, -4440]], 'Jl. Lingkar Telaga'); edge('telagaU', 'telagaB', 'desa', [[250, -4500], [-20, -4300]], 'Jl. Lingkar Telaga'); edge('telagaB', 'telagaS', 'desa', [[-80, -3720], [180, -3480]], 'Jl. Lingkar Telaga');
  edge('telagaB', 'candi', 'gang', [[-260, -3800], [-380, -3620]], 'Jalan Candi'); edge('candi', 'telagaS', 'gang', [[-160, -3340], [180, -3300]], 'Jalan Candi');
  edge('desaTelaga', 'simpangTinggi', 'desa', [[1500, -3200], [1640, -2860], [1940, -2600]], 'Jl. Dataran Tinggi'); edge('simpangTinggi', 'barisan', 'desa', [[2480, -2500], [2580, -2780]], 'Jl. Dataran Tinggi'); edge('teh', 'simpangTinggi', 'desa', [[1320, -1960], [1640, -2120], [1960, -2140]], 'Jl. Dataran Tinggi'); edge('simpangTinggi', 'lerengS', 'desa', [[2480, -2060], [2820, -1780], [3240, -1420], [3600, -1200]], 'Jl. Punggung Bukit');
  // barat: karst & Kota Lawas
  node('karstU', -2860, -2540); node('karst', -3500, -1880); node('karstS', -3560, -1020); node('lawasJ', -2560, 40); node('pantaiL', -3260, 1500); node('pantaiW', -4560, 1460);
  edge('candi', 'baratTinggi', 'desa', [[-760, -3500], [-1240, -3340]], 'Jl. Dataran Tinggi'); edge('baratTinggi', 'karstU', 'desa', [[-2160, -3060], [-2480, -2700]], 'Jl. Dataran Tinggi'); edge('karstU', 'karst', 'desa', [[-3100, -2600], [-3360, -2620], [-3400, -2500], [-3120, -2400], [-3080, -2290], [-3380, -2270], [-3440, -2160], [-3240, -2050]], 'Lembah Karst'); edge('karst', 'karstS', 'desa', [[-3700, -1660], [-3480, -1420], [-3660, -1200]], 'Lembah Karst');
  const LX = [-4230, -4010, -3790, -3570], LZ = [-70, 150, 370], l = (i, j) => 'l' + i + j, LN = ['Jl. Benteng', 'Jl. Rempah', 'Jl. Kanal'], LV = ['Gang Saudagar', 'Jl. Pecinan', 'Jl. Gereja Tua', 'Jl. Gerbang']; LX.forEach((x, i) => LZ.forEach((z, j) => node(l(i, j), x, z))); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (i < 3) edge(l(i, j), l(i + 1, j), 'kota', [], LN[j]); if (j < 2) edge(l(i, j), l(i, j + 1), i === 1 ? 'gang' : 'kota', [], LV[i] === 'Jl. Gereja Tua' ? 'Jl. Menara Jam' : LV[i]); }
  edge('karstS', l(2, 0), 'desa', [[-3600, -640], [-3780, -360]], 'Jl. Raya Lawas'); edge('hutanB', 'lawasJ', 'desa', [[-2000, -180], [-2280, -60]], 'Jl. Lintas Barat Jauh'); edge('lawasJ', l(3, 1), 'raya', [[-2900, 100], [-3240, 150]], 'Jl. Lintas Barat Jauh');
  edge(l(2, 2), 'pantaiL', 'desa', [[-3760, 700], [-3560, 1080]], 'Jl. Pantai Lawas'); edge('pantaiB', 'pantaiL', 'desa', [[-2040, 1560], [-2520, 1500], [-2900, 1590]], 'Jl. Pantai Barat'); edge('pantaiL', 'pantaiW', 'desa', [[-3680, 1590], [-4140, 1500]], 'Jl. Pantai Barat'); edge('pantaiW', l(0, 1), 'desa', [[-4780, 1100], [-4720, 600], [-4500, 220]], 'Jl. Pantai Barat'); edge('lawasJ', 'karstS', 'gravel', [[-2760, -320], [-2980, -640], [-3260, -860]], 'Jalur Bambu');
  // Pulau Karang: jembatan bentang lalu jalan keliling
  node('jembU', 1880, 1800); node('jembS', 2060, 2960); node('pulauB', 1420, 3560); node('pulauS', 2160, 4080); node('pulauT', 2900, 3580); node('dermaga', 2160, 3420);
  edge('pantaiT', 'jembU', 'desa', [[1760, 1690]], 'Jembatan Samudra'); edge('jembU', 'jembS', 'jembatan', [], 'Jembatan Samudra'); edge('jembS', 'pulauB', 'desa', [[1720, 3080], [1480, 3300]], 'Lingkar Pulau'); edge('pulauB', 'pulauS', 'desa', [[1480, 3820], [1760, 4030]], 'Lingkar Pulau'); edge('pulauS', 'pulauT', 'desa', [[2560, 4040], [2840, 3840]], 'Lingkar Pulau'); edge('pulauT', 'jembS', 'desa', [[2840, 3300], [2520, 3080]], 'Lingkar Pulau'); edge('jembS', 'dermaga', 'gang', [[2080, 3200]], 'Desa Karang'); edge('dermaga', 'pulauS', 'gang', [[2120, 3700]], 'Desa Karang'); edge('dermaga', 'pulauT', 'gravel', [[2480, 3500]], 'Jalur Mercusuar');
  // Sirkuit Mandala: lintasan tertutup 3 km dekat bypass
  node('mandala', 2760, -240); node('mA', 2560, -420); node('mB', 2240, -760); node('mC', 2900, -900);
  edge('mandala', 'mA', 'kota', [[2660, -330]], 'Jl. Sirkuit'); node('mandalaS', 2780, 252); edge('mandalaS', 'mandala', 'desa', [[2800, 0]], 'Jl. Sirkuit');
  edge('mA', 'mB', 'sirkuit', [[2320, -430], [2120, -480], [2060, -620]], 'Sirkuit Mandala'); edge('mB', 'mC', 'sirkuit', [[2420, -900], [2500, -780], [2600, -720], [2700, -800], [2740, -940]], 'Sirkuit Mandala'); edge('mC', 'mA', 'sirkuit', [[3060, -820], [3040, -640], [2900, -560], [2960, -440], [2860, -400], [2700, -430]], 'Sirkuit Mandala');
}
// pecah bypass supaya simpang ke sirkuit benar-benar bertemu jalan
export const SAMBUNG = KDG ? SAMBUNG_KD : SUMBAR ? SAMBUNG_SB : [['timur', 's02', 'mandalaS']];

// ---- ketinggian ----
const rata = (x, z) => [[kota2(x, z) || (x > 2900 && x < 5000 && z > -800 && z < 1300 ? boxf(x, z, 3240, 4660, -460, 960, 260) : 0), 12], [x < -3000 && x > -4800 && z > -700 && z < 1000 ? boxf(x, z, -4340, -3460, -180, 480, 260) : 0, 24], [x > 1700 && x < 3400 && z < 60 && z > -1300 ? boxf(x, z, 2040, 3080, -960, -380, 220) : 0, 15]];
export function tinggiBaru(x, z, h) {
  if (x > 1700 || x < -3000) for (const [k, y] of rata(x, z)) if (k > 0) h = lerp(h, y + fbm(x / 160, z / 160, 2) * 0.8, Math.max(k, 0));
  // Telaga Sunyi
  { const d = Math.hypot(x - TELAGA.x, z - TELAGA.z); if (d < 1100) { const q = d + fbm(x / 130, z / 130 + 3, 2) * 46; const dl = q < TELAGA.r ? TELAGA.y - 1.2 - 14 * (1 - (q / TELAGA.r) ** 2) : TELAGA.y - 1.2 + (q - TELAGA.r) * 0.055; h = lerp(dl, h, smooth(TELAGA.r + 150, TELAGA.r + 520, q)); } }
  // Gunung Candra: kerucut beralur, kawah berdanau
  { const dx = x - KAWAH.x, dz = z - KAWAH.z, d = Math.hypot(dx, dz); if (d < 1750) { const a = Math.atan2(dz, dx), al = Math.abs(fbm(a * 3.4 + 7, d / 900, 3)) * 34 * smooth(KAWAH.r, 700, d), R = KAWAH.r + fbm(a * 1.6, 3, 2) * 22; const luar = KAWAH.atas - (d - R) * 0.335 + ((d - R) / 1000) ** 2 * 96 - al, dl = KAWAH.air - 9 + (KAWAH.atas - KAWAH.air + 6) * smooth(0.52, 1.0, d / R) ** 1.25; const g = d < R ? dl : luar; const k = smooth(1420, 860, d); h = d < R ? g : Math.max(h * (1 - k) + Math.max(g, h * 0.98) * k, h - 40 * k); } }
  // menara-menara karst
  const kk = x < -2700 && x > -4600 && z < -700 && z > -2700 ? spot(x, z, -3600, -1680, 880) : 0; if (kk > 0.01) { h = lerp(h, 34 + fbm(x / 200, z / 200, 2) * 5, kk); const S = 172, i0 = Math.floor(x / S), j0 = Math.floor(z / S); let m = 0; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const p = hash2(i * 7 + 3, j * 13 - 5), q = hash2(j * 5 + 11, i * 17 + 2); if (p < 0.22) continue; const cx = (i + 0.2 + 0.6 * q) * S, cz = (j + 0.2 + 0.6 * p) * S, r = 34 + 38 * q, t = 42 + 74 * p * q + 22 * p, d = Math.hypot(x - cx, z - cz) + fbm(x / 34, z / 34, 2) * 13; m = Math.max(m, t * (1 - smooth(r * 0.62, r * 1.12, d)) * (0.86 + 0.14 * fbm(x / 22, z / 22, 2))); } h += m * kk; }
  return h;
}
// pulau muncul dari laut (dipanggil setelah garis pantai utama)
export function tinggiPulau(x, z, h) { if (z < 2600) return h; const d = jarakPulau(x, z); if (d > 1.25) return h; const p = smooth(1.12, 0.86, d); return Math.max(h, lerp(-9, 4 + smooth(0.86, 0.3, d) * (24 + fbm(x / 210, z / 210, 3) * 17), p)); }

// ---- sifat wilayah tambahan ----
const KAMPUNG = [[1200, -3480, 210], [560, -4580, 150], [-420, -3380, 130], [3860, -1120, 190], [2160, 3440, 270], [2860, 1500, 230], [-2560, 60, 170], [-3300, 1440, 230], [-1780, -3230, 150], [2230, -2280, 150], [4960, 330, 150], [-3520, -960, 160]];
export function wilayahBaru(x, z, r) {
  r.kota2 = kota2(x, z); r.kota3 = kota3(x, z); const kt = Math.max(r.kota2, r.kota3); if (kt > r.kota) r.kota = kt; let kp = r.kampung; for (const [a, b, c] of KAMPUNG) { if (Math.abs(x - a) < c * 1.1 && Math.abs(z - b) < c * 1.1) kp = Math.max(kp, spot(x, z, a, b, c)); } r.kampung = kp * (1 - r.kota);
  r.abu = x > 2100 ? spot(x, z, KAWAH.x, KAWAH.z, 1480) * smooth(-1500, -2200, z) : 0; r.sabana = x > 2400 && z < -700 ? clamp(Math.max(spot(x, z, 4750, -2100, 1150), spot(x, z, 3900, -1500, 700) * 0.8)) * (1 - r.abu * 0.85) * (1 - r.kampung) : 0; if (z > 2600) r.sabana = Math.max(r.sabana, 0.75 * smooth(0.85, 0.5, jarakPulau(x, z)));
  r.karst = x < -2700 && x > -4600 && z < -700 ? spot(x, z, -3600, -1680, 880) : 0; const dt = z < -2800 && x > -500 && x < 1700 ? spot(x, z, TELAGA.x, TELAGA.z, 1000) : 0; const jauhB = smooth(-2300, -2900, x) * smooth(-900, -500, z);
  r.hutan *= (1 - Math.max(r.abu, r.sabana)) * (1 - dt * 0.72) * (1 - r.kota) * (1 - r.kampung) * (1 - jauhB); if (r.karst > 0) r.hutan = Math.max(r.hutan, r.karst * 0.7 * (1 - r.kampung)); if (z > 2200) r.pantai = x > 900 && x < 3500 ? smooth(0.8, 0.93, jarakPulau(x, z)) : 1; return r;
}
