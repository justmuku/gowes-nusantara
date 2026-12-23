// Lembar kecil berisi gerakan, dan di ruang main bareng: foto bareng & papan peringkat.
import { GERAK } from '../orang/gerak.js';
import { I } from './icons.js';
export class LembarGerak {
  constructor(root, G) { this.G = G; this.on = false; root.insertAdjacentHTML('beforeend', '<div id="gerak"><div class="grk"></div></div>'); this.el = root.querySelector('#gerak'); this.el.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) { if (e.target === this.el) this.tutup(); return; } G.audio.klik(); this.pilih(b.dataset.g); }); }
  buka() { const G = this.G, B = G.bareng, kk = G.kk.on; if (G.balap && !B.on) return; this.on = true; G.hud.in.jx = G.hud.in.jy = 0; this.daftar = Object.keys(GERAK).filter((g) => kk || g === 'lambai'); this.el.querySelector('.grk').innerHTML = `<div class="grb">${this.daftar.map((g, i) => `<button data-g="${g}">${GERAK[g].n}<kbd>${i + 1}</kbd></button>`).join('')}</div>${kk ? '' : '<small>Turun dari sepeda untuk gerakan lainnya.</small>'}${B.on ? `<div class="grd"><button class="tbl kecil2" data-g="foto" ${B.T.size && !G.balap ? '' : 'disabled'}>${I.kam}Foto bareng</button><button class="tbl dua kecil2" data-g="papan">${I.piala}Papan peringkat</button></div>` : ''}`; this.el.classList.add('on'); }
  tutup() { this.on = false; this.el.classList.remove('on'); }
  pilih(g) { const G = this.G; this.tutup(); if (g === 'foto') return G.bareng.ajakFoto(); if (g === 'papan') return G.ui.open('bareng'); this.main(g); }
  main(g) { const G = this.G, k = G.kk; if (!GERAK[g]) return; if (!k.on) { if (g === 'lambai') { G.sT = G.now + 2.2; G.bareng.gerak(g); } return; } if (k.fase !== 'jalan' || k.kerja || k.tj || k.tt) return; k.grk = { g, t: 0 }; k.lebur0(0.25); G.bareng.gerak(g); if (g !== 'joget') { for (const t of [...G.cerita.T.values(), ...G.rawat.mt.values(), ...G.acara.org]) if (t.d < 7) setTimeout(() => t.sapa(2), 500); } }
}
