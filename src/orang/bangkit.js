// Bangkit dari jatuh, mulai dari letak tubuh yang sebenarnya saat berhenti terguling.
// Telentang / miring: menekuk lutut -> duduk bertumpu tangan -> melipat satu kaki -> setengah berlutut -> berdiri.
// Tengkurap: menarik tangan ke bawah dada -> merangkak -> menapakkan satu kaki -> setengah berlutut -> berdiri.
// Tiap babak = titik-titik tubuh di ruang orang (x kiri, y dari tanah, z depan), dilewati dengan kurva yang mulus.
import { V } from './boneka.js';
import { SIKU } from './langkah.js';
import { clamp, smooth } from '../core/util.js';
const D = Math.PI / 180, SK = [SIKU.slice(0, 3), SIKU.slice(3)];
// kunci: t detik, P panggul, p condong, r miring, l lengkung punggung, h anggukan kepala (mutlak), K/B kaki kanan & kiri [x,y,z,ujung kaki,buka], T/U tangan kanan & kiri, w/v seberapa rata telapaknya di tanah, e/f arah siku, a/b arah jari
const DUDUK = [
  { t: 0.5, P: [0, 0.115, 0], p: -60, r: 0, l: 0.4, h: -12, K: [-0.15, 0, 0.40, 0, -0.15], B: [0.15, 0, 0.47, 0, 0.15], T: [-0.30, 0.06, -0.22], U: [0.30, 0.06, -0.18], w: 1, v: 1, e: [-0.5, 0.35, -0.9], f: [0.5, 0.35, -0.9] },
  { t: 1.05, P: [0, 0.12, 0], p: -13, r: 0, l: 0.5, h: 12, K: [-0.14, 0, 0.46, 0, -0.15], B: [0.15, 0, 0.53, 0, 0.18], T: [-0.25, 0.055, -0.26], U: [0.25, 0.055, -0.26], w: 1, v: 1, e: [-0.6, 0.1, -0.9], f: [0.6, 0.1, -0.9] },
  { t: 1.27, P: [0, 0.12, 0.005], p: -8, r: -2, l: 0.52, h: 20, K: [-0.14, 0, 0.455, 0, -0.15], B: [0.15, 0, 0.53, 0, 0.18], T: [-0.37, 0.34, 0.10], U: [0.26, 0.055, -0.24], w: 0, v: 1, e: [-0.7, -0.4, -0.5], f: [0.6, 0.1, -0.9] },
  { t: 1.5, P: [0, 0.12, 0.01], p: -4, r: -3, l: 0.55, h: 24, K: [-0.14, 0, 0.45, 0, -0.15], B: [0.15, 0, 0.53, 0, 0.18], T: [-0.15, 0.72, 0.15], U: [0.26, 0.055, -0.22], w: 0, v: 1, e: [-0.7, -0.6, 0.2], f: [0.6, 0.1, -0.9], g: 1 },
  { t: 2.05, P: [0.03, 0.31, 0.15], p: 36, r: -10, l: 0.4, h: 26, K: [-0.15, 0, 0.49, 0, -0.15], B: [0.10, 0, 0.05, 1.0, 0], T: [-0.15, 0.50, 0.36], U: [0.34, 0.055, 0.20], w: 0, v: 1, e: [-0.7, -0.3, -0.6], f: [0.7, 0.2, -0.7] },
  { t: 2.5, P: [0, 0.50, 0.20], p: 25, r: 0, l: 0.3, h: 12, K: [-0.13, 0, 0.50, 0, -0.12], B: [0.11, 0.03, -0.22, 1.2, 0], T: [-0.14, 0.60, 0.47], U: [0.21, 0.47, 0.28], w: 0, v: 0, e: [-0.75, -0.1, -0.6], f: SK[1] },
  { t: 3.0, P: [0, 0.74, 0.36], p: 35, r: 0, l: 0.3, h: 16, K: [-0.12, 0, 0.50, 0, -0.12], B: [0.11, 0.06, 0.14, 0.55, 0], T: [-0.14, 0.57, 0.53], U: [0.22, 0.62, 0.44], w: 0, v: 0, e: [-0.8, 0, -0.6], f: SK[1] },
  { t: 3.45, P: [0, 0.915, 0.47], p: 4, r: 0, l: 0.12, h: 4, K: [-0.12, 0, 0.50, 0, -0.12], B: [0.12, 0, 0.46, 0, 0.12], T: [-0.25, 0.86, 0.48], U: [0.25, 0.86, 0.46], w: 0, v: 0, e: SK[0], f: SK[1] },
];
const RANGKAK = [
  { t: 0.55, P: [0, 0.13, 0], p: 82, r: 0, l: 0.05, h: 62, K: [-0.12, 0.01, -0.80, 1.35, 0], B: [0.12, 0.01, -0.80, 1.35, 0], T: [-0.27, 0.055, 0.34], U: [0.27, 0.055, 0.36], w: 1, v: 1, e: [-0.6, 0.9, -0.3], f: [0.6, 0.9, -0.3] },
  { t: 0.92, P: [0, 0.33, -0.05], p: 80, r: 0, l: 0.1, h: 50, K: [-0.115, 0, -0.80, 1.4, 0], B: [0.115, 0, -0.79, 1.4, 0], T: [-0.235, 0.055, 0.35], U: [0.235, 0.055, 0.37], w: 1, v: 1, e: [-0.6, 0.5, -0.7], f: [0.6, 0.5, -0.7] },
  { t: 1.2, P: [0, 0.47, -0.10], p: 74, r: 0, l: 0.18, h: 44, K: [-0.11, -0.01, -0.60, 1.45, 0], B: [0.11, -0.01, -0.59, 1.45, 0], T: [-0.20, 0.055, 0.35], U: [0.20, 0.055, 0.38], w: 1, v: 1, e: [-0.5, 0.1, -0.9], f: [0.5, 0.1, -0.9] },
  { t: 1.5, P: [0, 0.48, -0.09], p: 72, r: 0, l: 0.25, h: 58, K: [-0.11, -0.01, -0.60, 1.45, 0], B: [0.11, -0.01, -0.59, 1.45, 0], T: [-0.20, 0.055, 0.35], U: [0.20, 0.055, 0.38], w: 1, v: 1, e: [-0.5, 0.1, -0.9], f: [0.5, 0.1, -0.9], g: 1 },
  { t: 2.05, P: [0, 0.50, -0.03], p: 57, r: -5, l: 0.3, h: 30, K: [-0.14, 0, 0.29, 0, -0.12], B: [0.11, 0.01, -0.44, 1.3, 0], T: [-0.15, 0.58, 0.28], U: [0.21, 0.055, 0.40], w: 0, v: 1, e: [-0.75, -0.1, -0.6], f: [0.5, 0.1, -0.9] },
];
for (const q of DUDUK.slice(5)) { const G = (a) => [a[0], a[1], a[2] - 0.2, ...a.slice(3)]; RANGKAK.push({ ...q, t: q.t + 0.0, P: G(q.P), K: G(q.K), B: G(q.B), T: G(q.T), U: G(q.U) }); }
// satu kunci -> larik angka rata: panggul 3, p, r, l, h, kaki 5+5, tangan 3+3, telapak 2, siku 3+3, geleng
const rata = (q) => [...q.P, q.p * D, q.r * D, q.l, q.h * D, ...q.K, ...q.B, ...q.T, ...q.U, q.w, q.v, ...q.e, ...q.f, q.g || 0];
export class Bangkit {
  constructor(R, rag, tanah, ank) {
    this.R = R; this.tanah = tanah; this.ank = ank; this.t = 0; this.kk = (R.TH + R.SH) / 0.87; const P = rag.p.map((q) => q.x), kk = this.kk, Rt = V().subVectors(P[11], P[10]).add(V().subVectors(P[5], P[4])).normalize(), U = V().subVectors(P[2], P[0]).normalize(), F = V().crossVectors(Rt, U).normalize(), a = Math.hypot(U.x, U.z);
    const tengkurap = a > 0.3 && F.y < -0.25, s = tengkurap ? 1 : -1; this.h = a > 0.3 ? Math.atan2(U.x * s, U.z * s) : Math.atan2(F.x, F.z); this.O = [P[0].x, P[0].z]; const f = [Math.sin(this.h), Math.cos(this.h)], k = [f[1], -f[0]], L = (q) => { const dx = q.x - P[0].x, dz = q.z - P[0].z; return [(dx * k[0] + dz * k[1]) / kk, (q.y - tanah(q.x, q.z)) / kk, (dx * f[0] + dz * f[1]) / kk]; }, LK = (q) => { const [x, y, z] = L(q); return [x, Math.max(0, y - ank / kk), z]; };
    // keadaan awal dibaca dari tubuh yang tergeletak
    const p = Math.atan2(U.x * f[0] + U.z * f[1], U.y), up = V(f[0] * Math.sin(p), Math.cos(p), f[1] * Math.sin(p)), r = clamp(Math.atan2(Rt.dot(up), Rt.x * k[0] + Rt.z * k[1]), -1.6, 1.6), K0 = [...L(P[0]), p, r, 0.2, p * 0.9, ...LK(P[14]), tengkurap ? 1.2 : -0.3, 0, ...LK(P[15]), tengkurap ? 1.2 : -0.3, 0, ...L(P[8]), ...L(P[9]), 0, 0, ...SIKU, 0];
    const Q = tengkurap ? RANGKAK : DUDUK; this.K = [K0, ...Q.map(rata)]; this.w = [0, ...Q.map((q) => q.t)]; this.T = this.w[this.w.length - 1]; this.jenis = tengkurap ? 'rangkak' : 'duduk';
    // garis singgung kurva: melambat di tiap babak supaya terasa ada tumpuan, tanpa berhenti kaku
    const n = this.K.length; this.m = this.K.map((v, i) => v.map((_, j) => { if (!i || i === n - 1) return 0; const a = (this.K[i][j] - this.K[i - 1][j]) / (this.w[i] - this.w[i - 1]), b = (this.K[i + 1][j] - this.K[i][j]) / (this.w[i + 1] - this.w[i]); return a * b <= 0 ? 0 : 0.75 * 2 * a * b / (a + b); })); this.v = new Float64Array(K0.length); this.tn = [null, null];
    const e = this.K[n - 1]; this.akhir = [this.O[0] + (e[0] * k[0] + e[2] * f[0]) * kk, this.O[1] + (e[0] * k[1] + e[2] * f[1]) * kk];
  }
  get selesai() { return this.t >= this.T; }
  // isi vektor keadaan S untuk waktu sekarang; tn = arah telapak yang menapak di tanah
  isi(S, dt) {
    this.t = Math.min(this.T, this.t + dt); const t = this.t, W = this.w; let i = 0; while (i < W.length - 2 && t > W[i + 1]) i++; const d = W[i + 1] - W[i], u = (t - W[i]) / d, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = 3 * u2 - 2 * u3, e = u3 - u2, A = this.K[i], B = this.K[i + 1], M = this.m[i], N = this.m[i + 1], v = this.v; for (let j = 0; j < v.length; j++) v[j] = A[j] * a + M[j] * d * b + B[j] * c + N[j] * d * e;
    const kk = this.kk, f = [Math.sin(this.h), Math.cos(this.h)], k = [f[1], -f[0]], W3 = (o, tambah = 0) => { const X = this.O[0] + (v[o] * k[0] + v[o + 2] * f[0]) * kk, Z = this.O[1] + (v[o] * k[1] + v[o + 2] * f[1]) * kk; return [X, this.tanah(X, Z) + v[o + 1] * kk + tambah, Z]; };
    const g = v[31], P = W3(0); S[0] = P[0]; S[1] = P[1]; S[2] = P[2]; S[3] = this.h; S[4] = v[3]; S[5] = v[4]; S[6] = v[5]; S[7] = g * 0.42 * Math.sin(t * 11); S[8] = v[6] - v[3] * 0.45; const kaki = [W3(7, this.ank), W3(12, this.ank)]; kaki.forEach((q, n) => { const o = 9 + n * 5, z = 7 + n * 5; S[o] = q[0]; S[o + 1] = q[1]; S[o + 2] = q[2]; S[o + 3] = v[z + 3]; S[o + 4] = v[z + 4]; }); const T = [W3(17), W3(20)]; T.forEach((q, n) => { S[19 + n * 3] = q[0]; S[20 + n * 3] = q[1]; S[21 + n * 3] = q[2]; }); S[25] = S[26] = 0; S[27] = 0; for (let j = 0; j < 6; j++) S[28 + j] = v[25 + j];
{ // lutut menekuk ke arah depan badan: saat tengkurap mula-mula ke samping, lalu ke bawah, lalu ke depan lagi
      const a = this.jenis === 'rangkak' ? 1 - smooth(0.62, 1.02, t) : 0, b = this.jenis === 'rangkak' ? 1 - smooth(1.35, 1.8, t) : 0; this.kutub = [0.14 + a * 1.4, 0.15 - 1.15 * b * (1 - a * 0.9), 1 - a * 0.8]; }
    for (const n of [0, 1]) { const s = n ? 1 : -1, w = clamp(v[23 + n]), blk = v[3] < 0.2 ? 1 : 0; this.tn[n] = w > 0.01 ? { k: w, z: blk ? [s * 0.75, 0, -0.55] : [s * 0.15, 0, 1], y: [0, 1, 0], buka: 1 } : null; }
    return S;
  }
}
