// Kegiatan yang sedang dikerjakan pemain dengan tubuhnya (mancing, domino, menarik pukat, main layangan). Hanya satu pada satu waktu: G.akt.
// Dasar ini mengurus hal yang sama untuk semuanya: menyembunyikan panel gowes, kamera, tombol utama, dan berhenti dengan rapi.
import * as THREE from 'three';
import { damp, smooth } from '../core/util.js';
export class Aktif {
  constructor(G) { this.G = G; this.tk = 0; this.kt = 0; this.t = 0; this.ap = 0; }
  // o: { x, z, yaw } tempat berdiri
  pasang(o) { const G = this.G, k = G.kk, p = G.p; G.akt = this; G.hud.kunci(false); G.hud.el.classList.add('foto'); G.hud.in.jx = G.hud.in.jy = 0; if (o) { p.x = o.x; p.z = o.z; p.y = p.gy = k.tanah(o.x, o.z); k.yaw = p.yaw = o.yaw; } k.v = p.v = 0; k.kerja = (d) => this.badan(d) || {}; k.lebur0(0.45); this.K = null; G.ponsel.on && G.ponsel.tutup(); G.aT = 0; }
  lepas() { const G = this.G, k = G.kk; if (G.akt !== this) return; G.akt = null; G.hud.el.classList.remove('foto'); if (k.on) { k.kerja = null; k.lebur0(0.45); k.cy = k.yaw; } Object.assign(G.ck, { snap: 1, tr: 1, tp: G.cam.position.clone(), tq: G.cam.quaternion.clone() }); G.cam.clearViewOffset(); G.aT = 0.3; this.tutup?.(); }
  henti() { this.lepas(); }
  // tombol utama (layar, spasi, tombol A)
  // berubah tiap kali pemain menekan sesuatu: dipakai supaya yang asyik main tidak dianggap diam saat online
  get tT0() { return this.nT || 0; }
  tekan(v) { this.nT = (this.nT || 0) + 1; if (v && !this.tk) { this.kt = Math.min(2, this.kt + 1); this.tT = 0; } if (!v && this.tk) this.lp = 1; this.tk = v ? 1 : 0; }
  ketuk() { if (!this.kt) return false; this.kt--; return true; }
  terlepas() { const v = this.lp; this.lp = 0; return !!v; }
  // kamera menuju (P, T) dengan halus. laju = kecepatan menyusul
  bidikan(dt, c, P, T, fov, laju = 3) { const G = this.G; if (!this.K) { this.K = c.position.clone(); this.T = c.position.clone().addScaledVector(c.getWorldDirection(new THREE.Vector3()), 4); this.kw = 0; } this.kw = Math.min(1, this.kw + dt / 0.8); const a = 1 - Math.exp(-dt * laju * (0.5 + smooth(0, 1, this.kw))); this.K.lerp(P, a); this.T.lerp(T, a); c.position.copy(this.K); c.position.y = Math.max(c.position.y, G.terr.h(c.position.x, c.position.z) + 0.3); c.lookAt(this.T); c.fov = damp(c.fov, fov, 4, dt); c.near = 0.08; const k = smooth(0, 1, this.kw), W = innerWidth, H = innerHeight, g = G.pot ? this.geserP || [0, 0] : this.geserL || [0, 0]; if (g[0] || g[1]) c.setViewOffset(W, H, g[0] * k * W, g[1] * k * H, W, H); else c.clearViewOffset(); c.updateProjectionMatrix(); G.rider.fp(false); }
}
