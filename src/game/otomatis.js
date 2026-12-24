// Tangan otomatis untuk pekerjaan di sepeda: menekan, menahan, dan menggeser seperti pemain. Dipakai tombol Otomatis di panel servis,
// dan montir bengkel, supaya montir mengerjakan sepeda dengan gerakan yang sama persis dengan pemain.
import { clamp } from '../core/util.js';
export function otomatis(k, dt) {
  const t = (k.tO += dt), J = k.j, tk = (v) => k.tekan(v);
  if (J === 'ketuk') { if (t > 0.42) { k.tO = 0; k.kt = 1; } } else if (J === 'bidik') { if (k.z && t > 0.6 && k.v >= k.z[0] + 0.01 && k.v <= k.z[1]) { k.tO = 0; k.kt = 1; } } else if (J === 'tahan') tk(1); else if (J === 'zona') { if (k.z) tk(k.v < (k.z[0] + k.z[1]) / 2 ? 1 : 0); }
  else if (J === 'geser') { const s = k.sas ?? 1, d = s - k.gx; tk(1); k.gx += clamp(d, -dt * 0.55, dt * 0.55); k.knop(); if (Math.abs(d) < 0.004) { if (t > 0.35) tk(0); } else k.tO = 0; } else if (J === 'gosok') k.gosok(Math.sin(t * 13) - (k.gs || 0)); else if (J === 'pompa') { tk(t % 0.8 < 0.38 ? 1 : 0); if (k.z && k.v > k.z[0] + 0.02) { tk(0); k.sl = 1; } }
}
// pengganti panel servis untuk montir: tanpa tampilan di layar
export class TanganMontir {
  constructor(L) { this.L = L; this.oto = 1; this.lz = 1; this.Q = []; this.q = { usai: {} }; this.ke(0); }
  ke(i) { const L = this.L[i]; this.i = i; this.j = L.j; this.tk = this.kt = this.lp = this.gd = this.gs = this.sl = this.tO = this.v = 0; this.gx = L.x0 ?? 0; this.z = null; this.sas = undefined; }
  tekan(v) { if (v && !this.tk) this.kt = Math.min(2, this.kt + 1); if (!v && this.tk) this.lp = 1; this.tk = v; }
  gosok(d) { const a = clamp(this.gs + d, -1, 1); this.gd += Math.abs(a - this.gs); this.gs = a; }
  ketuk() { if (!this.kt) return false; this.kt--; return true; } lepas() { const v = this.lp; this.lp = 0; return !!v; } gerak() { const v = this.gd; this.gd = 0; return v; } selesai() { const v = this.sl; this.sl = 0; return !!v; }
  zona(a, b) { return (this.z = [a, Math.min(0.98, b)]); } isi(v) { this.v = v; } nilai(q) { this.Q.push(q); } ket() {} knop() {}
  step(dt) { otomatis(this, dt); }
}
