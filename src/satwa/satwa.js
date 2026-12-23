// Kawanan hewan sesuai tempatnya: kerbau & kuntul di sawah, ayam & kambing di kampung, monyet di hutan, kuda & rusa di sabana, komodo di Pulau Karang.
// Letaknya tetap per petak dunia, tiap ekor punya kegiatan sendiri, dan bereaksi pada pemain.
import { region, isSawah, nearestRoad, terrainH } from '../world/map.js';
import { rng, clamp, damp, lerp, wrapPi } from '../core/util.js';
import { V } from '../vehicles/models.js';
import { ground } from '../bike/physics.js';
const PETAK = 70, DEKAT = 155, JAUH = 205, R = Math.random, _g = {}, ANTARA = (a, b) => a + R() * (b - a);
// [nama, jumlah min, maks, sebaran m, peluang relatif, teman]
const KOTA = [['merpati', 5, 11, 4, 1], ['kucing', 1, 2, 5, 0.8], ['anjing', 1, 1, 3, 0.25]];
const KAMPUNG = [['ayamb', 1, 2, 5, 1.2, ['pitik', 3, 6]], ['jago', 1, 1, 6, 0.6, ['ayamb', 1, 2]], ['kambing', 2, 4, 7, 0.8], ['kucing', 1, 2, 5, 0.6], ['anjing', 1, 1, 4, 0.5], ['bebek', 4, 7, 6, 0.5], ['sapi', 1, 2, 6, 0.4]];
const SAWAH = [['kerbau', 1, 3, 10, 1.1, ['kuntul', 2, 4]], ['bebek', 9, 14, 8, 0.7], ['kuntul', 3, 6, 12, 0.9], ['kambing', 2, 4, 8, 0.25], ['sapi', 1, 3, 9, 0.35, ['kuntul', 1, 2]]];
const HUTAN = [['monyet', 4, 7, 7, 1.4], ['rusa', 2, 4, 10, 0.6], ['biawak', 1, 1, 6, 0.3], ['jago', 1, 1, 6, 0.3, ['ayamb', 1, 3]], ['merak', 1, 1, 5, 0.12]];
const TEH = [['monyet', 3, 5, 6, 0.6], ['kambing', 2, 4, 7, 0.5], ['anjing', 1, 1, 4, 0.2]];
const SABANA = [['kuda', 3, 6, 14, 1], ['sapi', 3, 7, 14, 1], ['rusa', 3, 6, 14, 1], ['merak', 1, 2, 7, 0.45], ['kerbau', 2, 4, 12, 0.35, ['kuntul', 1, 3]], ['monyet', 3, 6, 7, 0.4]];
const PULAU = [['komodo', 1, 2, 9, 1.5], ['rusa', 3, 5, 12, 0.8], ['kuda', 2, 4, 12, 0.4], ['kambing', 2, 4, 8, 0.4]];
const PANTAI = [['anjing', 1, 1, 5, 0.6], ['kucing', 1, 2, 5, 0.5], ['kambing', 2, 3, 7, 0.4]];
const KARST = [['monyet', 4, 7, 7, 1.2], ['kambing', 2, 5, 9, 0.8], ['biawak', 1, 1, 6, 0.4]];
// takut: jarak kabur; jari2 badan untuk tabrakan; suara [berkas, keras, jarak, jeda min, maks]
const SIFAT = {
  kerbau: { tk: 1.8, b: 0.62, s: ['kerbau', 0.34, 16, 18, 40], n: 'Nyeruduk kerbau. Kerbaunya santai saja.' }, sapi: { tk: 2.6, b: 0.5, s: ['sapi', 0.36, 18, 18, 42], n: 'Nabrak sapi!' }, kambing: { tk: 4.2, b: 0.28, s: ['kambing', 0.26, 12, 14, 34], n: 'Kambing menyeberang tidak pakai sein.' }, kuda: { tk: 7, b: 0.45, s: ['kuda', 0.34, 20, 20, 46], n: 'Kudanya lebih kencang.' }, rusa: { tk: 19, b: 0.32, n: 'Nabrak rusa!' },
  kucing: { tk: 4.4, b: 0, s: ['kucing', 0.22, 9, 14, 34] }, anjing: { tk: 0, b: 0.2, s: ['anjing', 0.34, 17, 14, 40], n: 'Anjingnya minta maaf.' }, monyet: { tk: 3.4, b: 0, s: ['monyet', 0.24, 14, 10, 26] }, komodo: { tk: 0, b: 0.45, n: 'Komodo bukan polisi tidur!' }, biawak: { tk: 7, b: 0 },
  jago: { tk: 4, b: 0, s: ['ayam', 0.34, 22, 24, 60, 1] }, ayamb: { tk: 4, b: 0, s: ['petok', 0.2, 8, 12, 28] }, pitik: { tk: 3.6, b: 0 }, bebek: { tk: 4.6, b: 0, s: ['bebek', 0.2, 10, 6, 18] }, kuntul: { tk: 10, b: 0, terbang: [0.5, [0.95, 0.95, 0.92], 17, 5] }, merpati: { tk: 4.6, b: 0, terbang: [0.27, [0.36, 0.39, 0.43], 44, 7] }, merak: { tk: 9, b: 0, s: ['merak', 0.3, 26, 24, 60] },
};
// jeda paling singkat (detik) antar suara sejenis, supaya sekawanan tidak bersahutan tanpa henti; ternak lebih sering terdengar dari klonteng di lehernya
const SEPI = { kambing: 16, sapi: 22, kerbau: 20, kuda: 26, kucing: 24, anjing: 22, monyet: 14, jago: 32, ayamb: 13, bebek: 9, merak: 40 }, KLONTENG = { kambing: 1.3, sapi: 0.92, kerbau: 0.74 };
const WARNA = { kambing: [[1, 1, 1], [0.35, 0.3, 0.28], [1.5, 1.7, 2.1], [0.75, 0.55, 0.4]], kucing: [[1, 1, 1], [0.32, 0.36, 0.45], [0.9, 1.25, 1.9], [0.6, 0.62, 0.66]], anjing: [[1, 1, 1], [0.35, 0.36, 0.42], [1.3, 1.5, 1.8], [0.7, 0.55, 0.45]], kuda: [[1, 1, 1], [0.45, 0.42, 0.42], [1.5, 1.55, 1.5], [1.15, 0.85, 0.7]], ayamb: [[1, 1, 1], [0.4, 0.4, 0.45], [1.6, 1.9, 2.4], [0.8, 0.6, 0.45]], sapi: [[1, 1, 1], [1.08, 1.05, 1], [0.86, 0.82, 0.8], [0.4, 0.36, 0.38]], merpati: [[1, 1, 1], [1.6, 1.55, 1.5], [0.6, 0.6, 0.62], [1.1, 0.95, 0.85]], bebek: [[1, 1, 1], [1.7, 1.9, 2.3], [0.7, 0.68, 0.66]], jago: [[1, 1, 1], [1.2, 0.9, 0.8]] };
const MALAM = /^(merpati|kuntul|ayamb|pitik|jago|bebek|merak)$/, CURI = ['pisang', 'roti', 'cokelat'];
export class Satwa {
  constructor(G) { this.G = G; this.K = new Map(); this.L = []; this.tC = 0; this.tT = 0; this.kjr = 0; this.cr = 0; }
  bersih() { this.K.clear(); this.L.length = 0; this.G.traffic.satwa = this.L; }
  layak(x, z, tepi = 1.4) { const w = this.G.world; if (terrainH(x, z) < 1.2 || w.air(x, z) || w.diRumah(x, z, 1.1)) return false; return nearestRoad(x, z).edge > tepi; }
  // satu petak dunia selalu berisi kawanan yang sama, berganti tiap hari permainan
  petak(i, j) {
    const x0 = i * PETAK, z0 = j * PETAK, r = rng(((i * 73856093) ^ (j * 19349663) ^ ((this.G.S.hari || 0) * 83492791)) >>> 0), cx = x0 + PETAK / 2, cz = z0 + PETAK / 2, g = region(cx, cz), mlm = this.G.traffic.malam; let T, p;
    if (cz > 2850 && cx > 1200 && cx < 3100) { T = PULAU; p = 0.62; } else if (g.kota > 0.6) { T = KOTA; p = 0.4; } else if (g.kampung > 0.35) { T = KAMPUNG; p = 0.95; } else if (g.sabana > 0.4) { T = SABANA; p = 0.55; } else if (g.karst > 0.35) { T = KARST; p = 0.4; } else if (g.hutan > 0.4) { T = HUTAN; p = 0.5; } else if (g.teh > 0.4) { T = TEH; p = 0.25; } else if (g.pantai > 0.5) { T = PANTAI; p = 0.3; } else if (g.abu > 0.3) return null; else if (isSawah(cx, cz)) { T = SAWAH; p = 0.5; } else { T = KAMPUNG; p = 0.3; }
    const kw = []; for (let k = 0; k < (T === KAMPUNG && p > 0.9 ? 2 : 1); k++) { if (r() > p) continue; let u = r() * T.reduce((a, q) => a + q[4], 0), q = T[0]; for (const c of T) { u -= c[4]; if (u <= 0) { q = c; break; } } if (mlm && MALAM.test(q[0])) continue; const mny = q[0] === 'monyet' || q[0] === 'kucing' || q[0] === 'anjing' || q[0] === 'jago' || q[0] === 'ayamb';
      for (let c = 0; c < 12; c++) { const x = x0 + r() * PETAK, z = z0 + r() * PETAK, e = nearestRoad(x, z).edge; if (e < (mny ? 1.6 : 4) || (c < 8 && e < 200 && e > (mny ? 9 : 34)) || !this.layak(x, z)) continue; kw.push(this.kawanan(q, x, z, r)); break; } } return kw.length ? kw : null;
  }
  kawanan([t, a, b, sb, , tm], x, z, r) {
    const K = { t, x, z, sb, L: [], tK: 6 + r() * 20 }, buat = (t, n, sb, ikut) => { const W = WARNA[t], tint = W && W[Math.floor(r() * W.length)]; for (let i = 0; i < n; i++) { let px = x, pz = z; for (let c = 0; c < 6; c++) { const q = r() * 6.283, d = Math.sqrt(r()) * sb; px = x + Math.sin(q) * d; pz = z + Math.cos(q) * d; if (this.layak(px, pz, 0.6)) break; } const s = t === 'pitik' ? 1 : 0.92 + r() * 0.16, anak = i > 1 && i === n - 1 && /^(kerbau|sapi|kambing|kuda|monyet)$/.test(t); const h = { t, x: px, z: pz, y: terrainH(px, pz), yaw: r() * 6.283, s: anak ? s * 0.62 : s, tint: (t === 'kucing' || t === 'ayamb' || t === 'kambing' || t === 'kuda') && W ? W[Math.floor(r() * W.length)] : tint || [1, 1, 1], ph: r(), cl: r() < 0.5 ? 0 : 1, cw: 1, st: 'diam', tm: r() * 6, mv: 0, k: 0.8 + r() * 0.4, K, i, ikut, tS: 2 + r() * 14, d: 99, tn: r() }; K.L.push(h); } };
    buat(t, a + Math.floor(r() * (b - a + 1)), sb); if (tm) { const n = K.L.length; buat(tm[0], tm[1] + Math.floor(r() * (tm[2] - tm[1] + 1)), Math.min(sb, 5), K.L[0]); if (tm[0] === 'kuntul' && t === 'kerbau' && r() < 0.6) K.L[n].naik = K.L[0]; } if (t === 'bebek') K.L.forEach((h, i) => { if (i) h.baris = K.L[i - 1]; }); return K;
  }
  bel(p) { for (const h of this.L) if (h.d < SIFAT[h.t].tk * 1.6 + 2 && SIFAT[h.t].tk) this.kabur(h, p); }
  kabur(h, p, lama) {
    const S = SIFAT[h.t]; if (S.terbang) return this.terbangkan(h, p); if (h.st === 'lari' && h.tm > 0.6) return; h.st = 'lari'; h.tm = lama || ANTARA(1.4, 3.2); h.ar = Math.atan2(h.x - p.x, h.z - p.z) + (R() - 0.5) * 1.1; h.naik = null; if (S.s && R() < 0.5) h.tS = Math.min(h.tS, R() * 0.3);
  }
  terbangkan(h, p) { const K = h.K, L = K.L.filter((q) => q.t === h.t && Math.hypot(q.x - h.x, q.z - h.z) < 14), S = SIFAT[h.t].terbang; if (!L.length) return; K.L = K.L.filter((q) => !L.includes(q)); this.L = this.L.filter((q) => !L.includes(q)); this.G.sua?.lepas(L, p, S); this.G.audio.titik('kepak', this.G.posisi(h), { ke: this.G.audio.alam, v: 0.5, R: 12, r: h.t === 'kuntul' ? 0.7 : 1.15 }); }
  langkah(dt, p) {
    const G = this.G; if ((this.tC -= dt) <= 0) { // isi petak di sekitar, lepas yang jauh. sedikit demi sedikit
      this.tC = 0.35; const ci = Math.floor(p.x / PETAK), cj = Math.floor(p.z / PETAK), n = Math.ceil(DEKAT / PETAK); let baru = 0; for (let i = -n; i <= n && baru < 3; i++) for (let j = -n; j <= n; j++) { const k = (ci + i) * 10007 + cj + j; if (this.K.has(k) || Math.hypot((ci + i + 0.5) * PETAK - p.x, (cj + j + 0.5) * PETAK - p.z) > DEKAT) continue; this.K.set(k, { i: ci + i, j: cj + j, kw: this.petak(ci + i, cj + j) }); if (++baru >= 3) break; }
      for (const [k, q] of this.K) if (Math.hypot((q.i + 0.5) * PETAK - p.x, (q.j + 0.5) * PETAK - p.z) > JAUH) this.K.delete(k);
      const L = []; for (const q of this.K.values()) if (q.kw) for (const w of q.kw) for (const h of w.L) { h.d = Math.hypot(h.x - p.x, h.z - p.z); if (h.d < 170) L.push(h); } const m = G.q?.peds > 14 ? 60 : 38; if (L.length > m) { L.sort((a, b) => a.d - b.d); L.length = m; } this.L = L; G.traffic.satwa = L;
    }
    this.kjr -= dt; this.cr -= dt; this.f = (this.f || 0) + 1; for (const h of this.L) { h.d = Math.hypot(h.x - p.x, h.z - p.z); h.u = (h.u || 0) + dt; if (h.d > 75 && (this.f + h.i) % 3) continue; const u = Math.min(h.u, 0.12); h.u = 0; this.ekor(h, u, p); }
  }
  tujuan(h, rad) { const K = h.K, o = h.ikut || K; for (let c = 0; c < 7; c++) { const a = R() * 6.283, d = Math.sqrt(R()) * rad, x = o.x + Math.sin(a) * d, z = o.z + Math.cos(a) * d; if (this.layak(x, z, 1) && this.lapang(h.x, h.z, x, z)) { h.tx = x; h.tz = z; return true; } } return false; }
  // garis lurus di antara dua titik tidak memotong bangunan
  lapang(x0, z0, x, z) { const n = Math.ceil(Math.hypot(x - x0, z - z0) / 1.2); for (let i = 1; i < n; i++) if (this.G.world.diRumah(x0 + (x - x0) * i / n, z0 + (z - z0) * i / n, 0.3)) return false; return true; }
  ekor(h, dt, p) {
    const S = SIFAT[h.t], M = V[h.t], G = this.G, mlm = G.traffic.malam; let v = 0, ar = null, putar = 3.2; h.tm -= dt;
    if (h.naik) { const k = h.naik; h.x = k.x; h.z = k.z; h.y = k.y + 1.17 * k.s + 0.02; h.yaw += wrapPi(k.yaw + 0.5 - h.yaw) * Math.min(1, dt * 2); if (h.d < S.tk * (0.5 + p.v * 0.1)) return this.kabur(h, p); h.cl = 0; h.cw = 1; h.ph = (h.ph + dt * 0.2) % 1; return; }
    // reaksi terhadap pemain
    if (S.tk && h.st !== 'curi' && p.crash <= 0) { const j = S.tk * (p.kaki ? 0.45 : 0.55) + Math.min(1, p.v / 6) * S.tk * (p.kaki ? 0.4 : 0.6); if (h.d < j && p.v > 0.4) this.kabur(h, p); }
    if (h.t === 'anjing') this.anjing(h, dt, p); else if (h.t === 'monyet' && this.cr <= 0 && h.d < 7 && p.v < 0.8 && p.crash <= 0 && h.st !== 'lari') { const b = CURI.find((k) => G.S.bekal?.[k]); if (b) { h.st = 'curi'; h.b = b; h.tm = 5; this.cr = 140; } }
    switch (h.st) {
      case 'lari': v = M.r * (h.s < 0.8 ? 0.85 : 1); ar = h.ar; putar = 6; if (h.tm <= 0) { h.st = 'diam'; h.tm = ANTARA(1, 3); } break;
      case 'kejar': case 'curi': { const dx = p.x - h.x, dz = p.z - h.z; ar = Math.atan2(dx, dz); putar = 6; v = h.d > (h.st === 'curi' ? 0.7 : 1.9) ? M.r : Math.min(M.r, p.v); if (h.st === 'curi') { if (h.d < 0.95) { const B = G.S.bekal; if (B?.[h.b]) { B[h.b]--; if (!B[h.b]) delete B[h.b]; G.toast(`Monyet menyambar ${{ pisang: 'pisang', roti: 'roti', cokelat: 'cokelat' }[h.b]} dari tasmu!`, 'bad', 3800); } h.st = 'lari'; h.tm = 4; h.ar = ar + Math.PI + (R() - 0.5); h.tS = 0; } else if (h.tm <= 0 || p.v > 3) { h.st = 'diam'; h.tm = 2; } } break; }
      case 'jalan': { const o = h.baris, tx = o ? o.x - Math.sin(o.yaw) * 0.42 : h.tx, tz = o ? o.z - Math.cos(o.yaw) * 0.42 : h.tz, dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz); ar = Math.atan2(dx, dz); v = M.v * h.k * clamp(d / 0.5) * (h.ikut && d > 3 ? 1.9 : o ? clamp(d * 2.2, 0, 2.2) : 1); if (o ? o.st !== 'jalan' && d < 0.7 : d < 0.35 || h.tm <= 0) { h.st = 'diam'; h.tm = ANTARA(1, 4); } break; }
      case 'laku': if (h.tm <= 0) { h.st = 'diam'; h.tm = ANTARA(1.5, 5); } break;
      default: if (h.baris) { if (h.baris.st === 'jalan' || Math.hypot(h.baris.x - h.x, h.baris.z - h.z) > 1.6) { h.st = 'jalan'; h.tm = 30; } else if (h.tm <= 0) { h.st = 'laku'; h.tm = ANTARA(3, 7); } break; } if (h.ikut && Math.hypot(h.ikut.x - h.x, h.ikut.z - h.z) > (h.t === 'pitik' ? 1.6 : 7)) { h.tm = 0; h.pd = 1; }
        if (h.tm <= 0) { const u = R(); if (!h.pd && u < (mlm ? 0.75 : 0.52)) { h.st = 'laku'; h.tm = h.t === 'kucing' || h.t === 'anjing' || h.t === 'monyet' || h.t === 'komodo' || h.t === 'biawak' ? ANTARA(7, 20) : ANTARA(5, 14); } else if ((h.pd || u < 0.88) && this.tujuan(h, h.ikut ? (h.t === 'pitik' ? 0.8 : 3) : h.t === 'bebek' ? 22 : h.K.sb)) { h.st = 'jalan'; h.tm = 14; } else h.tm = ANTARA(2, 6); h.pd = 0; }
    }
    if (ar !== null) { const q = wrapPi(ar - h.yaw); h.yaw += clamp(q, -putar * dt, putar * dt); if (Math.abs(q) > 1.2 && v < M.r * 0.6) v *= 0.35; } h.mv = damp(h.mv, v, v > h.mv ? 3.5 : 6, dt); if (h.mv > 0.02) { let x = h.x + Math.sin(h.yaw) * h.mv * dt, z = h.z + Math.cos(h.yaw) * h.mv * dt; const m = 0.1 + M.W * 0.5, rm = G.world.diRumah(x, z, m); if (rm && !G.world.diRumah(h.x, h.z, m - 0.06) || h.st === 'lari' && terrainH(x, z) < 0.9) { if (h.st === 'lari') h.ar += 1.4; else if (h.st === 'jalan' && !h.baris) { h.st = 'diam'; h.tm = ANTARA(0.4, 1.6); } x = h.x; z = h.z; } h.x = x; h.z = z; }
    // menapak & kemiringan tanah
    if (h.mv > 0.02 || h.y0 === undefined) { const T = G.terr, e = nearestRoad(h.x, h.z); h.jln = e.edge < 0.2 && M.W > 0.15 && h.t !== 'pitik'; h.y0 = ground(T, h.x, h.z, _g).y; if (h.y1 === undefined) h.y = h.y1 = h.y0; if (M.L > 0.9) { const f = M.L * 0.35; h.pt0 = e.edge < 0.1 ? 0 : -Math.atan2(T.h(h.x + Math.sin(h.yaw) * f, h.z + Math.cos(h.yaw) * f) - T.h(h.x - Math.sin(h.yaw) * f, h.z - Math.cos(h.yaw) * f), f * 2); } } h.y = damp(h.y, h.y0, 12, dt); h.pt = damp(h.pt || 0, h.pt0 || 0, 6, dt);
    const kl = h.mv < 0.06 + M.v * 0.12 ? (h.st === 'laku' ? 1 : 0) : 2, tg = kl < 2 ? 1 : clamp((h.mv / M.v - 1.35) / 0.8); if (kl !== h.cl) { h.cw = damp(h.cw, 0, h.st === 'lari' ? 16 : 7, dt); if (h.cw < 0.06) h.cl = kl; } else h.cw = damp(h.cw, tg, kl === 2 ? 8 : 3.6, dt);
    const lk = (h.cl === 2 ? lerp(M.lk[0], M.lk[1], h.cw) : M.lk[0]) * h.s; if (h.mv > 0.04) h.ph = (h.ph + h.mv * dt / lk) % 1; else if (h.cw > 0.5) h.ph = (h.ph + dt * h.k * (h.cl === 1 && M.H < 1.2 && M.opsi && /^(jago|ayamb|pitik|bebek|merpati|merak|kuntul)$/.test(h.t) ? 0.42 : 0.2)) % 1;
    // bersentuhan dengan sepeda / pemain
    if (S.b && h.st !== 'kejar' && h.d < M.L && p.crash <= 0 && !p.air) { const s = Math.sin(h.yaw), c = Math.cos(h.yaw), dx = p.x - h.x, dz = p.z - h.z, f = clamp(dx * s + dz * c, -M.L * 0.32, M.L * 0.32), ox = dx - s * f, oz = dz - c * f, q = Math.hypot(ox, oz) || 1e-3, m = S.b * h.s + 0.24; if (q < m) { if (!p.kaki && p.v > 2.6) { p.fall(h.t); this.kabur(h, p, 2.5); } else { p.x += ox / q * (m - q); p.z += oz / q * (m - q); p.v *= Math.exp(-dt * 4); } } }
    if ((h.tS -= dt) <= 0 && S.s) { let [n, k, R0, a, b, siang] = S.s; const lr = h.st === 'lari', wk = G.now || 0, B = (this.snB ||= {}); h.tS = ANTARA(a, b) * (lr ? 0.4 : 1); if (h.d < R0 * 3.4 && !(siang && mlm) && wk > (B[h.t] || 0) && (lr || wk > (this.snT || 0))) { this.snT = wk + 3 + R() * 2; B[h.t] = wk + (lr ? 3.5 : (SEPI[h.t] || 14) * (0.8 + R() * 0.6)); const kl = KLONTENG[h.t]; if (kl && !lr && R() < 0.7) { G.audio.titik('klonteng', G.posisi(h), { ke: G.audio.alam, v: 0.26, R: 9, r: kl * (0.94 + R() * 0.12) }); return; } const q = G.posisi(h), r = (h.s < 0.8 ? 1.35 : 1) * (0.92 + R() * 0.16) * (1.04 - h.tn * 0.08), n2 = n === 'anjing' ? 1 + Math.floor(R() * 3) : n === 'bebek' ? 1 + Math.floor(R() * 4) : 1; for (let i = 0; i < n2; i++) G.audio.titik(n, q, { ke: G.audio.alam, v: k, R: R0, r: r * (1 - i * 0.03), at: i * (n === 'bebek' ? 0.2 : 0.32) }); } }
  }
  // anjing kampung: kadang mengejar sepeda yang lewat, menyalak, lalu pulang
  anjing(h, dt, p) {
    const G = this.G; if (h.st === 'kejar') { h.gg = (h.gg || 0) - dt; if (h.gg <= 0) { h.gg = 0.6 + R() * 0.7; G.audio.titik('anjing', G.posisi(h), { ke: G.audio.alam, v: 0.42, R: 14, r: 0.94 + R() * 0.12 }); } if (h.d > 16 || h.tm <= 0 || p.kaki) { h.st = 'jalan'; h.tx = h.K.x; h.tz = h.K.z; h.tm = 25; if (h.d > 13 && !p.kaki) { G.xp(15); G.toast('Lolos dari kejaran anjing! +15 XP', 'ok'); } } }
    else if (!p.kaki && this.kjr <= 0 && h.d < 9 && p.v > 3.2 && p.crash <= 0 && !G.balap && h.st !== 'lari') { this.kjr = 100; if (R() < 0.65) { h.st = 'kejar'; h.tm = ANTARA(6, 10); G.toast('Dikejar anjing! Gowes lebih kencang!', 'bad', 3000); } }
  }
}
export const PESAN_HEWAN = Object.fromEntries(Object.entries(SIFAT).filter(([, s]) => s.n).map(([k, s]) => [k, s.n]));
