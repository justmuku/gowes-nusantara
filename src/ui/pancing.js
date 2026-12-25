// Panel mancing: satu tombol besar yang artinya mengikuti keadaan, meteran tegangan senar, pilihan umpan, dan kartu hasil tangkapan.
import { kbd } from './kendali.js';
import { I } from './icons.js';
import { IKAN, UMPAN, teksBerat, hargaIkan } from '../game/ikan.js';
import { cara } from '../core/alat.js';
import { clamp, rupiah } from '../core/util.js';
const BIDIK = () => cara('Arahkan dengan menggeser layar, lalu tahan tombol untuk mengayun.', 'Arahkan dengan A dan D, lalu tahan Spasi untuk mengayun.', 'Arahkan dengan stik kiri, lalu tahan tombol untuk mengayun.');
const ISI = { siap: ['', 'Lempar'], ayun: ['Lepas saat jaraknya pas.', 'Lepas'], lempar: ['', ''], tunggu: ['Perhatikan pelampungnya. Sentak saat tenggelam.', 'Gulung'], sambar: ['Pelampungnya tenggelam!', 'Sentak!'], lawan: ['Tahan untuk menggulung, lepas saat terlalu tegang.', 'Gulung'], kosong: ['', ''], angkat: ['', ''], pamer: ['', ''], usai: ['', ''] };
export class PanelPancing {
  constructor(root, M) {
    this.M = M; root.insertAdjacentHTML('beforeend', `<div id="pcg"><div class="svk pck"><div class="sva"><b>Mancing</b><button class="pcu" data-p="umpan"></button><button data-p="henti" aria-label="Berhenti mancing">✕${kbd('Esc', 'B')}</button></div><p class="svp"></p><div class="pcr"><u></u><i></i></div><div class="svb" role="button" tabindex="0"><span></span><i class="svq">${kbd('Spasi', 'A')}</i></div></div><div class="pch"></div></div>`);
    const e = (this.el = root.querySelector('#pcg')), q = (s) => e.querySelector(s); this.q = { p: q('.svp'), b: q('.svb'), t: q('.svb span'), u: q('.pcu'), r: q('.pcr'), i: q('.pcr i'), k: q('.pch') }; const P = this.q.b; let id = null;
    P.addEventListener('pointerdown', (v) => { if (id !== null) return; id = v.pointerId; try { P.setPointerCapture(id); } catch {} this.tekan(1); }); const up = (v) => { if (v.pointerId !== id) return; id = null; this.tekan(0); }; P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up); P.addEventListener('contextmenu', (v) => v.preventDefault());
    e.addEventListener('click', (v) => { const b = v.target.closest('[data-p]'); if (!b) return; const M = this.M; M.G.audio.klik(); const a = b.dataset.p; if (a === 'henti') M.henti(); else if (a === 'umpan') this.ganti(); else if (a === 'simpan') M.simpan(); else if (a === 'lepas') M.lepasIkan(); });
  }
  tekan(v) { this.M.tekan(v); this.el.classList.toggle('tkn', !!v); }
  buka() { this.el.classList.add('on'); this.el.classList.toggle('lmb', !!this.M.mp); this.umpan(); }
  tutup() { this.el.classList.remove('on', 'tkn'); }
  ket(t) { this.q.p.textContent = t; this.tahan = performance.now() + 2600; }
  saran(t) { if (performance.now() < (this.tahan || 0) || this.sr === t) return; this.sr = t; this.q.p.textContent = t; }
  atur(f) { const [t0, b] = ISI[f], t = f === 'siap' ? BIDIK() : t0, e = this.el; this.sr = null; e.dataset.f = f; if (t && (performance.now() > (this.tahan || 0) || f === 'sambar')) this.q.p.textContent = t; if (f === 'sambar') this.tahan = 0; if (b) this.q.t.textContent = b; this.q.u.disabled = f !== 'siap'; if (f === 'siap' && performance.now() < (this.tahan || 0)) { clearTimeout(this.kT); this.kT = setTimeout(() => { if (this.el.dataset.f === 'siap') this.q.p.textContent = BIDIK(); }, 2700); } this.isi(0); }
  isi(v) { const i = this.q.i, f = clamp(v / (this.el.dataset.f === 'lawan' ? 1.05 : 1)); i.style.transform = this.el.dataset.f === 'lawan' ? `translateX(${f * 100}%)` : `scaleX(${f})`; const w = v > 0.84 ? 'm' : v < 0.2 ? 'k' : ''; if (this.wr !== w) { this.wr = w; this.el.dataset.w = w; } }
  umpan() { const D = this.M.D, n = D.umpan[D.pk]; this.q.u.innerHTML = `${UMPAN[D.pk][0]}${D.pk === 'cacing' ? '' : ` (${n})`}`; this.q.u.setAttribute('aria-label', 'Ganti umpan'); }
  // berputar di antara umpan yang dimiliki; kalau belum punya selain cacing, tawarkan membeli
  ganti() { const M = this.M, D = M.D, K = Object.keys(UMPAN), pny = K.filter((k) => k === 'cacing' || D.umpan[k] > 0); if (pny.length > 1) { D.pk = pny[(pny.indexOf(D.pk) + 1) % pny.length]; this.umpan(); return this.ket(`Umpan: ${UMPAN[D.pk][0]}. ${UMPAN[D.pk][1]}.`); } M.G.ui.dialog(`<h2>Beli umpan?</h2><p>Sekarang kamu memakai cacing. Umpan lain memancing ikan yang berbeda.</p>`, [...K.filter((k) => UMPAN[k][2]).map((k) => [k, `${UMPAN[k][0]} ${UMPAN[k][3]} buah, ${rupiah(UMPAN[k][2])}`]), ['batal', 'Nanti dulu', 'dua']], (k) => { if (UMPAN[k]) beliUmpan(M.G, k) && ((D.pk = k), this.umpan()); }); }
  // kartu singkat saat lomba: ikannya ditimbang lalu langsung dilepas
  kecil(q, x) { this.q.k.innerHTML = `<div class="pcl"><h2>${IKAN[q.j].nama}</h2><p><b data-asli>${teksBerat(q.g)}</b><b data-asli>+${x} XP</b></p><small>Ditimbang, lalu dilepas lagi.</small></div>`; }
  kartu(q, o) { const v = IKAN[q.j], h = hargaIkan(q), n = this.M.G.S.ikan.length; this.q.k.innerHTML = `<div class="pcl">${o.baru ? `<em>${I.buku}Baru di Buku Nusantara</em>` : o.rek ? '<em>Rekor barumu</em>' : ''}<h2>${v.nama}</h2><p><b data-asli>${teksBerat(q.g)}</b><b data-asli>${q.p.toFixed(q.p < 20 ? 1 : 0).replace('.', ',')} cm</b><b data-asli>+${o.x} XP</b></p><small>${v.legenda ? 'Lele tua penunggu danau. Kata orang, ia harus dikembalikan.' : `Laku sekitar ${rupiah(h)} di warung. Ember terisi ${n} dari 12.`}</small><div class="deret">${v.legenda ? '' : `<button class="tbl" data-p="simpan">Masukkan ember${kbd('Spasi', 'A')}</button>`}<button class="tbl ${v.legenda ? '' : 'dua'}" data-p="lepas">Lepaskan${kbd('L', 'X')}</button></div></div>`; }
}
export function beliUmpan(G, k) { const [n, , h, j] = UMPAN[k], S = G.S; if (S.uang < h) { G.toast(`Uangnya kurang ${rupiah(h - S.uang)}.`, 'bad'); return false; } G.uang(-h); const D = G.mnc.D; D.umpan[k] = (D.umpan[k] || 0) + j; G.audio.duit(); G.save(); G.toast(`${n} ${j} buah dibeli.`, 'ok'); return true; }
