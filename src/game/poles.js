// Memulihkan rangka sepeda rongsok: mengamplas karat sampai besinya terlihat, lalu menyemprotkan cat dua lapis.
// Bagian yang sudah dikerjakan benar-benar berubah tepat di tempat tangannya: dua sepeda ditumpuk dan dipotong di satu bidang yang ikut bergerak.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { buildBike, disposeBike } from '../bike/build.js';
import { Dasar } from './tambal.js';
import { Urus } from './urus.js';
import { lerp, smooth, clamp, damp } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, R = Math.random, UP = V(0, 1, 0);
export const LANGKAH_POLES = {
  amplas: [{ j: 'gosok', p: 'Geser bolak-balik untuk mengamplas karatnya sampai besinya terlihat.', b: 'Amplas' }, { j: 'tunggu', p: 'Besinya sudah bersih. Tinggal dicat.', b: '' }],
  cat: [{ j: 'geser', p: 'Lapisan pertama. Geser pelan dan rata sampai ujung.', b: '', x0: 0 }, { j: 'geser', p: 'Lapisan kedua. Geser pelan kembali ke belakang.', b: '', x0: 1 }, { j: 'tunggu', p: 'Ditunggu kering sebentar.', b: '' }],
};
export const BESI = '#a4a9a8', JARAK = { amplas: 0.5, cat: 0.74 };
const campur = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export class Poles extends Dasar {
  // o.jenis: amplas | cat; o.b: data sepedanya; o.warna: warna cat barunya
  constructor(G, o) {
    super(G, o); this.J = o.jenis; this.f = o.jenis === 'cat' ? 'cat1' : 'gosok'; this.pr = 0; this.gs = 0; this.b2 = 0; this.lama = o.bk; this.kini = o.bk; G.r.localClippingEnabled = true; this.PA = new THREE.Plane(); this.PB = new THREE.Plane(); this.KA = new Map(); this.KB = new Map(); this.x = o.jenis === 'cat' ? 0 : 0; this.mx = 0; this.bagus = this.jml = 0;
    const g = new Geo(); if (this.J === 'amplas') { g.s('kerikil', 0x9a5a34, 0.95).cyl([0, -0.047, 0], [0, 0.047, 0], 1, 1, 18, false).s('white', 0xd8c8a0, 0.9).cyl([0, -0.0475, 0], [0, 0.0475, 0], 1.12, 1.12, 18, false); this.am = this.tbk(g); this.am.scale.set(o.bk.pipa.r + 0.0012, 1, o.bk.pipa.r + 0.0012); this.barang(0x8a4a2c); }
    else { const c = new THREE.Color(o.warna).getHex(); g.s('white', c, 0.32, 0.25).cyl([0, -0.085, 0], [0, 0.06, 0], 0.0262, 0.0262, 20).s('white', 0xf2f0e8, 0.4).cyl([0, -0.045, 0], [0, 0.02, 0], 0.0266, 0.0266, 20, false).s('white', 0xc8ccd0, 0.25, 0.85).cyl([0, 0.06, 0], [0, 0.074, 0], 0.0262, 0.012, 20).cyl([0, -0.088, 0], [0, -0.084, 0], 0.0272, 0.0272, 20).s('white', c, 0.4).cyl([0, 0.074, 0], [0, 0.09, 0], 0.0075, 0.0068, 12).s('white', 0x18181a, 0.6).cyl([0, 0.083, 0.0066], [0, 0.083, 0.0082], 0.0016, 0.0016, 6); this.kl = this.tbk(g); this.barang(c); }
    this.lanjut();
  }
  // koran alas dan barang di tanah
  barang(c) { const g = new Geo().s('white', 0xe4e0d4, 0.95).box(0, 0.002, 0, 0.62, 0.003, 0.44, 0, 't'); for (let i = 0; i < 9; i++) g.s('white', 0x8a8a86, 0.95).box(-0.2 + (i % 3) * 0.2, 0.0038, -0.15 + Math.floor(i / 3) * 0.14, 0.15, 0.0004, 0.08, 0, 't'); g.s('white', c, 0.4).cyl([0.2, 0.004, 0.12], [0.2, 0.1, 0.12], 0.035, 0.035, 16); this.taruh(this.tbk(g), 0.5, 0.1, 0.002, 0.3); }
  // sepeda sesudah langkah ini, ditumpuk di tempat yang sama
  lanjut() {
    const o = this.o, b = o.b, J = this.f, B = { ...b, karat: 0 }; if (J === 'gosok') B.dasar = BESI; else if (J === 'cat1') { B.dasar = campur(BESI, o.warna, 0.72); } else { B.dasar = 0; B.warna = { ...b.warna, rangka: o.warna }; } if (this.baru) { this.lepasKlip(this.kini); if (this.kini !== this.lama) disposeBike(this.kini); this.kini = this.baru; this.lepasKlip(this.kini); this.lama.root.visible = false; }
    this.baru = buildBike(B, this.G.mat); this.lama.root.parent.add(this.baru.root); this.klip(this.kini, this.PA, this.KA); this.klip(this.baru, this.PB, this.KB); this.samakan();
  }
  klip(b, pl, K) { b.root.traverse((m) => { if (!m.isMesh || m.userData.m0) return; const a = m.material; let c = K.get(a); if (!c) { c = a.clone(); c.onBeforeCompile = a.onBeforeCompile; c.customProgramCacheKey = a.customProgramCacheKey; c.clippingPlanes = [pl]; K.set(a, c); } m.userData.m0 = a; m.material = c; }); }
  lepasKlip(b) { b.root.traverse((m) => { if (m.userData.m0) { m.material = m.userData.m0; m.userData.m0 = null; } }); }
  samakan() { const L = this.lama; for (const b of [this.kini, this.baru]) { if (b === L) continue; b.root.position.copy(L.root.position); b.root.quaternion.copy(L.root.quaternion); b.steer.quaternion.copy(L.steer.quaternion); b.stang.quaternion.copy(L.stang.quaternion); b.wf.rotation.copy(L.wf.rotation); b.wr.rotation.copy(L.wr.rotation); b.crank.rotation.copy(L.crank.rotation); b.peds.forEach((q, i) => q.position.copy(L.peds[i].position)); if (!b.dr0) { b.dr0 = 1; b.drive.update(this.G.p.gi, this.G.p.crank, 0); } const m = b.drive.b?.mesh, n = L.drive.b?.mesh; if (m && n) m.position.copy(n.position); } }
  // titik di pipa utama, t 0 (dekat sadel) .. 1 (kepala setang)
  pipa(t) { const P = this.lama.pipa.P, n = P.length - 1, x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i; return V(...P[i].map((v, k) => lerp(v, P[i + 1][k], u))); }
  dn(v) { return v.applyMatrix4(this.lama.root.matrixWorld); }
  // bidang batas: mengikuti tangan di sepanjang pipa, lalu cepat sampai ke ujung roda
  batas(p, balik) {
    const L = this.lama, z0 = L.ra.z - L.R - 0.12, z1 = L.fa.z + L.R + 0.16, a = this.pipa(0.08).z, b = this.pipa(0.92).z, z = p < 0.12 ? lerp(z0, a, p / 0.12) : p > 0.88 ? lerp(b, z1, (p - 0.88) / 0.12) : lerp(a, b, (p - 0.12) / 0.76), F = V(0, 0, 1).transformDirection(L.root.matrixWorld), Q = this.dn(V(0, 0, z)); if (balik) F.negate(); this.PA.setFromNormalAndCoplanarPoint(F, Q); this.PB.setFromNormalAndCoplanarPoint(F.clone().negate(), Q); return z;
  }
  tp(p) { return p < 0.12 ? lerp(0, 0.08, p / 0.12) : p > 0.88 ? lerp(0.92, 1, (p - 0.88) / 0.12) : lerp(0.08, 0.92, (p - 0.12) / 0.76); }
  setir(dt) {
    const k = this.k, A = this.G.audio; this.u += dt; k.step(dt); const ke = (f, n) => { this.f = f; this.t0 = this.u; k.ke(n); }, t = this.u - (this.t0 || 0);
    switch (this.f) {
      case 'gosok': { const g = k.gerak(); this.pr = Math.min(1, this.pr + g * 0.021); this.gs = damp(this.gs, k.gs, 20, dt); if (g > 0.15 && this.u > this.b2) { this.b2 = this.u + 0.11; A.derau({ f: 2600 + R() * 900, q: 0.7, d: 0.15, v: 0.13, a: 0.03 }); this.debu(4, [0.55, 0.3, 0.17], 0.4); } k.isi(this.pr); if (this.pr >= 1) { k.nilai(1, 'Bersih!'); ke('akhir', 1); } break; }
      case 'cat1': case 'cat2': {
        const bl = this.f === 'cat2', mau = bl ? 1 - k.gx : k.gx, lj = (mau - this.mx) / Math.max(dt, 0.001); this.mx = mau; this.lj = damp(this.lj || 0, Math.abs(lj), 9, dt); k.sas = bl ? clamp(k.gx - 0.1) : clamp(k.gx + 0.1); if (t < 0.35) break; const mj = mau > this.pr + 0.0005; this.sm = damp(this.sm || 0, k.tk || mj ? 1 : 0, 8, dt);
        if (mj) { this.jml += mau - this.pr; if (this.lj < 0.72) this.bagus += mau - this.pr; else if (!(this.kT > this.u)) { this.kT = this.u + 1.4; k.ket('Terlalu cepat, catnya jadi tipis. Pelan sedikit.'); } this.pr = mau; this.dm = 0; } else if (k.tk && (this.dm = (this.dm || 0) + dt) > 1.1 && this.pr < 0.97 && !(this.kT > this.u)) { this.kT = this.u + 1.6; this.jml += 0.05; k.ket('Jangan berhenti di satu tempat, catnya bisa meleleh.'); }
        k.isi(this.pr); if (this.sm > 0.3 && this.u > this.b2) { this.b2 = this.u + 0.07; A.derau({ f: 5200, q: 0.5, d: 0.12, v: 0.09 * this.sm, a: 0.03 }); this.kabut(); }
        if (this.pr >= 0.985) { const n = this.jml ? this.bagus / this.jml : 1; k.nilai(n > 0.86 ? 1 : n > 0.55 ? 0.7 : 0.4, n > 0.86 ? 'Rata sekali!' : n > 0.55 ? 'Lumayan rata' : 'Agak belang'); this.bagus = this.jml = 0; if (!bl) { this.f = 'cat2'; this.t0 = this.u; this.pr = 0; this.mx = 0; this.lanjut(); k.ke(1); } else ke('akhir', 2); } break; }
      case 'akhir': this.sm = damp(this.sm || 0, 0, 8, dt); if (t > (this.J === 'cat' ? 1.7 : 1.1)) return false; break;
    } return true;
  }
  debu(n, w, k) { const p = this.T0, G = this.G; if (!p) return; for (let i = 0; i < n; i++) G.dbu.tambah(p.x + (R() - 0.5) * 0.05, p.y - 0.02, p.z + (R() - 0.5) * 0.05, (R() - 0.5) * 0.3, -0.1 - R() * 0.2, (R() - 0.5) * 0.3, 0.5 + R() * 0.4, 0.006, 0.02 + R() * 0.02, this.gy, k, w); }
  kabut() { const a = this.uj, b = this.T0, G = this.G; if (!a || !b) return; const c = (this.wc ||= new THREE.Color(this.o.warna).convertLinearToSRGB().toArray()); for (let i = 0; i < 3; i++) { const v = b.clone().sub(a).multiplyScalar(3.2 + R()); G.dbu.tambah(a.x, a.y, a.z, v.x + (R() - 0.5) * 0.3, v.y + (R() - 0.5) * 0.3, v.z + (R() - 0.5) * 0.3, 0.2 + R() * 0.12, 0.004, 0.055, this.gy, 0.42, c); } }
  pose(dt) {
    if (!this.setir(dt)) return null; this.lama.root.updateWorldMatrix(true, true); this.samakan(); this.batas(this.f === 'akhir' ? 1 : this.pr, this.f === 'cat2' || (this.f === 'akhir' && this.J === 'cat')); const D = { L: 0.2, lentur: 0.35, jongkok: 0.08, tekuk: 0.1, gx: 0, gz: 0, pz: 0, py: 0, tapak: [[-0.15, 0, -0.07, 0, -0.14, [-0.2, 0.2, 1]], [0.17, 0, 0.07, 0, 0.14, [0.2, 0.2, 1]]] }, tn = [null, null], tg = [null, null], L = this.luar(), pg = (h, g, x, id, el, r) => { tn[h] = { id, tk: { g, x, r }, serong: 0.12, lama: 0.4, el }; tg[h] = { d: 1, p: this.badan(g), el }; };
    const am = this.J === 'amplas', bl = this.f === 'cat2', s = this.f === 'akhir' ? (am ? 1 : 0) : bl ? 1 - this.pr : this.pr, t = am ? clamp(0.1 + 0.68 * this.pr + 0.07 * this.gs * (this.f === 'gosok' ? 1 : 0), 0.05, 0.86) : this.tp(s), P = this.dn(this.pipa(t)), X = this.dn(this.pipa(Math.min(1, t + 0.05))).sub(this.dn(this.pipa(Math.max(0, t - 0.05)))).normalize(); this.T0 = P; const y = P.y - this.gy; D.jongkok += 0.62 * smooth(0.86, 0.42, y); D.L += 0.16 * smooth(0.95, 0.6, y);
    if (am) { pg(0, P, X, 'amplas', [-0.75, -0.5, -0.4], this.lama.pipa.r + 0.004); this.am.position.copy(P); this.am.quaternion.setFromUnitVectors(UP, X); const h = this.lama.hb, a = this.lama.axis, K = this.dn(h.clone().addScaledVector(a, 0.055)); pg(1, K, a.clone().transformDirection(this.lama.root.matrixWorld), 'kepala', [0.8, -0.45, -0.3], this.lama.pipa.r * 1.3 + 0.003); D.gx = clamp(this.badan(P)[0] * 0.25, -0.08, 0.08); D.py = 0.1 * this.gs; D.pz = -0.03 * this.gs; if (this.f === 'akhir') { const w = smooth(0, 0.5, this.u - this.t0); P.addScaledVector(L, 0.12 * w); P.y += 0.05 * w; this.am.position.copy(P); } }
    else { const go = 0.012 * S(this.u * 2.3), ak = this.f === 'akhir' ? smooth(0, 0.6, this.u - this.t0) : 0, z = lerp(this.lama.ra.z * 0.5, this.lama.fa.z * 0.72, s), Q = this.dn(V(0, lerp(this.pipa(t).y, this.pipa(0.5).y, 0.3) - 0.05 - 0.16 * smooth(0.25, 0, s) - 0.12 * smooth(0.8, 1, s), z)), g = Q.clone().addScaledVector(L, 0.23 + 0.06 * ak).add(V(0, go - 0.1 * ak, 0)), mr = V(0, 1, 0).addScaledVector(L, -0.1).normalize(); pg(0, g, mr, 'kaleng', [-0.8, -0.55, -0.3], 0.0265); this.kl.position.copy(g); const F = L.clone().negate(); F.addScaledVector(mr, -F.dot(mr)).normalize(); this.kl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(mr, F), mr, F)); this.uj = g.clone().addScaledVector(mr, 0.083).addScaledVector(F, 0.012); this.T0 = Q; const x = this.badan(g)[0]; D.gx = clamp(x * 0.42, -0.2, 0.2); D.pz = clamp(-x * 0.1, -0.06, 0.06); D.L -= 0.05; }
    D.kpl = this.tatap(this.badan(this.T0)); D.kpl[0] = clamp(D.kpl[0], 0.15, 0.6); D.tg = tg; D.tn = tn; Urus.prototype.jangkau.call(this, D, dt); this.halus(D, dt, 8); this.tnA = tn; return D;
  }
  // selesai: sepeda yang baru dirakit oleh pemanggilnya, tumpukannya dibuang
  buang() { super.buang(); this.lepasKlip(this.lama); this.lama.root.visible = true; for (const b of new Set([this.kini, this.baru])) if (b && b !== this.lama) disposeBike(b); for (const K of [this.KA, this.KB]) for (const m of K.values()) m.dispose(); }
  kam(pot) { const L = this.lama, m = this.dn(V(0, L.pipa.P[0][1] * 0.86, this.pipa(0.5).z)), j = pot ? 1.35 : 1; return { T: m, K: [this.dunia(0.8 * j, 1.3, 1.75 * j), this.dunia(-0.8 * j, 1.3, 1.75 * j), this.dunia(1.35 * j, 1.35, 0.5), this.dunia(-1.35 * j, 1.35, 0.4), this.dunia(0, 2.1, -0.9)] }; }
}
