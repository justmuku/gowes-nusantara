// Kawan gowes: pesepeda yang mengejar dari belakang lalu bersanding dengan pemain, mengikuti jejak rodanya. Dipakai Bang Togar dan Jaya.
import { nearestRoad } from '../world/map.js';
import { clamp, damp, lerp, wrapPi } from '../core/util.js';
const PANJANG = 140, J = 0.7;
export class Kawan {
  constructor(G) { this.G = G; this.T = []; this.s = 0; this.r = null; this.n = null; }
  // jejak pemain, satu titik tiap 0,7 m
  jejak() { const p = this.G.p, T = this.T, a = T[T.length - 1]; if (!a || Math.hypot(p.x - a.x, p.z - a.z) > 14) { if (a) { this.T = []; if (this.r) this.hapus(); } this.T.push({ x: p.x, y: p.y, z: p.z, s: this.s }); return; } const d = Math.hypot(p.x - a.x, p.z - a.z); if (d < J) return; this.s += d; T.push({ x: p.x, y: p.y, z: p.z, s: this.s }); while (T.length > 4 && T[1].s < this.s - PANJANG) T.shift(); }
  // titik pada jejak, u meter di belakang pemain; u < 0 berarti sedikit di depan
  titik(u) { const p = this.G.p, T = this.T, a = T[T.length - 1], ek = a ? Math.hypot(p.x - a.x, p.z - a.z) : 0; if (u <= ek || T.length < 3) return { x: p.x - Math.sin(p.yaw) * u, z: p.z - Math.cos(p.yaw) * u, yaw: p.yaw, y: p.gy ?? p.y }; const s = this.s + ek - u; let i = T.length - 1; while (i > 1 && T[i - 1].s > s) i--; const c = T[i - 1], b = T[i], k = clamp((s - c.s) / (b.s - c.s || 1)); return { x: lerp(c.x, b.x, k), z: lerp(c.z, b.z, k), y: lerp(c.y, b.y, k), yaw: Math.atan2(b.x - c.x, b.z - c.z) }; }
  // muncul jauh di belakang, menyusul, lalu memanggil f saat sudah sejajar
  datang(n, tint, f, lama = 0) { const T = this.T; if (this.r || T.length < 40 || this.s - T[0].s < 46) return false; this.n = n; this.f = f; this.lama = lama; this.u = Math.min(75, this.s - T[0].s - 2); this.o = 0.35; this.fase = 'datang'; this.r = { nama: n, x: 0, y: 0, z: 0, yaw: 0, v: 0, tint, ph: 0, gr: 0, lean: 0, W: 0.55, L: 1.75, s: 0, off: 0 }; this.letak(0.03); this.G.rivals.push(this.r); return true; }
  // langsung berangkat bersama dari tempat pemain berdiri
  ajak(n, tint, lama) { this.hapus(); const p = this.G.p; this.T = []; this.s = 0; for (let i = 30; i >= 0; i--) { this.T.push({ x: p.x - Math.sin(p.yaw) * i * J, y: p.y, z: p.z - Math.cos(p.yaw) * i * J, s: this.s }); this.s += i ? J : 0; } this.n = n; this.f = null; this.lama = lama; this.u = 3; this.o = 1.2; this.fase = 'iring'; this.r = { nama: n, x: 0, y: 0, z: 0, yaw: p.yaw, v: 0, tint, ph: 0, gr: 0, lean: 0, W: 0.55, L: 1.75, s: 0, off: 0 }; this.letak(0.03); this.G.rivals.push(this.r); }
  pulang() { if (this.r) { this.fase = 'pergi'; this.lama = 0; } }
  hapus() { if (this.r) this.G.rivals = this.G.rivals.filter((q) => q !== this.r); this.r = this.n = this.f = null; this.lama = 0; }
  // ada kendaraan dari depan atau jalan sempit: mundur ke belakang pemain dulu
  sempit() { const p = this.G.p, sx = Math.sin(p.yaw), cx = Math.cos(p.yaw), n = nearestRoad(p.x, p.z); if (n.e && n.e.t.hw < 1.6) return true; return this.G.traffic.near.some((v) => { if (v.korban || v.sepeda) return false; const dx = v.x - p.x, dz = v.z - p.z, f = dx * sx + dz * cx, l = -(dx * cx - dz * sx); return f > -7 && f < 9 + v.v * 1.6 && l > -0.2 && l < 3.4; }); }
  // lubang di garisnya: geser sedikit ke sisi yang lebih dekat
  elak(b) { const r = this.r, sx = Math.sin(r.yaw), cx = Math.cos(r.yaw); let g = 0; for (const h of this.G.p.hol || []) { const dx = h.x - r.x, dz = h.z - r.z, f = dx * sx + dz * cx, m = 0.42 * (h.s || 1) + 0.25, l = dx * cx - dz * sx - (this.o - b); if (f > -0.4 && f < 3 + r.v * 1.3 && Math.abs(l) < m) g = l < 0 ? -m - l : m - l; } return g; }
  letak(dt) { const G = this.G, r = this.r, q = this.titik(this.u), x = q.x - Math.cos(q.yaw) * this.o, z = q.z + Math.sin(q.yaw) * this.o, y = G.kk.tanah(x, z), v = Math.hypot(x - r.x, z - r.z) / dt; if (r.x) { r.v = damp(r.v, Math.min(v, 22), 6, dt); r.gr = damp(r.gr, clamp((y - r.y) / Math.max(0.05, Math.hypot(x - r.x, z - r.z)), -0.25, 0.25), 3, dt); } r.x = x; r.z = z; r.y = r.y ? damp(r.y, y, 14, dt) : y; const w = wrapPi(q.yaw - r.yaw); r.lean = damp(r.lean, clamp(-w / dt * r.v * 0.05, -0.4, 0.4), 4, dt); r.yaw = wrapPi(r.yaw + w * Math.min(1, dt * 9)); r.ph += r.v * dt; }
  step(dt) {
    const G = this.G, p = G.p; if (G.balap) { if (this.r) this.hapus(); this.T.length = 0; return; } if (G.kk.on || p.crash > 0) { if (this.r && this.fase !== 'pergi') { this.diam = (this.diam || 0) + dt; if (this.fase === 'datang' || this.diam > 25) { this.fase = 'pergi'; } } if (!this.r) return; } else { this.diam = 0; this.jejak(); }
    if (!this.r) return; const f = this.fase;
    if (f === 'datang') { this.u -= dt * clamp(this.u * 0.35, 1.6, 5.2); const s = this.sempit(); this.o = damp(this.o, this.u < 6 && !s ? 1.3 : 0.4, 2, dt); if (this.u < 0.5 || (s && this.u < 2.6)) { this.u = Math.max(this.u, 0.4); this.fase = 'iring'; const g = this.f; this.f = null; g?.(); if (!this.lama) this.lama = 22; } }
    else if (f === 'iring') { const s = this.sempit(); this.u = damp(this.u, s ? 2.7 : 0.35 + 0.35 * Math.sin(G.now * 0.4), 1.2, dt); this.o = damp(this.o, (s ? 0.25 : 1.3) + this.elak(s ? 0.25 : 1.3), 2.4, dt); if ((this.lama -= dt) <= 0) this.pulang(); }
    else { this.u += dt * clamp(p.v * 0.35, 1.4, 3); this.o = damp(this.o, 0.5, 1, dt); if (this.u > 55 || this.u > this.s - (this.T[0]?.s ?? 0) - 1) return this.hapus(); }
    if (this.r) this.letak(dt);
  }
  get bareng() { return !!this.r && this.fase === 'iring' && this.lama > 0 && !this.f; }
}
