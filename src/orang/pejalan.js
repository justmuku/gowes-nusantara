// Pejalan kaki & hewan: berjalan di tepi, berhenti, mengobrol, menunggu celah sebelum menyeberang,
// menghindari sepeda, mempercepat langkah saat hujan, dan berkumpul menolong saat ada yang jatuh.
import * as THREE from 'three';
import { V } from '../vehicles/models.js';
import { pointAt, region, nearestRoad } from '../world/map.js';
import { rgb } from '../gfx/geo.js';
import { clamp, damp, lerp, wrapPi } from '../core/util.js';
// siapa yang biasa ada di mana
const KOTA = ['orang0', 'orang0', 'orang1', 'orang1', 'orang2', 'orang3', 'orang4', 'orang6', 'orang8', 'orang8', 'orang9'], DESA = ['orang0', 'orang1', 'orang2', 'orang3', 'orang3', 'orang4', 'orang5', 'orang5', 'orang6', 'orang7'], pilih = (L, malam) => { let t; do t = L[Math.floor(R() * L.length)]; while (malam && V[t].anak); return t; };
// siapa yang bisa memakai payung saat hujan, dan jadi orang yang mana. Hanya sebagian (undian py), yang lain bergegas kehujanan
const PAYUNG = { orang0: 'payung0', orang1: 'payung1', orang3: 'payung2', orang4: 'payung3', orang8: 'payung0' }, PELUANG = 0.45;
export function gantiPayung(p, hj, tr, jauh = 45) { const m = V[p.t]; if (p.korban || p.acak || p.atap) return; if (m.payung) { if (hj < 0.06 && tr.luarPandang(p, jauh)) p.t = p.t0 || m.asal; return; } if (hj < 0.25 || !PAYUNG[p.t]) return; p.py ??= Math.random() < PELUANG; if (p.py && tr.luarPandang(p, jauh)) { p.t0 = p.t; p.t = PAYUNG[p.t]; } }
const BAJU = ['#e8e0d0', '#c84848', '#4878b0', '#58905c', '#d8a848', '#8a6a9c', '#30343c', '#e89a78', '#2f6f6a', '#b8c4d0'].map(rgb), R = Math.random, tP = {};

export class Pejalan {
  constructor(tr) { this.tr = tr; this.list = []; this.T = 0; this.pusat = null; }
  // ---- munculkan / singkirkan ----
  isi(pl, PS = [pl]) {
    const tr = this.tr, N = tr.q.peds * (tr.malam ? 0.4 : 1) * (1 - 0.4 * (tr.hujan || 0)) * Math.min(1, tr.dens + 0.4); this.list = this.list.filter((p) => p.korban || p.acak || (!p.mati && (PS.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 120) || !tr.luarPandang(p, 165)))); if (this.list.length >= N * (PS.length > 1 ? 1.4 : 1)) return;
    const a = R() * 6.283, d = tr.first ? 15 + R() * 100 : 90 + R() * 50, r = nearestRoad(pl.x + Math.sin(a) * d, pl.z + Math.cos(a) * d); if (!r.e || r.edge > 20 || r.e.t.id > 3 || r.e.t.layang) return; const e = r.e, s = clamp(r.s, 10, e.len - 10), g = region(pointAt(e, s, 0, tP).x, tP.z), city = g.kota > 0.5, vil = g.kampung > 0.3; if (!city && !vil && R() < 0.8) return;
    const u = R(), L = city ? KOTA : DESA, t = pilih(L, tr.malam), sd = R() < 0.5 ? 1 : -1, hew = V[t].animal, n = t === 'ayam' ? 3 : !hew && !V[t].lari && !V[t].hp && R() < 0.24 ? 2 : 1, dir = R() < 0.5 ? 1 : -1, v = hew ? 0.5 : V[t].v * (0.9 + R() * 0.2), o = e.t.hw + (city ? 0.85 : 0.75) + R() * 1.1;
    if (!tr.first && !tr.luarPandang(tP, 130)) return; for (let i = 0; i < n; i++) this.list.push({ t: i && !hew ? (V[t].anak ? (R() < 0.6 ? 'orang4' : 'orang3') : V[t].tua ? 'orang' + Math.floor(R() * 4) : pilih(['orang0', 'orang1', 'orang2', 'orang3', 'orang4'], tr.malam)) : t, e, s: s + i * (hew ? 0.7 : 0.12), sd, base: o + (i && !hew ? 0.62 : hew ? R() * 0.8 : 0), o: sd * (o + (i && !hew ? 0.62 : 0)), dir, v, tint: BAJU[Math.floor(R() * BAJU.length)], ph: R() * 6, jd: 'jalan', tm: 4 + R() * 14, vs: 0, vo: 0, x: 0, z: 0, y: 0, yaw: 0, tw: R() });
    if ((tr.hujan || 0) > 0.25) for (const p of this.list.slice(-n)) if (PAYUNG[p.t] && (p.py = R() < PELUANG + 0.1)) { p.t0 = p.t; p.t = PAYUNG[p.t]; }
  }
  bel(pl) { for (const p of this.list) if (!p.korban && Math.hypot(p.x - pl.x, p.z - pl.z) < 24) { p.kaget = 1; if (Math.abs(p.o) < p.e.t.hw + 0.6) this.minggir(p, pl, 1); } }
  // ada yang jatuh: orang terdekat berlari kecil menghampiri
  jatuh(pl) { let n = 0; for (const p of this.list.filter((p) => !p.korban && !p.jauh && !V[p.t].animal && p.jd !== 'seberang' && !p.acak).sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z))) { if (n > 3 || Math.hypot(p.x - pl.x, p.z - pl.z) > 32) break; const a = 0.8 + n * 1.7 + R() * 0.5; p.jd = 'tolong'; p.tj = [Math.cos(a) * 2.1, Math.sin(a) * 2.1]; p.tm = 14; n++; } }
  // gerobak berhenti: satu dua orang yang lewat di sisi itu mampir membeli
  pembeli(v) { let n = 0; const m = V[v.t], sd = -v.dir; for (const p of this.list) { if (n > 1) break; if (p.korban || p.acak || p.jauh || V[p.t].animal || V[p.t].lari || p.e !== v.e || p.sd !== sd || (p.jd !== 'jalan' && p.jd !== 'diam') || Math.abs(p.s - v.s) > 26) continue; p.jd = 'beli'; p.gr = v; p.gz = (n ? -0.15 : 0.6) + (m.maju || 0); p.tm = 40; p.dekat = 0; n++; } }
  // lompat menjauhi garis laju sepeda (sumbu melintang jalan)
  minggir(p, pl, k) { const q = pointAt(p.e, p.s, 0, tP), fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), dx = p.x - pl.x, dz = p.z - pl.z, f = dx * fx + dz * fz, a = (dx - fx * f) * -q.tz + (dz - fz * f) * q.tx; p.hd = { v: (Math.abs(a) > 0.08 ? Math.sign(a) : Math.sign(p.o) || 1) * (2 + k), t: 0.55 + 0.25 * k }; }

  langkah(dt, pl) {
    const tr = this.tr, near = tr.near, hujan = tr.hujan || 0; this.T += dt; if (!tr.asal && (this.tPy = (this.tPy || 0) - dt) < 0) { this.tPy = 0.7; for (const p of this.list) if (!V[p.t].animal) gantiPayung(p, hujan, tr); for (const q of tr.tetap || []) gantiPayung(q, hujan, tr); } if (pl.crash > 0 && !this.lapor) { this.lapor = 1; this.jatuh(pl); } else if (pl.crash <= 0) this.lapor = 0;
    for (const p of this.list) {
      if (p.korban) continue; if (p.jauh) { if (!V[p.t].animal || p.t === 'ayam') this.tabrak(p, pl, Math.hypot(p.x - pl.x, p.z - pl.z)); continue; } const m = V[p.t], hw = p.e.t.hw, hew = m.animal; if (p.diam > 0) { p.diam -= dt; p.vs = p.vo = 0; continue; } if (p.oleng) { p.olT += dt; p.oleng = p.olA * Math.sin(p.olT * 7) * Math.exp(-p.olT * 2.4); if (p.olT > 2) p.oleng = 0; }
      const d = Math.hypot(p.x - pl.x, p.z - pl.z), hj = m.payung ? hujan * 0.15 : hujan, cepat = 1 + 0.75 * hj; // yang berpayung tetap berjalan santai
      let vs = 0, vo = 0, hadap = null; p.tm -= dt;
      if (hew) this.hewan(p, pl, d, dt, near, (a, b) => { vs = a; vo = b; });
      else switch (p.jd) {
        case 'jalan': { vs = p.v * p.dir * cepat; const tj = p.sd * (p.base + 0.18 * Math.sin(p.s * 0.31 + p.tw * 9)); vo = clamp((tj + (p.gs || 0) - p.o) * 1.4, -0.7, 0.7);
          if ((p.ck = (p.ck || 0) - dt) <= 0) { p.ck = 0.28 + R() * 0.1; this.hindar(p); }
          if (p.tm <= 0) { const u = R(), g = p.e.t.id < 3 && !tr.malam; if (u < 0.34 && g && hj < 0.4) { p.jd = 'tunggu'; p.tm = 0; p.tg = 0; } else if (u < 0.72 && hj < 0.2 && !m.lari) { p.jd = 'diam'; p.tm = 3 + R() * 7; p.hy = R() < 0.6 ? Math.PI / 2 * (R() < 0.5 ? 1 : -1) : 0; } else { p.tm = 8 + R() * 16; if (R() < 0.25) p.dir *= -1; } } break; }
        case 'diam': hadap = Math.atan2(tP.tx, tP.tz); { const q = pointAt(p.e, p.s, p.o, tP); hadap = Math.atan2(q.tx * p.dir, q.tz * p.dir) + p.hy; } if (p.tm <= 0 || hj > 0.3) { p.jd = 'jalan'; p.tm = 8 + R() * 14; } break;
        case 'ngobrol': { const k = p.kw; if (!k || k.kw !== p || k.korban || p.tm <= 0 || hj > 0.3) { if (k && k.kw === p) k.kw = null; p.kw = null; p.jd = 'jalan'; p.tm = 10 + R() * 12; p.jm = 20; } else hadap = Math.atan2(k.x - p.x, k.z - p.z); break; }
        case 'beli': { const v = p.gr, m = V[v.t]; if (!(v.stop > 0) || v.korban || v.e !== p.e || p.tm <= 0) { p.jd = 'jalan'; p.gr = null; p.tm = 12 + R() * 14; break; } const ds = v.s + v.dir * p.gz - p.s, tj = p.sd * (hw + 0.42 + Math.abs(p.gz) * 0.12); vs = clamp(ds * 1.4, -p.v * 1.15, p.v * 1.15); vo = clamp((tj - p.o) * 1.6, -0.7, 0.7); if (Math.abs(ds) < 0.15 && Math.abs(tj - p.o) < 0.15) { vs = vo = 0; p.dekat = 1; hadap = Math.atan2(v.x - p.x, v.z - p.z); } else p.dekat = 0; break; }
        case 'acak': hadap = p.hd2 ?? (() => { const q = pointAt(p.e, p.s, p.o, tP); return Math.atan2(q.tz * p.sd, -q.tx * p.sd); })(); break;
        case 'tunggu': { const tj = p.sd * (hw + 0.4); vo = clamp((tj - p.o) * 2, -1.1, 1.1); if (Math.abs(tj - p.o) < 0.12) { const q = pointAt(p.e, p.s, p.o, tP); hadap = Math.atan2(q.tz * p.sd, -q.tx * p.sd); p.tg += dt; if ((p.ck = (p.ck || 0) - dt) <= 0) { p.ck = 0.25; if (this.aman(p, p.tg > 5 ? 0.6 : 1.3, pl)) { p.jd = 'seberang'; p.arah = -p.sd; } else if (p.tg > 16) { p.jd = 'jalan'; p.tm = 12; } } } break; }
        case 'seberang': { let k = 1.25 + 0.4 * hj; for (const v of near) { if (v.korban || v.v < 1) continue; const dx = p.x - v.x, dz = p.z - v.z, f = dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw), l = Math.abs(dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw)); if (f > 0 && f / v.v < 1.9 && l < 3.4) k = 2.3; } if (k > 2 && Math.abs(p.o) > hw - 1 && Math.sign(p.o) === p.sd) { p.jd = 'tunggu'; p.tg = 2; break; } vo = p.arah * p.v * k; vs = 0.12 * p.v * p.dir; if (p.o * p.arah > hw + 0.75) { p.sd = p.arah; p.jd = 'jalan'; p.base = Math.abs(p.o) + R() * 0.8; p.tm = 12 + R() * 18; } break; }
        case 'tolong': { const q = pointAt(p.e, p.s, 0, tP), cx = pl.crash > 0 ? pl.rx ?? pl.x : pl.x, cz = pl.crash > 0 ? pl.rz ?? pl.z : pl.z, dx = cx + p.tj[0] - p.x, dz = cz + p.tj[1] - p.z, L = Math.hypot(dx, dz); if (L > 0.35 && L < 45) { const k = Math.min(1, L) * (L > 3 ? 2.3 : 1.3) / L; vs = (dx * q.tx + dz * q.tz) * k; vo = (-dx * q.tz + dz * q.tx) * k; } else hadap = Math.atan2(cx - p.x, cz - p.z); if (p.tm <= 0 || (pl.crash <= 0 && (p.tm < 9 || d > 9))) { p.jd = Math.abs(p.o) < hw ? 'seberang' : 'jalan'; p.arah = Math.sign(p.o) || 1; p.sd = Math.sign(p.o) || 1; p.base = hw + 0.9 + R(); p.tm = 10; } break; }
      }
      // sepeda pemain mengarah ke sini: lompat ke samping
      if (!p.hd && !p.acak && pl.v > 2 && d < 4 + pl.v * 0.9 && p.jd !== 'tolong') { const fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), dx = p.x - pl.x, dz = p.z - pl.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > 0 && l < 0.75 && f / pl.v < (hew ? 0.8 : p.kaget ? 1.5 : 0.62 + 0.4 * p.tw)) this.minggir(p, pl, hew ? 1 : 0.4); }
      for (const t of tr.tamu) if (!p.hd && !p.acak && t.k.v > 2) { const k = t.k, dx = p.x - k.x, dz = p.z - k.z, f = dx * Math.sin(k.yaw) + dz * Math.cos(k.yaw); if (f > 0 && f / k.v < 1 && Math.abs(dx * Math.cos(k.yaw) - dz * Math.sin(k.yaw)) < 0.8) this.minggir(p, k, 0.4); }
      if (p.hd) { p.hd.t -= dt; vo = p.hd.v; vs *= 0.4; if (p.hd.t <= 0) p.hd = null; } if (p.kaget && (p.kaget -= dt * 0.4) < 0) p.kaget = 0;
      const k = p.hd ? 12 : 5; p.vs = damp(p.vs, vs, k, dt); p.vo = damp(p.vo, vo, k, dt); p.s += p.vs * dt; p.o = clamp(p.o + p.vo * dt, -hw - 5, hw + 5); if (p.s < 3 || p.s > p.e.len - 3) { p.dir *= -1; p.s = clamp(p.s, 3, p.e.len - 3); }
      const q = pointAt(p.e, p.s, p.o, tP), mv = Math.hypot(p.vs, p.vo), ed = Math.abs(p.o) - hw; p.x = q.x; p.z = q.z; p.y = damp(p.y || q.y, ed < 0 ? q.y + 0.03 : p.e.t.id < 2 && region(q.x, q.z).kota > 0.6 ? q.y + 0.18 : tr.terr.h(q.x, q.z), 14, dt); if (Math.abs(p.y - q.y) > 3) p.y = q.y;
      const ya = mv > 0.12 ? Math.atan2(q.tx * p.vs - q.tz * p.vo, q.tz * p.vs + q.tx * p.vo) : hadap; if (ya !== null) p.yaw += wrapPi(ya - p.yaw) * Math.min(1, dt * (hew ? 7 : 6));
      if (hew) { if (mv > 0.12) p.ph += mv * dt * (p.t === 'ayam' ? 16 : 8.4); } else { // klip: jalan -> diam / ngobrol / lari, dilebur halus; panjang langkah mengikuti klip supaya telapak tidak meluncur
        const kl = mv < 0.14 + 0.12 * p.v ? (p.jd === 'ngobrol' || ((p.jd === 'acak' || p.jd === 'beli') && p.dekat) ? 1 : 0) : 2, tg = kl < 2 ? 1 : m.lari ? 0 : clamp((mv / m.v - 1.42) / 0.35); if (p.cl === undefined) { p.cl = 0; p.cw = 0; } if (kl !== p.cl) { p.cw = damp(p.cw, 0, 14, dt); if (p.cw < 0.06 || tg < 0.01) { if (p.cw < 0.06) p.cl = kl; } } else p.cw = damp(p.cw, tg, kl === 2 ? 7 : 5.5, dt);
        const lk = p.cl === 2 ? lerp(m.lk[0], m.lk[1], p.cw) : m.lk[0]; if (mv > 0.05) p.ph = (p.ph + mv * dt / lk) % 1; else if (p.cw < 0.9) p.ph = (p.ph + dt * 0.25) % 1; } this.tabrak(p, pl, d);
    }
  }
  // tetangga & penghalang di depan
  hindar(p) {
    let g = 0; const q = pointAt(p.e, p.s, p.o, tP), hx = q.tx * p.dir, hz = q.tz * p.dir, sx = -q.tz, sz = q.tx; // s? = arah o positif
    for (const n of this.list) { if (n === p || n.korban || V[n.t].animal) continue; const dx = n.x - p.x, dz = n.z - p.z, f = dx * hx + dz * hz, l = dx * sx + dz * sz; if (f > -0.3 && f < 2.4 && Math.abs(l) < 0.6) { if (n.dir !== p.dir || Math.abs(n.vs) < 0.2) g = l > 0 ? -0.7 : 0.7; if (f < 1.5 && !p.jm && !n.jm && p.jd === 'jalan' && n.jd === 'jalan' && n.dir !== p.dir && R() < 0.3 && !(this.tr.hujan > 0.2)) { p.jd = n.jd = 'ngobrol'; p.kw = n; n.kw = p; p.tm = n.tm = 7 + R() * 10; p.jm = n.jm = 1; return; } } }
    if (p.jm > 1) p.jm -= 0.3; else p.jm = 0; for (const f of [0.8, 1.7]) { const x = p.x + hx * f, z = p.z + hz * f; for (const o of this.tr.world.near(x, z)) { const dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) < o.hw + 0.42 && Math.abs(lz) < o.hd + 0.42) { if (o.kind === 'bangunan' || o.kind === 'pagar') { p.base = Math.max(p.e.t.hw + 0.55, p.base - 0.5); g = 0; if (p.base < p.e.t.hw + 0.6 && Math.abs(p.o) > p.e.t.hw + 1) p.dir *= -1; } else { const l = (o.x - p.x) * sx + (o.z - p.z) * sz; g = l > 0 ? -0.75 : 0.75; } } } }
    if (Math.abs(p.o + g) < p.e.t.hw + 0.35) g = p.sd * Math.abs(g); p.gs = lerp(p.gs || 0, g, 0.7);
  }
  aman(p, lebih, pl) { const T = (p.e.t.hw * 2 + 0.8) / (p.v * 1.25) * (p.e.t.lanes === 2 ? 0.62 : 0.85) + lebih; for (const v of this.tr.near) { if (v.korban) continue; const dx = p.x - v.x, dz = p.z - v.z, f = dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw); if (f > -4 && f < 60 && Math.abs(dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw)) < p.e.t.hw * 2 + 2 && (v.v < 0.6 ? f < 3 : f / v.v < T)) return false; } const dx = p.x - pl.x, dz = p.z - pl.z, f = dx * Math.sin(pl.yaw) + dz * Math.cos(pl.yaw); return !(f > -1 && pl.v > 1 && f / pl.v < T); }
  hewan(p, pl, d, dt, near, set) {
    const ayam = p.t === 'ayam', hw = p.e.t.hw; let vs = p.v * p.dir * (Math.sin(this.T * 0.4 + p.ph * 0.02 + p.tw * 9) > 0.15 ? 1 : 0), vo = clamp((p.sd * p.base - p.o) * 0.5, -0.35, 0.35); if (ayam && p.jd !== 'seberang' && R() < dt * 0.03) { p.jd = 'seberang'; p.arah = -p.sd; } if (p.jd === 'seberang') { vs = 0; vo = p.arah * 1.4; if (p.o * p.arah > hw + 0.8) { p.sd = p.arah; p.jd = 'jalan'; } }
    let k = null; if (d < 6.5 && pl.v > 2.4) k = pl; else for (const v of near) if (v.v > 2 && Math.hypot(v.x - p.x, v.z - p.z) < 6) { k = v; break; } if (k) { const q = pointAt(p.e, p.s, 0, tP), dx = p.x - k.x, dz = p.z - k.z, L = Math.hypot(dx, dz) || 1, c = ayam ? 3.4 : 1.8; vs = (dx * q.tx + dz * q.tz) / L * c; vo = (Math.sign(p.o) || 1) * c * 0.9; p.kabur = 0.8; } else if (p.kabur > 0) { p.kabur -= dt; vs *= 2; } if (R() < dt * 0.05) p.dir *= -1; set(vs, vo);
  }
  tabrak(p, pl, d) {
    if (pl.kaki) { if (d < 0.55 && !p.hit && pl.v > 1.2) { p.hit = 1; if (p.t !== 'ayam') this.tr.ev.push(['orang', p]); } else if (d > 1.5) p.hit = 0; return; } if (d < 0.75 && pl.v > 1 && !p.hit && pl.crash <= 0) { p.hit = 1; if (p.t === 'ayam') { this.tr.ev.push(['ayam', p]); return; } const kp = new THREE.Vector3(pl.v * Math.sin(pl.yaw), 0, pl.v * Math.cos(pl.yaw)), l = (pl.x - p.x) * Math.cos(p.yaw) - (pl.z - p.z) * Math.sin(p.yaw); if (p.kw) { p.kw.kw = null; p.kw = null; } p.jd = 'jalan'; p.tm = 10; if (pl.v > 2.6 && this.tr.kb.tabrak(p, kp, l > 0 ? 1 : -1)) { this.tr.ev.push(['orangjatuh', p]); pl.fall('orang', kp.clone().multiplyScalar(0.25)); } else { p.olT = 0; p.olA = 0.16 * (l > 0 ? -1 : 1); p.oleng = 0.001; p.kena = 1; this.tr.lapor?.(p, 'oleng', 1); this.tr.ev.push(['orang', p]); pl.v *= 0.25; } } else if (d > 3) p.hit = 0;
  }
}
