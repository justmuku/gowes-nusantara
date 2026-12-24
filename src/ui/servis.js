// Panel servis sendiri: satu langkah pada satu waktu, dikerjakan dengan jari (ketuk, tahan, geser) atau papan tik.
// Pekerjaannya sendiri (gerak badan, alat, akibat) ada di game/tambal.js dan game/urus.js; di sini hanya masukan, meteran, dan kamera.
import * as THREE from 'three';
import { clamp, damp, smooth } from '../core/util.js';
import { kbd } from './kendali.js';
const UTAMA = () => kbd('Spasi', 'A'), ARAH = () => kbd('← →', '◄ ►'); // tombol untuk pekerjaan yang diketuk/ditahan, dan yang digeser
const _t = new THREE.Vector3(), BUSUR = 270, sudut = (f) => (-BUSUR / 2 + BUSUR * f) * Math.PI / 180, busur = (a, b, r) => { const p = (f) => `${(50 + Math.sin(sudut(f)) * r).toFixed(2)} ${(50 - Math.cos(sudut(f)) * r).toFixed(2)}`; return `M${p(a)}A${r} ${r} 0 ${(b - a) * BUSUR > 180 ? 1 : 0} 1 ${p(b)}`; };
export class Servis {
  constructor(root, G) {
    this.G = G; this.on = false; this.w = 0; root.insertAdjacentHTML('beforeend', `<div id="srv"><div class="svk"><div class="sva"><b></b><span class="svt"></span><button data-s="henti" aria-label="Berhenti">✕${kbd('Esc', 'B')}</button></div><p class="svp"></p><div class="svi"><div class="svd"><svg viewBox="0 0 100 100"><path d="${busur(0, 1, 42)}" class="d0"/><path class="d1"/><path class="d2"/><g class="dj"><path d="M50 53L50 15" /></g><circle cx="50" cy="50" r="5"/></svg><b data-asli>0</b><small data-asli>psi</small></div><div class="svm"><div class="svr"><u></u><i></i></div><div class="svb" role="button" tabindex="0"><span></span><i class="svq"></i><em></em></div></div></div><div class="svo"><button data-s="oto">Otomatis${kbd('O', 'X')}</button><strong></strong><button class="tbl kecil2" data-s="usai">Selesai${kbd('G', 'Y')}</button></div></div></div>`);
    const e = (this.el = root.querySelector('#srv')), q = (s) => e.querySelector(s); this.q = { judul: q('.sva b'), titik: q('.svt'), p: q('.svp'), dial: q('.svd'), psi: q('.svd b'), jarum: q('.dj'), zona: q('.d1'), merah: q('.d2'), bar: q('.svr'), z: q('.svr u'), i: q('.svr i'), pad: q('.svb'), teks: q('.svb span'), tuts: q('.svq'), knop: q('.svb em'), nilai: q('.svo strong'), usai: q('[data-s="usai"]'), oto: q('[data-s="oto"]') };
    e.addEventListener('click', (v) => { const b = v.target.closest('[data-s]'); if (!b || b.disabled) return; G.audio.klik(); const a = b.dataset.s; if (a === 'henti') this.henti(); else if (a === 'oto') this.otomatis(); else this.sl = 1; });
    const P = this.q.pad; let id = null, x0 = 0; const geser = (v) => { const r = P.getBoundingClientRect(); const t = 26 * r.width / (P.offsetWidth || r.width); this.gx = clamp((v.clientX - r.left - t) / (r.width - 2 * t)); };
    P.addEventListener('pointerdown', (v) => { if (id !== null || this.oto) return; id = v.pointerId; x0 = v.clientX; try { P.setPointerCapture(id); } catch {} this.tekan(1); if (this.j === 'geser') geser(v); });
    P.addEventListener('pointermove', (v) => { if (v.pointerId !== id) return; if (this.j === 'geser') geser(v); else if (this.j === 'gosok') { this.gosok((v.clientX - x0) / Math.max(46, P.clientWidth * 0.2)); x0 = v.clientX; } });
    const up = (v) => { if (v.pointerId !== id) return; id = null; this.tekan(0); }; P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up); this.kunci = {};
    addEventListener('keydown', (v) => { if (!this.on || this.oto || G.paused) return; const k = v.code; if (/^(Space|KeyF|Enter)$/.test(k)) { v.preventDefault(); if (!v.repeat) this.tekan(1); } else if (/^(Arrow(Left|Right)|Key[AD])$/.test(k)) { const a = /Left|A$/.test(k) ? -1 : 1; if (!v.repeat && this.j === 'gosok') this.gosok(a * 1.4); this.kunci[a] = 1; } else if (k === 'KeyG' && !this.q.usai.disabled) this.sl = 1; else if (k === 'KeyO') this.otomatis(); });
    addEventListener('keyup', (v) => { const k = v.code; if (/^(Space|KeyF|Enter)$/.test(k)) { if (this.on && !this.oto) this.tekan(0); } else if (/^(Arrow(Left|Right)|Key[AD])$/.test(k)) this.kunci[/Left|A$/.test(k) ? -1 : 1] = 0; });
  }
  otomatis() { if (!this.on || this.oto) return; this.oto = 1; this.tk = 0; this.tO = 0; this.el.classList.add('oto'); this.ket('Dikerjakan otomatis.'); }
  tekan(v) { if (v && !this.tk) { this.kt = Math.min(2, (this.kt || 0) + 1); this.G.audio.c && navigator.vibrate?.(8); } if (!v && this.tk) this.lp = 1; this.tk = v; this.el.classList.toggle('tkn', !!v); }
  gosok(d) { const a = clamp((this.gs || 0) + d, -1, 1); this.gd = (this.gd || 0) + Math.abs(a - (this.gs || 0)); this.gs = a; }
  // ambil lalu kosongkan
  ketuk() { if (!this.kt) return false; this.kt--; return true; }
  lepas() { const v = this.lp; this.lp = 0; return !!v; }
  gerak() { const v = this.gd || 0; this.gd = 0; return v; }
  selesai() { const v = this.sl; this.sl = 0; return !!v; }
  // ---- alur ----
  mulai(o) { this.o = o; this.on = true; this.oto = 0; this.Q = []; this.w = 0; this.K = null; this.lz = 1 + 0.08 * (this.G.S.ahli?.mekanik || 0); this.q.judul.textContent = o.judul; this.q.nilai.textContent = ''; this.el.classList.remove('oto', 'tkn'); this.el.classList.add('on'); this.G.hud.kunci(false); this.G.hud.el.classList.add('foto'); this.G.hud.in.jx = this.G.hud.in.jy = 0; this.ke(0); }
  // j: ketuk | tahan | zona | geser | gosok | pompa | tunggu
  ke(i) { const L = this.o.L[i], q = this.q; this.i = i; this.j = L.j; this.tk = this.kt = this.lp = this.gd = this.gs = this.sl = 0; this.gx = L.x0 ?? 0; this.z = null; this.sas = undefined; this.tO = 0; q.titik.innerHTML = this.o.L.map((_, n) => `<i class="${n < i ? 'ok' : n === i ? 'on' : ''}"></i>`).join(''); q.p.textContent = L.p; q.teks.textContent = L.b || ''; q.tuts.innerHTML = L.j === 'gosok' ? ARAH() : L.j === 'geser' ? ARAH() + UTAMA() : UTAMA(); this.el.dataset.j = L.j; q.usai.style.visibility = L.c ? 'visible' : 'hidden'; q.usai.disabled = true; this.isi(0); this.knop(); }
  ket(t) { this.q.p.textContent = t; }
  zona(a, b) { const m = (a + b) / 2, h = (b - a) / 2 * this.lz; this.z = [m - h, Math.min(0.98, m + h)]; const [x, y] = this.z; this.q.z.style.cssText = `left:${x * 100}%;width:${(y - x) * 100}%`; this.q.zona.setAttribute('d', busur(x, y, 42)); return this.z; }
  isi(v, teks) { this.v = v; const f = clamp(v); this.q.i.style.transform = this.j === 'zona' ? `translateX(${f * 100}%)` : `scaleX(${f})`; if (this.j === 'pompa') { this.q.jarum.style.transform = `rotate(${-BUSUR / 2 + BUSUR * f}deg)`; if (teks !== undefined && this.pt !== teks) this.q.psi.textContent = this.pt = teks; } const d = !!this.z && v >= this.z[0] && v <= this.z[1]; if (d !== this.dz) { this.dz = d; this.el.classList.toggle('pas', d); if (d && !this.oto) this.G.audio.blip(1040, 0.05, 0.05, 'triangle'); } }
  knop() { this.q.knop.style.left = `calc(26px + ${this.gx} * (100% - 52px))`; }
  // nilai satu langkah, 0..1
  nilai(q, teks) { if (this.oto) q = Math.min(q, 0.6); this.Q.push(q); const e = this.q.nilai; e.textContent = teks; e.className = q > 0.85 ? 'b2' : q > 0.5 ? 'b1' : 'b0'; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (q > 0.85) { this.G.audio.blip(880, 0.1, 0.09, 'triangle', 1320); } else this.G.audio.blip(q > 0.5 ? 620 : 300, 0.12, 0.08, 'triangle', q > 0.5 ? 620 : 240); }
  hasil() { return this.Q.length ? this.Q.reduce((a, q) => a + q, 0) / this.Q.length : 0.6; }
  // dipanggil pekerjaannya tiap langkah waktu, sebelum masukan dibaca
  step(dt) {
    if (!this.oto) { const k = (this.kunci[1] || 0) - (this.kunci[-1] || 0); if (k && this.j === 'geser') this.gx = clamp(this.gx + k * dt * 0.42); this.knop(); return; }
    const t = (this.tO += dt), J = this.j, tk = (v) => this.tekan(v); if (J === 'ketuk') { if (t > 0.42) { this.tO = 0; this.kt = 1; } } else if (J === 'tahan') tk(1); else if (J === 'zona') { if (this.z) tk(this.v < (this.z[0] + this.z[1]) / 2 ? 1 : 0); } else if (J === 'geser') { const s = this.sas ?? 1, d = s - this.gx; tk(1); this.gx += clamp(d, -dt * 0.55, dt * 0.55); this.knop(); if (Math.abs(d) < 0.004) { if (t > 0.35) tk(0); } else this.tO = 0; } else if (J === 'gosok') { this.gosok(Math.sin(t * 13) - (this.gs || 0)); } else if (J === 'pompa') { tk(t % 0.8 < 0.38 ? 1 : 0); if (this.z && this.v > this.z[0] + 0.02) { tk(0); this.sl = 1; } }
  }
  henti() { const o = this.o; if (!this.on) return; this.tutup(); o.henti?.(); }
  tutup() { if (!this.on) return; this.on = false; this.el.classList.remove('on'); this.G.hud.el.classList.remove('foto'); this.G.audio.desisAtur?.(0); this.keluar = 1; this.G.ck.snap = 1; this.G.cam.clearViewOffset(); this.G.aT = 0; }
  // ---- kamera: mendekat ke tempat kerja, menyisakan ruang untuk panel ----
  kamera(dt, c) {
    const G = this.G, W = innerWidth, H = innerHeight, pot = H > W; const o = this.o.kam(pot); if (!this.K) { const bebas = (p) => !G.world.near(p.x, p.z).some((b) => (b.h || 3) > 0.6 && Math.abs((p.x - b.x) * b.c - (p.z - b.z) * b.s) < b.hw + 0.25 && Math.abs((p.x - b.x) * b.s + (p.z - b.z) * b.c) < b.hd + 0.25); this.n = Math.max(0, o.K.findIndex(bebas)); this.K = c.position.clone(); this.T = o.T.clone().addScaledVector(c.getWorldDirection(_t), 0.6); }
    this.w = Math.min(1, this.w + dt / 0.9); const a = 1 - Math.exp(-dt * (2.5 + 4 * this.w)); this.K.lerp(o.K[this.n], a); this.T.lerp(o.T, a); c.position.copy(this.K); c.position.y = Math.max(c.position.y, G.terr.h(c.position.x, c.position.z) + 0.25); c.lookAt(this.T); c.fov = damp(c.fov, pot ? 50 : 36, 4, dt); c.near = 0.06; const s = smooth(0, 1, this.w), k = pot ? [0, 0.17 * s] : [0.17 * s, 0]; c.setViewOffset(W, H, k[0] * W, k[1] * H, W, H); c.updateProjectionMatrix(); G.rider.fp(false);
  }
}
