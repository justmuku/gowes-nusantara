// Penduduk: tiap rumah dihuni orang yang punya pekerjaan dan jadwal sendiri. Yang terlihat hanya penduduk di sekitar pemain, dan letaknya dihitung dari jam di dalam game:
// pukul enam ibu menyapu halaman, pukul tujuh anak berangkat sekolah, siang petani di sawah, sore anak-anak main bola, malam bapak-bapak meronda.
// Mereka memakai daftar pejalan kaki yang sama (pj.list), jadi kendaraan mengalah, bisa ditabrak, dan ikut terlihat oleh teman di main bareng.
import * as THREE from 'three';
import { V } from '../vehicles/models.js';
import { D2 } from './tambahan.js';
import { Batch, Geo, rgb } from '../gfx/geo.js';
import { P } from '../world/props.js';
import { nearestRoad, pointAt, region, isSawah, terrainH } from '../world/map.js';
import { mukaAir } from '../world/wilayah.js';
import { clamp, damp, lerp, rng, wrapPi } from '../core/util.js';
import { sapaan } from './sapaan.js';
const v3 = new THREE.Vector3(), tP = {}, SEJAM = 100; // satu jam di dalam game = 100 detik
const BAJU = ['#e8e0d0', '#c84848', '#4878b0', '#58905c', '#d8a848', '#8a6a9c', '#30343c', '#e89a78', '#2f6f6a', '#b8c4d0', '#7a8f3c', '#a8506a'].map(rgb);
const PINTU = [0, 1.12, 0, -1.75, -0.1]; // letak pintu tiap jenis rumah
// ---- jadwal: [mulai, selesai, kegiatan] ----
const J = {
  ibu: [[5.3, 7.1, 'sapu'], [7.1, 8.5, 'warung'], [8.5, 10.3, 'jemur'], [10.3, 11.6, 'ngobrol'], [14.8, 16.2, 'sapu'], [16.2, 17.9, 'ngobrol']],
  ibu2: [[5.8, 7.4, 'ngobrol'], [7.4, 9.4, 'jemur'], [9.6, 10.9, 'warung'], [15.6, 17, 'sapu'], [17, 18.2, 'ngobrol']],
  tani: [[5, 6.1, 'ngopi'], [6.1, 11.3, 'sawah'], [11.5, 13.2, 'ngopi'], [13.2, 16.6, 'sawah'], [16.8, 18.3, 'ngopi'], [19.2, 21.2, 'warung']],
  tukang: [[6, 7, 'ngopi'], [7, 11.8, 'aduk'], [11.8, 13, 'warung'], [13, 16.5, 'aduk'], [16.7, 18, 'ngobrol']],
  kerja: [[6.3, 7.7, 'berangkat'], [16.7, 18, 'pulang'], [19, 20.6, 'warung']],
  sd: [[6.1, 7.1, 'berangkat'], [11.7, 12.8, 'pulang'], [14.8, 17.6, 'main']],
  layang: [[6.2, 7.1, 'berangkat'], [11.8, 12.9, 'pulang'], [14.6, 17.4, 'layang']],
  sma: [[6, 7, 'berangkat'], [13.8, 15, 'pulang'], [16, 17.8, 'ngobrol']],
  muda: [[7.4, 8.6, 'berangkat'], [12.8, 14, 'pulang'], [16, 18, 'ngobrol'], [18.6, 21.4, 'warung']],
  kakek: [[4.6, 5.8, 'jalan'], [6, 8.8, 'ngopi'], [11.6, 12.6, 'jalan'], [15.4, 17.7, 'ngopi'], [17.9, 19.3, 'jalan']],
  nenek: [[5.8, 7.2, 'ngobrol'], [7.2, 8.4, 'warung'], [15.8, 17.4, 'ngobrol']],
  santai: [[5.6, 6.8, 'siram'], [6.8, 8.6, 'ngopi'], [9, 10.2, 'warung'], [16, 17.2, 'siram'], [17.2, 18.6, 'ngobrol'], [19.4, 21.6, 'ngopi']],
  gedung: [[6.6, 8, 'pulang'], [11.7, 13.3, 'warung'], [16.4, 18, 'berangkat']],
  satpam: [[0, 24, 'jaga']], pos: [[21, 28.4, 'kopipos']], ronda: [[21, 28.4, 'ronda']], mancing: [[5.4, 10.8, 'mancing'], [14.4, 18.1, 'mancing']], senam: [[5.6, 7.6, 'senam']],
};
// siapa tinggal di rumah: [jadwal, orang biasa, bobot di desa, bobot di kota]
const HUNI = [['ibu', ['orang3'], 5, 2], ['ibu2', ['orang1', 'orang11'], 3, 3], ['tani', ['orang5'], 6, 0], ['tukang', ['orang18'], 2, 1.4], ['kerja', ['orang12', 'orang8', 'orang10'], 1.2, 5], ['sd', ['orang17', 'orang4'], 3, 1.6], ['layang', ['orang4'], 1.6, 0.3], ['sma', ['orang19'], 1.6, 1.4], ['muda', ['orang10', 'orang11', 'orang0'], 1.4, 3], ['kakek', ['orang13'], 2.2, 1], ['nenek', ['orang14'], 1.6, 0.8], ['santai', ['orang15', 'orang2'], 2, 2]];
// kegiatan: jenis orang yang dipakai (kosong = orang biasanya), klip saat di tempat
const KEG = { sapu: { t: 'g_sapu', cl: 1 }, jemur: { t: 'g_jemur', cl: 1 }, siram: { t: 'g_siram', cl: 1 }, ngopi: { t: 'g_ngopi', cl: 1, diam: 1 }, kopipos: { t: 'g_ngopi', cl: 1, diam: 1 }, sawah: { t: 'g_tanam', cl: 1 }, aduk: { t: 'g_aduk', cl: 1 }, mancing: { t: 'g_mancing', cl: 1, diam: 1 }, senam: { t: 'g_senam', cl: 1 }, main: { t: 'g_bocah' }, layang: { t: 'g_layang', cl: 1 }, ronda: { t: 'g_ronda', cl: 1 }, warung: { cl: 1 }, ngobrol: { cl: 1 }, jaga: {}, jalan: {}, berangkat: {}, pulang: {} };
const BATAS = { jemur: 0.2, aduk: 0.2, ngobrol: 0.32, ngopi: 0.25, jaga: 0.2, warung: 0.25, sapu: 0.3, senam: 0.5 }; // bagian terbanyak tiap kegiatan, supaya tidak semuanya mengerjakan hal yang sama
const hangus = /^(sapu|jemur|siram|sawah|aduk|main|layang|senam|ngobrol|mancing|warung)$/; // bubar kalau hujan
const jalur = (o) => { const p = pointAt(o.e, o.s, o.o, {}); return { x: p.x, z: p.z, e: o.e, s: o.s, o: o.o }; };

export class Kegiatan {
  constructor(G) { this.G = G; this.K = new Map(); this.L = []; this.t = 0; this.tb = 0; this.T = 0; this.bl = []; this.kata = 0; this.bola = new Map(); this.siap = 0; this.dk = []; }
  get tr() { return this.G.traffic; }
  get jam() { return this.G.S.jam; }
  // ---- petak: rumah, warung, sawah, lapangan, dan penduduknya (dihitung sekali, selalu sama untuk petak yang sama) ----
  petak(i, j) {
    const k = i * 1000 + j; let q = this.K.get(k); if (q) return q; const W = this.G.world, isi = W.isiPetak(i, j); q = { i, j, W: [], J: [], P: [], S: [], L: [], x: W.pusatPetak(i, j) }; this.K.set(k, q); if (this.K.size > 160) for (const [a, b] of this.K) if (this.K.size > 120 && !this.pakai?.has(a)) this.K.delete(a);
    const r = rng(((i * 7919) ^ (j * 104729)) >>> 0), g = region(q.x[0], q.x[1]), kota = g.kota > 0.5;
    for (const o of isi) { const m = /^(rumah|warung|posronda|ruko|gedung|kopdes)(\d*)/.exec(o.t); if (!m || !P[o.t]) continue; const b = this.bangunan(o, m[1], +m[2] || 0); if (b) q.W.push(b); }
    for (const b of q.W) {
      if (b.j === 'rumah') { const n = 1 + (r() < 0.62 ? 1 : 0) + (r() < 0.3 ? 1 : 0); for (let a = 0, ada = new Set(); a < n; a++) { const h = this.undi(r, kota, ada); if (h) { ada.add(h[0]); this.warga(q, r, h[0], h[1][Math.floor(r() * h[1].length)], b); } } if (r() < (kota ? 0.25 : 0.55)) { const s = this.tempatJemur(b, r); if (s) { b.jm = s; q.J.push(s); } } }
      else if (b.j === 'posronda') { this.warga(q, r, 'pos', 'orang2', b); this.warga(q, r, 'ronda', 'orang0', b); if (r() < 0.6) this.warga(q, r, 'ronda', 'orang0', b); }
      else if (b.j === 'gedung') { if (r() < 0.6) this.warga(q, r, 'satpam', 'orang16', b); if (r() < 0.7) this.warga(q, r, 'gedung', ['orang12', 'orang8', 'orang12', 'orang10'][Math.floor(r() * 4)], b); }
      else if (b.j === 'kopdes') this.warga(q, r, 'satpam', 'orang16', b);
      else if (b.j === 'ruko' && r() < 0.14) this.warga(q, r, 'satpam', 'orang16', b);
    }
    // petak sawah dan tanah lapang
    for (let a = 0; a < 5; a++) for (let c = 0; c < 5; c++) { const x = q.x[0] + (a - 2 + (r() - 0.5) * 0.7) * 16, z = q.x[1] + (c - 2 + (r() - 0.5) * 0.7) * 16, n = nearestRoad(x, z); if (!n.e || n.e.t.id > 4 || n.edge < 6 || n.edge > 52) continue; const o = { x, z, e: n.e, s: n.s, sd: n.side || 1, lo: n.d }; if (isSawah(x, z)) continue; if (!kota && g.kampung > 0.15 && n.edge < 34 && n.edge > 9 && this.lapang(x, z, 5.5)) q.L.push(o); }
    // sawah yang digarap: hanya petak yang belum ditanami (berlumpur), bukan di tengah padi yang sudah tumbuh
    for (let a = 0; a < 10; a++) for (let c = 0; c < 10; c++) { const x = q.x[0] + (a - 4.5) * 8, z = q.x[1] + (c - 4.5) * 8; if (!this.lumpur(x, z, 2.4)) continue; const n = nearestRoad(x, z); if (n.e && n.e.t.id <= 4 && n.edge > 8 && n.edge < 75 && this.rata(x, z, 2, 0.7) && this.bebas(x, z, 0.8)) q.S.push({ x, z, e: n.e, s: n.s, sd: n.side || 1, lo: n.d }); }
    if (r() < 0.75) for (let a = 0; a < 60; a++) { const x = q.x[0] + (r() - 0.5) * 78, z = q.x[1] + (r() - 0.5) * 78, m = mukaAir(x, z); if (m < -1e8) continue; const h = terrainH(x, z) - m; if (h < 0.12 || h > 0.75) continue; let bt = null, bh = -0.25; for (let d = 0; d < 8; d++) { const y = d * 0.7854, k = terrainH(x + Math.sin(y) * 3.2, z + Math.cos(y) * 3.2) - m; if (k < bh) { bh = k; bt = y; } } if (bt === null || !this.bebas(x, z, 0.6)) continue; const n = nearestRoad(x, z); if (!n.e) continue; this.warga(q, r, 'mancing', 'orang0', null, { x, z, yaw: bt, e: n.e, s: n.s || 0, sd: n.side || 1, lo: n.d }); break; }
    const al = W.lahan.find((l) => l.t === 'alun'); if (al && Math.abs(al.x - q.x[0]) <= 40 && Math.abs(al.z - q.x[1]) <= 40) { const tint = BAJU[10], n = nearestRoad(al.x, al.z); for (let a = 0; a < 9; a++) { const lx = a ? ((a - 1) % 4 - 1.5) * 1.7 : 0, lz = a ? 24 + Math.floor((a - 1) / 4) * 1.9 : 20.6; this.warga(q, r, 'senam', a % 3 ? 'orang1' : 'orang3', null, { x: al.x + lx, z: al.z + lz, yaw: a ? Math.PI : 0, e: n.e, s: n.s, sd: n.side || 1, lo: n.d }, tint); } }
    return q;
  }
  undi(r, kota, ada) { let n = 0; for (const h of HUNI) if (!ada.has(h[0])) n += h[kota ? 3 : 2]; let u = r() * n; for (const h of HUNI) { if (ada.has(h[0])) continue; u -= h[kota ? 3 : 2]; if (u <= 0 && h[kota ? 3 : 2]) return h; } return null; }
  warga(q, r, pr, t, b, di = null, tint = null) { const w = { id: q.i + ':' + q.j + ':' + q.P.length, pr, t, b, di, gs: (r() - 0.5) * (di ? 0.2 : 0.7), tint: tint || BAJU[Math.floor(r() * BAJU.length)].map((v) => clamp(v * (0.86 + r() * 0.26))), tw: r(), u: r(), n: q.P.length }; q.P.push(w); return w; }
  // bangunan yang menghadap jalan: letak pintu, sisi jalan, dan jarak dari poros jalan
  bangunan(o, j, v) { const p = P[o.t], s = Math.sin(o.yaw), c = Math.cos(o.yaw), hd = p.d / 2, n = nearestRoad(o.x + s * hd, o.z + c * hd); if (!n.e || n.edge > 22 || n.e.t.layang) return null; return { j, v, x: o.x, z: o.z, y: o.y, yaw: o.yaw, w: p.w, d: p.d, e: n.e, s: n.s, sd: n.side || 1, lo: n.d, hw: n.e.t.hw, dx: j === 'rumah' ? PINTU[v] : 0 }; }
  ke(b, a, c) { const s = Math.sin(b.yaw), k = Math.cos(b.yaw); return [b.x + k * a + s * c, b.z - s * a + k * c]; }
  bebas(x, z, r) { for (const o of this.G.world.near(x, z)) { if (o.h < 0.3) continue; const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < o.hw + r && Math.abs(dx * o.s + dz * o.c) < o.hd + r) return false; } return true; }
  // petak sawah berlumpur tanpa padi, paling sedikit d meter dari pematangnya
  lumpur(x, z, d) { const p = this.G.world.plot(x, z); return p.h >= 0.84 && p.e > d && isSawah(x, z); }
  rata(x, z, d, m) { const h = terrainH(x, z); for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (Math.abs(terrainH(x + a, z + b) - h) > m) return false; return true; }
  lapang(x, z, r) { if (!this.rata(x, z, r, 0.55)) return false; for (let a = 0; a < 9; a++) { const y = a * 0.785, d = a === 8 ? 0 : r; if (!this.bebas(x + Math.sin(y) * d, z + Math.cos(y) * d, 1.2)) return false; } const W = this.G.world, [i, j] = W.petakDi(x, z); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of W.isiPetak(i + a, j + b)) if (Math.abs(o.x - x) < r + 0.8 && Math.abs(o.z - z) < r + 0.8 && !/^(rumput|bunga)/.test(o.t)) return false; return true; }
  // tali jemuran di samping, belakang, atau depan rumah
  tempatJemur(b, r) { const L = [[b.w / 2 + 1.5, 0.4, 1], [-b.w / 2 - 1.5, 0.4, -1], [0, -b.d / 2 - 1.9, 0]]; if (r() < 0.5) [L[0], L[1]] = [L[1], L[0]]; for (const [a, c, sg] of L) { let ok = 1; for (const k of [-1.7, 0, 1.7]) { const [x, z] = sg ? this.ke(b, a, c + k) : this.ke(b, a + k, c); if (!this.bebas(x, z, 0.55) || nearestRoad(x, z).edge < 1.2) ok = 0; } const [x, z] = this.ke(b, a, c); if (!ok || !this.rata(x, z, 1.7, 0.5)) continue; const yaw = b.yaw + (sg ? -Math.PI / 2 * sg : Math.PI); return { x, z, y: terrainH(x, z), yaw, tint: BAJU[Math.floor(r() * BAJU.length)], sg }; } return null; }
  // ---- jadwal sekarang ----
  slot(w, j = this.jam) { const L = J[w.pr]; for (let i = 0; i < L.length; i++) { const [a, b, k] = L[i], g = w.pr === 'satpam' ? 0 : w.gs; for (const t of [j, j + 24]) if (t >= a + g && t < b + g) return { i, k, lama: (t - a - g) * SEJAM, sisa: (b + g - t) * SEJAM }; } return null; }
  // tempat untuk satu kegiatan: { x, z, yaw, y?, e, s, sd, lo } atau null kalau di sekitar sini tidak ada
  tempat(w, k) {
    const c = (w.tmp ||= {}); if (k in c) return c[k]; return (c[k] = this.cari(w, k));
  }
  dekat(w, f, D) { const b = w.b || w.di, W = this.G.world, [i, j] = W.petakDi(b.x, b.z); let o = null, od = D; for (let a = -2; a < 3; a++) for (let c = -2; c < 3; c++) { if (!W.adaPetak(i + a, j + c)) continue; for (const q of f(this.petak(i + a, j + c))) { if (q.e !== b.e) continue; const d = Math.abs(q.s - b.s) + (q.sd !== b.sd ? 12 : 0) + (q.lo || 0) * 0.3 + ((w.u * 997 + q.x) % 7) * 4; if (d < od) { od = d; o = q; } } } return o; }
  cari(w, k) {
    const b = w.b; if (w.di) return w.di; const jl = b.yaw, dpn = b.d / 2, isi = (x, z, yaw, o = {}) => ({ x, z, yaw, e: b.e, s: b.s, sd: b.sd, lo: b.lo, b, ...o });
    if (k === 'sapu' || k === 'siram') { for (const [a, m] of [[(w.u - 0.5) * b.w * 0.7, 1.9], [-b.w * 0.25, 1.5], [b.w * 0.25, 1.5], [0, 1.4]]) { const [x, z] = this.ke(b, a, dpn + m); if (nearestRoad(x, z).edge > 0.7 && this.bebas(x, z, 0.4)) return isi(x, z, jl + (w.u - 0.5) * 2.4); } return null; }
    if (k === 'ngopi') { for (const a of [b.dx + (w.u < 0.5 ? -1.6 : 1.6), b.dx + (w.u < 0.5 ? 1.7 : -1.7), -b.w * 0.36, b.w * 0.36]) { const [x, z] = this.ke(b, a, dpn + 0.75); if (nearestRoad(x, z).edge > 0.7 && this.bebas(x, z, 0.32)) return isi(x, z, jl + (w.u - 0.5) * 0.7); } return null; }
    if (k === 'jemur') { const q = b.jm; if (!q) return null; const s = Math.sin(q.yaw), c = Math.cos(q.yaw), g = (w.u - 0.5) * 1.6; return isi(q.x - s * 0.47 + c * g, q.z - c * 0.47 - s * g, q.yaw, { rapat: 1 }); }
    if (k === 'aduk') { const a = b.w * 0.5 + 0.2, [x, z] = this.ke(b, w.u < 0.5 ? a : -a, dpn + 1.4); return nearestRoad(x, z).edge > 1.6 && this.bebas(x, z, 0.6) ? isi(x, z, jl + (w.u < 0.5 ? -0.8 : 0.8)) : null; }
    if (k === 'warung') { const q = this.dekat(w, (p) => p.W.filter((o) => o.j === 'warung'), 230); if (!q) return null; const a = ((w.n * 0.7 + w.u) % 1 - 0.5) * 3.2, [x, z] = this.ke(q, a, q.d / 2 + 0.55 + (w.u * 7 % 1) * 0.8); return this.bebas(x, z, 0.2) ? { x, z, yaw: Math.atan2(q.x - x, q.z - z), e: q.e, s: q.s, sd: q.sd, lo: q.lo, atap: 1 } : null; }
    if (k === 'ngobrol') { const g = Math.round(b.s / 46), s0 = clamp(g * 46, 4, b.e.len - 4), a = pointAt(b.e, s0, b.sd * (b.hw + 1.75), {}), n = (w.n + Math.floor(w.u * 5)) % 5, y = n * 1.2566 + g; let { x, z } = a; if (!this.bebas(x, z, 0.75)) { const q = pointAt(b.e, clamp(s0 + 4, 4, b.e.len - 4), b.sd * (b.hw + 1.6), {}); x = q.x; z = q.z; if (!this.bebas(x, z, 0.7)) return null; } return { x: x + Math.sin(y) * 0.62, z: z + Math.cos(y) * 0.62, yaw: y + Math.PI, e: b.e, s: s0, sd: b.sd, lo: b.hw + 1.75, kumpul: b.e.i + ':' + g + ':' + b.sd, n }; }
    // tiap petani punya tempat sendiri, supaya cangkulnya tidak mengenai yang lain
    if (k === 'sawah') { const q = this.dekat(w, (p) => p.S.filter((o) => !this.L.some((a) => a.w !== w && a.k === 'sawah' && Math.hypot(a.q.x - o.x, a.q.z - o.z) < 5.5)), 360); if (!q) return null; const x = q.x + (w.u - 0.5) * 3, z = q.z + ((w.u * 7) % 1 - 0.5) * 3, ok = this.lumpur(x, z, 1.2); return { ...q, x: ok ? x : q.x, z: ok ? z : q.z, yaw: w.u * 6.28 }; }
    if (k === 'main' || k === 'layang') { const q = this.dekat(w, (p) => p.L, 240) || (k === 'layang' && this.dekat(w, (p) => p.S, 200)); if (!q) return null; const y = (w.n * 1.9 + w.u) % 6.28; return { ...q, id: q.x.toFixed(0) + q.z.toFixed(0), cx: q.x, cz: q.z, x: q.x + Math.sin(y) * 2.6, z: q.z + Math.cos(y) * 2.6, yaw: y + Math.PI }; }
    if (k === 'kopipos') { const [x, z] = this.ke(b, -0.55, -0.35); return isi(x, z, jl + 0.25, { y: b.y + 0.4, dalam: 1 }); }
    if (k === 'ronda') { const [x, z] = this.ke(b, w.u < 0.5 ? 1.9 : -1.9, dpn + 0.4); return isi(x, z, jl + (w.u < 0.5 ? -0.5 : 0.5)); }
    if (k === 'jaga') { for (const a of [b.w * 0.22, -b.w * 0.22, b.w * 0.36, 0]) { const [x, z] = this.ke(b, a, dpn + (b.j === 'gedung' ? 0.4 : 0.9)); if (nearestRoad(x, z).edge > 0.5 && this.bebas(x, z, 0.3)) return isi(x, z, jl + (w.u - 0.5) * 0.5); } return null; }
    return null;
  }
  // ---- jalan yang dilewati ----
  pintu(b) { const D = b.d / 2, L = b.lo + D, [x, z] = this.ke(b, b.dx, D - 0.35), [x1, z1] = this.ke(b, b.dx, D + 1.1), gm = clamp(b.lo - b.hw - 1.5, 1.2, L), [x2, z2] = this.ke(b, 0, D + gm), t = jalur({ e: b.e, s: b.s, o: b.sd * (b.hw + 0.85) }); return [{ x, z, dalam: 1 }, { x: x1, z: z1, dalam: 1 }, { x: x2, z: z2 }, t]; }
  // menyusuri tepi jalan dari s0 ke s1, menyeberang di ujungnya kalau tujuannya di seberang
  tepi(e, s0, o0, s1, sd1) { const L = [], sd = Math.sign(o0) || 1, lb = Math.abs(o0), d = Math.sign(s1 - s0) || 1; for (let s = s0 + d * 8; (s1 - s) * d > 3; s += d * 8) L.push(jalur({ e, s, o: sd * lb })); L.push(jalur({ e, s: s1, o: sd * lb })); if (sd1 && sd1 !== sd) L.push({ ...jalur({ e, s: s1, o: sd * (e.t.hw + 0.45) }), tunggu: 1 }, { ...jalur({ e, s: s1, o: sd1 * (e.t.hw + 0.8) }), seb: 1 }); return L; }
  // dari titik jalan ke tempat: orang di halaman rumahnya sendiri tidak perlu ke jalan dulu
  rute(w, dari, q) {
    const b = w.b, lb = (e) => e.t.hw + 0.8 + w.tw * 0.5; if (dari === 'rumah') { const P0 = this.pintu(b); if (q.b === b && !q.dalam) return [...P0.slice(0, 2), { x: q.x, z: q.z, akhir: 1 }]; const o0 = b.sd * lb(b.e); return [...P0.slice(0, 3), jalur({ e: b.e, s: b.s, o: o0 }), ...this.tepi(b.e, b.s, o0, q.s, q.sd), { x: q.x, z: q.z, akhir: 1, dalam: q.dalam }]; }
    // dari letak sekarang (mis. habis dari warung)
    const n = nearestRoad(dari.x, dari.z); if (!n.e || n.e !== q.e) return [{ x: q.x, z: q.z, akhir: 1 }]; const sd = n.side || 1, o0 = sd * lb(n.e); if (Math.hypot(dari.x - q.x, dari.z - q.z) < 9 && sd === q.sd) return [{ x: q.x, z: q.z, akhir: 1 }]; return [jalur({ e: n.e, s: n.s, o: o0 }), ...this.tepi(n.e, n.s, o0, q.s, q.sd), { x: q.x, z: q.z, akhir: 1, dalam: q.dalam }];
  }
  keRumah(w, p) { const b = w.b; if (!b) return null; if (b.j === 'posronda') return null; const P0 = this.pintu(b).reverse(), d = Math.hypot(p.x - b.x, p.z - b.z); if (d < b.d / 2 + Math.max(5, b.lo - b.hw + 1)) return P0.slice(2); const n = nearestRoad(p.x, p.z); if (n.e !== b.e) return P0; const sd = n.side || 1, o0 = sd * (n.e.t.hw + 0.8 + w.tw * 0.5); return [jalur({ e: n.e, s: n.s, o: o0 }), ...this.tepi(n.e, n.s, o0, b.s, b.sd), ...P0.slice(1)]; }
  jauh(w, balik) { const b = w.b, d = (w.u < 0.5 ? -1 : 1) * (110 + w.tw * 60), s1 = clamp(b.s + d, 6, b.e.len - 6), o0 = b.sd * (b.hw + 0.8 + w.tw * 0.5), P0 = this.pintu(b), L = [...P0.slice(0, 3), jalur({ e: b.e, s: b.s, o: o0 }), ...this.tepi(b.e, b.s, o0, s1, 0)]; return balik ? L.reverse() : L; }
  // ---- hidupkan / tidurkan ----
  langkah(dt) {
    const G = this.G, p = G.p, tr = this.tr; this.T += dt; this.gambar(dt); if (!this.siap) return; const ikut = !!tr.asal; // di ruang teman: penduduk datang dari kabar temannya
    if (ikut) { if (this.L.length) { for (const a of this.L) a.p.mati = 1; this.L = []; } return; }
    const PS = [p, ...tr.tamu.filter((t) => Math.hypot(t.k.x - p.x, t.k.z - p.z) > 40).map((t) => t.k)], hj = tr.hujan || 0, maks = Math.round(G.q.peds * 1.15 * (PS.length > 1 ? 1.4 : 1));
    if ((this.t -= dt) <= 0) { this.t = 0.3; const di = new Set(tr.pj.list); this.L = this.L.filter((a) => { if (a.p.mati || !di.has(a.p)) return false; if (a.p.korban) return true; let d = 1e9; for (const q of PS) d = Math.min(d, Math.hypot(a.p.x - q.x, a.p.z - q.z)); a.d = d; if (d > 128 || (d > 60 && a.usai && tr.luarPandang(a.p, 60))) { a.p.mati = 1; return false; } return true; });
      const W = G.world, ada = new Set(this.L.map((a) => a.w.id)), awal = tr.first || !this.pernah || this.lompat(p); let sisa = maks - this.L.length; const C = []; const pk = this.pakai = new Set();
      let br = 0; for (const o of PS) { const [i, j] = W.petakDi(o.x, o.z); for (const [a, b] of URUT) { if (!W.adaPetak(i + a, j + b)) continue; const k = (i + a) * 1000 + j + b; pk.add(k); if (!this.K.has(k)) { if (br && !awal) continue; br++; } const q = this.petak(i + a, j + b); if (sisa > 0) for (const w of q.P) { if (ada.has(w.id) || w.nanti > this.T) continue; const s = this.slot(w); if (!s || (hj > 0.25 && hangus.test(s.k))) continue; const x = w.b || w.di, d = Math.hypot(x.x - o.x, x.z - o.z); if (d > 150) continue; C.push([d + ((w.u * 31) % 1) * 30, w, s]); } } }
      C.sort((a, b) => a[0] - b[0]); let n = 0; const jm = {}, bts = (k) => Math.max(2, Math.round(maks * (BATAS[k] ?? 0.4))); for (const a of this.L) jm[a.k] = (jm[a.k] || 0) + 1; for (const [, w, s] of C) { if (sisa <= 0 || n > (awal ? 40 : 2)) break; if (this.L.some((a) => a.w === w) || (jm[s.k] || 0) >= bts(s.k)) continue; const m0 = this.L.length; if (this.hidupkan(w, s, awal, PS)) { sisa--; n++; const k = this.L[m0].k; jm[k] = (jm[k] || 0) + 1; } } this.pernah = 1; }
    for (const a of this.L) if (!a.p.korban) this.satu(a, dt, hj); this.bolaStep(dt);
  }
  lompat(p) { const l = this.lp; this.lp = [p.x, p.z]; return !l || Math.hypot(p.x - l[0], p.z - l[1]) > 40; }
  hidupkan(w, s, awal, PS) {
    let k = s.k, q = null, L = null; if (KEG[k].t && !V[KEG[k].t]) k = w.b ? 'ngobrol' : 'x'; if (k === 'x') return false; if (k === 'berangkat' || k === 'pulang') L = this.jauh(w, k === 'pulang'); else if (k === 'jalan') { L = this.jauh(w); L = [...L, ...[...L].reverse().slice(1)]; } else { q = this.tempat(w, k); if (!q) { if (k !== 'ngopi' && /^(tani|tukang|ibu|nenek|kakek|santai)$/.test(w.pr)) { q = this.tempat(w, 'ngobrol'); k = 'ngobrol'; } if (!q) { w.nanti = this.T + 60; return false; } } L = w.di || w.b.j === 'posronda' || w.b.j === 'gedung' && k === 'jaga' || w.pr === 'satpam' ? [{ x: q.x, z: q.z, akhir: 1 }] : this.rute(w, 'rumah', q); }
    if (q && this.L.some((a) => a.q && !a.usai && Math.hypot(a.q.x - q.x, a.q.z - q.z) < (k === 'ngopi' || a.k === 'ngopi' ? 1.05 : 0.5))) { w.nanti = this.T + 20; return false; }
    if (q?.kumpul) { const T = this.L.filter((a) => a.q?.kumpul === q.kumpul); if (T.length > 3 || T.some((a) => a.q.n === q.n) || this.L.filter((a) => a.k === 'ngobrol').length >= 7) { w.nanti = this.T + 25; return false; } }
    if (k === 'layang' && (this.tr.hujan > 0.1 || this.jam > 18)) return false;
    const t = this.jenis(w, k), v = V[t].v * (0.93 + w.tw * 0.14), tot = [0]; for (let i = 1; i < L.length; i++) tot.push(tot[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z)); const jr = Math.min(s.lama * v, 1e6), hb = tot[tot.length - 1]; if (!q && jr >= hb) { w.nanti = this.T + Math.max(5, s.sisa); return false; }
    let i = 1, x = L[0].x, z = L[0].z; if (jr >= hb) { i = L.length; ({ x, z } = L[L.length - 1]); } else { while (i < L.length - 1 && tot[i] < jr) i++; const u = clamp((jr - tot[i - 1]) / Math.max(0.01, tot[i] - tot[i - 1])); x = lerp(L[i - 1].x, L[i].x, u); z = lerp(L[i - 1].z, L[i].z, u); }
    // jangan muncul mendadak di depan mata: kalau terlihat, keluar dari pintu rumahnya
    const c = { x, z }; let d = 1e9; for (const o of PS) d = Math.min(d, Math.hypot(x - o.x, z - o.z)); if (d > 118) return false; if (!awal && !this.tr.luarPandang(c, 72)) { if (!w.b || w.b.j !== 'rumah' || k === 'pulang' || s.sisa < 40) return false; ({ x, z } = L[0]); i = 1; if (!this.tr.luarPandang({ x, z }, 13)) return false; }
    const n = nearestRoad(x, z); if (!n.e) return false; const p = { gt: 1, t, x, z, y: q?.y && i >= L.length ? q.y : this.G.kk.tanah(x, z), yaw: i < L.length ? Math.atan2(L[i].x - x, L[i].z - z) : q ? q.yaw : 0, tint: w.tint, tw: w.tw, ph: w.u, e: n.e, s: n.s, o: n.d * (n.side || 1), sd: n.side || 1, base: n.d, dir: 1, v, vs: 0, vo: 0, jd: 'gt', tm: 1e9, cl: 0, cw: i < L.length ? 0 : 0.97, jm: 0 }; const a = { w, p, k, q, L, i, v: i < L.length ? v : 0, st: s.i, ck: 0, dm: 0, d, T: w.u * 9 }; p.wg = a; if (i >= L.length) this.sampai(a); this.L.push(a); this.tr.pj.list.push(p); return true;
  }
  jenis(w, k) { let t = KEG[k].t; if (k === 'ngopi' && (w.t === 'orang13')) t = 'g_kakek'; if (k === 'sawah' && w.u < 0.5) t = 'g_macul'; if (!t) t = w.t; return V[t] ? t : V[w.t] ? w.t : D2[w.t]?.asal && V[D2[w.t].asal] ? D2[w.t].asal : 'orang0'; }
  sampai(a) { a.tiba = 1; a.p.cl = 0; const q = a.q; if (!q) { a.usai = 1; a.p.mati = 1; return; } if (q.y !== undefined) a.p.y = q.y; }
  pulang(a) { const L = this.keRumah(a.w, a.p); a.tiba = 0; a.q = null; a.usai = 1; a.L = L || []; a.i = 0; if (!L) a.p.mati = 1; }
  // ---- satu orang ----
  satu(a, dt, hj) {
    const p = a.p, w = a.w, pl = this.G.p, tr = this.tr; a.T += dt; a.ck -= dt; if (p.jd !== 'gt' && p.jd !== 'tolong') p.jd = 'gt';
    if (a.ck <= 0) { a.ck = 0.8 + Math.random() * 0.5; if (!a.usai) { const s = this.slot(w); if (!s || s.i !== a.st || (hj > 0.25 && hangus.test(a.k) && !(a.q?.atap && a.tiba))) { const lain = s && s.i !== a.st && !(hj > 0.25 && hangus.test(s.k)); if (lain && !D2[a.p.t]?.giat && w.b && !/berangkat|pulang|jalan/.test(s.k)) { const q = this.tempat(w, s.k); if (q && this.jenis(w, s.k) === a.p.t) { Object.assign(a, { k: s.k, st: s.i, q, L: this.rute(w, p, q), i: 0, tiba: 0 }); return; } } a.buru = hj > 0.25; this.pulang(a); } } const n = nearestRoad(p.x, p.z); if (n.e) { p.e = n.e; p.s = n.s; p.o = n.d * (n.side || 1); p.sd = n.side || 1; p.base = n.d; } }
    let vt = 0, hadap = null, kl = 0, cw = 1, tx = 0, tz = 0; const jrP = Math.hypot(p.x - pl.x, p.z - pl.z); a.jp = jrP;
    if (p.jd === 'tolong') { // ada yang jatuh di dekatnya: berlari menghampiri, lalu kembali ke pekerjaannya
      p.tm = Math.min(p.tm, 14); p.tm -= dt; const cx = pl.crash > 0 ? pl.rx ?? pl.x : pl.x, cz = pl.crash > 0 ? pl.rz ?? pl.z : pl.z; tx = cx + p.tj[0]; tz = cz + p.tj[1]; const d = Math.hypot(tx - p.x, tz - p.z); if (D2[p.t]?.giat && jrP > 3 && d > 3 && p.t !== w.t && V[w.t]) p.t = w.t; if (d > 0.35 && d < 45) vt = d > 3 ? a.p.v * 2 : a.p.v; else hadap = Math.atan2(cx - p.x, cz - p.z); if (p.tm <= 0 || (pl.crash <= 0 && (p.tm < 9 || jrP > 9))) { p.jd = 'gt'; p.tm = 1e9; if (a.q) { a.L = this.rute(w, p, a.q); a.i = 0; a.tiba = 0; } else if (a.usai) this.pulang(a); }
    } else if (a.i < a.L.length) {
      const q = a.L[a.i], d = Math.hypot(q.x - p.x, q.z - p.z), akhir = a.i === a.L.length - 1; tx = q.x; tz = q.z; a.seb = q.seb;
      if (d < (akhir ? 0.12 : q.dalam ? 0.3 : 0.7)) { if (q.tunggu && !(a.dm > 0.6 && tr.pj.aman(p, a.dm > 6 ? 0.6 : 1.3, pl))) { a.dm += dt; const s = a.L[a.i + 1]; hadap = Math.atan2(s.x - p.x, s.z - p.z); vt = 0; if (a.dm > 25) { a.dm = 0; a.i++; } } else { a.dm = 0; a.i++; a.mc = 0; if (a.i >= a.L.length) { if (a.usai || !a.q) { p.mati = 1; return; } this.sampai(a); } vt = a.v; } }
      else { vt = p.v * (a.buru || p.kabur > 0 ? 1.75 : 1) * (q.seb ? 1.3 : 1); if (akhir) vt = Math.min(vt, 0.25 + d * 2.2); a.mc = (a.mc || 0) + dt; if (a.mc > 6 + d / Math.max(0.3, p.v) * 3) { a.mc = 0; if (akhir && a.q && !a.usai) { a.i = a.L.length; this.sampai(a); } else a.i++; } }
    } else if (a.tiba) { [vt, hadap, kl, tx, tz] = this.kerja(a, dt, pl, jrP); }
    // menyapa pemain: berhenti sebentar dan melambai
    if (p.sp > 0) { p.sp -= dt; if (a.tiba && KEG[a.k].diam) kl = 1; else { vt = 0; hadap = Math.atan2(pl.x - p.x, pl.z - p.z); kl = D2[p.t]?.giat ? 0 : 3; } }
    if (p.hd) { p.hd.t -= dt; const q = pointAt(p.e, clamp(p.s, 0, p.e.len), 0, tP), k = p.hd.v * dt; p.x -= q.tz * k; p.z += q.tx * k; if (p.hd.t <= 0) p.hd = null; }
    if (!p.hd && pl.v > 2 && jrP < 4 + pl.v * 0.9 && p.jd !== 'tolong') { const fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), dx = p.x - pl.x, dz = p.z - pl.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > 0 && l < 0.75 && f / pl.v < (p.kaget ? 1.5 : 0.62 + 0.4 * p.tw)) tr.pj.minggir(p, pl, 0.4); } if (p.kaget && (p.kaget -= dt * 0.4) < 0) p.kaget = 0;
    a.v = vt > a.v ? Math.min(vt, a.v + dt * 3.2) : Math.max(vt, a.v - dt * 5); if (vt > 0.02 || a.v > 0.05) { if (a.bl > 0) a.bl -= dt; const h = vt > 0.02 ? Math.atan2(tx - p.x, tz - p.z) + (a.bl > 0 ? a.bs * 1.35 : 0) : p.yaw, dy = wrapPi(h - p.yaw); p.yaw = wrapPi(p.yaw + dy * Math.min(1, dt * 7)); const k = a.v * dt * (Math.abs(dy) > 1.2 ? 0.35 : 1), g = vt > 0.02 ? h : p.yaw; let x = p.x + Math.sin(g) * k, z = p.z + Math.cos(g) * k; if (!a.L[a.i]?.dalam && !a.q?.rapat || a.seb) [x, z] = this.dorong(x, z, a); if (vt > 0.3 && a.v > 0.3) { // tertahan pagar atau tembok: geser menyamping dulu
        const m = Math.hypot(x - p.x, z - p.z); a.mk = m < k * 0.35 ? (a.mk || 0) + dt : Math.max(0, (a.mk || 0) - dt * 2); if (a.mk > 0.45) { a.mk = 0; a.bs = a.bl > -1.5 && a.bs ? -a.bs : w.u < 0.5 ? 1 : -1; a.bl = 0.9 + Math.random() * 0.9; } } p.x = x; p.z = z; } else if (hadap !== null) p.yaw = wrapPi(p.yaw + wrapPi(hadap - p.yaw) * Math.min(1, dt * 5));
    p.vs = a.v; p.vo = 0; const y = a.tiba && a.q?.y !== undefined && a.i >= a.L.length ? a.q.y : this.G.kk.tanah(p.x, p.z); p.y = Math.abs(y - p.y) > 1.5 ? y : damp(p.y, y, 14, dt);
    // klip: jalan, menunggu, bekerja, lari, melambai; dilebur halus dan langkahnya mengikuti laju
    const m = V[p.t], jl = a.v > 0.14 + 0.1 * p.v; if (jl) { kl = 2; cw = clamp((a.v / m.v - 1.42) / 0.35); } if (kl !== p.cl) { p.cw = damp(p.cw, 0, 14, dt); if (p.cw < 0.06) p.cl = kl; } else p.cw = damp(p.cw, cw, 6, dt); if (a.v > 0.05) p.ph = (p.ph + a.v * dt / (p.cl === 2 ? lerp(m.lk[0], m.lk[1], p.cw) : m.lk[0])) % 1; else if (p.cw < 0.9) p.ph = (p.ph + dt * 0.25) % 1;
  }
  // sedang di tempatnya: [laju, hadap, klip, tujuan x, z]
  kerja(a, dt, pl, jr) {
    const p = a.p, w = a.w, q = a.q, k = a.k, K = KEG[k]; let kl = K.cl || 0, hd = q.yaw; const pindah = (tiap, r) => { if ((a.gt = (a.gt ?? tiap * (0.4 + w.u)) - dt) <= 0) { a.gt = tiap * (0.7 + Math.random() * 0.6); const y = Math.random() * 6.283, x = q.x + Math.sin(y) * r * Math.random(), z = q.z + Math.cos(y) * r * Math.random(); if (this.bebas(x, z, 0.35) && nearestRoad(x, z).edge > 0.6 && (k !== 'sawah' || this.lumpur(x, z, 1.2))) { a.kx = x; a.kz = z; } } if (a.kx === undefined) return null; const d = Math.hypot(a.kx - p.x, a.kz - p.z); return d > 0.2 ? [Math.min(p.v * 0.7, 0.2 + d * 1.5), null, 0, a.kx, a.kz] : null; };
    switch (k) {
      case 'sapu': { const g = pindah(11, 2.2); if (g) return g; hd = a.kx === undefined ? q.yaw : p.yaw; if ((a.T % 17) > 14.5) kl = 0; break; }
      case 'siram': { const g = pindah(14, 2.6); if (g) return g; hd = p.yaw; break; }
      case 'sawah': { const g = pindah(w.u < 0.5 ? 24 : 16, 3.4); if (g) return g; hd = a.kx === undefined ? q.yaw : p.yaw; if ((a.T % 23) > 19) kl = 0; break; }
      case 'aduk': if (!q.bb) { q.bb = 1; const f = Math.sin(q.yaw), g = Math.cos(q.yaw); this.G.world.babat?.(q.x + f * 0.98, q.z + g * 0.98, 0.95); } if ((a.T % 21) > 17) kl = 0; break;
      case 'jemur': { if ((a.gt = (a.gt ?? 9) - dt) <= 0) { a.gt = 8 + Math.random() * 6; a.gs = (Math.random() - 0.5) * 2; } if (a.gs !== undefined) { const j = w.b.jm, s = Math.sin(j.yaw), c = Math.cos(j.yaw), x = j.x - s * 0.47 + c * a.gs, z = j.z - c * 0.47 - s * a.gs, d = Math.hypot(x - p.x, z - p.z); if (d > 0.12) return [Math.min(0.7, 0.15 + d * 1.5), null, 0, x, z]; } break; }
      case 'warung': kl = Math.floor(a.T / 7 + w.u * 3) % 3 ? 1 : 0; break;
      case 'ngobrol': { const T = this.L.filter((o) => o !== a && o.q?.kumpul === q.kumpul && o.tiba && o.k === k); if (!T.length) { hd = Math.atan2(pl.x - p.x, pl.z - p.z); if (jr > 14) hd = q.yaw + Math.PI; kl = 0; } else { const n = Math.floor(this.T / 5) % (T.length + 1); kl = T.filter((o) => o.w.id < w.id).length === n ? 1 : 0; let sx = 0, sz = 0; for (const o of T) { sx += o.p.x; sz += o.p.z; } hd = Math.atan2(sx / T.length - p.x, sz / T.length - p.z); } break; }
      case 'jaga': kl = 0; hd = q.yaw + 0.5 * Math.sin(this.T * 0.13 + w.u * 6); break;
      case 'main': return this.bermain(a, dt);
      case 'layang': hd = a.ly ? Math.atan2(a.ly.x - p.x, a.ly.z - p.z) : q.yaw; break;
      case 'ronda': { // berkeliling kampung, lalu memukul kentongan di pos
        if ((a.gt = (a.gt ?? 12 + w.u * 40) - dt) <= 0) { a.gt = 46 + w.u * 20; const b = w.b, s1 = clamp(b.s + (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * 45), 6, b.e.len - 6), o0 = b.sd * (b.hw + 0.9), R = [jalur({ e: b.e, s: b.s, o: o0 }), ...this.tepi(b.e, b.s, o0, s1, 0)]; a.L = [...R, ...[...R].reverse().slice(1), { x: q.x, z: q.z, akhir: 1 }]; a.i = 0; a.tiba = 0; return [0, null, 0, 0, 0]; }
        const u = a.T % 24; kl = u < 6 ? 1 : 0; if (kl && p.cl === 1 && p.cw > 0.8 && jr < 60) { const n = Math.floor(this.G.now / 1.25); if (n !== this.ktk) { this.ktk = n; for (const t of [0, 0.42]) this.G.audio.titik('kentongan', { d: jr, pan: this.pan(p) }, { v: 0.3, R: 12, at: t }); } } break; }
    } return [0, hd, kl, 0, 0];
  }
  pan(p) { const c = this.G.cam.matrixWorld.elements, dx = p.x - c[12], dz = p.z - c[14], L = Math.hypot(dx, dz) || 1; return (dx * c[0] + dz * c[2]) / L; }
  dorong(x, z, a) { for (const o of this.G.world.near(x, z)) { if (o.h < 0.3) continue; const dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, R = o.kind === 'bangunan' ? 0.12 : 0.3, px = o.hw + R - Math.abs(lx), pz = o.hd + R - Math.abs(lz); if (px <= 0 || pz <= 0) continue; let nx = lx, nz = lz; if (px < pz) nx += Math.sign(lx || 1) * px; else nz += Math.sign(lz || 1) * pz; x = o.x + nx * o.c + nz * o.s; z = o.z - nx * o.s + nz * o.c; } for (const o of this.L) if (o !== a && !a.L[a.i]?.akhir) { const dx = x - o.p.x, dz = z - o.p.z, d = Math.hypot(dx, dz); if (d < 0.5 && d > 1e-3) { x += dx / d * (0.5 - d) * 0.5; z += dz / d * (0.5 - d) * 0.5; } } return [x, z]; }
  // atap terdekat di sisi jalan yang sama untuk pejalan yang kehujanan: berdiri merapat ke dinding depannya
  atap(p) { const W = this.G.world, [i, j] = W.petakDi(p.x, p.z); let b = null, bd = 48; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const q = this.K.get((i + a) * 1000 + j + c); if (q) for (const o of q.W) { if (o.e !== p.e || o.sd !== p.sd || o.lo > 12 || o.j === 'gedung') continue; const d = Math.abs(o.s - p.s); if (d < bd) { bd = d; b = o; } } } return b ? { s: clamp(b.s + (p.tw - 0.5) * 2.2, 4, b.e.len - 4), o: b.sd * (b.lo - 0.42) } : null; }
  // ---- main bola: satu bola tiap lapangan; yang terdekat mengejar lalu menendang ke temannya, yang lain mencari tempat ----
  bermain(a, dt) {
    const p = a.p, q = a.q; let B = this.bola.get(q.id); if (!B) this.bola.set(q.id, (B = { x: q.cx, z: q.cz, vx: 0, vz: 0, y: 0, vy: 0, cx: q.cx, cz: q.cz, tn: 0, r: 0 })); B.ada = this.T; const T = this.L.filter((o) => o.k === 'main' && o.tiba && o.q.id === q.id), d = Math.hypot(B.x - p.x, B.z - p.z); let k = null, kd = 1e9; for (const o of T) { const e = Math.hypot(B.x + B.vx * 0.5 - o.p.x, B.z + B.vz * 0.5 - o.p.z); if (e < kd) { kd = e; k = o; } }
    if (k === a) { if (d < 0.6 && this.T > B.tn) { B.tn = this.T + 0.7; const L = T.filter((o) => o !== a), t = L.length && Math.random() < 0.8 ? L[Math.floor(Math.random() * L.length)].p : { x: B.cx + (Math.random() - 0.5) * 7, z: B.cz + (Math.random() - 0.5) * 7 }, x = t.x - B.x, z = t.z - B.z, l = Math.hypot(x, z) || 1, v = clamp(1.6 + l * 0.75, 2, 7); B.vx = x / l * v; B.vz = z / l * v; B.vy = Math.random() < 0.35 ? 2.2 : 0.4; } return [Math.min(3.1, 1.2 + d), null, 0, B.x + B.vx * 0.25, B.z + B.vz * 0.25]; }
    const n = T.indexOf(a), y = n * 6.283 / Math.max(2, T.length) + this.T * 0.12, x = B.cx + Math.sin(y) * 3.4, z = B.cz + Math.cos(y) * 3.4, e = Math.hypot(x - p.x, z - p.z); if (e > 0.8) return [Math.min(2.2, e), null, 0, x, z]; return [0, Math.atan2(B.x - p.x, B.z - p.z), 0, 0, 0];
  }
  bolaStep(dt) { for (const [k, B] of this.bola) { if (this.T - B.ada > 3) { this.bola.delete(k); continue; } const f = Math.exp(-dt * 0.75); B.vx *= f; B.vz *= f; B.x += B.vx * dt; B.z += B.vz * dt; const dx = B.x - B.cx, dz = B.z - B.cz, d = Math.hypot(dx, dz); if (d > 5.2) { const u = (B.vx * dx + B.vz * dz) / d; if (u > 0) { B.vx -= 1.6 * u * dx / d; B.vz -= 1.6 * u * dz / d; } } B.vy -= 9.8 * dt; B.y += B.vy * dt; if (B.y < 0) { B.y = 0; B.vy = B.vy < -1 ? -B.vy * 0.45 : 0; } B.r += Math.hypot(B.vx, B.vz) * dt / 0.11; B.ya = Math.atan2(B.vx, B.vz); } }
  // ---- tali jemuran, bola, layang-layang ----
  benda() { const G = this.G, b = (f, n) => { const q = new Batch(f(), G.world.mat, n, true); G.sc.add(q.mesh); return q; }; this.B = { tali: b(geoTali, 16), cuci: b(geoCucian, 16), bola: b(geoBola, 4), layang: b(geoLayang, 6) }; this.bg = new Float32Array(6 * 14 * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.bg, 3)); this.bn = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xf4f4f0, transparent: true, opacity: 0.55 })); this.bn.frustumCulled = false; G.sc.add(this.bn); }
  gambar(dt) {
    if (!this.siap) return; if (!this.B) this.benda(); const G = this.G, p = G.p, B = this.B, c = G.cam.position; if ((this.tb -= dt) <= 0) { this.tb = 0.6; this.dk = []; if (this.pakai || this.tr.asal) { const W = G.world, [i, j] = W.petakDi(p.x, p.z); for (const [a, b] of URUT) { const q = this.K.get((i + a) * 1000 + j + b) || (this.tr.asal && W.adaPetak(i + a, j + b) ? this.petak(i + a, j + b) : null); if (q) for (const o of q.J) if (Math.hypot(o.x - p.x, o.z - p.z) < 110) this.dk.push(o); } } }
    for (const k in B) B[k].begin(); const isi = this.jam > 8.4 && this.jam < 17 && !(this.tr.hujan > 0.2); for (const o of this.dk) { B.tali.add(o.x, o.y, o.z, o.yaw); if (isi) B.cuci.add(o.x, o.y, o.z, o.yaw, 1, o.tint); }
    for (const b of this.bola.values()) { const y = G.kk.tanah(b.x, b.z); B.bola.add(b.x, y + 0.11 + b.y, b.z, b.ya || 0, 1, null, 0, b.r % 6.283); this.tr.nd?.add(b.x, y, b.z, 0, 0.22, 0.22, 0.4); }
    // layang-layang: menggantung di arah angin, berayun, benangnya melengkung ke tangan
    let n = 0; const X = this.bg, ag = G.sky.cuaca.angin ?? 0.2; for (const q of this.tr.pj.list) { if (q.t !== 'g_layang' || q.korban || n > 5) continue; const a = q.wg || (q.wgl ||= {}), t = this.T, u = (q.tw || 0) * 9, naik = (a.nk = damp(a.nk ?? (q.cl === 1 ? 1 : 0), q.cl === 1 && q.cw > 0.5 ? 1 : 0, 0.5, dt)); if (naik < 0.03) { a.ly = null; continue; } const h = (20 + 9 * (q.tw || 0)) * naik, w = 0.9 + 0.35 * Math.sin(t * 0.21 + u), x = q.x + Math.sin(w) * h * 0.95 + Math.sin(t * 0.7 + u) * 1.6, z = q.z + Math.cos(w) * h * 0.95 + Math.cos(t * 0.53 + u) * 1.6, y = q.y + 1.2 + h * (0.95 + 0.06 * Math.sin(t * 0.9 + u * 2)); a.ly = { x, z }; B.layang.add(x, y, z, Math.atan2(q.x - x, q.z - z), 1.25, q.tint, 0, 0.5, 0.35 * Math.sin(t * 1.7 + u) * (0.6 + ag)); const x0 = q.x + Math.sin(q.yaw) * 0.25, z0 = q.z + Math.cos(q.yaw) * 0.25, y0 = q.y + 1.0; for (let i = 0; i < 14; i++) for (const e of [0, 1]) { const s = (i + e) / 14, o = (n * 28 + i * 2 + e) * 3; X[o] = lerp(x0, x, s); X[o + 1] = lerp(y0, y, s) - Math.sin(s * 3.1416) * h * 0.09; X[o + 2] = lerp(z0, z, s); } n++; }
    this.bn.visible = n > 0; if (n) { this.bn.geometry.setDrawRange(0, n * 28); this.bn.geometry.attributes.position.needsUpdate = true; } for (const k in B) B[k].end(); this.sapaStep(dt);
  }
  // ---- menyapa pemain ----
  sapaStep(dt) {
    const G = this.G, p = G.p; this.kata -= dt; if (this.bl.length) this.tampil(dt); if (this.kata > 0 || !G.jalan || G.paused || G.balap || G.pembuka.on || G.ui.isOpen || G.studioOn) return; this.kata = 0.35; const v = p.kaki ? 0 : p.v; if (v > 7.5) return; let b = null, bd = v < 1 ? 4.2 : 7; const L = this.tr.pj.list; for (const q of L) { if (V[q.t]?.animal || q.korban || q.acak || q.spT > this.T || q.jd === 'tolong' && p.crash > 0) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } if (!b) return;
    // belum tentu menyapa: lebih sering kalau pemain pelan, berhenti, atau membunyikan bel
    const mau = (b.kaget ? 0.75 : v < 1 ? 0.65 : 0.3); if (Math.random() > mau) { b.spT = this.T + 7; return; } const s = sapaan(G, b, b.wg?.k); if (!s) return; b.spT = this.T + 70 + Math.random() * 60; this.kata = 7 + Math.random() * 6; if (!b.jauh) b.sp = v < 1 ? 3 : 2.2; this.ucap(b, s);
  }
  ucap(q, s) { const e = document.createElement('div'); e.className = 'ucap'; e.textContent = s; (this.wd ||= (() => { const d = document.createElement('div'); d.id = 'ucapan'; document.getElementById('hud').append(d); return d; })()).append(e); this.bl.push({ q, e, t: 0, T: 2.6 + s.length * 0.055 }); if (this.bl.length > 2) this.bl.shift().e.remove(); }
  tampil(dt) { const G = this.G, c = G.cam, W = innerWidth, H = innerHeight; for (const b of [...this.bl]) { b.t += dt; const q = b.q, d = Math.hypot(q.x - c.position.x, q.z - c.position.z); if (b.t > b.T || q.mati || q.korban || d > 24 || !G.jalan) { b.e.remove(); this.bl.splice(this.bl.indexOf(b), 1); continue; } v3.set(q.x, q.y + (V[q.t]?.anak ? 1.5 : 1.98), q.z).project(c); const lihat = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.1; b.e.style.opacity = lihat ? Math.min(1, b.t * 5, (b.T - b.t) * 4) : 0; b.w ||= b.e.offsetWidth; const x = clamp((v3.x * 0.5 + 0.5) * W, b.w / 2 + 8, W - b.w / 2 - 8), y = clamp((0.5 - v3.y * 0.5) * H, 60, H - 60); b.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }
  bersih() { for (const a of this.L) a.p.mati = 1; this.L = []; this.pernah = 0; this.bola.clear(); for (const b of this.bl) b.e.remove(); this.bl = []; }
}
const URUT = []; for (let r = 0; r < 3; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && Math.hypot(a, b) < 2.4) URUT.push([a, b]);
// tiang bambu dan talinya; tali di y = 1,66 sejajar sumbu x
function geoTali() { const g = new Geo().s('wood', 0xc2a468, 0.75); for (const x of [-1.75, 1.75]) { g.cyl([x, -0.4, -0.16], [x, 1.78, 0.05], 0.022, 0.018, 6).cyl([x, -0.4, 0.2], [x, 1.74, -0.05], 0.022, 0.018, 6); } g.s('white', 0x3a78b0, 0.6); const L = []; for (let i = 0; i <= 10; i++) { const u = i / 10; L.push([-1.75 + 3.5 * u, 1.665 - 0.07 * Math.sin(u * 3.1416), 0]); } return g.path(L, 0.0045, 4, false).build(); }
function geoCucian() {
  const g = new Geo(), kain = (x, w, h, col, tint = 0, d = 0) => { g.s('kain', col, 0.92, 0, tint); const n = 5, m = 5, p = (i, j) => { const u = i / n, y0 = 1.668 - 0.07 * Math.sin(((x + (u - 0.5) * w) / 3.5 + 0.5) * 3.1416); return [x + (u - 0.5) * w * (1 + 0.04 * Math.sin(j)), y0 - j / m * h, 0.03 * Math.sin(i * 1.7 + d + j * 0.35) * (0.2 + j * 0.16)]; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = p(i, j + 1), B = p(i + 1, j + 1), C = p(i + 1, j), D = p(i, j), z = (q) => [q[0], q[1], q[2] - 0.003]; g.quad(A, B, C, D, [i / n, 0, (i + 1) / n, 1]).quad(z(B), z(A), z(D), z(C), [i / n, 0, (i + 1) / n, 1]); } };
  const kaos = (x, col, tint, d) => { kain(x, 0.42, 0.58, col, tint, d); kain(x - 0.27, 0.13, 0.2, col, tint, d + 1); kain(x + 0.27, 0.13, 0.2, col, tint, d + 2); };
  kaos(-1.2, 0xffffff, 1, 0); kain(-0.42, 0.62, 0.82, 0x8a3a4a, 0, 1.3); kaos(0.42, 0xe9e6dc, 0, 2.4); kain(1.0, 0.34, 0.72, 0x2f4468, 0, 3); kain(1.42, 0.26, 0.4, 0xffffff, 2, 4); return g.build();
}
export function geoBola() { const g = new Geo().s('white', 0xf2f0ea, 0.5).ball(0, 0, 0, 0.11, 0.11, 0.11, 14, 10); g.s('white', 0x1c1e22, 0.5); const f = (1 + Math.sqrt(5)) / 2; for (const [a, b] of [[1, f], [-1, f], [1, -f], [-1, -f]]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) { const l = Math.hypot(...p), n = p.map((v) => v / l); g.cyl(n.map((v) => v * 0.1), n.map((v) => v * 0.1115), 0.034, 0.03, 5); } return g.build(); }
// layang-layang: dua sisi, tulang bambu, ekor
export function geoLayang() { const g = new Geo().s('white', 0xffffff, 0.7, 0, 1), A = [0, 0.42, 0], B = [0.4, 0.08, 0], C = [0, -0.5, 0], D = [-0.4, 0.08, 0]; g.tri3(A, C, B).tri3(A, B, C).s('white', 0xffffff, 0.7, 0, 2).tri3(A, D, C).tri3(A, C, D).s('wood', 0xc2a468, 0.7).cyl([0, -0.5, 0.004], [0, 0.42, 0.004], 0.004, 0.004, 4).cyl([-0.4, 0.08, 0.004], [0.4, 0.08, 0.004], 0.004, 0.004, 4); g.s('white', 0xffffff, 0.8, 0, 2); const L = []; for (let i = 0; i < 9; i++) L.push([0.1 * Math.sin(i * 1.1), -0.5 - i * 0.17, 0.05 * Math.cos(i * 0.9)]); return g.path(L, [0.012, 0.014, 0.016, 0.016, 0.016, 0.014, 0.012, 0.01, 0.006], 4, false).build(); }
