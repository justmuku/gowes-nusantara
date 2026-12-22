// Bayangan lembut dari langit: peta kecil dilihat dari atas yang mencatat seberapa tertutup tiap titik oleh dinding, pagar, dan tajuk pohon.
// Semua bahan cukup membaca peta ini sekali, jadi sudut dinding, bawah pohon, dan sela bangunan menggelap tanpa menghitung cahaya tiap bingkai.
import * as THREE from 'three';
import { terrainH } from '../world/map.js';
import { T } from '../world/props.js';
import { U } from './material.js';
const N = 256, C = 0.7, S = N * C, BATAS = 24;
export class Oklusi {
  constructor(world) { this.w = world; this.F = new Float32Array(N * N); this.Y = new Float32Array(N * N); this.d = new Uint16Array(N * N * 2); const t = (this.t = new THREE.DataTexture(this.d, N, N, THREE.RGFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uAo.value = t; this.x = this.z = 1e9; this.k = null; }
  // dikerjakan sedikit demi sedikit; hasilnya baru ditukar setelah lengkap
  langkah(p, penuh) {
    if (!this.k) { if (Math.hypot(p.x - this.x, p.z - this.z) < BATAS) return; this.k = this.kerja(p.x, p.z); }
    if (penuh) { while (!this.k.next().done); this.k = null; return; } const t0 = performance.now(); do if (this.k.next().done) { this.k = null; return; } while (performance.now() - t0 < 1.1);
  }
  *kerja(px, pz) {
    const F = this.F, Y = this.Y, w = this.w, ox = Math.round(px / C) * C - S / 2, oz = Math.round(pz / C) * C - S / 2; F.fill(0); let n = 0;
    const cap = (i, a, y) => { const f = F[i], g = 1 - (1 - f) * (1 - a); if (a > 0.004) Y[i] = f + a > 0 ? (Y[i] * f + y * a) / (f + a) : y; F[i] = g; };
    // bangunan & pagar: langit yang tertutup dinding setinggi H pada jarak d, ditambah sudut gelap tepat di kaki dinding
    const sudah = new Set(); for (let a = Math.floor((ox - 24) / 24); a <= (ox + S + 24) / 24; a++) for (let b = Math.floor((oz - 24) / 24); b <= (oz + S + 24) / 24; b++) for (const o of w.col.get(a * 100003 + b) || []) {
      if (sudah.has(o) || o.kind === 'pohon' || o.kind === 'tiang' || o.h < 0.5) continue; sudah.add(o); const bg = o.kind === 'bangunan', H = bg ? Math.min(9, o.h * 0.75) : o.h * 0.8, R = bg ? 7.5 : 1.6, y = (o.gy ??= terrainH(o.x, o.z)), r = o.r + R, i0 = Math.max(0, Math.floor((o.x - r - ox) / C)), i1 = Math.min(N - 1, Math.ceil((o.x + r - ox) / C)), j0 = Math.max(0, Math.floor((o.z - r - oz) / C)), j1 = Math.min(N - 1, Math.ceil((o.z + r - oz) / C)), kt = bg ? 0.34 : 0.26;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = ox + (i + 0.5) * C - o.x, dz = oz + (j + 0.5) * C - o.z, u = Math.abs(dx * o.c - dz * o.s) - o.hw, v = Math.abs(dx * o.s + dz * o.c) - o.hd, d = Math.hypot(Math.max(u, 0), Math.max(v, 0)); if (d > R) continue; const e = 1 - d / R, a = d <= 0 ? 0.5 : (0.46 * (1 - d / Math.sqrt(d * d + H * H)) + kt * Math.exp(-d * 1.5)) * Math.min(1, e * 2.2); cap(j * N + i, a, y); }
      if (++n % 3 === 0) yield;
    }
    // tajuk pohon: teduh merata di bawahnya
    const G = w.sel(ox, oz, S); for (const c of G) for (const o of c) { const t = T[o.t]; if (!t || !t.w) continue; const r = t.w * o.s * (t.h > 5 ? 0.46 : 0.5), a0 = t.h > 5 ? (o.t === 'kelapa' ? 0.2 : o.t === 'pinus' ? 0.3 : 0.42) : 0.4, i0 = Math.max(0, Math.floor((o.x - r - ox) / C)), i1 = Math.min(N - 1, Math.ceil((o.x + r - ox) / C)), j0 = Math.max(0, Math.floor((o.z - r - oz) / C)), j1 = Math.min(N - 1, Math.ceil((o.z + r - oz) / C)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(ox + (i + 0.5) * C - o.x, oz + (j + 0.5) * C - o.z) / r; if (d < 1) cap(j * N + i, a0 * (1 - d * d) * (1 + 0.5 * Math.max(0, 1 - d * r)), o.y); } if (++n % 6 === 0) yield; }
    const H = THREE.DataUtils.toHalfFloat, D = this.d; for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) { const q = j * N + i, tp = Math.min(i, j, N - 1 - i, N - 1 - j), f = tp < 1 ? 0 : F[q] * Math.min(1, tp / 26); D[q * 2] = f ? H(f) : 0; D[q * 2 + 1] = f ? H(f * Y[q]) : 0; } if (j % 32 === 31) yield; }
    this.t.needsUpdate = true; U.uAp.value.set(ox, oz, 1 / S, 1); this.x = px; this.z = pz;
  }
}
