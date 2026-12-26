// Penyetelan sepeda: meluruskan setang yang miring, menyetel ruji pelek yang oleng, dan menyetel pemindah gigi.
// Polanya sama dengan urus.js: badan dan tangan hanya bergerak karena masukan (jari pemain, atau tangan montir).
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { Dasar } from './tambal.js';
import { Urus } from './urus.js';
import { lerp, smooth, clamp, damp } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos, Y1 = V(0, 1, 0), _q = new THREE.Quaternion(), R = Math.random;
export const LANGKAH_SETEL = {
  stang: [{ j: 'geser', p: 'Roda depan dijepit lutut. Geser sampai setangnya lurus, lalu lepas.', b: '', x0: 0.5 }, { j: 'zona', p: 'Tahan untuk mengencangkan bautnya. Lepas di daerah hijau.', b: 'Kencangkan' }, { j: 'tunggu', p: 'Digoyang sedikit. Sudah kokoh.', b: '' }],
  ruji: [{ j: 'bidik', p: 'Rodanya diputar pelan. Ketuk saat bagian yang oleng lewat di daerah hijau.', b: 'Putar ruji' }, { j: 'tunggu', p: 'Putaran rodanya sudah lurus.', b: '' }],
  gir: [{ j: 'geser', p: 'Putar baut penyetelnya. Cari yang bunyi rantainya paling halus, lalu lepas.', b: '', x0: 0.06 }, { j: 'tahan', p: 'Tahan untuk memutar pedal dan mencoba semua gigi.', b: 'Putar pedal' }, { j: 'tunggu', p: 'Pindah giginya sudah mulus.', b: '' }],
};
export const OLENG = 0.05; // miring roda paling parah (radian)
const PUTAR = 4; // berapa ruji yang harus disetel
export class Setel extends Dasar {
  // o.jenis: stang | ruji | gir; o.a0: setang miring sekarang, o.oleng: oleng pelek 0..1, o.putar(d, dt): memutar engkol, o.gigi(i): pindah gigi
  constructor(G, o) { super(G, o); const J = (this.J = o.jenis); this.f = { stang: 'lurus', ruji: 'cari', gir: 'baut' }[J]; this.v = this.pt = this.pr = this.b2 = 0; if (J !== 'gir') this.kotakAlat(); if (J === 'stang') this.a = this.a0 = o.a0 || 0.16; if (J === 'ruji') { this.am = this.am1 = Math.max(0.5, o.oleng ?? 0.8); this.n = 0; this.w0 = R() * 6; this.jd = 0; } if (J === 'gir') this.pas = 0.36 + R() * 0.42; this.alat(); }
  // dipanggil sesudah panel servis siap: letak awal gagang geser dan daerah hijaunya
  mulai() { const k = this.k, J = this.J; if (J === 'stang') { k.gx = this.keX(this.a0); k.sas = this.keX(0); k.knop(); } if (J === 'ruji') this.zonaRuji(); if (J === 'gir') k.sas = this.pas; }
  keX(a) { return 0.5 + a / 0.7; } // -0,35..0,35 rad di sepanjang panel
  zonaRuji() { const a = 0.5 + 0.5 * this.am; this.k.zona(Math.max(0.56, a - 0.2 * (0.6 + 0.4 * this.am)), Math.min(0.98, a + 0.02)); }
  alat() {
    if (this.J === 'ruji') { const g = new Geo().s('white', 0xc8302a, 0.45); g.torus(0, 0, 0, 0.017, 0.0062, 20, 8, 'x').s('white', 0xb8bec4, 0.3, 0.8).cyl([0, -0.017, 0], [0, -0.026, 0], 0.0055, 0.0045, 6); this.kr = this.tbk(g); } // kunci ruji bundar: mulutnya di -y
    if (this.J === 'stang') { const g = new Geo(); g.s('white', 0x3c4046, 0.3, 0.8).path([[0, 0, 0.004], [0, 0, 0.022], [0, -0.004, 0.03], [0, -0.014, 0.033], [0, -0.09, 0.033]], 0.0026, 6).s('white', 0x2f7a48, 0.45).cyl([0, -0.034, 0.033], [0, -0.092, 0.033], 0.0052, 0.0052, 10); this.kc = this.tbk(g); this.kc.visible = false; } // kunci L: ujung pendek masuk baut dari depan (sumbu z)
  }
  mat() { return this.o.bk.root.matrixWorld; }
  setir(dt) {
    const k = this.k, A = this.G.audio, b = this.o.bk; this.u += dt; k.step(dt); const ke = (f, n) => { this.f = f; this.t0 = this.u; k.ke(n); }, t = this.u - (this.t0 || 0);
    switch (this.f) {
      case 'lurus': { this.pr = damp(this.pr, clamp((k.gx - 0.5) * 0.7, -0.35, 0.35), 14, dt); if (this.u < 0.9 && !k.tk) this.pr = this.a0; const v0 = this.a; this.a = this.pr; if (Math.abs(this.a - v0) > 0.0025 && this.u > this.b2) { this.b2 = this.u + 0.16; A.main('decit', { v: 0.05, r: 0.8 + R() * 0.2, d: 0.12 }); } k.isi(1 - Math.min(1, Math.abs(this.a) / 0.3)); if (k.lepas() && this.u > 0.7) { const e = Math.abs(this.a), l = 0.022 * k.lz; k.nilai(e < l ? 1 : Math.max(0.2, 1 - e * 4.5), e < l ? 'Lurus!' : 'Masih miring sedikit'); if (e < l) this.a = this.pr = 0; this.sisa = e < l ? 0 : this.a; this.kc.visible = true; this.v = 0; ke('kencang', 1); const m = 0.68 + R() * 0.14; k.zona(m - 0.08, m + 0.08); } break; }
      case 'kencang': { if (t < 0.55) { k.lepas(); break; } this.pt = damp(this.pt, k.tk && !this.ok ? 1 : 0, 12, dt); this.v += dt / 1.9 * this.pt * (1.15 - 0.4 * this.v); k.isi(this.v); if (this.pt > 0.3 && this.u > this.b2) { this.b2 = this.u + 0.2 + 0.25 * this.v; A.main('gigi', { v: 0.2, r: 0.55 + 0.4 * this.v }); } if (k.lepas() || this.v >= 1) { const [a, z] = k.z, v = this.v; if (v < a) k.ket('Masih bisa diputar. Kencangkan lagi.'); else { k.nilai(v <= z ? 1 : v < 0.99 ? 0.6 : 0.35, v <= z ? 'Mantap!' : 'Terlalu kencang, bautnya hampir dol'); this.ok = 1; ke('akhir', 2); } } break; }
      case 'cari': { // roda berputar pelan; titik oleng lewat sekali tiap putaran
        const jd = (this.jd = Math.max(0, this.jd - dt)), w = jd > 0 ? 0 : 1; this.lj = damp(this.lj ?? 1, w, w ? 5 : 16, dt); b.wr.rotation.x += 2.1 * this.lj * dt; this.w0 += 2.1 * this.lj * dt; const c = S(this.w0), v = 0.5 + 0.5 * this.am * c; k.isi(v); if (c > 0.9 && this.lj > 0.5 && this.u > this.b2) { this.b2 = this.u + 1.2; A.main('decit', { v: 0.045 * this.am, r: 1.25, d: 0.1 }); }
        if (jd <= 0 && this.lj > 0.75 && k.ketuk()) { const [a, z] = k.z; if (v >= a && v <= z) { this.n++; k.nilai(1, ['Pas!', 'Bagus!', 'Sedikit lagi!', 'Lurus!'][this.n - 1]); this.jd = 0.95; this.kp0 = this.u; A.main('gigi', { v: 0.3, r: 0.75 }); this.am1 = Math.max(0, (this.o.oleng ?? 0.8) * (1 - this.n / PUTAR)); if (this.n >= PUTAR) { ke('akhir', 1); break; } } else { k.nilai(0.35, 'Bukan di situ'); this.jd = 0.35; A.blip(280, 0.1, 0.06, 'triangle', 230); } } else if (jd > 0 || this.lj <= 0.75) k.kt = 0;
        const x = Math.max(0.3, this.am1); if (this.n < PUTAR && Math.abs(this.am - x) > 0.002) { this.am = damp(this.am, x, 3, dt); this.zonaRuji(); } this.o.goyang?.(this.am1 = Math.max(0, this.am1)); break; }
      case 'baut': { this.pr = damp(this.pr, k.gx, 14, dt); const e = Math.abs(this.pr - this.pas), d = Math.exp(-((e / 0.1) ** 2)); this.ds = d; this.o.putar(-dt * 2.6, dt); k.isi(0.06 + 0.94 * d); if (this.u > this.b2) { this.b2 = this.u + lerp(0.1, 0.34, d) * (0.8 + R() * 0.4); A.main(d > 0.8 ? 'freewheel' : 'gigi', { v: lerp(0.2, 0.05, d), r: lerp(1.3, 1, d) * (0.92 + R() * 0.16), d: 0.12 }); } if (k.lepas() && this.u > 0.7) { const l = 0.045 * k.lz; if (e < 0.16) { k.nilai(e < l ? 1 : 0.6, e < l ? 'Halus!' : 'Lumayan'); this.v = 0; this.g0 = this.o.gi0 ?? this.G.p.gi; ke('coba', 1); } else { this.sl0 = (this.sl0 || 0) + 1; k.ket('Masih berisik. Geser lagi sampai halus.'); A.blip(280, 0.1, 0.06, 'triangle', 230); } } break; }
      case 'coba': { this.pt = damp(this.pt, k.tk && t > 0.4 ? 1 : 0, 7, dt); this.o.putar(-dt * 5 * this.pt, dt); this.v += dt / 3.2 * this.pt; const n = b.drive.n, g = Math.round((n - 1) * (this.v < 0.5 ? 1 - this.v * 2 : this.v * 2 - 1)); if (g !== this.gg) { this.gg = g; this.o.gigi(g); A.gigi(); } k.isi(this.v); if (this.v >= 1) { this.o.gigi(this.g0); k.nilai(this.sl0 ? 0.8 : 1, 'Mulus semua!'); ke('akhir', 2); } break; }
      case 'akhir': this.pt = damp(this.pt, 0, 7, dt); if (this.J === 'gir') this.o.putar(-dt * 5 * this.pt, dt); if (this.J === 'ruji') { this.lj = damp(this.lj, t < 1 ? 1.6 : 0, 5, dt); b.wr.rotation.x += 3.4 * this.lj * dt; this.o.goyang?.(0); } if (this.J === 'stang') this.goy = 0.05 * S(t * 11) * smooth(0.25, 0.4, t) * smooth(1.05, 0.85, t); if (t > (this.J === 'ruji' ? 1.5 : 1.2)) return false; break;
    } return true;
  }
  pose(dt) {
    if (!this.setir(dt)) return null; const o = this.o, b = o.bk; if (this.J === 'stang') { const s = (this.st = damp(this.st ?? this.o.st0 ?? 0.42, this.goy || 0, 5, dt)); b.steer.quaternion.setFromAxisAngle(b.axis, s); b.stang.quaternion.setFromAxisAngle(b.axis, this.a); } o.obj.updateWorldMatrix(true, true); const D = this.J === 'stang' ? this.tegak() : this.lutut(), tg = [null, null], tn = [null, null];
    const pg = (h, g, x, id, el, r, rapat) => { tn[h] = { id, tk: { g, x, r }, rapat, serong: 0.12, lama: 0.4, el }; tg[h] = { d: 1, p: this.badan(g), el }; }, buka = (h, q, z, y, id, l = 0.15, el = [(h ? 1 : -1) * 0.8, -0.5, -0.25]) => { tg[h] = { d: 1, p: this.ujung(q, z, l, y), el }; tn[h] = { id, k: 1, z, y, buka: 1 }; };
    const W = this[{ stang: 'poseStang', ruji: 'poseRuji', gir: 'poseGir' }[this.J]](D, pg, buka); D.kpl = this.tatap(W); if (this.J === 'stang') D.kpl[0] = clamp(0.3 + (1.15 - W[1]) * 0.5, 0.15, 0.6); D.tg = tg; D.tn = tn; this.jangkau(D, dt); this.halus(D, dt, 8); this.tnA = tn; return D;
  }
  jangkau(D, dt) { Urus.prototype.jangkau.call(this, D, dt); }
  // berdiri menghadap sepeda dari depan, roda depan di antara kedua lutut
  tegak() { this.nf = (this.nf || 0) + 0.03; return { jongkok: 0.16, L: 0.3 + S(this.nf) * 0.01, lentur: 0.3, gx: 0, gz: 0, pz: 0, tapak: [[-0.165, 0, -0.02, 0, -0.22, [-0.25, 0.1, 1]], [0.165, 0, 0.0, 0, 0.22, [0.25, 0.1, 1]]] }; }
  // pegangan di setang: gagangnya kalau lurus ke samping, selain itu bagian atas setang di dekat stem
  gagang(h) { const b = this.o.bk, g = b.grips[0], M = b.stang.matrixWorld, sm = Math.abs(g.a.z) < 0.6 * Math.abs(g.a.x) && g.t === 1, s = h ? -1 : 1, c = b.C.clone().sub(b.hb), p = sm ? V(s * g.p.x, g.p.y, g.p.z) : V(s * 0.085, c.y + (b.upright ? 0.012 : 0), c.z + (b.upright ? 0.02 : 0)); return { p: p.applyMatrix4(M), x: V(-s, 0, 0).transformDirection(M) }; }
  poseStang(D, pg, buka) {
    const b = this.o.bk, M = b.stang.matrixWorld, kc = this.f !== 'lurus' && this.f !== 'akhir', L = this.gagang(1), W = b.C.clone().sub(b.hb).applyMatrix4(M); pg(1, L.p, L.x, 'gagangki', [0.85, -0.5, -0.2], 0.0165); D.py = -this.a * 0.5;
    if (kc) { const c = b.C.clone().sub(b.hb), th = lerp(-0.7, 0.75, clamp(this.v)) + 0.02 * S(this.u * 30) * this.pt * this.v, t = this.u - this.t0, jr = 0.1 * (1 - smooth(0, 0.5, t)), g = V(c.x, c.y + 0.004, c.z + 0.021 + jr).applyMatrix4(M); this.kc.position.copy(g); this.kc.quaternion.setFromRotationMatrix(M).multiply(_q.setFromAxisAngle(V(0, 0, 1), th)); this.kc.updateMatrixWorld(true); const q = V(0, -0.066, 0.033).applyMatrix4(this.kc.matrixWorld), x = V(0, 1, 0).transformDirection(this.kc.matrixWorld); pg(0, q, x, 'kunci', [-0.8, -0.5, -0.25], 0, 1); D.L += 0.04 * this.pt; } else { this.kc.visible = false; const K = this.gagang(0); pg(0, K.p, K.x, 'gagangka', [-0.85, -0.5, -0.2], 0.0165); } return this.badan(W);
  }
  poseRuji(D, pg, buka) {
    const t = this.jd > 0 && this.kp0 ? clamp((this.u - this.kp0) / 0.8) : 0, sd = -0.62, r = this.r - 0.075, P = this.roda(sd, r, 0.004), ar = this.roda(sd, r + 0.05, 0.004).sub(P).normalize(), L = this.luar(), tarik = this.f === 'akhir' ? 1 : this.jd > 0 && t > 0 ? 0 : 1, m = (this.mk = damp(this.mk ?? 1, tarik, 12, 1 / 60)), g = P.clone().addScaledVector(L, 0.012 + 0.075 * m); this.kr.position.copy(g); this.kr.quaternion.setFromUnitVectors(Y1, ar.clone().negate()); this.kr.quaternion.premultiply(_q.setFromAxisAngle(ar, 1.5 * smooth(0.15, 0.75, t)));
    pg(0, g.clone().addScaledVector(L, 0.012), ar.clone().negate(), 'kunciruji', [-0.8, -0.35, -0.3], 0, 1); if (this.f === 'akhir') buka(1, this.dunia(0.17, 0.45, 0.25), [-0.1, -0.5, 0.86], [0.2, 0.85, 0.45], 'lutut', 0.1); else buka(1, this.roda(0.5 + 0.05 * S(this.u * 2), this.r + 0.006, 0.01), [0.12, 0.1, 0.97], [0.05, 0.98, -0.1], 'rodaatas'); D.lentur = 0.66; D.L += 0.02 + 0.03 * (1 - m); return this.badan(this.roda(-0.1, this.r - 0.02, 0));
  }
  poseGir(D, pg, buka) {
    const b = this.o.bk, ax = Urus.prototype.arahRantai.call(this), p = V(-0.088, b.ra.y - 0.035, b.ra.z - 0.022).applyMatrix4(this.mat()), pt = 0.5 * S(this.pr * 26); pg(1, p.clone().add(V(0, 0.004 * pt, 0)), ax.clone().addScaledVector(Y1, 0.35 * pt).normalize(), 'baut', [0.75, -0.45, -0.35], 0, 1); const g = Urus.prototype.pedal.call(this); if (this.f === 'akhir' && this.u - this.t0 > 0.5) buka(0, this.dunia(-0.16, 0.44, 0.24), [0.1, -0.5, 0.86], [-0.2, 0.85, 0.45], 'lutut', 0.1); else pg(0, g, ax.clone().negate(), 'pedal', [-0.75, -0.5, -0.35], 0.017); D.lentur = 0.8; D.L += 0.18 + 0.02 * S(this.engkol) * (this.f === 'baut' ? 0.5 : this.pt); D.gz = 0.05; return this.badan(p);
  }
  // dipakai bersama urus.js
  d(x, y, z, M = this.mat()) { return V(x, y, z).applyMatrix4(M); }
  rantai(s) { return Urus.prototype.rantai.call(this, s); }
  hasil() { return this.J === 'stang' ? this.sisa || 0 : 0; }
  buang() { super.buang(); const b = this.o.bk; if (this.J === 'stang') b.steer.quaternion.setFromAxisAngle(b.axis, this.o.st0 ?? 0.42); }
  kam(pot) {
    if (this.J === 'stang') { const T = this.o.bk.C.clone().sub(this.o.bk.hb).applyMatrix4(this.o.bk.steer.matrixWorld), q = this.badan(T); return { T: T.clone().add(V(0, -0.02, 0)), K: [this.dunia(q[0] - 1.0, q[1] + 0.62, q[2] + 0.35), this.dunia(q[0] + 1.0, q[1] + 0.62, q[2] + 0.35), this.dunia(q[0], q[1] + 1.1, q[2] + 0.9)] }; }
    if (this.J === 'ruji') { const T = this.dunia(-0.04, 0.42, 0.42); return { T, K: [this.dunia(-0.95, 1.0, -0.05), this.dunia(1.0, 1.0, -0.05), this.dunia(-0.2, 1.7, -0.3)] }; }
    const m = V(-0.05, this.o.bk.ra.y - 0.02, this.o.bk.ra.z + 0.08).applyMatrix4(this.mat()), q = this.badan(m); return { T: m, K: [this.dunia(q[0] + 0.62, q[1] + 0.5, q[2] - 0.34), this.dunia(q[0] - 0.74, q[1] + 0.6, q[2] - 0.12), this.dunia(q[0], q[1] + 1.2, q[2] - 0.5)] };
  }
}
