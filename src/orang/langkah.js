// Langkah kaki pemain & warga di ruang dunia: gaya jalan/lari dari warga.js dibaca lewat boneka bayangan, jadi satu vektor keadaan yang bisa dilebur.
import { V, Boneka } from './boneka.js';
import { poseJalan, poseDiam, panjangLangkah } from './warga.js';
import { clamp, lerp } from '../core/util.js';
export const NS = 34, SIKU = [-0.5, -0.7, -0.55, 0.5, -0.7, -0.55];
const GAYA = { pria: { am: 1, ay: [0.9, 0.9], kaki: 0.12, lentur: 0.1, pinggul: 0.9 }, wanita: { am: 0.92, ay: [0.85, 0.85], kaki: 0.06, lebar: -0.025, pinggul: 1.6, lentur: 0.05 }, bapak: { am: 0.9, ay: [0.7, 0.7], kaki: 0.22, lebar: 0.015, L: -0.02, pinggul: 1.1, lentur: 0.1 } }, BY = new WeakMap();
const m0 = V(), S1 = new Float32Array(NS), S2 = new Float32Array(NS);
export class Langkah {
  constructor(C, g) { let b = BY.get(C); if (!b) { b = new Boneka(C); b.bayang = 1; b.pj = new Map(); BY.set(C, b); } this.b = b; this.g = this.g0 = g || GAYA[C.id] || GAYA.pria; this.u = 0.12; this.t = Math.random(); this.la = 0; this.am = 0.6; }
  // gaya sementara (menuntun sepeda): { am: pengali langkah, ... } atau null
  gaya(x) { this.g = x ? { ...this.g0, ...x, am: this.g0.am * (x.am || 1) } : this.g0; }
  opsi(am, la) { return { ...this.g, am: this.g.am * am, lari: la, tongkat: 0 }; }
  panjang(am, la) { const a = Math.round(am * 12), l = Math.round(la * 6), k = this.g.am * 1e4 + a * 10 + l; let v = this.b.pj.get(k); if (!v) { v = Math.max(0.25, panjangLangkah(this.b, this.opsi(a / 12, l / 6))); this.b.pj.set(k, v); } return v; }
  // laju -> irama & panjang langkah; telapak tidak meluncur
  maju(dt, v, la) { this.la = la; this.am = lerp(clamp(Math.sqrt(Math.max(v, 0) / 1.4), 0.42, 1.12), clamp(0.4 + 0.2 * v, 0.6, 1.15), la); this.u = (this.u + v * dt / this.panjang(this.am, la)) % 1; this.t += dt * 0.16; }
  baca(S) {
    const b = this.b, t = b.torso, h = b.head; S[0] = t.position.x; S[1] = t.position.y; S[2] = t.position.z; S[3] = t.rotation.y; S[4] = t.rotation.x; S[5] = t.rotation.z; S[6] = b.lentur; S[7] = h.rotation.y - S[3]; this.hy = h.position.y; S[8] = h.rotation.x - S[4] * 0.45;
    for (const i of [0, 1]) { const f = b.legs[i][2], o = 9 + i * 5, a = b.arms[i], w = b.uj[i]; S[o] = f.position.x; S[o + 1] = f.position.y; S[o + 2] = f.position.z; S[o + 3] = f.rotation.x; S[o + 4] = f.rotation.y - S[3]; S[19 + i * 3] = w.x; S[20 + i * 3] = w.y; S[21 + i * 3] = w.z; m0.addVectors(a[0].position, w).multiplyScalar(0.5).sub(a[1].position).negate(); if (m0.lengthSq() < 1e-5) m0.set(0, 0, -1); m0.normalize(); S[28 + i * 3] = m0.x; S[29 + i * 3] = m0.y; S[30 + i * 3] = m0.z; } S[25] = S[26] = 0; S[27] = b.puntir; return S;
  }
  // isi keadaan dunia: jalan (w = 1) dilebur dengan berdiri (w = 0). ar = arah gerak kaki, yaw = arah badan
  isi(S, x, z, yaw, ar, w, tanah, diam = {}) {
    const L = this.b; let A = S1; if (w > 0.002) { poseJalan(L, this.u, this.opsi(this.am, this.la)); this.baca(S1); } if (w < 0.998) { poseDiam(L, this.t % 1, { ...this.g, ...diam }, diam.bicara || 0); this.baca(S2); if (w <= 0.002) A = S2; else for (let i = 0; i < NS; i++) S1[i] = lerp(S2[i], S1[i], w); }
    const c = Math.cos(yaw), s = Math.sin(yaw), ca = Math.cos(ar), sa = Math.sin(ar), gy = tanah(x, z); S.set(A); S[0] = x + A[0] * c + A[2] * s; S[2] = z - A[0] * s + A[2] * c; S[1] = gy + A[1]; S[3] = yaw + A[3]; S[25] = S[26] = w * this.la > 0.5 ? 1 : 0; if (diam.kepal) S[25] = 1; if (diam.kepal > 1) S[26] = 1; let turun = 0;
    for (const i of [0, 1]) { const o = 9 + i * 5, X = x + A[o] * c + A[o + 2] * sa, Z = z - A[o] * s + A[o + 2] * ca, g = tanah(X, Z); S[o] = X; S[o + 2] = Z; S[o + 1] = g + A[o + 1]; turun = Math.min(turun, g - gy); const h = 19 + i * 3; S[h] = x + A[h] * c + A[h + 2] * s; S[h + 1] = gy + A[h + 1]; S[h + 2] = z - A[h] * s + A[h + 2] * c; } if (turun < 0) { const t = Math.max(-0.22, turun) * 0.7; S[1] += t; S[20] += t; S[23] += t; } return S;
  }
}
