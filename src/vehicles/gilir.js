// Jalan tertutup sebagian (kecelakaan, dahan patah): kendaraan melambat, menggeser ke celah yang tersisa, dan kalau celahnya
// memakan jalur lawan, kedua arah lewat bergantian seperti diatur warga.
import { V } from './models.js';
import { clamp } from '../core/util.js';
const DPN = 11, LWN = 21; // jarak garis tunggu dari penghalang: arah yang tertutup, dan arah lawan
export const Gilir = {
  // o: { e, s, dir: arah yang tertutup, lt: letak penghalang dari tengah jalan (ke kiri arah itu), hl: setengah lebarnya, v: laju lewat }
  tutupJalan(o) { this.pr = o ? { ...o, g: 1, t: 0, ck: 0, silang: o.lt - o.hl - 2.2 < 0.12 } : null; },
  // letak menyamping yang aman di samping penghalang, dan apakah harus memakai jalur lawan
  celah(v, m) { const q = this.pr, L = Math.max(-(q.e.t.hw - m.W / 2 - 0.15), Math.min(v.off, q.lt - q.hl - m.W / 2 - (m.motor ? 0.35 : 0.45))); return { sh: v.off - L, silang: L - m.W / 2 < 0.12 }; },
  gilirStep(dt) {
    const q = this.pr; q.t += dt; if ((q.ck -= dt) > 0) return; q.ck = 0.25; let nA = 0, nB = 0, iA = 0, iB = 0, pA = 0, pB = 0; for (const v of this.list) { if (v.e !== q.e || v.turn || v.korban || v.jauh) continue; const m = V[v.t], f = (v.s - q.s) * v.dir, a = v.dir === q.dir; if (f > 1 && f < 14 && v.v < 0.9) a ? pA++ : pB++; if (a) { if (!this.celah(v, m).silang && v.sh < v.off - m.W / 2) continue; if (f > -DPN + 1.5 && f < 5 + m.L) iA++; else if (f <= 0 && f > -42) nA++; } else if (f > -LWN + 1.5 && f < 4 + m.L) iB++; else if (f <= 0 && f > -46) nB++; }
    q.iA = iA; q.iB = iB; q.pA = pA; q.pB = pB; const ada = q.g > 0 ? nA + iA : nB + iB, lain = q.g > 0 ? nB : nA; if (lain && (q.t > 11 || (!ada && q.t > 1.5))) { q.g = -q.g; q.t = 0; }
  },
  // garis tunggu dan laju; dipanggil untuk tiap kendaraan di ruas itu
  gilirLaju(v, m, w, lip, hal, turunKe) {
    const q = this.pr, f = (v.s - q.s) * v.dir, a = v.dir === q.dir; if (f > 6 + m.L || f < -60) return; if (f < 1) turunKe(q.v, Math.max(0, -f - 6)); const r = a ? this.celah(v, m) : null; if (a ? !r.silang : !(q.g > 0 || q.iA)) return; const gr = a ? DPN : LWN; if (f > -gr + 1.5) return; if (a ? q.g < 0 || q.iB || q.pA : 1) hal.push({ g: Math.max(0.05, -f - gr - lip + w.s0 + 0.6), v: 0, lampu: 1 });
  },
  // posisi menyamping di dekat penghalang; true = sudah diurus di sini
  gilirLajur(v, m, S) {
    const q = this.pr; if (!q || q.e !== v.e) return false; const f = (v.s - q.s) * v.dir; if (v.dir !== q.dir) { if (f > 5 + m.L || f < -55) return false; if (q.silang) { v.want = 0; v.slip = 0; return true; } return false; } // arah lawan: antre di jalurnya sendiri, tidak menyelip ke tengah
    if (f > 3 + m.L * 0.8 || f < -(16 + v.v * 1.6)) return false; const r = this.celah(v, m); if (r.silang && (f < -DPN - 1 || f < -DPN + 1.5 && (q.g < 0 || q.iB || q.pA))) { v.want = clamp(v.want, 0, 0.25); v.slip = 0; return true; }
    // yang di depan belum sempat bergeser: jangan menyerobot
    if (f < -4 && S.some((o) => o.f > (m.L + o.L) / 2 + 0.8 && o.f < 14 && o.rel > 0.5 && o.o.t && o.o.e === q.e && !(o.o.stop > 0) && !o.o.korban && (o.o.s - q.s) * q.dir < 1 && this.celah(o.o, V[o.o.t]).sh - o.o.sh > 0.4)) { v.want = clamp(v.sh, 0, Math.max(0, r.sh)); return true; }
    if (r.sh < v.sh - 0.05 && S.some((o) => Math.abs(o.l + r.sh - v.sh) < (m.W + o.W) / 2 + 0.15 && Math.abs(o.f) < (m.L + o.L) / 2 + 0.5)) return true; v.want = Math.max(0, r.sh); v.slip = Math.max(v.slip || 0, 0.6); v.sal = this.oR; if (v.mc > 2.5 && v.want - v.sh > 0.15) v.gsT = this.time + 0.7; return true; // telanjur mepet: beringsut ke samping
  },
};
