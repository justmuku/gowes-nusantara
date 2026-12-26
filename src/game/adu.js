// Adu antar pemain online: mancing (sampai 8 orang), domino (sampai 4), dan layangan (berdua).
// Bagian ini hanya mempertemukan orangnya: mengajak, menunggu, memulai bersama, mengulang, dan memulangkan. Permainannya sendiri ada di mancing.js, domino.js, dan layang.js.
// Pengajak ada di P[0]. Kalau ia keluar, orang berikutnya di daftar otomatis menggantikannya di semua HP, tanpa perlu server ikut campur.
// Data dari pemain lain selalu diperiksa dulu sebelum dipakai.
import { SUMBAR } from '../world/daerah.js';
import { INI } from '../world/daerah.js';
import { PanelAdu } from '../ui/adu.js';
import { tirai } from '../ui/tirai.js';
import { namaTempat } from './jobs.js';
import { JAM, tempat, terdekat } from './tempat.js';
import { clamp } from '../core/util.js';
export const VERSI = 1, ISI = { mancing: 8, domino: 4, layang: 2 }, JUDUL = { mancing: 'Adu mancing', domino: 'Domino bareng', layang: 'Adu layangan' };
const TOMBOL = { mancing: 'Adu mancing online', domino: 'Domino online', layang: 'Adu layangan online' }, TUNGGU = 25, S = Math.sin, C = Math.cos;
const acak = () => Math.random().toString(36).slice(2, 8), angka = (v, m) => (typeof v === 'number' && isFinite(v) && Math.abs(v) <= m ? v : null), rapiP = (P, n) => (Array.isArray(P) ? [...new Set(P.filter((i) => typeof i === 'string' && /^[A-Z0-9]{6}$/.test(i)))].slice(0, n) : []);
export class Adu {
  constructor(G) { this.G = G; this.s = null; this.nt = null; this.ui = null; this.aT = -1e9; this.dT = -1e9; }
  get B() { return this.G.bareng; } get r() { return this.G.bareng.r; } get id() { return this.r?.id; }
  get tuan() { return !!this.s && this.s.P[0] === this.id; }
  get panel() { return (this.ui ||= new PanelAdu(document.getElementById('ui'), this)); }
  // catatan: [main, menang] tiap permainan
  catat(k, mn) { const d = ((this.G.S.adu ||= {})[k] ||= [0, 0]); d[0]++; if (mn) d[1]++; }
  rekor(k) { return this.G.S.adu?.[k] || [0, 0]; }
  // sedang di dalam rumah, di bengkel, jajan, memotret, atau memperbaiki sepeda
  get sibuk() { const G = this.G; return !!(G.rumah?.di || G.srv?.on || G.jajan?.on || G.bengkel?.on || G.tata?.on || G.kamera?.on || G.kk.kerja && !G.akt || G.rawat?.on); }
  teman() { return this.B.on ? this.B.teman.filter((t) => t.adu && t.ada && !t.bisu && t.wl === INI.no) : []; }
  nama(i) { return i === this.id ? 'Kamu' : this.B.T.get(i)?.nama || 'Pemain'; }
  kirim(a, d, ke) { this.r?.kirim('adu', { a, s: this.s?.id, ...d }, ke); }
  semua(a, d) { for (const i of this.s?.P || []) if (i !== this.id) this.kirim(a, d, i); }
  namaSp(k, x, z) { const q = terdekat(k, { x, z }); return q && q.d < 70 ? q.nama : namaTempat(x, z); }
  // ---- mengajak ----
  // alasan belum bisa mengajak, atau kosong kalau boleh
  alasan(k) {
    const G = this.G, j = JAM[k]; if (!this.B.on) return 'Nyalakan Main online dulu, lewat menu Bareng.'; if (j.di === 'sumbar' && !SUMBAR) return 'Domino hanya ada di Sumatera Barat.'; const h = this.B.tahan(); if (h) return h; if (this.s || this.nt || G.akt || this.sibuk || G.p.crash > 0) return 'Selesaikan yang sekarang dulu.';
    if (!this.teman().length) return this.B.T.size ? 'Pemain lain di sini masih memakai versi lama atau sedang di peta lain.' : 'Belum ada pemain lain di peta ini.'; if (j.adu && !(G.S.jam >= j.adu[0] && G.S.jam < j.adu[1])) return 'Terlalu gelap untuk main layangan. Tunggu pagi, ya.'; if (k === 'layang' && (G.traffic.hujan || 0) > 0.1) return 'Tunggu hujannya reda dulu.'; if (performance.now() - this.aT < 15000) return 'Tunggu sebentar sebelum mengajak lagi.'; return '';
  }
  // tombol di tempatnya, di samping tombol main dengan warga
  tawar(L, k, sp) { if (!this.s && !this.nt && this.teman().length && !this.B.tahan()) L.push({ t: TOMBOL[k], k: L.length ? 'dua' : '', f: () => this.ajak(k, typeof sp === 'function' ? sp() : sp) }); }
  ajak(k, sp) {
    const G = this.G, h = this.alasan(k); if (h) return G.toast(h, 'bad', 4200); sp ||= terdekat(k, G.p); this.aT = performance.now(); const s = (this.s = { k, id: acak(), sp: { x: sp.x, z: sp.z, yaw: sp.yaw || 0 }, P: [this.id], f: 'lobi', t0: this.r.waktu() + TUNGGU * 1000, asal: this.letak(), mau: new Set() });
    s.nama = this.namaSp(k, sp.x, sp.z); this.r.kirim('adu', { a: 'ajak', s: s.id, k, x: Math.round(sp.x * 100) / 100, z: Math.round(sp.z * 100) / 100, w: Math.round(s.sp.yaw * 1000) / 1000, t0: Math.round(s.t0) }); this.datangi(s, 0); this.panel.lobi(s); G.aT = 0;
  }
  letak() { const G = this.G, k = G.kk, q = k.on ? k.park : G.p; return { x: q.x, z: q.z, yaw: q.yaw }; }
  // pindah ke tempat bermainnya kalau masih jauh; sepeda diparkir beberapa langkah di belakang
  datangi(s, n) {
    const G = this.G, p = G.p, q = s.sp, d = Math.hypot(p.x - q.x, p.z - q.z), a = q.yaw + Math.PI + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.55; if (d < 14 && G.kk.on) return; tirai(`Menuju ${s.nama}…`, () => { if (this.s !== s) return; let x = q.x, z = q.z; const r = s.k === 'domino' ? 2.6 : n ? 2.2 : 0; for (const e of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4]) { const X = q.x + S(a + e) * r, Z = q.z + C(a + e) * r; if (G.giat.bebas(X, Z, 0.4)) { x = X; z = Z; break; } } this.berdiri(x, z, Math.atan2(q.x - x, q.z - z) || q.yaw, q); }, 420);
  }
  berdiri(x, z, yaw, sp) {
    const G = this.G, jauh = Math.hypot(G.p.x - x, G.p.z - z) > 40; if (jauh) { G.teleport(x, z, yaw); G.giat.pernah = 0; G.giat.tb = 0; } const k = G.kk; let pk = k.on && !jauh ? { ...k.park } : null; if (!pk) for (const [d, e] of [[3.4, 0], [3.4, 0.7], [3.4, -0.7], [4.6, 0.4], [4.6, -0.4], [5.5, 1.2]]) { const a = (sp?.yaw ?? yaw) + Math.PI + e, X = x + S(a) * d, Z = z + C(a) * d; pk = { x: X, z: Z, yaw: a + Math.PI / 2 }; if (G.giat.bebas(X, Z, 0.6)) break; } k.muncul({ x, z, yaw, park: pk });
  }
  // ---- diajak ----
  diajak(t, d, id) {
    const G = this.G, k = d.k, x = angka(d.x, 9e4), z = angka(d.z, 9e4), w = angka(d.w, 99) ?? 0, t0 = angka(d.t0, 9e15), sisa = t0 === null ? 0 : (t0 - this.r.waktu()) / 1000, kini = performance.now(); if (!Object.hasOwn(ISI, k) || x === null || z === null || typeof d.s !== 'string' || !(sisa > 3 && sisa < 40) || t.bisu || G.S.set.ajakan === 0) return;
    if (this.s || this.nt || !G.jalan || G.akt || G.balap || G.pembuka?.on || G.cerita?.bc || G.p.crash > 0 || kini - (t.adT || -9e9) < 25000 || kini - this.dT < 12000 || (JAM[k].di === 'sumbar' && !SUMBAR)) return; if (G.ponsel.tw || this.sibuk) { this.an = [t, d, id]; return; } /* sedang ada tawaran lain: tunggu sampai ditutup */ t.adT = this.dT = kini; const nm = this.namaSp(k, x, z), h = this.B.tahan(); if (h) return G.toast(`${t.nama} mengajak kamu ke ${nm}. ${h}`, '', 5200);
    G.ponsel.tawaran({ judul: JUDUL[k], harga: `${Math.ceil(sisa)} detik lagi`, isi: `${t.nama} mengajak kamu ke ${nm}`, kecil: 'Gratis. Kamu langsung dibawa ke sana, dan kembali ke sini setelah selesai.', ya: 'Ikut', tidak: 'Lewat', cb: () => { G.ponsel.tutupTawaran(); if (!this.B.on || this.s || G.akt || this.sibuk || this.B.tahan()) return; if (t0 - this.r.waktu() < 500) return G.toast('Ajakannya sudah tidak berlaku.'); this.nt = { s: d.s, id, k, sp: { x, z, yaw: w }, t0, nama: nm, u: 0 }; this.r.kirim('adu', { a: 'ikut', s: d.s }, id); } });
  }
  pesan(d, id) {
    const G = this.G, t = this.B.T.get(id), s = this.s, n = this.nt; if (!t || typeof d.a !== 'string') return; if (d.a === 'ajak') return this.diajak(t, d, id);
    if (n && n.s === d.s && n.id === id) { if (d.a === 'penuh') { this.nt = null; return G.toast('Tempatnya sudah penuh atau permainannya sudah mulai.'); } if (d.a === 'peserta') { const P = rapiP(d.P, ISI[n.k]); if (P[0] !== id || !P.includes(this.id)) return; this.nt = null; const q = (this.s = { k: n.k, id: n.s, sp: n.sp, P, f: 'lobi', t0: n.t0, nama: n.nama, asal: this.letak(), mau: new Set() }); this.datangi(q, P.indexOf(this.id)); this.panel.lobi(q); G.aT = 0; return; } }
    if (s && s.id === d.s && s.f === 'main' && !s.P.includes(id)) { if (d.a !== 'keluar' && d.a !== 'usir') this.kirim('usir', {}, id); return; } /* orang yang tadi lama terdiam dan sudah digantikan */
    if (!s || s.id !== d.s) { if (d.a === 'ikut') this.r.kirim('adu', { a: 'penuh', s: d.s }, id); return; }
    switch (d.a) {
      case 'ikut': if (!this.tuan) return; if (s.f !== 'lobi' || (s.P.length >= ISI[s.k] && !s.P.includes(id))) return this.kirim('penuh', {}, id); if (!s.P.includes(id)) { s.P.push(id); G.toast(`${t.nama} ikut!`, 'ok', 2600); } this.semua('peserta', { P: s.P }); this.panel.segar(); G.aT = 0; if (s.P.length === ISI[s.k]) this.mulai(); return;
      case 'peserta': if (id !== s.P[0] || s.f !== 'lobi') return; { const P = rapiP(d.P, ISI[s.k]); if (P[0] === id && P.includes(this.id)) { s.P = P; this.panel.segar(); } } return;
      case 'mulai': if (id !== s.P[0]) return; { const P = rapiP(d.P, ISI[s.k]), t0 = angka(d.t0, 9e15), sd = angka(d.sd, 4e9); if (P[0] !== id || t0 === null || sd === null) return; if (!P.includes(this.id)) { G.toast('Ronde berikutnya dimulai tanpa kamu.'); return this.tinggal(); } this.mainkan(P, sd, t0); } return;
      case 'batal': if (id === s.P[0] && s.f === 'lobi') { G.toast(`${t.nama} membatalkan ajakannya.`); this.usai(1); } return;
      case 'keluar': return this.pergi(id);
      case 'usir': if (s.f === 'main') { s.P = [this.id]; G.toast('Kamu sempat terputus, jadi permainannya dilanjutkan tanpa kamu.', '', 4600); this.tinggal(); } return;
      case 'lagi': if (s.P.includes(id)) { s.mau.add(id); s.mT ??= performance.now(); G.akt?.mp && G.akt.siapLagi?.(); } return;
      default: if (s.f === 'main' && s.P.includes(id) && G.akt?.mp) G.akt.pesanAdu(d, id);
    }
  }
  // ---- mulai bersama ----
  mulai() { const s = this.s; if (!this.tuan || s.P.length < 2) return; const sd = Math.floor(Math.random() * 2 ** 31), t0 = Math.round(this.r.waktu() + { mancing: 6500, domino: 2600, layang: 4500 }[s.k]); this.semua('mulai', { P: s.P, sd, t0 }); this.mainkan([...s.P], sd, t0); }
  mainkan(P, sd, t0) {
    const G = this.G, s = this.s, ulang = s.f === 'main'; Object.assign(s, { P, sd, mulai: t0, f: 'main', mT: undefined }); s.mau.clear(); this.panel.tutupLobi(); this.panel.obrol(s.k); G.ponsel.tw && G.ponsel.tutupTawaran(); if (G.lbr?.on) G.lbr.tutup(); if (G.ui.isOpen) G.ui.close(); const M = { mancing: G.mnc, domino: G.dmn, layang: G.lyg }[s.k]; if (ulang && G.akt === M) M.ulangAdu(s); else { G.akt?.lepas(); M.mulaiAdu(s); }
  }
  // meminta ronde berikutnya; mulai begitu semua mau, atau setelah sebentar dengan yang mau saja
  lagi() { const s = this.s; if (!s || s.mau.has(this.id)) return; s.mau.add(this.id); s.mT ??= performance.now(); this.semua('lagi'); this.G.akt?.siapLagi?.(); }
  // ---- selesai ----
  pergi(id) {
    const G = this.G, s = this.s; if (this.nt?.id === id) { this.nt = null; G.toast('Ajakannya sudah tidak berlaku.'); } if (!s || !s.P.includes(id)) return; const tuan = s.P[0] === id, nm = this.nama(id); s.P = s.P.filter((i) => i !== id); s.mau.delete(id); if (s.f === 'lobi') { if (tuan) { G.toast('Ajakannya dibatalkan.'); return this.usai(1); } return this.panel.segar(); } G.toast(`${nm} keluar dari permainan.`, '', 3600); G.akt?.mp && G.akt.lawanPergi(id, nm);
  }
  // dipanggil saat permainannya ditutup, dengan cara apa pun
  usai(diam) { const s = this.s; if (!s) return; if (!diam) this.semua(s.f === 'lobi' && this.tuan ? 'batal' : 'keluar'); this.s = null; this.panel.tutup(); this.G.aT = 0; this.pulang(s.asal); }
  tinggal() { const A = this.G.akt; if (A?.mp) A.lepas(); else this.usai(1); }
  pulang(a) { const G = this.G; if (!a || !G.jalan || G.balap || Math.hypot(G.p.x - a.x, G.p.z - a.z) < 80 || this.B.plg) return; tirai('Kembali ke tempatmu tadi…', () => { if (!this.s && !G.balap && !G.akt) G.teleport(a.x, a.z, a.yaw); }, 420); }
  // sambungan online berakhir
  putus() { this.nt = null; if (!this.s) return; this.G.toast('Kamu tidak lagi online, jadi permainannya dihentikan.'); this.s.P = [this.id]; this.tinggal(); }
  // ---- tiap langkah ----
  // selama menunggu, tombol aksinya milik ajakan ini
  aksi(L) { const s = this.s; if (!s || s.f !== 'lobi') return; L.length = 0; if (this.tuan && s.P.length > 1) L.push({ t: 'Mulai sekarang', k: '', f: () => this.mulai() }); L.push({ t: this.tuan ? 'Batalkan ajakan' : 'Tidak jadi ikut', k: 'dua', f: () => this.usai() }); }
  step(dt) {
    const G = this.G, s = this.s, n = this.nt; if (n && (n.u += dt) > 6) { this.nt = null; G.toast('Ajakannya sudah tidak berlaku.'); } if (this.an && !G.ponsel.tw && !this.sibuk && (this.anT = (this.anT || 0) - dt) < 0) { this.anT = 0.5; const q = this.an; this.an = null; if (this.B.T.get(q[2]) === q[0]) this.diajak(...q); } if (!s) return; if (!this.B.on) return this.putus();
    if (s.f === 'lobi') { if (G.misi || G.balap || G.p.crash > 0 || G.pjl?.on) { this.usai(); return; } const sisa = (s.t0 - this.r.waktu()) / 1000; this.panel.jam(clamp(sisa / TUNGGU), Math.max(0, Math.ceil(sisa))); if (this.tuan) { if (sisa <= 0) { if (s.P.length > 1) this.mulai(); else { this.usai(); G.toast('Belum ada yang bisa ikut. Coba lagi nanti, atau main dengan warga dulu.', '', 4600); } } } else if (sisa < -6) this.usai(); return; }
    // pemain yang lama tidak terdengar (HP-nya tertidur) dianggap pergi. Kalau HP ini sendiri yang baru bangun, tunggu dulu kabar yang lain
    { const k = performance.now(), d = Date.now(); if (k - (this.lk ?? k) > 2500) this.bk = k; this.lk = k; if (k - (this.bk || 0) > 16000 && k - (this.pk || 0) > 1000) { this.pk = k; for (const i of [...s.P]) if (i !== this.id && d - (this.r.orang.get(i)?.t ?? d) > 16000) this.pergi(i); if (this.s !== s) return; } }
    if (this.tuan && s.mT !== undefined && s.P.length > 1) { const L = s.P.filter((i) => s.mau.has(i)); if (L.length === s.P.length || (performance.now() - s.mT > 14000 && L.length > 1 && s.mau.has(this.id))) { const B = s.P.filter((i) => !s.mau.has(i)); if (B.length) for (const i of B) this.kirim('mulai', { P: L, sd: 1, t0: 1 }, i); s.P = L; this.mulai(); } }
  }
}
void tempat;
