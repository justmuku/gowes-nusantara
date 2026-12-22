// HP di dalam game: order masuk seperti ojek online, pilih kerja, pesan pelanggan, bekal, dan galeri foto.
import { I } from './icons.js';
import { MAKAN, BEKAL_MAKS } from '../game/kedai.js';
import { kargo } from '../bike/catalog.js';
import { rupiah, mmss } from '../core/util.js';
import { semuaFoto, hapusFoto } from '../game/kamera.js';
const jr = (m) => (m > 950 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(10, Math.round(m / 10) * 10) + ' m'), acak = (L) => L[Math.floor(Math.random() * L.length)];
export class Ponsel {
  constructor(root, G) {
    this.G = G; this.on = false; this.lay = 'rumah'; this.tn = 22; this.psn = []; this.baru = 0; root.insertAdjacentHTML('beforeend', '<div id="ponsel"><div class="hpb"><div class="hpl"></div></div></div><div id="orderm"></div>'); this.el = root.querySelector('#ponsel'); this.lyr = root.querySelector('.hpl'); this.om = root.querySelector('#orderm');
    this.el.addEventListener('click', (e) => { if (e.target === this.el) return this.tutup(); const b = e.target.closest('[data-h]'); if (b) { G.audio.klik(); const [a, v] = b.dataset.h.split(':'); this.aksi(a, v); } }); this.om.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; G.audio.klik(); if (b.dataset.h === 'terima') { const q = this.tw; this.tutupTawaran(); q?.cb(); } else this.tolak(); });
  }
  buka(l = 'rumah') { const G = this.G; if (G.p.crash > 0 || G.jajan.on) return; this.on = true; G.hud.kunci(false); G.hud.eff = 0; G.hud.in.jx = G.hud.in.jy = 0; this.el.classList.add('on'); G.hud.el.classList.add('redup'); G.kk.hp = 1; if (this.baru && l === 'rumah') l = 'pesan'; this.pindah(l); this.jT = setInterval(() => this.jam(), 1000); }
  tutup() { this.on = false; clearInterval(this.jT); this.el.classList.remove('on'); this.G.hud.el.classList.remove('redup'); this.G.kk.hp = 0; }
  pindah(l) { this.lay = l; if (l === 'pesan') { this.baru = 0; this.tanda(); } this.gambar(); }
  tanda() { this.G.hud.$('hp').classList.toggle('ada', this.baru > 0); }
  jam() { const e = this.lyr.querySelector('.hpj'); if (e) e.textContent = this.pukul(); }
  pukul() { const J = this.G.S.jam; return `${String(Math.floor(J)).padStart(2, '0')}.${String(Math.floor(J % 1 * 60)).padStart(2, '0')}`; }
  pesan(dr, t) { this.psn.unshift({ dr, t, j: this.pukul() }); this.psn.length = Math.min(12, this.psn.length); if (this.on && this.lay === 'pesan') this.gambar(); else { this.baru++; this.tanda(); } this.G.audio.blip(880, 0.09, 0.09, 'sine', 1320); }
  aksi(a, v) {
    const G = this.G, S = G.S; switch (a) {
      case 'tutup': this.tutup(); break; case 'ke': this.pindah(v); break; case 'peta': this.tutup(); G.ui.open('peta'); break; case 'kamera': this.tutup(); G.kamera.buka(v === 'depan'); break;
      case 'online': S.set.online = S.set.online === false; this.tn = 12; G.save(); this.gambar(); break; case 'ambil': { const o = G.jobs.offers[+v]; if (o && !o.kunci && !G.misi) { this.tutup(); this.terima(o); } break; }
      case 'segar': G.jobs.refresh(G.p, S.lv, kargo(G.B), true); this.gambar(); break; case 'batal': if (this.yakin) { this.yakin = 0; G.batalMisi(); } else this.yakin = 1; this.gambar(); break;
      case 'bekal': this.tutup(); G.pakaiBekal(v); break; case 'warung': { const n = G.kedai.terdekat(G.p); if (n) { this.tutup(); G.mampirKe(n.k); } break; } case 'foto': this.ft = v; this.pindah('foto'); break; case 'hapus': hapusFoto(+this.ft).then(() => this.pindah('galeri')); break;
      case 'unduh': { const q = this.fL?.find((f) => f.id === +this.ft); if (q) { const l = document.createElement('a'); l.href = q.d; l.download = `gowes-${q.id}.jpg`; l.click(); } break; }
    }
  }
  // ---- order masuk ----
  step(dt) {
    const G = this.G, S = G.S; if (this.tw) { this.tT -= dt; const b = this.om.querySelector('s'); if (b) b.style.transform = `scaleX(${Math.max(0, this.tT / 16).toFixed(3)})`; if ((this.dT -= dt) < 0) { this.dT = 1.7; this.dering(); } if (this.tT <= 0 || G.misi || G.balap) this.tolak(this.tT <= 0); return; }
    if (S.set.online === false || G.misi || G.balap || G.p.crash > 0 || this.on || G.jajan.on || G.kamera?.on || G.mampir || G.acak.e) return; if ((this.tn -= dt) < 0) this.tawar();
  }
  dering() { const a = this.G.audio; for (const [i, f] of [784, 988, 784, 1175].entries()) a.blip(f, 0.12, 0.1, 'triangle', f, i * 0.13); window.AndroidBridge?.vibrate?.(90); }
  tawar() { const G = this.G, S = G.S, L = G.jobs.refresh(G.p, S.lv, kargo(G.B), true).filter((o) => !o.kunci); this.tn = 40 + Math.random() * 60; if (!L.length) return; const o = acak(L), d = Math.hypot(o.dari.x - G.p.x, o.dari.z - G.p.z); this.tawaran({ judul: 'Order masuk', harga: rupiah(o.bayar), isi: o.isi, kecil: `Ambil di ${o.dari.nama}, ${jr(d)}<br>Antar ke ${o.untuk}, ${o.ke[o.ke.length - 1].area}, ${jr(o.L)}`, ya: 'Terima', tidak: 'Tolak', order: 1, cb: () => this.terima(o) }); }
  // kartu tawaran di atas layar: order masuk, tantangan sprint, undangan main bareng
  tawaran(q) { this.tw = q; this.tT = 16; this.dT = 0; this.om.innerHTML = `<div><h4>${q.judul}<em>${q.harga}</em></h4><p>${q.isi}</p><small>${q.kecil}</small><u><s></s></u><div class="deret"><button class="tbl dua kecil2" data-h="tolak">${q.tidak}</button><button class="tbl kecil2" data-h="terima">${q.ya}</button></div></div>`; this.om.classList.add('on'); this.G.hud.el.classList.add('order'); }
  tutupTawaran() { this.tw = null; this.om.classList.remove('on'); this.G.hud.el.classList.remove('order'); }
  tolak(lewat) { const o = this.tw?.order; this.tutupTawaran(); if (!o) return; this.tn = 45 + Math.random() * 50; if (lewat) this.G.toast('Order lewat. Nanti ada lagi.'); }
  terima(o) { const G = this.G; if (!o) return; this.tutupTawaran(); G.terimaOrder(o); this.pesan(o.untuk, acak([`Kak, saya pesan ${o.isi.toLowerCase()} ya. Alamat di ${o.ke[0].area}.`, `Tolong diantar ke ${o.ke[0].area} ya, Kak. Saya tunggu.`, 'Siap ditunggu, Kak. Hati-hati di jalan.'])); this.tn = 60; }
  diambil(m) { this.pesan(m.dari.nama, acak([`${m.isi} sudah siap, silakan dibawa.`, 'Sudah saya bungkus rapi. Jangan miring-miring ya.', 'Ini pesanannya. Titip sampai tujuan!'])); }
  // ---- layar ----
  gambar() { const G = this.G, S = G.S, c = G.sky.cuaca, H = { rumah: () => this.rumah(), order: () => this.order(), pesan: () => this.kotak(), bekal: () => this.tas(), galeri: () => this.galeri(), foto: () => this.lihat() }[this.lay](); this.lyr.innerHTML = `<div class="hps"><b class="hpj">${this.pukul()}</b><span>${I[c.ikon] || ''}${c.nama}</span><span class="hpu">${rupiah(S.uang)}</span></div><div class="hpi ${this.lay}">${H}</div><div class="hpn">${this.lay === 'rumah' ? '' : `<button data-h="ke:${this.lay === 'foto' ? 'galeri' : 'rumah'}">Kembali</button>`}<button data-h="tutup">Tutup HP</button></div>`; }
  rumah() { const G = this.G, m = G.misi, n = Object.values(G.S.bekal || {}).reduce((a, q) => a + q, 0), A = [['ke:order', 'kerja', 'Order', G.S.set.online === false ? 'Offline' : 'Online'], ['ke:pesan', 'pesan', 'Pesan', this.psn.length || ''], ['kamera:belakang', 'kam', 'Kamera', ''], ['kamera:depan', 'orang', 'Selfie', ''], ['ke:galeri', 'galeri', 'Galeri', ''], ['ke:bekal', 'makan', 'Bekal', n || ''], ['peta', 'peta', 'Peta', ''], ['warung', 'lokasi', 'Warung', 'terdekat']]; return `${m ? `<button class="hpt" data-h="ke:order"><b>${m.fase === 'ambil' ? 'Ambil di ' + m.dari.nama : 'Antar ke ' + m.untuk}</b><span>${m.isi}, ${rupiah(m.bayar)}</span></button>` : ''}<div class="hpg">${A.map(([a, i, t, k]) => `<button data-h="${a}"><i class="ik-${i}">${I[i]}</i>${t}<small>${k}</small></button>`).join('')}</div>`; }
  order() {
    const G = this.G, S = G.S, m = G.misi, on = S.set.online !== false; let h = `<div class="hpo"><div><b>Terima order masuk</b><small>${on ? 'Order baru akan muncul di layar' : 'Tidak ada order yang masuk'}</small></div><button class="gsr ${on ? 'on' : ''}" data-h="online" aria-label="Terima order masuk"></button></div>`;
    if (m) { const a = m.fase === 'ambil'; return h + `<div class="hpk aktif"><h4>${m.J.nama}<em>${rupiah(m.bayar)}</em></h4><p>${m.isi}</p><ol><li class="${a ? 'kini' : 'sudah'}">Ambil di ${m.dari.nama}</li><li class="${a ? '' : 'kini'}">Antar ke ${m.untuk}, ${m.ke[m.i || 0].area}${m.ke.length > 1 ? ` (${(m.i || 0) + 1} dari ${m.ke.length})` : ''}</li></ol>${!a && m.batas ? `<small>Sisa waktu ${mmss(Math.max(0, m.batas - m.t))}. Kondisi barang ${Math.round(Math.max(0, m.mutu) * 100)}%.</small>` : `<small>${m.J.ket}</small>`}<button class="tbl dua kecil2" data-h="batal">${this.yakin ? 'Yakin batalkan?' : 'Batalkan order'}</button></div>`; } this.yakin = 0;
    const L = G.jobs.refresh(G.p, S.lv, kargo(G.B)); return h + L.map((o, i) => `<div class="hpk ${o.kunci ? 'kun' : ''}"><h4>${o.isi}<em>${rupiah(o.bayar)}</em></h4><small>${o.kunci || `${o.dari.nama} ke ${o.ke[o.ke.length - 1].area}. ${jr(o.L)}, ${o.batas ? mmss(o.batas) + ' menit' : 'santai'}`}</small>${o.kunci ? '' : `<button class="tbl kecil2" data-h="ambil:${i}">Ambil</button>`}</div>`).join('') + '<button class="tbl dua kecil2" data-h="segar">Cari order lain</button>';
  }
  kotak() { return this.psn.length ? this.psn.map((q) => `<div class="hpk"><h4>${q.dr}<em>${q.j}</em></h4><p>${q.t}</p></div>`).join('') : '<p class="ksg">Belum ada pesan. Pelanggan akan mengabari di sini setelah kamu ambil order.</p>'; }
  tas() { const B = Object.entries(this.G.S.bekal || {}); return B.length ? B.map(([i, n]) => `<div class="hpk"><h4>${MAKAN[i][0]}<em>${n}</em></h4><small>Perut +${Math.round(MAKAN[i][2] * 100)}, tenaga +${Math.round(MAKAN[i][3] * 100)}</small><button class="tbl kecil2" data-h="bekal:${i}">Pakai</button></div>`).join('') : `<p class="ksg">Tas kosong. Beli roti, pisang, atau minuman di warung lalu pilih Bungkus. Muat ${BEKAL_MAKS} buah.</p><button class="tbl kecil2" data-h="warung">Tunjukkan warung terdekat</button>`; }
  galeri() { semuaFoto().then((L) => { this.fL = L; const e = this.lyr.querySelector('.galeri'); if (e) e.innerHTML = L.length ? L.map((f) => `<button data-h="foto:${f.id}" style="background-image:url(${f.k})" aria-label="Foto di ${f.t}"></button>`).join('') : '<p class="ksg">Belum ada foto. Buka Kamera lalu tekan tombol bulat.</p>'; }); return ''; }
  lihat() { const f = this.fL?.find((q) => q.id === +this.ft); return f ? `<img src="${f.d}" alt="Foto di ${f.t}"><div class="deret"><span>${f.t}, ${new Date(f.id).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span><button class="tbl dua kecil2" data-h="hapus">Hapus</button>${window.AndroidBridge?.simpanFoto ? '' : '<button class="tbl kecil2" data-h="unduh">Unduh</button>'}</div>` : ''; }
}
