// Adu layangan dengan anak yang sedang main layang-layang: silangkan benang, lalu gesek sampai benang lawan putus.
// Aturannya seperti adu gelasan: benang yang bergerak berlawanan arah memotong yang lain. Lawan menarik, ulur; lawan mengulur, tarik. Kalau geraknya sama, benang sendiri yang aus.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { Pipa } from './pukek.js';
import { PanelLayang } from '../ui/layang.js';
import { Balon } from '../ui/balon.js';
import { Tokoh } from '../orang/tokoh.js';
import { BENDA2 } from '../orang/tambahan.js';
import { V as KEND } from '../vehicles/models.js';
import { tirai } from '../ui/tirai.js';
import { Wakil } from './wakil.js';
import { terdekat } from './tempat.js';
import { Gelas } from './gelas.js';
import { SUMBAR } from '../world/daerah.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos, R = Math.random, PI = Math.PI, satu = (l) => l[Math.floor(R() * l.length)];
const ANGIN = 0.95, LBR = 4.6, AZ = 0.5, BESAR = 3.2; // arah angin (yaw), jarak berdiri pemain dan lawan, batas samping (rad), ukuran layangan supaya jelas di layar HP
const KATA = SUMBAR ? { ajak: 'Ayo Kak, adu samo punyo awak!', silang: ['Kanai! Basilang!', 'Nah, basilang benangnyo!'], kalah: ['Yah, putuih! Santiang Akak.', 'Putuih! Awak minta ulang, Kak.'], menang: ['Hore! Punyo Akak putuih!', 'Putuuuih!'] } : { ajak: 'Ayo Kak, adu sama punyaku!', silang: ['Kena! Nyangkut!', 'Nah, benangnya bersilang!'], kalah: ['Yah, putus! Kakak jago.', 'Putus! Ulang lagi dong, Kak.'], menang: ['Hore! Punya Kakak putus!', 'Putuuus!'] };
// ---- gambar layangannya: kertas minyak dua warna ----
const kertas = (a, b, c, mata) => { const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; g.fillRect(128, 0, 128, 256); g.fillStyle = c; g.beginPath(); g.moveTo(0, 150); g.lineTo(128, 190); g.lineTo(256, 150); g.lineTo(256, 186); g.lineTo(128, 226); g.lineTo(0, 186); g.fill(); if (mata) for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(128 + s * 36, 108, 21, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(128 + s * 32, 111, 10, 0, 7); g.fill(); } else { g.fillStyle = c; g.beginPath(); g.arc(128, 104, 30, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(128, 104, 15, 0, 7); g.fill(); } g.strokeStyle = 'rgba(90,60,20,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 116); g.quadraticCurveTo(128, 52, 256, 116); g.stroke(); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.34, roughness: 0.8, side: THREE.DoubleSide }); };
let BT = null; const bintang = () => { if (BT) return BT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, r = i % 2 ? 15 : i % 4 ? 38 : 62; g.lineTo(C(a) * r, S(a) * r); } g.fill(); return (BT = new THREE.CanvasTexture(c)); };
let KL = null; const kulit = () => (KL ||= [kertas('#f6c21a', '#1f6fc8', '#ffffff', 0), kertas('#d8342a', '#f6f1e4', '#2a8a4a', 1)]);
const bentuk = (ekor) => { const n = 8, p = [], u = [], I = [], at = (x, y) => { p.push(x, y, 0.16 * x * x * 1.8 - 0.03 * Math.abs(y)); u.push(x / 0.84 + 0.5, (y + 0.54) / 1.02); return p.length / 3 - 1; }; const y0 = (x) => 0.48 - Math.abs(x) / 0.42 * 0.4, y1 = (x) => -0.54 + Math.abs(x) / 0.42 * 0.62; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * 0.84; for (let j = 0; j <= 4; j++) at(x, lerp(y1(x), y0(x), j / 4)); } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 5, a + 6, a, a + 6, a + 1); } if (ekor) for (let s = 0; s < 9; s++) { const x = 0.045 * S(s * 1.1), y = -0.54 - s * 0.13, a = at(x - 0.035, y), b = at(x + 0.035, y), x2 = 0.045 * S(s * 1.1 + 1.1), c = at(x2 - 0.03, y - 0.13), d = at(x2 + 0.03, y - 0.13); I.push(a, c, d, a, d, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u.map((v) => clamp(v)), 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
export class Layang extends Aktif {
  constructor(G) { super(G); this.kode = 4; this.hT = 0; this.geserL = [0.13, 0]; this.geserP = [0, 0.04]; this.sisa = null; }
  get D() { return (this.G.S.layang ||= { main: 0, menang: 0 }); }
  dekat(r) { const G = this.G, p = G.p; let b = null, bd = r; for (const q of G.traffic.pj.list) { if (q.t !== 'g_layang' || q.mati || (q.korban && q.korban !== 1) || (q.cl !== 1 && !(q.wg?.k === 'layang' && q.wg.tiba)) || (q.cw || 0) < 0.5) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b; }
  aksi(A) { const G = this.G, kk = G.kk; if (G.akt || G.balap || this.sb || !kk.on || kk.fase !== 'jalan' || kk.tt || kk.kerja || kk.tj || kk.v > 0.5 || (G.traffic.hujan || 0) > 0.1) return; const q = this.dekat(3); if (q) A.push({ t: 'Adu layangan', k: A.length ? 'dua' : '', f: () => this.ajak(q) }); if (G.bareng.on && G.S.jam >= 6 && G.S.jam < 18) { const l = terdekat('layang', G.p), w = q?.wg?.q; if (l && l.d < 22) G.adu.tawar(A, 'layang', l); else if (w) G.adu.tawar(A, 'layang', { x: w.cx ?? q.x, z: w.cz ?? q.z }); } }
  jaga(dt) {
    const G = this.G, p = G.p, s = this.sisa; if (s && G.akt !== this) { s.tk.step(dt); if (Math.hypot(s.tk.x - p.x, s.tk.z - p.z) > 42 || (s.t -= dt) < 0 && G.traffic.luarPandang(s.tk, 9)) this.bersih(); }
    if ((this.hT -= dt) > 0) return; this.hT = 1; if (G.S.tutLy || G.balap || G.misi || G.pembuka?.on || G.cerita.bc) return; if (this.dekat(22)) { G.S.tutLy = 1; G.toast('Ada anak main layangan. Turun dan dekati dia kalau mau adu benang.', 'ok', 5200); }
  }
  // tempat berdiri pemain di samping anaknya, menghadap searah angin
  tempat(q) { const G = this.G, kx = C(ANGIN), kz = -S(ANGIN); for (const s of [-1, 1]) for (const d of [LBR, LBR - 0.9]) { const x = q.x + kx * s * d, z = q.z + kz * s * d; if (G.giat.bebas(x, z, 0.45) && Math.abs(G.kk.tanah(x, z) - q.y) < 1) return { x, z, s, d }; } return { x: G.p.x, z: G.p.z, s: (G.p.x - q.x) * kx + (G.p.z - q.z) * kz > 0 ? 1 : -1, d: 2.6 }; }
  ajak(q) { if (this.sb) return; this.sb = 1; tirai('Menyiapkan layangan…', () => { this.sb = 0; this.mulai(q); }, 380); }
  // mp = adu dengan pemain lain: q dan t berisi letak lawan dan letak sendiri, aturannya ada di gelas.js
  mulai(q, mp = null, t = null) {
    const G = this.G; this.bersih(); if (q.mati || G.p.crash > 0 || !G.kk.on) return; this.mp = mp; q.korban = 1; this.q = q; t ||= this.tempat(q); const op = mp ? null : KEND[q.t].opsi[(q.op || 0) % KEND[q.t].opsi.length]; this.sd = t.s; this.lw = mp ? mp.A.nama(mp.lawan) : SUMBAR ? 'Buyuang' : 'Dika';
    { const kx = C(ANGIN), kz = -S(ANGIN), m = (a, b, r) => G.world.babat?.(t.x + kx * a + S(ANGIN) * b, t.z + kz * a + C(ANGIN) * b, r); m(-t.s * t.d * 0.5, 0.8, 4.4); m(0, -2.8, 2); } /* semak di antara mereka dibersihkan supaya layangannya terlihat */ this.g = new THREE.Group(); G.sc.add(this.g); const M = kulit(), kg = BENDA2.kaleng().build(), org = (x, z, i) => { const m = new THREE.Mesh(bentuk(i), M[i]), k = new THREE.Mesh(kg, G.mat), b = new Pipa(26, 0.011, 4, (this.mb ||= [0xffe27a, 0xffffff].map((c) => new THREE.MeshBasicMaterial({ color: c }))) [i]); m.scale.setScalar(BESAR); m.frustumCulled = k.frustumCulled = false; k.castShadow = true; k.matrixAutoUpdate = false; b.m.castShadow = false; this.g.add(m, k, b.m); return { i, x, z, y: G.kk.tanah(x, z), m, k, b, a: 0, va: 0, at: 0, e: 0.3, l: 5, md: 0, ph: R(), sp: 0, w: R() * 9, K: V(), H: V(), J: V(), yaw: ANGIN, kt: 1 }; };
    this.bt = new THREE.Sprite(new THREE.SpriteMaterial({ map: bintang(), transparent: true, depthWrite: false, depthTest: false })); this.bt.visible = false; this.g.add(this.bt); this.P = org(t.x, t.z, 0); this.L = org(q.x, q.z, 1); this.L.tk = mp ? new Wakil(G.bareng.T.get(mp.lawan), q.x, q.z, ANGIN) : new Tokoh(G, { org: op.org[0], tint: q.tint, x: q.x, z: q.z, yaw: ANGIN, lihat: 0 }); this.L.tk.kerja = (dt) => this.pose(this.L, dt);
    this.ui ||= new PanelLayang(document.getElementById('ui'), this); this.bl ||= new Balon(document.getElementById('ui')); this.pasang({ x: t.x, z: t.z, yaw: ANGIN }); G.kk.lebur0(0.01); this.K = null; this.ui.buka(); this.ronde(mp ? 2 : 1);
  }
  ronde(awal) { if (this.mp && awal !== 2) return this.mp.A.lagi(); for (const o of [this.P, this.L]) { Object.assign(o, { a: 0, va: 0, at: 0, e: 0.32, l: 5, kt: 1, pt: 0, md: 0 }); o.m.visible = o.b.m.visible = true; } this.ge = 0; this.tm = 0; this.lt = 1; this.at = 2; this.ac = 0; this.kj = false; this.sg = this.ub = 0; this.sk = 0; this.ke('naik'); if (!this.mp) this.bl.ucap(this.L.tk, awal ? KATA.ajak : satu(['Lagi, Kak!', 'Sekali lagi!']), 2.4, 1.5); this.G.audio.derau({ f: 700, f2: 1600, q: 0.5, d: 1.2, v: 0.07, a: 0.3 }); }
  bersih() { const s = this.sisa; if (!s) return; this.sisa = null; s.tk.hapus(); if (s.q.korban === 1) s.q.korban = null; if (s.q.wg) s.q.wg.nk = 0; s.g.removeFromParent(); s.g.traverse((m) => m.geometry?.dispose()); }
  ke(f) { this.f = f; this.u = 0; this.kt = 0; this.ui.atur(f); }
  tutup() { this.ui.tutup(); this.bl.bersih(); this.G.audio.atur('freewheel', 0); this.L.tk.kerja = null; this.g.visible = false; const mp = this.mp; this.mp = null; if (mp) { this.L.tk.hapus(); this.g.removeFromParent(); this.g.traverse((m) => m.geometry?.dispose()); this.G.save(); return mp.tutup(); } this.sisa = { q: this.q, tk: this.L.tk, g: this.g, t: 3 }; this.G.save(); }
  // ---- dengan pemain lain ----
  mulaiAdu(s) { (this.gelas ||= new Gelas(this)).mulai(s); }
  ulangAdu(s) { this.gelas.ulang(s); }
  pesanAdu(d, id) { this.mp?.pesan(d, id); }
  kabarLawan(d, id) { this.mp?.kabar(d, id); }
  lawanPergi() { this.mp?.pergi(); }
  siapLagi() { this.mp?.siap(); }
  tekan(v) { if (this.f === 'usai') { if (v && this.u > 0.5) this.ronde(); return; } super.tekan(v); this.mp?.ganti(); }
  // geser layar = mengarahkan layangan
  seret(dx) { if (this.f === 'naik' || this.f === 'adu') this.P.at = clamp(this.P.at - dx * 0.0032 * (this.G.pot ? 1.4 : 1), -AZ, AZ); }
  // letak layangan di dunia
  letak(o, V0) { const c = C(o.e), y = ANGIN + o.a; return V0.set(o.x + S(y) * c * o.l, o.y + 1.1 + S(o.e) * o.l, o.z + C(y) * c * o.l); }
  // jarak menyamping terhadap arah angin (+ = kiri)
  sisi(p) { return (p.x - this.L.x) * C(ANGIN) - (p.z - this.L.z) * S(ANGIN); }
  step(dt) {
    const G = this.G, P = this.P, L = this.L, k = G.hud.keys || {}; this.t += dt; this.u += dt; if (G.p.crash > 0 || !G.kk.on || G.balap) return this.lepas(); if ((G.traffic.hujan || 0) > 0.25 && this.f !== 'usai') { G.toast('Hujan turun. Layangannya digulung dulu.'); return this.lepas(); } G.kk.v = 0;
    const st = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0) - (this.sx || 0); if (st) P.at = clamp(P.at + st * dt * 0.85, -AZ, AZ); P.md = this.f === 'adu' && this.tk ? 1 : 0; if (this.mp && this.mp.step(dt)) return;
    if (this.f === 'naik') { const w = smooth(0, 2.6, this.u); for (const o of [P, L]) { o.e = lerp(0.3, o.i ? 0.68 : 0.63, w); o.l = lerp(5, 18, w); o.md = this.u < 2.2 ? 0 : 1; } if (this.u > 2.8) { this.ke('adu'); if (this.mp) { P.tu = L.tu = 0; if (this.tk) P.md = 1; } } }
    else if (this.f === 'adu') { if (this.mp) this.mp.adu(dt); else { this.otak(dt); this.gesek(dt); } }
    for (const o of [P, L]) this.gerak(o, dt); P.yaw = damp(P.yaw, ANGIN + P.a * 0.55, 4, dt); L.yaw = damp(L.yaw, ANGIN + L.a * 0.55, 4, dt); G.kk.yaw = G.p.yaw = P.yaw; L.tk.yaw = L.yaw; L.tk.step(dt); this.benang(dt);
    if (this.f === 'putus' && this.u > 3.4) this.mp ? this.mp.hasil() : this.hasil(); this.bl.langkah(dt, G.cam); this.ui.langkah(this);
  }
  gerak(o, dt) {
    o.w += dt; if (o.pt) { o.pt += dt; const y = ANGIN; o.K.x += S(y) * dt * (3.4 + S(o.w * 2.1)) + C(y) * dt * 1.4 * S(o.w * 1.7); o.K.z += C(y) * dt * (3.4 + S(o.w * 2.1)) - S(y) * dt * 1.4 * S(o.w * 1.7); o.K.y -= dt * (1.1 + 0.8 * S(o.w * 3.1)); const q = o.m; q.position.copy(o.K); q.rotation.set(0.7 * S(o.w * 2.6), ANGIN + PI + 0.8 * S(o.w * 1.3), o.pt * 2.2 * (o.i ? 1 : -1), 'YXZ'); if (o.pt > 9) q.visible = false; return; }
    const t = o.at + 0.05 * S(o.w * 0.9 + o.i * 2); o.va += ((t - o.a) * 7 - o.va * 3.4) * dt; o.a = clamp(o.a + o.va * dt, -AZ - 0.08, AZ + 0.08); if (this.f === 'adu') { o.e = clamp(o.e + (o.md ? 0.15 : -0.13) * dt * (o.md ? 1 : 1), 0.42, 0.88); o.l = clamp(o.l + (o.md ? -1.5 : 1.5) * dt, 13, 23); } o.sp = damp(o.sp, o.md, 7, dt); this.letak(o, o.K); o.K.y += 0.12 * S(o.w * 2.3); const q = o.m, dx = o.x - o.K.x, dz = o.z - o.K.z, hd = Math.atan2(dx, dz), el = Math.atan2(o.y + 1.1 - o.K.y, Math.hypot(dx, dz)); q.position.copy(o.K); q.rotation.set(-el * 0.55 - 0.1, hd, clamp(o.va * 1.9, -1.1, 1.1) + 0.1 * S(o.w * 5.3) * (1 - 0.5 * o.sp), 'YXZ');
  }
  // lawan: di luar persilangan ia mengejar atau menghindar; saat bersilang ia bergantian menarik dan mengulur
  otak(dt) {
    const L = this.L, P = this.P, lv = Math.min(6, this.D.menang); if ((this.lt -= dt) < 0) { this.sg = L.md ? 0 : 1; this.lt = (this.ge ? 1.15 + R() * 1.25 : 1 + R() * 1.6) * (1 - 0.055 * lv); this.ub = 0.32; } if (this.ub > 0 && (this.ub -= dt) <= 0) L.md = this.sg; // aba-aba singkat sebelum berganti
    if ((this.at -= dt) < 0) { this.at = 1.4 + R() * 1.8; this.kj = R() < 0.62 + 0.05 * lv; this.ac = (R() - 0.5) * 0.9; } const lebar = L.l * C(L.e), xp = this.sisi(P.K); if (this.ge) L.at = clamp(Math.asin(clamp((xp + this.sd * 1.7) / lebar, -0.9, 0.9)), -AZ, AZ) + 0.05 * S(this.t * 2.2); else L.at = this.kj ? clamp(Math.asin(clamp((xp + this.sd * 1.5) / lebar, -0.9, 0.9)), -AZ, AZ) : clamp(this.ac, -AZ, AZ);
  }
  // apakah kedua benang sedang bersilang; hasilnya dipakai adu dengan warga maupun dengan pemain lain
  silang(dt) {
    const P = this.P, L = this.L, G = this.G, d = -this.sd * (this.sisi(P.K) - this.sisi(L.K)); this.tm = Math.max(0, this.tm - dt); if (!this.ge && d > 0.35 && !this.tm) { this.ge = 1; this.gt = 0; if (!this.mp && !(this.cT > this.t)) { this.cT = this.t + 9; this.bl.ucap(L.tk, satu(KATA.silang), 1.6, 1.5); } G.getar(60); G.audio.blip(1500, 0.05, 0.09, 'triangle', 900); this.ui.silang(1); } else if (this.ge && d < -0.45) { this.ge = 0; this.tm = 0.5; this.ui.silang(0); }
    return this.ge;
  }
  gesek(dt) {
    const P = this.P, L = this.L, G = this.G; if (!this.silang(dt)) { G.audio.atur('freewheel', 0); P.kt = Math.min(1, P.kt + dt * 0.012); return; }
    this.gt += dt; const lv = Math.min(6, this.D.menang), beda = P.md !== L.md; this.bd = beda; if (this.gt > 0.35) { if (beda) L.kt -= dt * 0.155; else P.kt -= dt * (0.12 + 0.022 * lv); } G.audio.atur('freewheel', beda ? 0.32 : 0.16, beda ? 2.1 : 1.2); if (R() < dt * (beda ? 16 : 9)) { const m = this.M; G.dbu.tambah(m.x, m.y, m.z, (R() - 0.5) * 2, 0.6 + R(), (R() - 0.5) * 2, 0.35, 0.05, 0.02, -99, 0.7, beda ? [1, 0.86, 0.35] : [1, 0.35, 0.25]); } if (R() < dt * 9) G.getar(beda ? 8 : 20);
    if (L.kt <= 0) this.putus(L); else if (P.kt <= 0) this.putus(P);
  }
  putus(o) { const G = this.G; o.kt = 0; o.pt = 0.01; o.J.copy(this.M); o.jv = 0; this.ge = 0; this.kal = o; this.ui.silang(0); G.audio.atur('freewheel', 0); G.audio.derau({ f: 3400, f2: 700, q: 0.8, d: 0.14, v: 0.42, a: 0.002 }); G.getar(170); this.ke('putus'); const mn = o === this.L; if (!this.mp) this.bl.ucap(this.L.tk, satu(mn ? KATA.kalah : KATA.menang), 3, 1.5); if (mn) G.audio.menang(); }
  hasil() { const G = this.G, D = this.D, mn = this.kal === this.L; D.main++; if (mn) D.menang++; const x = mn ? 30 + 3 * Math.min(10, D.menang) : 8; G.xp(x); G.save(); this.ke('usai'); this.ui.hasil(mn, x); }
  // ---- benang dari kaleng, lewat tangan kanan, ke layangan. Saat bersilang keduanya bertemu di satu titik ----
  benang(dt) {
    const P = this.P, L = this.L, kx = C(ANGIN), kz = -S(ANGIN), fx = S(ANGIN), fz = C(ANGIN), c = this.G.cam.position; this.M ||= V(); if (this.f === 'adu') { const p = (v) => [(v.x - L.x) * kx + (v.z - L.z) * kz, (v.x - L.x) * fx + (v.z - L.z) * fz], [ax, az] = p(P.H), [bx, bz] = p(P.K), [cx, cz] = p(L.H), [dx, dz] = p(L.K), den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(den) > 1e-4) { const t = clamp(((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den, 0.15, 0.97), u = clamp(((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den, 0.15, 0.97), a = _a.lerpVectors(P.H, P.K, t), b = _b.lerpVectors(L.H, L.K, u); this.M.lerpVectors(a, b, 0.5); } } this.sk = damp(this.sk, this.ge ? 1 : 0, 9, dt || 0.016); { const b = this.bt; b.visible = this.sk > 0.1 && this.f === 'adu'; b.position.copy(this.M); b.scale.setScalar((1.5 + 0.5 * S(this.t * 34) + 0.3 * R()) * this.sk); b.material.rotation = this.t * 5; b.material.color.setHex(this.bd ? 0xffe14a : 0xff4a2c); }
    for (const o of [P, L]) { const T = []; if (!o.G) { o.b.m.visible = false; continue; } o.b.m.visible = true; T.push([o.G.x, o.G.y, o.G.z]); const A = o.H; let B = o.K; if (o.pt) { o.jv += dt * 5; o.J.y = Math.max(o.y + 0.05, o.J.y - o.jv * dt); o.J.x -= S(ANGIN) * dt * 1.2; o.J.z -= C(ANGIN) * dt * 1.2; B = o.J; } const tk = this.sk > 0.02 && !o.pt, M = this.M, d0 = A.distanceTo(B), tm = tk ? clamp(A.distanceTo(M) / d0, 0.1, 0.95) : 0, sg = (o.pt ? 0.16 : lerp(0.05, 0.02, o.sp)) * d0; for (let i = 0; i <= 24; i++) { const u = i / 24, q = _a.lerpVectors(A, B, u); q.y -= S(u * PI) * sg; if (tk) { const w = u < tm ? u / tm : (1 - u) / (1 - tm); _b.lerpVectors(A, B, tm); _b.y -= S(tm * PI) * sg; q.addScaledVector(_c.subVectors(M, _b), w * this.sk); } T.push([q.x, Math.max(q.y, o.y + 0.02), q.z]); } const rr = T.map((q) => 0.0016 + 0.0019 * Math.max(0, Math.hypot(q[0] - c.x, q[1] - c.y, q[2] - c.z) - 1.2)); o.b.isi(T, rr); const r = o.kt < 0.35 && this.ge && S(this.t * 26) > 0; o.b.m.material.color.setHex(r ? 0xff3a22 : o.i ? 0xffffff : 0xffe27a); }
  }
  // ---- badan: tangan kiri menggenggam kaleng, tangan kanan menarik benang atau membiarkannya lewat di genggaman ----
  badan(dt) { return this.pose(this.P, dt); }
  pose(o, dt) {
    const b = o.i ? o.tk.b : this.G.rider, qh = b?.C?.R['upperarm01.L'].y || 1.3, s = S(o.yaw), c = C(o.yaw), y0 = o.y, W = (x, y, z) => V(o.x + c * x + s * z, y0 + y, o.z - s * x + c * z), D = (x, y, z) => V(c * x + s * z, y, -s * x + c * z).normalize(), usai = this.f === 'usai' || this.f === 'putus', kal = usai && this.kal === o;
    o.ph = (o.ph + dt * (o.md && !usai ? 1.55 : 0)) % 1; const w = o.ph < 0.55 ? smooth(0, 0.55, o.ph) : 1 - smooth(0.55, 1, o.ph), t = this.t + o.i * 2.1; let g = o.md ? [lerp(-0.02, -0.14, w), qh * lerp(1.07, 0.76, w), lerp(0.36, 0.13, w)] : [-0.02 + 0.01 * S(t * 3), qh * (0.98 + 0.012 * S(t * 7)), 0.33 + 0.012 * S(t * 5.3)]; if (kal) g = [-0.16, qh * 0.8, 0.2]; o.gg ||= [...g]; for (let i = 0; i < 3; i++) o.gg[i] = damp(o.gg[i], g[i], 13, dt); const kl = [0.14, qh * 0.74, 0.2 + 0.008 * S(t * 4)];
    o.H.copy(W(...o.gg)); o.G = W(...kl); const X = D(-0.35, 0.9, 0.25), z = D(0, 0, 1); z.addScaledVector(X, -X.dot(z)).normalize(); o.pu = (o.pu || 0) + dt * (usai ? 0 : o.md ? -7 : 11); o.k.matrix.makeBasis(X, V().crossVectors(z, X), z).multiply(_m.makeRotationX(o.pu)).setPosition(o.G); o.k.matrixWorldNeedsUpdate = true;
    const u = V().subVectors(o.pt ? o.J : o.K, o.H).normalize(); if (o.pt && u.y < 0.3) u.y = 0.3; u.normalize(); const pj = usai && !kal ? 1 : 0; return { L: -0.06 - 0.07 * w * o.md + (kal ? 0.14 : 0), lentur: 0.12, lebar: 0.05, jongkok: 0.03 + 0.05 * o.md, py: -0.1 * w * o.md, kpl: [kal ? 0.1 : -0.18 - o.e * 0.42, clamp(wrapPi(ANGIN + o.a - o.yaw), -0.5, 0.5) + (kal ? 0.3 * S(t * 4) : 0), 0], gy: pj ? 0.05 * Math.abs(S(this.t * 7)) * smooth(2.6, 1.8, this.f === 'putus' ? this.u : 9) : 0, tn: [{ id: 'b', tk: { g: o.H, x: u, r: o.md ? 0.0125 : 0.017 }, el: [-0.9, -0.7, -0.2], serong: 0.12, lama: 0.35 }, { id: 'k', tk: { g: o.G, x: X, r: 0.0395 }, el: [0.8, -0.8, -0.3], serong: 0.1, lama: 0.35 }] };
  }
  kamera(dt, c) { const P = this.P, L = this.L, pot = this.G.pot, f = [S(ANGIN), C(ANGIN)], k = [C(ANGIN), -S(ANGIN)], cx = (pot ? -0.5 : -1.1) * this.sd, mx = (this.sisi(P.K) + this.sisi(L.pt ? P.K : P.pt ? L.K : L.K)) / 2 - this.sisi(P), mz = Math.max(6, (P.l * C(P.e) + L.l * C(L.e)) / 2), tx = clamp(cx + (mx - cx) * 11.8 / (mz + 3.8), -6, 6), W = (x, y, z) => V(P.x + k[0] * x + f[0] * z, P.y + y, P.z + k[1] * x + f[1] * z), hs = this.f === 'usai'; this.bidikan(dt, c, W(cx, pot ? 1.15 : 0.95, pot ? -3.9 : -3.5), W(lerp(-this.sd * 1.6, tx, pot ? 0.85 : 0.62), hs ? 2.2 : (pot ? 6 : 5.6) + 2.2 * clamp((P.e + L.e) / 2 - 0.62, -0.2, 0.25) * 4, 8), (pot ? 70 : 60) - 5 * this.sk, 2.6); }
}
const _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4();
