// Obrolan main bareng: baris singkat di layar gowes, dan panel untuk membaca dan mengetik.
// Di HP, papan ketik layar menutupi sebagian besar layar lanskap. Panel ini menempati bagian yang masih terlihat saja, dan kotak ketiknya selalu di dasar bagian itu.
import { I } from './icons.js';
import { T } from '../i18n/bahasa.js';
// kalimat cepat, sekali ketuk. Urutannya jangan diubah: di ruang umum yang dikirim nomornya, dan pemain lain membacanya dalam bahasanya sendiri
export const KALIMAT = ['Ayo gas!', 'Tunggu aku', 'Ke sini dong', 'Awas, hati-hati', 'Mantap!', 'Makan dulu yuk', 'Balapan?', 'Makasih!', 'Halo semua!', 'Ikut aku, yuk', 'Ke pantai, yuk', 'Ke gunung, yuk', 'Kumpul di alun-alun', 'Sepedamu keren', 'Maaf, ya', 'Sampai jumpa!'];
const sentuh = () => matchMedia('(pointer:coarse)').matches;
export class Obrolan {
  constructor(root, G) {
    this.G = G; this.on = false; root.insertAdjacentHTML('beforeend', `<div id="obl"></div><div id="obrol"><div class="obk"><div class="obh"><b>Obrolan</b><span id="obS"></span><button class="obg" data-o="gerak">Gerakan & foto</button><button data-o="tutup" aria-label="Tutup obrolan">${I.silang}</button></div><div class="obd" id="obD"></div><div class="obc">${KALIMAT.map((t, i) => `<button data-o="c" data-i="${i}">${t}</button>`).join('')}</div><form class="obi"><button type="button" class="obq" data-o="cepat" aria-label="Kalimat cepat" aria-expanded="false">${I.kilat}</button><input id="obI" maxlength="120" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Tulis pesan…" aria-label="Tulis pesan"><button class="tbl kecil2" type="submit">Kirim</button></form></div></div>`);
    this.baris = root.querySelector('#obl'); const el = this.el = root.querySelector('#obrol'); this.dft = root.querySelector('#obD'); const inp = this.inp = root.querySelector('#obI'); this.tk = document.createElement('p'); this.tk.className = 'sis tk';
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'), B = this.G.bareng; if (e.target === el) return this.tutup(); if (!b) return; switch (b.dataset.o) {
      case 'tutup': return this.tutup(); case 'gerak': this.tutup(); return this.G.lbr.buka(); case 'cepat': return this.cepat(!el.classList.contains('cepat'));
      case 'c': if (B.ucap(+b.dataset.i) && !this.fokus) this.tutup(); return;
      case 'siapa': return this.pilihan(b.closest('p')); case 'bisu': B.bisukan(b.dataset.id, true); this.isi(); return this.sela('Kamu tidak akan melihat pesannya lagi. Dengarkan lagi lewat menu Main bareng.'); case 'lapor': this.tutup(); return this.G.ui.laporkan(b.dataset.id); } });
    // tombolnya tidak mengambil fokus, supaya papan ketik HP tidak naik turun tiap kali mengirim
    el.querySelector('.obi').addEventListener('mousedown', (e) => { if (e.target !== inp) e.preventDefault(); }); el.querySelector('.obc').addEventListener('mousedown', (e) => e.preventDefault());
    el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); if (!inp.value.trim()) return sentuh() ? undefined : this.tutup(); if (this.G.bareng.bicara(inp.value)) inp.value = ''; });
    inp.addEventListener('input', () => this.G.bareng.ngetik(!!inp.value.trim())); inp.addEventListener('keydown', (e) => { if (e.code && e.keyCode !== 229) this.fisik = 1; if (e.key === 'Escape') { e.stopPropagation(); this.tutup(); } });
    inp.addEventListener('focus', () => { this.fokus = true; clearTimeout(this.kT); this.kT = setTimeout(() => { this.kira = 1; this.muat(); }, 800); this.muat(); }); inp.addEventListener('blur', () => { this.fokus = false; clearTimeout(this.kT); this.kira = 0; this.G.bareng.ngetik(false); this.muat(); });
    const m = () => this.muat(); window.visualViewport?.addEventListener('resize', m); window.visualViewport?.addEventListener('scroll', m); addEventListener('resize', m); window.__onKetik = (px) => { this.kb = px; this.muat(); };
  }
  // bagian layar yang tidak tertutup papan ketik. APK melaporkan tingginya sendiri; browser mengecilkan visualViewport; kalau dua-duanya diam, diperkirakan
  muat() {
    if (!this.on) return; const v = window.visualViewport, H = innerHeight, W = innerWidth, st = this.el.style; if (!this.H0 || this.W0 !== W || H > this.H0) { this.H0 = H; this.W0 = W; } const at = Math.max(0, v?.offsetTop || 0); let t = Math.min(v?.height || H, H - at - Math.max(0, (this.kb || 0) - (this.H0 - H))), ada = this.H0 - t > 110;
    if (!ada && this.fokus && this.kira && this.kb === undefined && !this.fisik && sentuh()) { t = H * (W > H ? 0.44 : 0.52); ada = true; } st.setProperty('--ot', at + 'px'); st.setProperty('--oh', Math.max(110, t) + 'px'); this.el.classList.toggle('ketik', !!this.fokus && ada); this.dasar();
  }
  dasar() { this.dft.scrollTop = this.dft.scrollHeight; }
  item(o) { const p = document.createElement('p'); if (o.n) { p.dataset.asli = ''; if (o.aku) p.className = 'aku'; const b = document.createElement(o.id && this.on ? 'button' : 'b'); b.textContent = o.aku ? T(o.n) : o.n; b.style.color = o.w; if (o.id && this.on) { b.dataset.o = 'siapa'; p.dataset.id = o.id; } p.append(b, ' '); } else p.className = 'sis'; p.append(o.t); return p; }
  tambah(o, dering) {
    if (this.on) { const d = this.dft, bawah = d.scrollHeight - d.scrollTop - d.clientHeight < 60; d.insertBefore(this.item(o), this.tk.parentNode === d ? this.tk : null); if (bawah || o.aku) this.dasar(); return; }
    const G = this.G; if (!G.jalan || G.paused) { if (o.n && !o.aku) this.tanda(1); return; } const p = this.item(o); this.baris.append(p); while (this.baris.children.length > 4) this.baris.firstChild.remove(); setTimeout(() => p.classList.add('hil'), 7000); setTimeout(() => p.remove(), 7700); if (o.n && !o.aku) this.tanda(1); if (dering) G.audio.blip?.(1046, 0.09, 0.07, 'sine', 1318, 0);
  }
  // keterangan yang hanya muncul di layar sendiri
  sela(t) { if (this.on) this.tambah({ t }); else this.G.toast(t, '', 3200); this.dasar(); }
  // ketuk nama orang: bisukan atau laporkan
  pilihan(p) { const ada = p.querySelector('.obs'); this.dft.querySelectorAll('.obs').forEach((e) => e.remove()); if (ada) return; const B = this.G.bareng, id = p.dataset.id, s = document.createElement('span'); s.className = 'obs'; if (!B.T.has(id)) s.textContent = T('Orangnya sudah pergi.'); else for (const [a, t] of B.umum ? [['bisu', 'Bisukan'], ['lapor', 'Laporkan']] : [['bisu', 'Bisukan']]) { const b = document.createElement('button'); b.dataset.o = a; b.dataset.id = id; b.textContent = T(t); s.append(b); } p.append(s); s.scrollIntoView({ block: 'nearest' }); }
  tanda(n) { this.bl = n ? (this.bl || 0) + 1 : 0; const b = this.G.hud.$('bOb'); b.dataset.n = this.bl > 9 ? '9+' : this.bl; b.classList.toggle('baru', !!this.bl); }
  isi() { this.dft.replaceChildren(...this.G.bareng.obrol.map((o) => this.item(o))); if (this.G.bareng.umum && this.G.S.set.obrol === 0) this.dft.append(this.item({ t: 'Pesan pemain lain sedang disembunyikan. Nyalakan lagi di Setelan, bagian Dunia.' })); this.dasar(); }
  cepat(on) { this.el.classList.toggle('cepat', on); this.el.querySelector('.obq').setAttribute('aria-expanded', on); this.dasar(); }
  hidup() { const B = this.G.bareng; if (!this.on) return; const n = B.T.size, L = B.pengetik, s = this.el.querySelector('#obS'), t = n ? `${n + 1} orang` : 'baru kamu di sini'; if (this.nS !== t) { this.nS = t; s.textContent = t; } const k = !L.length ? '' : L.length > 1 ? 'Beberapa orang sedang mengetik…' : `${L[0].nama} sedang mengetik…`; if (k !== this.nK) { this.nK = k; const d = this.dft, bawah = d.scrollHeight - d.scrollTop - d.clientHeight < 60; if (k) { this.tk.textContent = k; d.append(this.tk); } else this.tk.remove(); if (bawah) this.dasar(); } }
  buka() { const G = this.G; if (!G.bareng.on || this.on) return; this.on = true; this.nS = this.nK = null; this.H0 = 0; this.tanda(0); this.baris.replaceChildren(); this.el.classList.add('on'); this.cepat(!!G.kendali?.nv); this.isi(); this.muat(); this.hidup(); this.det = setInterval(() => this.hidup(), 400); G.hud.keys = {}; if (!sentuh()) this.inp.focus(); }
  tutup() { if (!this.on) return; clearInterval(this.det); this.inp.blur(); this.on = false; this.el.classList.remove('on', 'ketik'); }
}
