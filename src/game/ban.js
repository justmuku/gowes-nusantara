// Pesepeda yang bannya bocor di tepi jalan: menunggu di samping sepedanya, dibantu menambal, lalu menuntun sepeda ke jalan dan gowes lagi.
import * as THREE from 'three';
import { V } from '../vehicles/models.js';
import { buatKend, buatOrang, pegangan } from '../vehicles/korban.js';
import { Bangun } from '../orang/bangun.js';
import { Langkah, NS } from '../orang/langkah.js';
import { Tambal, MUNDUR, LANGKAH_BAN } from './tambal.js';
import { SPD } from '../vehicles/pesepeda.js';
import { diStang, diSadel } from '../orang/tuntun.js';
import { lerp, wrapPi, clamp } from '../core/util.js';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), _v = v3();
// siapa yang mogok: jenis sepeda apa saja yang sudah dimuat. Anak sekolah hanya siang hari
export const pengendara = (tr, e) => ['goweser', 'petani', 'anaksd', ...Object.keys(SPD)].filter((t) => V[t] && !(t === 'anaksd' && tr.malam) && !(V[t].aspal && e.t.id > 2));
const acakPengendara = (tr, e) => { const L = pengendara(tr, e); return L[Math.floor(Math.random() * L.length)]; };
export class Bocor {
  // T: { e, s, dir }, o: jarak tepi parkir dari tengah jalan, K: { t: jenis pengendara, ... } keterangan kerusakannya (mogok.js)
  constructor(G, T, o, K = null) {
    this.G = G; this.K = K; const tr = G.traffic, t = K?.t || acakPengendara(tr, T.e), m = V[t], n = (this.n = tr.baru(t, T.e, T.s)); n.dir = T.dir; n.off = tr.lane(T.e, n); n.sh = n.off - o; n.v = 0; tr.place(n, 0, true); this.tanah = (x, z) => G.kk.tanah(x, z); n.y = this.tanah(n.x, n.z);
    const q = buatKend(m, n.tint, tr.kb.mat), g = (this.kg = new THREE.Group()); g.rotation.order = 'YXZ'; g.add(q.mesh); g.position.set(n.x, n.y, n.z); this.bk = q.bike; this.pg = pegangan(m, q.bike); G.sc.add(g); const { b, m: bm } = buatOrang(m.opsi[n.op % m.opsi.length].org[0], n.tint, tr.kb.mat); G.sc.add(b.g); this.b = b; this.yaw = n.yaw; this.x = n.x; this.z = n.z; this.kempes = K ? 0 : 1; this.rebah(); this.siapkan?.(q);
    this.k = { ent: n, v: m, t: 0, fase: 'acak', org: [{ b, o: m.opsi[n.op % m.opsi.length].org[0], m: bm }], ped: false, kg: g, mesh: q.mesh, bike: q.bike }; n.korban = this.k; tr.list.push(n); tr.kb.list.push(this.k);
    const d = this.lokal(0.47, this.zo ?? 0.24); this.o = { x: d.x, z: d.z, yaw: n.yaw - Math.PI / 2, y: this.tanah(d.x, d.z) }; this.lk = new Langkah(b.C); this.S = new Float32Array(NS); this.ps = new Bangun.Pasang(); this.ps.R = b; this.t = Math.random() * 9; this.lh = 0; this.sp = 0; this.f = 'tunggu'; this.kd = 2; this.step(0, 99);
  }
  // titik di ruang sepeda (+x = kiri, sisi luar jalan) -> dunia
  lokal(x, z) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return { x: this.x + x * c + z * s, z: this.z - x * s + z * c }; }
  // ban belakang kempes: ekor sepeda turun sedikit, bertumpu di as depan
  rebah() { const h = 0.024 * this.kempes, L = this.bk.fa.z - this.bk.ra.z, a = Math.asin(h / L); this.kg.rotation.set(-a, this.yaw, -0.045); this.kg.position.y = this.n.y - Math.sin(a) * this.bk.fa.z; }
  get hidup() { return this.G.traffic.kb.list.includes(this.k); }
  // pemain (bersepeda) menabrak: kembalikan jadi pengendara biasa, tabrakan diurus lalu lintas
  lepas() { const kb = this.G.traffic.kb; if (this.hidup) { kb.list.splice(kb.list.indexOf(this.k), 1); kb.lepas(this.k); } this.alat(); }
  hapus() { if (this.hidup) this.n.mati = 1; this.lepas(); }
  // ---- pemain membantu: jalan ke samping ban belakang, menambal, lalu memompa ----
  bantu(selesai) {
    const G = this.G, kk = G.kk, p = G.p, zb = this.bk.ra.z - MUNDUR, a = this.lokal(0.6, zb), c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = p.x - this.x, dz = p.z - this.z, lx = dx * c - dz * s, lz = dx * s + dz * c, jl = []; if (lx < 0.4 && lz > zb - 0.5) { const w = Math.min(lx, -0.62); if (lz > zb - 0.2 && lx > -0.55) jl.push(this.lokal(w, lz)); jl.push(this.lokal(w, zb - 0.95), this.lokal(0.45, zb - 0.95)); } else if (lz > 0.1) jl.push(this.lokal(1.25, 0.3), this.lokal(1.1, zb)); jl.push(a);
    this.f = 'didekati'; this.cb = selesai; kk.dekati(jl, this.yaw - Math.PI / 2, () => { this.f = 'tambal'; const q = (this.al = new Tambal(G, { obj: this.kg, bk: this.bk, x: p.x, z: p.z, yaw: kk.yaw, tanah: this.tanah, k: G.srv, ban: 'umum' })); G.srv.mulai({ judul: 'Tambal ban', L: LANGKAH_BAN, kam: (v) => q.kam(v), henti: () => { kk.kerja = null; kk.lebur0(0.5); this.alat(); this.kempes = 1; this.rebah(); this.f = 'tunggu'; } }); kk.kerja = (dt) => { const d = q.pose(dt); if (this.kempes !== q.kempes) { this.kempes = q.kempes; this.rebah(); } if (d) return d; const n = G.srv.hasil(), rapi = !G.srv.oto && n > 0.88; G.srv.tutup(); kk.kerja = null; kk.lebur0(0.5); this.alat(); this.kempes = 0; this.rebah(); this.f = 'terima'; this.t0 = 0; this.cb?.(n, rapi); return {}; }; kk.lebur0(0.55); }, () => { this.f = 'tunggu'; });
  }
  alat() { this.al?.buang(); this.al = null; }
  // ---- tubuh warga ----
  step(dt, d) {
    const G = this.G, p = G.p, o = this.o, n = this.n; this.t += dt; n.v = 0; if (this.f === 'pergi') return; if (this.f === 'terima') { this.t0 += dt; if (this.t0 > 1.9 && (this.aman() || this.t0 > 7)) return this.berangkat(); }
    if (d > 45 && dt && (this.lw = !this.lw)) return; const kp = clamp(wrapPi(Math.atan2(p.x - o.x, p.z - o.z) - o.yaw), -1.25, 1.25), lihat = this.f === 'tambal' ? 0 : d < 13 ? 1 : 0; this.lh += ((lihat ? kp : this.arahL ?? -0.5) - this.lh) * (1 - Math.exp(-dt * 4)); const sp = this.f === 'terima' || (this.f === 'tunggu' && d < 26 && d > 4 && Math.sin(this.t * 0.9) > 0.1) ? 1 : 0; this.sp += (sp - this.sp) * (1 - Math.exp(-dt * 6)); const w = this.sp * this.sp * (3 - 2 * this.sp), H = this.b.C.R['upperarm01.L'].y;
    const bc = this.f === 'didekati' || (this.f === 'tambal' && Math.sin(this.t * 0.5) > 0) ? 0.6 : 0, S = this.S; this.lk.maju(dt, 0, 0); this.lk.isi(S, o.x, o.z, o.yaw, o.yaw, 0, this.tanah, { L: 0.06, lentur: 0.14, bicara: this.bcr > 0 ? 1 : 0, kpl: [lihat ? 0.05 : 0.42 + 0.02 * Math.sin(this.t * 7) * bc, this.lh, 0] });
    // tangan kiri memegang setang; tangan kanan di sadel, melambai saat memanggil atau berterima kasih
    const kiri = this.satu && [S[22], S[23], S[24]]; this.kg.updateMatrixWorld(); const g = this.pg.grip, L = _v.set(g[0], g[1], g[2]).applyMatrix4(this.kg.matrixWorld); S[22] = L.x; S[23] = L.y; S[24] = L.z; S[26] = 1; if (this.satu) { S.set(kiri, 22); S[26] = 0; } const sd = v3(0.06, this.pg.sad[1] + 0.01, this.pg.sad[2] + 0.02).applyMatrix4(this.kg.matrixWorld), yw = o.yaw + this.lh * 0.5, c = Math.cos(yw), s = Math.sin(yw), ay = Math.sin(this.t * 9) * 0.1, lb = [-0.36 + ay, H + 0.25, 0.2]; S[19] = lerp(sd.x, o.x + lb[0] * c + lb[2] * s, w); S[20] = lerp(sd.y, o.y + lb[1], w); S[21] = lerp(sd.z, o.z - lb[0] * s + lb[2] * c, w); S[27] += this.lh * 0.25 * w; S[25] = 0; this.kd -= dt; if (this.kd < 0) this.kd = 2.2 + Math.random() * 3; this.ps.kedip = Math.max(0, 1 - Math.abs(this.kd - 0.09) / 0.09); this.ps.rah = lihat ? 0.05 : 0; { const B = this.pg.b, M = this.kg.matrixWorld; this.ps.dt = dt; this.ps.tn = B ? [w < 0.25 ? diSadel(M, B, 1, { sadel: 1, lama: 0.4 }) : null, this.satu ? null : diStang(M, B, 1, { R: this.b, lama: 0.4 })] : null; } this.ps.pasang(S);
  }
  // jalan cukup kosong untuk masuk
  aman() { const n = this.n; return !this.G.traffic.near.some((v) => { if (v === n || v.korban || v.v < 1) return false; const dx = v.x - n.x, dz = v.z - n.z, f = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw), l = Math.abs(dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw)); return l < 4 && f < 5 && f > -5 - v.v * 3.2 && Math.cos(v.yaw - this.yaw) > 0; }); }
  // menuntun sepeda ke tepi aspal, naik, lalu jadi pengendara biasa lagi
  berangkat() {
    const n = this.n, k = this.k, tr = this.G.traffic; this.f = 'pergi'; this.kempes = 0; this.rebah(); const e = n.e; n.s = clamp(n.s + n.dir * 2.6, 2, e.len - 2); n.sh = n.off - Math.min(e.t.hw - 0.45, Math.max(n.off, e.t.hw - 0.75)); n.want = 0; tr.place(n, 0, true); n.nx = n.turn = null; k.p1 = v3(n.x, n.y, n.z); k.q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan(n.gr || 0), n.yaw, 0, 'YXZ')); k.t = 0; n.diam = 0.3; const bg = new Bangun(this.b, null, { ...this.pg, g: this.kg, dari: this.S, tegak: 1, tuntun: 1, akhir: { x: n.x, y: n.y, z: n.z, yaw: n.yaw, pitch: -Math.atan(n.gr || 0) }, tanah: this.tanah }); bg.lk = this.lk; k.org[0].bg = bg; k.fase = 'angkat';
  }
}
