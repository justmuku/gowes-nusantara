// Tokoh: satu orang yang berdiri di tempatnya, bisa menoleh, bicara, berjalan ke suatu titik, atau mengerjakan sesuatu.
// Dipakai montir bengkel, tokoh cerita, dan orang-orang acara. Tubuhnya baru dibuat saat pemain cukup dekat.
import * as THREE from 'three';
import { buatOrang } from '../vehicles/korban.js';
import { Bangun } from './bangun.js';
import { W, muatWarga2 } from './warga.js';
import { aturDekat, lepasDekat } from './dekat.js';
import { Langkah, NS } from './langkah.js';
import { melambai } from './gerak.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../core/util.js';
import { rgb } from '../gfx/geo.js';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export class Tokoh {
  // o: { org: [varian, grup, warna], x, z, yaw, lihat (jarak menoleh), gaya, tint }
  constructor(G, o) { this.G = G; this.o = o; this.x = o.x; this.z = o.z; this.yaw = this.y0 = o.yaw || 0; this.S = new Float32Array(NS); this.B = new Float32Array(NS); this.b = null; this.v = 0; this.t = Math.random() * 9; this.lh = this.la = 0; this.sp = 0; this.bicara = 0; this.kd = 2; this.lb = 0; this.jl = null; this.kerja = null; this.d = 1e9; this.tanah = (x, z) => G.kk.tanah(x, z); }
  get y() { return this.tanah(this.x, this.z); }
  buat() { this.tn = Array.isArray(this.o.tint) ? this.o.tint : this.o.tint ? rgb(this.o.tint) : null; const { b, m } = buatOrang(this.o.org, this.tn, this.G.traffic.kb.mat); this.b = b; this.m = m; m.castShadow = true; this.G.sc.add(b.g); this.lk = new Langkah(b.C, this.o.gaya); this.ps = new Bangun.Pasang(); this.ps.R = b; }
  buang() { if (!this.b) return; lepasDekat(this); this.b.g.removeFromParent(); this.b.g.traverse((q) => q.geometry?.dispose()); this.b = null; this.lb = 0; }
  hapus() { this.buang(); this.mati = 1; }
  // berjalan lewat titik-titik, lalu menghadap yaw dan memanggil f
  pergi(jl, yaw, f, laju = 1.25) { this.jl = jl.map((q) => ({ x: q.x ?? q[0], z: q.z ?? q[1] })); this.ty = yaw; this.f = f; this.laju = laju; }
  lebur(t = 0.4) { this.B.set(this.S); this.lb = this.lT = t; }
  sapa(t = 2.4) { this.lambai = t; this.wv = 0; }
  // satu langkah; jarak pemain menentukan apakah tubuhnya perlu digambar
  step(dt) {
    const G = this.G, p = G.p, d = this.d = Math.hypot(p.x - this.x, p.z - this.z); if (d > 75) { if (d > 90) this.buang(); if (!this.jl) return; } else if (!this.b && !this.mati) { if (W[this.o.org[0]]) this.buat(); else if (!this.mu || performance.now() - this.mu > 8000) { this.mu = performance.now(); muatWarga2().catch(() => {}); } } /* model tambahan diunduh setelah game berjalan */
    this.t += dt; let vt = 0; if (this.jl) { let q = this.jl[0], e = Math.hypot(q.x - this.x, q.z - this.z); if (e < 0.09 && this.jl.length > 1) { this.jl.shift(); q = this.jl[0]; e = Math.hypot(q.x - this.x, q.z - this.z); } if (e < 0.05) { const a = wrapPi((this.ty ?? this.yaw) - this.yaw); this.yaw = wrapPi(this.yaw + a * (1 - Math.exp(-dt * 7))); if (Math.abs(a) < 0.08) { this.jl = null; const f = this.f; this.f = null; f?.(); } } else { const a = wrapPi(Math.atan2(q.x - this.x, q.z - this.z) - this.yaw); this.yaw = wrapPi(this.yaw + clamp(a, -1, 1) * Math.min(1, dt * 9)); vt = Math.min(this.laju, 0.15 + e * 2.6) * smooth(1.7, 0.4, Math.abs(a)); this.v = this.v < vt ? Math.min(vt, this.v + dt * 4) : Math.max(vt, this.v - dt * 6); const s = Math.min(e, this.v * dt), u = Math.atan2(q.x - this.x, q.z - this.z); this.x += Math.sin(u) * s; this.z += Math.cos(u) * s; } } if (!vt) this.v = Math.max(0, this.v - dt * 5);
    // orang tidak bisa ditembus pemain
    if (p.crash <= 0 && d < 0.5 && d > 1e-3 && !G.kk.tj) { const k = (0.5 - d) / d; p.x += (p.x - this.x) * k; p.z += (p.z - this.z) * k; if (!p.kaki) p.v *= 0.8; }
    if (this.b) aturDekat(this, d); if (this.b && dt > 0) this.gambar(dt);
  }
  gambar(dt) {
    const G = this.G, p = G.p, S = this.S, dkt = this.d < (this.o.lihat ?? 9) && !this.kerja && !this.jl, kp = clamp(wrapPi(Math.atan2(p.x - this.x, p.z - this.z) - this.yaw), -1.2, 1.2); if (dkt && this.o.putar !== 0 && this.bicara) { const a = wrapPi(Math.atan2(p.x - this.x, p.z - this.z) - this.yaw); this.yaw = wrapPi(this.yaw + a * (1 - Math.exp(-dt * 3))); } else if (!this.jl && !this.kerja && this.o.putar !== 0) { const a = wrapPi((this.ty ?? this.y0) - this.yaw); if (this.d > 7) this.yaw = wrapPi(this.yaw + a * (1 - Math.exp(-dt * 1.5))); }
    this.lh = damp(this.lh, dkt ? kp : 0, 4, dt); this.sp = damp(this.sp, this.lambai > 0 ? 1 : 0, 7, dt); if (this.lambai > 0) this.lambai -= dt; const w = smooth(0.02, 0.5, this.v); this.lk.maju(dt, this.v, 0); let diam = this.kerja ? this.kerja(dt) || {} : { bicara: this.bicara ? 1 : 0, ...(this.o.diam || {}) }; if (!this.kerja) diam = { ...diam, kpl: [this.bicara ? 0.02 + 0.03 * Math.sin(this.t * 5.3) : dkt ? 0.03 : 0.1 + 0.05 * Math.sin(this.t * 0.4), this.lh + (dkt ? 0 : 0.35 * Math.sin(this.t * 0.31)), 0] };
    this.lk.isi(S, this.x, this.z, this.yaw, this.yaw, w, this.tanah, diam);
    let sapa = null; if (this.sp > 0.02) { this.wv = (this.wv || 0) + dt; const k = this.sp * this.sp * (3 - 2 * this.sp), R = this.b.C.R['upperarm01.L'], q = melambai(-1, this.wv, smooth(0.6, 0.95, this.sp), this.b.UA, this.b.FA), yw = this.yaw + this.lh * 0.5, c = Math.cos(yw), s = Math.sin(yw), lb = [q.p[0] - R.x, q.p[1] + R.y, q.p[2] + 0.02], y = this.tanah(this.x, this.z); sapa = { k, z: q.z, y: q.y, buka: 1 }; for (let i = 0; i < 3; i++) S[28 + i] = lerp(S[28 + i], q.el[i], k); S[19] = lerp(S[19], this.x + lb[0] * c + lb[2] * s, k); S[20] = lerp(S[20], y + lb[1], k); S[21] = lerp(S[21], this.z - lb[0] * s + lb[2] * c, k); S[25] = 0; }
    if (this.lb > 0) { this.lb -= dt; const k = smooth(0, 1, 1 - Math.max(0, this.lb) / this.lT), B = this.B; for (let i = 0; i < NS; i++) S[i] = i === 3 ? B[3] + wrapPi(S[3] - B[3]) * k : B[i] + (S[i] - B[i]) * k; }
    this.kd -= dt; if (this.kd < 0) this.kd = 2.2 + Math.random() * 3; this.ps.kedip = Math.max(0, 1 - Math.abs(this.kd - 0.09) / 0.09); this.ps.rah = this.bicara ? 0.05 + 0.05 * Math.abs(Math.sin(this.t * 8.5)) * (Math.sin(this.t * 2.1) > -0.6 ? 1 : 0) : 0; this.ps.tn = sapa ? [sapa, diam.tn?.[1] || null] : diam.tn; this.ps.dt = dt; this.ps.pasang(S);
  }
}
