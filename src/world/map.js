// Peta: graf jalan, ketinggian tanah, bioma, titik penting, dan pencarian rute.
// Satuan meter. +x = timur, +z = selatan.
import { clamp, smooth, lerp, fbm } from '../core/util.js';
import { ratakan } from './rata.js';
import { BATAS, SAMBUNG, SEA_Z, laut, mukaAir, rataBandara, jalanBaru, tinggiBaru, tinggiPulau, wilayahBaru } from './wilayah.js';
import { SUMBAR, KDG } from './daerah.js';
import { jalanKD, tinggiKD, sifatKD, sawahKD, TANJAK } from './kandangan.js';
import { jalanSB, tinggiSB, sifatSB, sawahSB, alurSB, terasDi } from './sumbar.js';

export { BATAS, SEA_Z, laut, mukaAir };
let awal = false;

// ---- jenis jalan: hw = setengah lebar, surf = permukaan, lanes = lajur per arah ----
export const RT = {
  raya:   { id: 0, hw: 7.2, surf: 'aspal', lanes: 2, speed: 13, flat: 11 },
  kota:   { id: 1, hw: 4.4, surf: 'aspal', lanes: 1, speed: 10.5, flat: 10 },
  desa:   { id: 2, hw: 3.4, surf: 'aspal', lanes: 1, speed: 12, flat: 9 },
  gang:   { id: 3, hw: 2.1, surf: 'beton', lanes: 1, speed: 6, flat: 8 },
  gravel: { id: 4, hw: 2.4, surf: 'kerikil', lanes: 1, speed: 7, flat: 8 },
  trail:  { id: 5, hw: 1.0, surf: 'tanah', lanes: 0, speed: 0, flat: 9 },
  kebun:  { id: 6, hw: 2.7, surf: 'tanah', lanes: 1, speed: 6, flat: 8 }, // jalan tanah merah berjejak roda
  jembatan: { id: 0, hw: 7.2, surf: 'aspal', lanes: 2, speed: 14, flat: 0, layang: 1 }, // tidak menyentuh tanah
  jbtkota: { id: 1, hw: 4.4, surf: 'aspal', lanes: 1, speed: 10.5, flat: 0, layang: 2 }, // jembatan sungai: datar, tidak menyentuh tanah
  jbtdesa: { id: 2, hw: 3.4, surf: 'aspal', lanes: 1, speed: 11, flat: 0, layang: 2 },
  jbtgang: { id: 3, hw: 1.5, surf: 'beton', lanes: 1, speed: 5, flat: 0, layang: 2 }, // jembatan kayu
  viaduk: { id: 2, hw: 3.8, surf: 'aspal', lanes: 1, speed: 11, flat: 0, layang: 3 }, // jalan layang berliku di atas tiang
  sirkuit: { id: 8, hw: 5.6, surf: 'aspal', lanes: 1, speed: 0, flat: 12 },
};

const N = {}; // simpul
const E = []; // ruas
const node = (id, x, z, y) => { N[id] = { id, x, z, y: y || 0, tetap: !!y, edges: [], r: 0 }; };
const edge = (a, b, type, pts = [], name = '') => { E.push({ i: E.length, a, b, type, t: RT[type], pts, name }); };

function jalanAwal() {
const GX = [-480, -240, 0, 240, 480], GZ = [-360, -120, 120, 360];
const gid = (i, j) => 'k' + i + j;
GX.forEach((x, i) => GZ.forEach((z, j) => node(gid(i, j), x, z)));
const HN = ['Jl. Melati', 'Jl. Pasar Baru', 'Jl. Merdeka', 'Jl. Stasiun'], VN = ['Jl. Kenanga', 'Jl. Cempaka', 'Jl. Pahlawan', 'Jl. Anggrek', 'Jl. Dahlia'];
for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
  if (i < 4) edge(gid(i, j), gid(i + 1, j), j === 2 ? 'raya' : 'kota', [], HN[j]);
  if (j < 3) edge(gid(i, j), gid(i, j + 1), i === 2 ? 'raya' : 'kota', [], VN[i]);
}
// luar kota
node('gerbangT', 820, 150); node('sukamaju', 1200, 220); node('sawahT', 1560, 40); node('karang', 1880, -160);
node('timur', 2180, 420); node('pantaiT', 1720, 1560); node('pantaiC', 60, 1640); node('pantaiB', -1640, 1480);
node('selatan', 40, 900); node('barat', -1080, 60); node('hutanB', -1720, -260); node('kaki', 40, -860); node('kaki2', -80, -1220);
node('puncak', 260, -2160); node('teh', 1080, -1720); node('teh2', 1620, -1020); node('hutanU', -1240, -1360);
node('rw1', 560, 640); node('rw2', 860, 560); node('rw3', 860, 330); node('rw4', 640, 840); node('rw5', 1010, 700);
node('sm1', 1180, 420); node('sm2', 1420, 380); node('sm3', 1400, 180); node('sm4', 1120, 40);
node('kr1', 1900, 60); node('kr2', 2080, -60); node('kr3', 2060, -260);
node('nelayan', 520, 1700); node('nelayan2', 860, 1560);
edge('k42', 'gerbangT', 'raya', [[640, 125]], 'Jl. Raya Timur');
edge('gerbangT', 'sukamaju', 'desa', [[1010, 215]], 'Jl. Raya Sukamaju');
edge('sukamaju', 'sm3', 'desa', [[1300, 225]], 'Jl. Raya Sukamaju'); edge('sm3', 'sawahT', 'desa', [[1490, 120]], 'Jl. Sawah Luhur');
edge('sawahT', 'karang', 'desa', [[1660, -80], [1770, -90]], 'Jl. Karanganyar');
edge('karang', 'kr1', 'desa', [[1870, -50]], 'Jl. Karanganyar'); edge('kr1', 'timur', 'desa', [[1960, 180], [2120, 270]], 'Jl. Lintas Timur');
edge('timur', 'pantaiT', 'desa', [[2230, 700], [2090, 960], [2050, 1240], [1900, 1470]], 'Jl. Lintas Timur');
edge('pantaiT', 'nelayan2', 'desa', [[1480, 1610], [1180, 1520]], 'Jl. Pantai Selatan'); edge('nelayan2', 'pantaiC', 'desa', [[640, 1560], [330, 1630]], 'Jl. Pantai Selatan');
edge('pantaiC', 'pantaiB', 'desa', [[-280, 1590], [-640, 1650], [-1010, 1560], [-1360, 1590]], 'Jl. Pantai Selatan');
edge('k23', 'selatan', 'desa', [[10, 600]], 'Jl. Raya Selatan'); edge('selatan', 'pantaiC', 'desa', [[130, 1150], [20, 1400]], 'Jl. Raya Selatan');
edge('k02', 'barat', 'desa', [[-700, 130], [-900, 40]], 'Jl. Raya Barat'); edge('barat', 'hutanB', 'desa', [[-1300, 90], [-1500, -120]], 'Jl. Hutan Lindung');
edge('hutanB', 'pantaiB', 'desa', [[-1990, 60], [-1960, 460], [-1760, 800], [-1840, 1160]], 'Jl. Lintas Barat');
edge('k20', 'kaki', 'desa', [[-20, -560], [60, -710]], 'Jl. Raya Puncak'); edge('kaki', 'kaki2', 'desa', [[-40, -1040]], 'Jl. Raya Puncak');
edge('kaki2', 'puncak', 'desa', [[-220, -1310], [-420, -1330], [-520, -1420], [-360, -1500], [0, -1450], [300, -1430], [400, -1520], [260, -1610], [-80, -1620], [-360, -1660], [-470, -1760], [-330, -1840], [0, -1800], [280, -1810], [400, -1900], [300, -1990], [120, -2060]], 'Jl. Raya Puncak');
edge('puncak', 'teh', 'desa', [[440, -2210], [640, -2080], [760, -1900], [930, -1860]], 'Jl. Kebun Teh'); edge('teh', 'teh2', 'desa', [[1230, -1600], [1200, -1420], [1370, -1300], [1560, -1220]], 'Jl. Kebun Teh');
edge('teh2', 'karang', 'desa', [[1730, -820], [1640, -580], [1820, -400]], 'Jl. Kebun Teh');
edge('hutanB', 'hutanU', 'gravel', [[-1850, -480], [-1690, -700], [-1780, -940], [-1520, -1080], [-1420, -1280]], 'Jalur Kerikil Rimba');
edge('hutanU', 'puncak', 'gravel', [[-1130, -1560], [-1220, -1800], [-960, -1960], [-700, -1900], [-540, -2060], [-200, -2130], [60, -2200]], 'Jalur Kerikil Rimba');
edge('selatan', 'rw4', 'gang', [[230, 960], [450, 900]], 'Kampung Rawa'); edge('rw4', 'rw1', 'gang', [[580, 740]], 'Kampung Rawa'); edge('k43', 'rw1', 'gang', [[500, 500]], 'Kampung Rawa');
edge('rw1', 'rw2', 'gang', [[700, 620]], 'Kampung Rawa'); edge('rw2', 'rw3', 'gang', [[840, 450]], 'Kampung Rawa'); edge('rw3', 'gerbangT', 'gang', [[850, 240]], 'Kampung Rawa');
edge('rw4', 'rw5', 'gang', [[820, 820]], 'Kampung Rawa'); edge('rw5', 'rw2', 'gang', [[930, 610]], 'Kampung Rawa'); edge('rw5', 'sm1', 'gang', [[1110, 600]], 'Jalan Usaha Tani');
edge('sukamaju', 'sm1', 'gang', [[1210, 320]], 'Desa Sukamaju'); edge('sm1', 'sm2', 'gang', [[1300, 430]], 'Desa Sukamaju'); edge('sm2', 'sm3', 'gang', [[1430, 280]], 'Desa Sukamaju');
edge('sukamaju', 'sm4', 'gang', [[1150, 130]], 'Desa Sukamaju'); edge('sm4', 'sm3', 'gang', [[1260, 50]], 'Desa Sukamaju');
edge('karang', 'kr3', 'gang', [[1970, -240]], 'Desa Karanganyar'); edge('kr3', 'kr2', 'gang', [[2110, -160]], 'Desa Karanganyar'); edge('kr2', 'kr1', 'gang', [[1990, 20]], 'Desa Karanganyar');
edge('nelayan', 'nelayan2', 'gang', [[700, 1665]], 'Kampung Nelayan'); edge('nelayan', 'pantaiC', 'gang', [[300, 1710]], 'Kampung Nelayan');
edge('sm2', 'timur', 'gravel', [[1600, 460], [1780, 380], [1980, 470]], 'Pematang Sawah'); edge('sm4', 'k40', 'gravel', [[960, -120], [760, -260], [600, -340]], 'Jalur Irigasi');
edge('barat', 'kaki', 'gravel', [[-1020, -240], [-820, -420], [-560, -560], [-260, -700]], 'Jalur Kebun');
edge('puncak', 'hutanU', 'trail', [[60, -2330], [-240, -2300], [-420, -2240], [-520, -2320], [-760, -2220], [-840, -2080], [-1060, -2140], [-1420, -2060], [-1360, -1860], [-1480, -1660], [-1340, -1540]], 'Trek Rimba');
edge('hutanU', 'barat', 'trail', [[-1080, -1240], [-1130, -1080], [-960, -960], [-1060, -800], [-1220, -700], [-1120, -560], [-1240, -420], [-1160, -260], [-1200, -90]], 'Trek Pinus');
edge('pantaiC', 'nelayan2', 'trail', [[180, 1500], [380, 1480], [620, 1440]], 'Setapak Kelapa');

jalanBaru(node, edge);
}
if (KDG) jalanKD(node, edge); else if (SUMBAR) jalanSB(node, edge); else jalanAwal();
// pecah ruas yang disambung di tengah
for (const [a, b, m] of SAMBUNG) { const e = E.find((e) => e.a === a && e.b === b), n = N[m]; let k = e.pts.length, bd = 1e9; const P = [[N[a].x, N[a].z], ...e.pts, [N[b].x, N[b].z]]; for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(n.x - P[i][0], n.z - P[i][1]) + Math.hypot(n.x - P[i + 1][0], n.z - P[i + 1][1]) - Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]); if (d < bd) { bd = d; k = i; } } const sisa = e.pts.slice(k); e.pts = e.pts.slice(0, k); e.b = m; edge(m, b, e.type, sisa, e.name); }
// kebun sawit di barat daya kota: tiga jalan tanah bertemu di tengahnya (ditambahkan paling akhir supaya nomor ruas lama tidak bergeser)
if (!SUMBAR && !KDG) { node('sawit', -640, 850); edge('selatan', 'sawit', 'kebun', [[-140, 942], [-320, 880], [-480, 905]], 'Jalan Kebun Sawit'); edge('sawit', 'barat', 'kebun', [[-745, 700], [-690, 540], [-800, 390], [-960, 260]], 'Jalan Kebun Sawit'); edge('sawit', 'pantaiB', 'kebun', [[-790, 960], [-900, 1130], [-1130, 1210], [-1400, 1370]], 'Jalan Kebun Sawit'); }

if (KDG) for (const e of E) { const dekat = [e.a, e.b].every((n) => Math.hypot(N[n].x, N[n].z) < 270); if (dekat && e.name === 'Jl. Melati') e.name = 'Jl. Merah Johansyah'; if (dekat && e.name === 'Jl. H.M. Rusli') e.name = 'Jl. Letjen Suprapto'; } // nama jalan di pusat kota menurut papan jalannya
if (KDG) for (const e of E) if (/^Bundaran (Hamalau|Ketupat II)$/.test(e.name)) e.arah = 1; // satu arah, memutar searah jarum jam
export const nodes = N, edges = E;

// ---- wilayah ----
const boxf = (x, z, x0, x1, z0, z1, f) => smooth(x0 - f, x0, x) * (1 - smooth(x1, x1 + f, x)) * smooth(z0 - f, z0, z) * (1 - smooth(z1, z1 + f, z));
const spot = (x, z, cx, cz, r) => 1 - smooth(r * 0.75, r * 1.1, Math.hypot(x - cx, z - cz));
export function region(x, z) {
  if (KDG) { const r = sifatKD(x, z); r.bandara = 0; return r; }
  if (SUMBAR) { const r = sifatSB(x, z); r.bandara = rataBandara(x, z); return r; }
  const kota = boxf(x, z, -540, 540, -420, 420, 60);
  const kampung = Math.max(spot(x, z, 1260, 230, 330), spot(x, z, 780, 660, 330), spot(x, z, 1980, -100, 250), spot(x, z, 640, 1630, 260), spot(x, z, -1070, 60, 130), spot(x, z, 40, -900, 150), spot(x, z, -1640, 1440, 170)) * (1 - kota);
  const gunung = smooth(-950, -1500, z);
  const teh = spot(x, z, 1180, -1500, 720) * smooth(-800, -950, z);
  const hutan = Math.max(gunung * (1 - teh), smooth(-900, -1350, x) * smooth(1250, 950, z)) * (1 - kota) * (1 - kampung);
  const pantai = smooth(1560, 1700, z), sawit = !awal && x < -200 && x > -1100 && z > 480 && z < 1300 ? boxf(x, z, -985, -330, 610, 1165, 34) * (1 - kampung) : 0;
  return wilayahBaru(x, z, { sawit, kota, kampung, gunung, teh, hutan, pantai, abu: 0, sabana: 0, karst: 0, kota2: 0, kota3: 0, bandara: awal ? 0 : rataBandara(x, z) });
}
// sawah hanya di tanah yang cukup datar (dihitung sekali per petak 32 m)
const LD = new Map(); function landai(x, z) { const i = Math.floor(x / 32), j = Math.floor(z / 32), k = i * 8192 + j; let v = LD.get(k); if (v === undefined) { const a = (i + 0.5) * 32, b = (j + 0.5) * 32; v = Math.hypot(rawH(a + 22, b) - rawH(a - 22, b), rawH(a, b + 22) - rawH(a, b - 22)) / 44 < 0.085; LD.set(k, v); } return v; }
export const isSawah = (x, z, r = region(x, z)) => (r.bandara > 0.1 ? false : KDG ? sawahKD(x, z, r) : SUMBAR ? sawahSB(x, z, r) && (landai(x, z) || terasDi(x, z) > 0.4) : r.kota < 0.05 && !(r.sawit > 0.02) && r.kampung < 0.15 && r.gunung < 0.1 && r.hutan < 0.1 && r.teh < 0.1 && r.sabana < 0.1 && r.abu < 0.1 && r.karst < 0.1 && z < 1480 && fbm(x / 520 + 9, z / 520 - 4, 2) > -0.28 && landai(x, z));

// kebun sawit menyusul belakangan: selama kota & desa disusun ia disembunyikan, supaya letak bangunan (termasuk rumah pemain) sama seperti di simpanan lama
export function tahapAwal(v) { awal = v; for (const e of E) if (e.t.id === 6) for (const k of [e.a, e.b]) { const n = N[k]; n.edges = n.edges.filter((q) => q !== e); if (!v) n.edges.push(e); } }
// tinggi tanah alami (sebelum diratakan jalan)
export function rawH(x, z) {
  if (KDG) return tinggiKD(x, z);
  if (SUMBAR) return tinggiSB(x, z);
  const kotaF = boxf(x, z, -600, 600, -480, 480, 200);
  const g = smooth(-900, -2250, z), w = smooth(-1000, -1900, x) * smooth(1300, 700, z) * (1 - 0.8 * smooth(-2300, -3000, x) * smooth(-900, -400, z));
  let h = 13 + fbm(x / 620, z / 620, 3) * 10 * (1 - kotaF);
  h += g * (152 + fbm(x / 430 + 3, z / 430, 4) * 74 + (1 - Math.abs(fbm(x / 260, z / 260 + 8, 3))) * 26);
  h += w * (34 + fbm(x / 300, z / 300, 4) * 34);
  h += smooth(900, 1900, x) * smooth(-300, -900, z) * 30;
  h += (fbm(x / 70, z / 70, 2) * 2.6) * (1 - kotaF) * (0.25 + g + w);
  // sawah berundak
  const s = region(x, z);
  if (s.kota < 0.05 && s.kampung < 0.3 && g < 0.05 && w < 0.3 && z < 1480) { const q = 1.5, k = h / q, f = Math.floor(k); h = lerp(h, (f + smooth(0.72, 1, k - f)) * q, 0.85 * (1 - s.kampung)); }
  // batas dunia: dinding bukit jauh
  h = tinggiBaru(x, z, h);
  const ex = Math.max(BATAS.x0 + 260 - x, x - BATAS.x1 + 260, BATAS.z0 + 240 - z); if (ex > 0) h += Math.min(ex, 300) * 0.45 * (z < 1500 ? 1 : 0.1);
  // pantai & laut
  const c = SEA_Z + fbm(x / 340, 7, 2) * 46; const t = smooth(c - 190, c + 60, z);
  h = lerp(h, lerp(3.4, -5, smooth(c - 60, c + 90, z)), t); if (z > c + 60) h -= Math.min(26, (z - c - 60) * 0.02); h = tinggiPulau(x, z, h);
  if (!awal) { const k = rataBandara(x, z); if (k > 0) h = lerp(h, 12, k); }
  return h;
}

// ---- bangun kurva jalan ----
const STEP = 5;
function crom(p, t) {
  const n = p.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)], o = [0, 0];
  for (let k = 0; k < 2; k++) o[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return o;
}
for (const n of Object.values(N)) { if (n.tetap) continue; let s = 0, c = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { s += rawH(n.x + i * 14, n.z + j * 14); c++; } n.y = Math.max(s / c, 2.8); }
// jari-jari aspal persimpangan dan letak tengah zebra cross, dihitung dari simpul
export const simpangR = (n) => n.r * (n.edges.length > 2 ? 1.38 : 1) + 0.1, zebraS = (n) => simpangR(n) + 1.65;
export const samples = []; // semua titik jalan {x,z,y,e,s}
const daftarkan = (e) => { const A = N[e.a], B = N[e.b]; A.edges.push(e); B.edges.push(e); A.r = Math.max(A.r, e.t.hw); B.r = Math.max(B.r, e.t.hw); };
for (const e of E) { daftarkan(e); hitungRuas(e); }
function hitungRuas(e) {
  const A = N[e.a], B = N[e.b];
  const p = [[A.x, A.z], ...e.pts, [B.x, B.z]], fine = [], M = p.length * 60;
  for (let i = 0; i <= M; i++) fine.push(crom(p, i / M));
  let L = 0; const cum = [0]; for (let i = 1; i <= M; i++) { L += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]); cum.push(L); }
  const n = Math.max(4, Math.round(L / STEP)); e.len = L; e.n = n; e.ds = L / n;
  e.x = new Float32Array(n + 1); e.z = new Float32Array(n + 1); e.y = new Float32Array(n + 1); e.tx = new Float32Array(n + 1); e.tz = new Float32Array(n + 1);
  for (let i = 0, k = 0; i <= n; i++) { const s = i * e.ds; while (k < M - 1 && cum[k + 1] < s) k++; const u = clamp((s - cum[k]) / (cum[k + 1] - cum[k] || 1)); e.x[i] = lerp(fine[k][0], fine[k + 1][0], u); e.z[i] = lerp(fine[k][1], fine[k + 1][1], u); }
  // jalan yang dipecah di simpang sambungan bisa kelebihan lalu menekuk balik ke simpulnya: ujungnya diluruskan, jumlah titiknya tetap
  if (SAMBUNG.some((q) => q[2] === e.b)) { const K = Math.min(n >> 1, Math.ceil(120 / e.ds)), P = []; for (let i = n - K; i <= n && Math.hypot(e.x[i] - B.x, e.z[i] - B.z) > 30; i++) P.push([e.x[i], e.z[i]]); if (P.length > 2) { const [x1, z1] = P[P.length - 1], [x0, z0] = P[P.length - 2], d = Math.hypot(B.x - x1, B.z - z1), l = Math.hypot(x1 - x0, z1 - z0) || 1, cx = x1 + (x1 - x0) / l * d * 0.4, cz = z1 + (z1 - z0) / l * d * 0.4; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; P.push([u * u * x1 + 2 * u * t * cx + t * t * B.x, u * u * z1 + 2 * u * t * cz + t * t * B.z]); } const C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let i = 0, k = 0; i <= K; i++) { const t = C[C.length - 1] * i / K; while (k < P.length - 2 && C[k + 1] < t) k++; const u = clamp((t - C[k]) / (C[k + 1] - C[k] || 1)); e.x[n - K + i] = lerp(P[k][0], P[k + 1][0], u); e.z[n - K + i] = lerp(P[k][1], P[k + 1][1], u); } } }
  // ketinggian: haluskan lalu batasi tanjakan
  let h = Array.from(e.x, (x, i) => rawH(x, e.z[i])); const pass = e.type === 'trail' ? 6 : 34;
  const yA = KDG && !e.t.layang && A.y > 15 ? TANJAK.dasar : A.y, yB = KDG && !e.t.layang && B.y > 15 ? TANJAK.dasar : B.y; // tanjakan ke jembatan yang tinggi ditambahkan belakangan
  h[0] = yA; h[n] = yB;
  for (let q = 0; q < pass; q++) { const o = h.slice(); for (let i = 1; i < n; i++) h[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4; }
  const mg = (e.type === 'trail' ? 0.2 : e.type === 'gravel' ? 0.12 : 0.1) * e.ds, pin = Math.min(3, (n >> 1) - 1);
  for (let i = 0; i <= pin; i++) { h[i] = yA; h[n - i] = yB; }
  // Sumatera Barat: tanjakannya panjang-panjang, jadi batasnya dihitung langsung (rata-rata selubung atas dan bawah yang selandai mg)
  if (SUMBAR && !e.t.layang) { const p0 = pin, p1 = n - pin, g = Math.max(mg * 0.86, Math.abs(B.y - A.y) / Math.max(1, p1 - p0) * 1.02), lo = new Float64Array(n + 1), hi = new Float64Array(n + 1); for (let i = p0; i <= p1; i++) lo[i] = hi[i] = Math.min(Math.max(h[i], A.y - g * (i - p0), B.y - g * (p1 - i)), A.y + g * (i - p0), B.y + g * (p1 - i)); for (let i = p0 + 1; i <= p1; i++) { lo[i] = Math.max(lo[i], lo[i - 1] - g); hi[i] = Math.min(hi[i], hi[i - 1] + g); } for (let i = p1 - 1; i >= p0; i--) { lo[i] = Math.max(lo[i], lo[i + 1] - g); hi[i] = Math.min(hi[i], hi[i + 1] + g); } for (let i = p0; i <= p1; i++) h[i] = (lo[i] + hi[i]) / 2; }
  for (let q = 0; q < 5000; q++) { let bad = 0; for (let j = 0; j < n; j++) { const i = q & 1 ? n - 1 - j : j, d = h[i + 1] - h[i], x = Math.abs(d) - mg; if (x > 1e-3) { bad = 1; const m = Math.sign(d) * x, l = i <= pin ? 0 : 1, r = i + 1 >= n - pin ? 0 : 1; if (l + r) { h[i] += m * l / (l + r); h[i + 1] -= m * r / (l + r); } } } if (!bad) break; }
  for (let q = 0; q < 6; q++) { const o = h.slice(); for (let i = 1; i < n; i++) h[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4; }
  if (yA !== A.y || yB !== B.y) for (let i = 0; i <= n; i++) h[i] += (A.y - yA) * (1 - smooth(0, TANJAK.jauh, i * e.ds)) + (B.y - yB) * (1 - smooth(0, TANJAK.jauh, (n - i) * e.ds));
  if (!e.t.layang) for (let i = 0; i <= n; i++) h[i] = Math.max(h[i], 2.6); // jalan pantai tetap di atas air
  if (e.t.layang) for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(u * Math.PI); h[i] = lerp(A.y, B.y, u) + (e.t.layang === 1 ? 26 * s * s * (3 - 2 * s) * 0.9 : e.t.layang === 2 ? 0.012 * e.len * s * s : 0); } // lengkung jembatan
  e.y.set(h);
  for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = e.x[b] - e.x[a], dz = e.z[b] - e.z[a], l = Math.hypot(dx, dz) || 1; e.tx[i] = dx / l; e.tz[i] = dz / l; }
}
// ---- hash spasial ruas jalan ----
const CELL = 40, OX = 400 - BATAS.x0, OZ = 400 - BATAS.z0, GNX = Math.ceil((BATAS.x1 - BATAS.x0 + 800) / CELL), GN = Math.ceil((BATAS.z1 - BATAS.z0 + 800) / CELL), REACH = 48;
const grid = new Array(GNX * GN);
for (const e of E) petakRuas(e);
function petakRuas(e) { for (let i = 0; i < e.n; i++) {
  const x0 = Math.min(e.x[i], e.x[i + 1]) - REACH, x1 = Math.max(e.x[i], e.x[i + 1]) + REACH, z0 = Math.min(e.z[i], e.z[i + 1]) - REACH, z1 = Math.max(e.z[i], e.z[i + 1]) + REACH;
  for (let a = Math.floor((x0 + OX) / CELL); a <= Math.floor((x1 + OX) / CELL); a++) for (let b = Math.floor((z0 + OZ) / CELL); b <= Math.floor((z1 + OZ) / CELL); b++) { const k = a * GN + b; if (b >= 0 && b < GN && k >= 0 && k < grid.length) (grid[k] ||= []).push(e.i * 4096 + i); }
} }
// jalan terdekat (jarak dari tepi) -> hasil dipakai ulang
const R = { e: null, d: 1e9, edge: 1e9, s: 0, y: 0, side: 0 };
let bestD = new Float32Array(E.length), bestY = new Float32Array(E.length); const touched = [];
export function nearestRoad(x, z, out = R, collect = false) {
  out.e = null; out.d = 1e9; out.edge = 1e9; touched.length = 0;
  const gb = Math.floor((z + OZ) / CELL), c = gb < 0 || gb >= GN ? null : grid[Math.floor((x + OX) / CELL) * GN + gb]; if (!c) return out;
  for (let q = 0; q < c.length; q++) {
    const e = E[(c[q] / 4096) | 0], i = c[q] % 4096; if (awal && e.t.id === 6) continue; const ax = e.x[i], az = e.z[i], bx = e.x[i + 1] - ax, bz = e.z[i + 1] - az;
    const t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz)), px = x - ax - bx * t, pz = z - az - bz * t, d = Math.sqrt(px * px + pz * pz), g = d - e.t.hw;
    if (collect) { if (touched.indexOf(e.i) < 0) { touched.push(e.i); bestD[e.i] = 1e9; } if (d < bestD[e.i]) { bestD[e.i] = d; bestY[e.i] = e.y[i] + (e.y[i + 1] - e.y[i]) * t; } }
    if (g < out.edge) { out.edge = g; out.d = d; out.e = e; out.s = (i + t) * e.ds; out.y = e.y[i] + (e.y[i + 1] - e.y[i]) * t; out.side = Math.sign(bx * pz - bz * px); }
  }
  return out;
}
// jalan yang diubah setelah kota tersusun (lihat rahmah.js): f menerima simpul dan ruas, lalu hash, simpul, dan nomornya disusun ulang. Dikerjakan sebelum jalan dan trotoar digambar
export function ubahJalan(f) {
  const simpul = (id, x, z, y) => (N[id] = { id, x, z, y: y ?? rawH(x, z), tetap: true, edges: [], r: 0 }), ruasBaru = (a, b, type, pts, name, sifat) => { const e = { i: E.length, a, b, type, t: RT[type], pts, name, ...sifat }; E.push(e); hitungRuas(e); return e; };
  // potongan ruas dari titik k0 sampai k1, letak dan tingginya persis sama dengan ruas asalnya
  const potong = (e, k0, k1, a, b) => { const q = { i: e.i, a, b, type: e.type, t: e.t, pts: [], name: e.name, n: k1 - k0, ds: e.ds, len: (k1 - k0) * e.ds }; for (const k of ['x', 'z', 'y', 'tx', 'tz']) q[k] = e[k].slice(k0, k1 + 1); return q; };
  f({ simpul, ruasBaru, potong }); E.forEach((e, i) => { e.i = i; }); for (const n of Object.values(N)) n.edges = []; for (const e of E) daftarkan(e); grid.fill(undefined); for (const e of E) petakRuas(e); bestD = new Float32Array(E.length); bestY = new Float32Array(E.length);
}
const R2 = { ...R };
const kotaRuas = (e) => (e._kt ??= !e.t.layang && region(e.x[e.n >> 1], e.z[e.n >> 1]).kota >= 0.6);
// tinggi tanah yang sudah menyesuaikan jalan
export function terrainH(x, z) { const h = tinggiJalan(x, z), t = R2.e ? R2.edge : 99; return ratakan(x, z, SUMBAR || KDG ? alurSB(x, z, h, t < 90 && R2.e.t.layang ? Math.max(t, Math.min(R2.s, R2.e.len - R2.s) * 0.8 - 0.4) : t) : h, t); } // di bawah jembatan sungainya tetap mengalir
function tinggiJalan(x, z) {
  const h = rawH(x, z); nearestRoad(x, z, R2, true); if (!R2.e) return h;
  let sw = 0, sh = 0, m = 0;
  for (const i of touched) { const t = E[i].t; if (t.layang) continue; const d = Math.max(0, bestD[i] - t.hw), nk = KDG && bestY[i] > h + 1 ? smooth(1, 2.4, bestY[i] - h) : 0, f = 1 - smooth(t.flat + 1.6 * nk, t.flat + 27 - 17 * nk, d); /* tanjakan jembatan: tanggulnya lebih curam */ if (f <= 0) continue; const w = f / (1 + d * d * 0.35 + d * d * d * d * 0.03); sw += w; sh += w * (bestY[i] - (t.id > 3 ? 0.08 : 0.16) + (t.id < 2 && d > 0.8 && kotaRuas(E[i]) ? 0.285 * smooth(0.8, 2.5, d) : 0)); // halaman kota rata dengan trotoar
    if (f > m) m = f; }
  return sw ? lerp(h, sh / sw, m) : h;
}
// tinggi permukaan jalan yang terlihat di atas garis tengahnya (sama dengan bentuk di roads.js): tebal lapisan + lengkung + tutup persimpangan
export function lapisSimpang(n, d, y) { if (n.edges.length < 2) return y; const R = simpangR(n); return d > R + 0.8 ? y : lerp(y, 0.066 - 0.01 * Math.min(1, d / R), smooth(R + 0.8, R - 0.5, d)); }
export function lapis(e, s, off = 0) { const y = 0.012 * (3 - Math.min(3, e.t.id)) + 0.02 * Math.max(0, 1 - Math.abs(off) / e.t.hw), a = s < e.len / 2; return lapisSimpang(nodes[a ? e.a : e.b], a ? s : e.len - s, y); }
export function pointAt(e, s, off = 0, out = {}) {
  const f = clamp(s / e.ds, 0, e.n - 1e-4), i = Math.floor(f), t = f - i; let tx = lerp(e.tx[i], e.tx[i + 1], t), tz = lerp(e.tz[i], e.tz[i + 1], t); const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
  out.x = lerp(e.x[i], e.x[i + 1], t) - tz * off; out.z = lerp(e.z[i], e.z[i + 1], t) + tx * off; // off>0 = kanan arah a->b
  out.y = lerp(e.y[i], e.y[i + 1], t); out.tx = tx; out.tz = tz; out.gr = (e.y[i + 1] - e.y[i]) / e.ds; return out;
}
// ---- rute (Dijkstra) ----
export function routeNodes(a, b, allow = () => true) {
  const D = { [a]: 0 }, P = {}, Q = new Set([a]);
  while (Q.size) {
    let u = null; for (const q of Q) if (u === null || D[q] < D[u]) u = q; Q.delete(u); if (u === b) break;
    for (const e of N[u].edges) { if (!allow(e)) continue; const v = e.a === u ? e.b : e.a, c = D[u] + e.len * (e.type === 'trail' ? 1.7 : e.type === 'gravel' ? 1.3 : e.type === 'sirkuit' ? 4 : 1); if (D[v] === undefined || c < D[v]) { D[v] = c; P[v] = e; Q.add(v); } }
  }
  if (D[b] === undefined) return null; const legs = []; let v = b; while (v !== a) { const e = P[v], f = e.a === v; legs.unshift({ e, rev: f }); v = f ? e.b : e.a; } return legs;
}
export function legsPath(legs, off = 0) {
  const pts = []; for (const { e, rev } of legs) for (let k = 0; k <= e.n; k++) { const i = rev ? e.n - k : k, d = rev ? -1 : 1; if (pts.length && k === 0) continue; pts.push({ x: e.x[i] - e.tz[i] * off * d, y: e.y[i], z: e.z[i] + e.tx[i] * off * d, e }); } return pts;
}
// tugu yang berdiri tepat di tengah simpang: jalur dibelokkan ke sisi kirinya, seperti kendaraan yang mengitarinya
let TG = null; export const pasangTugu = (x, z) => { let b = null, bd = 3; for (const n of Object.values(nodes)) { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } if (b) { b.tugu = { x, z }; TG = b.tugu; } };
export function hindarTugu(p) {
  if (!TG) return p; return p.map((q, i) => { const dx = q.x - TG.x, dz = q.z - TG.z; if (dx * dx + dz * dz > 150) return q; const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / l, tz = (b.z - a.z) / l, s = dx * tx + dz * tz, k = dx * tz - dz * tx, mau = 5.4 * (1 - Math.min(1, (s / 12) ** 2)); return k >= mau ? q : { ...q, x: q.x + tz * (mau - k), z: q.z - tx * (mau - k) }; });
}
// rute dari posisi bebas ke posisi bebas: potongan ruas awal + tengah + ruas akhir
export function route(from, to) {
  const A = { ...nearestAny(from.x, from.z) }, B = { ...nearestAny(to.x, to.z) }; let best = null;
  const seg = (e, s0, s1) => { const o = [], d = s1 > s0 ? 1 : -1; let i = d > 0 ? Math.ceil(s0 / e.ds) : Math.floor(s0 / e.ds); o.push(pointAt(e, s0)); for (; d > 0 ? i * e.ds < s1 : i * e.ds > s1; i += d) o.push({ x: e.x[i], y: e.y[i], z: e.z[i], e }); o.push(pointAt(e, s1)); return o; };
  if (A.e === B.e) return seg(A.e, A.s, B.s);
  for (const [na, da, sa] of [[A.e.a, A.s, 0], [A.e.b, A.e.len - A.s, A.e.len]]) for (const [nb, db, sb] of [[B.e.a, B.s, 0], [B.e.b, B.e.len - B.s, B.e.len]]) {
    const legs = na === nb ? [] : routeNodes(na, nb); if (!legs) continue; const L = da + db + legs.reduce((q, l) => q + l.e.len, 0); if (!best || L < best.L) best = { L, legs, sa, sb };
  }
  return hindarTugu([...seg(A.e, A.s, best.sa), ...legsPath(best.legs), ...seg(B.e, best.sb, B.s)]).filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.z - a[i - 1].z) > 0.3);
}
export function nearestAny(x, z) {
  const r = nearestRoad(x, z, { ...R }); if (r.e) return r; let b = null, bd = 1e18;
  for (const e of E) for (let i = 0; i <= e.n; i += 2) { const d = (e.x[i] - x) ** 2 + (e.z[i] - z) ** 2; if (d < bd) { bd = d; b = { e, s: i * e.ds, y: e.y[i], d: Math.sqrt(d), edge: Math.sqrt(d) - e.t.hw }; } } return b;
}
export const pathLen = (p) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z); return L; };
