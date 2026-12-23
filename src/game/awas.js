// Peringatan lubang: tanda belah ketupat muncul di atas lubang yang ada di jalur pemain, terlihat menembus badan pesepeda, cukup awal untuk menghindar.
import * as THREE from 'three';
import { clamp, damp } from '../core/util.js';
export class Awas {
  constructor(G) {
    this.G = G; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.rotate(Math.PI / 4); const kot = (s, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(-s, -s, s * 2, s * 2, r); x.fill(); }; kot(43, 11, '#15171a'); kot(39, 9, '#f6c21a'); kot(34, 7, '#15171a'); kot(31, 6, '#f6c21a'); x.rotate(-Math.PI / 4);
    // jalan yang amblas di tengah
    x.strokeStyle = '#15171a'; x.lineWidth = 8; x.lineCap = 'butt'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-34, -2); x.lineTo(-17, -2); x.quadraticCurveTo(-13, 17, 0, 17); x.quadraticCurveTo(13, 17, 17, -2); x.lineTo(34, -2); x.stroke(); x.fillStyle = '#15171a'; x.beginPath(); x.moveTo(-9, -24); x.lineTo(9, -24); x.lineTo(0, -8); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, opacity: 0, toneMapped: false, fog: false })); this.s.renderOrder = 30; this.s.visible = false; G.sc.add(this.s); this.k = 0; this.h = null; this.dg = new WeakMap();
  }
  // lubang terdekat di lorong selebar sepeda sepanjang arah gerak; jaraknya mengikuti laju, sekitar tiga detik ke depan
  cari() { const p = this.G.p, sx = Math.sin(p.yaw), sz = Math.cos(p.yaw), jauh = clamp(p.v * 3.2, 9, 38); let b = null, bd = jauh; for (const h of p.hol || []) { const dx = h.x - p.x, dz = h.z - p.z, a = dx * sx + dz * sz, l = Math.abs(dx * sz - dz * sx); if (a > 0.4 && a < bd && l < 0.42 * h.s + 0.38 + a * 0.012) { bd = a; b = h; } } this.a = bd; return b; }
  step(dt) {
    const G = this.G, p = G.p, on = G.S.set.awas !== 0 && !G.kk.on && p.crash <= 0 && p.v > 2 && !p.air && !G.pembuka.on, h = on ? this.cari() : null; if (h && h !== this.h) { this.h = h; const w = G.now; if (!(w - (this.dg.get(h) || -99) < 8)) { this.dg.set(h, w); G.audio.blip(740, 0.07, 0.05, 'triangle', 620); G.audio.blip(740, 0.07, 0.05, 'triangle', 620, 0.13); } }
    this.k = damp(this.k, h ? 1 : 0, h ? 14 : 9, dt); if (!h && this.k < 0.03) { this.s.visible = false; this.h = null; return; } if (!this.h) return; const q = this.h, c = G.cam, d = Math.hypot(q.x - c.position.x, q.y - c.position.y, q.z - c.position.z), u = Math.max(0.42, d * 0.062 * Math.tan(c.fov * 0.00873) / 0.55) * (0.94 + 0.08 * Math.sin(G.now * 9)) * (0.6 + 0.4 * this.k); this.s.visible = true; this.s.material.opacity = this.k; this.s.scale.set(u, u, 1); this.s.position.set(q.x, q.y + 0.55 + u * 0.55, q.z);
  }
}
