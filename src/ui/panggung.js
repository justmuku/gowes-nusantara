// Panggung lemari: pemain berdiri santai tanpa sepeda, kamera mendekat ke bagian yang sedang diatur. Geseran jari tetap bisa memutar.
import { Vector3 } from 'three';
import { Langkah, NS } from '../orang/langkah.js';
import { Bangun } from '../orang/bangun.js';
import { clamp, damp, wrapPi } from '../core/util.js';
// tinggi pusat (bagian dari tinggi kepala), jarak rebah, jarak tegak, sudut (0 = depan), ketinggian kamera
const BIDIK = { utuh: [0.53, 3.1, 6.1, 0.5, 0.06], atas: [0.77, 1.75, 2.75, 0.35, 0.06], punggung: [0.77, 1.75, 2.75, Math.PI, 0.08], tas: [0.68, 2.0, 3.1, 2.45, 0.12], samping: [0.77, 1.75, 2.75, 1.45, 0.06], kepala: [1.02, 0.98, 1.5, 0.45, 0.04], wajah: [1.005, 0.7, 1.1, 0.14, 0.02], tengkuk: [1.02, 0.98, 1.5, 2.5, 0.08], bawah: [0.34, 1.95, 3, 0.45, 0.1], pinggir: [0.4, 1.95, 3, 1.05, 0.1], kaki: [0.08, 1.15, 1.8, 0.7, 0.28], tangan: [0.52, 1.1, 1.75, 1.2, 0.12] };
export class Panggung {
  constructor(G) { this.G = G; this.S = new Float32Array(NS); this.b = 'utuh'; this.kd = 2; this.v = new Vector3(); }
  get on() { const G = this.G; return G.studioOn && G.ui?.isOpen && G.ui.tab === 'karakter' && !G.rag?.on; }
  // arahkan kamera ke satu bagian badan
  bidik(b) { if (!BIDIK[b] || (b === this.b && this.hidup)) return; this.b = b; this.tuju = BIDIK[b][3]; this.el = BIDIK[b][4]; }
  // selama memilih rambut, topi dan kerudungnya dilepas dulu supaya rambutnya terlihat
  lepasTopi(mau) { if (!!mau === !!this.tanpa) return; this.tanpa = mau ? 1 : 0; this.G.gantiGaya(this.G.ui.coba || this.G.S.gaya); }
  pose(dt) {
    const G = this.G, R = G.rider, S = this.S; { const g = G.ui.coba || G.S.gaya; this.lepasTopi(G.ui.lm2?.b === 'rambut' && (g.kepala !== 'polos' || g.kerudung)); } if (this.R !== R || !this.hidup) { this.R = R; this.lk = new Langkah(R.C); this.P = new Bangun.Pasang(); R.g.position.set(0, 0, 0); R.g.quaternion.identity(); if (!this.hidup) { this.hidup = 1; this.tuju = null; this.el = null; G.orb = BIDIK[this.b][3]; G.orbP = BIDIK[this.b][4]; this.k = null; } }
    const d = Math.min(dt, 0.05); this.lk.tempuh(d, 0, 0, 0); this.lk.isi(S, 0, 0, 0, 0, 0, () => 0, {}); this.kd -= dt; if (this.kd < 0) this.kd = 2.2 + Math.random() * 3; Object.assign(this.P, { R, dt: d, kedip: Math.max(0, 1 - Math.abs(this.kd - 0.09) / 0.09), rah: 0 }); R.g.visible = true; G.bk.root.visible = false; if (R.tasM) R.tasM.visible = false; this.kaca(R, this.b !== 'wajah'); this.P.pasang(S);
  }
  // kacamata dilepas sebentar selama wajahnya diatur
  kaca(R, v) { for (const o of R.kep.children) if (o.name === 'kacamata') o.visible = v; }
  pergi() { if (!this.hidup) return; this.hidup = 0; const G = this.G; this.lepasTopi(0); this.kaca(G.rider, true); G.bk.root.visible = true; if (G.rider.tasM) G.rider.tasM.visible = true; G.rider.key = null; G.orbP = 0.16; }
  // malam hari: satu lampu lembut dari samping kamera supaya wajah, badan, dan warna bajunya tetap terlihat jelas
  lampu(L, nt) {
    if (!this.on || nt < 0.02) { if (this.lp) { this.lp = 0; L.color.setHex(0xffe8c0); } return; } const G = this.G, c = G.cam.position, p = G.p, a = Math.atan2(c.x - p.x, c.z - p.z) + 0.55, y = G.pl.position.y; this.lp = 1; L.color.setHex(0xfff1e0); L.intensity = nt * 13; L.position.set(p.x + Math.sin(a) * 3.1, y + 2.5, p.z + Math.cos(a) * 3.1); L.target.position.set(p.x, y + 1.02, p.z); L.target.updateMatrixWorld();
  }
  kamera(dt, c) {
    const G = this.G, p = G.p, B = BIDIK[this.b], pot = G.pot, T = (this.G.rider.C.R.head.y + 0.05) * (this.G.rider.tg || 1), k = (this.k ||= { h: B[0] * T, r: pot ? B[2] : B[1] }); if (G.ui.drag || (this.lO !== undefined && Math.abs(G.orb - this.lO) > 1e-4)) this.tuju = this.el = null;
    if (this.tuju != null) { const s = wrapPi(this.tuju - G.orb); G.orb += s * (1 - Math.exp(-6 * dt)); if (Math.abs(s) < 0.004) this.tuju = null; } if (this.el != null) G.orbP = damp(G.orbP ?? 0.1, this.el, 6, dt); this.lO = G.orb;
    const dk = B[0] > 1 ? 1 : 0, H = dk && this.R ? this.R.g.localToWorld(this.v.copy(this.R.head.position)) : null; k.dx = damp(k.dx || 0, H ? H.x - p.x : 0, H ? 5 : 7, dt); k.dz = damp(k.dz || 0, H ? H.z - p.z : 0, H ? 5 : 7, dt); /* bidikan kepala mengikuti kepalanya, bukan titik kakinya */
    k.h = damp(k.h, B[0] * T, 7, dt); k.r = damp(k.r, pot ? B[2] : B[1], 7, dt); const el = clamp(G.orbP ?? 0.1, -0.12, 0.9), a = p.yaw + G.orb, y0 = G.pl.position.y; G.pl.rotation.x = 0; c.position.set(p.x + k.dx + Math.sin(a) * Math.cos(el) * k.r, y0 + k.h + Math.sin(el) * k.r, p.z + k.dz + Math.cos(a) * Math.cos(el) * k.r); c.position.y = Math.max(c.position.y, G.terr.h(c.position.x, c.position.z) + 0.12); c.lookAt(p.x + k.dx, y0 + k.h, p.z + k.dz); c.fov = 42; c.updateProjectionMatrix(); G.rider.fp(false);
  }
}
