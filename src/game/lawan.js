// Lawan balapan melihat jalan seperti pemain: mobil, motor, gerobak, orang, sesama peserta, dan pemain sendiri adalah penghalang.
// Mereka mencari celah untuk menyalip, mengerem kalau tertutup, dan jatuh kalau tetap menabrak.
import { V } from '../vehicles/models.js';
import { nearestRoad } from '../world/map.js';
import { clamp, damp } from '../core/util.js';
const R = Math.random, S = Math.sin, C = Math.cos, KW = 0.27, KL = 0.88; // setengah lebar dan setengah panjang pesepeda
export class Hindar {
  constructor(G, P, b) { this.G = G; this.P = P; this.ramai = G.traffic.dens > 0; this.trail = !!b.trail; this.O = []; }
  // sekali tiap langkah: semua yang ada di jalan, sebagai kotak
  kumpul(rivals) {
    const G = this.G, tr = G.traffic, p = G.p, O = (this.O = []); for (const v of tr.film ? [...tr.list, tr.film] : tr.list) { const m = V[v.t]; if (!m) continue; if (v.korban) { O.push({ x: v.x, z: v.z, yaw: v.yaw, v: 0, w: Math.max(0.55, m.W / 2), l: Math.min(1.1, m.L / 2), k: v }); continue; } O.push({ x: v.x, z: v.z, yaw: v.yaw, v: v.mundurV ? -v.mundurV : v.v || 0, w: m.W / 2, l: m.L / 2, k: v, mobil: 1 }); }
    for (const q of tr.pj.list) O.push({ x: q.x, z: q.z, yaw: q.yaw, v: q.korban ? 0 : q.v || 0, w: q.korban ? 0.6 : 0.26, l: q.korban ? 0.6 : 0.26, k: q, orang: 1 });
    const kaki = G.kk?.on; if (kaki && G.kk.park) O.push({ x: G.kk.park.x, z: G.kk.park.z, yaw: G.kk.park.yaw, v: 0, w: 0.3, l: KL, k: G.kk }); O.push({ x: p.x, z: p.z, yaw: kaki ? G.kk.yaw : p.yaw, v: p.crash > 0 ? 0 : p.v || 0, w: p.crash > 0 ? 0.55 : KW, l: kaki ? 0.27 : p.crash > 0 ? 0.7 : KL, k: p, pemain: 1 });
    for (const r of rivals) if (!r.out && !(r.fin && r.v < 0.1)) O.push({ x: r.x, z: r.z, yaw: r.yaw, v: r.v, w: r.jt ? 0.55 : KW - 0.04, l: r.jt ? 0.8 : KL, k: r, lawan: 1 });
  }
  // letak penghalang di garis lomba: s = sepanjang, o = menyamping (kanan positif)
  sekitar(r) {
    const P = this.P, L = []; const j0 = Math.max(0, r.j - 4); for (const q of this.O) {
      if (q.k === r) continue; const dx = q.x - r.x, dz = q.z - r.z; if (dx > 52 || dx < -52 || dz > 52 || dz < -52) continue; let b = -1, bd = 1e9; for (let i = j0; i < P.length && P[i].s < r.s + 52; i++) { const d = (P[i].x - q.x) ** 2 + (P[i].z - q.z) ** 2; if (d < bd) { bd = d; b = i; } } if (b < 0 || bd > 190) continue;
      const a = P[b], ex = q.x - a.x, ez = q.z - a.z, s = a.s + ex * a.tx + ez * a.tz, o = -ex * a.tz + ez * a.tx; if (o > 8 || o < -8) continue; const c = S(q.yaw) * a.tx + C(q.yaw) * a.tz, n = -S(q.yaw) * a.tz + C(q.yaw) * a.tx; L.push({ q, s, o, vs: q.v * c, vo: q.v * n, l: Math.abs(c) * q.l + Math.abs(n) * q.w, w: Math.abs(n) * q.l + Math.abs(c) * q.w });
    } return L;
  }
  // sebelum maju: pilih jalur samping yang paling lapang, kembalikan batas laju (99 = bebas)
  lihat(r, dt) {
    const L = (r.lh = this.sekitar(r)); if ((r.mT = (r.mT || 0) - dt) <= 0) { r.mT = 0.6 + R() * 0.3; const e = nearestRoad(r.x, r.z).e; r.hw = e ? e.t.hw : 3; }
    const lega = r.tahan > 4 ? 1 : 0, mx = this.trail ? 0.45 : clamp((r.hw || 3) - 0.35, 0.8, 2.6) + lega * 1.1, rumah = this.ramai ? clamp(r.hm ?? -1, -mx, mx) : r.hm0 ?? r.off, jaga = lega ? 0.1 : 0.24; r.mx = mx;
    // kapan jalur c tertutup, dan oleh siapa
    const nilai = (c) => { let T = 9, gg = 99, vv = 0; const ts = Math.abs(c - r.off) / 1.9; for (const a of L) { const g = a.s - a.l - r.s - KL, blk = a.s + a.l < r.s - KL; if (blk) { const kj = a.vs - r.v; if (kj > 1 && !a.q.lawan && Math.abs(a.o - c) < a.w + KW + jaga && Math.abs(a.o - r.off) >= a.w + KW && (r.s - KL - a.s - a.l) / kj < 1.2) T = Math.min(T, 0.6); continue; } const kj = Math.max(r.v, 2.6) - a.vs, tt = g <= 0 ? 0 : kj > 0.05 ? g / kj : 99; if (tt > 8) continue; const o = a.o + clamp(a.vo * Math.min(tt, 2.2), -4, 4), W = a.w + KW + (a.q.lawan ? 0.08 : jaga), kena = Math.abs(o - c) < W, sapu = tt < ts + 0.25 && (o - c) * (o - r.off) < 0; /* jalur itu harus melintasi penghalangnya dulu */ if (kena || sapu) { if (tt < T) T = tt; if (kena && g < gg && a.s > r.s - (a.q.lawan && a.q.k.nama < r.nama ? 0.12 : -0.12)) { gg = g; vv = a.vs; } } } return { c, T, gg, vv }; };
    if ((r.pT = (r.pT || 0) - dt) <= 0) {
      r.pT = 0.13 + R() * 0.05; const kini = r.ho ?? r.off, D = [kini, r.off, rumah]; for (let c = -mx; c <= mx + 0.01; c += 0.45) D.push(c); let b = null, bn = 1e9; for (const c0 of D) { const c = clamp(c0, -mx, mx), n = nilai(c), h = -Math.min(n.T, 4.5) * 3.2 + Math.abs(c - r.off) * 0.8 + Math.abs(c - rumah) * 0.4 + Math.abs(c - kini) * 0.5 + (this.ramai && c > 0 ? c * 0.7 : 0); if (h < bn - 1e-6) { bn = h; b = n; } } r.ho = b.c; r.bt = b;
    }
    const n = nilai(r.ho), k = nilai(r.off), t = r.lo !== undefined && n.T > 3 && k.T > 3 ? null : r.ho; if (t !== null) { r.lo = undefined; const lj = Math.min(1.9, 0.25 + r.v * 0.42); r.osv = damp(r.osv || 0, clamp((t - r.off) * 2.4, -lj, lj), 6, dt); r.off += r.osv * dt; }
    let vm = 99; for (const q of [n, k]) if (q.gg < 98) { const g = q.gg - 0.5; if (q === k && Math.abs(r.ho - r.off) > 0.25 && q.gg > 2 + r.v * 0.55) continue; vm = Math.min(vm, Math.max(0, q.vv) + (g > 0 ? Math.sqrt(2 * 3.6 * g) : q.gg < 0 ? 0 : 0.2)); }
    r.tahan = r.v < 1 && vm < 1.5 ? (r.tahan || 0) + dt : Math.max(0, (r.tahan || 0) - dt * 0.4); return vm;
  }
  // sesudah maju: kalau badannya benar-benar bersentuhan
  sentuh(r, LL, dt) {
    for (const a of r.lh || []) {
      const q = a.q; a.s += a.vs * dt; a.o += a.vo * dt; const ds = r.s - a.s, dv = r.off - a.o, X = a.l + KL - 0.06, W = a.w + KW - 0.05; if (Math.abs(ds) >= X || Math.abs(dv) >= W) continue; const G = this.G, rel = Math.abs(r.v - a.vs) + Math.abs(a.vo) * 0.7, sisi = X - Math.abs(ds) > W - Math.abs(dv), d = Math.hypot(r.x - G.p.x, r.z - G.p.z);
      if (q.pemain && G.p.crash <= 0 && !G.kk.on) G.p.v *= 0.985; if (!sisi && ds < 0 || rel > 5) { if (rel > 3.4 && !r.kebal && !q.lawan && !q.pemain) { const v = q.k; if (q.mobil && !v.korban) { v.diam = Math.max(v.diam || 0, 2 + R() * 1.5); if (d < 60) G.traffic.ev.push(['klakson', v]); } if (LL.jatuh(r, dv > 0 ? 1 : -1, d)) return true; } }
      if (sisi || ds >= 0) { r.off += (dv >= 0 ? 1 : -1) * Math.min(W - Math.abs(dv), dt * 1.6); r.v *= 1 - dt * 0.5; } else { r.s = Math.min(r.s, Math.max(r.s - 0.5, a.s - X)); r.v = Math.min(r.v, Math.max(0, a.vs)); }
    } return false;
  }
}
