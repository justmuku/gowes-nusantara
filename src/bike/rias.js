// Tanda wajah dan riasan pilihan pemain: tahi lalat, cat pipi, lipstik, perona, dan warna kelopak. Semuanya dicat di kulit lewat bahanKulit, tanpa gambar tambahan kecuali rias_*.webp.
import * as THREE from 'three';
export const TAHI = { kosong: 'Tidak ada', bibir: 'Atas bibir', pipi: 'Pipi', mata: 'Bawah mata', dagu: 'Dagu', hidung: 'Hidung' };
export const CORET = { kosong: 'Tidak ada', bendera: 'Merah putih', garis: 'Garis bawah mata', dua: 'Dua garis', lumpur: 'Cipratan lumpur' };
// letak di wajah sebelah kiri tiap tokoh dari tools/karakter/kumis.py: [u, v, du/dx, dv/dx, du/dy, dv/dy] per meter
const L = {pria: {bibir: [0.6973, 0.5224, -0.0394, 1.4833, -2.2154, 0.0471], pipi: [0.6882, 0.5678, -0.1331, 2.1181, -2.1035, -0.1523], mata: [0.6113, 0.5756, -0.3523, 1.8495, -2.6785, 0.1178], dagu: [0.8066, 0.5202, -0.6114, 1.4154, -2.8495, -0.302], hidung: [0.6387, 0.5153, 0.4525, 1.2059, -1.6217, 0.4552], coret: [0.6895, 0.57, -0.2337, 2.2053, -2.0881, -0.1697], garis: [0.6165, 0.5586, 0.0046, 1.5618, -2.529, 0.2625]}, 
  wanita: {bibir: [0.6895, 0.5238, -0.2845, 1.5994, -2.8309, 0.1497], pipi: [0.6842, 0.5707, -0.308, 2.328, -2.4624, -0.1873], mata: [0.6152, 0.5778, -0.3666, 1.9287, -2.8663, 0.1939], dagu: [0.821, 0.5238, -0.4032, 1.7917, -2.8926, -0.1302], hidung: [0.6413, 0.5167, 0.5041, 1.4985, -1.9926, 0.589], coret: [0.6855, 0.5728, -0.359, 2.4023, -2.4513, -0.1908], garis: [0.6217, 0.5586, 0.006, 1.7211, -2.8324, 0.2951]}, 
  bapak: {bibir: [0.6986, 0.5224, 0.1682, 1.4338, -2.1309, 0.0724], pipi: [0.6868, 0.57, -0.2529, 2.5043, -2.0899, -0.1631], mata: [0.61, 0.5756, -0.3329, 1.8545, -2.4389, -0.0243], dagu: [0.8079, 0.5202, -0.5028, 1.4091, -2.5982, -0.301], hidung: [0.6426, 0.5138, 0.5546, 1.0685, -1.5928, 0.3138], coret: [0.6895, 0.5721, -0.3551, 2.4967, -2.0697, -0.2075], garis: [0.6152, 0.5586, -0.1032, 1.5463, -2.417, 0.1754]}};
for (const k in L) for (const [n, v] of Object.entries(L[k])) { const [u, w, a, b, c, d] = v, D = a * d - b * c; L[k][n] = { u, v: w, m: [d / D, -b / D, -c / D, a / D] }; }
const kiri = (q, kn) => (kn ? [q.u, 1 - q.v, q.m.map((v, i) => (i > 1 ? -v : v))] : [q.u, q.v, q.m]), wk = (c, a) => { const w = new THREE.Color(c); return new THREE.Vector4(w.r, w.g, w.b, a); };
// isian tambahan untuk bahanKulit kepala
export function rias(s) {
  const id = s.karakter || 'pria', o = {}, t = L[id]?.[s.tahi]; if (t && TAHI[s.tahi]) { const [u, v, m] = kiri(t, s.tahiS); o.tl = { c: new THREE.Vector3(u, v, 0.0014), m: new THREE.Vector4(...m) }; }
  const c = { bendera: 1, garis: 2, dua: 3, lumpur: 4 }[s.coret]; if (c) { const q = L[id][c === 2 ? 'garis' : 'coret']; o.cr = { c: new THREE.Vector3(q.u, q.v, c), m: new THREE.Vector4(...q.m), w: new THREE.Color(s.warnaCoret || '#14171a') }; }
  if (s.bibir || s.pipi || s.kelopak) o.rias = { t: 'rias_' + id, r1: wk(s.bibir || '#000', s.bibir ? 0.62 : 0), r2: wk(s.pipi || '#000', s.pipi ? 0.55 : 0), r3: wk(s.kelopak || '#000', s.kelopak ? 0.6 : 0) }; return o;
}
