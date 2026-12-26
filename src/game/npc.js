// Warga & kendaraan yang sama untuk semua orang di ruang main bareng.
// Satu pemain menjadi penggerak (host lebih dulu, kalau jauh dari host: teman terdekat yang paling lama di ruang). Penggerak menjalankan lalu lintas
// seperti biasa dan membagikan letaknya empat kali sedetik; pemain lain di dekatnya menampilkan itu, bukan membuat lalu lintas sendiri.
import { V, jenisAda } from '../vehicles/models.js';
import { D2 } from '../orang/tambahan.js';
import { SPD } from '../vehicles/pesepeda.js';
import { nearestRoad } from '../world/map.js';
import { clamp, damp, lerp, wrapPi } from '../core/util.js';
const N = 19, DEKAT = 165, LEPAS = 205, KIRIM = 230, MAKS = 58, KELAS = 1, bs = (a) => { let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }, bb = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const w8 = (v) => clamp(Math.round(v), 0, 255), s8 = (v) => clamp(Math.round(v), -127, 127), s16 = (v) => clamp(Math.round(v), -32767, 32767);
export class Npc {
  constructor(B) { this.B = B; this.G = B.G; this.J = [...new Set([...Object.keys(V), ...Object.keys(D2), ...Object.keys(SPD)])].sort(); this.sidik = this.J.length; this.no = 1; this.peta = new Map(); this.S = []; this.dari = null; this.t = 0; this.cek = 0; this.kabar = new Map(); }
  get tr() { return this.G.traffic; }
  // urutan penggerak: host, lalu yang lebih dulu masuk
  pangkat(id) { const r = this.B.r; if (id === r.host) return [0, id]; return [id === r.id ? r.sejak || 9e15 : r.orang.get(id)?.sj || 9e15, id]; }
  langkah(dt) {
    const B = this.B, G = this.G, p = G.p, kini = performance.now(); if ((this.cek -= dt) <= 0) {
      this.cek = 0.4; let pil = null; const aku = this.pangkat(B.r.id), lb = (a, b) => a[0] < b[0] || a[0] === b[0] && a[1] < b[1]; for (const [id, q] of this.kabar) { const t = B.T.get(id); if (!t?.ada || kini - q > 2600) continue; const d = Math.hypot(t.k.x - p.x, t.k.z - p.z); if (d > (this.dari === id ? LEPAS : DEKAT)) continue; const a = this.pangkat(id); if (lb(a, aku) && (!pil || lb(a, pil))) pil = a; }
      const baru = pil ? pil[1] : null; if (baru !== this.dari) { if (this.dari) this.mandiri(); this.dari = baru; this.S.length = 0; this.off = null; this.tr.asal = baru ? this : null; if (baru) this.lepasSendiri(); }
      this.tr.tamu = this.dari ? [] : B.L.filter((t) => t.ada && t.jr < KIRIM);
    }
    if (this.dari) this.putar(dt); else if ((this.t -= dt) <= 0) { this.t = 0.25; if (this.tr.tamu.length) this.bagikan(); }
  }
  // ---- penggerak: kemas letak semua warga & kendaraan di sekitar teman ----
  bagikan() {
    const tr = this.tr, p = this.G.p, T = tr.tamu, ox = Math.round(p.x), oy = Math.round(p.y), oz = Math.round(p.z), jr = (o) => { let d = 1e9; for (const t of T) d = Math.min(d, Math.hypot(o.x - t.k.x, o.z - t.k.z)); return d; }; let L = [...tr.list, ...tr.pj.list]; for (const o of L) o.jt = jr(o); L = L.filter((o) => o.jt < 225 && Math.abs(o.x - ox) < 640 && Math.abs(o.z - oz) < 640); if (L.length > MAKS) L = L.sort((a, b) => a.jt - b.jt).slice(0, MAKS);
    const b = new Uint8Array(L.length * N), d = new DataView(b.buffer); L.forEach((o, i) => { const q = i * N, c = o.tint || [1, 1, 1], ped = V[o.t].ped; o.nid ||= (this.no = (this.no % 65000) + 1); d.setUint16(q, o.nid); b[q + 2] = this.J.indexOf(o.t); b[q + 3] = ((o.op || 0) & 7) | (Math.sign(o.sein || 0) + 1) << 3 | (o.brk ? 32 : 0) | (o.korban ? 64 : 0) | (o.stop > 0 || o.diam > 0 ? 128 : 0); for (let k = 0; k < 3; k++) b[q + 4 + k] = w8(Math.sqrt(clamp(c[k])) * 255); d.setInt16(q + 7, s16((o.x - ox) * 50)); d.setInt16(q + 9, s16((o.z - oz) * 50)); d.setInt16(q + 11, s16((o.y - oy) * 50)); d.setInt16(q + 13, s16(wrapPi(o.yaw) * 10000)); b[q + 15] = w8((ped ? Math.hypot(o.vs || 0, o.vo || 0) : o.v || 0) * (ped ? 40 : 10)); d.setInt8(q + 16, s8((ped ? o.oleng || 0 : o.st || 0) * 190)); d.setInt8(q + 17, s8((o.gr || 0) * 300)); b[q + 18] = ((o.cl || 0) & 3) << 6 | clamp(Math.round((o.cw || 0) * 63), 0, 63); });
    this.B.r.kirim('npc', { v: KELAS, n: this.sidik, t: Math.round(performance.now()), w: Math.round(tr.time * 1000) / 1000, o: [ox, oy, oz], b: bs(b) });
  }
  // ---- terima ----
  pesan(d, id) {
    if (d.v !== KELAS || d.n !== this.sidik || typeof d.b !== 'string' || d.b.length > 4000 || !Array.isArray(d.o) || d.o.some((v) => typeof v !== 'number' || !isFinite(v)) || !isFinite(+d.t)) return; const kini = performance.now(); this.kabar.set(id, kini); if (id !== this.dari) return; let b; try { b = bb(d.b); } catch { return; }
    const o = kini - d.t; if (this.off === null || o < this.off || kini - (this.oT || 0) > 15000) { this.off = o; this.oT = kini; } if (this.S.length && d.t <= this.S[this.S.length - 1].t) return; const D = new DataView(b.buffer), M = new Map(), sq = (v) => (v / 255) ** 2;
    for (let q = 0; q + N <= b.length; q += N) { const f = b[q + 3], t = this.J[b[q + 2]] && jenisAda(this.J[b[q + 2]]); if (!t) continue; M.set(D.getUint16(q), { t, op: f & 7, sein: (f >> 3 & 3) - 1, brk: !!(f & 32), korban: !!(f & 64), henti: !!(f & 128), tint: [sq(b[q + 4]), sq(b[q + 5]), sq(b[q + 6])], x: d.o[0] + D.getInt16(q + 7) / 50, z: d.o[2] + D.getInt16(q + 9) / 50, y: d.o[1] + D.getInt16(q + 11) / 50, yaw: D.getInt16(q + 13) / 10000, v: b[q + 15] / (V[t].ped ? 40 : 10), st: D.getInt8(q + 16) / 190, gr: D.getInt8(q + 17) / 300, cl: b[q + 18] >> 6, cw: (b[q + 18] & 63) / 63 }); }
    this.S.push({ t: d.t, w: +d.w || 0, M }); if (this.S.length > 12) this.S.shift(); this.sinkron(M);
  }
  // munculkan yang baru, buang yang sudah tidak ada di kabar terakhir
  sinkron(M) {
    const tr = this.tr; for (const [i, q] of M) { let o = this.peta.get(i); if (o && o.t !== q.t) { o.mati = 1; o = null; } if (o) { o.hl = 0; continue; } const ped = V[q.t].ped, r = nearestRoad(q.x, q.z); if (!r.e) continue; if (ped) { o = { t: q.t, e: r.e, s: r.s, sd: r.side || 1, base: r.d, o: r.d * (r.side || 1), dir: 1, v: V[q.t].v || 1, ph: Math.random(), jd: 'jalan', tm: 9, vs: 0, vo: 0, tw: (i * 0.37) % 1, cl: q.cl, cw: q.cw }; tr.pj.list.push(o); } else { o = tr.baru(q.t, r.e, r.s); o.off = 0; o.v = q.v; tr.list.push(o); } Object.assign(o, { jauh: 1, nid: i, op: q.op, tint: q.tint, x: q.x, y: q.y, z: q.z, yaw: q.yaw, yw: q.yaw, hl: 0 }); this.peta.set(i, o); }
    for (const [i, o] of this.peta) if (!M.has(i) && ++o.hl > 2 && !o.korban) { o.mati = 1; this.peta.delete(i); }
  }
  // letak tiap warga pada waktu tampil: sedikit di belakang kabar terbaru supaya geraknya mulus
  putar(dt) {
    const S = this.S; if (!S.length) return; const jeda = S.length > 2 ? clamp((S[S.length - 1].t - S[0].t) / (S.length - 1) * 1.3, 200, 800) : 330; this.jd = damp(this.jd ?? jeda, jeda, 1, dt); const t = performance.now() - this.off - this.jd - 40; while (S.length > 2 && S[1].t < t) S.shift(); const a = S[0], b = S[1] || a, h = Math.max(0.001, (b.t - a.t) / 1000), u = b === a ? 0 : clamp((t - a.t) / (b.t - a.t)), lebih = clamp((t - b.t) / 1000, 0, 0.8), tr = this.tr; tr.time = b.w + (t - b.t) / 1000; const f = 1 - Math.exp(-dt * 14), u2 = u * u, u3 = u2 * u;
    for (const [i, o] of this.peta) {
      const A = a.M.get(i) || b.M.get(i), Z = b.M.get(i) || A; if (!A) continue; o.rk = Z.korban; if (o.korban) { o.tk = 1; continue; } let x, y, z, yaw, v; if (A !== Z) { const H = (p, q, m, n) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * m + (3 * u2 - 2 * u3) * q + (u3 - u2) * h * n; const ped = V[o.t].ped; x = ped ? lerp(A.x, Z.x, u) : H(A.x, Z.x, Math.sin(A.yaw) * A.v, Math.sin(Z.yaw) * Z.v); z = ped ? lerp(A.z, Z.z, u) : H(A.z, Z.z, Math.cos(A.yaw) * A.v, Math.cos(Z.yaw) * Z.v); y = lerp(A.y, Z.y, u); yaw = A.yaw + wrapPi(Z.yaw - A.yaw) * u; v = lerp(A.v, Z.v, u); } else ({ x, y, z, yaw, v } = Z); if (lebih > 0) { const k = Z.v * lebih * (1 - lebih * 0.5); x += Math.sin(Z.yaw) * k; z += Math.cos(Z.yaw) * k; }
      // habis jatuh: tunggu sampai di tempat penggerak pun sudah bangun, lalu menyusul letaknya
      if (o.tk && Z.korban) { o.v = o.vs = 0; continue; } const d = Math.hypot(x - o.x, z - o.z); if (o.tk) { if (d < 0.4) o.tk = 0; else if (d < 9) { const k = Math.min(1, dt * 1.8); x = lerp(o.x, x, k); z = lerp(o.z, z, k); y = lerp(o.y, y, k); } else o.tk = 0; }
      const g = d > 9 ? 1 : f, y0 = o.yaw, v0 = o.v; o.x += (x - o.x) * g; o.y += (y - o.y) * g; o.z += (z - o.z) * g; o.yaw += wrapPi(yaw - o.yaw) * g; const m = V[o.t];
      if (m.ped) { o.vs = v; o.vo = 0; o.oleng = Z.st; o.cl = Z.cl; o.cw += (Z.cw - o.cw) * g; if (m.animal) { if (v > 0.12) o.ph += v * dt * (o.t === 'ayam' ? 16 : 8.4); } else { const lk = o.cl === 2 ? lerp(m.lk[0], m.lk[1], o.cw) : m.lk[0]; if (v > 0.05) o.ph = (o.ph + v * dt / lk) % 1; else if (o.cw < 0.9) o.ph = (o.ph + dt * 0.25) % 1; } if (o.kena > 0) { o.kena -= dt; o.oleng = 0.14 * Math.sin(o.kena * 9) * o.kena; } }
      else { o.v = v; o.ph += v * dt; o.st = damp(o.st, Z.st, 10, dt); o.gr = damp(o.gr || 0, Z.gr, 8, dt); o.sein = Z.sein; o.brk = Z.brk; o.stop = Z.henti ? 1 : 0; o.cl = Z.cl; o.cw = damp(o.cw || 0, Z.cw, 9, dt); const yr = clamp(wrapPi(o.yaw - y0) / Math.max(dt, 1e-3), -1.6, 1.6), ac = clamp((v - v0) / Math.max(dt, 1e-3), -6, 4); o.rl = m.motor ? damp(o.rl || 0, m.dorong ? 0 : -clamp(Math.atan(v * yr / 9.8) * 1.05, -0.5, 0.5), 5, dt) : damp(o.rl || 0, clamp(v * yr * 0.014, -0.07, 0.07), 4, dt); o.pt = damp(o.pt || 0, clamp(-ac * 0.006, -0.04, 0.04), 5, dt); if (o.olT !== undefined && o.oleng) { o.olT += dt; o.oleng = o.olA * Math.sin(o.olT * 9) * Math.exp(-o.olT * 1.7); if (o.olT > 2.6) o.oleng = 0; } }
      if ((o.ce = (o.ce || 0) - dt) <= 0) { o.ce = 0.8 + Math.random() * 0.4; const r = nearestRoad(o.x, o.z); if (r.e) { o.e = r.e; o.s = r.s; if (m.ped) o.o = r.d * (r.side || 1); } }
    }
  }
  // mulai mengikuti: lalu lintas sendiri yang tidak terlihat langsung diganti; yang terlihat dibiarkan lewat dulu
  lepasSendiri() { const tr = this.tr, L = (o) => o.jauh || o.korban || o.acak || o === this.G.acak?.e?.bc?.n || !tr.luarPandang(o, 70); tr.list = tr.list.filter(L); tr.pj.list = tr.pj.list.filter(L); }
  // penggerak pergi atau menjauh: teruskan sendiri dari letak terakhir supaya tidak ada yang mendadak hilang
  mandiri() {
    const tr = this.tr; for (const o of this.peta.values()) { o.jauh = 0; o.tk = 0; if (o.korban) continue; const r = nearestRoad(o.x, o.z); if (!r.e || r.edge > 14) { o.mati = 1; continue; } const i = Math.min(r.e.n, Math.round(r.s / r.e.ds)), sm = r.d * (r.side || 1); o.e = r.e; o.dir = Math.sin(o.yaw) * r.e.tx[i] + Math.cos(o.yaw) * r.e.tz[i] >= 0 ? 1 : -1; if (V[o.t].ped) { if (V[o.t].giat) o.t = jenisAda(V[o.t].asal); o.s = clamp(r.s, 3.5, r.e.len - 3.5); o.o = sm; o.sd = Math.sign(sm) || 1; o.base = Math.max(r.e.t.hw + 0.6, Math.abs(sm)); o.jd = Math.abs(sm) < r.e.t.hw ? 'seberang' : 'jalan'; o.arah = o.sd; o.tm = 8; o.vs = 0; } else { o.nx = o.turn = null; o.shv = 0; o.want = 0; o.off = tr.lane(r.e, o); const bt = r.e.t.hw - 0.4; o.sh = o.off + clamp(sm, -bt, bt) * o.dir; o.s = r.s; tr.kb.tempat(o); } }
    this.peta.clear();
  }
  // ---- kejadian yang harus diketahui yang lain ----
  // ditabrak di sini: penggerak menjatuhkan warga yang sama, lalu meneruskannya ke semua
  jatuh(o, kec, arah) { const r = this.B.r; if (!r || this.diam) return; const d = { i: o.nid, k: [Math.round(kec.x * 10) / 10, Math.round(kec.z * 10) / 10], a: arah }; if (o.jauh) r.kirim('njt', d, this.dari); else if (this.tr.tamu?.length && o.nid) r.kirim('njt', d); }
  lapor(o, jenis, n) { if (!o.jauh || !this.B.r) return; const k = jenis + o.nid, t = performance.now(); if (this.lk === k && t - this.lt < 1500) return; this.lk = k; this.lt = t; this.B.r.kirim('nlp', { i: o.nid, j: jenis, n: Math.round(n * 10) / 10 }, this.dari); }
  // baru pindah tempat: minta penggerak mengisi jalanan di sekitar sini juga
  mintaIsi() { this.B.r?.kirim('nlp', { i: 0, j: 'isi', n: 0 }, this.dari); }
  kejadian(j, d, id) {
    const tr = this.tr; if (j === 'nlp' && d.j === 'isi') { const t = this.B.T.get(id), p = this.G.p; if (!this.dari && t?.ada) setTimeout(() => { const L = tr.list.filter((v) => Math.hypot(v.x - t.k.x, v.z - t.k.z) < 110).length; if (L < 8 && Math.hypot(t.k.x - p.x, t.k.z - p.z) > 60) tr.isiT = t.k; }, 900); return; } if (!Number.isInteger(d.i)) return; if (j === 'nlp') { if (this.dari) return; const o = [...tr.list, ...tr.pj.list].find((q) => q.nid === d.i); if (!o || o.korban) return; const n = clamp(+d.n || 0, 0, 8); if (d.j === 'diam') o.diam = Math.max(o.diam || 0, n); else if (d.j === 'stop' && V[o.t].dagang) o.stop = Math.max(o.stop || 0, n); else if (d.j === 'oleng') { o.olT = 0; o.olA = 0.14; o.oleng = 0.001; } return; }
    const o = this.dari ? (id === this.dari ? this.peta.get(d.i) : null) : [...tr.list, ...tr.pj.list].find((q) => q.nid === d.i); if (!o || o.korban || !Array.isArray(d.k)) return; const kec = this.v3(clamp(+d.k[0] || 0, -20, 20), clamp(+d.k[1] || 0, -20, 20)); this.diam = this.dari ? 1 : 0; try { tr.kb.tabrak(o, kec, d.a > 0 ? 1 : -1); } finally { this.diam = 0; }
  }
  v3(x, z) { return this.G.pl.position.clone().set(x, 0, z); }
  usai() { if (this.dari) this.mandiri(); this.dari = null; this.tr.asal = null; this.tr.tamu = []; this.kabar.clear(); this.S.length = 0; for (const o of [...this.tr.list, ...this.tr.pj.list]) o.nid = 0; }
}
