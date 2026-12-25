// Main domino di lapau bersama warga: pemain duduk di bangku yang kosong, tiga warga di sisi lain meja. Tanpa taruhan; yang bijinya paling banyak dijepit telinganya dengan jepitan jemuran.
// Semua gerak dihitung di ruang badan orangnya (x = kiri, z = depan), jadi pemain dan warga memakai gerak yang sama. Batu yang diambil selalu berada di antara ujung jempol dan telunjuk.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { Gaple, Letak, biji } from './gaple.js';
import { PanelDomino } from '../ui/domino.js';
import { Tokoh } from '../orang/tokoh.js';
import { BENDA2 } from '../orang/tambahan.js';
import { V as KEND } from '../vehicles/models.js';
import { tirai } from '../ui/tirai.js';
import { Wakil } from './wakil.js';
import { SUMBAR } from '../world/daerah.js';
import { Geo } from '../gfx/geo.js';
import { clamp, damp, lerp, rng, smooth, wrapPi } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), S = Math.sin, C = Math.cos, R = Math.random, PI = Math.PI, UP = V(0, 1, 0), _m = new THREE.Matrix4(), _v = V();
const P = 0.056, L = 0.028, T = 0.0085, H = 0.68, DUDUK = 0.72, BARIS = 0.385, JARAK = 0.04; // batu: panjang, lebar, tebal; tinggi meja; jarak duduk; deret batu di depan orangnya
const NAMA = ['Kamu', 'Uda Rusdi', 'Pak Sutan', 'Uda Jon'], BANGKU = ['Angku Malin', 'Uda Rusdi', 'Pak Sutan', 'Uda Jon']; // yang kedua: nama warga di bangku nomor 0..3 saat main dengan pemain lain
const WAKTU = 22, LEBIH = 6; // detik berpikir pemain, dan kelonggaran sebelum tuan meja mengambil alih
const KATA = { balak: ['Balak anam! Jalan taruih!'], banting: ['Nah, iko!', 'Tarimo ko!', 'Masuak!'], lewat: ['Lewat. Ndak ado den.', 'Aden lewat dulu.', 'Ondeh, lewat pulo.'], satu: ['Tingga ciek lai!', 'Ciek lai, mananglah den.'], menang: ['Domino! Manang den.', 'Habih batu den!'], kalah: ['Ondeh, kalah juo.', 'Banyak bana biji den.'], puji: ['Santiang juo Adiak ko main.', 'Batua, Adiak manang.'], jepit: ['Pasang jepitannyo, Diak!'], pamit: ['Bisuak main liak, yo.', 'Elok-elok di jalan, Diak.'], buntu: ['Gaple! Etong bijinyo.'] };
const satu = (l) => l[Math.floor(R() * l.length)];
// ---- 28 batu dalam satu benda gambar ----
const BIJI = [[], [[0, 0]], [[-1, 1], [1, -1]], [[-1, 1], [0, 0], [1, -1]], [[-1, 1], [1, 1], [-1, -1], [1, -1]], [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], [[-1, 1], [0, 1], [1, 1], [-1, -1], [0, -1], [1, -1]]];
export const pola = (n) => BIJI[n];
let bahan = null;
function kulitBatu() {
  if (bahan) return bahan; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); let n = 0; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++, n++) {
    const x = (n % 4) * 256, y = Math.floor(n / 4) * 128, w = g.createLinearGradient(x, y, x + 256, y + 128); w.addColorStop(0, '#fbf5e4'); w.addColorStop(1, '#efe5cb'); g.fillStyle = w; g.fillRect(x, y, 256, 128); g.fillStyle = 'rgba(90,70,40,.05)'; for (let k = 0; k < 26; k++) g.fillRect(x + R() * 250, y + R() * 126, 3 + R() * 40, 1);
    g.fillStyle = '#3a3128'; g.fillRect(x + 126, y + 16, 4, 96); g.fillStyle = '#b98a3a'; g.beginPath(); g.arc(x + 128, y + 64, 7, 0, 7); g.fill(); g.fillStyle = '#e8c270'; g.beginPath(); g.arc(x + 126.5, y + 62, 3, 0, 7); g.fill();
    [a, b].forEach((q, s) => { for (const [u, v] of BIJI[q]) { const px = x + 64 + s * 128 + u * 34, py = y + 64 - v * 34, d = g.createRadialGradient(px, py + 2, 2, px, py, 13); d.addColorStop(0, '#2c2a2c'); d.addColorStop(0.8, '#0e0d10'); d.addColorStop(1, '#6b6152'); g.fillStyle = d; g.beginPath(); g.arc(px, py, 12.5, 0, 7); g.fill(); } });
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (bahan = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.32 }));
}
class Batu {
  constructor() {
    const pos = [], nor = [], uv = [], col = [], ix = [], G = [[-T / 2, 0.0016, -1, 0], [-T / 2 + 0.0014, 0, -0.4, 0], [-0.0006, 0, 0, 0], [-0.0006, 0, 0, 1], [T / 2 - 0.0014, 0, 0.4, 1], [T / 2, 0.0016, 1, 1]], r0 = 0.0032, K = 3, IV = [0.92, 0.86, 0.72], MR = [0.42, 0.035, 0.03];
    const cincin = ([y, m, ny, w]) => { const i0 = pos.length / 3; for (let c = 0; c < 4; c++) for (let k = 0; k <= K; k++) { const a = (c + k / K) * PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sz = c < 2 ? 1 : -1, x = sx * (P / 2 - r0) + C(a) * (r0 - m), z = sz * (L / 2 - r0) + S(a) * (r0 - m); pos.push(x, y, z); const h = Math.sqrt(1 - ny * ny); nor.push(C(a) * h, ny, S(a) * h); uv.push(0.99, 0.01); col.push(...(w ? IV : MR)); } return i0; }, N = 4 * (K + 1), I = G.map(cincin);
    for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5]]) for (let k = 0; k < N; k++) { const q = (k + 1) % N; ix.push(I[a] + k, I[b] + k, I[b] + q, I[a] + k, I[b] + q, I[a] + q); } for (const [i, atas] of [[0, 0], [5, 1]]) { const i0 = pos.length / 3; for (let k = 0; k < N; k++) { const j = (I[i] + k) * 3; pos.push(pos[j], pos[j + 1], pos[j + 2]); nor.push(0, atas ? 1 : -1, 0); uv.push(atas ? -1 : 0.99, atas ? -1 : 0.01); col.push(...(atas ? [1, 1, 1] : MR)); } for (let k = 1; k < N - 1; k++) atas ? ix.push(i0, i0 + k + 1, i0 + k) : ix.push(i0, i0 + k, i0 + k + 1); }
    const n = pos.length / 3; this.n = n; this.p0 = pos; this.n0 = nor; const g = new THREE.BufferGeometry(), A = (l, s) => new THREE.BufferAttribute(new Float32Array(l), s), UV = [], IX = [], CL = []; for (let t = 0; t < 28; t++) { const u0 = (t % 4) / 4, v0 = 1 - (Math.floor(t / 4) + 1) / 8; for (let k = 0; k < n; k++) { if (uv[k * 2] < 0) UV.push(u0 + (pos[k * 3] / P + 0.5) / 4, v0 + (0.5 - pos[k * 3 + 2] / L) / 8); else UV.push(uv[k * 2], uv[k * 2 + 1]); } CL.push(...col); for (const i of ix) IX.push(i + t * n); }
    g.setAttribute('position', this.a = A(28 * n * 3, 3)); g.setAttribute('normal', this.b = A(28 * n * 3, 3)); g.setAttribute('uv', A(UV, 2)); g.setAttribute('color', A(CL, 3)); g.setIndex(IX); this.m = new THREE.Mesh(g, kulitBatu()); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true;
    let t = 0; this.L = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) this.L.push({ i: t++, a, b, p: V(0, -9, 0), q: Q(), ktr: 1, g: null });
  }
  cari(q) { return this.L.find((o) => o.a === q[0] && o.b === q[1]); }
  // geser batu ke (p, q) dalam lama detik, sesudah tunda; naik = tinggi lengkungnya
  geser(o, p, q, lama, tunda = 0, naik = 0, n = null) { o.g = { p0: o.p.clone(), q0: o.q.clone(), p: p.clone(), q: q.clone(), t: -tunda, T: lama, naik, n }; }
  langkah(dt) {
    let ubah = 0; for (const o of this.L) { const g = o.g; if (g) { g.t += dt; if (g.t >= 0) { const u = smooth(0, 1, clamp(g.t / g.T)); o.p.lerpVectors(g.p0, g.p, u); o.p.y += S(u * PI) * g.naik; o.q.slerpQuaternions(g.q0, g.q, u); o.ktr = 1; if (g.t >= g.T) { o.g = null; g.n?.(); } } } if (!o.ktr) continue; o.ktr = 0; ubah = 1; const e = _m.compose(o.p, o.q, ONE).elements, a = this.a.array, b = this.b.array, i0 = o.i * this.n * 3; for (let k = 0; k < this.n * 3; k += 3) { const x = this.p0[k], y = this.p0[k + 1], z = this.p0[k + 2], u = this.n0[k], v = this.n0[k + 1], w = this.n0[k + 2]; for (let r = 0; r < 3; r++) { a[i0 + k + r] = e[r] * x + e[4 + r] * y + e[8 + r] * z + e[12 + r]; b[i0 + k + r] = e[r] * u + e[4 + r] * v + e[8 + r] * w; } } } if (ubah) this.a.needsUpdate = this.b.needsUpdate = true;
  }
  buang() { this.m.geometry.dispose(); }
}
const ONE = V(1, 1, 1), basis = (x, y) => Q().setFromRotationMatrix(_m.makeBasis(x, y, _v.crossVectors(x, y))), rebah = (r) => Q().setFromAxisAngle(UP, r);
// ---- letak duduk: k = 0 pemain, 1 kanannya, 2 seberang, 3 kirinya. Ruang meja: pemain di +z ----
const maju = (k) => V(-S(k * PI / 2), 0, -C(k * PI / 2)), kiri = (k) => V(-C(k * PI / 2), 0, S(k * PI / 2)), kursi = (k) => maju(k).multiplyScalar(-DUDUK);
const keMeja = (k, x, y, z) => kursi(k).addScaledVector(kiri(k), x).addScaledVector(maju(k), z).setY(y), keBadan = (k, p) => { const d = p.clone().sub(kursi(k)); return [d.dot(kiri(k)), p.y, d.dot(maju(k))]; };
const berdiri = (k, balik) => basis(V(0, balik ? -1 : 1, 0), maju(k).negate()), slot = (k, j) => keMeja(k, (3 - j) * JARAK, H + P / 2, BARIS);
export class Domino extends Aktif {
  constructor(G) { super(G); this.kode = 2; this.sisa = null; this.hT = 0; }
  get D() { return (this.G.S.domino ||= { main: 0, menang: 0 }); }
  dekat(r) { const p = this.G.p; let b = null, bd = r; for (const o of this.G.giat?.dr || []) { if (o.k !== 'meja') continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } return b; }
  warga(o) { return this.G.traffic.pj.list.filter((q) => q.t === 'g_domino' && !q.mati && Math.hypot(q.x - o.x, q.z - o.z) < 1.05 && (q.cw || 0) > 0.5); }
  aksi(A) { const G = this.G, kk = G.kk; if (!SUMBAR || G.akt || G.balap || this.sb || !kk.on || kk.fase !== 'jalan' || kk.tt || kk.kerja || kk.tj || kk.v > 0.5) return; const o = this.dekat(2.3); if (!o || this.kawan().some((t) => Math.hypot(t.x - o.x, t.z - o.z) < 1.6)) return; if (this.warga(o).length > 1) A.push({ t: 'Ikut main domino', k: A.length ? 'dua' : '', f: () => this.ajak(o) }); G.adu.tawar(A, 'domino', o); }
  // sesudah pamit, warganya tetap duduk sampai pemain cukup jauh atau tidak melihat, baru dikembalikan ke keramaian biasa
  jaga(dt) {
    const G = this.G, p = G.p, s = this.sisa; if (s && G.akt !== this) { const d = Math.hypot(s.o.x - p.x, s.o.z - p.z); for (const o of s.O) o.tk?.step(dt); s.tm?.step(dt); this.batu.langkah(dt); this.jepitan(); if (this.jpt && (this.jpW -= dt) < 0) this.copot((m) => !m.userData.k); /* jepitan pemain ikut sebentar sesudah pamit */ if (d > 34 || (d > 9 && G.traffic.luarPandang({ x: s.o.x, z: s.o.z }, 9))) this.bersih(); }
    if (!SUMBAR) return; if (G.akt !== this) this.bangkuTeman(dt); if ((this.hT -= dt) > 0) return; this.hT = 1; if (G.S.tutDm || G.balap || G.misi || G.pembuka?.on || G.cerita.bc) return; const o = this.dekat(16); if (o && this.warga(o).length > 1) { G.S.tutDm = 1; G.toast('Warga sedang main domino di lapau. Turun dan dekati mejanya kalau mau ikut.', 'ok', 5200); }
  }
  // teman online yang sedang duduk main domino; warga di bangku yang sama tidak digambar supaya tidak bertumpuk
  kawan() { return this.G.bareng.on ? this.G.bareng.L.filter((t) => ((t.k.fl >> 4) & 7) === 2 && t.jr < 90) : []; }
  bangkuTeman(dt) { if ((this.bT = (this.bT || 0) - dt) > 0) return; this.bT = 0.5; const T = this.kawan(); if (!T.length && !this.bN) return; this.bN = 0; for (const q of this.G.traffic.pj.list) if (q.t === 'g_domino') { const d = T.some((t) => Math.hypot(t.x - q.x, t.z - q.z) < 0.55); if (d && !q.korban) { q.korban = 1; q.kt = 1; } else if (!d && q.kt) { q.kt = 0; if (q.korban === 1) q.korban = null; } if (q.kt) this.bN = 1; } }
  ajak(o) { if (this.sb) return; this.sb = 1; this.as = { x: this.G.p.x, z: this.G.p.z, yaw: this.G.kk.yaw }; tirai('Duduk di bangku yang kosong…', async () => { try { const m = await import('../orang/ranah_giat.js'); this.mulai(o, m.geoMeja(1)); } finally { this.sb = 0; } }, 420); }
  mulai(o, meja, mp = null) {
    const G = this.G, p = G.p; this.bersih(); const W = this.warga(o); if ((W.length < 2 && !mp) || p.crash > 0 || !G.kk.on) return meja.dispose(); this.mp = mp; const di = [0, 1, 2, 3].map(() => null); for (const q of W) { const a = wrapPi(Math.atan2(q.x - o.x, q.z - o.z) - o.yaw), i = (Math.round(a / (PI / 2)) + 4) % 4; di[i] ||= q; }
    let s = mp ? this.nomor : di.indexOf(null); if (s < 0) { let bd = 9; di.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; s = i; } }); } /* di perangkat lemah warganya lebih sedikit: bangku yang masih kosong diisi orang dari dalam lapau */ di.forEach((q, i) => { if (!q && i !== s) { const w = W[i % W.length] || { t: 'g_domino', op: i, tint: null }, c = w.tint; di[i] = { t: w.t, op: w.op, tint: c ? [c[2], c[0], c[1]] : null, baru: 1 }; } }); const Y = o.yaw + s * PI / 2; this.o = o; o.main = 1; this.Y = Y; this.W = W; for (const q of W) q.korban = 1;
    const g = (this.g = new THREE.Group()); g.position.set(o.x, o.y, o.z); g.rotation.y = Y; g.updateMatrixWorld(true); this.M = g.matrixWorld; this.Mi = this.M.clone().invert(); const bk = BENDA2.dingklik().build(), tambah = (ge, k = null) => { const m = new THREE.Mesh(ge, G.world.mat); m.castShadow = m.receiveShadow = true; if (k !== null) { m.position.copy(keMeja(k, 0, 0, -0.05)); m.rotation.y = k * PI / 2 + PI; } g.add(m); return m; }; tambah(meja); for (let k = 0; k < 4; k++) tambah(bk, k); this.batu = new Batu(); g.add(this.batu.m); G.sc.add(g); this.kering = bk;
    // pemain dan tiga warga: gerak yang sama, tubuh yang berbeda
    this.O = [0, 1, 2, 3].map((k) => { const w = kursi(k).applyMatrix4(this.M), yaw = wrapPi(Y + k * PI / 2 + PI), q = di[(s + k) % 4], id = mp ? this.duduk[(s + k) % 4] : null, r = { k, id, x: w.x, z: w.z, yaw, L: 0.06, ag: 0.25, lk: 0, f: 'santai', u: R() * 3, ph: R() * 9, jp: 0, pt: [1, 0.62, 0.9, 0.75][k], q }; if (k && id && G.bareng.T.get(id)) { r.tk = new Wakil(G.bareng.T.get(id), w.x, w.z, yaw); r.tk.kerja = (dt) => this.pose(r, dt); } else if (k) { r.id = null; const op = KEND[q.t].opsi[(q.op || 0) % KEND[q.t].opsi.length]; r.tk = new Tokoh(G, { org: op.org[0], tint: q.tint, x: w.x, z: w.z, yaw, lihat: 0 }); r.tk.kerja = (dt) => this.pose(r, dt); } return r; });
    // yang bangkunya dipakai pemain berdiri menonton dari sudut meja
    this.tm = null; if (di[s] && !mp) { for (const [x, z] of [[-1.02, -0.98], [1.02, -0.98], [-1.05, 0.95]]) { const w = V(x, 0, z).applyMatrix4(this.M); if (!G.giat.bebas(w.x, w.z, 0.35)) continue; const op = KEND.g_domino.opsi[0]; this.tm = new Tokoh(G, { org: op.org[0], tint: di[s].tint, x: w.x, z: w.z, yaw: Math.atan2(o.x - w.x, o.z - w.z), lihat: 0 }); this.tm.kerja = () => ({ kpl: [0.36 + 0.03 * S(this.t * 0.7), 0.2 * S(this.t * 0.45), 0], lentur: 0.2, L: 0.03 }); break; } }
    const w0 = kursi(0).applyMatrix4(this.M); this.ui ||= new PanelDomino(document.getElementById('ui'), this); this.pasang({ x: w0.x, z: w0.z, yaw: this.O[0].yaw }); G.kk.lebur0(0.01); this.cv = 0; this.gc = 0; this.kalah = null; this.pemenang = null; this.ui.buka(); this.ucap(2, 'Duduak lu, Diak. Main ciek ronde.'); this.ronde();
  }
  bersih() { const s = this.sisa; if (!s) return; this.sisa = null; for (const r of s.O) r.tk?.hapus(); s.tm?.hapus(); for (const q of s.W) if (q.korban === 1) q.korban = null; s.o.main = 0; s.g.removeFromParent(); s.g.traverse((m) => m !== this.batu.m && m.geometry?.dispose()); this.batu.buang(); this.copot(() => true); }
  copot(f) { this.jpt = this.jpt?.filter((m) => { if (!f(m)) return true; m.removeFromParent(); m.geometry.dispose(); return false; }); }
  henti() { if (this.f !== 'pulang') { this.f = 'pulang'; this.ucap(2, satu(KATA.pamit)); tirai('Bangkit dari bangku…', () => this.lepas(), 300); } }
  tutup() { const G = this.G, a = this.as, mp = this.mp; G.spot.angle = 0.5; this.ui.tutup(); if (mp) for (const r of this.O) if (r.tk instanceof Wakil) { r.tk.hapus(); r.tk = null; } /* teman yang masih main kembali digerakkan dari kabarnya sendiri */ this.sisa = { o: this.o, O: this.O, tm: this.tm, W: this.W, g: this.g }; for (const r of this.O) { r.f = 'santai'; r.u = 0; } if (G.kk.on && G.p.crash <= 0 && a) { G.p.x = a.x; G.p.z = a.z; G.p.y = G.p.gy = G.kk.tanah(a.x, a.z); G.kk.yaw = G.kk.cy = G.p.yaw = a.yaw; } this.jpW = 40; this.mata = false;  G.rider.fp(false); this.mp = null; G.save(); if (mp) this.A.usai(); }
  // ---- ronde ----
  ronde() {
    this.gil = -1; this.gp = this.mp ? this.kartu() : new Gaple(R, null); if (this.mp) { this.lg = this.kartu(); this.J = []; this.nL = 0; this.wt = 0; this.tT0m = 0; } this.lt = new Letak(P, L, 0.235, 0.2); this.f = 'kocok'; this.u = 0; this.pg = this.kalah ?? (this.mp ? (4 - this.nomor) % 4 : 2); for (const r of this.O) { r.f = 'santai'; r.sisa = 7; r.T = []; r.sorak = 0; } this.O[this.pg].f = 'kocok'; this.O[this.pg].u = 0; this.ui.ronde(); let n = 0; const I = [...this.batu.L].sort(() => R() - 0.5); this.cin = []; [[0.04, 3], [0.08, 7], [0.12, 11], [0.16, 7]].forEach(([r, m], c) => { for (let i = 0; i < m; i++) { const o = I[n++]; o.g = null; this.cin.push({ o, r, a: i / (c === 3 ? 13 : m) * 2 * PI + c, w: [2.6, -1.9, 1.5, -1.2][c] }); } }); this.G.audio.derau({ f: 1500, f2: 2600, q: 0.6, d: 1.5, v: 0.1, a: 0.2 });
  }
  step(dt) {
    const G = this.G, p = G.p; this.t += dt; this.u += dt; if (p.crash > 0 || !G.kk.on || G.balap) return this.lepas(); G.kk.v = 0; for (const r of this.O) r.tk?.step(dt); this.tm?.step(dt); if (this.mp && (this.wT = (this.wT || 0) - dt) < 0) { this.wT = 0.3; for (const q of G.traffic.pj.list) if (q.t === 'g_domino' && !q.korban && Math.hypot(q.x - this.o.x, q.z - this.o.z) < 1.3) { q.korban = 1; this.W.push(q); } } /* warga yang baru datang sesudah pemain dibawa ke sini tidak ikut duduk di bangku yang sudah terisi */
    if (this.f === 'kocok') { const k = smooth(0, 0.25, this.u) * smooth(1.75, 1.45, this.u); for (const c of this.cin) { c.a += c.w * k * dt; c.o.p.set(C(c.a) * c.r, H + T / 2, S(c.a) * c.r); c.o.q.copy(rebah(-c.a - PI / 2)).multiply(BALIK); c.o.ktr = 1; } if ((this.gT = (this.gT || 0) - dt) < 0 && k > 0.4) { this.gT = 0.07 + R() * 0.06; G.audio.blip(1500 + R() * 900, 0.02, 0.035, 'triangle', 900); } if (this.u > 1.75) this.bagi(); }
    else if (this.f === 'bagi') { if (this.u > 1.95) { this.f = 'main'; this.giliran(0.25); } }
    else if (this.f === 'main' && this.mp) this.langkahMp(dt); else if (this.f === 'main') { const r = this.O[this.gp.gl]; if (this.tg > 0 && (this.tg -= dt) <= 0) this.jalan(r); }
    else if (this.f === 'buka') { if (this.u > this.uB && !this.sd) { this.sd = 1; this.hukum(); } if (this.sd === 1 && this.u > this.uB + 1.5) { this.sd = 2; const k = this.hs.k; this.ucap(k || 1, k ? satu(KATA.kalah) : KATA.jepit[0]); } }
    this.batu.langkah(dt); this.jepitan(); this.ui.langkah(dt);
  }
  bagi() { this.f = 'bagi'; this.u = 0; const g = this.gp; this.O.forEach((r) => { r.f = 'susun'; r.u = 0; r.T = g.tg[r.k].map((q, j) => { const o = this.batu.cari(q); o.j = j; o.bl = R() < 0.5; const a = j * 0.13 + r.k * 0.03, m = keMeja(r.k, (3 - j) * JARAK, H + T / 2, BARIS + 0.04); this.batu.geser(o, m, rebah(r.k * PI / 2 + PI / 2).multiply(BALIK), 0.42, a, 0.012, () => this.batu.geser(o, slot(r.k, j), berdiri(r.k, o.bl), 0.24, 0, 0.012)); return o; }); }); this.sud = 0; }
  // giliran berikutnya: warga berpikir sebentar, pemain memilih sendiri
  giliran(jd = 0) {
    const g = this.gp; if (g.menang) return this.selesai(); const r = this.O[g.gl], b = g.bisa(); this.gil = g.gl; this.ui.giliran(); if (this.mp) { this.wt = 0; this.jd = jd * 0.6; this.pk = jd + 0.5 + R() * (b.length > 1 ? 1.1 : 0.4); if (r.k && r.f === 'santai') r.f = 'pikir'; r.u = 0; if (!r.k) r.bs = b; return; } if (r.k) { this.tg = jd + 0.35 + R() * (b.length > 1 ? 0.95 : 0.35); if (r.f === 'santai') r.f = 'pikir'; r.u = 0; } else { this.tg = 0; r.bs = b; }
  }
  // pemain boleh jalan: batu orang sebelumnya sudah sampai di meja
  get boleh() { return this.f === 'main' && this.gil === 0 && this.gp.gl === 0 && !this.gp.menang && (!this.mp || this.J.length === this.nL); }
  jalan(r) { const g = this.gp, b = g.pilih(r.pt); if (b) this.main(r, b.q, b.s); else this.lewat(r); }
  // pilihan pemain dari panel: q = [a, b], s = sisi (boleh kosong kalau hanya satu)
  pilih(q, s = null) { const g = this.gp; if (!this.boleh) return 'tunggu'; const b = g.tg[0].find((x) => x[0] === q[0] && x[1] === q[1]); if (!b) return 'tunggu'; const L = g.sisi(b); if (!L.length) return 'salah'; if (L.length > 1 && s === null) return 'sisi'; if (this.mp) { this.nT = (this.nT || 0) + 1; return this.jalanku(`${b[0]}${b[1]}${s ?? L[0]}`) ? 'ok' : 'tunggu'; } this.main(this.O[0], b, s ?? L[0]); return 'ok'; }
  main(r, q, s) {
    if (!r.k) this.nT = (this.nT || 0) + 1;
    this.gil = -1; const g = this.gp, w = g.pasang(q, s), l = this.lt.tambah(w), o = this.batu.cari(q), G = this.G; r.sisa--; r.f = 'ambil'; r.u = 0; r.o = o; const rot = l.r + (w.q[0] === o.a ? 0 : PI), A = keBadan(r.k, o.p), Z = keBadan(r.k, V(l.x, H + T / 2, l.z)), qz = rebah(rot), ky = wrapPi(rot + PI / 2 - (r.k * PI / 2 + PI)); /* arah sumbu panjang di ruang badan: 0 = depan, + = kiri */
    const ar = Math.atan2(Z[0] + 0.18, Z[2] - 0.1) + 0.24; let g1 = 0, tb = L, bd = 9; /* jepitan searah lengannya, boleh serong sedikit terhadap batunya */ for (let n = 0; n < 4; n++) { const a = wrapPi(ky + n * PI / 2), d = Math.abs(a - ar); if (d < bd) { bd = d; g1 = a; tb = n % 2 ? L : P; } } g1 += clamp(ar - g1, -0.42, 0.42); const kr = w.balak && w.q[0] > 3 || R() < 0.3 || r.sisa < 2; r.J = { A, Z, q0: o.q.clone(), qz, g1, tb, kr, h: kr ? 0.3 + R() * 0.06 : 0.1 + R() * 0.05, T: [0.34, 0.5, kr ? 0.98 : 0.86, kr ? 1.1 : 1.06, kr ? 1.34 : 1.24, 1.75], bunyi: 0 };
    if (r.k && w.awal && w.balak && q[0] === 6) this.ucap(r.k, KATA.balak[0]); else if (r.k && r.sisa === 1) this.ucap(r.k, satu(KATA.satu)); else if (r.k && kr && R() < 0.35) this.ucap(r.k, satu(KATA.banting)); this.ui.main(r.k); if (!r.k) G.getar(12);
  }
  lewat(r) { this.gp.lewat(); this.gil = -1; r.f = 'ketuk'; r.u = 0; r.n = 0; if (r.k && R() < 0.8) this.ucap(r.k, satu(KATA.lewat)); this.ui.lewat(r.k); if (!this.gp.menang) this.giliran(0.85); else this.selesai(); }
  selesai() { const m = this.gp.menang, B = this.gp.tg.map(biji), mx = Math.max(...B); this.f = 'buka'; this.u = 0; this.sd = 0; this.uB = 1.5; let k = B.indexOf(mx); if (this.mp && m.cara === 'gaple') { /* bijinya bisa sama: semua HP harus memilih orang yang sama */ const mn = Math.min(...B), L = B.map((b, i) => i).filter((i) => B[i] === mn); m.i = L.sort((a, b) => this.no(a) - this.no(b))[0]; } const sama = B.map((b, i) => (b === mx ? i : -1)).filter((i) => i >= 0 && i !== m.i); if (sama.length) k = this.mp ? sama.sort((a, b) => this.no(a) - this.no(b))[0] : sama[Math.floor(R() * sama.length)]; this.hs = { m: m.i, cara: m.cara, B, k }; if (m.cara === 'gaple') this.ucap(m.i || 2, KATA.buntu[0]); this.ui.selesai(); }
  // semua batu yang tersisa direbahkan terbuka, lalu yang bijinya paling banyak dijepit telinganya
  buka(r) { if (r.bk) return; r.bk = 1; for (const o of r.T) if (this.gp.tg[r.k].some((q) => q[0] === o.a && q[1] === o.b)) { const f = maju(r.k), a = keMeja(r.k, (3 - o.j) * JARAK, H + T / 2, BARIS + P / 2 - 0.004); this.batu.geser(o, a, basis(f.clone().multiplyScalar(o.bl ? -1 : 1), UP), 0.32, o.j * 0.035, 0.01); } }
  hukum() {
    const G = this.G, h = this.hs, D = this.D, r = this.O[h.k], a = this.O[h.m]; for (const q of this.O) this.buka(q); let x = 12; if (this.mp) { x = h.m ? 16 : 50; this.A.catat('domino', !h.m); } else { D.main++; if (!h.m) { D.menang++; x = 35; } } this.kalah = h.k; r.jp = Math.min(4, r.jp + 1); this.pasangJepitan(r); a.f = 'menang'; a.u = 0; r.f = 'kalah'; r.u = 0; for (const q of this.O) if (q !== a && q !== r) { q.f = 'tawa'; q.u = 0; } G.xp(x); G.audio.blip(2100, 0.03, 0.12, 'square', 1200); if (h.m) this.ucap(h.m, satu(KATA.menang)); else this.ucap(2, satu(KATA.puji)); G.save(); this.ui.hasil(h, x);
  }
  lagi() { if (this.f !== 'buka' || !this.sd) return; if (this.mp) { if (this.mp.P.length > 1) return this.A.lagi(); this.mp.sd = Math.floor(R() * 2 ** 31); } for (const r of this.O) r.bk = 0; this.ui.hasil(null); this.ronde(); }
  // pemain sungguhan bicara sendiri lewat obrolan, jadi hanya warga yang diberi ucapan
  ucap(k, t) { if (this.mp && (!k || this.O[k]?.id)) return; this.ui.ucap(k, t); }
  // ---- main dengan pemain lain ----
  // Semua HP mengocok dari angka yang sama, jadi yang dikirim cukup daftar langkahnya. Tuan meja (P[0]) menjaga daftar yang sah dan menjalankan warga;
  // kalau ia pergi, orang berikutnya langsung bisa meneruskan karena semua sudah punya keadaan yang sama.
  get A() { return this.G.adu; }
  // nomor bangku di meja: sama untuk semua HP. k = letak menurut pemain ini (0 = dirinya)
  no(k) { return (k + this.nomor) % 4; }
  nama(k) { const r = this.O?.[k]; return !this.mp || !k ? NAMA[k] : r?.id ? this.A.nama(r.id) : BANGKU[this.no(k)]; }
  orangnya(k) { return !!(k && this.mp && this.O?.[k]?.id); }
  kartu() { const g = new Gaple(rng(this.mp.sd), null), n = this.nomor, P = (i) => (i - n + 4) % 4; g.tg = [0, 1, 2, 3].map((k) => g.tg[this.no(k)]); g.gl = P(g.gl); g.r = R; return g; }
  mulaiAdu(s) {
    if (this.sb) return; this.sb = 1; const kursi = [0, 2, 1, 3]; this.duduk = [null, null, null, null]; s.P.forEach((i, n) => { this.duduk[kursi[n]] = i; }); this.nomor = Math.max(0, this.duduk.indexOf(this.A.id)); this.kalah = null;
    tirai('Duduk di bangku…', async () => { try {
      const G = this.G, m = await import('../orang/ranah_giat.js'); if (this.A.s !== s) return; const W = G.world, [i, j] = W.petakDi(s.sp.x, s.sp.z); let o = null; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (const q of G.giat.petak(i + a, j + b).R) if (q.k === 'meja' && Math.hypot(q.x - s.sp.x, q.z - s.sp.z) < 1.2) o = q;
      if (!o) { G.toast('Mejanya sedang tidak bisa dipakai.', 'bad'); return this.A.usai(); } if (Math.hypot(G.p.x - o.x, G.p.z - o.z) > 12 || !G.kk.on) this.A.berdiri(o.x + S(o.yaw + 0.8) * 2.6, o.z + C(o.yaw + 0.8) * 2.6, o.yaw + 0.8 + PI, { yaw: o.yaw + 0.8 + PI }); this.as = { x: G.p.x, z: G.p.z, yaw: G.kk.yaw }; this.mulai(o, m.geoMeja(1), s); if (G.akt !== this) this.A.usai();
    } finally { this.sb = 0; } }, 420);
  }
  ulangAdu(s) { for (const r of this.O) { r.bk = 0; if (r.k && r.id && !s.P.includes(r.id)) this.jadiWarga(r); } this.ui.hasil(null); this.ronde(); }
  // langkah: 'abS' = batu a-b ke sisi S, '-' = lewat. Sisi dihitung dari cabang di meja, sama untuk semua
  sah(c) { const g = this.lg; if (g.menang) return false; if (c === '-') return !g.bisa().length; const b = /^[0-6][0-6][01]$/.test(c) && g.tg[g.gl].find((q) => q[0] === +c[0] && q[1] === +c[1]); return !!b && g.sisi(b).includes(+c[2]); }
  tambah(c) { if (!this.sah(c)) return false; const g = this.lg; if (c === '-') g.lewat(); else g.pasang(g.tg[g.gl].find((q) => q[0] === +c[0] && q[1] === +c[1]), +c[2]); this.J.push(c); return true; }
  jalanku(c) { if (this.lg.gl !== 0 || this.J.length !== this.nL || !this.tambah(c)) return false; if (this.A.tuan) this.siar(); else this.A.kirim('dj', { sd: this.mp.sd, n: this.J.length - 1, c }, this.mp.P[0]); this.krT = 0; return true; }
  siar(ke) { const d = { sd: this.mp.sd, J: this.J.join(',') }; if (ke) this.A.kirim('dl', d, ke); else this.A.semua('dl', d); }
  langkahMp(dt) {
    const g = this.gp; if (this.gil < 0 || g.menang) return; this.wt += dt; const c = this.J[this.nL], r = this.O[this.gil]; if (c !== undefined) { if (this.wt > this.jd) this.terap(c); return; }
    if (this.wt > 4 && (this.tT0m -= dt) < 0 && !this.A.tuan && this.gil) { this.tT0m = 4; this.A.kirim('dt', { sd: this.mp.sd }, this.mp.P[0]); } /* lama tidak ada kabar: tanya tuan meja */
    if (!r.k) { this.ui.waktu(WAKTU - this.wt); if (this.wt > WAKTU) { const b = g.pilih(1); this.jalanku(b ? this.sandi(b) : '-'); } return; } this.ui.waktu(null);
    if (this.A.tuan && this.wt > (r.id ? WAKTU + LEBIH : this.pk)) { const b = g.pilih(r.pt); if (this.tambah(b ? this.sandi(b) : '-')) this.siar(); }
  }
  sandi(b) { return `${b.q[0]}${b.q[1]}${b.s}`; }
  terap(c) { const g = this.gp, r = this.O[g.gl]; this.nL++; this.ui.waktu(null); if (c === '-') return this.lewat(r); const q = g.tg[g.gl].find((x) => x[0] === +c[0] && x[1] === +c[1]); if (!q || !g.sisi(q).includes(+c[2])) return this.pulih([...this.J]); this.main(r, q, +c[2]); }
  pesanAdu(d, id) {
    const mp = this.mp; if (!mp || d.sd !== mp.sd || !this.lg) return; const P = mp.P;
    if (d.a === 'dj' && this.A.tuan) { const k = this.O.findIndex((r) => r.id === id); if (d.n === this.J.length && this.lg.gl === k && typeof d.c === 'string' && this.tambah(d.c)) this.siar(); else this.siar(id); return; }
    if (d.a === 'dt' && this.A.tuan) return this.siar(id);
    if (d.a === 'dl' && id === P[0] && typeof d.J === 'string' && d.J.length < 400) { const L = d.J ? d.J.split(',') : [], n = Math.min(L.length, this.J.length); let i = 0; while (i < n && L[i] === this.J[i]) i++; if (i < n) return this.pulih(L); if (L.length < this.J.length) { if (this.J.length - L.length === 1 && this.lg && (this.krT = (this.krT || 0) + 1) < 4) this.A.kirim('dj', { sd: mp.sd, n: L.length, c: this.J[L.length] }, id); return; } for (; i < L.length; i++) if (!this.tambah(L[i])) return this.pulih(L); }
  }
  // daftarnya berbeda dari yang dipegang tuan meja (misalnya HP sempat tertidur): susun ulang mejanya tanpa gerak
  pulih(D) {
    this.gp = this.kartu(); this.lg = this.kartu(); this.lt = new Letak(P, L, 0.235, 0.2); this.J = []; for (const c of D) if (!this.tambah(c)) break; this.nL = this.J.length; this.f = 'main'; for (const r of this.O) { r.f = 'santai'; r.sisa = 7; r.J = null; r.T = this.gp.tg[r.k].map((q, j) => { const o = this.batu.cari(q); o.g = null; o.j = j; o.bl ??= false; o.p.copy(slot(r.k, j)); o.q.copy(berdiri(r.k, o.bl)); o.ktr = 1; return o; }); }
    for (const c of this.J) { const g = this.gp, r = this.O[g.gl]; if (c === '-') { g.lewat(); continue; } const q = g.tg[g.gl].find((x) => x[0] === +c[0] && x[1] === +c[1]), w = g.pasang(q, +c[2]), l = this.lt.tambah(w), o = this.batu.cari(q); r.sisa--; o.p.set(l.x, H + T / 2, l.z); o.q.copy(rebah(l.r + (w.q[0] === o.a ? 0 : PI))); o.ktr = 1; } this.giliran();
  }
  jadiWarga(r) { const G = this.G, q = r.q, op = KEND[q.t].opsi[(q.op || 0) % KEND[q.t].opsi.length]; r.id = null; r.tk?.hapus(); r.tk = new Tokoh(G, { org: op.org[0], tint: q.tint, x: r.x, z: r.z, yaw: r.yaw, lihat: 0 }); r.tk.kerja = (dt) => this.pose(r, dt); this.ui.namai(); }
  lawanPergi(id, nm) { const r = this.O?.find((q) => q.id === id); if (r) { this.jadiWarga(r); this.G.toast(`${this.nama(r.k)} menggantikan ${nm}.`, '', 3600); } if (this.A.tuan && this.lg) this.siar(); this.siapLagi(); }
  siapLagi() { this.ui.siap(); }
  // ---- jepitan jemuran di telinga ----
  pasangJepitan(r) { const b = r.k ? r.tk.b : this.G.rider; if (!b?.C) return; const w = WARNA[(r.jp + r.k) % 4], g = new Geo().s('white', w, 0.5); for (const s of [-1, 1]) g.push(0, 0, s * 0.004, 0, s * 0.13).box(0, -0.052, 0, 0.0095, 0.066, 0.0052).pop(); g.s('white', 0xb8bcc0, 0.3, 0.8).cyl([-0.006, -0.018, 0], [0.006, -0.018, 0], 0.0062, 0.0062, 9); const m = new THREE.Mesh(g.build(), this.G.mat); m.castShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData = { k: r.k, b, s: r.jp % 2 ? 1 : -1, n: r.jp > 2 ? 1 : 0 }; (this.jpt ||= []).push(m); this.G.sc.add(m); }
  jepitan() { for (const m of this.jpt || []) { const { b, s, n, k } = m.userData; if (!b.g?.parent && k) { m.visible = false; continue; } const i = b.C.ix.head, t = telinga(b.C, s); m.matrix.multiplyMatrices(b.m4[i], _m.compose(_v.set(t[0] + s * 0.002, t[1] + n * 0.02, t[2] - n * 0.006), Q().setFromEuler(new THREE.Euler(0.12, 0, s * 0.35)), ONE)).premultiply(b.g.matrixWorld); m.matrixWorldNeedsUpdate = true; m.visible = k > 0 || !this.mata; } }
  // ---- badan ----
  badan(dt) { return this.pose(this.O[0], dt); }
  dunia(k, x, y, z) { return keMeja(k, x, y, z).applyMatrix4(this.M); }
  arah(k, a, y = 0) { return kiri(k).multiplyScalar(S(a)).addScaledVector(maju(k), C(a)).setY(y).transformDirection(this.M); }
  pose(r, dt) {
    r.u += dt; const u = r.u, k = r.k, t = this.t + r.ph, kaki = (k ? r.tk.b : this.G.rider)?.kaki || 1, D = { dd: { hip: [0, 0.43 + 0.085 * kaki, -0.02], lentur: 0.32, kaki: [[-0.16, 0.082, 0.3], [0.16, 0.082, 0.34]], buka: 0.42, ft: 0, siku: 0.5 }, tn: [null, null] }; let Lb = 0.07, ag = 0.22, lk = 0.12 * S(t * 0.5), ka = [-0.21, H + 0.04, 0.32], ki = [0.225, H + 0.04, 0.33], tk = { id: 'r', k: 1, z: [0.25, -0.16, 0.95], y: [0, 1, 0.16], lemas: 1, lama: 0.38 }; const tl = { id: 'r', k: 1, z: [-0.3, -0.12, 0.93], y: [0.06, 1, 0.12], lemas: 1, lama: 0.4 }; let tL = tl;
    // melihat siapa yang sedang jalan
    const gl = this.gp?.gl ?? 0, dr = ((gl - k + 4) % 4); if (this.f === 'main' && dr) { lk = [0, -0.75, 0, 0.75][dr] * (0.55 + 0.3 * S(t * 0.8)); ag = 0.12; }
    if (r.f === 'pikir' || (!k && this.boleh && r.f === 'santai')) { const j = 3 + 2.4 * S(t * 1.1); ag = 0.46; lk = (3 - j) * -0.03; Lb = 0.12; if (k) { ka = [(3 - j) * JARAK - 0.02, H + 0.17, 0.29]; tk = { id: 'p', k: 1, z: [0.1, -0.35, 0.95], y: [0, 1, 0.35], lemas: 1, lama: 0.35 }; } }
    else if (r.f === 'susun') { const j = clamp(u / 0.15 - 2.6, 0, 6); ag = 0.42; Lb = 0.12; ka = [(3 - j) * JARAK - 0.03, H + 0.15, 0.3]; tk = { id: 's', k: 1, z: [0.15, -0.45, 0.9], y: [0, 1, 0.45], lemas: 1, lama: 0.3 }; ki = [(3 - j) * JARAK * 0.4 + 0.15, H + 0.07, 0.33]; if (u > 1.9) r.f = 'santai'; }
    else if (r.f === 'kocok') { const a = t * 5.4, w = smooth(0, 0.3, u) * smooth(1.8, 1.5, u); Lb = 0.1 + 0.32 * w; ag = 0.34; ka = [lerp(-0.2, -0.1 + 0.055 * C(a), w), H + 0.052, lerp(0.33, 0.565 + 0.05 * S(a), w)]; ki = [lerp(0.2, 0.1 + 0.055 * C(a + 2.4), w), H + 0.052, lerp(0.35, 0.575 + 0.05 * S(a + 2.4), w)]; tk = { id: 'c', k: 1, z: [0.18, -0.22, 0.95], y: [0, 1, 0.22], lama: 0.3 }; tL = { id: 'c', k: 1, z: [-0.18, -0.22, 0.95], y: [0, 1, 0.22], lama: 0.3 }; if (u > 1.85) r.f = 'santai'; }
    else if (r.f === 'ketuk') { const w = Math.max(0, S(clamp((u - 0.28) / 0.6) * 3 * PI)), b = Math.floor(clamp((u - 0.28) / 0.6) * 3 + 0.5); ka = [-0.17, H + 0.05 + 0.075 * w, 0.42]; tk = { id: 'k', k: 1, z: [0.15, -0.25, 0.95], y: [0, 1, 0.25], kepal: 1, lama: 0.24 }; ag = 0.26 + 0.05 * w; lk = 0; if (u > 0.3 && b > (r.n || 0) && b < 4) { r.n = b; this.tuk(0.35); } if (u > 1.15) r.f = 'santai'; }
    else if (r.f === 'menang') { const w = smooth(0, 0.35, u) * smooth(3.4, 2.9, u), q = S(u * 11) * 0.03 * w; Lb = lerp(0.07, -0.08, w); ag = lerp(0.2, -0.12, w); lk = 0.25 * S(u * 2.2); ka = [lerp(-0.2, -0.3, w), lerp(H + 0.05, 1.42, w) + q, lerp(0.33, 0.16, w)]; tk = w > 0.05 ? { id: 'm', k: 1, z: [-0.1, 0.95, 0.15], y: [-0.2, -0.1, -0.95], kepal: 1, lama: 0.35 } : tk; if (u > 3.4) r.f = 'santai'; }
    else if (r.f === 'kalah') { const w = smooth(0.2, 0.7, u) * smooth(4, 3.3, u); Lb = 0.07 + 0.14 * w; ag = 0.22 + 0.32 * w; lk = 0.26 * S(u * 5.2) * w; if (u > 4) r.f = 'santai'; }
    else if (r.f === 'tawa') { const w = smooth(0.1, 0.5, u) * smooth(3.2, 2.6, u); Lb = 0.07 - 0.12 * w + 0.022 * S(u * 17) * w; ag = 0.2 - 0.3 * w + 0.03 * S(u * 17) * w; lk = [0, -0.7, 0, 0.7][((this.kalah ?? 0) - k + 4) % 4] * 0.8; if (u > 3.2) r.f = 'santai'; }
    if (r.f === 'ambil') tk = this.ambil(r, u, D) || tk; if (r.J && r.f === 'ambil') { const q = r.J; Lb = q.L; ag = 0.4 - 0.12 * smooth(q.T[1], q.T[2], u); lk = clamp(q.x * -0.8, -0.4, 0.4) * -1; ka = [q.x - 0.03, q.y + 0.08, q.z - 0.1]; }
    const cp = r.f === 'ambil' ? 17 : 6; r.L = damp(r.L, Lb, cp, dt); r.ag = damp(r.ag, ag, 6, dt); r.lk = damp(r.lk, lk, 4.5, dt); r.ka ||= [...ka]; r.ki ||= [...ki]; for (let i = 0; i < 3; i++) { r.ka[i] = r.f === 'ketuk' || r.f === 'kocok' || r.f === 'ambil' ? damp(r.ka[i], ka[i], 22, dt) : damp(r.ka[i], ka[i], 9, dt); r.ki[i] = damp(r.ki[i], ki[i], r.f === 'kocok' ? 22 : 8, dt); }
    Object.assign(D.dd, { L: r.L + 0.008 * S(t * 1.6), angguk: r.ag - r.L * 0.5, look: r.lk, tangan: [r.ka, r.ki] }); D.tn = [tk, tL]; return D;
  }
  // mengambil satu batu dari deretnya, mengangkatnya, lalu menaruh atau membantingnya di ujung rangkaian
  ambil(r, u) {
    const q = r.J, o = r.o, k = r.k, [t0, t1, t2, t3, t4, t5] = q.T, A = q.A, Z = q.Z, yA = H + P - 0.013, G = this.G; let x, y, z, g, tb, e = 0;
    const ap = [lerp(A[0], Z[0], 0.45) - 0.03, H + 0.1 + q.h, lerp(A[2], Z[2], 0.4) - 0.04];
    if (u < t0) { const w = smooth(0, 1, clamp(u / t0)); x = A[0]; y = yA + 0.075 * (1 - w); z = A[2] - 0.004 * (1 - w); g = 0; tb = 0.034; }
    else if (u < t1) { const w = smooth(0, 1, (u - t0) / (t1 - t0)); x = A[0]; y = yA; z = A[2]; g = 0; tb = lerp(0.034, T, w); }
    else if (u < t2) { const w = smooth(0, 1, (u - t1) / (t2 - t1)), a = (1 - w) * (1 - w), b = 2 * w * (1 - w), c = w * w; x = A[0] * (a + b) + ap[0] * c; y = yA * a + (yA + 0.12) * b + ap[1] * c; z = A[2] * (a + b) + ap[2] * c; e = smooth(0.22, 0.95, w); g = q.g1 * e; tb = lerp(T, q.tb, smooth(0.3, 0.8, w)); }
    else if (u < t3) { const w = ((u - t2) / (t3 - t2)) ** (q.kr ? 1.8 : 1.3); x = lerp(ap[0], Z[0], smooth(0, 0.85, w)); z = lerp(ap[2], Z[2], smooth(0, 0.85, w)); y = lerp(ap[1], H + T + 0.001, w); e = 1; g = q.g1; tb = q.tb; }
    else { if (!q.bunyi) { q.bunyi = 1; this.tuk(q.kr ? 1 : 0.55); if (q.kr) this.gc = 1; o.p.copy(keMeja(k, Z[0], Z[1], Z[2])); o.q.copy(q.qz); o.ktr = 1; if (this.f === 'main') this.giliran(); } const w = smooth(0, 1, clamp((u - t4) / (t5 - t4))); x = Z[0]; z = Z[2] - 0.02 * w; y = H + T + 0.001 + 0.07 * w; g = q.g1; tb = Math.min(0.068, q.tb + 0.016 * smooth(t4 - 0.14, t4, u)); if (u > t4 + 0.16) { r.f = 'santai'; r.J.x = undefined; return null; } }
    if (u >= t1 && u < t3) { const c = keMeja(k, x, y, z); c.y -= lerp(P / 2 - 0.013, T / 2, e); o.p.copy(c); o.q.slerpQuaternions(q.q0, q.qz, e); o.ktr = 1; }
    q.x = x; q.y = y; q.z = z; q.L = lerp(0.12, clamp(0.12 + (Z[2] - 0.45) * 1.35, 0.12, 0.72), smooth(t1 + 0.1, t2 + 0.02, u) * (1 - 0.7 * smooth(t4, t5 + 0.15, u))); return { id: 'j', jp: { c: this.dunia(k, x, y, z), g: this.arah(k, g), y: UP, t: tb }, el: [-0.7, -0.6, -0.3], lama: 0.3 };
  }
  tuk(k) { const A = this.G.audio; A.derau({ f: 2600, f2: 900, q: 0.9, d: 0.035, v: 0.24 * k, a: 0.001 }); A.blip(1250 + R() * 260, 0.03, 0.12 * k, 'triangle', 620); A.blip(190, 0.09, 0.2 * k * k, 'sine', 110); }
  // ---- kamera: mata pemain sendiri. Saat gilirannya, menunduk ke meja; saat yang lain jalan, sedikit terangkat ----
  kamera(dt, c) {
    const G = this.G, pot = G.pot, sen = this.boleh || (this.f === 'main' && this.O[0].f === 'ambil'), hs = this.f === 'buka' && this.sd; this.cv = damp(this.cv, sen ? 1 : hs ? -0.6 : 0, 2.4, dt); this.gc = damp(this.gc, 0, 9, dt); const v = this.cv, w = Math.max(0, v), m = Math.max(0, -v), W = (x, y, z) => V(x, y, z).applyMatrix4(this.M), gy = 0.006 * this.gc * S(this.t * 70);
    const Pm = pot ? W(0, H + 0.74 + 0.04 * w, 0.66 - 0.06 * w) : W(0, H + 0.56 - 0.06 * w, 0.72 - 0.26 * w), Tm = pot ? W(0, H + 0.02 + 0.3 * m, 0.02 - 0.05 * (1 - w) - 0.5 * m) : W(0, H + 0.07 - 0.07 * w + 0.32 * m, -0.12 + 0.2 * w - 0.4 * m); { const j = 0.55 * Math.max(0, S(this.O[0].L || 0) - 0.12); /* kepala ikut maju saat badannya condong */ Pm.addScaledVector(maju(0).transformDirection(this.M), j); Pm.y -= j * 0.2; } Pm.y += gy; this.bidikan(dt, c, Pm, Tm, pot ? 70 : 50 - 4 * w, 8); this.mata = this.kw > 0.4; if (this.mata) { c.near = 0.04; c.updateProjectionMatrix(); G.rider.fp(true); }
  }
  // malam: cahaya petromaks di atas meja, memakai lampu sorot sepeda yang sedang diparkir
  lampu(s, nt) { if (nt < 0.02) return; s.intensity = nt * (4.4 + 0.3 * S(this.t * 13) + 0.2 * S(this.t * 31)); s.angle = 1.05; s.position.copy(V(-0.1, H + 1.3, -0.14).applyMatrix4(this.M)); s.target.position.copy(V(0, H, 0.02).applyMatrix4(this.M)); s.target.updateMatrixWorld(); }
  // ---- tombol ----
  tekan(v) { this.nT = (this.nT || 0) + 1; if (v) this.ui.oke(); }
  tuts(k) { if (/^Digit[1-7]$/.test(k)) this.ui.pilihKe(+k[5] - 1); else if (k === 'ArrowLeft' || k === 'KeyA') this.ui.geser(-1); else if (k === 'ArrowRight' || k === 'KeyD') this.ui.geser(1); }
  tombol(tekan) { if (tekan(14)) this.ui.geser(-1); if (tekan(15)) this.ui.geser(1); }
}
const BALIK = Q().setFromAxisAngle(V(1, 0, 0), PI), WARNA = [0x2f80d0, 0xe0453a, 0x3aa85a, 0xf0b428];
// daun telinga bagian bawah pada sikap asli rangkanya
const TL = new WeakMap(); function telinga(C0, s) { let t = TL.get(C0); if (!t) { const h = C0.R.head; t = [0.085, h.y + 0.019, h.z - 0.008]; TL.set(C0, t); } return [s * t[0], t[1], t[2]]; }
