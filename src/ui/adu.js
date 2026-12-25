// Panel adu antar pemain: kartu menunggu lawan, papan nilai yang ikut berubah selama main, dan hasil akhirnya.
import { kbd } from './kendali.js';
import { I } from './icons.js';
import { JUDUL, ISI } from '../game/adu.js';
import { mmss } from '../core/util.js';
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export class PanelAdu {
  constructor(root, A) {
    this.A = A; root.insertAdjacentHTML('beforeend', '<div id="adu"><div class="adl"></div><div class="adp"></div><div class="adh"></div><button class="tbl dua adc" data-u="obrol" aria-label="Obrolan">' + I.pesan + '</button></div>'); const e = (this.el = root.querySelector('#adu')), q = (s) => e.querySelector(s); this.q = { l: q('.adl'), p: q('.adp'), h: q('.adh') };
    e.addEventListener('click', (x) => { const b = x.target.closest('[data-u]'); if (!b) return; A.G.audio.klik(); if (b.dataset.u === 'lagi') A.lagi(); else if (b.dataset.u === 'obrol') A.G.obrolan.buka(); else A.G.akt?.henti(); });
  }
  orang(i) { const A = this.A, t = A.B.T.get(i), me = i === A.id; return `<span><i style="background:${me ? '#f6c21a' : t?.warna || '#8a9298'}"></i>${me ? '<b>Kamu</b>' : `<b data-asli>${aman(A.nama(i))}</b>`}</span>`; }
  lobi(s) { this.s = s; this.el.classList.add('lb'); this.A.G.hud.el.classList.add('lobi'); this.segar(); }
  // pesan dan tombol aksi digeser ke bawah kartu
  geser(on) { const p = document.querySelector('#hud .pesan'); if (!p) return; p.style.paddingTop = ''; if (!on) return; const a = this.q.l.offsetTop + this.q.l.offsetHeight + 8 - p.getBoundingClientRect().top; if (a > 0) p.style.paddingTop = a + 'px'; }
  segar() { const s = this.s, A = this.A; if (!s || A.s !== s || s.f !== 'lobi') return; const n = s.P.length, mx = ISI[s.k]; this.q.l.innerHTML = `<div class="ada"><b>${JUDUL[s.k]}</b><em data-asli></em></div><small>${s.nama}</small><div class="adn">${s.P.map((i) => this.orang(i)).join('')}</div><p>${n === 1 ? 'Menunggu pemain lain menerima ajakanmu.' : !A.tuan ? 'Menunggu dimulai.' : n < mx ? 'Bisa dimulai sekarang, atau tunggu yang lain.' : 'Sudah lengkap.'}</p><u><i></i></u>`; this.j0 = null; this.geser(1); }
  jam(f, d) { const u = this.q.l.querySelector('u i'); if (!u) return; u.style.transform = `scaleX(${f})`; if (d !== this.j0) { this.j0 = d; this.q.l.querySelector('em').textContent = d; } }
  tutupLobi() { this.s = null; this.el.classList.remove('lb'); this.A.G.hud.el.classList.remove('lobi'); this.geser(0); this.q.l.innerHTML = ''; }
  // tombol obrolan selama main (domino punya tombolnya sendiri di panelnya)
  obrol(k) { this.el.classList.toggle('ob', !!k && k !== 'domino'); this.el.dataset.k = k || ''; }
  // papan nilai: L = [{ i, n (nilainya), x (keterangan kecil) }] sudah urut; sisa = detik
  papan(L, sisa) {
    this.el.classList.add('pp'); const k = L.map((o) => o.i + o.n + (o.x || '')).join('|'); if (k !== this.pk) { this.pk = k; const me = L.findIndex((o) => o.i === this.A.id), T = L.length > 5 ? [...L.slice(0, 4), L[me > 3 ? me : 4]] : L; this.q.p.innerHTML = `<b class="adw" data-asli></b>${T.map((o) => `<div class="${o.i === this.A.id ? 'aku' : ''}"><small>${L.indexOf(o) + 1}</small>${this.orang(o.i)}<em data-asli>${o.n}</em></div>`).join('')}`; this.w0 = null; }
    const w = sisa === null ? '' : mmss(Math.max(0, sisa)); if (w !== this.w0) { this.w0 = w; const e = this.q.p.querySelector('.adw'); e.textContent = w; e.classList.toggle('mpt', sisa !== null && sisa < 15.5); }
  }
  tutupPapan() { this.pk = null; this.el.classList.remove('pp'); }
  // hasil: urutan pemain, lalu main lagi atau selesai
  hasil(judul, ket, L, siap = '') { this.el.classList.add('hs'); this.q.h.innerHTML = `<div class="pcl"><h2>${judul}</h2><small>${ket}</small><div class="adu2">${L.map((o, n) => `<div class="${o.i === this.A.id ? 'aku' : ''}"><small>${n + 1}</small>${this.orang(o.i)}<em data-asli>${o.n}</em></div>`).join('')}</div><p class="ads">${siap}</p><div class="deret"><button class="tbl" data-u="lagi">Main lagi${kbd('Spasi', 'A')}</button><button class="tbl dua" data-u="henti">Selesai${kbd('Esc', 'B')}</button></div></div>`; }
  siap(t, sudah) { const p = this.q.h.querySelector('.ads'), b = this.q.h.querySelector('[data-u=lagi]'); if (p) p.textContent = t; if (b) b.disabled = !!sudah; }
  tutupHasil() { this.el.classList.remove('hs'); this.q.h.innerHTML = ''; }
  tutup() { this.obrol(null); this.tutupLobi(); this.tutupPapan(); this.tutupHasil(); }
}
// kalimat kecil di bawah hasil: siapa yang sudah mau main lagi
export const teksSiap = (A) => { const s = A.s; if (!s) return ''; if (s.P.length < 2) return 'Lawanmu sudah pergi.'; const n = s.P.filter((i) => i !== A.id && s.mau.has(i)).length, me = s.mau.has(A.id), m = s.P.length - 1; return me ? (n < m ? 'Menunggu yang lain.' : 'Siap!') : n ? (m === 1 ? 'Lawanmu mau main lagi.' : `${n} pemain mau main lagi.`) : ''; };
