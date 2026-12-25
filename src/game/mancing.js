// Mancing: berdiri di tepi laut, danau, atau sungai; melempar kail, menunggu pelampung tenggelam, menyentak, lalu tarik ulur dengan ikannya.
// Tangan kanan menggenggam joran di dudukan ril, tangan kiri di kenop engkol; letak keduanya dihitung dari jorannya, jadi tidak pernah lepas dari pegangan.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { Joran, GG } from './joran.js';
import { IKAN, UMPAN, JORAN, IkanHidup, pilihIkan, teksBerat, hargaIkan } from './ikan.js';
import { PanelPancing } from '../ui/pancing.js';
import { laut, mukaAir, terrainH } from '../world/map.js';
import { DANAU, KAWAH } from '../world/wilayah.js';
import { SUMBAR } from '../world/daerah.js';
import { SPOT } from './spot.js';
import { Lomba } from './lomba.js';
import { clamp, damp, lerp, rupiah, smooth, wrapPi } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos, R = Math.random, DER = Math.PI / 180, UP = V(0, 1, 0);
export const EMBER = 12;
// letak tangan kanan (kiri orangnya = +x), sudut joran dari mendatar, serong ke kiri, condong badan
const SIKAP = { siap: [-0.17, 1.03, 0.29, 50, 5, 0.03], tunggu: [-0.15, 0.99, 0.32, 33, 3, 0.05], sentak: [-0.17, 1.2, 0.15, 74, 4, -0.1], lawan: [-0.15, 1.07, 0.27, 56, 3, -0.07], gulung: [-0.15, 1.04, 0.3, 46, 3, 0.02], angkat: [-0.2, 1.16, 0.2, 78, 8, -0.05], pamer: [-0.3, 1.02, 0.2, 80, -9, 0] };
// ayunan melempar: [waktu, x, y, z, sudut, serong, condong, tangan kiri di pangkal]
const AYUN = [[0, -0.17, 1.03, 0.29, 50, 5, 0.03, 0], [0.34, -0.22, 1.36, 0.1, 104, 0, -0.06, 1], [1, -0.25, 1.46, -0.03, 134, -4, -0.12, 1]], LEMPAR = [[0, -0.25, 1.46, -0.03, 134, -4, -0.12, 1], [0.09, -0.22, 1.5, 0.16, 104, -2, 0, 1], [0.17, -0.18, 1.43, 0.36, 64, 0, 0.1, 1], [0.3, -0.16, 1.2, 0.42, 34, 2, 0.13, 1], [0.62, -0.15, 1.06, 0.36, 36, 3, 0.07, 0.6], [1, -0.15, 0.99, 0.32, 33, 3, 0.05, 0]];
const kunci = (K, t) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < t) i++; const a = K[i], b = K[i + 1], u = smooth(0, 1, clamp((t - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, n) => lerp(v, b[n + 1], u)); };
export const jenisAir = (x, z) => { if (laut(x, z) > -60) return 'laut'; const m = mukaAir(x, z); if (m < -1e8) return null; if (!SUMBAR && Math.hypot(x - KAWAH.x, z - KAWAH.z) < KAWAH.r) return 'kawah'; return !SUMBAR || DANAU.some((d) => Math.abs(d.y - m) < 0.5 && Math.hypot(x - d.x, z - d.z) < d.r * 1.35) ? 'telaga' : 'sungai'; };
const dalamnya = (x, z) => { const m = mukaAir(x, z); return m < -1e8 ? -9 : m - terrainH(x, z); };
export class Mancing extends Aktif {
  constructor(G) { super(G); this.kode = 1; this.ui = null; this.spT = 0; this.geserL = [0.15, 0]; this.geserP = [0, 0.1]; }
  get D() { const s = this.G.S; const d = (s.pancing ||= {}); d.joran ||= 'tua'; d.milik ||= { tua: 1 }; d.umpan ||= {}; d.pk ||= 'cacing'; d.rekor ||= {}; d.n ||= 0; s.ikan ||= []; return d; }
  // ---- tempat ----
  // arah ke air terdekat dari tempat berdiri: { yaw, air } atau null
  tepi(p, y0 = this.G.kk.yaw) { if ((p.rendam || 0) > 0.38 || Math.max(dalamnya(p.x, p.z), mukaAir(p.x, p.z) - this.G.terr.h(p.x, p.z)) > 0.4 || this.G.rumah?.di || this.G.pjl?.dek) return null; for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4]) { const y = y0 + a; if ((this.airDi(p, y, 5, 0.2) !== null || this.airDi(p, y, 7.5, 0.25) !== null) && this.airDi(p, y, 11) !== null) return { yaw: wrapPi(y), air: jenisAir(p.x + S(y) * 7, p.z + C(y) * 7) }; } return null; }
  airDi(p, yaw, d, mn = 0.3) { const x = p.x + S(yaw) * d, z = p.z + C(yaw) * d; return dalamnya(x, z) > mn && !this.G.world.near(x, z).some((o) => (o.h || 3) > 0.5 && Math.hypot(o.x - x, o.z - z) < Math.max(o.hw, o.hd)) ? mukaAir(x, z) : null; }
  aksi(L, kd) {
    const G = this.G, p = G.p, S0 = G.S; if (G.akt || G.balap) return; const kk = G.kk; if (kd && S0.ikan?.length && !kd.obat && !kd.v) { const n = S0.ikan.length, r = S0.ikan.reduce((a, q) => a + hargaIkan(q), 0); L.push({ t: `Jual ${n} ikan, ${rupiah(r)}`, k: 'dua', f: () => this.jual(kd) }); }
    if (kk.on && kk.fase === 'jalan' && !kk.tt && !kk.kerja && kk.v < 0.5) { const q = this.tepi(p); if (q) { L.push({ t: 'Mancing', k: L.length ? 'dua' : '', f: () => this.mulai(q) }); if (q.air !== 'kawah') G.adu.tawar(L, 'mancing', { x: p.x, z: p.z, yaw: q.yaw }); } return; }
    if (!kk.on && p.v < 1.2 && SPOT.some((q) => Math.hypot(q.jx - p.x, q.jz - p.z) < 13)) L.push({ t: 'Turun, lalu mancing', k: L.length ? 'dua' : '', f: () => { const s = SPOT.find((q) => Math.hypot(q.jx - p.x, q.jz - p.z) < 13); G.turunSepeda(); this.tuju = s; } });
  }
  // petunjuk pertama saat lewat di dekat tempat mancing, dan berjalan sendiri ke tepi air setelah turun
  jaga(dt) { const G = this.G, p = G.p, kk = G.kk; if (this.tuju) { const s = this.tuju; if (!kk.on) this.tuju = null; else if (kk.fase === 'jalan' && !kk.tj) { this.tuju = null; if (Math.hypot(s.x - p.x, s.z - p.z) < 60) kk.dekati([{ x: s.x, z: s.z }], s.yaw, () => { G.aT = 0; }, null); } } if ((this.spT -= dt) > 0) return; this.spT = 1; if (G.S.tutMc || G.balap || G.misi || G.pembuka?.on || G.cerita.bc) return; const s = SPOT.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 75); if (s) { G.S.tutMc = 1; G.toast(`${s.nama}: tempat bagus untuk mancing. Joran lama Bapak ada di tasmu.`, 'ok', 5600); } }
  // ---- mulai & selesai ----
  mulai(q, mp = null) {
    const G = this.G, D = this.D; this.mp = mp; if (q.air === 'kawah') return G.toast('Air kawah terlalu panas dan asam. Tidak ada ikannya di sini.', '', 4200); if (!mp && G.S.ikan.length >= EMBER) return G.toast('Embermu sudah penuh. Jual dulu ikannya di warung.', 'bad', 4200);
    this.ui ||= new PanelPancing(document.getElementById('ui'), this); this.air = q.air; this.yaw = this.yw = q.yaw; this.jr = JORAN[mp ? 'fiber' : D.joran]; this.J?.buang(); this.J = new Joran(G, { L: this.jr.L, c: this.jr.c, tua: !mp && D.joran === 'tua' }); this.P = [...SIKAP.siap]; this.kr = 0; this.ub = 0; this.kd = 0.1; this.on = true; this.pasang({ ...this.lega(q.yaw), yaw: q.yaw }); this.y0 = q.yaw; G.kk.cy = q.yaw; this.ui.buka(); this.ke('siap'); if (!D.n && !D.tut) { D.tut = 1; this.ui.ket('Tahan tombolnya untuk mengayun, lepas untuk melempar.'); }
    this.tn = new THREE.Mesh(Mancing.gt ||= new THREE.RingGeometry(0.42, 0.52, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6c21a, transparent: true, opacity: 0.85, depthWrite: false })); this.tn.renderOrder = 5; this.tn.visible = false; G.sc.add(this.tn);
  }
  // tempat berdiri yang tidak menempel ke sepeda yang diparkir
  lega(yaw) { const G = this.G, p = G.p, b = G.kk.park, J = (x, z) => (b ? Math.min(Math.hypot(x - b.x, z - b.z), Math.hypot(x - b.x - S(b.yaw) * 0.6, z - b.z - C(b.yaw) * 0.6), Math.hypot(x - b.x + S(b.yaw) * 0.6, z - b.z + C(b.yaw) * 0.6)) : 9); if (J(p.x, p.z) > 1.15) return { x: p.x, z: p.z }; for (const d of [0.7, -0.7, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3]) { const x = p.x + C(yaw) * d, z = p.z - S(yaw) * d; if (J(x, z) > 1.15 && dalamnya(x, z) < 0.3 && G.giat.bebas(x, z, 0.4)) return { x, z }; } return { x: p.x, z: p.z }; }
  henti() { if (this.f === 'pamer' && !this.mp) this.simpan(1); this.lepas(); }
  // ---- lomba dengan pemain lain: aturan dan nilainya ada di lomba.js ----
  mulaiAdu(s) { (this.lomba ||= new Lomba(this)).mulai(s); }
  ulangAdu(s) { this.lomba.ulang(s); }
  pesanAdu(d, id) { this.mp?.pesan(d, id); }
  lawanPergi() { this.mp?.pergi(); }
  siapLagi() { this.mp?.segar(); }
  tutup() { this.on = false; this.J?.buang(); this.J = null; this.ikn?.buang(); this.ikn = null; this.tn?.removeFromParent(); this.ui?.tutup(); this.G.audio.atur('freewheel', 0); if (this.mp) { this.mp.tutup(); this.mp = null; } this.G.save(); }
  tekan(v) { if (this.mp && !this.mp.boleh(v)) return; if (this.f === 'pamer') { if (v && this.u > 0.7) (IKAN[this.q.j].legenda ? this.lepasIkan() : this.simpan()); return; } super.tekan(v); }
  tuts(k) { if (this.mp) return; if (this.f === 'pamer' && k === 'KeyL' && this.u > 0.7) this.lepasIkan(); if (this.f === 'siap' && k === 'KeyU') this.ui.ganti(); }
  tombol(tekan) { if (tekan(2)) this.tuts('KeyL'); if (tekan(3)) this.tuts('KeyU'); }
  ke(f) { this.f = f; this.u = 0; this.kt = 0; this.lp = 0; this.ui.atur(f); }
  // ---- satu langkah ----
  step(dt) {
    const G = this.G, p = G.p, J = this.J, D = this.D, ui = this.ui, A = G.audio; this.u += dt; this.t += dt; if (p.crash > 0 || !G.kk.on || G.balap) return this.lepas(); J.langkah(dt); if (this.mp) this.mp.step(dt); const f = this.f, w = G.sky.cuaca; G.kk.v = 0; let ml = 0; // ml = laju engkol (rad/s)
    if (f === 'siap' || f === 'ayun') { const k = G.hud.keys || {}, s = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) - (this.sx || 0); let y = wrapPi(G.kk.cy + s * dt * 1.1); if (this.airDi(p, y, 8) === null && this.airDi(p, y, 12) === null) y = this.yw; else this.yw = y; G.kk.cy = y; this.yaw = wrapPi(this.yaw + wrapPi(y - this.yaw) * (1 - Math.exp(-dt * 5))); }
    if (f === 'siap') { J.pl.visible = true; if (this.tk && this.u > 0.25) { this.ke('ayun'); this.tk = 1; } this.dy = 0; }
    else if (f === 'ayun') { const q = (this.u * 0.8) % 2; this.dy = q < 1 ? q : 2 - q; ui.isi(this.dy); const s = this.sasaran(this.dy); this.tn.visible = !!s; if (s) this.tn.position.set(s.x, s.y + 0.03, s.z); if (!this.tk) { this.tn.visible = false; if (this.u < 0.22) this.ke('siap'); else { this.jt = s; this.ke('lempar'); A.derau({ f: 700, f2: 2600, q: 0.8, d: 0.26, v: 0.16, a: 0.05 }); } } }
    else if (f === 'lempar') this.terbang(dt);
    else if (f === 'tunggu') this.nanti(dt, w);
    else if (f === 'sambar') { this.pb = damp(this.pb, -0.2, 9, dt); if (this.kt) { this.kt = 0; this.kena(); } else if (this.u > this.jd) { this.ket('Ikannya lepas. Umpannya habis dimakan.'); this.pakaiUmpan(); this.ke('kosong'); } }
    else if (f === 'lawan') ml = this.tarik(dt);
    else if (f === 'kosong') { ml = 13; const T = J.uj, d = Math.hypot(this.E.x - p.x, this.E.z - p.z), k = Math.min(1, dt * 7 / Math.max(0.2, d)); this.E.x += (T.x - this.E.x) * k; this.E.z += (T.z - this.E.z) * k; if (d < 2.4) { this.ke('siap'); } else if (R() < dt * 5) this.J.riak(this.E.x, this.E.y, this.E.z, 0.35, 0.35, 0.8); }
    else if (f === 'angkat') { if (this.u > 1.05) this.dapat(); }
    if (ml) this.pt0 = (this.pt0 || 0) + ml * dt; J.pt = this.pt0 || 0; this.laju = damp(this.laju || 0, ml, 8, dt); if (Math.abs(this.laju) > 3 && f !== 'lawan') this.klik(dt, 0.12);
  }
  klik(dt, v) { this.kT = (this.kT || 0) - dt * Math.abs(this.laju); if (this.kT < 0) { this.kT = 1.05; this.G.audio.blip(2300 + R() * 300, 0.012, v * 0.16, 'square', 1500); } }
  // titik jatuh kail untuk kekuatan k: air terjauh yang masih terjangkau di arah itu
  sasaran(k) { const p = this.G.p, d0 = lerp(4.5, this.jr.jauh, k); for (let d = d0; d > 3; d -= 0.7) { const y = this.airDi(p, this.yaw, d); if (y !== null) return { x: p.x + S(this.yaw) * d, y, z: p.z + C(this.yaw) * d, d }; } return null; }
  terbang(dt) {
    const J = this.J, T0 = 0.16, s = this.jt; if (!s) { this.ket('Kailnya jatuh di darat. Coba lagi.'); return this.ke('siap'); } const lama = 0.5 + s.d * 0.035, t = this.u - T0; if (t < 0) return; this.A0 ||= this.E.clone(); const q = Math.min(1, t / lama); this.E.set(lerp(this.A0.x, s.x, q), lerp(this.A0.y, s.y, q) + S(q * Math.PI) * (0.9 + s.d * 0.09), lerp(this.A0.z, s.z, q)); if (R() < dt * 60) this.laju = 9;
    if (q >= 1) { this.A0 = null; this.E.set(s.x, s.y, s.z); this.pb = -0.09; this.vb = 0; J.riak(s.x, s.y, s.z, 1.1, 0.6, 1.9); J.riak(s.x, s.y, s.z, 0.6, 0.6, 1.2); this.cebur(s, 0.7); this.jadwal(); this.ke('tunggu'); }
  }
  cebur(q, k) { const G = this.G, d = Math.hypot(q.x - G.p.x, q.z - G.p.z); G.audio.main('kecipak' + (1 + Math.floor(R() * 3)), { v: 0.62 * k / (1 + d * 0.05), r: 1.15 - 0.4 * k + R() * 0.15 }); const n = Math.round(12 * k); for (let i = 0; i < n; i++) { const a = R() * 6.283, s = (0.3 + R()) * k; G.dbu.tambah(q.x, q.y + 0.03, q.z, C(a) * s, (1.3 + R() * 1.6) * k ** 0.7, S(a) * s, 0.5 + R() * 0.35, 0.02 + 0.02 * k, 0.05 + 0.05 * k, q.y - 0.05, 0.5, [0.86, 0.93, 0.96]); } }
  jadwal() { if (this.mp) return this.mp.jadwal(); const w = this.G.sky.cuaca, up = this.D.pk; this.ts = (5.5 + R() * 12) * (up === 'udang' ? 0.68 : up === 'besi' ? 0.85 : 1) * lerp(1, 0.72, clamp(w.hujan * 2)); this.nc = []; const n = up === 'besi' ? 0 : Math.floor(R() * 3); for (let i = 0; i < n; i++) this.nc.push(this.ts * (0.45 + 0.4 * (i + R() * 0.7) / Math.max(1, n))); }
  // menunggu: pelampung mengangguk, sesekali disentuh, lalu tenggelam
  nanti(dt, w) {
    const E = this.E, J = this.J, o = 0.012 + 0.02 * clamp(w.hujan + w.angin * 0.3); this.vb += (-(this.pb - 0) * 60 - this.vb * 5) * dt; this.pb += this.vb * dt; this.bo = o * (S(this.t * 1.7) + 0.5 * S(this.t * 2.9 + 1)); if (this.nc.length && this.u > this.nc[0]) { this.nc.shift(); this.vb -= 0.55 + R() * 0.3; J.riak(E.x, E.y, E.z, 0.42, 0.5, 1.1); this.G.getar(18); this.G.audio.blip(520, 0.05, 0.03, 'sine', 420); this.cb = this.t; } if (R() < dt * 0.35) J.riak(E.x, E.y, E.z, 0.3, 0.22, 1.4);
    if (this.kt) { this.kt = 0; if (this.t - (this.cb || -9) < 1.2) this.ket('Terlalu cepat. Tunggu sampai pelampungnya tenggelam.'); return this.ke('kosong'); }
    if (this.u > this.ts) { const G = this.G, D = this.D; this.q = this.mp ? this.mp.ikan(clamp(w.hujan * 1.5)) : pilihIkan({ air: this.air, jam: G.S.jam, umpan: D.pk, hujan: clamp(w.hujan * 1.5), karang: !SUMBAR && G.p.z > 2600 }); if (!this.q) return this.jadwal(); this.jd = 1.25 + 0.05 * (G.S.ahli?.napas || 0); J.riak(E.x, E.y, E.z, 0.9, 0.7, 1.3); this.cebur(E, 0.3); G.getar(120); this.ke('sambar'); G.audio.blip(980, 0.09, 0.12, 'triangle', 1300); G.audio.blip(1300, 0.09, 0.1, 'triangle', 1500, 0.1); }
  }
  ket(t) { this.ui.ket(t); this.pes = this.t; }
  pakaiUmpan() { const D = this.D; if (this.mp) return; if (D.pk === 'cacing') return; D.umpan[D.pk] = Math.max(0, (D.umpan[D.pk] || 0) - 1); if (!D.umpan[D.pk]) { this.G.toast(`${UMPAN[D.pk][0]} habis. Kembali memakai cacing.`); D.pk = 'cacing'; } this.ui.umpan(); }
  kena() { const v = IKAN[this.q.j], G = this.G; this.pakaiUmpan(); this.st = 1; this.tg = 0.45; this.pw = v.k * (this.q.g / 1000) ** 0.55; this.bb = this.pw / this.jr.kuat; this.dj = Math.hypot(this.E.x - G.p.x, this.E.z - G.p.z); this.d0 = Math.max(6, this.dj); this.al = wrapPi(Math.atan2(this.E.x - G.p.x, this.E.z - G.p.z) - this.yaw); this.lr = 0.6; this.lt = 0.6; this.ps = 0; this.kn = 0; this.lom = this.q.g > 900 ? 1.5 + R() * 3 : 1e9; G.getar(60); G.audio.derau({ f: 900, f2: 2200, q: 1, d: 0.16, v: 0.12, a: 0.01 }); this.sk = 0.35; this.ke('lawan'); }
  // tarik ulur: ditahan = menggulung (tegang naik), dilepas = mengulur. Ikan bergantian berontak dan lelah
  tarik(dt) {
    const G = this.G, J = this.J, p = G.p, ui = this.ui, tk = this.tk; this.sk = Math.max(0, this.sk - dt); if ((this.lt -= dt) < 0) { this.br = !this.br; this.lt = this.br ? 0.8 + R() * 1.5 : 0.9 + R() * 1.6; this.la = (R() - 0.5) * 1.1; } const tn = lerp(0.3, 1, this.st), lr = (this.br ? 1.35 : 0.5) * tn; this.lr = damp(this.lr, lr, 5, dt); const T = tk ? 0.42 + 0.6 * this.bb * this.lr : 0.1 + 0.4 * Math.min(2.4, this.bb) * this.lr; this.tg = damp(this.tg, T, tk ? 2.6 : 3.4, dt);
    const maju = tk ? Math.max(0.12, 1.75 - 0.85 * this.lr * Math.min(1.3, this.bb)) : -0.95 * this.lr * Math.min(1.5, this.bb) * (this.br ? 1 : 0.15); this.dj = Math.min(this.d0 + 9, this.dj - maju * dt); const pas = this.tg > 0.3 && this.tg < 0.78; this.st = Math.max(0, this.st - dt * (pas ? 0.115 : 0.04) / Math.max(0.45, this.bb) ** 0.75); this.al = clamp(this.al + (this.la || 0) * this.lr * dt * 0.42 - this.al * dt * 0.16, -0.75, 0.75); ui.isi(this.tg);
    let y = this.yaw + this.al; for (let i = 0; i < 6 && this.airDi(p, y, Math.max(3.2, this.dj)) === null; i++) { this.al *= 0.7; y = this.yaw + this.al; } const E = this.E; E.x = damp(E.x, p.x + S(y) * this.dj, 6, dt); E.z = damp(E.z, p.z + C(y) * this.dj, 6, dt); const m = mukaAir(E.x, E.z); if (m > -1e8) E.y = m; this.pb = damp(this.pb, -0.05 - 0.09 * this.lr, 6, dt); this.yw = wrapPi(this.yaw + this.al * 0.55);
    if (R() < dt * (1.5 + 5 * this.lr)) { J.riak(E.x, E.y, E.z, 0.5 + 0.5 * this.lr, 0.5, 1); if (R() < 0.35 * this.lr) this.cebur(E, 0.25 + 0.3 * Math.min(1, this.pw)); } const lepas = maju < -0.1; G.audio.atur('freewheel', lepas ? clamp(-maju * 0.35, 0, 0.5) : 0, 1.1 + Math.abs(maju) * 0.4); if (tk) this.klik(dt, 0.5); if (this.br && this.lr > 0.8 && R() < dt * 5) G.getar(14);
    // ikan besar sesekali melompat ke udara
    if (this.br && this.st > 0.25 && this.u > this.lom && !this.lp0) { this.lom = this.u + 5 + R() * 6; this.lompat(); } if (this.lp0) this.udara(dt);
    if (this.tg > 1) { if ((this.ps += dt) > 0.32) { G.audio.derau({ f: 3200, f2: 900, q: 0.7, d: 0.12, v: 0.4, a: 0.002 }); G.getar(160); this.ket(this.bb > 1.5 ? 'Senarnya putus! Ikannya terlalu kuat untuk joran ini.' : 'Senarnya putus! Lepas tombolnya saat ikan berontak.'); this.usaiLawan(); return 0; } } else this.ps = Math.max(0, this.ps - dt * 0.6);
    if (this.tg < 0.14 && this.st > 0.05) { if ((this.kn += dt) > 1.7) { this.ket('Senarnya terlalu kendur. Kailnya lepas.'); this.usaiLawan(); return 0; } } else this.kn = 0; if (this.u > 1.2) ui.saran(this.tg > 0.84 ? 'Lepas dulu, senarnya terlalu tegang!' : this.br && this.bb > 0.8 ? 'Ikannya berontak!' : tk ? 'Bagus, gulung terus.' : 'Tahan untuk menggulung.');
    if (this.dj < 2.7) { this.usaiLawan(1); return 0; } return tk ? 6 + 6 * (1 - this.tg * 0.6) : lepas ? -5 : 0;
  }
  usaiLawan(dpt) { this.G.audio.atur('freewheel', 0); this.lp0 = null; if (!dpt) { this.ikn?.buang(); this.ikn = null; return this.ke('kosong'); } this.cebur(this.E, 0.7); this.J.riak(this.E.x, this.E.y, this.E.z, 1, 0.7, 1.6); this.buatIkan(); this.I0 = this.E.clone(); this.ke('angkat'); }
  buatIkan() { if (this.ikn?.id !== this.q.j) { this.ikn?.buang(); this.ikn = new IkanHidup(this.q.j, this.q.p, this.G.mq === 'hemat' ? 0 : 1); this.G.sc.add(this.ikn.m); } this.ikn.m.visible = true; }
  lompat() { this.buatIkan(); const q = this.E; this.lp0 = { t: 0, x: q.x, z: q.z, y: q.y, a: this.yaw + (this.la > 0 ? 1.3 : -1.3), h: 0.5 + 0.5 * R() }; this.cebur(q, 0.9); this.J.riak(q.x, q.y, q.z, 1.2, 0.7, 1.6); this.G.getar(80); }
  udara(dt) { const q = this.lp0, m = this.ikn.m; q.t += dt; const T = 0.95, u = q.t / T; if (u >= 1) { this.lp0 = null; m.visible = false; this.cebur(this.E, 1); return this.J.riak(this.E.x, this.E.y, this.E.z, 1.4, 0.8, 1.8); } const d = 1.5 * u, h = 4 * q.h * u * (1 - u) * 1.6 - 0.12, pt = Math.atan2(4 * q.h * 1.6 * (1 - 2 * u), 1.5); m.position.set(q.x + S(q.a) * d, q.y + h, q.z + C(q.a) * d); m.rotation.set(-pt, q.a, 0.5 * S(u * 9), 'YXZ'); this.ikn.tekuk(dt, 1.3, 26); this.E.x = m.position.x; this.E.z = m.position.z; this.E.y = Math.max(q.y, m.position.y); }
  // ---- hasil ----
  dapat() { const G = this.G, D = this.D, q = this.q, v = IKAN[q.j]; D.n++; const lama = D.rekor[q.j] || 0; this.baru = !lama; this.rek = q.g > lama; if (this.rek) D.rekor[q.j] = q.g; const x = Math.round(clamp(5 + (q.g / 1000) ** 0.6 * 15 * v.k, 5, 90)); G.xp(x); G.buku.catat('ikan', q.j, 1); this.ke('pamer'); if (this.mp) this.mp.dapat(q, x); else this.ui.kartu(q, { baru: this.baru, rek: this.rek && lama > 0, x }); if (this.baru || (this.rek && q.g > 800)) G.audio.menang(); else G.audio.duit(); G.save(); }
  simpan(diam) { if (this.mp) return this.lagi(); const G = this.G, v = IKAN[this.q.j]; if (v.legenda) return this.lepasIkan(); G.S.ikan.push(this.q); if (!diam) this.lagi(G.S.ikan.length >= EMBER); }
  lepasIkan() { if (this.mp) return this.lagi(); const G = this.G, v = IKAN[this.q.j], x = v.legenda ? 300 : 12; G.xp(x); if (v.legenda) G.uang(150000); this.lpI = 1; this.cebur(this.E, 0.8); G.toast(v.legenda ? `Mbah Kumis kembali ke danau. Warga menitipkan ${rupiah(150000)} sebagai terima kasih.` : `Ikannya dilepas lagi. +${x} XP`, 'ok', 4600); this.lagi(); }
  lagi(penuh) { this.ikn?.buang(); this.ikn = null; if (penuh) { this.G.toast('Embermu penuh. Saatnya menjual ikan di warung.', 'ok', 4600); return this.lepas(); } this.ke('siap'); }
  jual(kd) { const G = this.G, L = G.S.ikan, r = L.reduce((a, q) => a + hargaIkan(q), 0), K = {}; for (const q of L) { const k = (K[q.j] ||= { n: 0, g: 0, r: 0 }); k.n++; k.g += q.g; k.r += hargaIkan(q); } G.ui.dialog(`<h2>Jual ikan di ${kd.nama}?</h2><ul class="jikan">${Object.entries(K).map(([j, k]) => `<li><span>${IKAN[j].nama}${k.n > 1 ? ` x${k.n}` : ''}</span><small>${teksBerat(k.g)}</small><b>${rupiah(k.r)}</b></li>`).join('')}</ul>`, [['ya', `Jual semua, ${rupiah(r)}`], ['batal', 'Nanti dulu', 'dua']], (a) => { if (a !== 'ya') return; G.S.ikan = []; G.uang(r); G.xp(10); G.toast(`${L.length} ikan terjual. +${rupiah(r)}`, 'ok', 4200); G.S.stat.ikan = (G.S.stat.ikan || 0) + L.length; G.save(); }); }
  // ---- tubuh: dipanggil saat menggambar pemain, sebelum tangan dipasang ----
  badan(dt) {
    const G = this.G, p = G.p, J = this.J, k = G.kk; if (!J) return {}; const f = this.f, qs = G.rider.C.R['upperarm01.L'].y / 1.404; k.yaw = p.yaw = wrapPi(k.yaw + clamp(wrapPi((f === 'lawan' ? this.yw : this.yaw) - k.yaw), -1, 1) * (1 - Math.exp(-dt * 6))); const y = k.yaw, c = C(y), s = S(y), gy = k.tanah(p.x, p.z), W = (a, b, d) => V(p.x + a * c + d * s, gy + b, p.z - a * s + d * c), A = (a, b, d) => V(a * c + d * s, b, -a * s + d * c);
    // sikap
    let kp = 0, B; if (f === 'ayun') { B = kunci(AYUN, Math.min(1, this.u / 0.42)); kp = B[6]; this.P = B.slice(0, 6); } else if (f === 'lempar') { B = kunci(LEMPAR, Math.min(1, this.u / 0.95)); kp = B[6]; this.P = B.slice(0, 6); } else { let T = SIKAP[f === 'sambar' ? 'tunggu' : f === 'kosong' ? 'gulung' : f] || SIKAP.tunggu; if (f === 'lawan') { const g = clamp(this.tg, 0, 1.1), sk = smooth(0, 0.35, this.sk); T = T.map((v, i) => lerp(v + [0, -0.03, 0.03, -9, 0, -0.05][i] * (g - 0.4), SIKAP.sentak[i], sk)); T[4] += this.al * 9; } const a = 1 - Math.exp(-dt * (f === 'lawan' ? 9 : 5)); this.P = this.P.map((v, i) => v + (T[i] - v) * a); }
    const besar = f === 'pamer' && this.q.p > 41, P = this.P, th = P[3] * DER, ph = P[4] * DER, H = W(P[0], P[1] * qs, P[2]), Y = A(S(ph) * C(th), S(th), C(ph) * C(th)), Z = A(-S(ph) * S(th), C(th), -C(ph) * S(th));
    const tr = f === 'lawan' ? 0.35 + 0.65 * clamp(this.tg) : f === 'angkat' ? 0.55 : f === 'kosong' ? 0.16 : f === 'ayun' ? 0.1 : f === 'lempar' && this.u < 0.2 ? 0.3 : 0.03, D = this.E && J.uj && f !== 'pamer' ? V().subVectors(this.E, J.uj).normalize() : null; this.ln = damp(this.ln || 0, tr, f === 'lempar' ? 26 : 9, dt);
    if (besar) { const g = W(-0.62, 0.05, 0.3); J.letak(g, A(0.12, 0.012, 0.99), A(-1, 0.1, 0), null, 0); } else J.letak(H, Y, Z, D, this.ln);
    this.gambarSenar(dt, f, W, A, besar, qs);
    const D2 = { L: P[5], lentur: 0.1 + 0.06 * S(this.t * 0.9), lebar: 0.05, jongkok: f === 'lawan' ? 0.05 + 0.05 * clamp(this.tg) : 0.02, kpl: [f === 'tunggu' || f === 'sambar' ? 0.16 : 0.06, f === 'lawan' ? this.al * 0.3 : 0, 0] };
    const tgR = { d: 1, p: [P[0], P[1] * qs, P[2]], el: [-0.85, -0.6, -0.25] }, tnR = { id: 'joran', tk: { g: H, x: J.Y, r: 0.0115 }, el: [-0.85, -0.6, -0.25], serong: 0.22, lama: 0.4 };
    if (besar) return { ...D2, ...this.peluk(W, A, qs) }; if (f === 'pamer') { const g = this.gt; D2.kpl = [0.1, 0.32, 0]; return { ...D2, tg: [tgR, { d: 1, p: this.lok(g, gy), el: [0.8, -0.7, -0.2] }], tn: [tnR, { id: 'senar', tk: { g, x: UP, r: 0.006 }, el: [0.8, -0.7, -0.2], serong: 0.05, lama: 0.4, rapat: 1 }] }; }
    // tangan kiri: di pangkal joran saat mengayun, selain itu di kenop engkol
    if (kp > 0.5) { const g = H.clone().addScaledVector(J.Y, -(GG - 0.055)); return { ...D2, tg: [tgR, { d: 1, p: this.lok(g, gy), el: [0.8, -0.5, 0.1] }], tn: [tnR, { id: 'pangkal', tk: { g, x: J.Y, r: 0.0138 }, el: [0.8, -0.5, 0.1], serong: 0.2, lama: 0.22 }] }; }
    const kn = Joran.kenop(H, J.X, J.Y, J.Z, J.pt); return { ...D2, tg: [tgR, { d: 1, p: this.lok(kn.g, gy), el: [0.85, -0.55, -0.35] }], tn: [tnR, { id: 'engkol', tk: { g: kn.g, x: kn.x, r: 0.0102 }, el: [0.85, -0.55, -0.35], serong: 0, lama: 0.3 }] };
  }
  lok(g, gy) { const p = this.G.p, y = this.G.kk.yaw, dx = g.x - p.x, dz = g.z - p.z; return [dx * C(y) - dz * S(y), g.y - gy, dx * S(y) + dz * C(y)]; }
  // ikan besar dipegang dua tangan dari bawah, moncongnya ke kiri orangnya
  peluk(W, A, qs) { const g = this.q.p / 100, m = this.ikn.m, x0 = g * 0.46, y = 1.1 * qs, zf = 0.36, b = -this.ikn.y0 * g * 0.86, a = Math.min(0.24, g * 0.2); m.position.copy(W(x0, y, zf)); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A(0, 0, -1), A(0, 1, 0), A(1, 0, 0))); this.ikn.tekuk(this.G.paused ? 0 : 0.016, 0.16 * Math.max(0, S(this.u * 2.2)) + (this.u < 1 ? 0.5 * (1 - this.u) : 0), 20); const T = (e) => ({ d: 1, p: [e * a, y - b - 0.012, zf - 0.085], el: [e * 0.85, -0.9, -0.1] }), N = (e) => ({ id: 'ikan', k: 1, z: [-e * 0.18, 0.1, 1], y: [e * 0.12, -1, 0.1], lemas: 1, lama: 0.4 }); return { L: -0.05 - 0.05 * Math.min(1, this.q.g / 5000), kpl: [0.02, 0.05, 0], tg: [T(-1), T(1)], tn: [N(-1), N(1)] }; }
  gambarSenar(dt, f, W, A, besar, qs) {
    const J = this.J, uj = J.uj, pl = J.pl, cam = this.G.cam, sk = () => clamp(cam.position.distanceTo(pl.position) * 0.21, 1, 6); this.E ||= uj.clone(); const E = this.E; let kd = 0.02, ma;
    if (f === 'siap' || f === 'ayun' || f === 'usai') { const T = uj.clone(); T.y -= 0.42; if (!this.vE || this.f0 === 'pamer' || E.distanceTo(uj) > 3) { this.vE = V(); E.copy(T); } this.vE.addScaledVector(V().subVectors(T, E), dt * 46).multiplyScalar(Math.exp(-dt * 2.6)); E.addScaledVector(this.vE, dt); const d = V().subVectors(E, uj); if (d.length() > 0.46) { d.setLength(0.46); E.copy(uj).add(d); } pl.position.copy(E); pl.quaternion.setFromUnitVectors(UP, d.normalize().negate()); pl.scale.setScalar(1); pl.visible = true; }
    else if (f === 'lempar') { this.vE = null; pl.position.copy(E); pl.scale.setScalar(sk()); kd = 0.3; if (this.u < 0.16) { E.copy(uj); E.y -= 0.12; } }
    else if (f === 'tunggu' || f === 'sambar' || f === 'lawan' || f === 'kosong') { const s = sk(); ma = E.y; const dl = (this.pb || 0) + (f === 'tunggu' ? this.bo || 0 : 0); pl.position.set(E.x, E.y + dl * s * 0.8, E.z); pl.scale.setScalar(s); const d = V().subVectors(uj, E).setY(0).normalize(), m = f === 'lawan' ? 0.75 : f === 'kosong' ? 1.0 : 0.12 + 0.05 * S(this.t * 1.3); pl.quaternion.setFromAxisAngle(V(d.z, 0, -d.x), m); kd = f === 'tunggu' ? 0.55 : f === 'sambar' ? 0.2 : f === 'kosong' ? 0.16 : 0.05 * (1 - clamp(this.tg)); pl.visible = !(f === 'lawan' && this.lp0); }
    else if (f === 'angkat') { const u = smooth(0, 1, Math.min(1, this.u / 0.95)), g = this.q.p / 100, B = this.gt = W(0.21, 1.35 * qs, 0.42), T = this.q.p > 41 ? W(0.05, 1.25 * qs, 0.5) : B.clone().add(V(0, -0.13, 0)); E.lerpVectors(this.I0, T, u); E.y += S(u * Math.PI) * 0.35; const m = this.ikn.m; m.position.copy(E); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A(0, 0, 1), A(1, 0, 0), V(0, 1, 0))); this.ikn.tekuk(dt, 1.5, 24); pl.visible = false; if (this.u < 0.5 && R() < dt * 30) this.cebur({ x: E.x, y: E.y - g, z: E.z }, 0.12); }
    else if (f === 'pamer') { pl.visible = false; const B = (this.gt = W(0.21, 1.35 * qs, 0.42)); if (!besar) { E.copy(B).y -= 0.13; const m = this.ikn.m, a = 0.16 * S(this.u * 2.1) * Math.exp(-this.u * 0.4); m.position.copy(E); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A(S(a), 0, C(a)), A(C(a), 0, -S(a)), V(0, 1, 0))); this.ikn.tekuk(dt, 0.9 * Math.exp(-this.u * 0.9) + (S(this.u * 0.8) > 0.75 ? 0.5 : 0), 22); } else E.copy(this.ikn.m.position); kd = 0.1; }
    this.f0 = f; if (f === 'pamer' && !besar) J.senar(this.gt, 0.12, undefined, E); else J.senar(besar ? E.clone().add(V(0, -0.02, 0)) : E, kd, ma);
  }
  // ---- kamera ----
  kamera(dt, c) {
    const G = this.G, p = G.p, pot = G.pot, gy = G.kk.tanah(p.x, p.z), y = this.f === 'lawan' ? this.yaw + this.al * 0.5 : this.yaw, s = S(y), k = C(y); if (this.f === 'pamer' || (this.f === 'angkat' && this.u > 0.55)) { const a = G.kk.yaw - 0.28, d = pot ? 3 : 2.25, sm = pot ? 0 : 0.12; const P = V(p.x + S(a) * d, gy + 1.5, p.z + C(a) * d), T = V(p.x + S(a) * 0.3 + C(a) * sm, gy + (pot ? 1.05 : 1.14), p.z + C(a) * 0.3 - S(a) * sm); return this.bidikan(dt, c, P, T, pot ? 50 : 44, 4); }
    const E = this.E, jauh = this.f === 'siap' || this.f === 'ayun' || this.f === 'usai' || !E ? null : E, b = pot ? 3.5 : 2.9, r = pot ? 0.35 : 0.85, P = V(p.x - s * b - k * r, gy + (pot ? 2.3 : 1.95), p.z - k * b + s * r), T = jauh ? V(lerp(p.x + s * 5, E.x, 0.72), lerp(gy + 0.9, mukaAir(E.x, E.z) + 0.4, 0.72), lerp(p.z + k * 5, E.z, 0.72)) : V(p.x + s * 9, gy + 0.55, p.z + k * 9); this.bidikan(dt, c, P, T, (pot ? 58 : 46) - (jauh && this.f !== 'lempar' ? 7 : 0), 3);
  }
}
void rupiah;
