// Panel domino: batu di tangan pemain sebagai tombol, siapa yang sedang jalan, ucapan warga, dan hasil rondenya.
import * as THREE from 'three';
import { kbd } from './kendali.js';
import { pola } from '../game/domino.js';
import { teksSiap } from './adu.js';
import { I } from './icons.js';
import { clamp } from '../core/util.js';
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ks = (n) => n || 'kosong', v = new THREE.Vector3(), NM = ['Kamu', 'Uda Rusdi', 'Pak Sutan', 'Uda Jon'];
const gbr = (a, b) => `<svg viewBox="0 0 44 88" aria-hidden="true"><path d="M8 44h28" stroke="#3a3128" stroke-width="2"/><circle cx="22" cy="44" r="2.6" fill="#b98a3a"/>${[a, b].map((n, s) => pola(n).map(([u, w]) => `<circle cx="${22 + w * 11}" cy="${22 + s * 44 + u * 11}" r="4.6" fill="#141216"/>`).join('')).join('')}</svg>`;
export class PanelDomino {
  constructor(root, M) {
    this.M = M; root.insertAdjacentHTML('beforeend', `<div id="dmn">${[1, 2, 3].map((k) => `<div class="dmo" data-k="${k}"><span class="dmu"></span><b>${NM[k]}</b><i></i></div>`).join('')}<div class="dma"><p class="dmp"></p><em class="dmj" data-asli></em><button class="tbl dua dmc" data-d="obrol" aria-label="Obrolan">${I.pesan}</button><button class="tbl dua" data-d="henti">Pamit${kbd('Esc', 'B')}</button></div><div class="dmw"><div class="dmb"></div><div class="dmt"></div></div><div class="dmh"></div></div>`);
    const e = (this.el = root.querySelector('#dmn')), q = (s) => e.querySelector(s); this.q = { w: q('.dmj'), p: q('.dmp'), t: q('.dmt'), b: q('.dmb'), h: q('.dmh'), o: [null, ...e.querySelectorAll('.dmo')] }; this.uc = []; this.sl = -1;
    e.addEventListener('click', (x) => { const b = x.target.closest('[data-d]'); if (!b) return; const a = b.dataset.d, M = this.M; M.G.audio.klik(); if (a === 'henti') M.henti(); else if (a === 'batu') { this.sl = +b.dataset.i; this.coba(); } else if (a === 'sisi') this.coba(+b.dataset.s); else if (a === 'lewat') this.lw(); else if (a === 'lagi') M.lagi(); else if (a === 'obrol') M.G.obrolan.buka(); });
  }
  buka() { this.el.classList.add('on'); this.el.classList.toggle('mp', !!this.M.mp); this.q.h.innerHTML = ''; this.hsl = null; this.namai(); }
  // nama pemain sungguhan tidak ikut diterjemahkan
  namai() { const M = this.M; for (let k = 1; k < 4; k++) { const b = this.q.o[k].querySelector('b'); if (M.orangnya(k)) b.dataset.asli = ''; else delete b.dataset.asli; b.textContent = M.nama(k); this.q.o[k].classList.toggle('org', M.orangnya(k)); } }
  // sisa waktu berpikir, baru terlihat saat tinggal sedikit
  waktu(s) { const n = s !== null && s < 12 ? Math.max(0, Math.ceil(s)) : ''; if (n !== this.wk) { this.wk = n; this.q.w.textContent = n; if (n && n < 6) this.M.G.audio.blip(700, 0.05, 0.06, 'sine', 700); } }
  siap() { const p = this.q.h.querySelector('.dms'), M = this.M; if (!p || !M.mp) return; const n = M.mp.P.length; p.textContent = n < 2 ? 'Tinggal kamu dan warga.' : teksSiap(M.A); const b = this.q.h.querySelector('[data-d=lagi]'); if (b) b.disabled = n > 1 && M.mp.mau.has(M.A.id); }
  tutup() { this.el.classList.remove('on', 'hs'); this.uc = []; for (const o of this.q.o) o && (o.firstChild.textContent = '', o.classList.remove('uc')); }
  ket(t) { if (this.kt !== t) { this.kt = t; this.q.p.textContent = t; } }
  ronde() { this.T = null; this.sl = -1; this.q.t.innerHTML = ''; this.q.b.innerHTML = ''; this.pilihan = null; this.ket('Batunya dikocok dulu.'); this.jml(); }
  jml() { const M = this.M; for (let k = 1; k < 4; k++) { const n = M.O[k].sisa, o = this.q.o[k]; o.lastChild.textContent = `${n} batu`; o.classList.toggle('jl', M.f === 'main' && M.gil === k); } }
  // batu yang masih di tangan pemain, sesuai urutan deretnya di meja
  gambar() {
    const M = this.M, g = M.gp, gil = M.boleh, b = gil ? g.bisa(0) : []; this.T = M.O[0].T.filter((o) => g.tg[0].some((q) => q[0] === o.a && q[1] === o.b)); this.q.t.innerHTML = this.T.map((o, i) => { const ok = b.some((q) => q[0] === o.a && q[1] === o.b), [x, y] = o.bl ? [o.a, o.b] : [o.b, o.a]; return `<button data-d="batu" data-i="${i}" data-asli class="${gil ? (ok ? 'ok' : 'tak') : ''}" aria-label="${x} ${y}">${gbr(x, y)}</button>`; }).join('') + (gil && !b.length ? `<button class="tbl dml" data-d="lewat">Lewat${kbd('Spasi', 'A')}</button>` : ''); this.sorot();
  }
  sorot() { this.q.t.querySelectorAll('[data-d=batu]').forEach((b, i) => b.classList.toggle('sl', i === this.sl)); }
  giliran() {
    const M = this.M, g = M.gp; this.jml(); this.sl = -1; this.pilihan = null; this.q.b.innerHTML = ''; this.gambar(); if (g.menang) return; if (g.gl) return this.ket(`${M.nama(g.gl)} sedang jalan.`); M.G.getar?.(30); M.G.audio.blip(880, 0.07, 0.07, 'sine', 1175);
    this.ket(!g.bisa(0).length ? 'Batumu tidak ada yang cocok. Ketuk meja untuk lewat.' : !g.uj ? 'Kamu jalan pertama. Keluarkan batu yang menyala.' : g.uj[0] === g.uj[1] ? `Giliranmu. Kedua ujungnya ${ks(g.uj[0])}.` : `Giliranmu. Ujungnya ${ks(g.uj[0])} dan ${ks(g.uj[1])}.`);
  }
  main(k) { this.jml(); if (!k) { this.gambar(); this.q.b.innerHTML = ''; } }
  lewat(k) { this.jml(); this.gambar(); if (k) this.ket(`${this.M.nama(k)} lewat.`); }
  selesai() { this.jml(); this.gambar(); this.q.b.innerHTML = ''; this.ket(this.M.gp.menang.cara === 'gaple' ? 'Semua buntu. Bijinya dihitung.' : 'Batunya habis. Sisanya dihitung.'); }
  // ketuk sebuah batu: langsung jalan kalau hanya cocok di satu ujung
  coba(s = null) {
    const o = this.T?.[this.sl], M = this.M; if (!o) return; const h = M.pilih([o.a, o.b], s); this.sorot(); if (h === 'salah') { this.q.b.innerHTML = ''; this.pilihan = null; const b = this.q.t.children[this.sl]; b.classList.remove('gl'); void b.offsetWidth; b.classList.add('gl'); const u = M.gp.uj; this.ket(u ? u[0] === u[1] ? `Tidak cocok. Cari angka ${ks(u[0])}.` : `Tidak cocok. Cari angka ${ks(u[0])} atau ${ks(u[1])}.` : 'Balak yang menyala harus keluar dulu.'); }
    if (h === 'sisi') { this.pilihan = 1; const u = M.gp.uj; this.q.b.innerHTML = [0, 1].map((i) => `<button class="tbl ${i ? '' : 'dua'}" data-d="sisi" data-s="${i}">Ke angka ${ks(u[i])}${kbd(i ? '→' : '←', i ? '→' : '←')}</button>`).join(''); this.ket('Cocok di dua ujung. Pilih salah satu.'); } if (h === 'ok') { this.pilihan = null; this.q.b.innerHTML = ''; }
  }
  lw() { const M = this.M, g = M.gp; if (M.boleh && !g.bisa(0).length) M.mp ? M.jalanku('-') : M.lewat(M.O[0]); }
  oke() { const M = this.M; if (this.hsl) return M.lagi(); if (!M.boleh) return; if (!M.gp.bisa(0).length) return this.lw(); if (this.pilihan) return this.coba(1); if (this.sl < 0) return this.geser(1); this.coba(); }
  pilihKe(i) { if (this.T?.[i] && !this.hsl) { this.sl = i; this.coba(); } }
  geser(d) { const M = this.M; if (this.hsl || !M.boleh || !this.T?.length) return; if (this.pilihan) return this.coba(d > 0 ? 1 : 0); const b = M.gp.bisa(0), ok = (o) => b.some((q) => q[0] === o.a && q[1] === o.b), n = this.T.length; if (!b.length) return; let i = this.sl; for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (i < 0) i = 0; if (ok(this.T[i])) break; } this.sl = i; this.sorot(); M.G.audio.klik(); }
  hasil(h, x) {
    this.hsl = h; this.el.classList.toggle('hs', !!h); if (!h) { this.q.h.innerHTML = ''; return; } this.ket(''); const M = this.M, [m, w] = M.mp ? M.A.rekor('domino') : [M.D.main, M.D.menang];
    this.q.h.innerHTML = `<div class="dmk"><h2>${h.m ? `${aman(M.nama(h.m))} ${M.mp ? 'menang ronde ini' : 'menang'}` : 'Kamu menang!'}</h2><ul>${[0, 1, 2, 3].map((k) => `<li class="${k === h.m ? 'mn' : k === h.k ? 'kl' : ''}"><b${M.orangnya(k) ? ' data-asli' : ''}>${aman(M.nama(k))}</b><span data-asli>${h.B[k]}</span></li>`).join('')}</ul><p>${h.k ? `Biji ${aman(M.nama(h.k))} paling banyak, jadi telinganya dijepit.` : 'Bijimu paling banyak, jadi telingamu dijepit.'}</p><small>+${x} XP. Menang ${w} dari ${m} ronde.</small>${M.mp ? '<small class="dms"></small>' : ''}<div class="deret"><button class="tbl" data-d="lagi">Main lagi${kbd('Spasi', 'A')}</button><button class="tbl dua" data-d="henti">Pamit${kbd('Esc', 'B')}</button></div></div>`; this.siap();
  }
  ucap(k, t) { const o = this.q.o[k]; if (!o) return; o.firstChild.textContent = t; o.classList.add('uc'); this.uc[k] = 2.1 + t.length * 0.045; }
  // nama dan ucapan melayang di atas kepala orangnya, tetapi selalu di dalam layar
  langkah(dt) {
    const M = this.M, c = M.G.cam, W = innerWidth, H = innerHeight, at = this.q.p.parentNode.offsetHeight + 40; for (let k = 1; k < 4; k++) { const o = this.q.o[k], r = M.O[k]; if (this.uc[k] > 0 && (this.uc[k] -= dt) <= 0) o.classList.remove('uc'); v.set(r.x, M.o.y + 1.5, r.z).project(c); let x = (v.x * 0.5 + 0.5) * W, y = (0.5 - v.y * 0.5) * H; if (v.z > 1) { x = k === 1 ? W : k === 3 ? 0 : W / 2; y = H * 0.4; } const w = o.offsetWidth / 2 + 8; o.style.transform = `translate(${clamp(x, w, W - w).toFixed(1)}px,${clamp(y, at, H * 0.52).toFixed(1)}px) translate(-50%,-50%)`; }
  }
}
