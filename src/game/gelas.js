// Adu layangan antar pemain (gelas = benang gelasan). Dua kali menang, selesai.
// Aturan gesekannya sama untuk kedua pemain: benang yang bergerak lebih cepat memotong yang lebih lambat, dan makin berlawanan arahnya makin tajam.
// Tiap ganti antara menarik dan mengulur, benang sempat diam, melaju, lalu melambat lagi. Jadi yang menang adalah yang bergantian di saat yang pas.
// Supaya adil walau sinyalnya berbeda, tiap HP hanya memutuskan nasib benangnya sendiri, dengan gerak lawan yang ia terima. Kalau dua-duanya putus, yang jamnya lebih dulu yang kalah.
import { tirai } from '../ui/tirai.js';
import { clamp, damp, lerp, smooth } from '../core/util.js';
const ANGIN = 0.95, K = 0.16, DASAR = 0.012, S = Math.sin, C = Math.cos, R = Math.random, MENANG = 2;
export const laju = (u) => (u < 0.2 ? 0 : u < 0.5 ? smooth(0.2, 0.5, u) : u < 1.45 ? 1 : lerp(1, 0.22, smooth(1.45, 2.5, u)));
export class Gelas {
  constructor(M) { this.M = M; this.G = M.G; }
  get A() { return this.G.adu; }
  get waktu() { return this.A.r?.waktu() ?? Date.now(); }
  get kini() { return this.waktu - this.t0; }
  mulai(s) {
    const G = this.G, A = this.A, M = this.M; this.s = s; this.lawan = s.P.find((i) => i !== A.id); const n = s.P.indexOf(A.id), sg = n ? 1 : -1, k = [C(ANGIN), -S(ANGIN)], at = (e) => ({ x: s.sp.x + k[0] * 2.3 * e, z: s.sp.z + k[1] * 2.3 * e }), a = at(sg), b = at(-sg);
    tirai('Menyiapkan layangan…', () => { if (A.s !== s) return; if (Math.hypot(G.p.x - a.x, G.p.z - a.z) > 14 || !G.kk.on) A.berdiri(a.x, a.z, ANGIN, { yaw: ANGIN }); if (!G.bareng.T.get(this.lawan)) return A.usai(); this.awal(s); M.mulai({ ...b, y: G.kk.tanah(b.x, b.z), t: 'g_layang' }, this, { ...a, s: sg, d: 4.6 }); if (G.akt !== M) A.usai(); }, 380);
  }
  awal(s) { this.s = s; this.t0 = s.mulai; this.r = 0; this.skor = [0, 0]; this.sls = 0; this.siapkan(); }
  siapkan() { this.diam = 0; this.kT = 0; this.at0 = 9; this.put = null; for (const o of [this.M.P, this.M.L]) if (o) o.tu = 0; }
  ulang(s) { this.awal(s); this.M.ronde(2); }
  // tombol ditekan atau dilepas: benang berganti arah
  ganti() { const M = this.M; if (M.f !== 'adu') return; M.P.tu = 0; M.P.md = M.tk ? 1 : 0; this.kirim(); }
  kirim() { const P = this.M.P; this.kT = 0.8; this.at0 = P.at; this.A.r?.kirim('adl', { r: this.r, at: Math.round(P.at * 1000) / 1000, md: P.md, tu: Math.round((P.tu || 0) * 1000), kt: Math.round(P.kt * 1000) / 1000 }, this.lawan); }
  kabar(d, id) {
    const M = this.M, L = M.L; if (id !== this.lawan || !L || ![d.r, d.at, d.tu, d.kt].every((v) => typeof v === 'number' && isFinite(v))) return; if (d.r > this.r && M.f === 'adu') return this.putus(L, this.waktu); if (d.r !== this.r) return;
    L.at = clamp(d.at, -0.5, 0.5); L.md = d.md && M.f === 'adu' ? 1 : 0; L.tu = clamp(d.tu / 1000 + Math.min(0.25, (this.A.r?.rtt || 80) / 1000), 0, 60); if (M.f === 'adu') L.kt = clamp(d.kt, 0.01, 1);
  }
  pesan(d, id) { if (d.a !== 'put' || id !== this.lawan || d.r !== this.r || typeof d.t !== 'number') return; const M = this.M; if (M.f === 'adu' || M.f === 'naik') return this.putus(M.L, d.t); if (M.f === 'putus' && M.kal === M.P && this.put !== null && (d.t < this.put || (d.t === this.put && id < this.A.id))) { this.put = d.t; M.kal = M.L; M.L.kt = 0; M.L.pt ||= 0.01; M.L.jv = 0; M.L.J.copy(M.M); } }
  putus(o, t) { this.put = t; this.M.putus(o); }
  step(dt) {
    const M = this.M, P = M.P; if ((this.wT = (this.wT || 0) - dt) < 0 && P) { this.wT = 0.4; for (const q of this.G.traffic.pj.list) if (!q.korban && [P, M.L].some((o) => Math.hypot(q.x - o.x, q.z - o.z) < 2.4)) { q.korban = 1; (this.W ||= []).push(q); } } /* anak-anak yang berdiri di tempat kedua pemain tidak digambar dulu */ if (!P || M.f === 'usai') { if ((this.jT = (this.jT || 0) - dt) < 0) { this.jT = 0.4; this.siap(); } return false; }
    if (M.f === 'naik' && this.r === 0 && this.kini < 0) M.u = Math.min(M.u, 2.75); // tunggu supaya mulainya berbarengan
    if ((this.kT -= dt) < 0 || (this.kT < 0.68 && Math.abs(P.at - this.at0) > 0.015)) this.kirim(); return false;
  }
  adu(dt) {
    const M = this.M, G = this.G, P = M.P, L = M.L; P.tu = (P.tu || 0) + dt; L.tu = (L.tu || 0) + dt; if (!M.ge && (this.diam += dt) > 9) P.at = damp(P.at, -M.sd * 0.3, 1.4, dt); // terlalu lama saling menghindar: angin mendorong keduanya bersilang
    if (!M.silang(dt)) { G.audio.atur('freewheel', 0); return; } this.diam = 0; M.gt += dt;
    const a = laju(P.tu), b = laju(L.tu), rel = Math.abs(a * (P.md ? 1 : -1) - b * (L.md ? 1 : -1)), un = a >= b; M.bd = un; if (M.gt > 0.35) { P.kt -= dt * (K * rel * Math.max(0, b - a) + DASAR * rel); L.kt = Math.max(0.01, L.kt - dt * (K * rel * Math.max(0, a - b) + DASAR * rel)); }
    G.audio.atur('freewheel', 0.12 + 0.12 * rel, 1.1 + 0.55 * rel); if (R() < dt * (4 + 7 * rel)) { const m = M.M; G.dbu.tambah(m.x, m.y, m.z, (R() - 0.5) * 2, 0.6 + R(), (R() - 0.5) * 2, 0.35, 0.05, 0.02, -99, 0.7, un ? [1, 0.86, 0.35] : [1, 0.35, 0.25]); } if (R() < dt * 9 * rel) G.getar(un ? 8 : 18);
    if (P.kt <= 0) { const t = Math.round(this.waktu); this.A.kirim('put', { r: this.r, t }, this.lawan); this.putus(P, t); }
  }
  // satu ronde selesai
  hasil() {
    const M = this.M, mn = M.kal === M.L; this.skor[mn ? 0 : 1]++; if (this.skor[0] >= MENANG || this.skor[1] >= MENANG) return this.tamat(this.skor[0] >= MENANG); this.r++; this.siapkan(); M.ronde(2); M.ui.skor(this.skor);
  }
  tamat(mn, wo) { const M = this.M, G = this.G, A = this.A; if (this.sls) return; this.sls = 1; const awal = wo && !this.r && M.f === 'naik', x = awal ? 0 : mn ? (wo ? 20 : 55) : 18; if (!awal) A.catat('layang', mn); G.xp(x); G.save(); G.audio.atur('freewheel', 0); if (mn) G.audio.menang(); M.ge = 0; M.ui.silang(0); M.ke('usai'); M.ui.hasilAdu(mn, x, this.skor, wo); this.siap(); }
  pergi() { if (!this.sls) this.tamat(true, 1); this.siap(); } // lawan pergi sebelum sempat bertanding tidak dihitung menang
  siap() { if (this.sls) this.M.ui.siap(); }
  tutup() { for (const q of this.W || []) if (q.korban === 1) q.korban = null; this.W = null; this.A.usai(); }
}
