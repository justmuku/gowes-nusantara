// Kawan gowes: pesepeda yang mengejar dari belakang lalu bersanding dengan pemain. Dipakai Bang Togar, Jaya, dan tokoh lain yang diajak gowes bareng.
// Selama pemain bergowes ia mengikuti jejak rodanya (r). Begitu pemain turun atau jatuh, juga saat pamit, ia menjadi pesepeda sungguhan di lalu lintas (v):
// bisa menepi, berhenti dengan satu kaki di tanah, dan pergi mengayuh ke depan. Sepeda tidak pernah mundur atau bergeser menyamping di tempat.
import { nearestRoad, pointAt } from '../world/map.js';
import { clamp, damp, lerp, wrapPi } from '../core/util.js';
import { TOKOH } from './cerita.js';
const PANJANG = 140, J = 0.7;
export class Kawan {
  constructor(G) { this.G = G; this.T = []; this.s = 0; this.r = this.v = null; this.n = null; }
  get ada() { return this.r || this.v; }
  // jejak pemain, satu titik tiap 0,7 m
  jejak() { const p = this.G.p, T = this.T, a = T[T.length - 1]; if (!a || Math.hypot(p.x - a.x, p.z - a.z) > 14) { if (a) { this.T = []; if (this.r) this.hapus(); } this.T.push({ x: p.x, y: p.y, z: p.z, s: this.s }); return; } const d = Math.hypot(p.x - a.x, p.z - a.z); if (d < J) return; this.s += d; T.push({ x: p.x, y: p.y, z: p.z, s: this.s }); while (T.length > 4 && T[1].s < this.s - PANJANG) T.shift(); }
  // jarak jejak sampai tempat pemain sekarang
  ujung() { const p = this.G.p, a = this.T[this.T.length - 1]; return this.s + (a ? Math.hypot(p.x - a.x, p.z - a.z) : 0); }
  // titik pada jejak, u meter di belakang pemain; u < 0 berarti sedikit di depan
  titik(u) { const p = this.G.p, T = this.T, a = T[T.length - 1], ek = a ? Math.hypot(p.x - a.x, p.z - a.z) : 0; if (u <= ek || T.length < 3) return { x: p.x - Math.sin(p.yaw) * u, z: p.z - Math.cos(p.yaw) * u, yaw: p.yaw, y: p.gy ?? p.y }; const s = this.s + ek - u; let i = T.length - 1; while (i > 1 && T[i - 1].s > s) i--; const c = T[i - 1], b = T[i], k = clamp((s - c.s) / (b.s - c.s || 1)); return { x: lerp(c.x, b.x, k), z: lerp(c.z, b.z, k), y: lerp(c.y, b.y, k), yaw: Math.atan2(b.x - c.x, b.z - c.z) }; }
  // muncul jauh di belakang, menyusul, lalu memanggil f saat sudah sejajar
  datang(n, tint, f, lama = 0) { const T = this.T; if (this.ada || T.length < 40 || this.s - T[0].s < 46) return false; this.n = n; this.f = f; this.lama = lama; this.u = Math.min(75, this.s - T[0].s - 2); this.o = 0.35; this.fase = 'datang'; this.baru({ tint }); return true; }
  // pesepeda yang mengikuti jejak. q: keadaan awalnya (laju, putaran roda, miring) kalau sudah ada sebelumnya
  baru(q) { const p = this.G.p; this.S = this.ujung() - this.u; this.vs = q.v ?? p.v; this.ex = this.ez = 0; this.r = { nama: this.n, x: 0, y: 0, z: 0, yaw: p.yaw, v: this.vs, ph: 0, gr: 0, lean: 0, W: 0.55, L: 1.75, s: 0, off: this.o, ...q }; if (!this.r.x) this.letak(0); this.G.rivals.push(this.r); }
  // langsung berangkat bersama dari tempat pemain berdiri
  ajak(n, tint, lama) {
    if (this.n === n && this.ada && Math.hypot(this.ada.x - this.G.p.x, this.ada.z - this.G.p.z) < 45) { this.f = null; this.lama = lama; this.tg = 0; this.fase = this.r ? 'iring' : 'tunggu'; return; } // sedang menunggu di dekat sini: tinggal berangkat bersama
    this.hapus(); const p = this.G.p; this.T = []; this.s = 0; for (let i = 30; i >= 0; i--) { this.T.push({ x: p.x - Math.sin(p.yaw) * i * J, y: p.y, z: p.z - Math.cos(p.yaw) * i * J, s: this.s }); this.s += i ? J : 0; } this.n = n; this.f = null; this.lama = lama; this.u = 3; this.o = 1.2; this.fase = 'iring'; this.baru({ tint });
  }
  pulang() { if (!this.ada) return; if (this.n === 'togar' && this.fase !== 'pergi' && !this.f && Math.hypot(this.ada.x - this.G.p.x, this.ada.z - this.G.p.z) < 25) this.G.toast(`${TOKOH.togar.nama}: “${this.G.togar.pamit()}”`, '', 3600); this.fase = 'pergi'; this.lama = 0; this.f = null; this.tp = 0; }
  hapus() { const G = this.G; if (this.r) G.rivals = G.rivals.filter((q) => q !== this.r); if (this.v) G.traffic.list = G.traffic.list.filter((q) => q !== this.v); this.r = this.v = this.n = this.f = null; this.lama = 0; this.fase = ''; }
  // ---- dari jejak ke lalu lintas ----
  titip(fase) {
    const G = this.G, tr = G.traffic, r = this.r; if (!r || tr.asal) return false; const sx = Math.sin(r.yaw), cx = Math.cos(r.yaw), AS = tr.sumbu('goweser'), x = r.x + sx * AS.f, z = r.z + cx * AS.f, q = nearestRoad(x, z); if (!q.e || q.edge > 0.9 || !tr.ok('goweser', q.e)) return false; const e = q.e, a = pointAt(e, q.s, 0, {}), dir = a.tx * sx + a.tz * cx >= 0 ? 1 : -1, sisa = dir > 0 ? e.len - q.s : q.s; if (sisa < 2 || Math.abs(a.tx * sx + a.tz * cx) < 0.6) return false;
    const v = tr.baru('goweser', e, q.s); v.dir = dir; v.off = tr.lane(e, v); v.sh = v.off + q.d * q.side * dir; v.want = v.sh; v.v = r.v; v.tint = r.tint; v.ph = r.ph; v.kt = r.kt; v.rl = r.lean || 0; v.k = 1.15; v.acak = 1; v.kawan = this.n; v.fx = x; v.fz = z;
    const wb = AS.wb; v.rx = x - sx * wb; v.rz = z - cx * wb; v.ry = r.y; v.yaw = r.yaw; tr.place(v, 0); v.ry = v.fy - (r.gr || 0) * wb; tr.place(v, 0); if (sisa < 62) tr.rencana(v); tr.list.push(v); G.rivals = G.rivals.filter((o) => o !== r); this.r = null; this.v = v; this.fase = fase; this.tg = 0; this.tp = 0; this.shD = undefined; if (fase !== 'pergi') this.f = null; return true;
  }
  // kembali mengikuti pemain: jejaknya disambung melengkung, mulai dari arah hadap kawan sampai arah hadap pemain
  jemput() {
    const G = this.G, v = this.v, p = G.p, d = Math.hypot(p.x - v.x, p.z - v.z), t = d / 3, ax = v.x + Math.sin(v.yaw) * t, az = v.z + Math.cos(v.yaw) * t, bx = p.x - Math.sin(p.yaw) * t, bz = p.z - Math.cos(p.yaw) * t; this.T = []; this.s = 0;
    const titik = (x, y, z) => { const a = this.T[this.T.length - 1]; if (a) this.s += Math.hypot(x - a.x, z - a.z); this.T.push({ x, y, z, s: this.s }); }; for (let k = -20; k < 0; k++) titik(v.x + Math.sin(v.yaw) * k * J, v.y, v.z + Math.cos(v.yaw) * k * J); titik(v.x, v.y, v.z); const s0 = this.s, n = Math.max(2, Math.ceil(d / J));
    for (let i = 1; i <= n; i++) { const k = i / n, q = 1 - k, A = q * q * q, B = 3 * q * q * k, C = 3 * q * k * k, D = k * k * k; titik(A * v.x + B * ax + C * bx + D * p.x, lerp(v.y, p.y, k), A * v.z + B * az + C * bz + D * p.z); }
    G.traffic.list = G.traffic.list.filter((q) => q !== v); this.v = null; this.u = this.ujung() - s0; this.o = 0; this.fase = 'iring'; this.baru({ x: v.x, y: v.y, z: v.z, yaw: v.yaw, v: v.v, ph: v.ph, kt: v.kt, gr: v.gr, lean: v.rl, tint: v.tint });
  }
  // ada kendaraan dari depan atau jalan sempit: mundur ke belakang pemain dulu
  sempit() { const p = this.G.p, sx = Math.sin(p.yaw), cx = Math.cos(p.yaw), n = nearestRoad(p.x, p.z); if (n.e && n.e.t.hw < 1.6) return true; return this.G.traffic.near.some((v) => { if (v.korban || v.sepeda) return false; const dx = v.x - p.x, dz = v.z - p.z, f = dx * sx + dz * cx, l = -(dx * cx - dz * sx); return f > -7 && f < 9 + v.v * 1.6 && l > -0.2 && l < 3.4; }); }
  // lubang di garisnya: geser sedikit ke sisi yang lebih dekat
  elak(b) { const r = this.r, sx = Math.sin(r.yaw), cx = Math.cos(r.yaw); let g = 0; for (const h of this.G.p.hol || []) { const dx = h.x - r.x, dz = h.z - r.z, f = dx * sx + dz * cx, m = 0.42 * (h.s || 1) + 0.25, l = dx * cx - dz * sx - (this.o - b); if (f > -0.4 && f < 3 + r.v * 1.3 && Math.abs(l) < m) g = l < 0 ? -m - l : m - l; } return g; }
  // maju sepanjang jejak menuju u meter di belakang pemain, dengan percepatan pesepeda biasa. Kalau tempatnya ada di belakang, ia mengerem dan menunggu
  letak(dt) {
    const G = this.G, r = this.r, p = G.p, uj = this.ujung(), St = uj - this.u; if (dt) { const vd = Math.max(0, p.v + clamp((St - this.S) * 1.6, -9, 5.5)); this.vs = Math.max(0, this.vs + clamp(vd - this.vs, -6 * dt, 3.6 * dt)); if (this.vs < 0.12 && vd < 0.12) this.vs = 0; }
    const ds = this.vs * dt; this.S += ds; if (dt) r.off += clamp(this.o - r.off, -0.32 * ds, 0.32 * ds); const u = uj - this.S, q = this.titik(u), qa = this.titik(u + 1.3), qb = this.titik(u - 1.3), qw = Math.atan2(qb.x - qa.x, qb.z - qa.z), x = q.x - Math.cos(qw) * r.off, z = q.z + Math.sin(qw) * r.off; // arahnya dirata-rata supaya tidak melompat di sudut jejak
    if (!dt) { r.x = x; r.z = z; r.y = G.kk.tanah(x, z); r.yaw = qw; return; }
    if (!ds) { this.ex = r.x - x; this.ez = r.z - z; r.v = 0; r.lean = damp(r.lean, 0, 4, dt); r.gr = damp(r.gr, 0, 0.5, dt); return; } // berhenti: diam di tempat, dan selisihnya dihabiskan sambil jalan nanti
    const h = Math.exp(-ds / 4); this.ex *= h; this.ez *= h; const nx = x + this.ex, nz = z + this.ez, dx = nx - r.x, dz = nz - r.z, l = Math.hypot(dx, dz), y = G.kk.tanah(nx, nz), y0 = r.yaw; r.v = damp(r.v, Math.min(l / dt, 22), 12, dt); r.gr = damp(r.gr, clamp((y - r.y) / Math.max(0.05, l), -0.25, 0.25), 3, dt); r.x = nx; r.z = nz; r.y = damp(r.y, y, 14, dt);
    if (l > 1e-4) r.yaw = wrapPi(r.yaw + wrapPi(Math.atan2(dx, dz) - r.yaw) * (1 - Math.exp(-ds / 0.8))); r.lean = damp(r.lean, clamp(-wrapPi(r.yaw - y0) / dt * r.v * 0.1, -0.4, 0.4), 4, dt); r.ph += l;
  }
  step(dt) {
    const G = this.G, p = G.p; if (G.balap) { if (this.ada) this.hapus(); this.T.length = 0; return; } const kaki = G.kk.on || p.crash > 0; if (!kaki) this.jejak(); if (this.v) return this.langkahV(dt, kaki);
    if (!this.r) return; if (this.fase === 'tunggu') this.fase = 'iring'; const f = this.fase;
    if (kaki) { if (this.titip(f === 'iring' && !this.f ? 'tunggu' : 'pergi')) return; /* di luar jalan: diam menunggu di tempatnya */ this.f = null; this.vs = 0; this.letak(dt); if ((this.tg = (this.tg || 0) + dt) > 40 && Math.hypot(this.r.x - p.x, this.r.z - p.z) > 12 && G.traffic.luarPandang(this.r, 60)) this.hapus(); return; }
    this.tg = 0; if (f === 'datang') { this.u = Math.max(0.3, this.u - dt * clamp(this.u * 0.35, 1.6, 5.2)); const s = this.sempit(); this.o = damp(this.o, this.u < 6 && !s ? 1.3 : 0.4, 2, dt); const u = this.ujung() - this.S; if (u < 0.8 || (s && u < 2.9)) { this.u = Math.max(this.u, 0.4); this.fase = 'iring'; const g = this.f; this.f = null; g?.(); if (!this.lama) this.lama = 22; } }
    else if (f === 'iring') { const s = this.sempit(); this.u = damp(this.u, s ? 2.7 : 0.35 + 0.35 * Math.sin(G.now * 0.4), 1.2, dt); this.o = damp(this.o, (s ? 0.25 : 1.3) + this.elak(s ? 0.25 : 1.3), 2.4, dt); if ((this.lama -= dt) <= 0) this.pulang(); }
    else { if (this.titip('pergi')) return; const u = this.ujung() - this.S; this.u = Math.min(this.u + dt * clamp(p.v * 0.35, 1.4, 3), u + 4); this.o = damp(this.o, 0.5, 1, dt); if (u > 55 || u > this.ujung() - (this.T[0]?.s ?? 0) - 1 || (u > 12 && G.traffic.luarPandang(this.r, 60))) return this.hapus(); }
    if (this.r) this.letak(dt);
  }
  // ---- sebagai pesepeda di lalu lintas ----
  langkahV(dt, kaki) {
    const G = this.G, p = G.p, v = this.v; if (!G.traffic.list.includes(v) || v.korban || v.mati) { this.v = null; this.n = null; this.lama = 0; this.fase = ''; return; } const dx = v.x - p.x, dz = v.z - p.z, d = Math.hypot(dx, dz);
    if (this.fase === 'pergi') { this.tp += dt; v.lajuT = clamp(Math.max(p.v, 5) + 1.8, 6.2, 10.5) * (1 - clamp((v.gr || 0) * 6, 0, 0.55)); if (d > 70 || this.tp > 45) { v.lajuT = undefined; v.acak = 0; this.v = null; this.n = null; this.fase = ''; } return; }
    // menunggu: di dekat pemain yang turun, sampai pemain lewat dengan sepedanya
    if (G.cerita.bc?.kw) return this.henti(v, 1); const lm = this.lama > 60 ? 90 : 35; if (kaki || p.v < 1) { this.tg += dt * (d < 7 ? 0.5 : 1); if (this.tg > lm || d > 60) return this.pulang(); return this.henti(v); }
    if ((this.lama -= dt) <= 0 || d > 75) return this.pulang(); const sx = Math.sin(p.yaw), cx = Math.cos(p.yaw), f = dx * sx + dz * cx, s = dx * cx - dz * sx; if (Math.cos(v.yaw - p.yaw) < 0.4) { if (d > 30) return this.pulang(); return this.henti(v); }
    if (f < -0.8 && d < 9 && Math.abs(s) < -f * 0.8 && !v.turn) return this.jemput(); if (f > -0.8 || d < 9 && f < 0) this.henti(v, 1); /* tetap di tepi sampai pemain lewat */ else v.lajuT = clamp(p.v + 2.8, 4, 12);
  }
  // menepi lalu berhenti: tidak di mulut simpang, dan tidak persis di samping sepeda pemain yang diparkir
  henti(v, paksa) {
    const G = this.G, sisa = v.dir > 0 ? v.e.len - v.s : v.s, b = G.kk.on && G.kk.park || G.p, h = v.turn ? v.yaw : v.hf, m = (v.x - b.x) * Math.sin(h) + (v.z - b.z) * Math.cos(h), l = Math.abs((v.x - b.x) * Math.cos(h) - (v.z - b.z) * Math.sin(h)); if (!paksa && this.tg < 9 && (v.turn || sisa < 9)) { v.lajuT = 2.8; return; }
    const tp = v.off - v.e.t.hw + 0.27 - (v.e.t.id > 1 ? 0.4 : -0.1), blm = v.sh - tp > 0.3; /* blm: belum di tepi */ if (!paksa && this.tg < 7 && l < 3 && m > -1.6 && (m < 3.4 || blm && m < 11)) { v.lajuT = 2.6; if (m > 1.5) v.tepi = 0.3; return; } if (v.v > 0.5) v.tepi = 0.3; v.lajuT = undefined; v.diam = 0.25; if (v.v < 0.03) v.sh = this.shD ??= v.sh; else this.shD = undefined;
  }
  get bareng() { return !!(this.r && this.fase === 'iring' || this.v && this.fase === 'tunggu') && this.lama > 0 && !this.f; }
  // ---- menyapa kawan yang sedang menunggu ----
  aksi(L) {
    const G = this.G, p = G.p, k = G.kk, v = this.v; if (!v || this.fase !== 'tunggu' || v.v > 0.15 || !TOKOH[this.n] || !G.akrab.kenal(this.n) || G.cerita.bc || G.balap || p.v > 1.5 || p.crash > 0 || (k.on && (k.fase !== 'jalan' || k.kerja || k.tj)) || Math.hypot(v.x - p.x, v.z - p.z) > (k.on ? 2.8 : 4.4)) return; const n = this.n;
    L.push({ t: 'Sapa ' + TOKOH[n].nama, k: L.length ? 'dua' : '', f: () => G.rawat.turunDulu(() => { if (k.tt) k.lepasTuntun(); if (!G.cerita.bc && this.v === v) { G.akrab.sapa(n, { x: v.x, y: v.y, z: v.z, yaw: v.yaw, spd: 1, o: { mata: 1.42 } }); if (G.cerita.bc) G.cerita.bc.kw = 1; this.tg = Math.max(this.tg, (this.lama > 60 ? 90 : 35) - 9); } }) });
  }
}
