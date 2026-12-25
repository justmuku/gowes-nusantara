// Balon ucapan di atas kepala orang saat panel biasa disembunyikan (menarik pukat, adu layangan). o = { x, y, z } atau Tokoh
import * as THREE from 'three';
import { clamp } from '../core/util.js';
const v = new THREE.Vector3();
export class Balon {
  constructor(root) { this.L = []; this.d = document.createElement('div'); this.d.className = 'balon'; root.append(this.d); }
  ucap(o, s, lama = 0, atas = 1.95) { this.L = this.L.filter((b) => { if (b.o !== o) return true; b.e.remove(); return false; }); const e = document.createElement('div'); e.className = 'ucap'; e.textContent = s; this.d.append(e); this.L.push({ o, e, t: 0, T: lama || 1.8 + s.length * 0.05, h: atas }); if (this.L.length > 3) this.L.shift().e.remove(); }
  langkah(dt, c) { const W = innerWidth, H = innerHeight; for (const b of [...this.L]) { b.t += dt; if (b.t > b.T) { b.e.remove(); this.L.splice(this.L.indexOf(b), 1); continue; } v.set(b.o.x, b.o.y + b.h, b.o.z).project(c); b.w ||= b.e.offsetWidth; const x = clamp((v.x * 0.5 + 0.5) * W, b.w / 2 + 8, W - b.w / 2 - 8), y = clamp((0.5 - v.y * 0.5) * H, 46, H - 60); b.e.style.opacity = v.z < 1 ? Math.min(1, b.t * 6, (b.T - b.t) * 5) : 0; b.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }
  bersih() { for (const b of this.L) b.e.remove(); this.L = []; }
}
