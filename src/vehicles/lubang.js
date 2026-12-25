// Lubang jalan bagi pengendara NPC: dilihat (kadang telat), dielakkan atau direm, dan akibatnya bila roda telanjur masuk.
// Aturan jatuhnya sama dengan pemain di physics.js: makin kencang dan makin besar lubangnya, makin mudah terjungkal.
import * as THREE from 'three';
import { V } from './models.js';
import { bisaJatuh } from './korban.js';
import { nearestRoad } from '../world/map.js';
import { clamp, damp, smooth, wrapPi } from '../core/util.js';
const R = Math.random, JR = 0.42, NOL = new THREE.Vector3(), SEL = 9;
// peluang jatuh dari laju (m/s) dan besar lubang. t = ketahanan kendaraannya: ban besar dan sokbreker membantu
export const berat = (v, s) => Math.min(1.4, v / 7) * Math.min(1.3, s);
export const peluang = (v, s, t = 0) => (v > 5.5 ? smooth(0.72 + t, 1.25 + t, berat(v, s)) : 0);
const tahan = (m) => (m.kayuh ? 0 : m.m === 'trail' ? 0.45 : 0.2);
// sejauh apa lubang terlihat (detik perjalanan), dan seberapa sering luput: malam, hujan, dan anak-anak lebih sering
const awas = (tr, t) => { const g = tr.malam ? 1 : 0, h = Math.min(1, tr.hujan || 0); return { luput: 0.15 + 0.12 * g + 0.12 * h + (t === 'anaksd' ? 0.12 : 0) - (t === 'goweser' || t === 'ojol' ? 0.03 : 0), jauh: (2.6 - 0.9 * g - 0.6 * h) * (0.75 + R() * 0.5) }; };

export const Lubang = {
  // lubang di sekitar pemain, dikelompokkan menurut ruas jalannya
  petakLubang() { const M = this.lbgE = new Map(); for (const h of this.lbgD) { if (h.je === undefined) { const r = nearestRoad(h.x, h.z); h.je = r.e || null; h.js = r.s; h.jo = r.e ? -r.d * (r.side || 1) : 0; h.jr = JR * (h.s || 1); } if (!h.je) continue; const L = M.get(h.je); if (L) L.push(h); else M.set(h.je, [h]); } for (const L of M.values()) L.sort((a, b) => a.js - b.js); },
  // dipanggil tiap pengendara berpikir: cari posisi menyamping yang bebas lubang. Hasilnya geseran sh, atau null bila tidak perlu mengelak
  elak(v, m, S, batKr, batKn, lawan, sisa) {
    v.lbB = null; const L = this.lbgE?.get(v.e); if (!L || m.dorong || v.turn || v.v < 2.8 || sisa < (m.motor ? 7 : 22)) return null; // pelan atau sudah di mulut simpang: lubangnya dilewati saja
    const d = v.dir, kr = 0.13, jl = m.motor ? 0 : m.W / 2 - 0.18, ki = (h) => d * h.jo, muka = L.filter((h) => { const f = (h.js - v.s) * d; return f > 0.4 && f < 42; }); if (!muka.length) return null; muka.sort((a, b) => (a.js - b.js) * d);
    const T = v.lbT ||= new Map(), lihat = []; for (const h of muka) { let q = T.get(h); if (q === undefined) { const w = awas(this, v.t); q = R() < w.luput ? 2 + R() * 2.5 : 5 + v.v * w.jauh; if (T.size > 40) T.clear(); T.set(h, q); } if ((h.js - v.s) * d < q) lihat.push(h); } if (!lihat.length) return null;
    const kena = (sh, h) => { const x = Math.abs(ki(h) - (v.off - sh)); return Math.abs(jl ? x - jl : x) < h.jr + (jl ? 0.09 : kr); }, X = lihat[0], f = (X.js - v.s) * d, dekat = lihat.filter((h) => (h.js - X.js) * d < 5); if (!lihat.some((h) => (h.js - v.s) * d < 9 + v.v * 1.4 && (kena(0, h) || kena(v.want, h) || kena(v.sh, h)))) return null;
    // calon: lewat kiri atau kanan tiap lubang di gugus terdekat, ditambah posisi sekarang
    const C = [v.want]; for (const h of dekat) { for (const q of [-1, 1]) C.push(v.off - (ki(h) + q * (jl + h.jr + kr + 0.12))); if (jl) C.push(v.off - ki(h)); } // mobil: di antara kedua rodanya juga boleh
    let pil = null, pn = 1e9; for (const c of C) { if (jl && Math.abs(c) > 0.8) continue; if (c < batKr - 0.02 || c > batKn + 0.02 || dekat.some((h) => kena(c, h))) continue; if (c > v.off - m.W / 2 - 0.3 && c > 0.05 && lawan(c) < f / Math.max(2, v.v) + 3) continue; if (S.some((q) => Math.abs(q.l + c - v.sh) < (m.W + q.W) / 2 + 0.16 && q.f > -(m.L + q.L) / 2 - 0.6 - Math.max(0, q.vf - v.v) * 1.2 && q.f < f + 3)) continue; const n = Math.abs(c - v.sh) + 0.35 * Math.abs(c) + (c > v.off - m.W / 2 ? 0.8 : 0); if (n < pn) { pn = n; pil = c; } }
    const g = Math.abs((pil ?? v.sh) - v.sh), wk = f / Math.max(1.5, v.v), sampai = pil !== null && (g < 0.12 || wk > 0.55 + g * 1.05); if (!sampai) v.lbB = X; return pil;
  },
  // batas laju di depan lubang yang tidak sempat dielakkan
  remLubang(v, turunKe) { const h = v.lbB; if (!h || h.je !== v.e) return; const f = (h.js - v.s) * v.dir; if (f < -0.5) { v.lbB = null; return; } const m = V[v.t], x = Math.abs(v.dir * h.jo - (v.off - v.sh)); if (m.motor ? x < h.jr + 0.2 : x < m.W / 2 + h.jr) turunKe(m.motor ? 2.5 : 3.6, f - 0.4); },
  // roda depan melewati lubang di antara s0 dan s1
  masukLubang(v, m, s0, s1) {
    const L = this.lbgE?.get(v.e); if (!L || this.first) return; const a = Math.min(s0, s1), b = Math.max(s0, s1), jl = m.motor && !m.dorong ? null : m.W / 2 - 0.18; for (const h of L) { if (h.js <= a) continue; if (h.js > b) break; const x = v.dir * h.jo - (v.off - v.sh); if (jl === null ? Math.abs(x) < h.jr : Math.abs(Math.abs(x) - jl) < h.jr + 0.06) this.guncang(v, m, h, x); }
  },
  guncang(v, m, h, x) {
    const q = Math.min(1.4, v.v / 7); if (q < 0.12) return; if (v.d < 42) this.ev.push(['lubang', v, q * Math.min(1.2, h.s || 1) * (m.big ? 1.3 : m.motor ? 0.8 : 1)]);
    if (!m.motor || m.dorong) { v.ptv = (v.ptv || 0) - 0.42 * q; v.rlv += (x > 0 ? -1 : 1) * 0.34 * q; v.v *= 1 - 0.03 * q; return; } // bodi mobil terantuk dan bergoyang
    v.v *= 1 - 0.1 * q; v.pt += 0.09 * q; (v.lbT ||= new Map()).set(h, 60); const arah = x > 0 ? -1 : 1;
    if (R() < peluang(v.v, h.s || 1, tahan(m)) && this.jatuhLubang(v, h, arah)) return; if (q > 0.35) { v.olT = 0; v.olA = clamp(0.05 + 0.11 * q, 0, 0.21) * arah; v.oleng = 0.001; }
  },
  // hanya yang bisa dilihat pemain (atau temannya) yang benar-benar terjungkal; jarak waktunya dijaga supaya jalan tidak penuh orang jatuh
  jatuhLubang(v, h, arah) {
    if (!bisaJatuh(V[v.t]) || v.d > 120 || this.kb.list.length > 2 || (this.jtL || 0) > this.time) return false; const lj = v.v; if (!this.kb.tabrak(v, NOL, arah)) return false; this.jtL = this.time + 32 + R() * 30; v.jtS = h; this.ev.push(['jatuhlubang', v, lj]); for (const o of this.list) if (o !== v && o.e === v.e && Math.hypot(o.x - v.x, o.z - v.z) < 70) (o.lbT ||= new Map()).set(h, 60); return true; // yang di belakangnya jadi tahu ada lubang
  },
};

// Lawan lomba: menyusuri garis lomba, bukan lajur jalan, tetapi mata dan nasibnya sama
export class LubangLomba {
  constructor(G, P) {
    this.G = G; const W = G.world.holes, K = new Map(); P.forEach((p, i) => { const k = Math.floor(p.x / SEL) + ',' + Math.floor(p.z / SEL); (K.get(k) || K.set(k, []).get(k)).push(i); }); this.L = [];
    for (const h of W) { if (!h) continue; const a = Math.floor(h.x / SEL), b = Math.floor(h.z / SEL), D = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of K.get(a + i + ',' + (b + j)) || []) D.push(k); D.sort((x, y) => x - y); let t = -99, best = null; const simpan = () => { if (best) this.L.push({ h, s: best.s, o: best.o, r: JR * (h.s || 1), n: h.s || 1 }); best = null; }; // garis yang dilewati dua kali (lomba berputar) dihitung dua kali
      for (const k of D) { if (k - t > 12) simpan(); t = k; const p = P[k], dx = h.x - p.x, dz = h.z - p.z, al = dx * p.tx + dz * p.tz, o = -dx * p.tz + dz * p.tx; if (Math.abs(al) > 6 || Math.abs(o) > 4.5) continue; if (!best || Math.abs(al) < best.al) best = { al: Math.abs(al), s: p.s + al, o }; } simpan(); }
    this.L.sort((a, b) => a.s - b.s);
  }
  // sebelum maju: mengelak atau mengerem. Mengembalikan batas laju
  lihat(r, mx, dt, lain) {
    const L = this.L; r.li ??= 0; while (r.li < L.length && L[r.li].s < r.s - 0.6) r.li++; if (r.lo !== undefined) { const g = clamp((r.lo - r.off) * 2.2, -1.5, 1.5); r.osv = damp(r.osv || 0, g, 5, dt); r.off += r.osv * dt; if (Math.abs(r.lo - r.off) < 0.03) { r.lo = undefined; r.osv = 0; } } let vm = 99;
    for (let i = r.li; i < L.length && L[i].s < r.s + 45; i++) { const q = L[i], f = q.s - r.s; if (r.tL !== q && f > 0 && (r.kL ||= new Map()).get(q) === undefined) { const w = awas(this.G.traffic, 'goweser'); r.kL.set(q, R() < w.luput * 0.7 ? 2 + R() * 3 : 5 + r.v * w.jauh); } if (f > (r.kL?.get(q) ?? 0)) continue; const tj = r.lo ?? r.off, aman = q.r + 0.24; if (Math.abs(q.o - tj) >= aman) continue; let c = null, cn = 9; for (const z of [-1, 1]) { const o = q.o + z * (aman + 0.05), n = Math.abs(o - r.off); if (Math.abs(o) > mx || L.some((u) => u !== q && Math.abs(u.s - q.s) < 4 && Math.abs(u.o - o) < u.r + 0.2) || lain.some((u) => u !== r && !u.jt && Math.abs(u.s - r.s) < 1.7 && Math.abs(u.off - o) < 0.4)) continue; if (n < cn) { cn = n; c = o; } } if (c !== null) r.lo = c; if (c === null || f / Math.max(2, r.v) < 0.35 + cn * 0.8) vm = Math.min(vm, Math.sqrt(3 * 3 + 2 * 4 * Math.max(0, f - 0.5))); break; }
    return vm;
  }
  // sesudah maju: roda melewati lubang?
  lewat(r, s0) { const L = this.L; for (let i = Math.max(0, (r.li || 0) - 2); i < L.length && L[i].s <= r.s; i++) { const q = L[i]; if (q.s <= s0 || Math.abs(q.o - r.off) > q.r) continue; const G = this.G, k = Math.min(1.4, r.v / 7), d = Math.hypot(r.x - G.p.x, r.z - G.p.z); r.v *= 1 - 0.09 * k; if (d < 42) G.traffic.ev.push(['lubang', r, k * Math.min(1.2, q.n) * 0.7]); if (!r.kebal && R() < peluang(r.v, q.n) && this.jatuh(r, q.o > r.off ? 1 : -1, d)) return true; if (k > 0.4) { r.olT = 0; r.olA = (0.05 + 0.1 * k) * (R() < 0.5 ? 1 : -1); } } return false; }
  jatuh(r, arah, d) {
    const G = this.G, tr = G.traffic; r.jt = { t: 0 }; r.lo = undefined; r.osv = 0; r.jtN = (r.jtN || 0) + 1; if (d < 115 && tr.kb.list.length < 4) { const n = nearestRoad(r.x, r.z); if (n.e) { const e = tr.baru('goweser', n.e, n.s); Object.assign(e, { x: r.x, y: r.y, z: r.z, yaw: r.yaw, tint: r.tint, op: 0, ph: r.ph, v: r.v, off: tr.lane(n.e, e) }); if (tr.kb.tabrak(e, NOL, arah)) { r.jt.e = e; r.korban = 1; tr.ev.push(['jatuhlomba', r]); } } } r.v = 0; return true;
  }
  // selama jatuh dan bangun: ikut badan ragdoll-nya; sesudahnya masuk garis lomba lagi. Yang jauh dari pemain cukup kehilangan waktu yang sama
  pulih(r, dt) {
    const J = r.jt, P = this.G.balap.P; J.t += dt; r.v = 0; if (J.e) { r.x = J.e.x; r.z = J.e.z; if (J.e.korban && J.t < 25) return; if (J.e.mati && J.t < 9) return; } else if (J.t < 9) return;
    if (J.e) { let b = r.j, bd = 1e9; for (let i = Math.max(0, r.j - 25); i < Math.min(P.length, r.j + 25); i++) { const d = Math.hypot(P[i].x - J.e.x, P[i].z - J.e.z); if (d < bd) { bd = d; b = i; } } const p = P[b], dx = J.e.x - p.x, dz = J.e.z - p.z; if (bd < 9) { r.s = p.s + dx * p.tx + dz * p.tz; r.off = -dx * p.tz + dz * p.tx; r.yaw = wrapPi(J.e.yaw); } } r.korban = 0; r.jt = null; r.v = 0.9; r.lean = 0; r.kt = 1; (r.kL ||= new Map()).clear();
  }
}
