// Kecelakaan di jalan: pengendara motor jatuh karena lubang, jalan licin, atau bersenggolan. Warga menolong dan mengatur lalu lintas,
// kendaraan lewat pelan-pelan, dan pemain bisa ikut: mengobati lututnya, lalu mendirikan motornya dan menuntunnya ke tepi.
import * as THREE from 'three';
import { Geo, rgb } from '../gfx/geo.js';
import { V } from '../vehicles/models.js';
import { buatKend } from '../vehicles/korban.js';
import { Tokoh } from '../orang/tokoh.js';
import { Kejadian } from './kejadian.js';
import { Dasar } from './tambal.js';
import { Urus } from './urus.js';
import { pointAt } from '../world/map.js';
import { clamp, damp, lerp, rupiah, smooth, wrapPi } from '../core/util.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)], S = Math.sin, C = Math.cos, v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), tk = (e, s, o) => pointAt(e, clamp(s, 1, e.len - 1), o, {});
const SEBAB = { lubang: ['Lubangnya tidak kelihatan. Tahu-tahu sudah terjungkal.', 'Lubang di depan itu dalam sekali, Kak.'], licin: ['Jalannya licin. Baru direm, bannya langsung selip.', 'Baru kena rem, tahu-tahu sudah di aspal.'], senggol: ['Kami bersenggolan. Sama-sama buru-buru.', 'Setangnya tersangkut waktu mau menyalip.'] };
const LAMA_OBAT = 6.2, W0 = 0.05, TB = 0.62; // setengah lebar ban; jarak badan ke motor yang tegak
export class Kecelakaan extends Kejadian {
  static bisa(G) { return !!V.matic2 && !G.traffic.asal; }
  mulai() {
    const G = this.G, { e, dir, sd } = this, hw = this.hw; if (hw < 1.6 || hw > 7.4) return 0; const sat = (G.traffic.hujan || 0) > 0.2 || (G.sky.cuaca.basah || 0) > 0.35; let sb = sat ? 'licin' : R() < 0.5 ? 'senggol' : 'lubang';
    // kalau ada lubang di dekat situ, di situlah jatuhnya
    let s = this.s; const H = sat ? [] : G.world.holes.filter((q) => q && q.je === e && q.jo * dir > 0.1 && Math.abs(q.x - G.p.x) < 250 && Math.abs(q.z - G.p.z) < 250 && (q.js - s) * dir > -28 && (q.js - s) * dir < 95).sort((a, b) => Math.abs(a.js - s) - Math.abs(b.js - s));
    const cek = (a, o, r = 0.55) => { const q = tk(e, a, sd * o); return G.giat.bebas(q.x, q.z, r) && Math.abs(this.ty(q.x, q.z) - q.y) < 0.75; }, ok = (a) => a > 54 && a < e.len - 54 && [[-3, 1.3], [-1.7, 1], [0.6, 0.6], [3.4, 0.6], [5.2, 0.85]].every(([d, o]) => cek(a + dir * d, hw + o)); let kt = 0; for (const h of H) { const g = [4.2, 5.4, 6.8, 3.2].find((d) => ok(h.js + dir * d)); if (g) { s = h.js + dir * g; kt = 1; break; } } if (kt) sb = 'lubang'; else if (sb === 'lubang') sb = 'senggol'; if (!ok(s)) { let n = 0; for (const g of [8, -8, 16, -16, 24]) if (ok(s + g)) { s += g; n = 1; break; } if (!n) return 0; }
    this.s = s; this.sb = sb; const JN = ['matic2', 'sport', 'trail'].filter((t) => V[t]?.motor && !V[t].animal), jn = acak(JN), m = (this.v = V[jn]); this.op = Math.floor(R() * m.opsi.length); const o = m.opsi[this.op].org[0]; this.tint = rgb(acak(['#c22a22', '#2558a8', '#e6e6e4', '#2a8a5a', '#3a3f48']));
    // motornya rebah ke kiri di lajur
    const r = buatKend(m, this.tint, G.mat); this.mk = new THREE.Group(); this.mk.rotation.order = 'YXZ'; r.mesh.position.x = -W0; this.mk.add(r.mesh); this.A.g.add(this.mk); this.pg = o[3].grip; this.ukur(r.mesh.geometry); const lt = Math.min(hw - 1.05, hw * 0.62), q = tk(e, s, sd * lt), jl = Math.atan2(q.tx * dir, q.tz * dir); this.P0 = { x: q.x, z: q.z, y: jl + 0.24 }; { const a = tk(e, s + dir * 4.7, sd * (hw + 0.72)); this.P1 = { x: a.x, z: a.z, y: Math.atan2(a.tx * dir, a.tz * dir) }; } this.th = this.rb; this.po = { ...this.P0 }; this.atur();
    this.padat(); G.traffic.rintang = { x: this.tg.x, z: this.tg.z, W: 1.15, L: 2, yaw: jl }; G.traffic.tutupJalan({ e, s, dir, lt: Math.abs(lt) - 0.05, hl: 0.75, v: 3.4 });
    this.bekas(q, jl);
    // orang-orangnya
    const tp = (a, b) => tk(e, s + dir * a, sd * (hw + b)), T = (org, p, yaw, x = {}) => { const t = new Tokoh(G, { org, x: p.x, z: p.z, yaw, lihat: 10, ...x }); (this.L ||= []).push(t); return t; }, W = (n) => V[n].opsi[0].org[0], kv = tp(-1.7, 0.95), kj = Math.atan2(q.x - kv.x, q.z - kv.z);
    this.k = T(o, kv, kj + 0.35, { tint: this.tint, putar: 0 }); this.k.kerja = (dt) => this.duduk(dt); const b1 = tp(-2.75, 1.25); this.w1 = T(W(R() < 0.5 ? 'orang3' : 'orang0'), b1, Math.atan2(kv.x - b1.x, kv.z - b1.z), { tint: acak(['#c84848', '#4878b0', '#58905c', '#8a6a9c']) });
    const b2 = tp(-12.5, 0.32); this.w2 = T(W('orang0'), b2, Math.atan2(-q.tx * dir, -q.tz * dir), { tint: acak(['#d8a848', '#2f6f6a', '#e89a78']), putar: 0 }); this.w2.kerja = (dt) => this.atur2(dt);
    if (sb === 'senggol') { const m2 = V[acak(JN.filter((t) => t !== jn))] || m, a = tp(8.6, 0.7), y = Math.atan2(a.tx * dir, a.tz * dir), g2 = buatKend(m2, rgb(acak(['#1d1f24', '#d0a020', '#2558a8'])), G.mat).mesh; g2.position.set(a.x, this.ty(a.x, a.z), a.z); g2.rotation.set(0, y, -0.13, 'YXZ'); this.A.g.add(g2); this.hit2 = G.world.hit(a.x, a.z, 0.35, 0.95, y, 1, 'motor'); const c = tp(7.2, 1.35); this.w3 = T(m2.opsi[0].org[0], c, Math.atan2(kv.x - c.x, kv.z - c.z), { tint: '#4a5870' }); }
    G.toast('Ada kecelakaan di depan. Pelan-pelan!', 'bad', 4600); return 1;
  }
  // badan motor yang rebah tidak bisa ditembus; dilepas saat pemain mendekat untuk mengangkatnya
  padat() { if (!this.hit) this.hit = this.G.world.hit(this.tg.x, this.tg.z, 0.5, 0.95, this.P0.y, 0.6, 'motor'); }
  // sudut rebah (benda pertama yang menyentuh tanah) dan titik pegangan belakang di tepi jok kiri
  ukur(g) { const p = g.attributes.position, n = p.count, zj = this.pg[2] - 0.72; let t = 1.32, b = null; for (let i = 0; i < n; i++) { const x = p.getX(i) - W0, y = p.getY(i), z = p.getZ(i); if (x > 0.01 && y > 0.13 && y < 1.06) t = Math.min(t, Math.atan2(y + 0.03, x)); if (x > 0.02 && y > 0.7 && y < 1.02 && Math.abs(z - zj) < 0.07 && (!b || x > b[0])) b = [x, y, z]; } this.rb = clamp(t, 0.85, 1.32); this.pj = b ? [b[0] - 0.012, b[1] - 0.012, zj] : [0.09, 0.74, zj]; }
  // letak motor: poros gulingnya tepi kiri ban, di po; th = sudut rebah ke kiri
  atur() { const q = this.po, s = S(q.y), c = C(q.y), y1 = this.ty(q.x + s * 0.6, q.z + c * 0.6), y0 = this.ty(q.x - s * 0.6, q.z - c * 0.6); this.mk.position.set(q.x, (y0 + y1) / 2 + 0.006, q.z); this.mk.rotation.set(-Math.atan((y1 - y0) / 1.2), q.y, -this.th); this.mk.updateMatrixWorld(true); this.tg = this.titik([0.15, 0.55, -0.05]); }
  titik(l) { return v3(l[0] - W0, l[1], l[2]).applyMatrix4(this.mk.matrixWorld); }
  // bekas ban yang terseret dan pecahan lampu sein
  bekas(q, jl) {
    const { e, s, dir, sd } = this, g = new Geo(); g.s('white', 0x28282a, 1); const lt = Math.min(this.hw - 1.05, this.hw * 0.62), n = 9, J = []; for (let i = 0; i <= n; i++) { const u = i / n, p = tk(e, s - dir * (4.4 - 3.7 * u), sd * (lt - 0.34 * (1 - u) ** 2)); J.push([p.x - q.x, this.ty(p.x, p.z) - q.y + 0.026, p.z - q.z]); } const nx = -C(jl), nz = S(jl); for (let i = 0; i < n; i++) { const a = J[i], b = J[i + 1], w = (0.016 + 0.016 * S(i * 1.7 + 1) ** 2) * Math.min(1, (i + 1) / 3); g.tri3([a[0] - nx * w, a[1], a[2] - nz * w], [a[0] + nx * w, a[1], a[2] + nz * w], [b[0] + nx * w, b[1], b[2] + nz * w]).tri3([a[0] - nx * w, a[1], a[2] - nz * w], [b[0] + nx * w, b[1], b[2] + nz * w], [b[0] - nx * w, b[1], b[2] - nz * w]); } this.mesh(g.build(), q.x, q.y, q.z).castShadow = false;
    const k = new Geo(); for (let i = 0; i < 12; i++) { const a = R() * 6.283, d = 0.25 + R() * 0.95, x = q.x + S(a) * d + S(jl) * 0.7, z = q.z + C(a) * d + C(jl) * 0.7, l = 0.018 + R() * 0.03, y = this.ty(x, z) - q.y + 0.012; k.s('white', i % 3 ? 0xe07818 : 0xd8dcdc, 0.2).tri3([x - q.x - l, y, z - q.z], [x - q.x + l * S(a), y + 0.012, z - q.z + l], [x - q.x + l, y, z - q.z - l * 0.6]).tri3([x - q.x - l, y, z - q.z], [x - q.x + l, y, z - q.z - l * 0.6], [x - q.x + l * S(a), y + 0.012, z - q.z + l]); } this.pc = this.mesh(k.build(), q.x, q.y, q.z); this.pc.castShadow = false;
  }
  // korban duduk memegangi lutut; saat diobati tangannya bertumpu di samping
  duduk(dt) { const t = (this.kt = (this.kt || 0) + dt), w = (this.kb = damp(this.kb || 0, this.f === 'obat' ? 1 : 0, 4, dt)), A = [0.03, 0.43 + 0.015 * S(t * 3), 0.34], B = [0.15, 0.5, 0.28], a = this.paha(0), b = this.paha(1); return { jongkok: 1, L: 0.34 - 0.1 * w, lentur: 0.55 - 0.12 * w, lebar: 0.02, angguk: 0.3 + 0.1 * S(t * 1.3), kpl: [0.3, 0.12 * w, 0], tg: [{ d: 1, p: A.map((v, i) => lerp(v, a[i], w)), el: [-0.8, -0.3, -0.2], f: [0.6, 0.1, 0.7] }, { d: 1, p: B.map((v, i) => lerp(v, b[i], w)), el: [0.8, -0.3, -0.2], f: [-0.4, 0.1, 0.8] }] }; }
  // telapak di atas paha sendiri (ruang badan korban)
  paha(i) { const k = this.k, l = k.b?.legs[i]; if (!l) return i ? [0.24, 0.52, 0.12] : [-0.24, 0.52, 0.12]; const a = l[0].position, b = l[1].position, u = 0.62, x = lerp(a.x, b.x, u) - k.x, z = lerp(a.z, b.z, u) - k.z, c = C(k.yaw), s = S(k.yaw); return [x * c - z * s + (i ? 0.03 : -0.03), lerp(a.y, b.y, u) - k.y + 0.1, x * s + z * c]; }
  // warga di tepi jalan: tangan kanan naik turun, tanda pelan-pelan
  atur2(dt) { const t = (this.at = (this.at || 0) + dt), k = 0.5 + 0.5 * S(t * 3.4), j = smooth(-0.6, 0.2, S(t * 0.42)), y = lerp(1.02, 1.06 + 0.2 * k, j); return { lentur: 0.05, kpl: [0.02, 0.18 * S(t * 0.7), 0], tg: [{ d: 1, p: [-0.38, lerp(0.88, y, j), lerp(0.06, 0.4, j)], el: [-0.7, -0.6, -0.2], f: [-0.1, -0.05, 1] }, null], tn: [{ k: j, z: [-0.12, 0.05 + 0.2 * k, 0.97], y: [0, 1, -0.05 - 0.2 * k], buka: 1 }, null] }; }
  step(dt) {
    const G = this.G, p = G.p, k = this.k; for (const t of this.L) t.step(dt); const d = Math.hypot(k.x - p.x, k.z - p.z), f = this.f;
    if (f === 'selesai') { this.t1 += dt; if (this.kq && this.t1 > 1.1) { const q = this.kq; this.kq = null; k.pergi([q], q.y, () => k.sapa(2.6), 0.85); } if (d > 85 || this.t1 > 55 && d > 34) this.usai(); return; } if (f === 'tunggu') { this.tanda(this.ob ? this.tg : k, this.ob ? 0.9 : 1.35); if (!this.k0 && d < 42 && p.v > 1) { this.k0 = 1; this.ucap(this.w2, 'Pelan-pelan! Ada yang jatuh di depan!'); } if (!this.k1 && d < 8.5) { this.k1 = 1; this.ucap(k, acak(SEBAB[this.sb])); this.w1.bicara = 1; } else if (this.k1 === 1 && this.t - (this.t0 ||= this.t) > 4.5 && d < 11) { this.k1 = 2; this.ucap(this.w1, this.ob ? 'Motornya masih di jalan. Bahaya kalau tertabrak.' : 'Lututnya lecet. Aku bawa kotak obat, tapi tanganku gemetar.'); } if (d > 235 || (this.t > 240 && d > 45)) this.usai(); return; }
    if (f === 'obat') { this.u += dt; if (this.u > LAMA_OBAT) { G.kk.kerja = null; G.kk.lebur0(0.6); this.ds.buang(); this.ds = null; this.ob = 1; this.selesai1('Lukanya sudah bersih dan diplester.', 'Sudah tidak perih. Terima kasih, Kak.'); } return; }
    if (f === 'angkat') this.dorong(dt);
  }
  selesai1(s, u) { const G = this.G; this.f = 'tunggu'; this.t0 = this.t; G.xp(45); if (u) this.ucap(this.k, u); if (this.ob && this.mt) return this.tuntas(); G.toast(s, 'ok', 3600); }
  tuntas() {
    const G = this.G, k = this.k, n = 14000 + 1500 * G.S.lv; this.f = 'selesai'; this.t1 = 0; this.tanda(null); G.S.stat.bantu = (G.S.stat.bantu || 0) + 1; G.uang(n); G.xp(70); G.toast(`Korban sudah aman, jalannya lancar lagi. +${rupiah(n)}`, 'ok', 4800); this.ucap(k, 'Terima kasih banyak, Kak. Aku istirahat sebentar, baru jalan lagi.'); this.w1.bicara = 0;
    // korban berdiri lalu pindah ke samping motornya; yang mengatur jalan melambai
    const a = this.P1, l = v3(C(a.y), 0, -S(a.y)); k.kerja = null; k.o.putar = 1; k.lebur(0.9); k.kd = 1; this.kq = { x: a.x + l.x * 0.8 + S(a.y) * 0.85, z: a.z + l.z * 0.8 + C(a.y) * 0.85, y: a.y - 1.9 }; this.w2.kerja = null; this.w2.o.putar = 1; this.w2.lebur(0.6); this.w2.sapa(3);
  }
  aksi(L) {
    const G = this.G, kk = G.kk; if (this.f !== 'tunggu') return; const dk = this.jr(this.k), dm = this.jr(this.tg); if (!kk.on) { if (Math.min(dk, dm) < 8 && G.p.v < 1.8) L.push({ t: 'Turun untuk menolong', f: () => G.turunSepeda() }); return; } if (kk.fase !== 'jalan' || kk.kerja || kk.tt || kk.tj) return;
    if (!this.ob && dk < 3.4) L.push({ t: 'Obati lututnya', f: () => this.keObat() }); if (!this.mt && dm < 3.8) L.push({ t: 'Pinggirkan motornya', k: L.length ? 'dua' : '', f: () => this.keMotor() });
  }
  jalan(jl, yaw, f, siap) { this.f = f; this.tanda(null); this.G.kk.dekati(jl, yaw, siap, () => { if (this.f === f) { this.f = 'tunggu'; if (f === 'kemotor') this.padat(); } }); }
  // memutar di luar badan motor supaya tidak melangkahinya
  putari(q) { const p = this.G.p, m = this.tg, a = v3(p.x - m.x, 0, p.z - m.z), b = v3(q.x - m.x, 0, q.z - m.z); let da = wrapPi(Math.atan2(b.x, b.z) - Math.atan2(a.x, a.z)); const n = Math.floor(Math.abs(da) / 0.9), J = [], y0 = Math.atan2(a.x, a.z), r = Math.max(1.75, Math.min(2.2, a.length())); for (let i = 1; i <= n; i++) { const y = y0 + da * i / (n + 1); J.push({ x: m.x + S(y) * r, z: m.z + C(y) * r }); } return [...J, q]; }
  // ---- mengobati lutut ----
  keObat() { const k = this.k, y = k.yaw, q = { x: k.x + S(y) * 0.74 - C(y) * 0.05, z: k.z + C(y) * 0.74 + S(y) * 0.05 }; this.jalan([{ x: k.x + S(y) * 1.25, z: k.z + C(y) * 1.25 }, q], y + Math.PI, 'keobat', () => this.obati(q, y + Math.PI)); }
  obati(q, yaw) {
    const G = this.G, kk = G.kk; this.f = 'obat'; this.u = 0; this.ds = new Dasar(G, { x: q.x, z: q.z, yaw: wrapPi(yaw), tanah: (x, z) => this.ty(x, z), bk: { R: 0.3 } }); this.o = {}; this.cd = 0; this.idT = '';
    const g = new Geo(); g.s('white', 0xf4f2ea, 0.95).box(0, -0.004, 0, 0.055, 0.012, 0.055); this.ks = this.ds.tbk(g); const b = new Geo(); b.s('white', 0xe4c49c, 0.8).box(0, 0, 0, 0.07, 0.0022, 0.024).s('white', 0xf6f0e4, 0.95).box(0, 0.0006, 0, 0.024, 0.0022, 0.022); this.pl = this.ds.tbk(b); this.pl.visible = false;
    const t = new Geo(); t.s('white', 0xf2f2ee, 0.5).box(0, 0, 0, 0.24, 0.1, 0.16).s('white', 0xd03028, 0.5).box(0, 0.1, 0, 0.1, 0.003, 0.03).box(0, 0.1, 0, 0.03, 0.003, 0.1); this.ds.taruh(this.ds.tbk(t), 0.42, 0.34, 0, 0.5); kk.lebur0(0.7); kk.kerja = (dt) => this.poseObat(dt);
  }
  lutut() { const l = this.k.b?.legs; if (!l) return v3(this.k.x, this.ty(this.k.x, this.k.z) + 0.5, this.k.z); return (l[1][1].position.y > l[0][1].position.y - 0.03 ? l[1] : l[0])[1].position.clone(); }
  poseObat(dt) {
    const G = this.G, p = G.p, ds = this.ds, u = this.u; p.x = ds.o.x; p.z = ds.o.z; G.kk.yaw = ds.o.yaw; const D = ds.lutut(), K = this.lutut(), nd = v3(p.x - K.x, 0, p.z - K.z).normalize(), T = K.clone().addScaledVector(nd, 0.052); T.y += 0.045; const N = nd.clone().multiplyScalar(0.66).add(v3(0, 0.75, 0)).normalize();
    // kasa: mengusap pelan; plester: ditekan rata
    const pl = u > 3.4, us = pl ? 0 : smooth(0.8, 1.3, u) * (1 - smooth(3, 3.4, u)), ak = smooth(0.15, 0.85, u) * (1 - smooth(LAMA_OBAT - 0.7, LAMA_OBAT - 0.1, u)), g = T.clone().add(v3(C(ds.o.yaw), 0, -S(ds.o.yaw)).multiplyScalar(0.022 * S(u * 7) * us)); g.y += 0.02 * S(u * 3.5) * us + 0.09 * smooth(3.1, 3.35, u) * (1 - smooth(3.75, 4.1, u)); const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), N); this.ks.visible = !pl; this.ks.position.copy(g); this.ks.quaternion.copy(q); this.pl.visible = u > 3.75; if (this.pl.visible) { this.pl.position.copy(T).addScaledVector(N, 0.004); this.pl.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ds.o.yaw)); }
    const kn = ds.ujung(g.clone().addScaledVector(N, 0.012), [0.35, -0.42, 0.84], 0.15, [0.1, 0.86, 0.42]), kr = K.clone().addScaledVector(nd, 0.02); kr.y -= 0.14; const bt = ds.badan(kr); D.gz = 0.02; D.L += 0.06; D.lentur = 0.66; D.kpl = ds.tatap(ds.badan(T)); D.tg = [{ d: 1, p: kn, el: [-0.8, -0.5, -0.25] }, { d: 1, p: [bt[0] + 0.105, bt[1], bt[2] - 0.07], el: [0.8, -0.5, -0.25] }]; D.tn = [{ id: 'obat', k: ak, z: [0.35, -0.42, 0.84], y: [0.1, 0.86, 0.42], buka: 1 }, { id: 'betis', k: ak, z: [-0.55, 0.1, 0.83], y: [0.83, 0.05, 0.55], buka: 1 }]; ds.halus(D, dt, 8); return D;
  }
  // ---- mendirikan motor, menuntunnya ke tepi, lalu menurunkan standar ----
  letakOrang() { const m = this.mk.matrixWorld.elements, q = this.po, l = [C(q.y), -S(q.y)], f = [S(q.y), C(q.y)], g = this.titik(this.pg), lt = (g.x - m[12]) * l[0] + (g.z - m[14]) * l[1]; this.hd = this.hd ?? 0; const D = lerp(Math.max(TB, lt + 0.27), 0.46, this.hd), z = lerp(-0.03, -0.3, this.hd); return { x: q.x + l[0] * D + f[0] * z, z: q.z + l[1] * D + f[1] * z, y: wrapPi(q.y - Math.PI / 2 + 1.2 * this.hd) }; }
  keMotor() { this.hd = 0; if (this.hit) { this.G.world.lepasHit(this.hit); this.hit = null; } const q = this.letakOrang(); this.jalan(this.putari(q), q.y, 'kemotor', () => this.angkat()); }
  angkat() {
    const G = this.G, kk = G.kk, a = this.P0, b = this.P1, L = Math.hypot(b.x - a.x, b.z - a.z), J = [], h = (p0, m0, p1, m1, t) => (2 * t ** 3 - 3 * t * t + 1) * p0 + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * p1 + (t ** 3 - t * t) * m1; for (let i = 0; i <= 40; i++) { const t = i / 40, x = h(a.x, S(a.y) * L, b.x, S(b.y) * L, t), z = h(a.z, C(a.y) * L, b.z, C(b.y) * L, t), o = J[i - 1]; J.push({ x, z, l: o ? o.l + Math.hypot(x - o.x, z - o.z) : 0 }); }
    this.J = J; this.jl = 0; this.jj = 0; this.JL = J[40].l; this.TD = 3 + this.JL / 0.95 + 0.5; this.f = 'angkat'; this.u = 0; this.o = {}; this.cd = 0.12; this.idT = ''; this.lj = 0; kk.lebur0(0.6); kk.kerja = (dt) => this.poseMotor(dt);
  }
  dorong(dt) {
    const G = this.G, u = (this.u += dt), E = this.TD; if (!this.b1 && u > 0.8) { this.b1 = 1; G.audio.main('getar', { v: 0.3, r: 0.8 }); } this.th = this.rb * (1 - smooth(0.85, 2.5, u)) + 0.02 * S(clamp((u - 2.5) / 0.6) * Math.PI) + 0.14 * smooth(E + 0.35, E + 0.95, u); this.hd = smooth(2.5, 3.3, u);
    const v = 0.95 * smooth(3, 3.6, u) * smooth(0, 0.35, this.JL - this.jl); this.lj = v; if (v > 0) { this.jl = Math.min(this.JL, this.jl + Math.max(0.05, v) * dt); this.jj += v * dt / 0.72; const J = this.J; let i = 1; while (i < 40 && J[i].l < this.jl) i++; const a = J[i - 1], b = J[i], k = clamp((this.jl - a.l) / Math.max(1e-3, b.l - a.l)), y = Math.atan2(b.x - a.x, b.z - a.z); this.po.x = lerp(a.x, b.x, k); this.po.z = lerp(a.z, b.z, k); this.po.y += wrapPi(y - this.po.y) * Math.min(1, dt * 6); if ((this.sr = (this.sr || 0) - dt) < 0) { this.sr = 0.42; G.audio.langkah(0.22); } }
    this.atur(); const rt = G.traffic.rintang; if (rt) { rt.x = this.tg.x; rt.z = this.tg.z; if (this.jl > this.JL * 0.6) G.traffic.rintang = null; } if (!this.b2 && u > E + 0.6) { this.b2 = 1; G.audio.main('gigi', { v: 0.4, r: 0.6 }); }
    if (u > E + 1.5) { G.kk.kerja = null; G.kk.lebur0(0.5); this.mt = 1; G.traffic.rintang = null; G.traffic.tutupJalan(null); this.hit = G.world.hit(this.tg.x, this.tg.z, 0.35, 0.95, this.po.y, 1, 'motor'); this.selesai1('Motornya sudah di tepi. Jalannya lancar lagi.', this.ob ? null : 'Wah, makasih sudah dipinggirkan, Kak.'); }
  }
  poseMotor(dt) {
    const G = this.G, kk = G.kk, p = G.p, u = this.u, E = this.TD, q = this.letakOrang(); p.x = q.x; p.z = q.z; kk.yaw = q.y; const c = C(q.y), s = S(q.y), gy = this.ty(q.x, q.z), pg = smooth(0.2, 0.75, u) * (1 - smooth(E + 1.05, E + 1.4, u)), G0 = this.titik(this.pg), G1 = this.titik(this.pj), tn = [], tg = [], ang = clamp((G0.y - gy) / Math.max(0.6, this.pg[1])), rd = 1 - ang, w = clamp(this.lj / 0.5), X0 = v3(1, 0, 0).transformDirection(this.mk.matrixWorld), X1 = v3(0, 0, 1).transformDirection(this.mk.matrixWorld);
    // tangan kiri di setang kiri, tangan kanan di tepi belakang jok
    [[1, G0, X0.clone().negate(), 0.017, 'setang'], [0, G1, X1.clone(), 0.02, 'jok']].forEach(([h, g, x, r, id]) => { const sb = h ? 1 : -1, dx = g.x - p.x, dz = g.z - p.z, el = [sb * 0.8, -0.45, -0.45]; tg[h] = { d: 1, p: [dx * c - dz * s, g.y - gy, dx * s + dz * c], el }; tn[h] = pg > 0.5 ? { id, serong: 0.2, tk: { g, x, r }, lama: 0.35, el } : null; });
    const kaki = (i) => { const sb = i ? 1 : -1, f = (this.jj + i * 0.5) % 1, A = 0.2, st = f < 0.6, z = st ? lerp(A, -A, f / 0.6) : lerp(-A, A, smooth(0, 1, (f - 0.6) / 0.4)), y = st ? 0 : 0.075 * S((f - 0.6) / 0.4 * Math.PI); return [sb * 0.13, y * w, lerp(i ? 0.12 : -0.1, z, w), (st ? 0 : 0.2 * S((f - 0.6) / 0.4 * Math.PI)) * w, sb * 0.14, [sb * 0.2, 0.1, 1]]; };
    const D = { jongkok: lerp(0.08, 0.7, rd * pg), L: lerp(0.16, 1.18, rd * pg), lentur: lerp(0.2, 0.85, rd * pg), gz: -0.04, gy: -0.012 * w * C(this.jj * 12.566), py: 0.05 * w * S(this.jj * 6.283), tapak: [kaki(0), kaki(1)], kpl: [lerp(0.22, 0.45, rd), -0.25 * this.hd, 0], tg, tn }; Urus.prototype.jangkau.call(this, D, dt || 1 / 60); this.tnA = tn; return D;
  }
  tutup() { const G = this.G, kk = G.kk; for (const t of this.L || []) t.hapus(); for (const h of [this.hit, this.hit2]) if (h) G.world.lepasHit(h); this.hit = this.hit2 = null; G.traffic.rintang = null; G.traffic.tutupJalan(null); this.ds?.buang(); this.ds = null; if (/^(obat|angkat)$/.test(this.f)) kk.kerja = null; if (/^ke/.test(this.f)) kk.tj = null; }
}
