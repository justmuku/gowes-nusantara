// Penutup kepala yang dibentuk langsung di kepala pemain: peci, blangkon, udeng, deta, caping, topi rimba, kupluk, bandana, dan topi terbalik.
// Semuanya memakai tabel jari-jari tengkorak (topi.json), jadi pas di kepala siapa pun. Di sini juga motif untuk helm dan topi.
// Koordinat motif = bentangan dari ubun-ubun: u ke kiri pemain, v ke depan, dalam meter. Karena berpusat di puncak, tidak ada sambungan.
import * as THREE from 'three';
import { TOPI } from './karakter.js';
import { TEPI, jari, warnai, topi, HELM } from './topi.js';
import { gambarMotif } from './desain.js';
import { terang } from '../gfx/material.js';
const PI = Math.PI, H2 = PI / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, gs = (x, l) => Math.exp(-((x / l) ** 2)), lip = (th) => { let t = th % (2 * PI); if (t > PI) t -= 2 * PI; if (t < -PI) t += 2 * PI; return t; };
const blk = (th) => sm(0.35, 1, -Math.cos(th)), spg = (th) => 0.1 * gs(Math.abs(Math.sin(th)) - 1, 0.25);
// n: nama, w1/w2: warna bawaan, m: motif bawaan, sk: ukuran motif, r: kekasaran
export const TUTUP = {
  peci: { n: 'Peci', w1: '#17161a', w2: '#c9a24a', m: 'asli', r: 0.98 },
  blangkon: { n: 'Blangkon', w1: '#33200f', w2: '#dcb67c', m: 'parang', sk: 0.5, r: 0.9 },
  udeng: { n: 'Udeng', w1: '#f1ede2', w2: '#c79a3a', m: 'asli', sk: 0.5, r: 0.9 },
  deta: { n: 'Deta', w1: '#1b1518', w2: '#d9a93c', m: 'tenun', sk: 0.5, r: 0.88 },
  caping: { n: 'Caping', w1: '#dcbc7e', w2: '#8a5f34', m: 'anyam', sk: 1, r: 0.8 },
  rimba: { n: 'Topi rimba', w1: '#6a6a48', w2: '#4a4a34', m: 'asli', sk: 0.8, r: 0.95 },
  kupluk: { n: 'Kupluk', w1: '#8a2f2a', w2: '#efe6d4', m: 'rajut', sk: 1, r: 0.98 },
  bandana: { n: 'Bandana', w1: '#b8322a', w2: '#f4efe4', m: 'polka', sk: 0.42, r: 0.95 },
  terbalik: { n: 'Topi terbalik', topi: 1 },
};
Object.assign(TEPI, { peci: (th) => 0.2 + 0.05 * Math.cos(th) - 0.06 * blk(th), blangkon: (th) => 0.2 + 0.07 * Math.cos(th) - 0.36 * blk(th) - spg(th) * 0.5, udeng: (th) => 0.2 + 0.07 * Math.cos(th) - 0.2 * blk(th), deta: (th) => 0.2 + 0.07 * Math.cos(th) - 0.2 * blk(th), caping: () => 0.5, rimba: (th) => 0.19 + 0.05 * Math.cos(th) - 0.06 * blk(th), kupluk: (th) => 0.1 + 0.1 * Math.cos(th) - 0.2 * blk(th) - spg(th) * 1.2, bandana: (th) => 0.2 + 0.08 * Math.cos(th) - 0.36 * blk(th) - spg(th) * 0.4, terbalik: (th) => 0.18 + 0.05 * Math.cos(th) });
// ---- perakit jala ----
export class Jala {
  constructor() { this.V = []; this.Z = []; this.A = []; this.U = []; this.I = []; }
  t(p, zn, ao, u, v) { this.V.push(p[0], p[1], p[2]); this.Z.push(zn); this.A.push(ao); this.U.push(u, v); return this.Z.length - 1; }
  // cincin-cincin tertutup: f(sudut, baris) -> [titik, zona, bayangan]; kutub: titik puncak. Bentangan motif dihitung dari puncak ke tepi
  cincin(nt, B, f, kutub) {
    const o = this.Z.length, L = []; for (let j = 0; j < B; j++) for (let i = 0; i < nt; i++) L.push(f(i / nt * 2 * PI, j, i)); const S = new Float32Array(nt * B); for (let i = 0; i < nt; i++) { let s = kutub ? Math.hypot(...L[(B - 1) * nt + i][0].map((c, k) => c - kutub[0][k])) : 0.05; for (let j = B - 1; j >= 0; j--) { S[j * nt + i] = s; if (j) s += Math.hypot(...L[j * nt + i][0].map((c, k) => c - L[(j - 1) * nt + i][0][k])); } }
    L.forEach(([p, z, a], n) => { const th = (n % nt) / nt * 2 * PI; this.t(p, z, a, S[n] * Math.sin(th), S[n] * Math.cos(th)); }); for (let j = 0; j < B - 1; j++) for (let i = 0; i < nt; i++) { const i2 = (i + 1) % nt, a = o + j * nt + i, b = o + j * nt + i2; this.I.push(a, b, a + nt, b, b + nt, a + nt); }
    if (kutub) { const k = this.t(kutub[0], kutub[1], kutub[2], 0, 0); for (let i = 0; i < nt; i++) this.I.push(o + (B - 1) * nt + i, o + (B - 1) * nt + (i + 1) % nt, k); } return this;
  }
  // lembaran bebas nu x nv: f(u, v) -> [titik, zona, bayangan, um, vm]
  lembar(nu, nv, f) { const o = this.Z.length; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) this.t(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i; this.I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } return this; }
  // gumpalan: pusat, tiga sumbu, zona
  gumpal(c, X, Y, Zz, zn, n = 14, f) { return this.lembar(n, Math.round(n * 0.7), (u, v) => { const a = u * 2 * PI, b = (v - 0.5) * PI, k = f ? f(a, b) : 1, x = Math.cos(b) * Math.sin(a) * k, y = Math.sin(b) * k, z = Math.cos(b) * Math.cos(a) * k; return [[0, 1, 2].map((q) => c[q] + X[q] * x + Y[q] * y + Zz[q] * z), zn, 150 + 90 * sm(-0.8, 0.6, y), x * 0.05, y * 0.05 + 0.1]; }); }
  // pita sepanjang garis: P titik, lebar W(t), arah lebar A(t)
  pita(P, W, A, zn, ns = 2) { const n = P.length - 1; return this.lembar(ns, n, (u, v) => { const i = Math.round(v * n), w = W(v), a = A(v); return [[0, 1, 2].map((q) => P[i][q] + a[q] * w * (u - 0.5)), zn, 225, (u - 0.5) * w, v * 0.12]; }); }
  jadi() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.V, 3)); g.setIndex(this.I); g.computeVertexNormals(); g.setAttribute('zn', new THREE.BufferAttribute(new Uint8Array(this.Z), 1)); g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(this.A.map((a) => Math.max(0, Math.min(255, a)))), 1)); g.setAttribute('um', new THREE.Float32BufferAttribute(this.U, 2)); return g; }
}
// kepala seorang tokoh: titik di arah (th, ph) setebal t dari kulit, dan lebar mendatar tengkorak di ketinggian tertentu
function kepala(id) {
  const C = TOPI.meta.kepala[id].c, p = (th, ph, t = 0) => { const r = jari(id, th, ph) + t; return [C[0] + r * Math.cos(ph) * Math.sin(th), C[1] + r * Math.sin(ph), C[2] + r * Math.cos(ph) * Math.cos(th)]; };
  const datar = (th, y) => { let m = 0; for (let ph = -0.6; ph < 1.5; ph += 0.04) { const r = jari(id, th, ph); if (C[1] + r * Math.sin(ph) >= y - 0.002) m = Math.max(m, r * Math.cos(ph)); } return m; }, ujung = C[1] + jari(id, 0, H2 - 0.01), arah = (th) => [Math.sin(th), 0, Math.cos(th)];
  return { C, p, datar, ujung, arah, id };
}
// kain yang membungkus kepala dari tepi e(th) sampai ubun-ubun; T(th, ph, s) tebalnya, a(th, ph, s) bayangannya
const bungkus = (J, K, e, T, a = () => 235, zn = 0, nt = 72, np = 26) => J.cincin(nt, np + 1, (th, j) => { const e0 = e(th); if (!j) return [K.p(th, e0 + 0.006, 0.001), zn, 90]; const s = (j - 1) / np, ph = e0 + (H2 - 0.03 - e0) * s; return [K.p(th, ph, T(th, ph, s)), typeof zn === 'function' ? zn(th, ph, s) : zn, a(th, ph, s)]; }, [K.p(0, H2, T(0, H2, 1)), typeof zn === 'function' ? zn(0, H2, 1) : zn, 235]);
const BUAT = {
  // songkok: dinding hampir tegak, atasnya datar dengan lipatan di tengah
  peci(K) {
    const J = new Jala(), nt = 72, y0 = (th) => K.C[1] + 0.022 + 0.006 * Math.cos(th) - 0.007 * blk(th), yt = K.ujung + 0.021, D = Array.from({ length: nt }, (_, i) => K.datar(i / nt * 2 * PI, y0(i / nt * 2 * PI)) + 0.0085); for (let k = 0; k < 3; k++) for (let i = 0, L = D.slice(); i < nt; i++) D[i] = (L[(i + nt - 1) % nt] + L[i] * 2 + L[(i + 1) % nt]) / 4 + 0.0004;
    const B = [[0, 0, -0.006], [0, 0.0], [0, 0.3], [0, 0.6], [0, 0.85], [0, 0.95], [0.0015, 0.985], [0.004, 1], [0.014, 1], [0.03, 1], [0.05, 1], [0.068, 1]]; const atas = (x) => -0.0075 * gs(x, 0.012) + 0.002 * gs(Math.abs(x) - 0.03, 0.02);
    J.cincin(nt, B.length, (th, j, i) => { const [m, t, d = 0] = B[j], a = y0(th), y = a + (yt - a) * t, r = (D[i] + d) * (1 - 0.075 * t) * (j > 6 ? 1 - m / 0.0785 * 0.92 : 1), x = Math.sin(th) * r; return [[K.C[0] + x, y + (j > 7 ? atas(x) * sm(0.004, 0.03, m) : 0), K.C[2] + Math.cos(th) * r], 0, j === 0 ? 70 : j > 7 ? 245 - 110 * gs(x, 0.006) * sm(0.01, 0.03, m) : 200 + 40 * t]; }, [[K.C[0], yt + atas(0), K.C[2]], 0, 150]); return J.jadi();
  },
  // blangkon Yogyakarta: wiron berlapis dari dahi ke samping, mondolan di belakang
  blangkon(K) {
    const J = new Jala(), e = TEPI.blangkon, u = 0.0125, q = (th, ph) => (ph - e(th)) * 0.098 + 0.03 * Math.min(1.25, Math.abs(lip(th))) * (1 - blk(th)) , W = (th, ph) => { const k = q(th, ph), n = k / u, kuat = sm(4.9, 4.2, n) * (1 - 0.75 * blk(th)); return [n - Math.floor(n), kuat]; };
    bungkus(J, K, e, (th, ph, s) => { const [f, k] = W(th, ph); return 0.0066 + 0.0052 * (1 - f) * k + 0.0045 * gs(ph - 1.15, 0.35) * (0.4 + 0.6 * blk(th)); }, (th, ph, s) => { const [f, k] = W(th, ph); return 245 - k * 175 * sm(0.6, 0.98, f) - 60 * sm(0.05, 0, s); }, 0, 120, 58);
    { const a = K.p(PI, e(PI) + 0.2, 0.016), y = [0, 0.028, 0.003]; J.gumpal(a, [0.031, 0, 0], y, [0, 0.004, -0.024], 0, 20, (A, b) => 1 + 0.018 * Math.cos(A * 9) * sm(-0.2, 0.9, Math.sin(b))); J.gumpal([a[0], a[1] + 0.022, a[2] + 0.004], [0.036, 0, 0], [0, 0.009, 0], [0, 0, -0.017], 0, 16); }
    return J.jadi();
  },
  // udeng Bali: kain dililit, sisi kanan lebih tinggi, simpul dan ujung kain tegak di dahi
  udeng(K) {
    const J = new Jala(), e = TEPI.udeng, nt = 96, h = (th) => { const t = lip(th); return 0.05 + 0.046 * gs(t + 0.75, 0.6) + 0.024 * gs(t - 0.7, 0.5) - 0.01 * gs(t, 0.22) - 0.006 * blk(th); }, tr = (th) => K.p(th, e(th), 0.006), np = 13;
    bungkus(J, K, (th) => 0.34 - 0.24 * blk(th), (th, ph, s) => 0.0065 + 0.012 * sm(0.3, 1, s), (th, ph, s) => 120 + 110 * s, 0, 48, 10);
    const D = (th, j, dalam) => { const a = tr(th), H = h(th), s = Math.min(1, Math.max(0, (j - 1) / (np - 2))), y = a[1] + H * s, r0 = Math.max(Math.hypot(a[0] - K.C[0], a[2] - K.C[2]), K.datar(th, y) + 0.007) + 0.006 * s * s * (1 - blk(th)) + 0.0032 * (1 - ((s * 4 + 0.5 * Math.sin(th)) % 1 + 1) % 1) * (1 - s), r = r0 - (dalam ? 0.0035 : 0); return [K.C[0] + Math.sin(th) * r, y - (dalam && s === 1 ? 0.0005 : 0), K.C[2] + Math.cos(th) * r]; };
    J.cincin(nt, np + 5, (th, j) => { if (!j) return [K.p(th, e(th) + 0.006, 0.001), 0, 90]; const dl = j > np - 1, k = dl ? np - 1 - (j - np + 1) * 2 : j, s = (k - 1) / (np - 2), l = ((s * 4 + 0.5 * Math.sin(th)) % 1 + 1) % 1; return [D(th, Math.max(1, k), dl), !dl && s > 0.86 ? 1 : 0, dl ? 170 - 60 * (1 - s) : 244 - 120 * sm(0.72, 1, l) * (s < 0.8 ? 1 : 0)]; });
    const d = K.p(0, e(0) + 0.2, 0.016); J.gumpal([d[0], d[1], d[2]], [0.019, 0.002, 0], [-0.002, 0.014, 0], [0, 0, 0.012], 1, 14, (a, b) => 1 + 0.06 * Math.cos(a * 6)); const daun = (x, H, W, mir, bk) => J.lembar(8, 12, (u, v) => { const w = W * Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.84)) ** 0.7 * (1 - v * 0.25), s = (u - 0.5) * 2; return [[d[0] + x + mir * v + s * w, d[1] + 0.004 + H * v, d[2] - 0.004 + 0.011 * (1 - s * s) + bk * v * v], Math.abs(s) > 0.72 || v > 0.9 ? 1 : 0, 235 - 70 * (1 - v) * 0.6, s * w, v * H]; }); daun(-0.007, 0.088, 0.023, -0.014, -0.004); daun(0.009, 0.06, 0.018, 0.024, 0.002); return J.jadi();
  },
  // deta Minang: kain dilipat berundak di dahi, satu ujungnya meruncing ke atas
  deta(K) {
    const J = new Jala(), e = TEPI.deta, nt = 112, np = 34, n = 5, h = (th) => { const t = lip(th); return 0.057 + 0.006 * Math.cos(th) + 0.044 * Math.max(0, 1 - Math.abs(t - 0.95) / 0.5) ** 1.35; };
    bungkus(J, K, (th) => 0.34 - 0.24 * blk(th), (th, ph, s) => 0.0065 + 0.008 * sm(0.3, 1, s), (th, ph, s) => 120 + 110 * s, 0, 48, 10);
    J.cincin(nt, np + 6, (th, j) => { if (!j) return [K.p(th, e(th) + 0.006, 0.001), 0, 80]; const dl = j > np - 1, s = dl ? 1 - (j - np + 1) / 9 : (j - 1) / (np - 2), a = K.p(th, e(th), 0.006), k = (s * n + 0.1 * Math.sin(th * 3)) % 1, und = 0.0038 * (1 - k) * (1 - 0.5 * blk(th)), y = a[1] + h(th) * s, r = Math.max(Math.hypot(a[0] - K.C[0], a[2] - K.C[2]), K.datar(th, y) + 0.007) + und + 0.005 * s - (dl ? 0.006 : 0); return [[K.C[0] + Math.sin(th) * r, y, K.C[2] + Math.cos(th) * r], !dl && s > 0.945 ? 1 : 0, dl ? 150 * s : 240 - 130 * sm(0.74, 0.99, k)]; });
    return J.jadi();
  },
  // caping bambu: kerucut lebar, tepinya dijahit
  caping(K) {
    const J = new Jala(), R = 0.212, H = 0.122, nt = 64; let y0 = 0; for (let t = 0; t < 6.28; t += 0.2) for (let ph = 0; ph < 1.55; ph += 0.05) { const p = K.p(t, ph, 0.008), r = Math.hypot(p[0] - K.C[0], p[2] - K.C[2]); y0 = Math.max(y0, p[1] + H * r / R); } const T = (th, r, d = 0) => { const q = r / R, y = y0 + 0.004 - H * q ** 1.04 - d; return [K.C[0] + Math.sin(th) * r, y + Math.cos(th) * r * 0.055, K.C[2] - 0.006 + Math.cos(th) * r]; };
    J.cincin(nt, 14, (th, j) => { const r = R * (1 - j / 14); return [T(th, r), 0, 250 - 25 * (j === 0 ? 1 : 0)]; }, [T(0, 0.0005), 0, 200]); J.cincin(nt, 9, (th, j) => { const r = R * (1 - j / 12) - 0.001; return [T(th, r, 0.0035), 0, 190 - 100 * j / 9]; });
    J.cincin(nt, 7, (th, j) => { const a = j / 6 * 2 * PI, p = T(th, R + 0.0035 * Math.cos(a), 0.0018 + 0.0035 * Math.sin(a)); return [p, 1, 215]; }); J.cincin(24, 4, (th, j) => [T(th, 0.02 - j * 0.0055, -0.002 - j * 0.0008), 1, 225], [T(0, 0.0003, -0.0055), 1, 235]);
    J.cincin(40, 3, (th, j) => { const p = K.p(th, 0.55 + j * 0.1, 0.007); return [p, 1, 120]; }); return J.jadi();
  },
  // topi rimba: tempurung bulat, pita, pinggiran lebar yang melengkung turun
  rimba(K) {
    const J = new Jala(), e = TEPI.rimba, nt = 80, yt = K.ujung + 0.012, D = Array.from({ length: nt }, (_, i) => { const t = i / nt * 2 * PI, a = K.p(t, e(t)); return Math.max(Math.hypot(a[0] - K.C[0], a[2] - K.C[2]), K.datar(t, a[1])) + 0.0075; }); for (let k = 0; k < 4; k++) for (let i = 0, L = D.slice(); i < nt; i++) D[i] = Math.max(L[i], (L[(i + nt - 1) % nt] + L[i] * 2 + L[(i + 1) % nt]) / 4);
    const y0 = (th) => K.p(th, e(th))[1], B = [0, 0.02, 0.1, 0.26, 0.27, 0.45, 0.65, 0.8, 0.9, 0.96, 1, 1, 1, 1, 1]; J.cincin(nt, B.length, (th, j, i) => { const t = B[j], a = y0(th), dt = j > 9 ? (j - 9) / 6 : 0, r = (D[i] * (1 - 0.13 * t ** 1.8 - 0.09 * sm(0.8, 1, t)) + (j > 0 && j < 4 ? 0.0022 : 0)) * (1 - dt * 0.98), y = a + (yt - a) * t + 0.002 * dt; return [[K.C[0] + Math.sin(th) * r, y, K.C[2] + Math.cos(th) * r], j > 0 && j < 4 ? 1 : 0, j < 2 ? 150 : 238 - 40 * gs(t - 0.3, 0.04)]; }, [[K.C[0], yt + 0.002, K.C[2]], 0, 240]);
    for (const b of [0, 1]) J.cincin(nt, 9, (th, j, i) => { const q = j / 8, w = 0.064, t = lip(th), r = D[i] + w * (b ? 1 - q : 1 - q) - (b && !j ? 0.0004 : 0), f = 1 - q, y = y0(th) + 0.002 - (b ? 0.0022 : 0) - f ** 1.35 * (0.019 + 0.006 * Math.sin(t * 3 + 0.6) + 0.007 * blk(th) - 0.004 * gs(t, 0.6)); return [[K.C[0] + Math.sin(th) * r, y, K.C[2] + Math.cos(th) * r], 0, b ? 130 : 238 - 80 * sm(0.75, 1, q)]; });
    return J.jadi();
  },
  // kupluk rajut dengan lipatan tebal di tepi
  kupluk(K) { const J = new Jala(), e = TEPI.kupluk, L = 0.4; bungkus(J, K, e, (th, ph, s) => { const d = ph - e(th); return 0.0085 + 0.0055 * sm(0, 0.05, d) * sm(L, L - 0.05, d) + 0.018 * gs(ph - 1.45, 0.4) * (0.55 + 0.45 * blk(th)) + 0.0035 * Math.sin(th * 3 + ph * 4) * sm(0.7, 1, ph) * sm(1.35, 1.1, ph); }, (th, ph) => { const d = ph - e(th); return 240 - 95 * gs(d - L - 0.02, 0.035); }, 0, 84, 40); return J.jadi(); },
  // bandana diikat di belakang
  bandana(K) {
    const J = new Jala(), e = TEPI.bandana; bungkus(J, K, e, (th, ph, s) => 0.0058 + 0.0014 * Math.sin(ph * 14 + Math.cos(th) * 5) * blk(th) + 0.0016 * sm(0.07, 0, ph - e(th)), (th, ph, s) => 238 - 45 * blk(th) * (0.5 + 0.5 * Math.sin(ph * 14 + Math.cos(th) * 5 + 1.6)) * sm(1.2, 0.4, ph), 0, 84, 30);
    const a = K.p(PI, e(PI) + 0.06, 0.012); J.gumpal(a, [0.017, 0, 0], [0, 0.0125, 0], [0, 0, -0.012], 0, 14, (A) => 1 + 0.07 * Math.cos(A * 5)); for (const s of [1, -1]) { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [a[0] + s * (0.006 + 0.034 * t ** 0.8), a[1] - 0.003 - 0.1 * t ** 1.25 + 0.012 * Math.sin(t * 3), a[2] - 0.006 - 0.016 * Math.sin(t * 2.4)]; }); J.pita(P, (t) => 0.014 + 0.03 * sm(0, 0.7, t) * sm(1.25, 0.8, t), (t) => { const q = 0.5 * s + t * 0.4 * s; return [Math.cos(q), Math.sin(q) * 0.5, 0.35 * Math.sin(t * 5)]; }, 0, 4); } return J.jadi();
  },
};
// topi biasa yang lidahnya di belakang: tiap titik diputar setengah lingkaran dan tetap sejauh semula dari kulit kepala
function balik(g, K) { const q = g.clone(), P = q.attributes.position, C = K.C; for (let i = 0; i < P.count; i++) { const x = P.getX(i) - C[0], y = P.getY(i) - C[1], z = P.getZ(i) - C[2], r = Math.hypot(x, y, z), th = Math.atan2(x, z), ph = Math.asin(y / r), t2 = th + PI, p2 = ph + 0.17 * Math.cos(t2) * sm(1.35, 0.3, ph) + 0.03 * sm(1.3, 0.3, ph), r2 = jari(K.id, t2, p2) + Math.max(0.004, r - jari(K.id, th, ph)); P.setXYZ(i, C[0] + r2 * Math.cos(p2) * Math.sin(t2), C[1] + r2 * Math.sin(p2), C[2] + r2 * Math.cos(p2) * Math.cos(t2)); } q.deleteAttribute('normal'); q.computeVertexNormals(); return q; }
const JADI = new Map(), bentuk = (n, id, geo) => { const k = n + id; let g = JADI.get(k); if (!g) { const K = kepala(id); g = n === 'terbalik' ? balik(geo.topi, K) : BUAT[n](K); JADI.set(k, g); } return g; };
// ---- motif ----
export const MOTIF_H = { asli: 'Polos', garis: 'Garis balap', belah: 'Belah dua', gradasi: 'Gradasi', api: 'Api', bintang: 'Bintang', karbon: 'Karbon', loreng: 'Loreng', pecah: 'Pecahan kaca', ciprat: 'Cipratan cat', catur: 'Kotak balap', polka: 'Bintik', kontur: 'Garis gunung', kamboja: 'Kamboja', kawung: 'Kawung', parang: 'Parang', mega: 'Mega mendung', tenun: 'Tenun' };
export const MOTIF_T = { asli: 'Polos', kawung: 'Kawung', parang: 'Parang', mega: 'Mega mendung', tenun: 'Tenun', kamboja: 'Kamboja', flanel: 'Kotak-kotak', polka: 'Bintik', loreng: 'Loreng', kontur: 'Garis gunung' };
export const W = 0.52;
const campur = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(), acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const KHUSUS = {
  polosM() {}, /* kain tas: anyaman tebal yang halus */ kordura(c, a) { const g = campur(a, '#000', 0.03), t = campur(a, '#fff', 0.012), u = 0.003, R = acak(9); for (let j = -87; j < 88; j++) for (let i = -87; i < 88; i++) if (R() < 0.5) { c.fillStyle = R() < 0.5 ? g : t; c.fillRect(i * u, j * u, u, u); } }, garisM(c, a, b, d) { c.fillStyle = b; c.fillRect(-W / 2, 0.028, W, 0.012); c.fillRect(-W / 2, -0.034, W, 0.012); c.fillStyle = d; c.fillRect(-W / 2, 0.0235, W, 0.0022); c.fillRect(-W / 2, -0.0195, W, 0.0022); },
  garis(c, a, b, d) { c.fillStyle = b; for (const x of [-0.022, 0.022]) c.fillRect(x - 0.0125, -W / 2, 0.025, W); c.fillStyle = d; for (const x of [-0.0385, 0.0385]) c.fillRect(x - 0.0014, -W / 2, 0.0028, W); },
  belah(c, a, b, d) { c.fillStyle = b; c.fillRect(0, -W / 2, W / 2, W); c.fillStyle = d; c.fillRect(-0.0028, -W / 2, 0.0056, W); },
  gradasi(c, a, b) { const g = c.createLinearGradient(0, 0.14, 0, -0.17); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-W / 2, -W / 2, W, W); },
  // lidah api dari dahi ke belakang, dua lapis
  api(c, a, b, d) { const L = [[-0.2, -0.05], [-0.15, -0.1], [-0.105, -0.03], [-0.062, -0.125], [-0.024, -0.05], [0.014, -0.15], [0.052, -0.055], [0.094, -0.12], [0.14, -0.02], [0.18, -0.09], [0.22, -0.04]]; for (const [w, k, o] of [[b, 1, 0], [campur(b, d, 0.62), 0.62, 0.05]]) { c.fillStyle = w; c.beginPath(); c.moveTo(-W / 2, W / 2); c.lineTo(-W / 2, 0.06 + o); let px = -0.23; for (const [x, y] of L) { const t = 0.075 + o - (0.075 - y) * k; c.bezierCurveTo(px + 0.004, 0.02 + o, x - 0.012, t + 0.06, x + 0.006, t); c.bezierCurveTo(x + 0.002, t + 0.05, x + 0.02, 0.055 + o, x + 0.022, 0.075 + o); px = x + 0.022; } c.lineTo(W / 2, W / 2); c.closePath(); c.fill(); } },
  bintang(c, a, b, d) { const R = acak(77), Q = []; for (let k = 0; k < 900 && Q.length < 60; k++) { const x = (R() - 0.5) * W, y = (R() - 0.5) * W, r = 0.009 + R() * 0.013; if (Q.every((q) => Math.hypot(q[0] - x, q[1] - y) > (q[2] + r) * 1.55)) Q.push([x, y, r, R() * 6.28]); } Q.forEach(([x, y, r, g], i) => { c.fillStyle = i % 4 ? b : d; c.beginPath(); for (let k = 0; k < 10; k++) { const t = g + k * PI / 5, q = k & 1 ? r * 0.42 : r; c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } c.closePath(); c.fill(); }); },
  karbon(c, a) { const u = 0.0062, g = campur(a, '#000', 0.34), t = campur(a, '#fff', 0.05); for (let j = -42; j < 42; j++) for (let i = -42; i < 42; i++) { c.fillStyle = (i + j) & 1 ? g : t; c.fillRect(i * u, j * u, u * 1.05, u * 1.05); c.fillStyle = 'rgba(0,0,0,.22)'; (i + j) & 1 ? c.fillRect(i * u, j * u, u, u * 0.22) : c.fillRect(i * u, j * u, u * 0.22, u); } },
  // anyaman bambu: bilah melingkar menyilang jari-jari, serat halus di tiap bilah
  anyam(c, a, b) { const R = acak(5), n = 72; for (let k = 0; k < 40; k++) { const r0 = k * 0.0066, r1 = r0 + 0.0066; for (let i = 0; i < n; i++) { const t0 = i / n * 2 * PI, t1 = (i + 1) / n * 2 * PI, s = (i + k) & 1; c.fillStyle = campur(a, s ? '#fff4d6' : b, s ? R() * 0.22 : 0.12 + R() * 0.2); c.beginPath(); c.arc(0, 0, r1, t0, t1 + 0.004); c.arc(0, 0, r0, t1 + 0.004, t0, true); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,42,16,.38)'; c.lineWidth = 0.0006; c.beginPath(); if (s) { c.arc(0, 0, r1, t0, t1); } else { c.moveTo(Math.cos(t0) * r0, Math.sin(t0) * r0); c.lineTo(Math.cos(t0) * r1, Math.sin(t0) * r1); } c.stroke(); } } },
  // rajutan: baris-baris tusuk berbentuk V mengikuti jari-jari
  rajut(c, a, b) { c.fillStyle = b; for (const [r, w] of [[0.112, 0.011], [0.094, 0.004]]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.arc(0, 0, r - w, 7, 0, true); c.fill(); } const n = 110; for (let i = 0; i < n; i++) { const th = i / n * 2 * PI; c.save(); c.rotate(th); for (let r = 0.012; r < 0.26; r += 0.0056) { const w = Math.min(0.0062, r * 2 * PI / n * 0.5); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 0.0019; c.beginPath(); c.moveTo(-w, r + 0.0032); c.lineTo(0, r); c.lineTo(w, r + 0.0032); c.stroke(); } c.strokeStyle = 'rgba(0,0,0,.34)'; c.lineWidth = 0.0011; c.beginPath(); c.moveTo(0.0, 0.012); c.lineTo(0, 0.26); c.stroke(); c.restore(); } },
};
const LEMBAR = new Map();
export function lembar(m, a, b, sk, kecil) {
  const k = [m, a, b, sk, kecil ? 1 : 0].join(); let q = LEMBAR.get(k);
  if (!q) { const n = kecil ? 384 : 768, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), u = n / W, d = '#f4efe2'; c.fillStyle = a; c.fillRect(0, 0, n, n); c.setTransform(u, 0, 0, u, n / 2, n / 2); if (KHUSUS[m]) KHUSUS[m](c, a, b, d); else { const L = W / sk; c.scale(sk, sk); c.translate(0, -L / 2); gambarMotif(m, c, { t: 'badan', b: 0, k: 0, x0: -L / 2, x1: L / 2, y0: 0, y1: L, w: L, h: L }, a, b, m === 'mega' ? campur(b, '#fff', 0.42) : d); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; LEMBAR.set(k, (q = { tex: t, n: 0 })); }
  q.n++; let ok = 1; return { tex: q.tex, lepas: () => { if (ok) { ok = 0; if (!--q.n) { q.tex.dispose(); LEMBAR.delete(k); } } } };
}
// bahan zona + lembar motif untuk zona 0
export function bahanMotif(l) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 1.2 }); m.userData.lepas = l.lepas; m.onBeforeCompile = (s) => { terang(s); s.uniforms.lm = { value: l.tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec2 rm; attribute vec3 mt; varying vec2 vRm; varying vec3 vMt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vRm=rm; vMt=mt;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform sampler2D lm; varying vec2 vRm; varying vec3 vMt;').replace('#include <color_fragment>', '#include <color_fragment>\n if(vMt.z>0.02) diffuseColor.rgb=texture2D(lm,vMt.xy).rgb*vMt.z;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRm.y;'); }; m.customProgramCacheKey = () => 'zonamotif'; return m; }
// letak tiap titik di lembar motif: dari um (penutup buatan sendiri) atau bentangan ubun-ubun (helm & topi)
export function petaMotif(g, id) { const n = g.attributes.position.count, P = g.attributes.position, U = g.attributes.um, Z = g.attributes.zn.array, A = g.attributes.ao.array, C = TOPI.meta.kepala[id].c, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let u, v; if (U) { u = U.getX(i); v = U.getY(i); } else { const x = P.getX(i) - C[0], y = P.getY(i) - C[1], z = P.getZ(i) - C[2], r = Math.hypot(x, y, z) || 1, h = Math.hypot(x, z) || 1e-6, s = (H2 - Math.asin(y / r)) * 0.112; u = s * x / h; v = s * z / h; } a[i * 3] = u / W + 0.5; a[i * 3 + 1] = v / W + 0.5; a[i * 3 + 2] = Z[i] ? 0 : 0.3 + 0.7 * A[i] / 255; } g.setAttribute('mt', new THREE.BufferAttribute(a, 3)); return g; }
export const motifTopi = (s) => { const q = TUTUP[s.kepala]; if (!q || q.topi) return s.kepala === 'topi' || q || HELM[s.kepala] ? (MOTIF_H[s.motifH] && s.motifH !== 'asli' ? s.motifH : null) : null; const m = MOTIF_T[s.motifT] ? s.motifT : null; return m ? (m === 'asli' ? null : m) : q.m === 'asli' ? null : q.m; };
export const warnaTopi = (s) => { const q = TUTUP[s.kepala]; return q && !q.topi ? [s.warnaTopi || q.w1, s.warnaTopi2 || q.w2] : [s.helm, s.warnaHelm2 || s.aksen || '#fff']; };
// pasang penutup kepala dan kacamata ke kepala pemain
export function pakaiTopi(kep, s, mat, geo, id, kecil) {
  const q = TUTUP[s.kepala]; const m = motifTopi(s), [a, b] = warnaTopi(s); topi(kep, q ? { ...s, kepala: 'polos' } : { ...s, aksen: b }, mat, geo); let o;
  if (q) { const w = { ...s, kepala: 'topi', helm: a, aksen: b }, g = warnai(bentuk(s.kepala, id, geo), w); if (q.r) { const R = g.attributes.rm; for (let i = 0; i < R.count; i++) R.setX(i, q.r); } o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.name = s.kepala; kep.add(o); }
  else o = kep.children.find((c) => c.name === s.kepala);
  if (o && m) { petaMotif(o.geometry, id); o.material = bahanMotif(lembar(m, a, b, q?.sk || 0.62, kecil)); o.userData.mt = 1; } return o;
}
