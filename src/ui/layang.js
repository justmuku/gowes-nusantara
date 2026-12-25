// Panel adu layangan: kekuatan dua benang, aba-aba gerak lawan, dan satu tombol tarik (dilepas = mengulur).
import * as THREE from 'three';
import { kbd } from './kendali.js';
import { cara } from '../core/alat.js';
import { laju } from '../game/gelas.js';
import { teksSiap } from './adu.js';
import { clamp } from '../core/util.js';
const v = new THREE.Vector3();
export class PanelLayang {
  constructor(root, M) {
    this.M = M; root.insertAdjacentHTML('beforeend', `<div id="lyg"><div class="lyt"><div class="lyb a"><b>Benangmu</b><u><i></i></u><s><i></i></s><em data-asli></em></div><p class="svp"></p><div class="lyb b"><b></b><u><i></i></u><s><i></i></s><em data-asli></em></div><button data-p="henti" class="tbl dua">Selesai${kbd('Esc', 'B')}</button></div><span class="lyk a">Kamu</span><span class="lyk b"></span><div class="lyc"><div class="svb" role="button" tabindex="0"><span>Tarik</span><i class="svq">${kbd('Spasi', 'A')}</i></div></div><div class="pch"></div></div>`);
    const e = (this.el = root.querySelector('#lyg')), q = (s) => e.querySelector(s); this.q = { p: q('.svp'), b: q('.svb'), a: q('.lyb.a u i'), l: q('.lyb.b u i'), va: q('.lyb.a s i'), vl: q('.lyb.b s i'), sa: q('.lyb.a em'), sl: q('.lyb.b em'), t: q('.svb span'), n: q('.lyb.b b'), ka: q('.lyk.a'), kb: q('.lyk.b'), h: q('.pch') }; const P = this.q.b; let id = null; P.addEventListener('pointerdown', (x) => { if (id !== null) return; id = x.pointerId; try { P.setPointerCapture(id); } catch {} M.tekan(1); }); const up = (x) => { if (x.pointerId !== id) return; id = null; M.tekan(0); }; P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up); P.addEventListener('contextmenu', (x) => x.preventDefault());
    e.addEventListener('click', (x) => { const b = x.target.closest('[data-p]'); if (!b) return; M.G.audio.klik(); if (b.dataset.p === 'lagi') M.ronde(); else M.henti(); });
  }
  buka() { const mp = this.M.mp; this.el.classList.add('on'); this.el.classList.toggle('mp', !!mp); this.q.n.textContent = mp ? this.M.lw : `Benang ${this.M.lw}`; this.q.kb.textContent = this.M.lw; for (const o of [this.q.n, this.q.kb]) if (mp) o.dataset.asli = ''; else delete o.dataset.asli; this.q.t.textContent = 'Tarik'; this.tt = ''; if (mp) this.skor([0, 0]); }
  // kemenangan ronde sebagai bulatan di samping nama
  skor([a, b]) { this.q.sa.textContent = '●'.repeat(a) + '○'.repeat(2 - a); this.q.sl.textContent = '●'.repeat(b) + '○'.repeat(2 - b); }
  tutup() { this.el.classList.remove('on', 'sil', 'tkn'); }
  ket(t) { if (t !== this.k0) { this.k0 = t; this.q.p.textContent = t; } }
  atur(f) { this.el.dataset.f = f; this.k0 = null; if (f !== 'usai') this.q.h.innerHTML = ''; this.ket(f === 'naik' ? (this.M.mp ? 'Benang yang bergerak lebih cepat memotong. Ganti tarik dan ulur sebelum gerakmu melambat.' : 'Layangannya naik dulu.') : f === 'putus' ? (this.M.kal === this.M.L ? `Benang ${this.M.lw} putus!` : 'Benangmu putus!') : ''); }
  silang(v) { this.el.classList.toggle('sil', !!v); }
  langkah(M) {
    const e = this.el, W = innerWidth, H = innerHeight, c = M.G.cam; this.q.a.style.transform = `scaleX(${clamp(M.P.kt)})`; this.q.l.style.transform = `scaleX(${clamp(M.L.kt)})`; e.classList.toggle('tkn', !!M.tk); if (M.mp) return this.langkahAdu(M, W, H, c);
    if (M.f === 'adu') { if (!M.ge) this.ket(cara('Geser layar untuk mengarahkan. Silangkan benangmu dengan benangnya.', 'Arahkan dengan tombol A dan D. Silangkan benangmu dengan benangnya.', 'Arahkan dengan stik kiri. Silangkan benangmu dengan benangnya.')); else this.ket(M.L.md ? `${M.lw} menarik. Lepas tombolnya!` : `${M.lw} mengulur. Tarik!`); e.dataset.l = M.ge ? (M.L.md ? 'u' : 't') : ''; }
    this.nama(M, W, H, c);
  }
  // meteran tipis = laju gerak benang. Saat mulai turun, waktunya berganti
  langkahAdu(M, W, H, c) {
    const a = laju(M.P.tu || 0), b = laju(M.L.tu || 0), t = M.tk ? 'Lepas: ulur' : 'Tahan: tarik'; this.q.va.style.transform = `scaleX(${M.f === 'adu' ? a : 0})`; this.q.vl.style.transform = `scaleX(${M.f === 'adu' ? b : 0})`; if (this.tt !== t) { this.tt = t; this.q.t.textContent = t; }
    if (M.f === 'adu') { const lm = M.P.tu > 1.55, kl = b > a + 0.2; this.ket(!M.ge ? cara('Geser layar untuk mengarahkan. Silangkan benangmu dengan benangnya.', 'Arahkan dengan tombol A dan D. Silangkan benangmu dengan benangnya.', 'Arahkan dengan stik kiri. Silangkan benangmu dengan benangnya.') : lm ? (M.tk ? 'Gerakmu melambat. Lepas!' : 'Gerakmu melambat. Tarik!') : kl ? 'Benangnya lebih cepat!' : a > b + 0.2 ? 'Benangmu lebih cepat. Tahan!' : 'Sama kuat.'); this.el.dataset.l = M.ge ? (lm || kl ? 'u' : 't') : ''; }
    this.nama(M, W, H, c);
  }
  nama(M, W, H, c) {
    let l = null; for (const [o, k] of [[M.P, this.q.ka], [M.L, this.q.kb]]) { v.copy(o.K).project(c); const ok = v.z < 1 && !o.pt && M.f !== 'usai'; k.style.opacity = ok ? 1 : 0; if (!ok) continue; const x = clamp((v.x * 0.5 + 0.5) * W, 40, W - 40); let y = clamp((0.5 - v.y * 0.5) * H - 40, this.q.p.parentNode.offsetHeight + 40, H - 90); /* dua nama yang berimpit ditumpuk rapi */ if (l && Math.abs(x - l[0]) < 78 && Math.abs(y - l[1]) < 27) y = l[1] + 27; l = [x, y]; k.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
  }
  hasilAdu(mn, x, [a, b], wo) { const [m, w] = this.M.G.adu.rekor('layang'); this.ket(''); this.q.h.innerHTML = `<div class="pcl"><h2>${mn ? 'Kamu menang!' : 'Layanganmu putus'}</h2><small>${wo ? 'Lawanmu pergi di tengah permainan.' : `Skor akhir ${a} banding ${b}.`} +${x} XP. Menang ${w} dari ${m} kali.</small><p class="ads"></p><div class="deret"><button class="tbl" data-p="lagi">Adu lagi${kbd('Spasi', 'A')}</button><button class="tbl dua" data-p="henti">Selesai${kbd('Esc', 'B')}</button></div></div>`; }
  siap() { const p = this.q.h.querySelector('.ads'), A = this.M.G.adu; if (!p || !A.s) return; const t = teksSiap(A); if (p.textContent !== t) p.textContent = t; const b = this.q.h.querySelector('[data-p=lagi]'), d = A.s.P.length < 2 || A.s.mau.has(A.id); if (b.disabled !== d) b.disabled = d; }
  hasil(mn, x) { const D = this.M.D; this.ket(''); this.q.h.innerHTML = `<div class="pcl"><h2>${mn ? 'Kamu menang!' : 'Layanganmu putus'}</h2><small>${mn ? `Layangan ${this.M.lw} hanyut terbawa angin.` : 'Kalau lawan menarik, lepas tombolnya. Kalau dia mengulur, tarik.'} +${x} XP. Menang ${D.menang} dari ${D.main} kali.</small><div class="deret"><button class="tbl" data-p="lagi">Adu lagi${kbd('Spasi', 'A')}</button><button class="tbl dua" data-p="henti">Selesai${kbd('Esc', 'B')}</button></div></div>`; }
}
