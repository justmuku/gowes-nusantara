// Kejadian acak tambahan. Tiap kejadian satu kelas kecil: bisa() = waktunya cocok, mulai() = menyiapkan orang dan bendanya, step() dan aksi() seperti di acak.js.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { V, jenisAda } from '../vehicles/models.js';
import { buatKend } from '../vehicles/korban.js';
import { isSawah, nearestRoad, pointAt, region, terrainH } from '../world/map.js';
import { Urus } from './urus.js';
import { geoLayang, geoBola } from '../orang/kegiatan.js';
import { rgb } from '../gfx/geo.js';
import { clamp, damp, lerp, rupiah, smooth } from '../core/util.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)], P = {}, WR = ['#c84848', '#4878b0', '#58905c', '#d8a848', '#8a6a9c', '#e89a78', '#2f6f6a'];
const siang = (G) => G.S.jam > 6 && G.S.jam < 17.8 && !G.traffic.malam, kering = (G) => (G.traffic.hujan || 0) < 0.15, tk = (e, s, o) => { const q = pointAt(e, clamp(s, 1, e.len - 1), o, {}); return q; };
const warnai = (g, c) => { const C = g.attributes.aCol, M = g.attributes.aMat; for (let i = 0; i < C.count; i++) { if (M.getY(i) === 1) C.setXYZ(i, C.getX(i) * c[0], C.getY(i) * c[1], C.getZ(i) * c[2]); M.setY(i, 0); } return g; };
export class Kejadian {
  constructor(A, T) { this.A = A; this.G = A.G; Object.assign(this, T); this.t = 0; this.f = 'tunggu'; this.hw = T.e.t.hw; this.B = []; }
  static bisa() { return true; }
  orang(t, s, o, tint = acak(WR)) { const p = this.A.orang(jenisAda(t), this.e, s, Math.sign(o) || 1, Math.abs(o), tint); this.A.e.org.push(p); p.tw = R(); return p; }
  mesh(g, x, y, z, yaw = 0) { return this.A.mesh(g, x, y, z, yaw); }
  ty(x, z) { return this.G.kk.tanah(x, z); }
  jr(o) { return Math.hypot(o.x - this.G.p.x, o.z - this.G.p.z); }
  tanda(o, h = 1.95) { const k = this.A.tk; k.visible = !!o; if (o) k.position.set(o.x, (o.y ?? this.ty(o.x, o.z)) + h + Math.sin(this.G.now * 3) * 0.05, o.z); }
  ucap(p, s) { this.G.giat.ucap(p, s); }
  pelan(v = 2.4) { return this.G.kk.on || this.G.p.v < v; }
  beres(u, x, kata) { const G = this.G; G.S.stat.bantu = (G.S.stat.bantu || 0) + 1; if (u) G.uang(u); G.xp(x); G.toast(u ? `${kata} +${rupiah(u)}` : kata, 'ok', 4600); this.usai(); }
  arah(l) { this.nav = l; this.G.navigasi(l); } batal(l) { const G = this.G; return !G.navi && !G.mampir && this.jr(l) > 60; }
  lepasArah() { const l = this.nav, G = this.G; this.nav = null; if (l && G.navi === l) { G.navi = null; const t = G.tujuanMisi(); G.setTujuan(t || null); } }
  usai() { this.lepasArah(); this.A.bersih(); }
  // terlalu jauh atau terlalu lama dibiarkan
  basi(o, D = 230, T = 200) { const d = this.jr(o); if (d > D || (this.t > T && d > 40)) { this.usai(); return true; } return false; }
  hilang() { return this.A.e.org.some((o) => o.korban || !this.G.traffic.pj.list.includes(o)); }
  tutup() {} aksi() {}
}
// ---- layangan putus: cari jatuhnya, kembalikan ke anaknya ----
class Layangan extends Kejadian {
  static bisa(G) { return siang(G) && kering(G) && V.g_bocah && G.S.jam > 8; }
  mulai() { const G = this.G, { e, s, sd, dir } = this; if (region(pointAt(e, s, 0, P).x, P.z).kota > 0.4) return 0; for (let i = 0; i < 14; i++) { const a = s + dir * (26 + R() * 40), o = (R() < 0.5 ? 1 : -1) * (this.hw + 1.2 + R() * 4), q = tk(e, a, o); if (a < 8 || a > e.len - 8 || !G.giat.bebas(q.x, q.z, 0.8) || Math.abs(terrainH(q.x, q.z) - q.y) > 1.2) continue; this.q = q; break; } if (!this.q) return 0; this.o = this.orang('g_bocah', s, sd * (this.hw + 0.7)); this.o.ke = null; const c = acak(['#e0402c', '#2a80c8', '#f0c020', '#30a060']); this.m = this.mesh(warnai(geoLayang(), rgb(c)), this.o.x, this.o.y + 24, this.o.z); this.m.frustumCulled = false; this.m.scale.setScalar(1.25); this.x0 = { x: this.o.x, z: this.o.z, y: this.o.y + 24 }; G.toast('Layangan seorang anak putus! Lihat jatuhnya di mana.', '', 4600); return 1; }
  step(dt) {
    const G = this.G, o = this.o, q = this.q; if (this.f !== 'bawa' && this.hilang()) return this.usai();
    if (this.f === 'tunggu') { const u = (this.u = Math.min(1, (this.u || 0) + dt / 9)), y1 = this.ty(q.x, q.z) + 0.12, a = Math.sin(u * 14) * (1 - u); this.m.position.set(lerp(this.x0.x, q.x, u) + a * 1.4, lerp(this.x0.y, y1, u ** 1.3), lerp(this.x0.z, q.z, u) + a); this.m.rotation.set(lerp(0.5, 1.45, u), this.t * (1 - u) * 1.4, a * 0.8, 'YXZ'); o.hd2 = Math.atan2(this.m.position.x - o.x, this.m.position.z - o.z); this.tanda(u < 1 ? o : { x: q.x, y: y1, z: q.z }, u < 1 ? 1.7 : 0.9); if (!this.k1 && this.jr(o) < 22) { this.k1 = 1; this.ucap(o, 'Layanganku putus! Tolong ambilkan, Kak!'); } if (this.basi(q, 260, 160)) return; }
    if (this.f === 'bawa') { this.tanda(o, 1.7); const d = this.jr(o); o.hd2 = Math.atan2(G.p.x - o.x, G.p.z - o.z); if (this.hilang()) return this.usai(); if (d < 7 && this.pelan()) { this.ucap(o, 'Yeay, layanganku! Makasih, Kak!'); o.klp = 3; return this.beres(6000 + 500 * G.S.lv, 80, 'Anaknya senang sekali.'); } if (this.basi(o, 260, 260)) return; }
  }
  aksi(L) { if (this.f === 'tunggu' && this.u >= 1 && this.jr(this.q) < 3.6 && this.pelan(3)) L.push({ t: 'Ambil layangan', f: () => { this.f = 'bawa'; this.m.visible = false; this.G.audio.langkah(0.3); this.G.toast('Kembalikan ke anak yang tadi.', 'ok', 3200); } }); }
}
// ---- bola menggelinding ke jalan ----
class Bola extends Kejadian {
  static bisa(G) { return siang(G) && kering(G) && V.g_bocah; }
  mulai() { const { e, s, sd } = this; if (this.hw < 2) return 0; this.o = this.orang('g_bocah', s, sd * (this.hw + 2.4)); this.b = { x: 0, z: 0, o: sd * (this.hw + 1.6), s, vo: 0, vs: 0, r: 0 }; this.m = this.mesh(geoBola(), 0, 0, 0); this.letak(); this.f = 'siap'; return 1; }
  letak() { const b = this.b, q = tk(this.e, b.s, b.o); b.x = q.x; b.z = q.z; b.y = Math.abs(b.o) < this.hw ? q.y + 0.03 : this.ty(q.x, q.z); this.m.position.set(q.x, b.y + 0.11, q.z); this.m.rotation.x = b.r; }
  step(dt) {
    const G = this.G, p = G.p, o = this.o, b = this.b, d = this.jr(b); if (this.hilang()) return this.usai(); if (this.f === 'siap') { if (d < clamp(p.v * 3.4, 14, 34) && p.v > 2) { this.f = 'lari'; b.vo = -Math.sign(b.o) * 2.6; const q = tk(this.e, this.s, Math.sign(b.o) * (this.hw + 0.55)); o.ke = [q.x, q.z]; o.lj = 2.8; this.ucap(o, 'Bolaku!'); G.toast('Awas, ada bola menggelinding ke jalan!', 'bad', 2600); } else if (this.basi(b, 230, 120)) return; }
    else if (this.f === 'lari') { b.o += b.vo * dt; b.r += Math.abs(b.vo) * dt / 0.11; b.vo *= Math.exp(-dt * 0.32); if (Math.abs(b.vo) < 0.35 || (Math.abs(b.o) > this.hw + 0.9 && Math.sign(b.o) === Math.sign(b.vo))) { b.vo = 0; this.f = 'diam'; this.t1 = 0; if (!this.kena) { G.xp(25); G.toast('Refleksmu bagus. Kamu sempat menahan diri.', 'ok', 3000); } } if (d < 0.75 && p.v > 1.5 && !this.kena) { this.kena = 1; { const q = tk(this.e, b.s, 0); b.vs = (Math.sin(p.yaw) * q.tx + Math.cos(p.yaw) * q.tz) * 3; } b.vo *= -1; G.audio.dug(0.4); this.ucap(o, 'Yah, bolaku!'); } if (b.vs) { b.s += b.vs * dt; b.vs *= Math.exp(-dt); } }
    else if (this.f === 'diam') { this.t1 += dt; this.tanda(b, 0.8); o.hd2 = Math.atan2(b.x - o.x, b.z - o.z); if (this.t1 > 40 || d > 90) return this.usai(); }
    else if (this.f === 'tendang') { this.u += dt / 0.9; const u = Math.min(1, this.u), q = this.q0; b.x = lerp(q.x, o.x, u); b.z = lerp(q.z, o.z, u); b.r += dt * 22; this.m.position.set(b.x, lerp(q.y, o.y, u) + 0.11 + Math.sin(u * Math.PI) * 0.9, b.z); this.m.rotation.x = b.r; if (u >= 1) { this.ucap(o, 'Makasih, Kak! Tendangannya keren!'); return this.beres(0, 55, 'Bolanya kembali ke anak itu.'); } return; }
    this.letak();
  }
  aksi(L) { if (this.f === 'diam' && this.jr(this.b) < 2.8 && this.pelan(2)) L.push({ t: 'Tendang bolanya ke anak itu', f: () => { this.f = 'tendang'; this.u = 0; this.q0 = { x: this.b.x, y: this.b.y, z: this.b.z }; this.G.audio.dug(0.3); this.tanda(null); } }); }
}
// ---- motor kehabisan bensin: belikan di warung terdekat ----
class Bensin extends Kejadian {
  static bisa(G) { const k = G.kedai.terdekat(G.p); return k && k.d < 900; }
  mulai() { const G = this.G, { e, s, sd, dir } = this, o = sd * (this.hw + 0.5), q = tk(e, s, o), k = G.kedai.terdekat(q); if (!k || k.d > 950 || k.d < 40 || !G.giat.bebas(q.x, q.z, 0.5)) return 0; this.k = k.k; const yaw = Math.atan2(q.tx * -sd, q.tz * -sd), v = V.bebek?.animal ? V.matic2 : V.bebek, r = buatKend(v, (this.tint = rgb(acak(['#c22a22', '#2558a8', '#e6e6e4', '#2a8a5a']))), G.mat); r.mesh.position.set(q.x, this.ty(q.x, q.z), q.z); r.mesh.rotation.set(0, yaw, -0.12, 'YXZ'); this.A.g.add(r.mesh); this.v = v; this.o = this.orang('orang0', s + dir * 0.4, sd * (this.hw + 1.25)); this.o.hd2 = null; G.toast('Motor di depan sepertinya mogok.', '', 4000); return 1; }
  step() { const G = this.G, o = this.o; if (this.hilang()) return this.usai(); const d = this.jr(o); o.dekat = d < 8; if (d < 14) o.hd2 = Math.atan2(G.p.x - o.x, G.p.z - o.z); if (this.f === 'tunggu') { this.tanda(o); if (!this.k1 && d < 9) { this.k1 = 1; this.ucap(o, 'Bensinnya habis, Kak. Warungnya masih jauh.'); } if (this.basi(o)) return; } else { const q = this.f === 'isi' ? o : this.k; this.tanda(q, this.f === 'isi' ? 1.95 : 2.4); if (this.batal(q) || this.t > 600) return this.usai(); } }
  aksi(L) {
    const G = this.G; if (this.f === 'tunggu' && this.jr(this.o) < 6 && this.pelan(1.8)) L.push({ t: 'Belikan bensin', f: () => { this.f = 'beli'; this.ucap(this.o, 'Wah, makasih banyak, Kak! Saya tunggu di sini.'); this.arah({ nama: 'Bensin eceran di ' + this.k.nama, x: this.k.x, z: this.k.z }); } });
    if (this.f === 'beli' && this.jr(this.k) < 7 && this.pelan(1.8)) L.push({ t: `Beli bensin ${rupiah(12000)}`, f: () => { if (!G.bayar(12000)) return; this.f = 'isi'; G.audio.duit(); G.toast('Sebotol bensin di tangan. Antar ke motor yang mogok.', 'ok', 3600); this.arah({ nama: 'Motor mogok', x: this.o.x, z: this.o.z }); } });
    if (this.f === 'isi' && this.jr(this.o) < 6 && this.pelan(1.8)) L.push({ t: 'Isi bensinnya', f: () => { this.ucap(this.o, 'Hidup lagi! Ini uangnya, lebihnya buat jajan.'); const tr = G.traffic, v = tr.baru(this.v.n, this.e, this.s); v.tint = this.tint; v.op = 0; v.dir = -this.sd; v.off = tr.lane(this.e, v); v.sh = v.off - this.hw - 0.5; v.v = 0; v.diam = 1.6; tr.place(v, 0, true); tr.list.push(v); tr.pj.list = tr.pj.list.filter((o) => o !== this.o); this.A.e.org = []; this.beres(12000 + 16000 + 1500 * G.S.lv, 110, 'Motornya hidup lagi.'); } });
  }
}
// ---- jeruk tumpah: punguti sebelum terlindas ----
class Jeruk extends Kejadian {
  static bisa(G) { return siang(G); }
  mulai() { const { e, s, sd } = this; this.o = this.orang(R() < 0.5 ? 'orang14' : 'orang7', s, sd * (this.hw + 0.6)); const g = new Geo().s('white', 0xf0821c, 0.55).ball(0, 0, 0, 0.06, 0.057, 0.06, 12, 8).s('white', 0x3c7a2a, 0.7).cyl([0, 0.053, 0], [0, 0.063, 0], 0.007, 0.004, 6).build(); this.J = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(g, this.G.mat); m.castShadow = true; this.A.g.add(m); return { m, s: s + (R() - 0.5) * 13, o: sd * (this.hw + 0.4 - R() * (this.hw * 1.5)), o0: sd * this.hw, u: 0 }; }); const q = tk(e, s + 0.7, sd * (this.hw + 0.9)); const bk = new Geo().s('gedek', 0xf0d8a8, 0.9).cyl([0, 0, 0], [0, 0.24, 0], 0.17, 0.24, 14, true, 3, 1).cyl([0, 0.24, 0], [0, 0.03, 0], 0.225, 0.16, 14, true, 3, 1).s('white', 0xf0821c, 0.55); for (let i = 0; i < 7; i++) bk.ball(i ? Math.sin(i * 1.05) * 0.1 : 0, 0.09 + (i % 2) * 0.03, i ? Math.cos(i * 1.05) * 0.1 : 0, 0.06, 0.057, 0.06, 10, 7); this.mesh(bk.build(), q.x, this.ty(q.x, q.z), q.z, 0.4); this.n = 0; this.G.toast('Jeruk seorang nenek tumpah ke jalan!', '', 4200); return 1; }
  step(dt) {
    const G = this.G, o = this.o, p = G.p; if (this.hilang()) return this.usai(); const d = this.jr(o); if (d < 14) o.hd2 = Math.atan2(p.x - o.x, p.z - o.z); if (!this.k1 && d < 12) { this.k1 = 1; this.ucap(o, 'Aduh, jeruknya! Tolong punguti, Nak.'); } this.tanda(o);
    for (const j of this.J) { if (!j.m.visible) continue; j.u = Math.min(1, j.u + dt / 2.2); const k = 1 - (1 - j.u) ** 2, q = tk(this.e, lerp(this.s, j.s, k), lerp(j.o0, j.o, k)); j.x = q.x; j.z = q.z; const y = Math.abs(j.o) < this.hw ? q.y + 0.04 : this.ty(q.x, q.z); j.m.position.set(q.x, y + 0.05, q.z); j.m.rotation.x = k * 9 + j.s; if (j.u > 0.6 && Math.hypot(q.x - p.x, q.z - p.z) < (G.kk.on ? 0.95 : 0.8) && (G.kk.on || p.v < 5.5)) { j.m.visible = false; this.n++; G.audio.blip(700 + this.n * 70, 0.09, 0.08, 'triangle'); if (this.n < 9) G.toast(`Jeruk ${this.n}/9`, 'ok', 1200); } }
    if (this.n >= 9) { this.ucap(o, 'Terima kasih, Nak. Ini sedikit buat jajan.'); return this.beres(9000 + 700 * G.S.lv, 85, 'Semua jeruk terkumpul.'); }
    if (this.t > 75 && this.n) { this.ucap(o, 'Sudah cukup, Nak. Sisanya biar saja.'); return this.beres(this.n * 900, 10 + this.n * 6, `${this.n} jeruk terkumpul.`); } if (this.basi(o, 200, 120)) return;
  }
}
// ---- rombongan kambing menyeberang: sabar menunggu ----
class Kambing extends Kejadian {
  static bisa(G) { return siang(G) && V.kambing; }
  mulai() { const { e, s, sd } = this; if (region(pointAt(e, s, 0, P).x, P.z).kota > 0.35) return 0; this.o = this.orang('orang5', s + this.dir * 5.4, sd * (this.hw + 0.9)); this.K = Array.from({ length: 6 }, (_, i) => { const p = this.orang('kambing', s + (i % 3 - 1) * 1.3 + R() * 0.5, sd * (this.hw + 1 + Math.floor(i / 3) * 1.5 + R() * 0.5), acak(['#e8e2d4', '#8a6a4a', '#3a3230', '#c8b090'])); p.lj = 0.85 + R() * 0.25; p.jeda = 0.4 + i * 0.75 + R() * 0.5; return p; }); this.f = 'siap'; return 1; }
  step(dt) {
    const G = this.G, p = G.p, o = this.o, c = tk(this.e, this.s, 0), d = Math.hypot(c.x - p.x, c.z - p.z); if (o.korban || !G.traffic.pj.list.includes(o)) return this.usai(); if (this.f === 'siap') { if (d < 42) { this.f = 'jalan'; this.t1 = 0; this.ucap(o, 'Sebentar ya, Kak. Kambingnya mau lewat.'); G.toast('Rombongan kambing menyeberang. Tunggu dulu, ya.', '', 3600); } else if (this.basi(c, 230, 120)) return; return; }
    this.t1 += dt; const sb = -this.sd; let sisa = 0; for (const k of this.K) { if (this.t1 < k.jeda) { sisa++; continue; } const q = tk(this.e, k.s0 ??= k.s, sb * (this.hw + 2.2 + (k.tw || 0) * 1.6)); if (k.kabur > 0) { k.kabur -= dt; k.lj = 2.6; } else k.lj = damp(k.lj, 0.95, 1, dt); k.ke = [q.x, q.z]; if (Math.hypot(q.x - k.x, q.z - k.z) > 0.6 && k.o * sb < this.hw + 0.9) sisa++; if (Math.hypot(k.x - p.x, k.z - p.z) < 3.4 && p.v > 2.6 && !(k.kabur > 0)) { k.kabur = 1.4; this.ganggu = 1; } }
    const q = tk(this.e, this.s + this.dir * 2.2, lerp(this.sd, sb, smooth(3, 9, this.t1)) * (this.hw + 0.9)); if (this.t1 > 4) { o.ke = [q.x, q.z]; o.lj = 1.1; } this.tanda(o); if (d < 60 && d > 1) this.dkt = Math.max(this.dkt || 0, p.v < 1.6 && d < 32 ? 1 : 0); if (this.t1 > 1 && !sisa || this.t1 > 26) { if (this.ganggu) { this.ucap(o, 'Aduh, kambingnya jadi kaget semua!'); G.toast('Kambingnya kaget. Lain kali tunggu sampai lewat.', '', 3600); this.usai(); } else if (this.dkt) { this.ucap(o, 'Makasih sudah sabar, Kak!'); this.beres(0, 60, 'Kamu sabar menunggu sampai semua kambing lewat.'); } else this.usai(); }
  }
}
// ---- pelancong tersesat bertanya arah ----
const MATA = ['utara', 'timur', 'selatan', 'barat'];
class Tersesat extends Kejadian {
  mulai() { const G = this.G, { s, sd } = this, q = tk(this.e, s, 0), L = G.world.LM.filter((l) => { const d = Math.hypot(l[2] - q.x, l[3] - q.z), a = Math.abs(l[2] - q.x), b = Math.abs(l[3] - q.z); return d > 260 && d < 4200 && Math.max(a, b) > Math.min(a, b) * 1.9; }); if (!L.length) return 0; const l = acak(L); this.nm = l[1]; const dx = l[2] - q.x, dz = l[3] - q.z; this.jw = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : dz > 0 ? 2 : 0; this.o = this.orang('orang10', s, sd * (this.hw + 0.6)); G.toast('Seseorang di depan kelihatan kebingungan.', '', 4000); return 1; }
  step() { const G = this.G, o = this.o; if (this.hilang()) return this.usai(); const d = this.jr(o); o.dekat = d < 7; if (d < 14) o.hd2 = Math.atan2(G.p.x - o.x, G.p.z - o.z); this.tanda(o); if (!this.k1 && d < 9) { this.k1 = 1; this.ucap(o, 'Permisi, Kak. Numpang tanya jalan.'); } this.basi(o, 230, 260); }
  aksi(L) { if (this.jr(this.o) < 6 && this.pelan(1.8)) L.push({ t: 'Bantu tunjukkan arah', f: () => this.tanya() }); }
  tanya() {
    const G = this.G; G.pause(true); G.ui.dialog(`<h2>Numpang tanya</h2><p>"Kak, <b>${this.nm}</b> itu ke arah mana ya dari sini?"</p><p class="antar">Kalau ragu, lihat peta dulu. Bagian atas peta adalah utara.</p>`, [...MATA.map((m, i) => ['a' + i, 'Ke ' + m, i ? 'dua' : 'dua']), ['peta', 'Lihat peta', '']], (a) => { G.pause(false); if (a === 'peta') { G.ui.open('peta'); return; } if (a[0] !== 'a') return; const b = +a[1] === this.jw; this.ucap(this.o, b ? 'Oh, ke sana. Makasih banyak, Kak!' : 'Oke, saya coba ke sana. Makasih, Kak.'); if (b) this.beres(8000 + 600 * G.S.lv, 75, 'Arahmu benar.'); else { G.toast(`Sebenarnya ${this.nm} ada di arah ${MATA[this.jw]}. Semoga dia bertanya lagi.`, '', 5200); this.usai(); } });
  }
}
// ---- bekal ketinggalan: susul anaknya yang sudah berjalan ke sekolah ----
class Bekal extends Kejadian {
  static bisa(G) { return G.S.jam > 5.8 && G.S.jam < 12 && kering(G); }
  mulai() { const { e, s, sd, dir } = this, s1 = s + dir * 95; if (s1 < 30 || s1 > e.len - 30 || (dir > 0 ? e.len - s1 : s1) < 90) return 0; this.o = this.orang('orang3', s, sd * (this.hw + 0.6)); this.G.toast('Seorang ibu melambai di depan. Sepertinya butuh bantuan.', '', 4200); return 1; }
  step() {
    const G = this.G, o = this.o; if (this.f === 'tunggu') { if (this.hilang()) return this.usai(); const d = this.jr(o); this.tanda(o); o.klp = d < 30 && d > 5 ? 3 : 0; if (d < 20) o.hd2 = Math.atan2(G.p.x - o.x, G.p.z - o.z); if (!this.k1 && d < 9) { this.k1 = 1; this.ucap(o, 'Kak, bekal anak saya ketinggalan!'); } this.basi(o); return; }
    const a = this.a; if (a.korban || !G.traffic.pj.list.includes(a)) return this.usai(); this.tanda(a, 1.6); if (this.t - this.t0 > 110 || this.jr(a) > 420) { G.toast('Anaknya sudah keburu sampai di sekolah.', '', 3600); return this.usai(); }
    const d = this.dir, s1 = d > 0 ? this.e.len - 6 : 6, q = tk(this.e, s1, a.sd * (this.hw + 0.8)); if (this.jr(a) < 9 && this.pelan(3)) { a.ke = null; a.hd2 = Math.atan2(G.p.x - a.x, G.p.z - a.z); } else { const m = tk(this.e, clamp(a.s + d * 6, 4, this.e.len - 4), a.sd * (this.hw + 0.8)); a.ke = Math.abs(a.s - s1) > 7 ? [m.x, m.z] : null; } void q;
  }
  aksi(L) {
    const G = this.G; if (this.f === 'tunggu' && this.jr(this.o) < 6 && this.pelan(1.8)) L.push({ t: 'Antar bekalnya', f: () => { this.f = 'susul'; this.t0 = this.t; const o = this.o; o.klp = 0; this.ucap(o, 'Dia baru saja jalan ke arah sana. Makasih ya, Kak!'); this.a = this.orang(R() < 0.5 ? 'orang17' : 'orang4', this.s + this.dir * 95, this.sd * (this.hw + 0.8)); this.a.lj = 1.35; G.toast('Susul anaknya sebelum sampai di sekolah.', 'ok', 3600); } });
    if (this.f === 'susul' && this.jr(this.a) < 5.5 && this.pelan(3.2)) L.push({ t: 'Berikan bekalnya', f: () => { this.ucap(this.a, 'Wah, bekalku! Makasih, Kak!'); this.beres(10000 + 700 * G.S.lv, 90, 'Bekalnya sampai tepat waktu.'); } });
  }
}
// ---- rantang makan siang untuk suami di sawah: jangan sampai tumpah ----
class Rantang extends Kejadian {
  static bisa(G) { return G.S.jam > 9.5 && G.S.jam < 14 && kering(G) && V.g_macul; }
  mulai() { const G = this.G, { s, sd } = this, q = tk(this.e, s, 0); for (let i = 0; i < 90 && !this.w; i++) { const y = R() * 6.283, d = 190 + R() * 420, x = q.x + Math.sin(y) * d, z = q.z + Math.cos(y) * d, r = nearestRoad(x, z), sb = r.side || 1; if (!r.e || r.e.t.id > 3 || r.edge > 40 || r.s < 12 || r.s > r.e.len - 12) continue; const e = r.e, s1 = r.s, a = pointAt(e, s1, sb * (e.t.hw + 9), {}), b = pointAt(e, s1, sb * (e.t.hw + 0.8), {}); if (isSawah(a.x, a.z) && G.giat.bebas(b.x, b.z, 0.6) && Math.abs(terrainH(b.x, b.z) - b.y) < 1) this.w = { x: b.x, z: b.z, e, s: s1, sd: sb }; } if (!this.w) return 0; this.o = this.orang('orang3', s, sd * (this.hw + 0.6)); G.toast('Seorang ibu membawa rantang di pinggir jalan.', '', 4000); return 1; }
  step() {
    const G = this.G, o = this.o, p = G.p; if (this.f === 'tunggu') { if (this.hilang()) return this.usai(); const d = this.jr(o); this.tanda(o); if (d < 20) o.hd2 = Math.atan2(p.x - o.x, p.z - o.z); if (!this.k1 && d < 9) { this.k1 = 1; this.ucap(o, 'Kak, titip makan siang buat bapaknya di sawah.'); } this.basi(o); return; }
    if (this.batal(this.w) || this.t > 900) return this.usai(); if (p.crash > 0 && !this.jt) { this.jt = 1; this.mutu -= 0.45; } else if (p.crash <= 0) this.jt = 0; if (p.jolt > 0.45 && !this.gc) { this.gc = 1; this.mutu -= 0.09 * p.jolt; } else if (p.jolt < 0.2) this.gc = 0; this.tanda(this.b || this.w); if (this.b && (this.b.korban || !G.traffic.pj.list.includes(this.b))) this.b = null;
    if (!this.b && this.jr(this.w) < 100) { const w = this.w; this.e = w.e; this.hw = w.e.t.hw; this.b = this.orang('g_macul', w.s, w.sd * (this.hw + 0.8)); }
  }
  aksi(L) {
    const G = this.G; if (this.f === 'tunggu' && this.jr(this.o) < 6 && this.pelan(1.8)) L.push({ t: 'Terima titipan rantang', f: () => { this.f = 'antar'; this.mutu = 1; this.ucap(this.o, 'Pelan-pelan ya, ada sayur asemnya.'); this.arah({ nama: 'Bapak di sawah', x: this.w.x, z: this.w.z }); } });
    if (this.f === 'antar' && this.b && this.jr(this.b) < 7 && this.pelan(1.8)) L.push({ t: 'Serahkan rantangnya', f: () => { const m = clamp(this.mutu, 0.15, 1); this.ucap(this.b, m > 0.8 ? 'Wah, masih hangat dan utuh. Makasih, Nak!' : 'Kuahnya tumpah sedikit, tapi tidak apa-apa. Makasih, Nak!'); this.beres(Math.round((9000 + 14000 * m + 1000 * G.S.lv) / 500) * 500, Math.round(60 + 60 * m), m > 0.8 ? 'Makan siangnya sampai dengan utuh.' : 'Makan siangnya sampai, walau tumpah sedikit.'); } });
  }
}
// ---- rombongan gowes lewat: ikut di belakangnya ----
class Rombongan extends Kejadian {
  static bisa(G) { return !G.kk.on && G.p.v > 3 && G.S.jam > 5 && G.S.jam < 18.5 && V.goweser; }
  mulai() {
    const G = this.G, tr = G.traffic, p = G.p, r = nearestRoad(p.x, p.z), e = r.e, d = this.dir; if (!e || tr.asal || e.t.id > 2) return 0; const sisa = d > 0 ? e.len - r.s : r.s; if (sisa < 430) return 0; const s0 = r.s - d * 26; if (s0 < 12 || s0 > e.len - 12) return 0; const w = acak(['#e0402c', '#2a80c8', '#30a060', '#7a50b0']); this.V = Array.from({ length: 4 }, (_, i) => { const v = tr.baru([, 'spd_aero', , 'spd_gravel'].filter((t, k) => k === i && V[t])[0] || 'goweser', e, s0 - d * i * 3.6); v.dir = d; v.tint = rgb(w); v.v = 7; v.k = 1; v.acak = 1; v.rmb = this; v.s = clamp(s0 - d * i * 3.6, 2, e.len - 2); v.off = tr.lane(e, v); tr.place(v, 0, true); tr.list.push(v); return v; }); this.ik = 0; this.laju = 7; G.toast('Rombongan gowes menyusul dari belakang. Ikut, yuk!', '', 4600); return 1;
  }
  step(dt) {
    const G = this.G, p = G.p, tr = G.traffic; this.V = this.V.filter((v) => tr.list.includes(v) && !v.korban); if (this.V.length < 2) return this.akhir(); const c = this.V[0]; let d = 1e9; for (const v of this.V) d = Math.min(d, Math.hypot(v.x - p.x, v.z - p.z)); this.tanda(c, 2.1); const f = (c.x - p.x) * Math.sin(p.yaw) + (c.z - p.z) * Math.cos(p.yaw); if (!this.sl) { this.laju = damp(this.laju, clamp(p.v + 1.8, 5.5, 9.5), 1.5, dt); if (f > 9) this.sl = clamp(p.v * 1.02, 4.6, 7.8); } else this.laju = damp(this.laju, this.sl, 0.6, dt); this.V.forEach((v, i) => { v.lajuT = this.laju + (i ? clamp((Math.hypot(v.x - this.V[i - 1].x, v.z - this.V[i - 1].z) - 3.4) * 0.8, -2, 2) : 0); }); if (!G.kk.on && d < 11 && p.v > 2.5) { this.ik += dt; this.pg = 1; if (Math.floor(this.ik / 10) > (this.ni || 0) && this.ik < 40) { this.ni = Math.floor(this.ik / 10); G.toast(`Ikut rombongan ${this.ni * 10}/40 detik`, 'ok', 1600); } } if (this.ik >= 40) return this.akhir(); if (this.t > 45 && !this.pg || d > 75 || this.t > 110) return this.akhir();
  }
  akhir() { const G = this.G; for (const v of this.V) { v.acak = 0; v.lajuT = undefined; v.rmb = null; } if (this.ik >= 40) { G.p.wb = Math.min(1, G.p.wb + 0.35); this.beres(0, 150, 'Kompak! Gowes bareng bikin napas lebih panjang.'); } else { if (this.ik > 8) { G.xp(Math.round(this.ik * 2)); G.toast('Rombongannya melaju duluan.', '', 2600); } this.usai(); } }
}
// ---- kambing lepas: giring kembali ke pemiliknya ----
class Lepas extends Kejadian {
  static bisa(G) { return siang(G) && V.kambing; }
  mulai() { const { e, s, sd, dir } = this; if (region(pointAt(e, s, 0, P).x, P.z).kota > 0.3 || s - dir * 34 < 10 || s - dir * 34 > e.len - 10) return 0; this.o = this.orang('orang2', s + dir * 34 > e.len - 10 || s + dir * 34 < 10 ? s : s + dir * 34, sd * (this.hw + 0.8)); this.k = this.orang('kambing', s - dir * 10, -sd * (this.hw + 1.6), '#e8e2d4'); this.k.lj = 1.2; this.G.toast('Ada kambing lepas! Giring ke pemiliknya di depan.', '', 4800); return 1; }
  step(dt) {
    const G = this.G, p = G.p, o = this.o, k = this.k; if (o.korban || !G.traffic.pj.list.includes(k)) return this.usai(); const d = this.jr(k), r = Math.hypot(k.x - o.x, k.z - o.z); this.tanda(this.t % 6 < 3.4 ? k : o, this.t % 6 < 3.4 ? 1.25 : 1.95); if (d < 40) o.hd2 = Math.atan2(k.x - o.x, k.z - o.z); if (!this.k1 && this.jr(o) < 40) { this.k1 = 1; this.ucap(o, 'Kambingku lepas! Tolong giring ke sini!'); } if (r < 3.4) { this.ucap(o, 'Nah, dapat! Makasih, Kak!'); return this.beres(13000 + 900 * G.S.lv, 105, 'Kambingnya sudah aman.'); }
    // lari menjauhi pemain, tapi tetap di sekitar jalan
    const q = tk(this.e, k.s, 0), dx = k.x - p.x, dz = k.z - p.z, l = Math.hypot(dx, dz) || 1, m = d < 8.5; if (m) { const a = (dx * q.tx + dz * q.tz) / l, b = (-dx * q.tz + dz * q.tx) / l, s1 = clamp(k.s + (Math.abs(a) < 0.25 ? Math.sign(a || 1) * 0.6 : a) * 6, 5, this.e.len - 5), o1 = clamp(k.o + b * 3, -this.hw - 3.4, this.hw + 3.4), t = tk(this.e, s1, o1); k.ke = [t.x, t.z]; k.lj = lerp(3.4, 1.5, clamp(d / 8.5)); this.kl = 1.2; } else if ((this.kl = (this.kl || 0) - dt) < 0) { if (r < 9) { k.ke = [o.x, o.z]; k.lj = 0.9; } else if (!k.ke || Math.hypot(k.ke[0] - k.x, k.ke[1] - k.z) < 0.5) { if ((this.jm = (this.jm ?? 2) - dt) < 0) { this.jm = 2 + R() * 4; const t = tk(this.e, clamp(k.s + (R() - 0.5) * 5, 5, this.e.len - 5), Math.sign(k.o || 1) * (this.hw + 1 + R() * 2)); k.ke = [t.x, t.z]; k.lj = 0.6; } } } if (this.t > 170 || this.basi(k, 200, 170)) { if (this.A.e) this.usai(); }
  }
}
// ---- dahan patah melintang sesudah hujan dan angin: turun, pegang pangkalnya, seret mundur ke tepi ----
const PG = 0.36, PJ = 3.1, AK = 0.74; // jarak pangkal ke genggaman, panjang batang, tinggi angkatan
class Dahan extends Kejadian {
  static bisa(G) { return (G.sky.cuaca.basah || 0) > 0.25 || (G.sky.cuaca.angin || 0) > 0.55; }
  // batang: pangkal di x = 0, ujungnya di x = PJ, setinggi jari-jarinya di atas tanah
  static rupa() {
    const g = new Geo(), L = [], n = 11, B = (u) => [u * PJ, 0.045 - 0.008 * u + 0.05 * Math.sin(u * 5) * u, 0.13 * Math.sin(u * 4.2) * u], jr = (u) => 0.036 * (1 - u) + 0.009; for (let i = 0; i <= n; i++) L.push(B(i / n)); g.s('woodold', 0xa08c74, 0.95).path(L, L.map((_, i) => jr(i / n)), 8); g.s('white', 0xd8c49a, 0.9).ball(0, 0.045, 0, 0.012, 0.036, 0.036, 6, 8);
    const daun = (x, y, z, a, b, l) => { const w = l * 0.3, C = Math.cos(a), S = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), T = (u, v, h = 0) => [x + (C * cb * u - S * v) * 1, Math.max(0.006, y + sb * u + h), z + S * cb * u + C * v], A = T(0, 0), M1 = T(l * 0.42, w), M2 = T(l * 0.42, -w), K = T(l * 0.45, 0, -l * 0.07), U = T(l, 0, -l * 0.05); g.s('white', [0x4a7a2c, 0x3c6826, 0x5d8a34, 0x6c9240, 0x7d8c3a][Math.floor(R() * 5)], 0.75); for (const [p, q, r] of [[A, M1, K], [M1, U, K], [A, K, M2], [K, U, M2]]) g.tri3(p, q, r).tri3(p, r, q); };
    for (let i = 0; i < 15; i++) { const u = 0.3 + 0.7 * i / 14, [x, y, z] = B(u), sg = i % 2 ? 1 : -1, a = sg * (0.55 + R() * 0.45) * (1.25 - u * 0.5), l = lerp(0.95, 0.4, u) * (0.8 + R() * 0.4), nk = 0.04 + R() * 0.32, Q = [0, 0.35, 0.7, 1].map((v) => [x + Math.cos(a - sg * 0.25 * v) * l * v, Math.max(0.02, y + nk * l * v - 0.12 * v * v * l), z + Math.sin(a - sg * 0.25 * v) * l * v]); g.s('woodold', 0x8c7a64, 0.95).path(Q, [0.014, 0.011, 0.008, 0.004], 5);
      for (let k = 0; k < 15; k++) { const v = 0.22 + 0.78 * k / 14, f = v * 3, m = Math.min(2, Math.floor(f)), t = f - m, P0 = Q[m], P1 = Q[m + 1]; daun(lerp(P0[0], P1[0], t), lerp(P0[1], P1[1], t), lerp(P0[2], P1[2], t), a + (k % 2 ? 1 : -1) * (0.55 + R() * 0.5) + (R() - 0.5) * 0.4, (R() - 0.4) * 0.7, 0.13 + R() * 0.06); } }
    return g.build();
  }
  mulai() {
    const { e, s, sd } = this, G = this.G; if (this.hw > 4.6) return 0; let ok = 0; for (const d of [this.dir, -this.dir]) { if (![0, 1.5, 3, 4.3].every((a) => { const q = tk(e, s + d * a, sd * (this.hw + 1.7)); return G.giat.bebas(q.x, q.z, 0.55) && Math.abs(this.ty(q.x, q.z) - q.y) < 0.7; })) continue; this.ar = d; ok = 1; break; } if (!ok) return 0;
    const q = tk(e, s, sd * this.hw * 0.8), u = tk(e, s + 0.35, sd * (this.hw * 0.8 - PJ)); this.pk = { x: q.x, z: q.z }; const l = Math.hypot(u.x - q.x, u.z - q.z); this.uj = { x: q.x + (u.x - q.x) / l * PJ, z: q.z + (u.z - q.z) / l * PJ }; this.m = this.mesh(Dahan.rupa(), 0, 0, 0); this.ak = 0; this.atur(); this.q = { x: (q.x + this.uj.x) / 2, z: (q.z + this.uj.z) / 2 }; this.hit = G.world.hit(this.q.x, this.q.z, PJ / 2, 0.3, Math.atan2(-(this.uj.z - q.z), this.uj.x - q.x), 0.5, 'pohon'); { const o = tk(e, s, sd * (this.hw * 0.8 - 0.85)); G.traffic.rintang = { x: o.x, z: o.z, W: 1.7, yaw: Math.atan2(o.tx * -sd, o.tz * -sd) }; G.traffic.tutupJalan({ e, s, dir: -sd, lt: this.hw * 0.8 - 1.55, hl: 1.55, v: 3.2 }); } G.toast('Ada dahan patah melintang di depan. Pelan-pelan!', 'bad', 4200); return 1;
  }
  // letak batang dari pangkal dan ujungnya; ak = tinggi angkatan di genggaman
  atur() { const a = this.pk, b = this.uj, ya = this.ty(a.x, a.z) + this.ak * PJ / (PJ - PG), yb = this.ty(b.x, b.z), X = new THREE.Vector3(b.x - a.x, yb - ya, b.z - a.z).normalize(), Z = new THREE.Vector3(0, 1, 0).cross(X).negate().normalize(), Y = new THREE.Vector3().crossVectors(Z, X); this.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); this.m.position.set(a.x, ya + 0.02, a.z); this.m.updateMatrixWorld(true); }
  step(dt) {
    const G = this.G; if (this.f === 'tunggu' || this.f === 'dekati') { this.tanda(this.f === 'tunggu' ? this.q : null, 1.2); if (this.f === 'tunggu') this.basi(this.q, 230, 240); return; }
    if (this.f !== 'geser') return; const u = (this.u += dt), J = this.J; this.ak = AK * smooth(0.7, 1.4, u) * (1 - smooth(J.T + 1.5, J.T + 2.1, u));
    // menyeret mundur menyusuri lintasan; ujungnya mengekor
    const v = 1.15 * smooth(1.35, 1.9, u) * (1 - smooth(J.T + 0.9, J.T + 1.45, u)); this.lj = v; if (v > 0) { J.d = Math.min(J.L, J.d + v * dt); let i = 1; while (i < J.P.length - 1 && J.P[i].l < J.d) i++; const a = J.P[i - 1], b = J.P[i], k = clamp((J.d - a.l) / Math.max(0.001, b.l - a.l)); this.pk.x = lerp(a.x, b.x, k); this.pk.z = lerp(a.z, b.z, k); const dx = this.uj.x - this.pk.x, dz = this.uj.z - this.pk.z, l = Math.hypot(dx, dz); this.uj.x = this.pk.x + dx / l * PJ; this.uj.z = this.pk.z + dz / l * PJ; this.jj = (this.jj || 0) + v * dt / 0.74; if ((this.sr = (this.sr || 0) - dt) < 0) { this.sr = 0.24 + R() * 0.12; G.audio.main('langkah', { v: 0.32, r: 0.55 + R() * 0.2 }); } }
    this.atur(); if (u > J.T + 2.3) { G.kk.kerja = null; G.kk.lebur0(0.5); this.f = 'beres'; this.m.parent.remove(this.m); G.sc.add(this.m); this.A.sisa.push({ m: this.m, x: this.pk.x, z: this.pk.z }); this.beres(0, 95, 'Jalannya aman lagi. Pengendara lain berterima kasih.'); }
  }
  // berdiri di belakang pangkal, menghadap batang
  berdiri() { const a = this.pk, b = this.uj, y = Math.atan2(b.x - a.x, b.z - a.z); return { x: a.x - Math.sin(y) * 0.2, z: a.z - Math.cos(y) * 0.2, y }; }
  aksi(L) {
    const G = this.G, kk = G.kk, d = Math.min(this.jr(this.q), this.jr(this.pk)); if (this.f !== 'tunggu') return; if (!kk.on) { if (d < 8 && G.p.v < 1.6) L.push({ t: 'Turun untuk menggeser dahan', f: () => G.turunSepeda() }); return; }
    if (d < 3 && kk.fase === 'jalan' && !kk.kerja && !kk.tt && !kk.tj) L.push({ t: 'Geser dahannya', f: () => {
      this.f = 'dekati'; const q = this.berdiri(), c = Math.cos(q.y), s = Math.sin(q.y), dx = G.p.x - q.x, dz = G.p.z - q.z, lz = dx * s + dz * c, lx = dx * c - dz * s, jl = lz > 0.1 ? [{ x: q.x + s * 0.2 + c * Math.sign(lx || 1) * 0.75, z: q.z + c * 0.2 - s * Math.sign(lx || 1) * 0.75 }, q] : [q]; kk.dekati(jl, q.y, () => this.pegang(), () => { if (this.f === 'dekati') this.f = 'tunggu'; });
    } });
  }
  pegang() {
    const G = this.G, kk = G.kk, { e, s, sd, hw, ar } = this, Q = [this.pk, tk(e, s + ar * 0.5, sd * (hw + 1.0)), tk(e, s + ar * 1.7, sd * (hw + 1.7)), tk(e, s + ar * 4.4, sd * (hw + 1.75))], P = []; for (let i = 0; i < 3; i++) for (let k = i ? 1 : 0; k <= 10; k++) { const t = k / 10, A = Q[Math.max(0, i - 1)], B = Q[i], C = Q[i + 1], D = Q[Math.min(3, i + 2)], h = (n) => 0.5 * (2 * B[n] + (C[n] - A[n]) * t + (2 * A[n] - 5 * B[n] + 4 * C[n] - D[n]) * t * t + (3 * B[n] - A[n] - 3 * C[n] + D[n]) * t * t * t), x = h('x'), z = h('z'), o = P[P.length - 1]; P.push({ x, z, l: o ? o.l + Math.hypot(x - o.x, z - o.z) : 0 }); }
    const n = P[P.length - 1].l; this.J = { P, L: n, d: 0, T: n / 1.15 + 0.5 }; this.f = 'geser'; this.u = 0; this.lepasHit(); this.tanda(null); kk.lebur0(0.6); kk.kerja = () => this.pose();
  }
  pose() {
    const G = this.G, kk = G.kk, p = G.p, u = this.u, J = this.J, q = this.berdiri(); p.x = q.x; p.z = q.z; kk.yaw = q.y; const c = Math.cos(q.y), s = Math.sin(q.y), gy = this.ty(q.x, q.z), pg = smooth(0.15, 0.7, u) * (1 - smooth(J.T + 2.05, J.T + 2.3, u)), ang = this.ak / AK, w = clamp((this.lj || 0) / 0.6), tg = [], tn = [], X = new THREE.Vector3(1, 0, 0).transformDirection(this.m.matrixWorld);
    for (const i of [0, 1]) { const g = new THREE.Vector3(PG - (i ? lerp(0.2, 0.1, ang) : lerp(0.33, 0.24, ang)), 0.045, 0).applyMatrix4(this.m.matrixWorld), dx = g.x - p.x, dz = g.z - p.z, sb = i ? 1 : -1, el = [sb * 0.8, -0.35, -0.5]; tn[i] = pg > 0.5 ? { id: 'dahan', serong: 0.45, tk: { g, x: X.clone(), r: 0.036 }, lama: 0.35, el } : null; tg[i] = { d: 1, p: [dx * c - dz * s, g.y - gy, dx * s + dz * c], el }; }
    const kaki = (i) => { const sb = i ? 1 : -1, f = ((this.jj || 0) + i * 0.5) % 1, A = 0.222, st = f < 0.6, z = st ? lerp(-A, A, f / 0.6) : lerp(A, -A, smooth(0, 1, (f - 0.6) / 0.4)), y = st ? 0 : 0.075 * Math.sin((f - 0.6) / 0.4 * Math.PI); return [sb * 0.14, y * w, lerp(i ? 0.1 : -0.12, z - 0.06, w), (st ? 0 : 0.22 * Math.sin((f - 0.6) / 0.4 * Math.PI)) * w, sb * 0.16, [sb * 0.2, 0.1, 1]]; }, rd = 1 - ang;
    const D = { jongkok: lerp(0.16, 0.66, rd * pg), L: lerp(0.3, 1.3, rd * pg), lentur: lerp(0.32, 0.9, rd * pg), gz: lerp(-0.05, -0.04, rd * pg) - 0.05 * ang * w, gy: -0.012 * w * Math.cos((this.jj || 0) * 12.566), py: 0.05 * w * Math.sin((this.jj || 0) * 6.283), tapak: [kaki(0), kaki(1)], kpl: [lerp(0.25, 0.5, rd), 0.25 * w * Math.sin(u * 1.3), 0], tg, tn }; this.o = {}; Urus.prototype.jangkau.call(this, D, 1 / 60); this.tnA = tn; return D;
  }
  lepasHit() { this.G.traffic.rintang = null; this.G.traffic.tutupJalan(null); if (this.hit) { this.G.world.lepasHit(this.hit); this.hit = null; } }
  tutup() { this.lepasHit(); const kk = this.G.kk; if (this.f === 'geser') kk.kerja = null; if (this.f === 'dekati') kk.tj = null; }
}
export const KEJADIAN = { layangan: Layangan, bola: Bola, bensin: Bensin, jeruk: Jeruk, kambing: Kambing, tersesat: Tersesat, bekal: Bekal, rantang: Rantang, rombongan: Rombongan, lepas: Lepas, dahan: Dahan };
