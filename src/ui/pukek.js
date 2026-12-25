// Panel maelo pukek: penanda berjalan mengikuti aba-aba; tombol ditahan selama penandanya di daerah kuning.
import { kbd } from './kendali.js';
import { I } from './icons.js';
import { IKAN, teksBerat } from '../game/ikan.js';
import { rupiah } from '../core/util.js';
export class PanelPukek {
  constructor(root, M) {
    this.M = M; root.insertAdjacentHTML('beforeend', `<div id="pkk"><div class="svk pck"><div class="sva"><b>Maelo pukek</b><span class="pks"></span><button data-p="henti" aria-label="Lepaskan talinya">✕${kbd('Esc', 'B')}</button></div><p class="svp"></p><div class="pkr"><s></s><i></i></div><div class="svb" role="button" tabindex="0"><span>Tarik</span><i class="svq">${kbd('Spasi', 'A')}</i></div></div><div class="pch"></div></div>`);
    const e = (this.el = root.querySelector('#pkk')), q = (s) => e.querySelector(s); this.q = { p: q('.svp'), b: q('.svb'), i: q('.pkr i'), s: q('.pks'), k: q('.pch') }; const P = this.q.b; let id = null; P.addEventListener('pointerdown', (v) => { if (id !== null) return; id = v.pointerId; try { P.setPointerCapture(id); } catch {} this.tekan(1); }); const up = (v) => { if (v.pointerId !== id) return; id = null; this.tekan(0); }; P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up); P.addEventListener('contextmenu', (v) => v.preventDefault());
    e.addEventListener('click', (v) => { const b = v.target.closest('[data-p]'); if (!b) return; this.M.G.audio.klik(); this.M.henti(); });
  }
  tekan(v) { this.M.tekan(v); }
  buka() { this.el.classList.add('on'); this.q.k.innerHTML = ''; }
  tutup() { this.el.classList.remove('on', 'tkn', 'omb'); }
  atur(f) { this.el.dataset.f = f; this.el.classList.remove('omb'); if (f === 'tarik') this.q.p.textContent = 'Tahan tombolnya selama penanda di daerah kuning, lepas sesudahnya.'; this.m0 = null; }
  nilai(t, ok) { this.q.p.textContent = t; this.el.classList.toggle('bgs', !!ok); this.el.classList.remove('omb'); }
  ombak() { this.q.p.textContent = 'Ombak besar datang! Tahan terus tombolnya.'; this.el.classList.add('omb'); }
  langkah(M) { const e = this.el, m = Math.max(0, Math.ceil(M.rem * 24)); if (m !== this.m0) { this.m0 = m; this.q.s.textContent = `${m} m lagi`; } this.q.i.style.left = `${(M.om > 0 ? 0.5 : M.c) * 100}%`; const t = !!M.tk; if (t !== this.tk0) { this.tk0 = t; e.classList.toggle('tkn', t); } }
  kartu(L, o) { this.q.k.innerHTML = `<div class="pcl">${o.baru.length ? `<em>${I.buku}Baru di Buku Nusantara</em>` : ''}<h2>Bagianmu ${L.length} ikan</h2><ul>${L.map((q) => `<li><b>${IKAN[q.j].nama}</b><span data-asli>${teksBerat(q.g)}</span></li>`).join('')}</ul><small>${o.rt > 0.78 ? 'Tarikanmu paling seirama.' : o.rt > 0.45 ? 'Tarikanmu cukup seirama.' : 'Lain kali ikuti aba-abanya, bagianmu bisa lebih banyak.'} Laku sekitar ${rupiah(o.r)} di warung. +${o.x} XP</small><div class="deret"><button class="tbl" data-p="oke">Terima${kbd('Spasi', 'A')}</button></div></div>`; }
}
