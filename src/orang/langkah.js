// Langkah kaki pemain & warga di ruang dunia: gaya jalan/lari dari warga.js dibaca lewat boneka bayangan, jadi satu vektor keadaan yang bisa dilebur.
import { V, Boneka } from './boneka.js';
import { poseJalan, poseDiam, poseDuduk, panjangLangkah, amAlami } from './warga.js';
import { clamp, lerp, wrapPi } from '../core/util.js';
export const NS = 35, SIKU = [-0.5, -0.7, -0.55, 0.5, -0.7, -0.55];
const GAYA = { pria: { am: 1, ay: [1, 0.94], kaki: 0.12, lentur: 0, pinggul: 0.9 }, wanita: { am: 1, ay: [0.95, 0.9], kaki: 0.07, lebar: -0.018, pinggul: 1.6, lentur: 0.03 }, bapak: { am: 0.97, ay: [0.75, 0.7], kaki: 0.2, lebar: 0.012, L: -0.02, pinggul: 1.05, lentur: 0.07 }, mbak: { am: 0.98, ay: [0.9, 0.9], kaki: 0.06, lebar: -0.02, pinggul: 1.7, lentur: 0.03 }, ibu: { am: 0.9, ay: [0.75, 0.7], kaki: 0.12, pinggul: 1.4, lentur: 0.08, rok: 1 }, petani: { am: 0.97, ay: [0.8, 0.8], kaki: 0.2, lebar: 0.015, pinggul: 0.95, lentur: 0.12, L: 0.03 } }, BY = new WeakMap();
const m0 = V(), S1 = new Float32Array(NS), S2 = new Float32Array(NS);
export class Langkah {
  constructor(C, g) { let b = BY.get(C); if (!b) { b = new Boneka(C); b.bayang = 1; BY.set(C, b); } this.b = b; this.g = this.g0 = g || GAYA[C.id] || GAYA.pria; this.u = 0.12; this.t = Math.random(); this.la = 0; this.am = 0.6; this.sm = this.lb = this.sb = 0; this.mj = 1; }
  // gaya sementara (menuntun sepeda): { am: pengali langkah, ... } atau null
  gaya(x) { this.g = x ? { ...this.g0, ...x, am: this.g0.am * (x.am || 1) } : this.g0; }
  opsi(am, la) { return { ...this.g, am: this.g.am * am, lari: la, tongkat: 0 }; }
  panjang(am, la) { return Math.max(0.1, panjangLangkah(this.b, this.opsi(am, la))); }
  // laju -> irama & panjang langkah; telapak tidak meluncur. arah -1 = berjalan mundur (langkahnya diputar balik), sm 0..1 = menyamping: langkahnya lebih pendek
  maju(dt, v, la, arah = 1, sm = 0) { this.la = la; this.am = lerp(clamp(amAlami(this.b, v), 0.36, 1.2), clamp(0.4 + 0.2 * v, 0.6, 1.15), la); this.sm += (sm - this.sm) * Math.min(1, dt * 9); this.am *= 1 - 0.45 * this.sm; const pj = this.panjang(this.am, la); this.lb = this.sm * Math.max(0, pj * 0.5 - 0.13) / 2; this.u = (((this.u + arah * v * dt / pj) % 1) + 1) % 1; this.t += dt * 0.16; }
  // badan tidak selalu menghadap arah geraknya: rl = arah gerak terhadap badan (0 maju, pi mundur, +-pi/2 menyamping). true kalau baru berganti maju/mundur
  tempuh(dt, v, la, rl) { const mj = this.mj; this.mj = v < 0.05 ? 1 : Math.cos(rl) * mj < -0.17 ? -mj : mj; this.maju(dt, v, la, this.mj, Math.abs(Math.sin(rl))); this.sb = wrapPi(rl + (this.mj < 0 ? Math.PI : 0)); return mj !== this.mj && v > 0.1; }
  baca(S) {
    const b = this.b, t = b.torso, h = b.head; S[0] = t.position.x; S[1] = t.position.y; S[2] = t.position.z; S[3] = t.rotation.y; S[4] = t.rotation.x; S[5] = t.rotation.z; S[6] = b.lentur; S[7] = h.rotation.y - S[3]; this.hy = h.position.y; S[8] = h.rotation.x - S[4] * 0.45;
    for (const i of [0, 1]) { const f = b.legs[i][2], o = 9 + i * 5, a = b.arms[i], w = b.uj[i]; S[o] = f.position.x; S[o + 1] = f.position.y; S[o + 2] = f.position.z; S[o + 3] = f.rotation.x; S[o + 4] = f.rotation.y - S[3]; S[19 + i * 3] = w.x; S[20 + i * 3] = w.y; S[21 + i * 3] = w.z; m0.addVectors(a[0].position, w).multiplyScalar(0.5).sub(a[1].position).negate(); if (m0.lengthSq() < 1e-5) m0.set(0, 0, -1); m0.normalize(); S[28 + i * 3] = m0.x; S[29 + i * 3] = m0.y; S[30 + i * 3] = m0.z; } S[25] = S[26] = 0; S[27] = b.puntir; S[34] = b.samping; return S;
  }
  // isi keadaan dunia: jalan (w = 1) dilebur dengan berdiri (w = 0). ar = arah gerak kaki, yaw = arah badan
  isi(S, x, z, yaw, ar, w, tanah, diam = {}) {
    const L = this.b; let A = S1; if (w > 0.002) { poseJalan(L, this.u, this.opsi(this.am, this.la)); this.baca(S1); } if (w < 0.998) { if (diam.dd) { poseDuduk(L, diam.dd); L.uj = diam.dd.tangan.map((q) => V(...q)); } else poseDiam(L, this.t % 1, { ...this.g, ...diam }, diam.bicara || 0); this.baca(S2); if (w <= 0.002) A = S2; else for (let i = 0; i < NS; i++) S1[i] = lerp(S2[i], S1[i], w); }
    const c = Math.cos(yaw), s = Math.sin(yaw), ca = Math.cos(ar), sa = Math.sin(ar), gy = tanah(x, z); S.set(A); S[0] = x + A[0] * c + A[2] * s; S[2] = z - A[0] * s + A[2] * c; S[1] = gy + A[1]; S[3] = yaw + A[3]; S[25] = S[26] = w * this.la > 0.5 ? 1 : 0; if (diam.kepal) S[25] = 1; if (diam.kepal > 1) S[26] = 1; let turun = 0;
    // menyamping: kaki dibuka selebar langkahnya supaya tidak bersilang
    const k = (Math.sign(A[14] - A[9]) || 1) * this.lb * w, rp = [-k, k];
    for (const i of [0, 1]) { const o = 9 + i * 5, ax = A[o] + rp[i], X = x + ax * c + A[o + 2] * sa, Z = z - ax * s + A[o + 2] * ca, g = tanah(X, Z); S[o] = X; S[o + 2] = Z; S[o + 1] = g + A[o + 1]; turun = Math.min(turun, g - gy); const h = 19 + i * 3; S[h] = x + A[h] * c + A[h + 2] * s; S[h + 1] = gy + A[h + 1]; S[h + 2] = z - A[h] * s + A[h + 2] * c; } if (turun < 0) { const t = Math.max(-0.22, turun) * 0.7; S[1] += t; S[20] += t; S[23] += t; } return S;
  }
}
