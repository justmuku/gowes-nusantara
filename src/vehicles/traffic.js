// Lalu lintas. Indonesia: jalan di kiri. Titik acuan kendaraan = as depan yang menyusuri jalur; as belakang mengikuti seperti
// kendaraan sungguhan, jadi belokan, pindah lajur, dan ekor truk bergerak wajar dengan sendirinya.
import * as THREE from 'three';
import { V } from './models.js';
import { K } from './muat.js';
import { Korban, bisaJatuh } from './korban.js';
import { Pejalan } from '../orang/pejalan.js';
import { Batch, rgb } from '../gfx/geo.js';
import { uberDalam, uberKend, U } from '../gfx/material.js';
import { Noda } from '../gfx/noda.js';
import { nodes, pointAt, region, nearestRoad } from '../world/map.js';
import { clamp, damp, lerp, wrapPi } from '../core/util.js';
const CAR = ['#e8e8e6', '#1c1e22', '#8f969c', '#9c1f1c', '#23406e', '#c9b89a', '#5a6066', '#f2f2f0'].map(rgb), ANG = ['#1f6fc0', '#2f9a48', '#d83a2a', '#e88a1c'].map(rgb), MTR = ['#c22a22', '#1d1f24', '#2558a8', '#e6e6e4', '#2a8a5a', '#d0a020'].map(rgb), TRK = ['#d8b020', '#2f8a58', '#b83028', '#2a6ab0'].map(rgb), GRB = ['#1f64b4', '#2a78bc', '#b82a22', '#f0ede2'].map(rgb), GRM = ['#1c7a46', '#2c8a50', '#c8881c', '#f0ede2'].map(rgb), JRS = ['#e0402c', '#f0c020', '#2a80c8', '#30a060', '#f0f0f0', '#e06aa0', '#7a50b0', '#18c0c0'].map(rgb);
const WRN = {}; const tintOf = (t, r) => { const L = V[t].cat ? WRN[t] ||= V[t].cat.map(rgb) : t === 'angkot' ? ANG : t === 'truk' || t === 'pickup' || t === 'pasir' ? TRK : t === 'bus' ? [[0.9, 0.9, 0.88], [0.75, 0.8, 0.86]] : t === 'becak' ? ANG : t === 'gerobak' ? GRB : t === 'mieayam' ? GRM : V[t].L < 2.3 ? (t === 'goweser' ? JRS : MTR) : CAR; return L[Math.floor(r * L.length)]; };
// a percepatan, b rem nyaman, lat percepatan menyamping saat menikung, s0 jarak henti, T jeda detik, r jarak mulai belok, g goyang bodi
const WATAK = { motor: { a: 2.4, b: 3, lat: 3.4, s0: 1.1, T: 0.8, r: 1.6, g: 0 }, mobil: { a: 1.7, b: 2.5, lat: 2.3, s0: 1.7, T: 1.25, r: 3.4, g: 0.0125 }, besar: { a: 0.8, b: 1.8, lat: 1.25, s0: 2.3, T: 1.7, r: 5.8, g: 0.021 }, kayuh: { a: 0.7, b: 2, lat: 2, s0: 1, T: 1, r: 1.6, g: 0 } };
const watak = (m) => (m.big ? WATAK.besar : m.eng ? (m.motor ? WATAK.motor : WATAK.mobil) : WATAK.kayuh);
// yang memang pelan atau sedang berhenti di pinggir: wajar untuk disalip
const pelan = (o) => { const m = o.t && V[o.t]; return !!m && (m.dorong || m.dagang || m.kayuh || m.kuda || m.sp < 0.45 || o.stop > 0 || o.diam > 0 || o.korban); };
const AS = {}; const as = (t) => AS[t] || (AS[t] = (() => { const m = V[t]; if (m.poros) return { f: m.poros[0], r: m.poros[1], wb: m.poros[0] - m.poros[1] }; const z = (K[m.m]?.sw || []).filter((s) => s[3] === 2 && Math.abs(s[1]) > 0.3).map((s) => s[1] + (m.maju || 0)), f = z.length > 1 ? Math.max(...z) : m.L * 0.32, r = z.length > 1 ? Math.min(...z) : -m.L * 0.3; return { f, r, wb: f - r }; })());
const tA = {}, tB = {}, R = Math.random;
const kubik = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }, dkubik = (a, b, c, d, t) => { const u = 1 - t; return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c); };

export class Traffic {
  constructor(scene, mat, world, terr, q) {
    this.world = world; this.terr = terr; this.q = q; this.B = {}; this.list = []; this.dens = 1; this.T = 0; this.time = 0;
    const mK = uberKend(); for (const [k, v] of Object.entries(V)) this.B[k] = v.opsi.map((o) => o.geo.map((g, l) => { const b = new Batch(g, v.eng && l < 2 && !v.motor ? mK : mat, k === 'goweser' ? 16 : v.ped ? 30 : 12, l < 2); if (v.ped || v.kayuh || v.dorong || v.kuda) b.mesh.customDepthMaterial = this.dm ||= uberDalam(); scene.add(b.mesh); return b; }));
    this.nd = new Noda(scene, 80); this.kb = new Korban(scene, mat, terr, world); this.kb.jalur = (e, v) => this.lane(e, v); this.kb.tempat = (v) => { v.s = clamp(v.s + as(v.t).f * v.dir, 1, v.e.len - 1); v.nx = v.turn = null; v.shv = 0; v.st = v.rl = v.rlv = 0; this.place(v, 0, true); };
    this.kinds = Object.keys(V).filter((k) => V[k].w); this.near = []; this.ev = []; this.glow = []; this.pj = new Pejalan(this); this.asal = null; this.tamu = []; // main bareng: asal = pengikut lalu lintas teman, tamu = teman yang menonton lalu lintas ini
  }
  // benar bila titik ini tidak terlihat kamera (di belakang) atau lebih jauh dari D
  luarPandang(v, D) { for (const t of this.tamu) { const dx = v.x - t.k.x, dz = v.z - t.k.z, d = Math.hypot(dx, dz); if (d < Math.min(D, 125) && !(dx * Math.sin(t.k.yaw) + dz * Math.cos(t.k.yaw) < d * 0.1 && d > 32)) return false; } const c = this.kam; if (!c) return true; const dx = v.x - c.position.x, dz = v.z - c.position.z, d = Math.hypot(dx, dz), e = c.matrixWorld.elements, f = -(dx * e[8] + dz * e[10]) / (Math.hypot(e[8], e[10]) || 1); return d > D || (f < d * 0.35 && d > 28); }
  get peds() { return this.pj.list; }
  clear() { this.kb.bersih(); this.list.length = 0; this.pj.list.length = 0; }
  ok(t, e) { const v = V[t], id = e.t.id; if (id > 4) return false; if (id === 4) return v.motor && t !== 'becak' && !v.dorong; if (id === 3) return v.motor; return !v.city || id < 2 || region(e.x[e.n >> 1], e.z[e.n >> 1]).kampung > 0.4; }
  // gerobak, becak, delman, dan sepeda selalu menyusuri tepi jalan
  lane(e, v) { const m = V[v.t], big = !m.motor; if (m.dorong || m.dagang || m.kayuh || m.kuda) return Math.max(e.t.hw - m.W / 2 - (e.t.hw < 3 ? 0.12 : 0.3), 0.9); if (e.t.lanes === 2) return v.fast ? 1.9 : big ? 5.1 : 5.7; return big ? Math.max(e.t.hw * 0.47, 1.3) : Math.min(e.t.hw - 0.9, e.t.hw * 0.62); }
  vmax(v) { return Math.max(1.1, v.e.t.speed * V[v.t].sp * v.k * (this.malam ? 1.05 : 1) * (1 - 0.2 * (this.hujan || 0))); }

  baru(t, e, s) { return { t, e, dir: 1, s, k: 0.85 + R() * 0.3, fast: R() < 0.4, tint: tintOf(t, R()), ph: R() * 6, sh: 0, shv: 0, want: 0, block: 0, stop: 0, a: 0, st: 0, rl: 0, rlv: 0, pt: 0, tk: R() * 0.3, id: R(), sabar: 3 + R() * 4, op: Math.floor(R() * V[t].opsi.length) }; }
  spawn(p, far) { // pilih titik jalan acak pada jarak wajar
    for (let q = 0; q < 14; q++) {
      const fr = R() < 0.62, a = fr ? p.yaw + (R() - 0.5) * 0.16 + (R() < 0.28 ? Math.PI : 0) : R() * 6.283, d = far ? 30 + R() * 170 : 125 + R() * 80, r = nearestRoad(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d); if (!r.e || r.edge > 40) continue; const e = r.e, s = r.s; let W = 0; const c = this.kinds.filter((t) => this.ok(t, e)); if (!c.length) continue; for (const t of c) W += V[t].w; let u = R() * W, t = c[0]; for (const k of c) { u -= V[k].w; if (u <= 0) { t = k; break; } } if (this.list.filter((v) => v.t === t).length >= 11) continue;
      const v = this.baru(t, e, s);
      { const i = Math.min(e.n, Math.round(s / e.ds)), tw = (p.x - e.x[i]) * e.tx[i] + (p.z - e.z[i]) * e.tz[i] > 0 ? 1 : -1; v.dir = fr && R() < 0.72 ? tw : -tw; } v.off = this.lane(e, v); v.v = this.vmax(v) * 0.9; this.place(v, 0, true); if (Math.hypot(v.x - p.x, v.z - p.z) < (far ? 24 : 62) || (!far && !this.luarPandang(v, 165))) continue; if (this.list.some((o) => Math.hypot(o.x - v.x, o.z - v.z) < 12)) continue; { const sisa = v.dir > 0 ? e.len - v.s : v.s; if (sisa < 62) { this.rencana(v); v.v = Math.min(v.v, Math.sqrt(v.nx.v ** 2 + 2 * watak(V[t]).b * 0.55 * Math.max(0, sisa - v.nx.r))); } } this.list.push(v); return;
    }
  }

  // ---- letak: as depan di jalur, as belakang terseret ----
  place(v, d = 0, baru = false) {
    const X = as(v.t); let fx, fz, fy, hx, hz;
    if (v.turn) { const u = v.turn, q = clamp(u.d / u.L) * (u.T.length - 1), i = Math.min(u.T.length - 2, Math.floor(q)), t = lerp(u.T[i], u.T[i + 1], q - i); fx = kubik(u.a.x, u.c.x, u.g.x, u.b.x, t); fz = kubik(u.a.z, u.c.z, u.g.z, u.b.z, t); fy = lerp(u.a.y, u.b.y, clamp(u.d / u.L)); hx = dkubik(u.a.x, u.c.x, u.g.x, u.b.x, t); hz = dkubik(u.a.z, u.c.z, u.g.z, u.b.z, t); const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l; }
    else { const p = pointAt(v.e, v.s, -(v.off - v.sh) * v.dir, tA); fx = p.x; fz = p.z; fy = p.y; hx = p.tx * v.dir; hz = p.tz * v.dir; }
    v.fx = fx; v.fz = fz; v.fy = fy; v.hf = Math.atan2(hx, hz); let dx = fx - (v.rx ?? 1e9), dz = fz - (v.rz ?? 1e9), l = Math.hypot(dx, dz); if (baru || l > X.wb + 6 || l < 0.05) { dx = hx; dz = hz; l = 1; v.ry = v.turn ? fy : pointAt(v.e, v.s - X.wb * v.dir, 0, tB).y; } dx /= l; dz /= l; v.rx = fx - dx * X.wb; v.rz = fz - dz * X.wb; if (!baru) v.ry += (fy - v.ry) * Math.min(1, d / X.wb);
    v.yaw = Math.atan2(dx, dz); v.gr = clamp((fy - v.ry) / X.wb, -0.4, 0.4); v.x = v.rx - dx * X.r; v.z = v.rz - dz * X.r; v.y = v.ry - X.r * v.gr + 0.03;
  }

  // ---- rencana di simpang berikutnya: ruas mana, lengkungnya, dan laju aman ----
  rencana(v) {
    const id = v.dir > 0 ? v.e.b : v.e.a, n = nodes[id], w = watak(V[v.t]), iE = v.dir > 0 ? v.e.n : 0, hx = v.e.tx[iE] * v.dir, hz = v.e.tz[iE] * v.dir; let c = n.edges.filter((e) => e !== v.e && this.ok(v.t, e)), W = 0; if (!c.length) c = [v.e];
    const bobot = c.map((e) => { const st = e.a === id, i = st ? 0 : e.n, d = st ? 1 : -1, k = Math.max(0.12, 0.55 + (e.tx[i] * d * hx + e.tz[i] * d * hz)) * (e.t.id < 3 ? 1.3 : 0.6); W += k; return k; }); let u = R() * W, e = c[0]; for (let i = 0; i < c.length; i++) { u -= bobot[i]; if (u <= 0) { e = c[i]; break; } }
    const balik = e === v.e, dir = balik ? -v.dir : e.a === id ? 1 : -1, r = Math.min(n.r + w.r, v.e.len * 0.45), r2 = Math.min(n.r + w.r, e.len * 0.45), s = dir > 0 ? r2 : e.len - r2, off = this.lane(e, v), b0 = pointAt(e, s, 0, {}), ang = wrapPi(Math.atan2(b0.tx * dir, b0.tz * dir) - Math.atan2(hx, hz)), kiri = ang > 0.35;
    const sh = kiri && V[v.t].big && e.t.lanes === 2 ? off - 2.4 : kiri && V[v.t].big ? off * 0.35 : 0, b = pointAt(e, s, -(off - sh) * dir, {}); v.nx = { id, n, e, dir, s, r, off, sh, b: { x: b.x, y: b.y, z: b.z }, hx: b.tx * dir, hz: b.tz * dir, ang, jns: balik ? 'balik' : kiri ? 'kiri' : ang < -0.35 ? 'kanan' : 'lurus' };
    const a = pointAt(v.e, v.dir > 0 ? v.e.len - r : r, -v.off * v.dir, {}); v.nx.kv = this.lengkung({ x: a.x, y: a.y, z: a.z }, hx, hz, v.nx); const Rr = v.nx.kv.L / Math.max(0.05, Math.abs(ang)); v.nx.v = v.nx.jns === 'lurus' ? 99 : clamp(Math.sqrt(w.lat * Rr), balik ? 1.6 : 2.3, 99); v.nx.P = Array.from({ length: 7 }, (_, i) => { const t = i / 6, k = v.nx.kv; return [kubik(k.a.x, k.c.x, k.g.x, k.b.x, t), kubik(k.a.z, k.c.z, k.g.z, k.b.z, t)]; });
  }
  lengkung(a, hx, hz, x) { const b = x.b, D = Math.hypot(b.x - a.x, b.z - a.z), det = hx * x.hz - hz * x.hx; let p, q; if (x.jns === 'balik') p = q = Math.max(2, D * 0.68); else if (Math.abs(det) < 0.2) p = q = D * 0.36; else { const t = ((b.x - a.x) * x.hz - (b.z - a.z) * x.hx) / det, u = ((b.x - a.x) * hz - (b.z - a.z) * hx) / det; p = t > 0 ? Math.min(t, D) * 0.6 : D * 0.36; q = u < 0 ? Math.min(-u, D) * 0.6 : D * 0.36; }
    const k = { a, b, c: { x: a.x + hx * p, z: a.z + hz * p }, g: { x: b.x - x.hx * q, z: b.z - x.hz * q }, d: 0 }, N = 14, L = [0]; let px = a.x, pz = a.z; for (let i = 1; i <= N * 2; i++) { const t = i / (N * 2), X = kubik(a.x, k.c.x, k.g.x, b.x, t), Z = kubik(a.z, k.c.z, k.g.z, b.z, t); L.push(L[i - 1] + Math.hypot(X - px, Z - pz)); px = X; pz = Z; } k.L = Math.max(1, L[N * 2]); k.T = Array.from({ length: N + 1 }, (_, i) => { const s = k.L * i / N; let j = 0; while (j < N * 2 - 1 && L[j + 1] < s) j++; return (j + clamp((s - L[j]) / (L[j + 1] - L[j] || 1))) / (N * 2); }); return k; }
  masuk(v) { const x = v.nx, k = this.lengkung({ x: v.fx, y: v.fy, z: v.fz }, Math.sin(v.hf), Math.cos(v.hf), x); v.lw = v.e; v.e = x.e; v.dir = x.dir; v.s = x.s; v.off = x.off; v.sh = x.sh; v.want = 0; v.shv = 0; v.slip = 0; k.id = x.id; k.jns = x.jns; k.v = x.v; k.P = x.P; k.ang = x.ang; v.turn = k; v.nx = null; v.tg = 0; }
  signal(n, axis) { const t = (this.time + n.signal.t) % 26, g = axis ? t - 13 : t; return g >= 0 && g < 9.5 ? 'g' : g >= 9.5 && g < 12 ? 'y' : 'r'; }

  // jalan keluar simpang masih penuh? jangan masuk supaya simpang tidak terkunci
  buntu(v, m) { const x = v.nx; for (const o of this.list) { if (o === v || o.e !== x.e || o.dir !== x.dir || o.v > 1.2) continue; const g = (o.s - x.s) * x.dir; if (g > -3 && g < m.L + 3.5 + V[o.t].L / 2 && Math.abs((o.off - o.sh) - (x.off - x.sh)) < 2.2) return true; } return false; }
  // siapa yang harus mengalah? hanya dihitung bila lengkung jalurnya benar-benar bersilangan
  mengalah(v, sisa, simp) {
    const x = v.nx, L = simp.get(x.id); if (!L || L.length < 2) return false; const m = V[v.t], eta = sisa / Math.max(v.v, 2.2), pr = (o, k, e) => (o.turn ? 9 : 0) + (3 - Math.min(3, e.t.id)) * 1.5 + (k === 'lurus' ? 1 : k === 'kiri' ? 0.4 : 0); let me = pr({}, x.jns, v.e);
    for (const q of L) { const o = q.v; if (o === v || o.diam > 0 && !o.turn) continue; const y = o.turn || o.nx; if (!y || (o.lw === v.e && o.turn) || o.e === v.e && o.dir === v.dir && !o.turn) continue; if (!o.turn && x.n.signal && q.merah) continue; const jr = (m.W + V[o.t].W) / 2 + 0.7; let kena = false; for (const a of x.P) { for (const b of y.P) if (Math.abs(a[0] - b[0]) < jr && Math.abs(a[1] - b[1]) < jr) { kena = true; break; } if (kena) break; } if (!kena) continue;
      if (o.turn) { if (o.turn.d / o.turn.L < 0.8) return true; continue; } const he = pr({}, y.jns, o.e); if (q.eta > eta + 2.6) continue; if (he > me + 0.2 || (Math.abs(he - me) <= 0.2 && (q.eta < eta - 0.3 || (Math.abs(q.eta - eta) <= 0.3 && o.id < v.id)))) return true; }
    return false;
  }

  update(dt, pl, cam, extra = []) {
    this.time += dt; this.pl = pl; this.kam = cam; let N = Math.round(this.q.traffic * this.dens * (this.ramai || 1) * (this.malam ? 0.6 : 1)); this.T -= dt;
    if (this.asal) { if (this.T <= 0) { this.T = 0.25; const L = (v) => v.jauh ? !v.mati : v.korban || v.acak || !v.mati && !this.luarPandang(v, 60); this.list = this.list.filter(L); this.pj.list = this.pj.list.filter(L); } } else if (this.T <= 0) { this.T = 0.25; const PS = [pl, ...this.tamu.filter((t) => Math.hypot(t.k.x - pl.x, t.k.z - pl.z) > 45).map((t) => t.k)], N0 = N; { const jauh = PS.length > 1 ? Math.min(1, Math.hypot(PS[1].x - pl.x, PS[1].z - pl.z) / 160) : 0; N = Math.round(N0 * (1 + 0.8 * jauh)); } if (this.isiT) { const k = this.isiT; this.isiT = null; for (let i = 0; i < 10; i++) { this.spawn(k, true); if (i < 4) { this.first = true; this.pj.isi(k, PS); this.first = false; } } } this.putarP = ((this.putarP || 0) + 1) % PS.length; const pp = PS[this.putarP]; this.list = this.list.filter((v) => { let d = 1e9; for (const q of PS) d = Math.min(d, Math.hypot(v.x - q.x, v.z - q.z)); return v.korban || (!v.mati && (d < 215 || (d < 260 && !this.luarPandang(v, 9e9)))); }); if (this.list.length > N + 2) { const i = this.list.findIndex((v) => !v.korban && this.luarPandang(v, 95)); if (i >= 0) this.list.splice(i, 1); } for (let i = 0; i < 2 && this.list.length < N; i++) this.spawn(pp, this.first); this.pj.isi(pp, PS); }
    const P = { x: pl.x, z: pl.z, v: pl.v, W: 0.6, L: pl.kaki ? 0.6 : 1.8, player: true, yaw: pl.yaw, crash: pl.crash }, all = [...this.list, P, ...extra]; if (pl.parkir) all.push({ x: pl.parkir.x, z: pl.parkir.z, v: 0, W: 0.6, L: 1.7, player: true, yaw: pl.parkir.yaw, crash: 0, diam: 9 }); const dekatP = this.pj.list.filter((p) => !p.korban && Math.abs(p.o) < p.e.t.hw + 0.5 || p.korban); this.near = []; if (pl.crash > 0 && pl.rx !== undefined) all.push({ x: pl.rx, z: pl.rz, v: 0, W: 0.8, L: 1, orang: 1, yaw: 0, diam: 9 }); for (const p of dekatP) all.push({ x: p.x, z: p.z, v: 0, W: 0.7, L: 0.5, orang: 1, yaw: p.yaw, p }); if (this.satwa) for (const p of this.satwa) if (p.jln) all.push({ x: p.x, z: p.z, v: 0, W: V[p.t].W, L: V[p.t].L, orang: 1, yaw: p.yaw });
    // siapa saja yang mendekati tiap simpang
    const simp = new Map(), taruh = (id, o) => { const L = simp.get(id); if (L) L.push(o); else simp.set(id, [o]); }; for (const v of this.list) { if (v.korban || v.jauh) continue; if (v.turn) taruh(v.turn.id, { v, eta: 0 }); else { const sisa = (v.dir > 0 ? v.e.len - v.s : v.s); if (sisa < 62) { if (!v.nx) this.rencana(v); const left = sisa - v.nx.r; if (left < 45) { const q = { v, eta: left / Math.max(v.v, 2.2) }; if (v.nx.n.signal) q.merah = this.signal(v.nx.n, Math.abs(v.e.tx[v.dir > 0 ? v.e.n : 0]) > 0.5 ? 0 : 1) !== 'g'; taruh(v.nx.id, q); } } } }
    for (const v of this.list) if (v.jauh) this.maya(v, pl); else this.gerak(v, dt, pl, all, simp);
    if (this.first && this.asal) this.asal.mintaIsi(); this.first = false; let dr = 0; for (const v of [...this.near, ...extra]) { const dx = v.x - pl.x, dz = v.z - pl.z, f = dx * Math.sin(pl.yaw) + dz * Math.cos(pl.yaw), l = Math.abs(dx * Math.cos(pl.yaw) - dz * Math.sin(pl.yaw)); const L = v.L || V[v.t].L, W = v.W || V[v.t].W; if (f > 0.8 && f < L / 2 + 6 && l < W / 2 + 0.4 && v.v > 3) dr = Math.max(dr, (1 - (f - L / 2) / 7) * Math.min(1, W / 1.2 + 0.3)); } pl.draft = damp(pl.draft, clamp(dr), 2, dt); // drafting
    this.pj.langkah(dt, pl); if (this.kb.list.length || this.kb.butir.length) this.kb.langkah(dt, this.near.filter((v) => !v.korban).map((v) => ({ ent: v, x: v.x, y: v.y, z: v.z, yaw: v.yaw, HL: V[v.t].L / 2, HW: V[v.t].W / 2, H: V[v.t].motor ? 1.3 : V[v.t].H })), pl); this.draw(cam, extra);
  }

  // kendaraan milik teman: letaknya sudah diatur (npc.js), di sini hanya jarak & senggolannya
  maya(v, pl) { v.d = Math.hypot(v.x - pl.x, v.z - pl.z); v.fx = v.x; v.fz = v.z; if (v.korban) { v.sein = 0; return; } if (v.d < 45) this.near.push(v); this.senggol(v, V[v.t], pl, v.d); }
  gerak(v, dt, pl, all, simp) {
    if (v.korban) { v.d = Math.hypot(v.x - pl.x, v.z - pl.z); v.sein = 0; return; } if (v.oleng) { v.olT += dt; v.oleng = v.olA * Math.sin(v.olT * 9) * Math.exp(-v.olT * 1.7); if (v.olT > 2.6) v.oleng = 0; }
    const m = V[v.t], w = watak(m), X = as(v.t), hx = Math.sin(v.yaw), hz = Math.cos(v.yaw), dp0 = Math.hypot(v.x - pl.x, v.z - pl.z), lip = m.L / 2 - X.f; let v0 = this.vmax(v), hal = [], sisa = 1e9; // hal: penghalang {g: jarak, v: laju}
    if (v.diam > 0) { v.diam -= dt; v0 = 0; } if (v.batal > 0) { v.batal -= dt; v0 = Math.min(v0, Math.max(1.2, (v.sal?.v || 0) - 2)); }
    const turunKe = (vt, d) => { v0 = Math.min(v0, Math.sqrt(vt * vt + 2 * w.b * 0.62 * Math.max(0, d))); };
    if (v.turn) v0 = Math.min(v0, v.turn.v, v.turn.jns === 'lurus' ? 99 : 9);
    else {
      const e = v.e, i0 = clamp(Math.round(v.s / e.ds), 0, e.n); for (let j = 1; j <= 7; j++) { const a = i0 + v.dir * (j - 1), b = a + v.dir * 2; if (b < 0 || b > e.n) break; const c = Math.abs(e.tx[a] * e.tz[b] - e.tz[a] * e.tx[b]) / (2 * e.ds); if (c > 0.004) turunKe(Math.sqrt(w.lat / c), (j - 1) * e.ds); }
      sisa = (v.dir > 0 ? e.len - v.s : v.s) - (v.nx ? v.nx.r : 0);
      if (v.nx) { const x = v.nx; turunKe(x.v, sisa); if (x.n.signal && sisa > -1) { const ax = Math.abs(e.tx[v.dir > 0 ? e.n : 0]) > 0.5 ? 0 : 1, sg = this.signal(x.n, ax), garis = sisa + x.r - x.n.r * (x.n.edges.length > 2 ? 1.38 : 1) - 4.5 - lip; if ((sg === 'r' && !(x.jns === 'kiri' && v.id < 0.35)) || (sg === 'y' && garis > v.v * v.v / (2 * w.b * 1.5))) { if (garis > -2.2) hal.push({ g: Math.max(0.05, garis + w.s0 - 0.5), v: 0, lampu: 1 }); } }
        if (sisa < 26 && sisa > -0.6) { const penuh = this.buntu(v, m), ragu = penuh || this.mengalah(v, sisa, simp) && (v.tg || 0) < v.sabar; if (ragu) { hal.push({ g: Math.max(0.05, sisa - lip + w.s0 + 0.4), v: 0 }); if (v.v < 1 && !penuh) v.tg = (v.tg || 0) + dt; } } }
      for (const b of dp0 < 90 ? this.world.bumps : []) { if (!b || b.t !== 'polisitidur') continue; const dx = b.x - v.fx, dz = b.z - v.fz; if (Math.abs(dx) > 20 || Math.abs(dz) > 20) continue; const f = dx * hx + dz * hz; if (f > -1.6 && Math.abs(dx * hz - dz * hx) < 3) turunKe(m.motor ? 3.4 : 2.2, f - 0.5); }
    }
    // kendaraan, orang, dan pemain di depan; koridornya melengkung mengikuti setir
    const kl = Math.tan(clamp(v.st, -0.6, 0.6)) / X.wb; const e0 = v.e; let lead = null, lg = 1e9, onc = 88, dorong = 0, beradu = 0; v.tk -= dt; const pikir = v.tk <= 0; if (pikir) v.tk = 0.22 + R() * 0.08; const S = pikir ? [] : null;
    for (const o of all) { if (o === v) continue; const dx = o.x - v.x, dz = o.z - v.z; if (dx > 88 || dx < -88 || dz > 88 || dz < -88) continue; const f = dx * hx + dz * hz, l = dx * hz - dz * hx - kl * f * Math.abs(f) * 0.5, V2 = o.L ? o : V[o.t], rel = Math.cos((o.yaw ?? 0) - v.yaw); if (!o.orang && !o.player && f > -0.2 && f < (m.L + V2.L) / 2 + 0.15) { const l0 = dx * hz - dz * hx, tb = (m.W + V2.W) / 2 + 0.1 - Math.abs(l0); if (tb > 0 && Math.abs(rel) > 0.6) { dorong += (l0 > 0 ? 1 : -1) * Math.min(tb, 0.5); if (rel > 0) beradu = 1; } } const se = !v.turn && o.e === e0 && o.off !== undefined && !o.turn && !o.korban && !o.jauh, le = se ? (o.dir === v.dir ? 1 : -1) * (o.off - o.sh) - (v.off - v.sh) : dx * hz - dz * hx; if (S && f > -14) S.push({ o, f, l: le, W: V2.W, L: V2.L, vf: (o.v || 0) * rel, rel }); if (f < 0.4) continue; if (rel < -0.4 && o.slip > 0 && o.sh > 0.7 && !(v.slip > 0 && v.sh > 0.7) && f < 55 && !v.turn && e0 === o.e && Math.abs(l + clamp(o.want - o.sh, -2.5, 2.5)) < (m.W + V2.W) / 2 + 0.2) hal.push({ g: Math.max(0.4, (f - (m.L + V2.L) / 2) * (o.v > v.v + 3 ? 0.35 : 0.55)), v: 0, o }); if (rel < -0.4 && !o.player && !o.orang && l < 1 && l > -7) onc = Math.min(onc, f);
      if (v.nekat > 0 && o.turn && v.id < o.id && rel < 0.85) continue; if (f - (m.L + V2.L) / 2 < (rel < 0 ? -0.5 : -1.2) && !o.orang) continue; if (f > 62) continue; if (rel < -0.4 && v.mc > 2.5 && Math.abs(l) > (m.W + V2.W) / 2 - 0.55) continue; const lb = (m.W + V2.W) / 2 + (o.orang ? 0.45 : 0.26); if (Math.abs(se ? Math.abs(le) < Math.abs(l) ? le : l : l) < lb && (rel > -0.5 || f < 9)) { const g = f - (m.L + V2.L) / 2; if (se && Math.abs(le + (v.want - v.sh) * clamp(g / 5)) > (m.W + V2.W) / 2 + 0.12) continue; const lolos = v.slip > 0 && o === v.sal && v.v < 2.4 && Math.abs(v.want - v.sh) > 0.15; hal.push({ g: g - (o.orang ? 0.8 : (o.v || 0) < 0.3 && (o.player || !m.motor) ? 0.7 : 0) + (lolos ? 1.9 : 0), v: Math.max(0, (o.v || 0) * rel) + (lolos ? 0.6 : 0), o }); if (g < lg) { lg = g; lead = o; } } }
    v.ld = lead; v.lg = lg;
    // ---- laju: ikuti jarak aman (IDM), lalu haluskan percepatannya ----
    let ac = v.v <= v0 ? w.a * (1 - Math.pow(v.v / Math.max(v0, 0.1), 4)) : -Math.min(w.b * 1.3, (v.v - v0) * 1.7); if (v0 <= 0) ac = -w.b; for (const h of hal) { const s = w.s0 + Math.max(0, v.v * w.T * (h.lampu ? 0.35 : 1) + v.v * (v.v - h.v) / (2 * Math.sqrt(w.a * w.b))), g = Math.max(0.12, h.g), q = w.a * (s / g) ** 2; ac = Math.min(ac, v.v <= v0 ? w.a * (1 - Math.pow(v.v / Math.max(v0, 0.1), 4)) - q : -q); } if (beradu) ac = Math.min(ac, v.v > 0.8 ? -5 : 0.3); ac = clamp(ac, -8.5, w.a); if (this.dbg) v.dbg = hal.map((h) => (h.lampu ? 'lampu' : h.o ? h.o.t || (h.o.player ? 'pemain' : 'orang') : 'simpang') + ' ' + h.g.toFixed(1));
    const jr = ac < v.a ? (ac < -4 ? 40 : 9) : 4.5; v.a += clamp(ac - v.a, -jr * dt, jr * dt); let nv = v.v + v.a * dt; if (nv < 0.04 && ac <= 0.02) { nv = 0; if (v.a < 0) v.a = Math.min(0, v.a + dt * 12); } if (lead && lg < 0.25 && (lead.v || 0) < 0.5) nv = Math.min(nv, 0.05); v.v = Math.max(0, nv);
    // klakson & kesabaran terhadap pemain
    if (lead?.player && lg < 12 && v.v < v0 * 0.7) { v.block += dt; if (v.block > 1.8) { v.block = -3 - R() * 4; this.ev.push(['klakson', v]); } } else if (v.block > 0) v.block -= dt;
    if (pikir && !v.turn) { this.lajur(v, m, w, S, lead, lg, onc, v0, sisa); this.samping(v, m, S); }
    // angkot & bus menepi menjemput penumpang
    if (m.stop && !v.turn) { if (v.stop > 0) { const tj = v.off - (v.e.t.hw - m.W / 2 - 0.25); if (v.ths > 0) { v.ths -= dt; v.want = v.sh; } else v.want = Math.min(0, tj); v.slip = 1; if (Math.abs(v.sh - v.want) < 0.45 || v.stop < 3) { v.stop -= dt; v.diam = Math.max(v.diam || 0, 0.12); } if (v.stop <= 0) v.slip = 0.3; } else if (R() < dt * (m.dagang ? 0.035 : 0.02) && sisa > 45 && v.s > 25 && v.s < v.e.len - 25) { v.stop = m.dagang ? 16 + R() * 16 : 3.5 + R() * 4; v.beli = 0; } }
    if (m.dagang) { // gerobak: menunggu, melayani, lalu jalan lagi
      const henti = v.v < 0.1, kl = henti && v.stop > 0 ? 1 : 0; if (kl && !v.beli) { v.beli = 1; this.pj.pembeli(v); } v.cl ??= 0; if (henti && kl !== v.cl) { v.cw = damp(v.cw || 0, 0, 9, dt); if (v.cw < 0.06) v.cl = kl; } else v.cw = damp(v.cw || 0, henti ? 1 : 0, 5, dt);
    }
    if (m.kuda) v.cw = damp(v.cw || 0, v.v < 0.15 ? 1 : 0, 5, dt);
    // geser menyamping halus, sebanding laju
    { const lim = Math.min(1.5, (v.v < 4 ? 0.62 : 0.3) * v.v + 0.01), t = clamp((v.want - v.sh) * 1.25, -lim, lim); v.shv = damp(v.shv, t, 3.2, dt); if (!v.turn) v.sh += v.shv * dt; if (dorong) { if (!v.turn) { v.sh += clamp(dorong * 2, -0.9, 0.9) * dt; } } }
    const d = v.v * dt; v.ph += d; v.brk = v.a < -0.7 || v.v < 0.2; const y0 = v.yaw;
    if (v.turn) { v.turn.d += d; if (v.turn.d >= v.turn.L) { v.s += (v.turn.d - v.turn.L) * v.dir; v.turn = null; } } else { v.s += d * v.dir; if (v.nx && (v.dir > 0 ? v.e.len - v.s : v.s) <= v.nx.r) { if (v.nx.jns === 'balik' && this.luarPandang(v, 190)) v.mati = 1; this.place(v, d); this.masuk(v); } } this.place(v, d);
    // setir, miring, dan ayunan bodi
    v.st = damp(v.st, clamp(wrapPi(v.hf - v.yaw), -0.62, 0.62), 12, dt); const yr = clamp(wrapPi(v.yaw - y0) / Math.max(dt, 1e-3), -1.6, 1.6), la = v.v * yr; if (m.motor) { v.rl = damp(v.rl, m.dorong ? 0 : -clamp(Math.atan(la / 9.8) * 1.05, -0.52, 0.52), 5.5, dt); v.pt = damp(v.pt, -v.a * 0.006, 6, dt); } else { v.rlv += ((la * w.g - v.rl) * 46 - v.rlv * 5.4) * dt; v.rl = clamp(v.rl + v.rlv * dt, -0.075, 0.075); v.ptv = (v.ptv || 0) + ((-v.a * (m.big ? 0.0055 : 0.0085) - v.pt) * 60 - (v.ptv || 0) * 7) * dt; v.pt = clamp(v.pt + v.ptv * dt, -0.05, 0.05); }
    if (v.nekat > 0) v.nekat -= dt; else if (v.turn && v.mc > 1.4) v.nekat = 4; v.mc = v.v < 0.25 && !(v.diam > 0) && !hal.some((h) => h.lampu) ? (v.mc || 0) + dt : 0; if (v.mc > 14 && this.luarPandang(v, 170)) v.mati = 1; // jalan keluar terakhir bila terkunci, di luar pandangan
    v.sein = v.turn ? (v.turn.jns === 'kiri' ? 1 : v.turn.jns === 'lurus' ? 0 : -1) : v.nx && sisa < 34 && v.nx.jns !== 'lurus' ? (v.nx.jns === 'kiri' ? 1 : -1) : v.stop > 0 ? 1 : v.slip && Math.abs(v.want - v.sh) > 0.5 ? (v.want > v.sh ? -1 : 1) : 0;
    const dp = Math.hypot(v.x - pl.x, v.z - pl.z); v.d = dp; if (dp < 45) this.near.push(v); this.senggol(v, m, pl, dp);
  }

  // ---- memilih posisi menyamping: menyalip, menyelinap (motor), menghindari lubang ----
  lajur(v, m, w, S, lead, lg, onc, v0, sisa) {
    if (v.stop > 0) return; const e = v.e, dua = e.t.lanes === 2, batKr = v.off - (e.t.hw - m.W / 2 - 0.15), batKn = v.off - (dua && !(v.mc > 4) ? m.W / 2 + 0.12 : -(e.t.hw - m.W / 2 - 0.2)), tengah = v.off - m.W / 2 - 0.1; // sh terkecil (tepi kiri) .. terbesar (kanan)
    const kosong = (sh, dp, bl, k = m.motor ? 0.22 : 0.4) => { const x = sh - v.sh; for (const q of S) { if (Math.abs(q.l + x) > (m.W + q.W) / 2 + k) continue; if (q.f > -(m.L + q.L) / 2 - bl - Math.max(0, q.vf - v.v) * 1.6 * (1 - Math.min(0.55, (v.tl || 0) * 0.05)) && q.f < dp + (m.L + q.L) / 2) return false; } return true; };
    // lawan arah yang akan berpapasan di posisi sh: waktu (detik) sampai bertemu
    const lawan = (sh) => { const x = sh - v.sh; let t = 99; for (const q of S) { if (q.rel > -0.4 || q.f < 1 || q.o.player || q.o.orang) continue; const l = q.l + x + clamp((q.o.want || 0) - (q.o.sh || 0), -2.5, 2.5); if (Math.abs(l) < (m.W + q.W) / 2 + 0.3) t = Math.min(t, Math.max(0, q.f - (m.L + q.L) / 2) / (Math.max(v.v, v0 * 0.8) + Math.max(1.2, -q.vf))); } return t; };
    const halang = lead && (lead.player || lead.orang || pelan(lead)), antre = lead && !halang && (lead.v || 0) < 2.2, lambat = lead && (lead.v || 0) < v0 * 0.78 && lg < 9 + v.v * 1.7 && !(antre && !m.motor), L2 = lead ? (lead.L || V[lead.t]?.L || 2) : 0, W2 = lead ? (lead.W || V[lead.t]?.W || 1) : 0;
    v.tl = lead && halang && lambat && v.v < 2.5 ? (v.tl || 0) + 0.26 : Math.max(0, (v.tl || 0) - 0.12);
    if (lambat && !(lead.orang && !(lead.diam > 0)) && !m.dorong && (sisa > (m.motor ? 14 : v.v < 2.5 && halang ? 18 : 30) || (m.motor && lead.v < 1)) && e.t.id !== 4) {
      const dx = lead.x - v.x, dz = lead.z - v.z, l = dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw), sempit = e.t.hw < 3 || v.tl > 3, nd = (W2 + m.W) / 2 + (lead.player ? (v.mc > 2.5 ? 0.42 : 0.9) : m.motor ? 0.32 : sempit ? 0.34 : 0.6), kn = Math.min(v.sh + nd - l, Math.max(batKn, v.sh + (W2 + m.W) / 2 + 0.24 - l)), kr = v.sh - nd - l, dv = Math.max(1.4, v0 * 0.85 - (lead.v || 0)), wk = Math.min(9, (Math.max(0, lg) + L2 + m.L + 3) / dv) * (1 - Math.min(0.4, v.tl * 0.04)); let pil = null; // makin lama tertahan, makin berani memakai celah
      if (kn <= batKn + 0.02 && kosong(kn, lg + L2 + 2.5, 1, sempit || m.motor ? 0.2 : 0.38) && (kn <= tengah + 0.05 || dua && kn <= batKn && !(v.mc > 4) || !antre && sisa > Math.min(v0, 9) * wk * 0.8 + 6 && lawan(kn) > wk + 0.9)) pil = kn; else if (m.motor && kr >= batKr && (lead.v || 0) < 5 && kosong(kr, lg + L2 + 2, 0.6)) pil = kr;
      if (pil !== null) { v.want = pil; v.slip = 1.6; v.sal = lead; return; }
    }
    const depanPelan = (sh) => S.some((q) => q.f > 0 && q.f < 13 + v.v * 2.4 && q.rel > 0.3 && pelan(q.o) && !(q.o.stop > 0 && V[q.o.t]?.eng) && Math.abs(q.l + sh - v.sh) < (m.W + q.W) / 2 + 0.25);
    if (!(v.slip > 0) && halang && lambat && !lead.orang && (dua || v.sh <= tengah + 0.1)) { v.want = Math.max(v.sh, Math.min(0, v.want)); return; } // belum ada celah: tahan posisi, jangan merapat lagi ke belakang gerobak
    if (v.slip > 0) { v.slip -= 0.25; // selesai menyalip: kembali bila lajur asal kosong; batal bila ada lawan arah
      if (Math.abs(v.sh - v.want) > 0.3 && v.slip <= 0 && v.v < 0.5) v.slip = 0.8; const disamping = v.sal && Math.hypot(v.sal.x - v.x, v.sal.z - v.z) < (m.L + (v.sal.L || V[v.sal.t]?.L || 2)) / 2 + 1.5, bahaya = v.sh > tengah && !dua && !disamping && (lawan(v.sh) < 2.2 || sisa < 16); if (v.slip <= 0 && !bahaya && depanPelan(0) && (dua || v.sh <= tengah + 0.1 || lawan(v.sh) > 3.5)) { v.slip = 0.5; return; } if ((v.slip <= 0 || bahaya) && (kosong(0, 5 + v.v * 0.4, 1.4) || v.mc > 2 && kosong(0, 1.5, -m.L * 0.35))) { v.want = 0; v.slip = 0; v.batal = 0; } else if (bahaya) { v.batal = 1; v.slip = 0.5; } else if (v.slip <= 0) v.slip = 0.3; return; }
    let t = 0; if (m.motor && !m.dorong) for (const h of this.world.holes) { if (!h) continue; const dx = h.x - v.fx, dz = h.z - v.fz; if (dx > 18 || dx < -18 || dz > 18 || dz < -18) continue; const f = dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw), l = dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw); if (f > 0.5 && f < 5 + v.v * 1.1 && Math.abs(l + v.sh) < 0.75) t = l + v.sh > 0 ? 0.85 : -0.85; } // kelok menghindari lubang
    if (t && (v.off - t > e.t.hw - 0.5 || v.off - t < 0.5)) t = -t; if (t === 0 || kosong(t, 6, 1)) v.want = t;
  }

  // ada yang tepat di samping pada arah geser? tahan dulu
  samping(v, m, S) { const x = v.want - v.sh; if (Math.abs(x) < 0.25) return; for (const q of S) { if (q.o.orang) continue; const ov = (m.L + q.L) / 2 + 0.5; if (q.f > ov || q.f < -ov - (Math.abs(x) > 0.9 ? Math.max(0, q.vf - v.v) * 1.3 : 0)) continue; const a = q.l + clamp(x, -0.7, 0.7); if (Math.abs(a) < (m.W + q.W) / 2 + 0.2 && Math.abs(a) < Math.abs(q.l) + 0.01) { v.want = v.sh; v.ths = 0.5; return; } } }
  senggol(v, m, pl, dp) { // tabrakan dgn pemain
    if (dp > m.L / 2 + 1.4 || pl.crash > 0) return; const hx = Math.sin(v.yaw), hz = Math.cos(v.yaw), dx = pl.x - v.x, dz = pl.z - v.z, f = dx * hx + dz * hz, l = dx * hz - dz * hx; if (Math.abs(f) >= m.L / 2 + 0.45 || Math.abs(l) >= m.W / 2 + 0.24) return;
    const rx = pl.v * Math.sin(pl.yaw) - v.v * hx, rz = pl.v * Math.cos(pl.yaw) - v.v * hz, rv = Math.hypot(rx, rz), kp = new THREE.Vector3(pl.v * Math.sin(pl.yaw), 0, pl.v * Math.cos(pl.yaw)), vv = v.v;
    // jalan kaki di samping kendaraan yang berhenti: cukup digeser sampai tidak menembus, tanpa menyenggol
    if (pl.kaki && v.v < 0.8 && rv < 2.6) { if (!pl.tembus) { const q = l > 0 ? 1 : -1, g = Math.min(0.03, m.W / 2 + 0.24 - Math.abs(l)); pl.x += hz * q * g; pl.z -= hx * q * g; } return; }
    if (rv > 3.2) { if (this.kb.tabrak(v, kp, l > 0 ? 1 : -1)) this.ev.push(['jatuhkan', v]); else if (!m.motor) { v.diam = 3 + R() * 2; this.lapor?.(v, 'diam', v.diam); this.ev.push(['klakson', v]); } pl.fall(v.t, new THREE.Vector3(vv * hx, 0, vv * hz)); }
    else { if (bisaJatuh(m)) { v.olT = 0; v.olA = clamp(0.05 + rv * 0.05, 0, 0.2) * (l > 0 ? -1 : 1); v.oleng = 0.001; this.lapor?.(v, 'oleng', 1); if (rv > 2.3 && R() < 0.5 && this.kb.tabrak(v, kp, l > 0 ? 1 : -1)) this.ev.push(['jatuhkan', v]); } pl.v *= 0.6; const q = l > 0 ? 1 : -1; pl.x += hz * q * 0.12; pl.z -= hx * q * 0.12; if (!(v.sgT > this.time)) this.ev.push(['senggol', v]); v.sgT = this.time + 1; }
  }

  // ---- gambar: jarak -> LOD; opsi = pilihan pengendara ----
  lod(d) { const k = this.q.lod || 1; return d < 24 * k ? 0 : d < 72 * k ? 1 : 2; }
  taruh(t, op, x, y, z, yaw, s, tint, ph, pitch, roll, bl = 0, lm = -1) { const b = this.B[t], c = this.C, d = Math.hypot(x - c.x, z - c.z), bt = b[op % b.length][this.lod(d)]; if (bt.add(x, y, z, yaw, s, tint, ph, pitch, roll, s, bl) !== -1 && lm >= 0) bt.lampu(lm); if (d < 70) { const v = V[t], two = v.L < 2.3 && !v.ped && !v.dorong; this.nd.add(x, y, z, yaw, v.ped ? 0.62 : two ? Math.min(v.W, 0.95) * 0.9 : v.W * 1.12, v.ped ? 0.62 : v.L * 1.06, (v.ped ? 0.5 : two ? 0.55 : 0.82) * Math.min(1, (70 - d) / 25), pitch); } }
  draw(cam, extra) {
    this.C = cam.position; this.nd.mulai(); if (this.pl && !this.pl.crash) this.nd.add(this.pl.x, Math.min(this.pl.y, this.pl.gy ?? this.pl.y), this.pl.z, this.pl.yaw, 0.6, this.pl.kaki ? 0.6 : 1.75, 0.55 * Math.max(0, 1 - (this.pl.y - (this.pl.gy ?? this.pl.y)) * 2)); if (this.pl?.parkir) { const k = this.pl.parkir; this.nd.add(k.x, k.y, k.z, k.yaw, 0.5, 1.75, 0.5); } for (const k in this.B) for (const o of this.B[k]) for (const b of o) b.begin(); this.glow.length = 0;
    for (const v of this.list) { const m = V[v.t]; if (!v.korban) this.taruh(v.t, v.op || 0, v.x, v.y, v.z, v.yaw, 1, v.tint, v.ph, -Math.atan(v.gr || 0) + (v.pt || 0), (v.oleng || 0) + (v.rl || 0), m.dagang ? (v.cl || 0) + Math.min(0.97, v.cw || 0) : m.kuda ? Math.min(0.97, v.cw || 0) : v.st || 0, m.eng ? (v.kd = v.sein && (U.uTime.value * 1.45 + v.id * 7) % 1 < 0.52 ? (v.sein > 0 ? 1 : 2) : 0) + (v.brk ? 3 : 0) : -1); if (m.eng && v.d < 260 && !v.korban) this.glow.push(v); }
    for (const p of this.pj.list) if (!p.korban) this.taruh(p.t, 0, p.x, p.y, p.z, p.yaw, p.t[0] === 'o' ? 0.96 + (p.tw || 0) * 0.08 : 1, p.tint, p.ph, 0, p.oleng || 0, (p.cl || 0) + Math.min(0.97, p.cw || 0)); if (this.satwa) for (const p of this.satwa) this.taruh(p.t, 0, p.x, p.y, p.z, p.yaw, p.s, p.tint, p.ph, p.pt || 0, 0, p.cl + Math.min(0.97, p.cw)); if (this.tetap) for (const p of this.tetap) this.taruh(p.t, 0, p.x, p.y, p.z, p.yaw, 0.96 + p.tw * 0.08, p.tint, p.ph, 0, 0, p.cl + 0.97); for (const r of extra) if (r.penuh) continue; else if (r.k?.m === 1) this.taruh('orang0', 0, r.x, r.y, r.z, r.yaw, 1, r.tint, r.ph, 0, 0, r.v > 0.2 ? 0 : 0.97); else if (!r.korban) this.taruh('goweser', 0, r.x, r.y, r.z, r.yaw, 1, r.tint, r.ph, -Math.atan(r.gr || 0), r.lean || 0); for (const k in this.B) for (const o of this.B[k]) for (const b of o) b.end(); this.nd.selesai();
  }
}
JRS.togar = rgb('#b02a22'); JRS.jaya = rgb('#2a7a6a');
export { JRS };
