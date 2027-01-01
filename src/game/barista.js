// Kerja barista di kedai kopi: membaca pesanan, menggiling, memadatkan, menyeduh, mengukus susu, dan menuang latte art.
// Meja barnya adegan 3D tersendiri (kopi3d.js); di sini aturan mainnya, masukan jari, penilaian, dan tombol.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { MAKAN } from './kedai.js';
import { diCafe } from '../world/cafe.js';
import { SUMBAR, KDG } from '../world/daerah.js';
import { tirai } from '../ui/tirai.js';
import { rupiah, clamp } from '../core/util.js';
import { T } from '../i18n/bahasa.js';
import { Kopi3D, JB } from './kopi3d.js';

const PI = Math.PI;
// tahap: ukur = tahan lalu lepas di rentang hijau; putar = geser melingkar; lukis = tuang susu dengan jari
const ukur = (gambar, judul, petunjuk, lo, hi, maks, laju, satuan) => ({ jenis: 'ukur', gambar, judul, petunjuk, lo, hi, maks, laju, satuan });
const GILING = ukur('giling', 'Giling biji', 'Tahan untuk menggiling, lepas di 17 sampai 19 gram.', 17, 19, 24, 6, 'g');
const PADAT = ukur('padat', 'Padatkan bubuk', 'Tahan untuk menekan tamper, lepas saat tekanannya pas.', 14, 18, 26, 9, 'kg');
const SEDUH = ukur('seduh', 'Seduh espresso', 'Tahan selama ekstraksi, lepas di detik 25 sampai 30, sebelum pahit.', 25, 30, 40, 7, 's');
const SUSU = ukur('susu', 'Kukus susu', 'Tahan untuk mengukus, lepas di 58 sampai 66 derajat.', 58, 66, 90, 13, '°C');
const putar = (gambar, judul, petunjuk, putaran) => ({ jenis: 'putar', gambar, judul, petunjuk, putaran });
const LUKIS = { jenis: 'lukis', judul: 'Tuang latte art', petunjuk: 'Sentuh dan geser di atas cangkir untuk menuang susu. Buat pola yang seimbang kiri dan kanan.' };
const BUNYI = { giling: [430, 520, 3.5, 0.10], seduh: [900, 700, 1.2, 0.035], susu: [5200, 3800, 0.8, 0.07], air: [1500, 1100, 1.1, 0.045], aren: [600, 500, 1.5, 0.02], sendok: [2600, 1800, 1, 0.025] }; // nada, nada akhir, tajam, keras
const RESEP = {
  kopi: [ukur('sendok', 'Takar kopi bubuk', 'Tahan untuk menyendok, lepas di 10 sampai 12 gram.', 10, 12, 18, 4, 'g'), ukur('air', 'Tuang air mendidih', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%'), putar('aduk', 'Aduk', 'Geser melingkar di atas gelas, tiga putaran, jangan terburu-buru.', 3)],
  latte: [GILING, PADAT, SEDUH, SUSU, LUKIS],
  kopiaren: [GILING, PADAT, SEDUH, ukur('aren', 'Tuang gula aren', 'Tahan untuk menuang gula aren, lepas tepat di garis.', 18, 26, 100, 16, '%'), ukur('air', 'Tuang susu segar', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%')],
  kopiseduh: [ukur('giling', 'Giling biji', 'Tahan untuk menggiling, lepas di 14 sampai 16 gram.', 14, 16, 22, 5, 'g'), putar('tuang', 'Tuang air melingkar', 'Geser melingkar pelan untuk menyiram bubuk, empat putaran.', 4)],
  tehtalua: [putar('kocok', 'Kocok kuning telur', 'Geser melingkar cepat sampai telurnya mengembang.', 8), ukur('air', 'Tuang teh panas', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%')],
};
// menu terbuka sedikit demi sedikit sesuai jumlah pelanggan yang sudah dilayani
export const BUKA = SUMBAR ? [['kopi', 0], ['tehtalua', 1], ['latte', 3], ['kopiaren', 6]] : [['kopi', 0], ['latte', 2], ['kopiaren', 5], ['kopiseduh', 9]];
const TAMU = KDG ? ['Amang Udin', 'Galuh Nisa', 'Julak Ahmad', 'Acil Norma', 'Utuh Rahman'] : SUMBAR ? ['Uda Rizal', 'Uni Sari', 'Mak Etek', 'Bundo Ani', 'Ajo Buyuang'] : ['Mas Bima', 'Mbak Sari', 'Pak Darto', 'Bu Ratna', 'Kak Dito'];
export const diMeja = (a, b) => a > -4.6 && a < -0.4 && b > -1.5 && b < 0.3;

export class Barista extends Aktif {
  constructor(G) { super(G); this.ps = null; }
  ajak() { if (this.sb) return; const G = this.G; this.sb = 1; this.asal = { x: G.p.x, z: G.p.z, yaw: G.kk.yaw }; tirai('Memakai celemek…', () => { this.sb = 0; if (G.kk.on && !G.akt && G.p.crash <= 0) this.mulai(); }, 380); }
  mulai() { const q = this.G.world.cafe, [x, z] = diCafe(q, -3.05, -2.5); this.pasang({ x, z, yaw: q.yaw }); this.G.kk.lebur0(0.01); this.n = 0; this.dapat = 0; this.buat(); this.pesanan(); }
  layani() { return this.G.S.stat.barista || 0; }
  pesanan() {
    const ada = BUKA.filter(([, n]) => n <= this.layani()).map(([id]) => id);
    /* menu yang baru terbuka langsung muncul sebagai pesanan berikutnya */
    const baru = BUKA.find(([, n]) => n && n === this.layani()); const id = baru ? baru[0] : ada[(Math.random() * ada.length) | 0];
    this.ps = { id, nama: TAMU[(this.layani() + this.n) % TAMU.length], nilai: [], i: -1, t: 0 }; this.hasil = null; this.tahap = null; this.tampil();
  }
  buat() {
    this.pg = this.G.kopi3d ||= new Kopi3D(this.G); this.pg.potret(); this.pg.langsung = 1; this.pg.sx = 0;
    const e = this.el = document.createElement('div'); e.id = 'barista'; e.innerHTML = '<div class="brs-kp"></div><div class="brs-bw"><div class="brs-uk"><b></b><div class="brs-bt2"><i></i><u></u></div><span></span></div><div class="brs-bt"></div></div>'; document.body.appendChild(e); this.eU = e.querySelector('.brs-uk'); this.jr = [0, 0];
    e.addEventListener('pointerdown', (ev) => {
      const b = ev.target.closest('[data-n]'); ev.preventDefault(); this.nT = (this.nT || 0) + 1; if (b) { const a = b.dataset.n; if (a === 'tahan') { b.setPointerCapture(ev.pointerId); this.tahan(1); b.onpointerup = b.onpointercancel = () => this.tahan(0); } else this[a](); return; }
      e.setPointerCapture(ev.pointerId); this.jr = [ev.clientX, ev.clientY]; this.turun = 1; const h = this.tahap; if (h) { h.sudut = null; if (h.d.jenis === 'ukur') this.tahan(1); } });
    e.addEventListener('pointermove', (ev) => { if (this.turun) this.jr = [ev.clientX, ev.clientY]; });
    const naik = () => { if (!this.turun) return; this.turun = 0; if (this.tahap?.d.jenis === 'ukur') this.tahan(0); }; e.addEventListener('pointerup', naik); e.addEventListener('pointercancel', naik);
  }
  tampil() {
    const ps = this.ps, h = this.tahap, R = RESEP[ps.id], nama = T(MAKAN[ps.id][0]); let atas, bt = [];
    if (this.hasil) { atas = `<b>${'★'.repeat(this.hasil.bintang)}${'☆'.repeat(5 - this.hasil.bintang)}</b> ${T(this.hasil.kata)}<br>${T('Upah')} ${rupiah(this.hasil.upah)}, ${T('tip')} ${rupiah(this.hasil.tip)}`; bt = [['pesanan', 'Pelanggan berikutnya', '']]; }
    else if (!h) { atas = `${ps.nama}: <b>${nama}</b>`; const k = BUKA.find(([, n]) => n > this.layani()); if (k) atas += `<br><span style="opacity:.75">${T('Menu berikutnya terbuka setelah')} ${k[1] - this.layani()} ${T('pesanan lagi')}</span>`; bt = [['lanjut', 'Racik sekarang', '']]; }
    else { atas = `<b>${ps.i + 1}/${R.length} ${T(h.d.judul)}</b><br>${T(h.d.petunjuk)}`; if (h.selesai) bt = [['lanjut', ps.i + 1 < R.length ? 'Lanjut' : 'Sajikan', '']]; else if (h.d.jenis === 'ukur') bt = [['tahan', 'Tahan', '']]; else if (h.d.jenis === 'lukis') bt = [['usai', 'Sudah jadi', '']]; }
    bt.push(['henti', 'Selesai kerja', 'dua']);
    this.el.querySelector('.brs-kp').innerHTML = atas; this.el.querySelector('.brs-bt').innerHTML = bt.map(([a, t, k]) => `<button class="tbl ${k}" data-n="${a}">${T(t)}</button>`).join(''); this.susun();
  }
  // bagian layar yang tertutup tulisan dan meteran: kamera menaruh alatnya di sisa layar
  susun() { const e = this.el, h = this.tahap, d = h?.d, H = innerHeight, u = this.eU; u.style.display = h && (d.jenis !== 'ukur' || !h.selesai || 1) ? '' : 'none'; if (d) { const i = u.querySelector('i'); i.style.left = d.jenis === 'ukur' ? `${d.lo / d.maks * 100}%` : '100%'; i.style.width = d.jenis === 'ukur' ? `${(d.hi - d.lo) / d.maks * 100}%` : '0'; u.classList.toggle('isi', d.jenis !== 'ukur'); } this.meter(); const a = e.querySelector('.brs-kp').getBoundingClientRect(), b = (h ? u : e.querySelector('.brs-bt')).getBoundingClientRect(), datar = innerWidth > H * 1.15; this.pg.ui = [clamp(a.bottom / H, 0.05, 0.3), clamp(datar ? (h ? 1 - b.top / H : 0.06) : 1 - b.top / H, 0.05, 0.4)]; }
  // meteran di bawah: angka, batang dengan daerah hijau, dan hasilnya
  meter() {
    const h = this.tahap, u = this.eU; if (!h || !u) return; const d = h.d, [a, b, c] = [u.children[0], u.querySelector('u'), u.children[2]]; let t, w, k = '';
    if (d.jenis === 'ukur') { t = `${d.satuan === 's' || d.satuan === '°C' ? Math.floor(h.v) : h.v.toFixed(d.satuan === '%' ? 0 : 1)} ${d.satuan}`; w = h.v / d.maks; if (h.selesai) k = T(h.v < d.lo ? 'Kurang' : h.v > d.hi ? 'Kelebihan' : 'Pas!'); }
    else if (d.jenis === 'putar') { w = clamp(h.total / (d.putaran * 2 * PI), 0, 1); t = `${Math.min(d.putaran, Math.floor(h.total / (2 * PI)))}/${d.putaran}`; if (h.cepat > 0.6 && !h.selesai) k = T('Pelan-pelan, airnya muncrat'); }
    else { w = clamp(1 - h.susu / 9, 0, 1); t = T('Susu'); }
    if (a.textContent !== t) a.textContent = t; b.style.transform = `translateX(${(w * 100).toFixed(1)}%)`; if (c.textContent !== k) c.textContent = k; c.className = h.selesai && h.n > 0.95 ? 'pas' : '';
  }
  lanjut() {
    const ps = this.ps, R = RESEP[ps.id]; if (ps.i >= 0 && this.tahap && !this.tahap.selesai) return;
    if (++ps.i >= R.length) return this.sajikan();
    const d = R[ps.i]; this.tahap = { d, v: 0, tekan: 0, selesai: 0, t: 0, sudut: null, total: 0, cepat: 0, susu: 0, kendi: [-1.8, 0.5] }; this.turun = 0; this.tampil();
  }
  tahan(v) { const h = this.tahap; if (!h || h.selesai || h.d.jenis !== 'ukur') return; h.tekan = v; if (!v && h.v >= h.d.lo * 0.35) this.nilaiTahap(); }
  nilaiTahap() {
    const h = this.tahap, d = h.d; let n;
    if (d.jenis === 'ukur') { const jauh = h.v < d.lo ? d.lo - h.v : h.v > d.hi ? h.v - d.hi : 0; n = clamp(1 - jauh / ((d.hi - d.lo) * 1.6), 0, 1); }
    else if (d.jenis === 'putar') n = clamp(1 - h.cepat * 0.25, 0.3, 1) * clamp(h.total / (d.putaran * 2 * PI), 0, 1);
    else { let isi = 0, beda = 0, dalam = 0; const B = this.pg.seniNilai(); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (Math.hypot(x - 23.5, y - 23.5) > 23) continue; dalam++; const a = Math.min(1, B[y * 48 + x]); isi += a; beda += Math.abs(a - Math.min(1, B[y * 48 + 47 - x])); } const luas = isi / dalam, simetri = isi ? clamp(1 - beda / (isi * 1.1), 0, 1) : 0, pas = clamp(1 - Math.max(0, 0.16 - luas, luas - 0.5) / 0.16, 0, 1); n = pas * (0.3 + 0.7 * simetri); }
    h.selesai = 1; h.tekan = 0; h.n = n; this.ps.nilai.push(n); this.tampil();
  }
  usai() { const h = this.tahap; if (h && !h.selesai && h.susu > 0.3) this.nilaiTahap(); }
  sajikan() {
    const G = this.G, ps = this.ps, rata = ps.nilai.reduce((a, b) => a + b, 0) / ps.nilai.length, harga = MAKAN[ps.id][1], lama = 25 + RESEP[ps.id].length * 14;
    const upah = Math.round(harga * 0.4 * (0.4 + 0.6 * rata) / 500) * 500, tip = rata < 0.55 ? 0 : Math.round(harga * 0.4 * (rata - 0.5) * 2 * (ps.t < lama ? 1 : 0.5) / 500) * 500, bintang = clamp(Math.round(rata * 5), 1, 5);
    this.hasil = { upah, tip, bintang, kata: rata > 0.85 ? 'Enak sekali, rasanya pas!' : rata > 0.6 ? 'Lumayan enak, terima kasih.' : 'Hmm, rasanya kurang pas.' };
    G.S.stat.barista = this.layani() + 1; this.n++; this.tahap = null; G.uang(upah + tip); G.xp(8 + bintang * 3); this.tampil();
  }
  step(dt) {
    const G = this.G; this.t += dt; if (G.p.crash > 0 || !G.kk.on) return this.lepas(); G.kk.v = 0; if (!this.el) return;
    this.el.style.visibility = G.ui.isOpen ? 'hidden' : ''; const ps = this.ps, h = this.tahap; if (!ps) return; if (!this.hasil) ps.t += dt;
    if (h && !this.hasil) {
      const d = h.d; h.t += dt; if (!h.selesai) {
        if (d.jenis === 'ukur' && h.tekan) { h.v = Math.min(d.maks, h.v + d.laju * dt); if (h.v >= d.maks) this.nilaiTahap(); }
        else if (d.jenis === 'putar' && this.turun) { const [cx, cy] = this.pg.pusat(), a = Math.atan2(this.jr[1] - cy, this.jr[0] - cx); if (h.sudut !== null) { let s = a - h.sudut; s = Math.atan2(Math.sin(s), Math.cos(s)); h.total += Math.abs(s); const laju = Math.abs(s) / Math.max(dt, 0.008); if (d.gambar !== 'kocok' && laju > 11) h.cepat += dt; if (h.total >= d.putaran * 2 * PI) this.nilaiTahap(); } h.sudut = h.arah = a; }
        else if (d.jenis === 'lukis') this.tuang(dt);
      } this.bunyi(dt, h); this.meter();
    }
    this.pg.langkah(dt, this); const q = G.world.cafe, [x, z] = diCafe(q, -3.05 + this.pg.sx, -1.91 - JB); G.p.x = x; G.p.z = z; G.kk.yaw = G.p.yaw = q.yaw;
  }
  // suara alat selama dipakai
  bunyi(dt, h) { this.tB = (this.tB || 0) - dt; if (this.tB > 0 || h.selesai) return; const d = h.d, k = d.jenis === 'ukur' ? h.tekan && BUNYI[d.gambar] : d.jenis === 'lukis' ? h.alir && BUNYI.aren : d.gambar === 'tuang' && this.turun && BUNYI.air; this.tB = 0.11; if (k) this.G.audio.derau({ f: k[0] * (0.95 + Math.random() * 0.1), f2: k[1], q: k[2], d: 0.24, v: k[3], a: 0.05 }); }
  // ---- latte art: susu mengalir dari bibir kendi tepat di bawah jari ----
  tuang(dt) {
    const h = this.tahap, P = this.pg, s = this.turun ? P.titik(this.jr) : [-1.8, 0.5], k = 1 - Math.exp(-dt * 16); h.kendi[0] += (s[0] - h.kendi[0]) * k; h.kendi[1] += (s[1] - h.kendi[1]) * k; h.alir = 0;
    if (!this.turun || h.susu >= 9) { P.sP = null; if (h.susu >= 9) this.nilaiTahap(); return; } const [x, y] = h.kendi, r = Math.hypot(x, y); if (r > 1.02) { P.sP = null; return; } const m = Math.min(1, 0.9 / Math.max(r, 1e-3)); h.alir = 1; h.susu += dt; P.seniTuang(x * m, y * m, dt);
  }
  gambar3d(dt) { return !!this.el && this.pg?.gambar(dt); }
  kamera(dt, c) { const G = this.G, q = G.world.cafe, [x, z] = diCafe(q, -2.2, 0.9), [tx, tz] = diCafe(q, -3.0, -2.4); this.bidikan(dt, c, new THREE.Vector3(x, q.y + 1.9, z), new THREE.Vector3(tx, q.y + 1.2, tz), 55, 6); }
  seret() {}
  badan() { return this.el && this.pg?.siap ? this.pg.badan() : {}; }
  tekan(v) { super.tekan(v); if (this.tahap && !this.tahap.selesai) this.tahan(v ? 1 : 0); else if (v) this.hasil ? this.pesanan() : this.lanjut(); }
  tuts() {} tombol() {}
  henti() { if (this.sb) return; this.sb = 1; tirai('Melepas celemek…', () => { this.sb = 0; this.lepas(); }, 280); }
  tutup() { const G = this.G, a = this.asal; this.el?.remove(); this.el = null; this.pg?.tutup(); this.tahap = this.ps = this.hasil = null; G.save(); if (G.kk.on && G.p.crash <= 0 && a) { G.p.x = a.x; G.p.z = a.z; G.p.y = G.p.gy = G.kk.tanah(a.x, a.z); G.kk.yaw = G.p.yaw = a.yaw; G.kk.cy = a.yaw; } }
}
