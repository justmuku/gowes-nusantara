// Perabot rumah: ukuran tapak, harga, dan kegunaannya. Semua menghadap +z, alasnya di y = 0. Bentuknya dari tools/perabot (public/model/perabot.bin).
// w = lebar (x), d = dalam (z), n = seberapa nyaman, aksi = apa yang bisa dilakukan di dekatnya, rata = boleh diinjak & ditumpuk
import { bin } from '../core/unduh.js';
import { K, baca, geoDari } from '../vehicles/muat.js';
const M = {}; let mem = null, lod = 0;
// berkasnya baru diambil saat pertama kali dibutuhkan (dekat rumah sendiri atau membuka penata ruang)
export const muatPerabot = () => (mem ||= Promise.all([fetch('./model/perabot.json').then((r) => r.json()), bin('./model/perabot.bin')]).then(([j, b]) => { for (const [n, v] of Object.entries(j)) M[n] = v.l.map((m) => baca(b, m, v.sw)); return M; }).catch((e) => { mem = null; throw e; }));
export const adaPerabot = () => !!M.sofa;
export const rinciPerabot = (n) => { lod = n; };
// salinan bentuk yang sudah digeser & diputar
const pindah = (o, x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a), P = new Float32Array(o.P), N = new Float32Array(o.N); for (let i = 0; i < P.length; i += 3) { const u = P[i], w = P[i + 2], m = N[i], n = N[i + 2]; P[i] = c * u + s * w + x; P[i + 1] += y; P[i + 2] = -s * u + c * w + z; N[i] = c * m + s * n; N[i + 2] = -s * m + c * n; } return { ...o, P, N }; };
// satu geometri untuk sederet perabot [id, x, z, putar]
export function rupaPerabot(L, l = lod) {
  const B = []; for (const [id, x, z, r = 0] of L) { const q = M[id], a = r * Math.PI / 2, y = PERABOT[id].rata ? 0 : 0.003; if (!q) continue; B.push(pindah(q[Math.min(l, q.length - 1)], x, y, z, a)); if (id === 'roller') { const s = K.roadbike?.l; if (s) B.push(pindah(s[Math.min(l, s.length - 1)], x - 0.096 * Math.sin(a), y + 0.114, z - 0.096 * Math.cos(a), a)); } }
  return B.length ? geoDari(...B) : null;
}
export const PERABOT = {
  // ---- tidur ----
  kasur: { nama: 'Kasur lantai', harga: 250000, w: 0.98, d: 2.0, n: 4, h: 0.3, aksi: 'tidur', kat: 'tidur' },
  ranjang: { nama: 'Ranjang kayu', harga: 900000, w: 1.46, d: 2.12, n: 8, h: 0.6, aksi: 'tidur', kat: 'tidur' },
  ranjangjati: { nama: 'Ranjang jati ukir', harga: 3500000, w: 1.9, d: 2.2, n: 16, h: 0.65, aksi: 'tidur', kat: 'tidur' },
  nakas: { nama: 'Nakas dan lampu', harga: 180000, w: 0.44, d: 0.42, n: 2, h: 0.55, kat: 'tidur' },
  // ---- simpan ----
  lemari: { nama: 'Lemari baju', harga: 750000, w: 1.38, d: 0.6, n: 4, h: 2, aksi: 'baju', kat: 'simpan' },
  rakbuku: { nama: 'Rak buku', harga: 450000, w: 0.95, d: 0.34, n: 4, h: 1.7, kat: 'simpan' },
  // ---- duduk ----
  mejapendek: { nama: 'Meja lesehan', harga: 250000, w: 0.98, d: 0.62, n: 3, h: 0.35, kat: 'duduk' },
  sofa: { nama: 'Sofa', harga: 1800000, w: 1.95, d: 0.88, n: 9, h: 0.8, kat: 'duduk' },
  kursirotan: { nama: 'Kursi rotan', harga: 420000, w: 0.72, d: 0.74, n: 4, h: 0.8, kat: 'duduk' },
  kursiplastik: { nama: 'Kursi plastik', harga: 35000, w: 0.38, d: 0.38, n: 1, h: 0.44, kat: 'duduk' },
  mejamakan: { nama: 'Meja makan dan 4 kursi', harga: 1400000, w: 1.75, d: 1.65, n: 7, h: 0.8, kat: 'duduk' },
  mejakerja: { nama: 'Meja kerja dan komputer', harga: 2600000, w: 1.25, d: 1.1, n: 6, h: 0.8, kat: 'duduk' },
  // ---- dapur ----
  kompor: { nama: 'Dapur kecil', harga: 1200000, w: 1.55, d: 0.6, n: 5, h: 0.95, aksi: 'masak', kat: 'dapur' },
  kulkas: { nama: 'Kulkas', harga: 2400000, w: 0.64, d: 0.68, n: 5, h: 1.6, aksi: 'kulkas', kat: 'dapur' },
  // hadiah dari Bli Made, tidak dijual di toko
  layangan: { nama: 'Layangan Bli Made', harga: 60000, khusus: 1, w: 0.9, d: 0.36, n: 5, h: 1.3, kat: 'hibur' },
  galon: { nama: 'Galon air', harga: 90000, w: 0.4, d: 0.4, n: 1, h: 1.1, aksi: 'minum', kat: 'dapur' },
  // ---- hiburan ----
  tv: { nama: 'TV dan bufet', harga: 2200000, w: 1.45, d: 0.44, n: 8, h: 0.6, aksi: 'tv', kat: 'hibur' },
  radio: { nama: 'Radio tua', harga: 150000, w: 0.46, d: 0.36, n: 2, h: 0.75, aksi: 'radio', kat: 'hibur' },
  akuarium: { nama: 'Akuarium', harga: 900000, w: 0.95, d: 0.42, n: 6, h: 1.1, kat: 'hibur' },
  gitar: { nama: 'Gitar', harga: 380000, w: 0.44, d: 0.4, n: 3, h: 1, kat: 'hibur' },
  roller: { nama: 'Roller latihan', harga: 1600000, w: 0.75, d: 1.75, n: 3, h: 1, aksi: 'latihan', kat: 'hibur' },
  // ---- hias ----
  karpet: { nama: 'Karpet merah', harga: 220000, w: 2.3, d: 1.7, n: 3, h: 0, rata: 1, kat: 'hias' },
  karpetbulat: { nama: 'Karpet bulat', harga: 260000, w: 1.8, d: 1.8, n: 4, h: 0, rata: 1, kat: 'hias' },
  tikar: { nama: 'Tikar pandan', harga: 60000, w: 2.0, d: 1.4, n: 1, h: 0, rata: 1, kat: 'hias' },
  monstera: { nama: 'Monstera', harga: 120000, w: 0.55, d: 0.55, n: 3, h: 1, kat: 'hias' },
  lidah: { nama: 'Lidah mertua', harga: 75000, w: 0.34, d: 0.34, n: 2, h: 0.8, kat: 'hias' },
  lampulantai: { nama: 'Lampu berdiri', harga: 260000, w: 0.38, d: 0.38, n: 4, h: 1.5, kat: 'hias' },
  kipas: { nama: 'Kipas angin', harga: 160000, w: 0.42, d: 0.42, n: 2, h: 1.1, kat: 'hias' },
};
export const KATEGORI = [['tidur', 'Tidur'], ['duduk', 'Duduk'], ['dapur', 'Dapur'], ['hibur', 'Hiburan'], ['simpan', 'Simpan'], ['hias', 'Hiasan']];
// susunan awal: [barang, x, z, putar (0-3, seperempat lingkaran)]
export const SUSUNAN = {
  kecil: [['ranjang', -2.95, -2.95, 0], ['nakas', -1.97, -3.75, 0], ['lemari', -3.5, 0.35, 1], ['karpet', -0.75, 0, 0], ['mejapendek', -0.75, 0, 0], ['galon', 3.55, 0.73, 3], ['kipas', -3.35, 1.8, 1]],
  besar: [['ranjangjati', -3.95, -3.95, 0], ['nakas', -2.72, -4.85, 0], ['lemari', -4.65, -1.4, 1], ['sofa', -2.2, 0.2, 0], ['karpetbulat', -2.2, 1.2, 0], ['galon', 4.7, 0.6, 3], ['monstera', -4.6, 1.8, 0], ['lampulantai', -3.6, 0.2, 0], ['kompor', 1.0, -4.75, 0]],
};
// kotak tapak di lantai setelah diputar
export const tapak = ([id, x, z, r]) => { const p = PERABOT[id], s = r % 2; return { x, z, hw: (s ? p.d : p.w) / 2, hd: (s ? p.w : p.d) / 2, rata: !!p.rata }; };
export const bertumpuk = (a, b, m = 0) => Math.abs(a.x - b.x) < a.hw + b.hw - m && Math.abs(a.z - b.z) < a.hd + b.hd - m;
export const sahkah = (id) => Object.hasOwn(PERABOT, id);
