// Mesin suara. Bunyinya disintesis lebih dulu oleh tools/suara.py lalu disimpan di public/snd;
// di sini diputar, dicampur, dan ditempatkan di ruang (jarak, kiri-kanan, doppler).
import { clamp, lerp, smooth } from './core/util.js';
import { laut } from './world/map.js';

const PUTAR = ['angin', 'rantai', 'gelinding_aspal', 'gelinding_kerikil', 'gelinding_tanah', 'selip', 'rem_karet', 'rem_cakram', 'kota', 'daun', 'jangkrik', 'kodok', 'tonggeret', 'ombak', 'hujan', 'ban_basah', 'air_belah', 'talang'];
const MESIN = ['motor_diam', 'motor_jalan', 'matik_diam', 'matik_jalan', 'sport_jalan', 'bajaj_jalan', 'mobil_diam', 'mobil_jalan', 'truk_diam', 'truk_jalan', 'ban_mobil', 'ban_mobil_basah'];
// yang tidak punya klakson: bel sepeda, bel becak, genta delman, ketukan mangkok dan kentongan pedagang. [bunyi, kuat, nada]
const TANPA_KLAKSON = { petani: ['bel_tua', 0.5, 0.96], anaksd: ['bel_tua', 0.42, 1.14], goweser: ['bel_baru', 0.55, 1], becak: ['bel_tua', 0.56, 0.8], delman: ['genta', 0.5, 1], gerobak: ['mangkok', 0.5, 1.04], mieayam: ['kentongan', 0.5, 1.03] };
const SEKALI = ['freewheel', 'gigi', 'bel_tua', 'bel_baru', 'decit', 'jatuh', 'gedebuk', 'getar', 'langkah', 'klakson_motor', 'klakson_mobil', 'klakson_truk', 'telolet', 'genta', 'koin', 'hela', 'hembus', 'mangkok', 'kentongan', 'burung1', 'burung2', 'burung3', 'burung4', 'tekukur', 'perkutut', 'ayam', 'petok', 'ciprat', 'guntur', 'sapi', 'kerbau', 'kambing', 'kuda', 'kucing', 'anjing', 'klonteng', 'bebek', 'monyet', 'tokek', 'merak', 'kepak', 'kecipak1', 'kecipak2', 'kecipak3', 'ciprat1', 'ciprat2', 'ciprat3', 'byur1', 'byur2', 'byur_mobil', 'ciprat_badan', 'tetes1', 'tetes2', 'tetes3'];

// d/j = putaran langsam & jalan, r0/r1 = putaran mesin saat direkam, gigi = batas kecepatan (m/s) tiap gigi
const bebek = { d: 'motor_diam', j: 'motor_jalan', r0: 1550, r1: 5200, gigi: [4.5, 8.5, 13, 30], bawah: 2700, atas: 6900, v: 0.5 };
const matik = { d: 'matik_diam', j: 'matik_jalan', r0: 1700, r1: 5600, cvt: 1, bawah: 3900, atas: 6800, v: 0.46 };
const mobil = { d: 'mobil_diam', j: 'mobil_jalan', r0: 850, r1: 2500, gigi: [5, 9.5, 15, 34], bawah: 1350, atas: 3100, v: 0.34, ban: 0.34 };
const truk = { d: 'truk_diam', j: 'truk_jalan', r0: 680, r1: 1700, gigi: [2.6, 5, 8, 12, 30], bawah: 1000, atas: 2150, v: 0.85, ban: 0.42, angin: 1 };
const M = {
  bebek, sayur: { ...bebek, v: 0.55 }, galon: { ...bebek, v: 0.55 }, kerupuk: bebek, matic2: matik, ojol: matik,
  sport: { ...bebek, d: 'motor_diam', j: 'sport_jalan', r1: 6400, gigi: [7, 12, 17, 40], bawah: 3600, atas: 8800, v: 0.62 },
  bajaj: { d: 'motor_diam', j: 'bajaj_jalan', r0: 1550, r1: 3000, gigi: [3.5, 7, 11, 30], bawah: 2100, atas: 3900, v: 0.7 },
  mpv: mobil, city: { ...mobil, v: 0.3 }, angkot: { ...mobil, v: 0.48 }, pickup: { ...mobil, v: 0.44, d: 'truk_diam', r0: 680 }, truk, bus: { ...truk, v: 0.8 },
  trail: { ...bebek, j: 'sport_jalan', r1: 6400, gigi: [6, 10.5, 15, 40], bawah: 3200, atas: 8000, v: 0.66 }, roda3: { ...bebek, v: 0.62 }, bentor: { ...bebek, v: 0.62 }, taksi: { ...mobil, v: 0.3 }, suv: { ...mobil, v: 0.38 }, travel: { ...mobil, v: 0.46, d: 'truk_diam', r0: 680 }, ambulans: { ...mobil, v: 0.46, d: 'truk_diam', r0: 680 }, boks: { ...mobil, v: 0.46, d: 'truk_diam', r0: 680 }, tangki: truk, pasir: truk, busmini: { ...truk, v: 0.75 },
};

export class Audio {
  constructor() { this.on = 1; this.c = null; this.buf = {}; this.L = {}; this.mesin = new Map(); this.amb = 1; this.fw = 0; this.nafas = 0; this.vol = { utama: 1, alam: 1, sepeda: 1, jalan: 1, menu: 1 }; }

  init() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    try {
      const c = this.c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const G = (v, ke) => { const g = c.createGain(); g.gain.value = v; g.connect(ke); return g; };
      const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = 0.004; cp.release.value = 0.18; cp.connect(c.destination);
      this.m = G(this.vol.utama ** 1.6, cp); this.dunia = G(0, this.m); this.alam = G(0.8, this.dunia); this.jalan = G(1, this.dunia); this.dekat = G(1, this.dunia); this.antar = G(0.8, this.m); this.atVol();
      // gema pendek ruang luar: pantulan tembok & jalan
      const n = Math.floor(c.sampleRate * 0.42), ir = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 6.5) * (i < 300 ? 0 : 1); }
      const cv = c.createConvolver(); cv.buffer = ir; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; this.gema = G(0.16, cv); cv.connect(lp); lp.connect(this.dunia); this.jalan.connect(this.gema);
      this.muat();
    } catch (e) { console.warn(e); this.c = null; }
  }

  async muat() {
    const ambil = async (n) => { try { const r = await fetch(`snd/${n}.ogg`), a = await r.arrayBuffer(); this.buf[n] = await new Promise((ok, no) => this.c.decodeAudioData(a, ok, no)); } catch (e) { console.warn('suara', n, e?.message); } };
    for (const L of [['koin', 'bel_tua', 'bel_baru', 'freewheel', ...PUTAR.slice(0, 5)], MESIN, SEKALI, PUTAR]) await Promise.all(L.filter((n) => !this.buf[n]).map(ambil));
  }

  // suara pesta Tahun Baru baru diunduh saat dibutuhkan
  async pesta() { if (this.psT || !this.c) return; this.psT = 1; await Promise.all(['kembang_naik', 'kembang_dor1', 'kembang_dor2', 'kembang_retih', 'terompet1', 'terompet2', 'tepuk'].map(async (n) => { try { const a = await (await fetch(`snd/${n}.ogg`)).arrayBuffer(); this.buf[n] = await new Promise((ok, no) => this.c.decodeAudioData(a, ok, no)); } catch { this.psT = 0; } })); }
  // kembang api: bunyi menyusul cahayanya sesuai jarak
  kembangNaik(q) { this.pesta(); this.main('kembang_naik', { v: 0.32 / (1 + q.d / 90), r: 0.9 + Math.random() * 0.25, pan: clamp(q.pan, -1, 1) * 0.8, lp: 900 + 9000 * Math.exp(-q.d / 150), at: Math.min(1.2, q.d / 343), ke: this.alam }); }
  kembangDor(q, k = 1, retih) { this.pesta(); const at = Math.min(2, q.d / 343), pan = clamp(q.pan, -1, 1) * 0.7; this.main(Math.random() < 0.55 ? 'kembang_dor1' : 'kembang_dor2', { v: 0.85 * k / (1 + (q.d / 210) ** 1.6), r: 0.86 + Math.random() * 0.3, pan, lp: 700 + 8000 * Math.exp(-q.d / 190), at, ke: this.alam }); if (retih) this.main('kembang_retih', { v: 0.5 / (1 + (q.d / 160) ** 1.6), pan, lp: 1200 + 9000 * Math.exp(-q.d / 190), at: at + 0.35, ke: this.alam }); }
  terompetTB(q, bel) { this.pesta(); const n = Math.random() < 0.5 ? 'terompet1' : 'terompet2', r = 0.9 + Math.random() * 0.24; if (bel || !q) this.main(bel ? 'terompet1' : n, { v: 0.5, r }); else this.titik(n, q, { v: 0.4, R: 14, r, ke: this.alam }); }

  // volume per kelompok, 0..1 dari Setelan; dibuat melengkung supaya geserannya terasa rata di telinga
  set(v) { Object.assign(this.vol, v); this.atVol(); }
  atVol() { if (!this.c) return; const T = this.c.currentTime, S = (g, x, k = 1) => g.gain.setTargetAtTime(x ** 1.6 * k, T, 0.04), v = this.vol; S(this.m, v.utama); S(this.alam, v.alam, 0.8); S(this.jalan, v.jalan); S(this.dekat, v.sepeda); S(this.antar, v.menu, 0.8); }
  // contoh bunyi saat penggesernya digerakkan
  contoh(k) { if (!this.c) return; const u = (n, v, ke, r = 1) => { const g = this.c.createGain(); g.gain.value = 1; g.connect(this.m); const x = this.vol[k] ** 1.6; this.main(n, { v: v * (k === 'utama' ? 1 : x), r, ke: g }); }; if (k === 'alam') u('burung1', 0.5); else if (k === 'sepeda') u('bel_baru', 0.55); else if (k === 'jalan') u('klakson_motor', 0.5); else u('koin', 0.5); }

  // ---- alat ----
  // bunyi sekali: v keras, r laju, pan -1..1, lp batas nada (Hz), at tunda (detik)
  main(n, { v = 1, r = 1, pan = 0, lp = 0, at = 0, ke = this.dekat, d = 0 } = {}) {
    const b = this.buf[n], c = this.c; if (!b || !c || v < 0.003) return null; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; let u = s;
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; u.connect(f); u = f; } u.connect(g); u = g; if (pan) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); u = p; } u.connect(ke); s.start(c.currentTime + at); if (d) s.stop(c.currentTime + at + d); return s;
  }
  // dari titik di dunia: jarak meredam dan menumpulkan suara
  titik(n, q, o = {}) { const J = q.d ?? 0, R = o.R || 7; this.main(n, { ...o, v: (o.v ?? 1) / (1 + (J / R) ** 1.5), pan: (q.pan || 0) * clamp(J / 3), lp: 700 + 15000 * Math.exp(-J / 26), ke: o.ke || this.jalan }); }
  putar(n, ke) { let l = this.L[n]; if (l) return l; const b = this.buf[n]; if (!b) return null; const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 15000; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ke); s.start(0, Math.random() * b.duration); l = this.L[n] = { s, f, g, v: 0 }; return l; }
  atur(n, v, r = 1, lp = 15000, ke = this.dekat, tc = 0.09) { if (v < 0.002 && !this.L[n]) return; const l = this.putar(n, ke); if (!l) return; const T = this.c.currentTime; if (Math.abs(v - l.v) > 0.002 || v === 0 && l.v) { l.g.gain.setTargetAtTime(v, T, tc); l.v = v; } if (v > 0.002) { l.s.playbackRate.setTargetAtTime(r, T, tc); l.f.frequency.setTargetAtTime(lp, T, tc); } }
  blip(f, d, v = 0.2, t = 'sine', f2 = f, at = 0) { if (!this.c) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), T = c.currentTime + at; o.type = t; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, T + d); o.connect(g); g.connect(this.antar); o.start(T); o.stop(T + d + 0.02); }

  // ---- kejadian ----
  bel(tua) { this.main(tua ? 'bel_tua' : 'bel_baru', { v: tua ? 0.42 : 0.6, r: 0.98 + Math.random() * 0.04 }); }
  klakson(t, q = {}) { const l = TANPA_KLAKSON[t] || (/^spd_/.test(t) ? ['bel_baru', 0.55, 1.04] : null); if (l) return this.titik(l[0], q, { v: l[1], R: 12, r: l[2] * (0.97 + Math.random() * 0.06) }); const n = t === 'bus' ? 'telolet' : /^(truk|tangki|pasir|busmini)$/.test(t) ? 'klakson_truk' : /mpv|city|angkot|pickup|taksi|suv|travel|ambulans|boks/.test(t) ? 'klakson_mobil' : 'klakson_motor'; this.titik(n, q, { v: n === 'telolet' || n === 'klakson_truk' ? 0.58 : 0.4, R: 13, r: t === 'bus' ? 1 : 0.94 + Math.random() * 0.13 }); }
  duit() { this.main('koin', { v: 0.5, ke: this.antar }); this.main('koin', { v: 0.35, r: 1.12, at: 0.13, ke: this.antar }); }
  klik() { this.blip(720, 0.045, 0.05, 'triangle', 520); }
  gigi() { this.main('gigi', { v: 0.6, r: 0.94 + Math.random() * 0.12 }); }
  langkah(v = 0.5) { this.main('langkah', { v, r: 0.85 + Math.random() * 0.35 }); }
  menang() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { this.blip(f, 0.34, 0.12, 'triangle', f, i * 0.13); this.blip(f * 2, 0.2, 0.03, 'sine', f * 2, i * 0.13); }); }
  hitung(n) { this.blip(n ? 660 : 1320, n ? 0.16 : 0.5, 0.15, 'triangle', n ? 660 : 1320); }
  jatuh() { this.main('jatuh', { v: 0.68, r: 0.93 + Math.random() * 0.14 }); this.main('gedebuk', { v: 0.7, at: 0.05 }); this.main('gedebuk', { v: 0.55, r: 1.2, at: 0.3 }); }
  dug(q) { this.main('gedebuk', { v: 0.8 * q, r: 1.05 + Math.random() * 0.3 }); this.main('getar', { v: 0.75 * q, r: 0.9 + Math.random() * 0.25 }); }
  // ---- air: menginjak becek, roda masuk genangan, kendaraan lain menyibak air, dan air mengenai badan ----
  kecipak(v, dalam) { this.main('kecipak' + (1 + Math.floor(Math.random() * 3)), { v, r: (dalam ? 0.86 : 1.12) + Math.random() * 0.24 }); }
  byur(v, g, lubang) { const k = clamp(v / 10), n = 1 + Math.floor(Math.random() * 3), r = 0.9 + Math.random() * 0.2; if (v < 2.4) return this.main('kecipak' + n, { v: 0.12 + 0.3 * g * k, r: 0.8 + Math.random() * 0.15 }); this.main('ciprat' + n, { v: (0.16 + 0.42 * k) * (0.5 + 0.5 * g), r }); if (v > 5.5 || lubang) this.main('byur' + (1 + n % 2), { v: (lubang ? 0.3 : 0.05) + 0.42 * k * k * g, r: 1.12 - 0.22 * k + Math.random() * 0.08 }); }
  byurLain(q, v, g, j) { const k = clamp(v / 12) * (0.4 + 0.6 * g), n = 1 + Math.floor(Math.random() * 3); if (j > 1) this.titik('byur_mobil', q, { v: 0.9 * k, R: 11, r: 0.92 + Math.random() * 0.2 }); else this.titik(j ? 'byur' + (1 + n % 2) : 'ciprat' + n, q, { v: (j ? 0.6 : 0.4) * k, R: 8, r: 1 + Math.random() * 0.2 }); }
  basahKuyup(k) { this.main('byur_mobil', { v: 0.55 + 0.35 * k, r: 1.05 }); this.main('ciprat_badan', { v: 0.8, at: 0.09 }); }
  terbang(q) { for (let i = 0; i < 9; i++) this.titik('langkah', q, { ke: this.alam, v: 0.22, r: 1.9 + Math.random() * 0.8, at: i * 0.045 + Math.random() * 0.03 }); this.titik('burung2', q, { ke: this.alam, v: 0.22, r: 1.1 }); }
  // ---- bunyi angin buatan: pompa, desis ban bocor, amplas, ban meletus ----
  derau(o) { const c = this.c; if (!c) return; if (!this.dr) { const b = (this.dr = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const { f = 1000, f2 = f, q = 1, t = 'bandpass', d = 0.3, v = 0.2, a = 0.02, at = 0 } = o, T = c.currentTime + at, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.dr; s.loop = true; F.type = t; F.Q.value = q; F.frequency.setValueAtTime(f, T); F.frequency.exponentialRampToValueAtTime(f2, T + d); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(0.0003, T + d); s.connect(F); F.connect(g); g.connect(this.dekat); s.start(T, Math.random()); s.stop(T + d + 0.03); }
  pompa(k = 1) { this.derau({ f: 520 + 260 * k, f2: 1500 + 500 * k, q: 1.6, d: 0.36, v: 0.2, a: 0.08 }); this.derau({ f: 5200, t: 'highpass', d: 0.3, v: 0.03, a: 0.1 }); this.main('langkah', { v: 0.1, r: 0.7, at: 0.3 }); }
  hisap() { this.derau({ f: 1300, f2: 700, q: 1.2, d: 0.3, v: 0.06, a: 0.05 }); }
  desis() { this.derau({ f: 4200, t: 'highpass', d: 1.7, v: 0.2, a: 0.02 }); }
  amplas(v = 1) { this.derau({ f: 2400 + Math.random() * 900, q: 0.9, d: 0.11, v: 0.1 * v, a: 0.02 }); }
  dor() { this.derau({ f: 2600, f2: 220, t: 'lowpass', d: 0.32, v: 0.95, a: 0.002 }); this.main('gedebuk', { v: 0.8, r: 1.3 }); this.derau({ f: 3600, t: 'highpass', d: 0.9, v: 0.12, a: 0.02, at: 0.06 }); }
  // desis yang menyala terus, untuk mencari lubang
  // gemuruh rendah yang menerus: mesin pesawat dan kapal, air terjun dari jauh
  gemuruh(v, f = 400) { const c = this.c; if (!c) return; let L = this.gm; if (!L) { if (!v) return; const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = q * 0.985 + (Math.random() * 2 - 1) * 0.13; d[i] = q; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[n - 4000 + i] * (1 - i / 4000); const s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / c.sampleRate; F.type = 'lowpass'; g.gain.value = 0; s.connect(F); F.connect(g); g.connect(this.m); s.start(); L = this.gm = { s, g, F }; } L.g.gain.setTargetAtTime(v * 2.2, c.currentTime, 0.25); L.F.frequency.setTargetAtTime(f, c.currentTime, 0.3); if (!v) { this.gm = null; setTimeout(() => { try { L.s.stop(); } catch {} }, 1500); } }
  desisAtur(v) { const c = this.c; if (!c) return; let L = this.ds; if (!L) { if (v < 0.002) return; if (!this.dr) this.derau({ v: 0.0002, d: 0.05 }); const s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.dr; s.loop = true; F.type = 'highpass'; F.frequency.value = 3800; g.gain.value = 0; s.connect(F); F.connect(g); g.connect(this.dekat); s.start(); L = this.ds = { s, g, v: 0 }; } if (Math.abs(v - L.v) > 0.004 || (!v && L.v)) { L.v = v; L.g.gain.setTargetAtTime(v, c.currentTime, 0.05); } if (!v) { const x = this.ds; this.ds = null; setTimeout(() => { try { x.s.stop(); } catch {} }, 400); } }
  petok(q) { this.titik('petok', q || {}, { ke: this.alam, v: 0.42, r: 0.95 + Math.random() * 0.2 }); }

  // ---- mesin kendaraan: tiap kendaraan terdekat punya suaranya sendiri ----
  mesinBaru(q) {
    const m = M[q.t], c = this.c; if (!this.buf[m.j] || !this.buf[m.d]) return null; const T = c.currentTime, out = c.createGain(), p = c.createStereoPanner(), f = c.createBiquadFilter(); out.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 3000; f.connect(p); p.connect(out); out.connect(this.jalan);
    const S = (n) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(f); s.start(T, Math.random() * s.buffer.duration); return { s, g }; };
    return { m, out, p, f, D: S(m.d), J: S(m.j), B: m.ban && this.buf.ban_mobil ? S('ban_mobil') : null, beda: 0.94 + Math.random() * 0.13, rpm: m.r0, v: q.v, a: 0, d: q.d, vd: 0, g: 0 };
  }
  mesinStep(dt, near, aktif) {
    const T = this.c.currentTime, pakai = new Set();
    for (const q of near) { if (pakai.size >= 5) break; if (!M[q.t] || q.d > 60 || q.jatuh) continue; pakai.add(q.ref); let e = this.mesin.get(q.ref); if (!e) { e = this.mesinBaru(q); if (!e) continue; this.mesin.set(q.ref, e); }
      const m = e.m, k = Math.min(1, dt * 5); e.a = lerp(e.a, (q.v - e.v) / dt, k); e.v = q.v; e.vd = lerp(e.vd, clamp((q.d - e.d) / dt, -30, 30), k); e.d = q.d;
      // putaran mesin mengikuti gigi; turun sebentar saat pindah gigi
      let rpm; if (m.cvt) rpm = lerp(m.bawah, m.atas, clamp(q.v / 17) ** 1.4) + clamp(e.a, -1, 2) * 420; else { let i = 0; while (i < m.gigi.length - 1 && q.v > m.gigi[i]) i++; const a = i ? m.gigi[i - 1] : 0, b = Math.min(m.gigi[i], i ? a + 9 : 99); if (i !== e.i) { e.i = i; e.kop = 0.22; } rpm = lerp(i ? m.bawah * 1.12 : m.bawah * 0.8, m.atas, clamp((q.v - a) / (b - a)) * 0.8) + clamp(e.a, -1, 2) * 160; }
      e.kop = Math.max(0, (e.kop || 0) - dt); const jl = smooth(0.15, 2.2, q.v); e.rpm = lerp(e.rpm, lerp(m.r0, rpm * (e.kop ? 0.82 : 1), jl), Math.min(1, dt * 7)); const w = smooth(1.15, 1.9, e.rpm / m.r0), dop = clamp(340 / (340 + e.vd), 0.9, 1.1) * e.beda, beban = clamp(0.55 + e.a * 0.4, 0.38, 1.15) * (e.kop ? 0.5 : 1);
      const S = (P, x, tc = 0.06) => P.setTargetAtTime(x, T, tc); S(e.D.s.playbackRate, dop * clamp(e.rpm / m.r0, 0.8, 2.2)); S(e.J.s.playbackRate, dop * clamp(e.rpm / m.r1, 0.35, 1.7)); S(e.D.g.gain, (1 - w) * 1.1); S(e.J.g.gain, w * beban); if (e.B) { S(e.B.g.gain, m.ban * clamp(q.v / 14) ** 1.5 * (1 - 0.35 * this.basah)); S(e.B.s.playbackRate, dop * (0.75 + q.v * 0.025)); }
      // desis ban di jalan basah, menyala hanya saat jalannya memang basah
      if (this.basah > 0.12 && !e.W && this.buf.ban_mobil_basah) { const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = this.buf.ban_mobil_basah; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(e.f); s.start(T, Math.random() * 2.5); e.W = { s, g }; } if (e.W) { S(e.W.g.gain, (m.ban ? 0.85 : 0.34) * smooth(0.1, 0.6, this.basah) * clamp(q.v / 13) ** 1.25, 0.1); S(e.W.s.playbackRate, dop * (0.72 + q.v * 0.026)); }
      const J = Math.max(0, q.d - 1), v = m.v * 1.45 / (1 + (J / 6.5) ** 1.6) * (1 - smooth(36, 46, q.d)) * (e.vd > 0 ? 1.18 : 0.92); S(e.out.gain, aktif ? v : 0, 0.08); S(e.f.frequency, (700 + 9500 * Math.exp(-J / 17)) * (0.6 + 0.4 * beban)); S(e.p.pan, clamp(q.pan * clamp(q.d / 3), -0.95, 0.95), 0.08);
    }
    for (const [r, e] of this.mesin) if (!pakai.has(r)) { this.mesin.delete(r); e.out.gain.cancelScheduledValues(T); e.out.gain.setTargetAtTime(0, T, 0.1); for (const x of [e.D, e.J, e.B, e.W]) x?.s.stop(T + 0.6); setTimeout(() => e.out.disconnect(), 900); }
  }

  // ---- tiap gambar ----
  update(dt, p, near, o) {
    const c = this.c; if (!c || c.state !== 'running') return; const T = c.currentTime, A = o.aktif, v = p.v, tanah = !p.air && !p.crash, hj = o.hujan || 0; this.basah = o.basah || 0;
    this.dunia.gain.setTargetAtTime(A ? 1 : 0, T, 0.12);
    // angin di telinga
    this.atur('angin', clamp((v - 1.5) / 19) ** 1.55 * 0.44 * (1 - 0.3 * (p.draft || 0)) + (o.angin || 0) * 0.1, 0.72 + v * 0.026, 500 + v * 190);
    // ban di atas permukaan
    const su = p.surf, g = clamp(v / 8) ** 0.8, h = tanah ? 1 : 0, kr = su === 'kerikil', th = su === 'tanah' || su === 'rumput' || su === 'pasir' || su === 'sawah', kasar = o.pacul ? 1.7 : 1;
    this.atur('gelinding_aspal', !kr && !th ? g * 0.17 * h * kasar * (1 - this.basah * 0.45) : 0, 0.66 + v * 0.042, 1500 + v * 420);
    // air: desis halus ban di permukaan basah, dan air yang terbelah roda di dalam genangan
    const gn = Math.max(p.gn || 0, (p.gnB || 0) * 0.7) * h, bw = smooth(0.1, 0.55, this.basah) * h; this.atur('ban_basah', o.jalanAir === false ? 0 : bw * (1 - 0.6 * gn) * clamp((v - 0.8) / 9) ** 1.1 * (kr || th ? 0.08 : 0.24), 0.74 + v * 0.034, 2600 + v * 1100, this.dekat, 0.07); this.atur('air_belah', gn > 0.08 ? gn * clamp((v - 0.4) / 7) ** 0.8 * 0.42 : 0, 0.72 + v * 0.05, 1600 + v * 900, this.dekat, 0.045);
    this.atur('gelinding_kerikil', kr ? g * 0.5 * h : 0, 0.7 + v * 0.045, 4000 + v * 600); this.atur('gelinding_tanah', th ? g * 0.4 * h : 0, 0.7 + v * 0.04, 2500 + v * 400);
    this.atur('selip', p.skid > 0.1 && v > 1 && tanah ? (th || kr ? 0.1 : 0.34) * clamp(p.skid * 1.4) : 0, 0.86 + v * 0.012, 9000, this.dekat, 0.03); if (p.skid > 0.1 && (th || kr) && tanah && v > 1) this.atur('gelinding_kerikil', 0.7, 1.15);
    // rem: karet menjerit saat hampir berhenti, cakram mendesis
    const rm = (p.remK || 0) * (v > 0.4 && tanah ? 1 : 0), cak = o.rem === 'cakram'; this.atur('rem_cakram', cak ? rm * clamp(v / 5) * 0.2 * (1 + this.basah) : 0, 0.8 + v * 0.025, 8000, this.dekat, 0.05); this.atur('rem_karet', !cak && o.rem !== 'torpedo' ? rm * (o.karat ? 0.11 : 0.045) * smooth(0.4, 1.2, v) * (1 - smooth(4, 9, v) * 0.75) : 0, 0.9 + v * 0.012, 6500, this.dekat, 0.05);
    // rantai & freewheel
    const gw = p.pedaling || (o.fixed && v > 0.5); this.atur('rantai', gw && !p.crash ? clamp(p.cad / 70) * (0.035 + 0.075 * clamp(p.P / 320)) * (o.karat ? 1.5 : 1) : 0, clamp(p.cad / 60, 0.3, 2.2), 9000);
    if (A && v > 0.7 && !gw && !p.crash && this.buf.freewheel) { const jd = 1 / clamp(v * 9.5, 7, 95), vo = (o.karat ? 0.1 : o.keras ? 0.34 : 0.2) * clamp(0.5 + v / 12); if (this.fw < T) this.fw = T + 0.004; while (this.fw < T + 0.07) { const s = c.createBufferSource(); s.buffer = this.buf.freewheel; s.playbackRate.value = (o.keras ? 1.12 : 0.96) + Math.random() * 0.05; s.connect(this.fwG ||= (() => { const q = c.createGain(); q.connect(this.dekat); return q; })()); s.start(this.fw); this.fw += jd; } this.fwG.gain.value = vo; } else this.fw = 0;
    const pt = Math.floor(p.crank / 6.2832); if (pt !== this.pt) { this.pt = pt; if (A && o.karat && p.pedaling && !p.crash && pt % 3 === 0) this.main('decit', { v: 0.055 + Math.random() * 0.03, r: 0.9 + Math.random() * 0.14 }); }
    // napas saat kerja berat
    const ln = clamp((p.P / Math.max(80, o.ftp) - 0.75) * 1.6) * 0.7 + clamp(((p.hr || 100) - 145) / 45) * 0.6; this.nafas -= dt; if (A && ln > 0.12 && this.nafas <= 0 && !p.crash) { const L = lerp(2.3, 1.05, clamp(ln)); this.main('hela', { v: 0.10 * ln, r: 1.5 / L }); this.main('hembus', { v: 0.17 * ln, r: 1.4 / L, at: L * 0.46 }); this.nafas = L; }
    // kaki mendorong saat mundur
    if (p.mundur) { const l = Math.floor(p.langkah / 0.42); if (l !== this.lk) { this.lk = l; this.langkah(0.4); } }
    this.mesinStep(dt, near, A); this.suasana(dt, p, near, o);
  }

  // ---- suasana sekitar ----
  suasana(dt, p, near, o) {
    const a = o.area, mlm = clamp(o.malam), siang = 1 - mlm, hj = o.hujan || 0, jam = o.jam ?? 12, alam = clamp(1 - a.kota * 1.2), rim = clamp(a.hutan + (a.sawit || 0) * 0.8 + a.teh * 0.5 + a.kampung * 0.6 + 0.2 * alam), K = this.alam, tc = 0.8, sepi = 1 - hj * 0.85;
    this.atur('kota', a.kota * (0.13 - 0.07 * mlm), 1, 2600, K, tc); this.atur('daun', rim * (0.05 + 0.2 * (o.angin || 0.2)), 0.9 + (o.angin || 0) * 0.25, 9000, K, tc);
    this.atur('jangkrik', mlm * alam * 0.14 * sepi, 1, 12000, K, tc); this.atur('kodok', (mlm * 0.75 + (o.basah || 0) * 0.5) * (o.sawah ? 0.2 : 0.03 * alam) * (1 - hj * 0.4), 1, 9000, K, tc);
    this.atur('tonggeret', siang * smooth(9, 11, jam) * (1 - smooth(17, 18, jam)) * clamp(a.hutan + (a.sawit || 0) * 0.5 + a.gunung * 0.3 + a.kampung * 0.25) * 0.055 * sepi, 1, 12000, K, tc);
    const lt = -40 - laut(p.x, p.z); this.atur('ombak', lt < 420 ? 0.6 * (1 - smooth(10, 420, lt)) ** 1.6 : 0, 1, 1200 + 9000 * (1 - smooth(20, 260, lt)), K, tc); { const bs = o.basah || 0, dlm = o.dalam ? 0.35 : 1; this.atur('talang', bs * smooth(0.12, 0.6, Math.max(hj, bs * 0.55)) * clamp(a.kota * 0.8 + a.kampung) * 0.13 * dlm, 1, 5200, K, 1.2); if (o.aktif && bs > 0.25 && hj < 0.12 && !o.dalam && (this.tsT = (this.tsT || 0) - dt) <= 0) { this.tsT = (0.12 + Math.random() * 1.3) / (0.35 + bs) / (0.4 + rim + a.kota * 0.5); this.titik('tetes' + (1 + Math.floor(Math.random() * 3)), { d: 2 + Math.random() * 9, pan: Math.random() * 1.8 - 0.9 }, { v: 0.10 + Math.random() * 0.12, r: 0.75 + Math.random() * 0.8, R: 6, ke: K }); } }
    { const tj = o.terjun || 0; this.atur('hujan', Math.max(hj * 0.5, tj * 0.75), tj > hj ? 0.8 : 0.96, tj > hj ? 1500 + 9000 * tj : 3000 + hj * 10000, K, 0.5); }
    this.amb -= dt; if (!o.aktif || this.amb > 0) return; const R = Math.random, pan = R() * 1.8 - 0.9, J = 8 + R() * 40, T = (n, v, r = 1) => this.titik(n, { d: J, pan }, { v, r, R: 16, ke: K });
    if (siang > 0.5 && alam > 0.2 && hj < 0.4) { const pagi = 1 - smooth(8, 11, jam) + smooth(15.5, 17, jam) * 0.6; this.amb = lerp(6.5, 2.2, pagi) * (0.4 + R()) / (0.5 + rim); const u = R(); if (a.kampung > 0.3 && u < (jam < 8 ? 0.3 : 0.08)) T('ayam', 0.3, 0.95 + R() * 0.12); else if (u < 0.2 && (a.kampung > 0.2 || o.sawah)) T(R() < 0.5 ? 'tekukur' : 'perkutut', 0.28, 0.94 + R() * 0.1); else T('burung' + (1 + Math.floor(R() * 4)), 0.13 + R() * 0.1, 0.8 + R() * 0.26); if (a.hutan > 0.4 && R() < 0.4) T('burung3', 0.13, 0.7 + R() * 0.2); }
    else { this.amb = 1.5 + R() * 2; if (mlm > 0.6 && a.kampung + a.hutan > 0.3 && R() < 0.07) { this.amb = 9; T('tokek', 0.22, 0.95 + R() * 0.1); } }
  }
  // pedagang keliling memanggil pembeli: bakso mengetuk mangkok (malam: kentongan), mie ayam mengetuk kentongan
  dagang(q, malam) { this.titik(malam || q.t === 'mieayam' ? 'kentongan' : 'mangkok', q, { v: 0.36, R: 10, r: 0.98 + Math.random() * 0.05 }); }
  petir(jauh) { this.main('guntur', { v: lerp(0.95, 0.35, jauh), r: lerp(1, 0.78, jauh), lp: lerp(9000, 500, jauh), at: jauh * 4, ke: this.alam, pan: Math.random() - 0.5 }); }
}
