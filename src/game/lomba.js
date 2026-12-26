// Lomba mancing antar pemain: tiga menit, yang total timbangannya paling berat menang.
// Supaya adil, alatnya sama (joran fiber, umpan udang) dan urutan ikannya juga sama untuk semua; yang membedakan hanya kecekatan melempar, menyentak, dan menggulung.
import { pilihIkan } from './ikan.js';
import { SUMBAR } from '../world/daerah.js';
import { teksSiap } from '../ui/adu.js';
import { tirai } from '../ui/tirai.js';
import { clamp, rng } from '../core/util.js';
const timbang = (g) => (g < 1000 ? `${g} g` : `${(g / 1000).toFixed(2).replace('.', ',')} kg`), LAMA = 180, SISA = 14, S = Math.sin, C = Math.cos;
export class Lomba {
  constructor(M) { this.M = M; this.G = M.G; }
  get A() { return this.G.adu; }
  mulai(s) {
    const M = this.M, G = this.G; this.s = s; const n = Math.max(0, s.P.indexOf(this.A.id)); tirai('Menuju tepi air…', () => {
      if (this.A.s !== s) return; const q = this.tempat(s.sp, n); if (!q || !G.kk.on || Math.hypot(G.p.x - q.x, G.p.z - q.z) > 1) this.A.berdiri((q || s.sp).x, (q || s.sp).z, (q || s.sp).yaw, q || s.sp); const t = M.tepi(G.p, (q || s.sp).yaw); if (!t || t.air === 'kawah') { G.toast('Tempatnya tidak bisa dipakai mancing.', 'bad'); return this.A.usai(); }
      M.mulai(t, this); if (G.akt !== M) return this.A.usai(); this.awal();
    }, 300);
  }
  // berjajar di tepi air, tiga meter satu sama lain supaya tidak saling menutupi
  tempat(sp, n) { const M = this.M, G = this.G, k = [C(sp.yaw), -S(sp.yaw)], f = [S(sp.yaw), C(sp.yaw)]; if (!n && M.tepi({ x: sp.x, z: sp.z }, sp.yaw, 0.4)) return { x: sp.x, z: sp.z, yaw: sp.yaw }; for (const g of [0, 0.7, -0.7, 1.3]) { const d = ((n % 2 ? 1 : -1) * Math.ceil(n / 2)) * 3 + g; for (let i = 0; i < 26; i++) { const t = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55, x = sp.x + k[0] * d + f[0] * t, z = sp.z + k[1] * d + f[1] * t; if (!G.giat.bebas(x, z, 0.35)) continue; const q = M.tepi({ x, z }, sp.yaw, 0.4); if (q) return { x, z, yaw: q.yaw }; } } return null; }
  awal() { const s = this.s; this.t0 = s.mulai; this.i = 0; this.g = 0; this.n = 0; this.w = 0; this.N = new Map(s.P.map((i) => [i, { g: 0, n: 0 }])); this.akhir = 0; this.hit = 9; this.sudah = 0; this.A.panel.tutupHasil(); this.M.ke('siap'); this.M.ui.ket('Semua memakai joran dan umpan yang sama. Yang totalnya paling berat menang.'); this.segar(); }
  ulang(s) { this.s = s; this.awal(); }
  get kini() { return (this.A.r?.waktu() ?? this.t0) - this.t0; } // ms sejak mulai
  // tombol belum berlaku sebelum hitungan selesai, dan sesudah usai menjadi tombol main lagi
  boleh(v) { if (this.sudah) { if (v && this.M.u > 0.7) this.A.lagi(); return false; } return !v || this.kini >= 0; }
  jadwal() { const M = this.M, r = rng(this.s.sd + this.i * 7919); M.ts = 2.6 + r() * 5.4; M.nc = r() < 0.5 ? [M.ts * (0.4 + 0.35 * r())] : []; }
  // ikan ke-i sama untuk semua peserta
  ikan(hujan) { const r = rng(this.s.sd + this.i++ * 7919 + 31), q = pilihIkan({ air: this.M.air, jam: this.G.S.jam, umpan: 'udang', hujan, karang: !SUMBAR && this.G.p.z > 2600 }, r); return q && q.j === 'kumis' ? pilihIkan({ air: 'telaga', jam: 12, umpan: 'udang', hujan: 0 }, r) : q; }
  dapat(q, x) { this.g += q.g; this.n++; this.w = Math.round(this.kini); this.M.ui.kecil(q, x); this.kirim(); this.nilai(this.A.id, this.g, this.n, this.w); }
  kirim(a = 'tkp') { this.A.semua(a, { g: this.g, n: this.n, w: this.w }); }
  nilai(id, g, n, w, fin) { const o = this.N.get(id); if (!o) return; if (g >= o.g) { o.g = g; o.n = n; o.w = w; } if (fin) o.fin = 1; this.segar(); }
  pesan(d, id) { if (d.a === 'fs') { const t = this.G.bareng.T.get(id); if (t) t.fs = d.f ? 1 : 0; return; } if (d.a !== 'tkp' && d.a !== 'fin') return; const g = Math.round(+d.g), n = d.n | 0, w = clamp(+d.w || 0, 0, 3e5); if (!(g >= 0 && g < 4e5 && n >= 0 && n < 90)) return; const o = this.N.get(id), baru = o && n > o.n; this.nilai(id, g, n, w, d.a === 'fin'); if (baru && !this.sudah) this.G.audio.blip(660, 0.05, 0.05, 'sine', 880); if (this.sudah) this.hasil(); }
  urut() { const P = new Set(this.s.P); return [...this.N].filter(([i, o]) => P.has(i) || o.g).map(([i, o]) => ({ i, g: o.g, nn: o.n, w: o.w || 0, n: o.g ? timbang(o.g) : '-', x: o.n })).sort((a, b) => b.g - a.g || a.w - b.w || /* beratnya sama: yang lebih dulu mencapainya */ (a.i < b.i ? -1 : 1)); }
  segar() { if (!this.s || !this.N) return; if (this.sudah < 2) return this.A.panel.papan(this.urut(), this.sudah ? null : clamp(LAMA - this.kini / 1000, 0, LAMA)); this.A.panel.siap(teksSiap(this.A), this.s.mau.has(this.A.id) || this.s.P.length < 2); }
  pergi() { this.segar(); if (this.sudah) return this.hasil(); if (this.s.P.length < 2) { this.G.toast('Tinggal kamu sendiri, jadi lombanya selesai di sini.'); this.selesai(); } }
  step(dt) {
    const M = this.M, G = this.G, t = this.kini / 1000; if (t < 0) { const n = Math.ceil(-t), el = document.getElementById('besar'); if (n !== this.hit && n <= 3) { this.hit = n; el.textContent = n; G.audio.hitung(n); } if (M.f !== 'siap') M.ke('siap'); M.tk = 0; } else if (this.hit !== 0) { this.hit = 0; const el = document.getElementById('besar'); el.textContent = ''; G.audio.hitung(0); M.ui.ket('Mulai! Lempar kailmu.'); }
    if (M.f === 'pamer' && M.u > 1.7) M.lagi(); const lw = M.f === 'lawan' ? 1 : 0; if (lw !== this.lw) { this.lw = lw; this.A.semua('fs', { f: lw }); } if ((this.sT = (this.sT || 0) - dt) < 0) { this.sT = 0.25; this.segar(); }
    if (!this.sudah && t >= LAMA && (!/^(lawan|angkat|pamer)$/.test(M.f) || t >= LAMA + SISA)) this.selesai(); if (this.sudah === 1 && (this.semuaFin() || t > LAMA + SISA + 4)) this.hasil();
  }
  semuaFin() { return this.s.P.every((i) => this.N.get(i)?.fin); }
  selesai() { const M = this.M; this.sudah = 1; this.G.audio.atur('freewheel', 0); M.ikn?.buang(); M.ikn = null; M.lp0 = null; M.ke('usai'); this.kirim('fin'); this.nilai(this.A.id, this.g, this.n, this.w, 1); this.G.audio.blip(988, 0.4, 0.16, 'triangle', 740); if (this.semuaFin()) this.hasil(); else this.G.toast('Waktunya habis. Menunggu timbangan terakhir.'); }
  hasil() {
    const L = this.urut(), A = this.A, G = this.G, pos = L.findIndex((o) => o.i === A.id) + 1, mn = pos === 1 && L.length > 1 && this.g > 0; if (this.sudah === 1) { this.sudah = 2; this.M.u = 0; const x = mn ? 60 : 20; A.catat('mancing', mn); G.xp(x); this.x = x; if (mn) G.audio.menang(); G.save(); }
    const [m, w] = A.rekor('mancing'), judul = mn ? 'Kamu menang!' : !L[0].g ? 'Tidak ada yang dapat ikan' : pos === 1 ? 'Lombanya selesai' : `Kamu urutan ke-${pos}`; A.panel.tutupPapan(); A.panel.hasil(judul, `${this.n} ikan, total ${timbang(this.g)}. +${this.x} XP. Menang ${w} dari ${m} lomba.`, L); A.panel.siap(teksSiap(A), this.s.mau.has(A.id) || this.s.P.length < 2);
  }
  tutup() { const el = document.getElementById('besar'); if (el) el.textContent = ''; if (this.lw) { this.lw = 0; this.A.semua('fs', { f: 0 }); } this.A.usai(); }
}
