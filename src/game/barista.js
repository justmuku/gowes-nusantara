// Kerja barista di kedai kopi: membaca pesanan, menggiling, memadatkan, menyeduh, mengukus susu, dan menuang latte art.
// Tampilan dekat alat digambar di kanvas; pemain berdiri di balik meja bar di dunia 3D.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { MAKAN } from './kedai.js';
import { diCafe } from '../world/cafe.js';
import { SUMBAR } from '../world/daerah.js';
import { tirai } from '../ui/tirai.js';
import { rupiah, clamp } from '../core/util.js';
import { T } from '../i18n/bahasa.js';

const PI = Math.PI, W = 600, H = 400;
// tahap: ukur = tahan lalu lepas di rentang hijau; putar = geser melingkar; lukis = tuang susu dengan jari
const ukur = (gambar, judul, petunjuk, lo, hi, maks, laju, satuan) => ({ jenis: 'ukur', gambar, judul, petunjuk, lo, hi, maks, laju, satuan });
const GILING = ukur('giling', 'Giling biji', 'Tahan untuk menggiling, lepas di 17 sampai 19 gram.', 17, 19, 24, 6, 'g');
const PADAT = ukur('padat', 'Padatkan bubuk', 'Tahan untuk menekan tamper, lepas saat tekanannya pas.', 14, 18, 26, 9, 'kg');
const SEDUH = ukur('seduh', 'Seduh espresso', 'Tahan selama ekstraksi, lepas di detik 25 sampai 30, sebelum pahit.', 25, 30, 40, 7, 's');
const SUSU = ukur('susu', 'Kukus susu', 'Tahan untuk mengukus, lepas di 58 sampai 66 derajat.', 58, 66, 90, 13, '°C');
const putar = (gambar, judul, petunjuk, putaran) => ({ jenis: 'putar', gambar, judul, petunjuk, putaran });
const LUKIS = { jenis: 'lukis', judul: 'Tuang latte art', petunjuk: 'Sentuh dan geser di atas cangkir untuk menuang susu. Buat pola yang seimbang kiri dan kanan.' };
const RESEP = {
  kopi: [ukur('sendok', 'Takar kopi bubuk', 'Tahan untuk menyendok, lepas di 10 sampai 12 gram.', 10, 12, 18, 4, 'g'), ukur('air', 'Tuang air mendidih', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%'), putar('aduk', 'Aduk', 'Geser melingkar di atas gelas, tiga putaran, jangan terburu-buru.', 3)],
  latte: [GILING, PADAT, SEDUH, SUSU, LUKIS],
  kopiaren: [GILING, PADAT, SEDUH, ukur('aren', 'Tuang gula aren', 'Tahan untuk menuang gula aren, lepas tepat di garis.', 18, 26, 100, 16, '%'), ukur('air', 'Tuang susu segar', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%')],
  kopiseduh: [ukur('giling', 'Giling biji', 'Tahan untuk menggiling, lepas di 14 sampai 16 gram.', 14, 16, 22, 5, 'g'), putar('tuang', 'Tuang air melingkar', 'Geser melingkar pelan untuk menyiram bubuk, empat putaran.', 4)],
  tehtalua: [putar('kocok', 'Kocok kuning telur', 'Geser melingkar cepat sampai telurnya mengembang.', 8), ukur('air', 'Tuang teh panas', 'Tahan untuk menuang, lepas tepat di garis.', 76, 86, 100, 30, '%')],
};
// menu terbuka sedikit demi sedikit sesuai jumlah pelanggan yang sudah dilayani
export const BUKA = SUMBAR ? [['kopi', 0], ['tehtalua', 1], ['latte', 3], ['kopiaren', 6]] : [['kopi', 0], ['latte', 2], ['kopiaren', 5], ['kopiseduh', 9]];
const TAMU = SUMBAR ? ['Uda Rizal', 'Uni Sari', 'Mak Etek', 'Bundo Ani', 'Ajo Buyuang'] : ['Mas Bima', 'Mbak Sari', 'Pak Darto', 'Bu Ratna', 'Kak Dito'];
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
    const e = this.el = document.createElement('div'); e.id = 'barista'; e.style.cssText = 'position:fixed;inset:0;display:grid;gap:8px 12px;z-index:6;padding:8px max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;touch-action:none';
    e.innerHTML = '<div class="brs-kp" style="background:rgba(20,16,12,.86);color:#f4ecd6;border-radius:12px;padding:6px 14px;text-align:center;max-width:620px;font-size:14px;line-height:1.35"></div><canvas width="600" height="400" style="width:min(600px,96vw,calc((100vh - 150px)*1.5));aspect-ratio:3/2;border-radius:14px;touch-action:none;box-shadow:0 8px 28px rgba(0,0,0,.45)"></canvas><div class="brs-bt" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"></div>';
    document.body.appendChild(e); this.cv = e.querySelector('canvas'); this.cx = this.cv.getContext('2d');
    const titik = (ev) => { const r = this.cv.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height]; };
    this.cv.addEventListener('pointerdown', (ev) => { ev.preventDefault(); this.cv.setPointerCapture(ev.pointerId); this.jr = titik(ev); this.turun = 1; const h = this.tahap; if (h) { h.sudut = null; if (h.d.jenis === 'ukur') this.tahan(1); } });
    this.cv.addEventListener('pointermove', (ev) => { if (this.turun) this.jr = titik(ev); });
    const naik = () => { this.turun = 0; if (this.tahap?.d.jenis === 'ukur') this.tahan(0); };
    this.cv.addEventListener('pointerup', naik); this.cv.addEventListener('pointercancel', naik);
    e.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-n]'); if (!b) return; ev.preventDefault(); this.nT = (this.nT || 0) + 1; const a = b.dataset.n; if (a === 'tahan') { b.setPointerCapture(ev.pointerId); this.tahan(1); b.onpointerup = b.onpointercancel = () => this.tahan(0); } else this[a](); });
  }
  tampil() {
    const ps = this.ps, h = this.tahap, R = RESEP[ps.id], nama = T(MAKAN[ps.id][0]); let atas, bt = [];
    if (this.hasil) { atas = `<b>${'★'.repeat(this.hasil.bintang)}${'☆'.repeat(5 - this.hasil.bintang)}</b> ${T(this.hasil.kata)}<br>${T('Upah')} ${rupiah(this.hasil.upah)}, ${T('tip')} ${rupiah(this.hasil.tip)}`; bt = [['pesanan', 'Pelanggan berikutnya', '']]; }
    else if (!h) { atas = `${ps.nama}: <b>${nama}</b>`; const k = BUKA.find(([, n]) => n > this.layani()); if (k) atas += `<br><span style="opacity:.75">${T('Menu berikutnya terbuka setelah')} ${k[1] - this.layani()} ${T('pesanan lagi')}</span>`; bt = [['lanjut', 'Racik sekarang', '']]; }
    else { atas = `<b>${ps.i + 1}/${R.length} ${T(h.d.judul)}</b><br>${T(h.d.petunjuk)}`; if (h.selesai) bt = [['lanjut', ps.i + 1 < R.length ? 'Lanjut' : 'Sajikan', '']]; else if (h.d.jenis === 'ukur') bt = [['tahan', 'Tahan', '']]; else if (h.d.jenis === 'lukis') bt = [['usai', 'Sudah jadi', '']]; }
    bt.push(['henti', 'Selesai kerja', 'dua']);
    this.el.querySelector('.brs-kp').innerHTML = atas; this.el.querySelector('.brs-bt').innerHTML = bt.map(([a, t, k]) => `<button class="tbl ${k}" data-n="${a}" style="white-space:nowrap;width:auto;min-width:130px;min-height:44px;padding:8px 16px;flex:0 0 auto">${T(t)}</button>`).join(''); this.susun();
  }
  // layar mendatar yang pendek: tombol di samping kanvas; selebihnya di bawahnya
  susun() { const e = this.el, samping = innerWidth > innerHeight * 1.3 && innerHeight < 560, cv = this.cv, bt = e.querySelector('.brs-bt'), kp = e.querySelector('.brs-kp'); e.style.alignContent = e.style.justifyContent = 'center'; e.style.justifyItems = 'center'; e.style.gridTemplateColumns = samping ? 'auto auto' : 'auto'; kp.style.gridColumn = samping ? '1 / 3' : '1'; bt.style.flexDirection = samping ? 'column' : 'row'; bt.style.flexWrap = samping ? 'nowrap' : 'wrap'; bt.style.alignSelf = samping ? 'end' : 'center'; cv.style.width = samping ? 'min(600px, calc(100vw - 200px), calc((100vh - 92px) * 1.5))' : 'min(600px, 96vw, calc((100vh - 170px) * 1.5))'; }
  lanjut() {
    const ps = this.ps, R = RESEP[ps.id]; if (ps.i >= 0 && this.tahap && !this.tahap.selesai) return;
    if (++ps.i >= R.length) return this.sajikan();
    const d = R[ps.i]; this.tahap = { d, v: 0, tekan: 0, selesai: 0, t: 0, sudut: null, total: 0, cepat: 0, busa: d.jenis === 'lukis' ? new Float32Array(48 * 48) : null, susu: 0, kendi: [430, 90] }; this.turun = 0;
    if (d.jenis === 'lukis') this.kanvasCangkir(); this.tampil();
  }
  tahan(v) { const h = this.tahap; if (!h || h.selesai || h.d.jenis !== 'ukur') return; h.tekan = v; if (!v && h.v >= h.d.lo * 0.35) this.nilaiTahap(); }
  nilaiTahap() {
    const h = this.tahap, d = h.d; let n;
    if (d.jenis === 'ukur') { const jauh = h.v < d.lo ? d.lo - h.v : h.v > d.hi ? h.v - d.hi : 0; n = clamp(1 - jauh / ((d.hi - d.lo) * 1.6), 0, 1); }
    else if (d.jenis === 'putar') n = clamp(1 - h.cepat * 0.25, 0.3, 1) * clamp(h.total / (d.putaran * 2 * PI), 0, 1);
    else { let isi = 0, beda = 0, dalam = 0; const B = h.busa; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (Math.hypot(x - 23.5, y - 23.5) > 23) continue; dalam++; const a = Math.min(1, B[y * 48 + x]); isi += a; beda += Math.abs(a - Math.min(1, B[y * 48 + 47 - x])); } const luas = isi / dalam, simetri = isi ? clamp(1 - beda / (isi * 1.1), 0, 1) : 0, pas = clamp(1 - Math.max(0, 0.16 - luas, luas - 0.5) / 0.16, 0, 1); n = pas * (0.3 + 0.7 * simetri); }
    h.selesai = 1; h.tekan = 0; h.n = n; this.ps.nilai.push(n); this.tampil();
  }
  usai() { const h = this.tahap; if (h && !h.selesai && h.susu > 0.3) this.nilaiTahap(); }
  sajikan() {
    const G = this.G, ps = this.ps, rata = ps.nilai.reduce((a, b) => a + b, 0) / ps.nilai.length, harga = MAKAN[ps.id][1], lama = 25 + RESEP[ps.id].length * 14;
    const upah = Math.round(harga * 0.4 * (0.4 + 0.6 * rata) / 500) * 500, tip = rata < 0.55 ? 0 : Math.round(harga * 0.4 * (rata - 0.5) * 2 * (ps.t < lama ? 1 : 0.5) / 500) * 500, bintang = clamp(Math.round(rata * 5), 1, 5);
    this.hasil = { upah, tip, bintang, kata: rata > 0.85 ? 'Enak sekali, rasanya pas!' : rata > 0.6 ? 'Lumayan enak, terima kasih.' : 'Hmm, rasanya kurang pas.' };
    G.S.stat.barista = this.layani() + 1; this.n++; this.tahap = null; G.uang(upah + tip); G.xp(8 + bintang * 3); this.gambarSaji(rata); this.tampil();
  }
  step(dt) {
    const G = this.G; this.t += dt; if (G.p.crash > 0 || !G.kk.on) return this.lepas(); G.kk.v = 0; if (!this.el) return;
    this.el.style.visibility = G.ui.isOpen ? 'hidden' : ''; const ps = this.ps, h = this.tahap; if (!ps || this.hasil) return; ps.t += dt;
    if (!h) return this.gambarPesanan();
    const d = h.d; h.t += dt;
    if (!h.selesai) {
      if (d.jenis === 'ukur' && h.tekan) { h.v = Math.min(d.maks, h.v + d.laju * dt); if (h.v >= d.maks) this.nilaiTahap(); }
      else if (d.jenis === 'putar' && this.turun) { const a = Math.atan2(this.jr[1] - 215, this.jr[0] - 300); if (h.sudut !== null) { let s = a - h.sudut; s = Math.atan2(Math.sin(s), Math.cos(s)); h.total += Math.abs(s); const laju = Math.abs(s) / Math.max(dt, 0.008); if (d.gambar !== 'kocok' && laju > 11) h.cepat += dt; if (h.total >= d.putaran * 2 * PI) { this.sudutKini = a; this.nilaiTahap(); } } h.sudut = a; }
      else if (d.jenis === 'lukis') this.tuang(dt);
    }
    this.gambar();
  }
  // ---- latte art: susu mengalir dari bibir kendi tepat di bawah jari, busanya mengambang di atas crema ----
  kanvasCangkir() { const c = this.seni = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'), g = x.createRadialGradient(150, 140, 20, 160, 160, 170); g.addColorStop(0, '#b0713a'); g.addColorStop(0.7, '#8c5226'); g.addColorStop(1, '#5c3214'); x.fillStyle = g; x.fillRect(0, 0, 320, 320); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i % 2 ? '220,170,110' : '60,30,10'},0.12)`; x.beginPath(); x.arc(Math.random() * 320, Math.random() * 320, Math.random() * 2.2, 0, 7); x.fill(); } }
  tuang(dt) {
    const h = this.tahap, sasaran = this.turun ? [this.jr[0], this.jr[1]] : [440, 80], k = 1 - Math.exp(-dt * 16); h.kendi[0] += (sasaran[0] - h.kendi[0]) * k; h.kendi[1] += (sasaran[1] - h.kendi[1]) * k; h.alir = 0;
    if (!this.turun || h.susu >= 9) { h.lalu = null; if (h.susu >= 9) this.nilaiTahap(); return; }
    const [px, py] = h.kendi, ux = (px - 140), uy = (py - 55); if (Math.hypot(px - 300, py - 215) > 160) { h.lalu = null; return; }
    h.alir = 1; h.susu += dt; const x = this.seni.getContext('2d'), l = h.lalu || [ux, uy], n = 1 + (Math.hypot(ux - l[0], uy - l[1]) / 4 | 0);
    for (let i = 1; i <= n; i++) {
      const cx = l[0] + (ux - l[0]) * i / n, cy = l[1] + (uy - l[1]) * i / n, r = 15, g = x.createRadialGradient(cx, cy, 1, cx, cy, r), a = Math.min(0.5, dt * 14 / n); g.addColorStop(0, `rgba(250,240,222,${a})`); g.addColorStop(0.6, `rgba(246,232,208,${a * 0.8})`); g.addColorStop(1, 'rgba(240,222,196,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      const gx = cx * 48 / 320, gy = cy * 48 / 320; for (let j = -2; j <= 2; j++) for (let m = -2; m <= 2; m++) { const X = (gx + m) | 0, Y = (gy + j) | 0; if (X >= 0 && X < 48 && Y >= 0 && Y < 48 && Math.hypot(m, j) <= 2) h.busa[Y * 48 + X] += a * 0.6; }
    }
    h.lalu = [ux, uy];
  }
  // ---- gambar alat ----
  latar() { const c = this.cx, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2a20'); g.addColorStop(0.62, '#241a14'); g.addColorStop(0.621, '#8a5a34'); g.addColorStop(0.66, '#6a4226'); g.addColorStop(1, '#3c2416'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let y = 272; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(200, y + 5, 400, y - 4, 600, y + 2); c.stroke(); } }
  logam(x, y, w, h, r = 6) { const c = this.cx, g = c.createLinearGradient(x, 0, x + w, 0); for (const [p, k] of [[0, '#5a6064'], [0.18, '#e8ecee'], [0.4, '#9aa2a8'], [0.7, '#d4dade'], [1, '#4a5054']]) g.addColorStop(p, k); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  elips(x, y, rx, ry, k) { const c = this.cx; c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  teks(s, x, y, px = 20, k = '#f4ecd6') { const c = this.cx; c.fillStyle = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${px}px "Barlow Condensed", sans-serif`; c.fillText(s, x, y); }
  // gelas bening berisi lapisan [warna, tinggi 0..1] dari bawah
  gelas(x, y, w, h, lapis, garis) {
    const c = this.cx, bentuk = () => { c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - w * 0.4, y - 8); c.quadraticCurveTo(x - w * 0.38, y, x - w * 0.3, y); c.lineTo(x + w * 0.3, y); c.quadraticCurveTo(x + w * 0.38, y, x + w * 0.4, y - 8); c.lineTo(x + w / 2, y - h); };
    this.elips(x, y + 4, w * 0.55, 10, 'rgba(0,0,0,.35)'); c.save(); bentuk(); c.clip(); let dasar = y - 7; for (const [k, f] of lapis) { const t = f * (h - 16); c.fillStyle = k; c.fillRect(x - w, dasar - t, w * 2, t + 0.5); dasar -= t; } c.restore();
    bentuk(); c.strokeStyle = 'rgba(225,240,245,.75)'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(x, y - h, w / 2, 9, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x - w * 0.34, y - h + 16, w * 0.07, h - 34);
    if (garis) { const gy = y - 7 - garis * (h - 16); c.setLineDash([7, 6]); c.strokeStyle = '#8fe08a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 - 14, gy); c.lineTo(x + w / 2 + 14, gy); c.stroke(); c.setLineDash([]); }
  }
  // batang penunjuk dengan daerah hijau
  batang(h) { const c = this.cx, d = h.d, x = 120, y = 366, w = 360; c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, 22, 11); c.fill(); c.fillStyle = '#4f9d52'; c.fillRect(x + w * d.lo / d.maks, y, w * (d.hi - d.lo) / d.maks, 14); c.fillStyle = '#ffd35a'; c.fillRect(x + w * h.v / d.maks - 3, y - 6, 6, 26); this.teks(`${d.satuan === 's' || d.satuan === '°C' ? Math.floor(h.v) : h.v.toFixed(d.satuan === '%' ? 0 : 1)} ${d.satuan}`, 540, 372, 24); if (h.selesai) this.teks(T(h.n > 0.95 ? 'Pas!' : h.v < d.lo ? 'Kurang' : h.v > d.hi ? 'Kelebihan' : 'Pas!'), 58, 372, 22, h.n > 0.95 ? '#9ee89a' : '#ffb27a'); }
  gambarPesanan() { this.latar(); const c = this.cx, id = this.ps.id; c.fillStyle = '#f2ead8'; c.beginPath(); c.roundRect(190, 46, 220, 190, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.14)'; for (let x = 190; x < 410; x += 12) { c.beginPath(); c.arc(x + 6, 236, 6, 0, PI, false); c.fill(); } this.teks(T('Pesanan'), 300, 76, 26, '#3a2a20'); this.teks(this.ps.nama, 300, 120, 22, '#6a4a36'); this.teks(T(MAKAN[id][0]), 300, 162, T(MAKAN[id][0]).length > 16 ? 24 : 34, '#2a1a10'); this.teks(`${Math.floor(this.ps.t)} s`, 300, 205, 20, '#8a6a50'); this.logam(486, 214, 46, 36, 18); this.elips(509, 216, 6, 6, '#3a2a20'); }
  gambar() {
    const h = this.tahap, d = h.d, c = this.cx, t = h.t, on = h.tekan && !h.selesai, f = d.jenis === 'ukur' ? h.v / d.maks : 0; this.latar();
    if (d.jenis === 'lukis') return this.gambarLukis(h);
    if (d.jenis === 'putar') return this.gambarPutar(h);
    const g = on ? Math.sin(t * 90) * 1.6 : 0;
    if (d.gambar === 'giling') { c.save(); c.translate(g, 0); c.fillStyle = 'rgba(210,230,235,.22)'; c.beginPath(); c.moveTo(228, 30); c.lineTo(372, 30); c.lineTo(336, 108); c.lineTo(264, 108); c.fill(); for (let i = 0; i < 70; i++) { const a = i * 2.4, yy = 46 + (i % 9) * 6.4, lb = 60 - (yy - 40) * 0.5; this.elips(300 + Math.sin(a * 7.3) * lb + (on ? Math.sin(t * 30 + i) * 1.5 : 0), yy + f * 8, 7, 5, i % 3 ? '#4a2a16' : '#5c361c'); } this.logam(246, 108, 108, 78, 10); this.elips(300, 147, 18, 18, '#22262a'); this.elips(300, 147, 4, 4, on ? '#8fe08a' : '#666'); this.logam(276, 186, 48, 16, 4); c.restore(); if (on) for (let i = 0; i < 26; i++) { const u = (i / 26 + t * 1.9) % 1; this.elips(300 + Math.sin(i * 12.9) * 8 * u, 204 + u * 44, 2, 2, '#6a4024'); } this.portafilter(300, 262, f); }
    else if (d.gambar === 'padat') { const tekan = clamp(h.v / d.maks, 0, 1); this.portafilter(300, 262, 0.72 - tekan * 0.14); const y = h.v > 0 ? 150 + Math.min(1, t * 4) * 58 + tekan * 16 : 140; this.logam(262, y + 22, 76, 20, 4); this.logam(289, y - 18, 22, 42, 4); this.elips(300, y - 24, 30, 18, '#3a2012'); this.elips(292, y - 30, 10, 6, 'rgba(255,255,255,.2)'); }
    else if (d.gambar === 'seduh') { this.logam(150, 30, 300, 92, 14); this.elips(212, 74, 24, 24, '#e8ecee'); c.strokeStyle = '#b8322a'; c.lineWidth = 3; c.beginPath(); c.moveTo(212, 74); const a = -2.4 + (on ? 3.1 + Math.sin(t * 8) * 0.06 : 0); c.lineTo(212 + Math.cos(a) * 18, 74 + Math.sin(a) * 18); c.stroke(); this.logam(262, 122, 76, 22, 6); this.logam(338, 126, 96, 14, 7); this.logam(281, 144, 12, 14, 3); this.logam(307, 144, 12, 14, 3); const isi = clamp(h.v / 30, 0, 1.25); this.gelas(300, 296, 96, 84, [['#2a1408', isi * 0.48], ['#b8772e', isi * 0.2]]); if (on && h.v > 2) for (const x of [287, 313]) { c.strokeStyle = h.v > d.hi ? '#d8b070' : h.v > 14 ? '#8a5020' : '#3a1c0a'; c.lineWidth = h.v > d.hi ? 2 : 3.5; c.beginPath(); c.moveTo(x, 157); c.quadraticCurveTo(x + Math.sin(t * 13 + x) * 2, 200, x + Math.sin(t * 9 + x), 296 - 10 - isi * 46); c.stroke(); } this.teks(`${Math.floor(h.v)}`, 388, 74, 42, '#1a2a20'); }
    else if (d.gambar === 'susu') { this.logam(160, 24, 280, 52, 12); c.strokeStyle = '#c8ced2'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(352, 72); c.quadraticCurveTo(346, 110, 312, 172); c.stroke(); c.save(); c.translate(on ? Math.sin(t * 40) : 0, 0); this.logam(236, 130, 128, 142, 12); c.strokeStyle = '#aab2b8'; c.lineWidth = 12; c.beginPath(); c.moveTo(364, 154); c.quadraticCurveTo(414, 190, 364, 236); c.stroke(); this.elips(300, 132, 64, 14, '#2a2e32'); const naik = f * 9; this.elips(300, 135 - naik * 0.4, 58, 11, '#f7f2e6'); if (on) for (let i = 0; i < 16; i++) { const a = i * 0.7 + t * 9, r = 8 + (i % 5) * 10; this.elips(300 + Math.cos(a) * r, 135 - naik * 0.4 + Math.sin(a) * r * 0.18, 3, 2, '#fff'); } c.restore(); if (h.v > 30) for (let i = 0; i < 6; i++) { const u = (i / 6 + t * 0.6) % 1; this.elips(270 + i * 12 + Math.sin(u * 7 + i) * 6, 126 - u * 60, 5 + u * 9, 4 + u * 7, `rgba(255,255,255,${0.16 * (1 - u) * (h.v / 90)})`); } }
    else if (d.gambar === 'sendok') { this.elips(176, 300, 62, 14, 'rgba(0,0,0,.35)'); this.logam(122, 196, 108, 104, 12); this.elips(176, 198, 54, 12, '#3a200f'); this.gelas(400, 300, 112, 150, [['#3a200f', (h.v / d.maks) * 0.34]]); const u = on ? (t * 1.6) % 1 : 0, sx = 190 + u * 190, sy = 190 - Math.sin(u * PI) * 80; this.logam(sx - 86, sy - 4, 80, 9, 4); this.elips(sx, sy, 24, 13, '#aab2b8'); this.elips(sx, sy - 5, 18, 9, on && u < 0.82 ? '#4a2a16' : '#7a8288'); }
    else { const aren = d.gambar === 'aren', susu = this.ps.id === 'kopiaren' && !aren, teh = this.ps.id === 'tehtalua', warna = aren ? '#7a3c10' : susu ? '#efe4cf' : teh ? '#8a3a12' : '#2c1608', dasar = susu ? [['#7a3c10', 0.22], ['#3a1c0a', 0.2]] : aren ? [] : teh ? [['#f0c04a', 0.22]] : [['#3a200f', 0.16]], tb = dasar.reduce((a, [, v]) => a + v, 0), isi = aren ? f : Math.max(0, f - tb); this.gelas(300, 308, 124, 190, [...dasar, [warna, isi]], (d.lo + d.hi) / 200); if (on) { c.strokeStyle = warna; c.lineWidth = aren ? 6 : 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(316, 62); c.quadraticCurveTo(302 + Math.sin(t * 11) * 2, 120, 300, 308 - 7 - Math.max(f, tb) * 174); c.stroke(); } c.save(); c.translate(322, 58); c.rotate(on ? -0.55 : -0.05); this.logam(-6, -34, 96, 62, 10); c.strokeStyle = '#aab2b8'; c.lineWidth = 9; c.beginPath(); c.moveTo(90, -24); c.quadraticCurveTo(128, -4, 90, 18); c.stroke(); c.fillStyle = '#8a9298'; c.beginPath(); c.moveTo(-6, -18); c.lineTo(-24, -24); c.lineTo(-6, -32); c.fill(); c.restore(); }
    this.batang(h);
  }
  portafilter(x, y, isi) { const c = this.cx; this.elips(x, y + 36, 80, 10, 'rgba(0,0,0,.35)'); this.logam(x - 56, y, 112, 30, 10); c.fillStyle = '#1c1c1e'; c.beginPath(); c.roundRect(x + 56, y + 6, 104, 18, 9); c.fill(); this.elips(x, y + 1, 56, 12, '#8a9298'); this.elips(x, y + 2, 49, 9, '#1a1c1e'); if (isi > 0.02) { const f = Math.min(1, isi); this.elips(x, y + 3 - f * 8, 46 * Math.min(1, 0.4 + f), 8, '#4a2a16'); if (f < 0.68) this.elips(x, y - 2 - f * 14, 24 * f, 9 * f, '#5c361c'); } }
  gambarPutar(h) {
    const c = this.cx, d = h.d, p = clamp(h.total / (d.putaran * 2 * PI), 0, 1), a = h.sudut ?? -1.2, x = 300 + Math.cos(a) * 66, y = 215 + Math.sin(a) * 50, kocok = d.gambar === 'kocok', tuang = d.gambar === 'tuang';
    this.elips(300, 232, 150, 112, 'rgba(0,0,0,.35)'); this.elips(300, 215, 140, 106, '#dfe6e8'); this.elips(300, 217, 122, 90, kocok ? (p > 0.6 ? '#f6dc86' : '#e8a82a') : tuang ? '#4a2a16' : '#2c1608');
    if (kocok) for (let i = 0; i < p * 70; i++) this.elips(300 + Math.sin(i * 12.9) * 100 * ((i % 7) / 7 + 0.2), 217 + Math.cos(i * 7.7) * 70 * ((i % 5) / 5 + 0.2), 3 + (i % 3), 2 + (i % 3), 'rgba(255,248,220,.75)');
    else if (tuang) { for (let i = 0; i < 140; i++) this.elips(300 + Math.sin(i * 12.9) * 112 * Math.sqrt((i % 11) / 11), 217 + Math.cos(i * 12.9) * 82 * Math.sqrt((i % 11) / 11), 3, 2, i % 2 ? '#5c361c' : '#3a200f'); this.elips(300, 217, 30 + p * 74, 22 + p * 54, `rgba(160,100,50,${0.15 + p * 0.45})`); }
    else { c.strokeStyle = `rgba(150,96,50,${0.6 * (1 - p * 0.6)})`; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(300, 217, 36 + i * 27, 26 + i * 20, 0, a - 2.4 + i, a + i * 0.6); c.stroke(); } }
    if (tuang) { if (this.turun && !h.selesai) { c.strokeStyle = 'rgba(190,220,235,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 34, y - 92); c.quadraticCurveTo(x + 4, y - 70, x, y); c.stroke(); this.elips(x, y, 12, 8, 'rgba(230,240,245,.4)'); } c.strokeStyle = '#3a4046'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 34, y - 92); c.quadraticCurveTo(x + 86, y - 120, x + 104, y - 78); c.stroke(); this.logam(x + 92, y - 126, 92, 86, 26); }
    else { c.strokeStyle = '#c8ced2'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46, y - 118); c.stroke(); if (kocok) { c.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + 6, y - 16); c.quadraticCurveTo(x + i * 15, y - 4, x + i * 4, y + 12); c.stroke(); } } else this.elips(x, y, 17, 11, '#aab2b8'); }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 10; c.beginPath(); c.arc(62, 60, 30, 0, 7); c.stroke(); c.strokeStyle = '#8fe08a'; c.beginPath(); c.arc(62, 60, 30, -PI / 2, -PI / 2 + p * 2 * PI); c.stroke(); this.teks(`${Math.min(d.putaran, Math.floor(h.total / (2 * PI)))}/${d.putaran}`, 62, 61, 20); if (h.cepat > 0.6) this.teks(T('Pelan-pelan, airnya muncrat'), 300, 372, 22, '#ffb27a');
  }
  gambarLukis(h) {
    const c = this.cx, [px, py] = h.kendi; this.elips(300, 232, 188, 174, 'rgba(0,0,0,.35)'); this.elips(300, 215, 180, 172, '#f4f1ea'); c.strokeStyle = '#f4f1ea'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.arc(486, 215, 42, -1.2, 1.2); c.stroke(); this.elips(300, 215, 166, 162, '#d8d4ca');
    c.save(); c.beginPath(); c.arc(300, 215, 158, 0, 7); c.clip(); c.drawImage(this.seni, 140, 55); const g = c.createRadialGradient(240, 150, 10, 300, 215, 170); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(140, 55, 320, 320); c.restore();
    if (h.selesai) return;
    const miring = h.alir ? -0.5 : -0.12; if (h.alir) { c.strokeStyle = 'rgba(250,244,230,.95)'; c.lineWidth = 6; c.beginPath(); c.moveTo(px + 9, py - 30); c.quadraticCurveTo(px + 1, py - 22, px, py); c.stroke(); this.elips(px, py, 9, 7, 'rgba(255,252,242,.9)'); }
    c.save(); c.translate(px + 9, py - 30); c.rotate(miring); c.fillStyle = '#c0c8cc'; c.beginPath(); c.moveTo(-4, 2); c.lineTo(22, -16); c.lineTo(26, 6); c.fill(); this.logam(16, -66, 88, 84, 14); this.elips(60, -64, 44, 10, '#4a5054'); this.elips(60, -62, 38, 7, '#f7f2e6'); c.strokeStyle = '#aab2b8'; c.lineWidth = 10; c.beginPath(); c.moveTo(104, -50); c.quadraticCurveTo(146, -22, 104, 6); c.stroke(); c.restore();
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(24, 40, 14, 160); c.fillStyle = '#f7f2e6'; const s = clamp(1 - h.susu / 9, 0, 1) * 156; c.fillRect(26, 198 - s, 10, s); this.teks(T('Susu'), 31, 220, 18);
  }
  gambarSaji(rata) { this.latar(); const id = this.ps.id; if (id === 'latte' && this.seni) { const c = this.cx; this.elips(300, 268, 200, 60, '#f0ede6'); this.elips(300, 210, 150, 116, '#f6f3ec'); c.save(); c.beginPath(); c.ellipse(300, 196, 132, 92, 0, 0, 7); c.clip(); c.drawImage(this.seni, 168, 104, 264, 184); c.restore(); } else this.gelas(300, 308, 130, 200, id === 'kopiaren' ? [['#7a3c10', 0.2], ['#3a1c0a', 0.2], ['#d8c4a0', 0.4]] : id === 'tehtalua' ? [['#f0c04a', 0.2], ['#8a3a12', 0.5], ['#f4e4b8', 0.14]] : [['#2c1608', 0.76], ['#8a5a30', 0.05]]); if (rata > 0.85) this.teks('★', 446, 96, 64, '#ffd35a'); }
  kamera(dt, c) { const G = this.G, q = G.world.cafe, [x, z] = diCafe(q, -2.2, 0.9), [tx, tz] = diCafe(q, -3.0, -2.4); this.bidikan(dt, c, new THREE.Vector3(x, q.y + 1.9, z), new THREE.Vector3(tx, q.y + 1.2, tz), 55, 6); }
  seret() {}
  badan() { return {}; }
  tekan(v) { super.tekan(v); if (this.tahap && !this.tahap.selesai) this.tahan(v ? 1 : 0); else if (v) this.hasil ? this.pesanan() : this.lanjut(); }
  tuts() {} tombol() {}
  henti() { if (this.sb) return; this.sb = 1; tirai('Melepas celemek…', () => { this.sb = 0; this.lepas(); }, 280); }
  tutup() { const G = this.G, a = this.asal; this.el?.remove(); this.el = null; this.tahap = this.ps = this.seni = null; G.save(); if (G.kk.on && G.p.crash <= 0 && a) { G.p.x = a.x; G.p.z = a.z; G.p.y = G.p.gy = G.kk.tanah(a.x, a.z); G.kk.yaw = G.p.yaw = a.yaw; G.kk.cy = a.yaw; } }
}
