// Obrolan ruang main bareng: baris singkat di layar gowes, dan panel untuk menulis.
import { I } from './icons.js';
import { T } from '../i18n/bahasa.js';
// urutannya jangan diubah: pemain lain menerima nomornya. Delapan pertama tampil di semua ruang, sisanya hanya saat main online
export const KALIMAT = ['Ayo gas!', 'Tunggu aku', 'Ke sini dong', 'Awas, hati-hati', 'Mantap!', 'Makan dulu yuk', 'Balapan?', 'Makasih!', 'Halo semua!', 'Ikut aku, yuk', 'Ke pantai, yuk', 'Ke gunung, yuk', 'Kumpul di alun-alun', 'Sepedamu keren', 'Maaf, ya', 'Sampai jumpa!'];
export class Obrolan {
  constructor(root, G) {
    this.G = G; this.on = false; root.insertAdjacentHTML('beforeend', `<div id="obl"></div><div id="obrol"><div class="obk"><div class="obh"><b>Obrolan</b><span id="obS"></span><button class="obg" data-o="gerak">Gerakan & foto</button><button data-o="tutup" aria-label="Tutup obrolan">${I.silang}</button></div><form class="obi"><input id="obI" maxlength="120" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Tulis pesan…" aria-label="Tulis pesan"><button class="tbl kecil2" type="submit">Kirim</button></form><div class="obc">${KALIMAT.map((t, i) => `<button data-o="c" data-i="${i}" ${i > 7 ? 'class="umm"' : ''}>${t}</button>`).join('')}</div><div class="obd" id="obD"></div></div></div>`);
    this.baris = root.querySelector('#obl'); this.el = root.querySelector('#obrol'); this.dft = root.querySelector('#obD'); this.inp = root.querySelector('#obI');
    this.el.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (e.target === this.el || b?.dataset.o === 'tutup') return this.tutup(); if (b?.dataset.o === 'gerak') { this.tutup(); return this.G.lbr.buka(); } if (b?.dataset.o === 'c') { if (this.G.bareng.umum) this.G.bareng.ucap(+b.dataset.i); else this.G.bareng.bicara(b.textContent); this.tutup(); } });
    this.el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const t = this.inp.value; if (!t.trim()) return; this.G.bareng.bicara(t); this.inp.value = ''; if (matchMedia('(pointer:coarse)').matches) this.tutup(); });
  }
  item(o) { const p = document.createElement('p'); if (o.n) { p.dataset.asli = ''; const b = document.createElement('b'); b.textContent = o.aku ? T(o.n) : o.n; b.style.color = o.w; p.append(b, ' '); } else p.className = 'sis'; p.append(o.t); return p; }
  tambah(o, dering) { if (this.on) { this.dft.prepend(this.item(o)); return; } const G = this.G; if (!G.jalan || G.paused) { if (o.n && !o.aku) this.tanda(1); return; } const p = this.item(o); this.baris.append(p); while (this.baris.children.length > 4) this.baris.firstChild.remove(); setTimeout(() => p.classList.add('hil'), 7000); setTimeout(() => p.remove(), 7700); if (o.n && !o.aku) this.tanda(1); if (dering) G.audio.blip?.(1046, 0.09, 0.07, 'sine', 1318, 0); }
  tanda(n) { this.bl = n ? (this.bl || 0) + 1 : 0; const b = this.G.hud.$('bOb'); b.dataset.n = this.bl > 9 ? '9+' : this.bl; b.classList.toggle('baru', !!this.bl); }
  buka() { const G = this.G; if (!G.bareng.on) return; this.on = true; this.tanda(0); this.baris.replaceChildren(); this.dft.replaceChildren(...[...G.bareng.obrol].reverse().map((o) => this.item(o))); this.el.querySelector('#obS').textContent = `${G.bareng.T.size + 1} orang`; this.el.classList.add('on'); this.el.classList.toggle('umum', G.bareng.umum); G.hud.keys = {}; if (!G.bareng.umum && !matchMedia('(pointer:coarse)').matches) this.inp.focus(); }
  tutup() { if (!this.on) return; this.on = false; this.inp.blur(); this.el.classList.remove('on'); }
}
