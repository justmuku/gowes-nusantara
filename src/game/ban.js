// Pesepeda yang bannya bocor di tepi jalan: menunggu di samping sepedanya, dibantu menambal, lalu menuntun sepeda ke jalan dan gowes lagi.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { V } from '../vehicles/models.js';
import { buatKend, buatOrang, pegangan } from '../vehicles/korban.js';
import { Bangun } from '../orang/bangun.js';
import { Langkah, NS } from '../orang/langkah.js';
import { lerp, smooth, wrapPi, clamp } from '../core/util.js';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), _v = v3(), TAMBAL = 5.2, POMPA = 3.4;
export class Bocor {
  // T: { e, s, dir }, o: jarak tepi parkir dari tengah jalan
  constructor(G, T, o) {
    this.G = G; const tr = G.traffic, t = tr.malam || Math.random() < 0.65 ? (Math.random() < 0.6 ? 'goweser' : 'petani') : 'anaksd', m = V[t], n = (this.n = tr.baru(t, T.e, T.s)); n.dir = T.dir; n.off = tr.lane(T.e, n); n.sh = n.off - o; n.v = 0; tr.place(n, 0, true); this.tanah = (x, z) => G.kk.tanah(x, z); n.y = this.tanah(n.x, n.z);
    const q = buatKend(m, n.tint, tr.kb.mat), g = (this.kg = new THREE.Group()); g.rotation.order = 'YXZ'; g.add(q.mesh); g.position.set(n.x, n.y, n.z); this.bk = q.bike; this.pg = pegangan(m, q.bike); G.sc.add(g); const { b, m: bm } = buatOrang(m.opsi[n.op % m.opsi.length].org[0], n.tint, tr.kb.mat); G.sc.add(b.g); this.b = b; this.yaw = n.yaw; this.x = n.x; this.z = n.z; this.kempes = 1; this.rebah();
    this.k = { ent: n, v: m, t: 0, fase: 'acak', org: [{ b, o: m.opsi[n.op % m.opsi.length].org[0], m: bm }], ped: false, kg: g, mesh: q.mesh, bike: q.bike }; n.korban = this.k; tr.list.push(n); tr.kb.list.push(this.k);
    const d = this.lokal(0.47, 0.24); this.o = { x: d.x, z: d.z, yaw: n.yaw - Math.PI / 2, y: this.tanah(d.x, d.z) }; this.lk = new Langkah(b.C); this.S = new Float32Array(NS); this.ps = new Bangun.Pasang(); this.ps.R = b; this.t = Math.random() * 9; this.lh = 0; this.sp = 0; this.f = 'tunggu'; this.kd = 2; this.step(0, 99);
  }
  // titik di ruang sepeda (+x = kiri, sisi luar jalan) -> dunia
  lokal(x, z) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return { x: this.x + x * c + z * s, z: this.z - x * s + z * c }; }
  // ban belakang kempes: ekor sepeda turun sedikit, bertumpu di as depan
  rebah() { const h = 0.024 * this.kempes, L = this.bk.fa.z - this.bk.ra.z, a = Math.asin(h / L); this.kg.rotation.set(-a, this.yaw, -0.045); this.kg.position.y = this.n.y - Math.sin(a) * this.bk.fa.z; }
  get hidup() { return this.G.traffic.kb.list.includes(this.k); }
  // pemain (bersepeda) menabrak: kembalikan jadi pengendara biasa, tabrakan diurus lalu lintas
  lepas() { const kb = this.G.traffic.kb; if (this.hidup) { kb.list.splice(kb.list.indexOf(this.k), 1); kb.lepas(this.k); } this.alat(false); }
  hapus() { if (this.hidup) this.n.mati = 1; this.lepas(); }
  // ---- pemain membantu: jalan ke samping ban belakang, jongkok menambal, lalu memompa ----
  bantu(selesai) {
    const G = this.G, kk = G.kk, p = G.p, zb = this.bk.ra.z, a = this.lokal(0.6, zb - 0.02), c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = p.x - this.x, dz = p.z - this.z, lx = dx * c - dz * s, lz = dx * s + dz * c, jl = []; if (lx < 0.4 && lz > zb - 0.5) { const w = Math.min(lx, -0.62); if (lz > zb - 0.2 && lx > -0.55) jl.push(this.lokal(w, lz)); jl.push(this.lokal(w, zb - 0.95), this.lokal(0.45, zb - 0.95)); } else if (lz > 0.1) jl.push(this.lokal(1.25, 0.3), this.lokal(1.1, zb)); jl.push(a);
    this.f = 'didekati'; this.cb = selesai; kk.dekati(jl, this.yaw - Math.PI / 2, () => { this.f = 'tambal'; this.t0 = 0; this.alat(true); kk.kerja = (dt) => this.pose(dt); kk.lebur0(0.55); G.toast('Menambal ban...', '', 3600); }, () => { this.f = 'tunggu'; });
  }
  alat(on) {
    for (const m of this.al || []) { m.removeFromParent(); m.geometry.dispose(); } this.al = null; if (!on) return; const G = this.G, zb = this.bk.ra.z, taruh = (geo, x, z, dy = 0) => { const m = new THREE.Mesh(geo, G.mat), q = this.lokal(x, z); m.position.set(q.x, this.tanah(q.x, q.z) + dy, q.z); m.rotation.y = this.yaw - Math.PI / 2; m.castShadow = true; G.sc.add(m); return m; };
    const kotak = taruh(new Geo().s('white', 0xd8481c, 0.5).box(0, 0, 0, 0.15, 0.045, 0.1, 0.12).s('white', 0x22262a, 0.6).box(0, 0.045, 0, 0.15, 0.008, 0.1).s('white', 0xb8bec4, 0.3, 0.8).box(0.02, 0.0, 0.11, 0.13, 0.008, 0.018).box(-0.03, 0.0, 0.14, 0.12, 0.008, 0.018).build(), 0.36, zb - 0.36);
    const pompa = taruh(new Geo().s('white', 0x22262a, 0.6).box(0, 0, 0, 0.2, 0.018, 0.075, 0.2).s('white', 0x2f6fb0, 0.35, 0.3).cyl([0, 0.018, 0], [0, 0.5, 0], 0.017, 0.017, 10).s('white', 0x22262a, 0.6).cyl([0, 0.49, 0], [0, 0.515, 0], 0.022, 0.02, 10).s('white', 0x1a1c1e, 0.8).cyl([0, 0.03, 0.015], [0.02, 0.012, 0.13], 0.006, 0.006, 6).cyl([0.02, 0.012, 0.13], [0.0, 0.1, 0.22], 0.006, 0.006, 6).build(), 0.3, zb), tuas = taruh(new Geo().s('white', 0xb8bec4, 0.25, 0.85).cyl([0, -0.32, 0], [0, 0, 0], 0.007, 0.007, 8).s('white', 0x22262a, 0.7).cyl([-0.125, 0, 0], [0.125, 0, 0], 0.015, 0.015, 8).build(), 0.3, zb, 0.56);
    this.ty = tuas.position.y; pompa.visible = tuas.visible = false; this.al = [kotak, pompa, tuas]; this.pm = [pompa, tuas];
  }
  // tubuh pemain; semua ukuran dari telapaknya sendiri, +z menghadap ban
  pose(dt) {
    const u = (this.t0 += dt), G = this.G, kk = G.kk; if (u < TAMBAL) { const a = u * 3.1, w = 0.34 + 0.05 * Math.sin(u * 1.3), g = smooth(1.6, 2.1, u) * smooth(4.4, 3.9, u), r = this.bk.R; // lepas bibir ban, gosok & tekan tambalan, pasang lagi
      const A = [-0.1 + 0.04 * Math.sin(a * 0.7), r + 0.17 + 0.05 * Math.sin(a), 0.47], B = [0.12 - 0.05 * g, r + 0.12 + 0.06 * Math.sin(a + 2) * (1 - g) + 0.05 * g, 0.47 - 0.02 * g], C = [-0.05 + 0.055 * Math.sin(u * 13), r + 0.2, 0.46]; if (this.t0 > this.bn) { this.bn = this.t0 + 0.7 + Math.random() * 0.5; G.audio.langkah(0.13); }
      return { jongkok: 1, L: 0.5, lentur: 0.55, lebar: 0.02, angguk: 0.35 + 0.05 * Math.sin(w * 20), tg: [{ d: 1, p: A.map((q, i) => lerp(q, C[i], g)), el: [-0.8, -0.35, -0.2], f: [0.5, 0.1, 0.8] }, { d: 1, p: B, el: [0.8, -0.35, -0.2], f: [-0.5, 0.1, 0.8] }] }; }
    if (!this.pm[0].visible) { this.pm.forEach((m) => { m.visible = true; }); kk.lebur0(0.6); this.bn = 0; G.toast('Memompa...', '', 2600); }
    const q = u - TAMBAL, f = Math.max(0, q - 0.55) * 1.45, h = 0.5 - 0.5 * Math.cos((f % 1) * 6.2832), y = 0.57 + 0.27 * h * smooth(0.4, 0.8, q); this.pm[1].position.y = this.ty - 0.56 + y; this.kempes = 1 - smooth(0.7, POMPA - 0.4, q); this.rebah(); if (Math.floor(f + 0.5) !== this.fp) { this.fp = Math.floor(f + 0.5); if (f > 0.1) G.audio.pompa?.(); }
    if (q >= POMPA) { kk.kerja = null; kk.lebur0(0.5); this.alat(false); this.f = 'terima'; this.t0 = 0; this.cb?.(); return {}; }
    return { L: 0.62 - 0.32 * h, lentur: 0.42 - 0.12 * h, tekuk: 1.4 - h, angguk: 0.3, kepal: 2, tg: [-1, 1].map((s) => ({ d: 1, p: [s * 0.1, y + 0.045, 0.27], el: [s * 0.75, -0.5, -0.5], f: [s * 0.15, 0.15, 1] })) };
  }
  // ---- tubuh warga ----
  step(dt, d) {
    const G = this.G, p = G.p, o = this.o, n = this.n; this.t += dt; n.v = 0; if (this.f === 'pergi') return; if (this.f === 'terima') { this.t0 += dt; if (this.t0 > 1.9 && (this.aman() || this.t0 > 7)) return this.berangkat(); }
    if (d > 45 && dt && (this.lw = !this.lw)) return; const kp = clamp(wrapPi(Math.atan2(p.x - o.x, p.z - o.z) - o.yaw), -1.25, 1.25), lihat = this.f === 'tambal' ? 0 : d < 13 ? 1 : 0; this.lh += ((lihat ? kp : -0.5) - this.lh) * (1 - Math.exp(-dt * 4)); const sp = this.f === 'terima' || (this.f === 'tunggu' && d < 26 && d > 4 && Math.sin(this.t * 0.9) > 0.1) ? 1 : 0; this.sp += (sp - this.sp) * (1 - Math.exp(-dt * 6)); const w = this.sp * this.sp * (3 - 2 * this.sp), H = this.b.C.R['upperarm01.L'].y;
    const bc = this.f === 'didekati' || (this.f === 'tambal' && Math.sin(this.t * 0.5) > 0) ? 0.6 : 0, S = this.S; this.lk.maju(dt, 0, 0); this.lk.isi(S, o.x, o.z, o.yaw, o.yaw, 0, this.tanah, { L: 0.06, lentur: 0.14, bicara: 0, kpl: [lihat ? 0.05 : 0.42 + 0.02 * Math.sin(this.t * 7) * bc, this.lh, 0] });
    // tangan kiri memegang setang; tangan kanan di sadel, melambai saat memanggil atau berterima kasih
    this.kg.updateMatrixWorld(); const g = this.pg.grip, L = _v.set(g[0], g[1], g[2]).applyMatrix4(this.kg.matrixWorld); S[22] = L.x; S[23] = L.y; S[24] = L.z; S[26] = 1; const sd = v3(0.06, this.pg.sad[1] + 0.01, this.pg.sad[2] + 0.02).applyMatrix4(this.kg.matrixWorld), yw = o.yaw + this.lh * 0.5, c = Math.cos(yw), s = Math.sin(yw), ay = Math.sin(this.t * 9) * 0.1, lb = [-0.36 + ay, H + 0.25, 0.2]; S[19] = lerp(sd.x, o.x + lb[0] * c + lb[2] * s, w); S[20] = lerp(sd.y, o.y + lb[1], w); S[21] = lerp(sd.z, o.z - lb[0] * s + lb[2] * c, w); S[27] += this.lh * 0.25 * w; S[25] = 0; this.kd -= dt; if (this.kd < 0) this.kd = 2.2 + Math.random() * 3; this.ps.kedip = Math.max(0, 1 - Math.abs(this.kd - 0.09) / 0.09); this.ps.rah = lihat ? 0.05 : 0; this.ps.pasang(S);
  }
  // jalan cukup kosong untuk masuk
  aman() { const n = this.n; return !this.G.traffic.near.some((v) => { if (v === n || v.korban || v.v < 1) return false; const dx = v.x - n.x, dz = v.z - n.z, f = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw), l = Math.abs(dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw)); return l < 4 && f < 5 && f > -5 - v.v * 3.2 && Math.cos(v.yaw - this.yaw) > 0; }); }
  // menuntun sepeda ke tepi aspal, naik, lalu jadi pengendara biasa lagi
  berangkat() {
    const n = this.n, k = this.k, tr = this.G.traffic; this.f = 'pergi'; this.kempes = 0; this.rebah(); const e = n.e; n.s = clamp(n.s + n.dir * 2.6, 2, e.len - 2); n.sh = n.off - Math.min(e.t.hw - 0.45, Math.max(n.off, e.t.hw - 0.75)); n.want = 0; tr.place(n, 0, true); n.nx = n.turn = null; k.p1 = v3(n.x, n.y, n.z); k.q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan(n.gr || 0), n.yaw, 0, 'YXZ')); k.t = 0; n.diam = 0.3; const bg = new Bangun(this.b, null, { ...this.pg, g: this.kg, dari: this.S, tegak: 1, tuntun: 1, akhir: { x: n.x, y: n.y, z: n.z, yaw: n.yaw, pitch: -Math.atan(n.gr || 0) }, tanah: this.tanah }); bg.lk = this.lk; k.org[0].bg = bg; k.fase = 'angkat';
  }
}
