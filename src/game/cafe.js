// Isi cafe yang bergerak atau tembus pandang (kaca, papan bertulisan, sepeda parkir, uap) dan kegiatan duduk ngopi.
import * as THREE from 'three';
import { Aktif } from './aktif.js';
import { Barista, diMeja } from './barista.js';
import { MAKAN, MENU_CAFE } from './kedai.js';
import { KURSI, KACA, RAK, F, BAR, MEJA, diCafe, keCafe } from '../world/cafe.js';
import { SUMBAR } from '../world/daerah.js';
import { buildBike, disposeBike } from '../bike/build.js';
import { newBike } from '../core/save.js';
import { bendaSantap, bibirTokoh } from '../bike/santap.js';
import { tirai } from '../ui/tirai.js';
import { rupiah, damp, smooth, clamp } from '../core/util.js';
import { T } from '../i18n/bahasa.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
const kanvas = (w, h, gambar) => { const c = document.createElement('canvas'); c.width = w; c.height = h; gambar(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export class Cafe {
  constructor(G) { this.G = G; this.q = G.world.cafe; this.g = new THREE.Group(); this.g.visible = false; this.t = 0; this.T = 0; this.sepeda = []; this.duduk = null; this.kt = G.world.cafe ? new Ngopi(G, this) : null; this.kerja = G.world.cafe ? new Barista(G) : null; if (this.q) G.sc.add(this.g); }
  buat() {
    const q = this.q, g = this.g; g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw; this.ada = 1;
    // kaca: hampir bening, memantulkan langit di sudut miring
    const kaca = new THREE.MeshPhysicalMaterial({ color: 0xcfe2e6, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.085, envMapIntensity: 0.9, clearcoat: 0.6, clearcoatRoughness: 0.02, depthWrite: false, side: THREE.DoubleSide });
    const panel = (w, h, x, y, z, ry = 0, m = kaca) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
    for (const [a, b] of KACA) { panel(b - a - 0.02, 2.03, (a + b) / 2, F + 1.105, 2); panel(b - a - 0.02, 0.43, (a + b) / 2, F + 2.38, 2); }
    panel(1.9, 0.4, 1.2, F + 2.38, 2); panel(2.6, 1.68, 5.07, F + 1.69, -0.3, PI / 2); panel(1.42, 2.3, 2.0, F + 1.35, 2.81, PI / 2); // daun pintu
    // etalase kue dan corong biji
    const T0 = F + BAR; for (const z of [-2.12, -1.68]) panel(0.92, 0.37, -1.25, T0 + 0.225, z); for (const x of [-1.71, -0.79]) panel(0.44, 0.37, x, T0 + 0.225, -1.9, PI / 2); panel(0.92, 0.44, -1.25, T0 + 0.418, -1.9).rotation.x = -PI / 2;
    for (const x of [-3.55, -3.83]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.19, 20, 1, true), kaca); o.position.set(x, T0 + 0.44, -1.92); g.add(o); }
    // papan nama dan papan menu kapur
    const nama = kanvas(1024, 128, (c, w, h) => { c.fillStyle = SUMBAR ? '#4a1410' : '#16302a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b868'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#f4ecd6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 76px "Barlow Condensed", sans-serif'; c.fillText(q.nama.toUpperCase(), w / 2, h / 2 + 4); });
    const mn = new THREE.MeshStandardMaterial({ map: nama, roughness: 0.55, emissive: 0xffffff, emissiveMap: nama, emissiveIntensity: 0.18 }); panel(4.4, 0.55, 0, F + 2.99, 2.1, 0, mn);
    const menu = kanvas(1024, 300, (c, w, h) => { c.fillStyle = '#20241f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5a34'; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#f2efe4'; c.textBaseline = 'middle'; c.font = '700 44px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(T('Menu'), w / 2, 46); c.font = '500 32px "Barlow Condensed", sans-serif'; MENU_CAFE.filter((i) => i !== 'air').forEach((id, i) => { const x = i < 4 ? 50 : 542, y = 104 + (i % 4) * 46; c.textAlign = 'left'; c.fillText(T(MAKAN[id][0]), x, y); c.textAlign = 'right'; c.fillText(MAKAN[id][1] / 1000 + 'k', x + 430, y); }); });
    panel(2.5, 0.73, -2.5, F + 2.68, -3.97, 0, new THREE.MeshStandardMaterial({ map: menu, roughness: 0.9, emissive: 0xffffff, emissiveMap: menu, emissiveIntensity: 0.12 }));
    // uap dari mesin espresso
    const bulat = kanvas(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    this.uap = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bulat, transparent: true, depthWrite: false, opacity: 0 })); g.add(s); return { s, u: i / 7 }; });
  }
  // sepeda pengunjung: dua di rak depan, satu digantung di dinding bata
  parkir(on) {
    if (!on) { for (const b of this.sepeda) disposeBike(b); this.sepeda = []; return; }
    if (this.sepeda.length) return;
    for (const [id, x, y, z, ry] of [['road', RAK[0][0], 0, RAK[0][1], PI], ['city', RAK[1][0], 0, RAK[1][1], 0], ['fixie', -4.8, F + 0.98, -0.2, 0]]) { const b = buildBike(newBike(id), this.G.mat); b.root.position.set(x, y, z); b.root.rotation.y = ry; this.g.add(b.root); this.sepeda.push(b); }
  }
  langkah(dt, p) {
    const q = this.q; if (!q) return; this.T -= dt; if (this.T > 0) return; this.T = 0.2; const d = Math.hypot(q.x - p.x, q.z - p.z), on = d < 80; this.d = d; if (on && !this.ada) this.buat(); this.g.visible = on; this.parkir(d < (this.sepeda.length ? 42 : 34));
  }
  gerak(dt) {
    if (!this.g.visible || !this.uap) return; this.t += dt; for (const k of this.uap) { const u = (k.u + this.t * 0.45) % 1; k.s.position.set(-2.55 + Math.sin(u * 7 + k.u * 9) * 0.03, F + BAR + 0.5 + u * 0.5, -2.02); k.s.scale.setScalar(0.05 + u * 0.17); k.s.material.opacity = 0.5 * Math.sin(u * PI); }
  }
  // kursi kosong terdekat dari pemain
  kursiDekat(p) { const q = this.q; if (!q) return null; const [a, b] = keCafe(q, p.x, p.z); let k = null, bd = 1.25; for (const s of KURSI) { const d = Math.hypot(s.x - a, s.z - b); if (d < bd) { bd = d; k = s; } } return k; }
  aksi(L) { const G = this.G; if (!G.kk.on || G.kk.fase !== 'jalan' || G.akt || (this.d ?? 99) > 14) return; const [a, b] = keCafe(this.q, G.p.x, G.p.z); if (diMeja(a, b)) L.push({ t: 'Kerja barista', k: L.length ? 'dua' : '', f: () => this.kerja.ajak() }); const k = this.kursiDekat(G.p); if (k) L.push({ t: 'Duduk ngopi', k: L.length ? 'dua' : '', f: () => this.kt.ajak(k) }); }
}

// ---- duduk di kursi cafe: memesan, menunggu diantar, menyeruput sedikit demi sedikit ----
const TUNGGU = 3.5, SERUPUT = 4;
class Ngopi extends Aktif {
  constructor(G, cf) { super(G); this.cf = cf; this.pes = null; }
  ajak(k) { if (this.sb) return; const G = this.G; this.sb = 1; this.asal = { x: G.p.x, z: G.p.z, yaw: G.kk.yaw }; tirai('Duduk di kursi cafe…', () => { this.sb = 0; if (G.kk.on && !G.akt && G.p.crash <= 0) this.mulai(k); }, 380); }
  mulai(k) {
    const q = this.cf.q; this.k = k; const [x, z] = diCafe(q, k.x, k.z); this.pasang({ x, z, yaw: q.yaw + k.arah }); this.G.kk.lebur0(0.01); this.orb = 0; this.angkat = 0; this.st = null; this.pes = null; this.panel();
  }
  // titik di ruang badan pemain (x ke kiri, z ke depan) menjadi titik dunia
  dunia(x, y, z) { const G = this.G, a = G.kk.yaw, c = Math.cos(a), s = Math.sin(a); return V(G.p.x + x * c + z * s, G.p.y + y, G.p.z - x * s + z * c); }
  panel() {
    if (!this.el) { const e = this.el = document.createElement('div'); e.id = 'ngopi'; e.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;align-items:stretch;z-index:6'; document.body.appendChild(e); e.addEventListener('click', (ev) => { const a = ev.target.closest('[data-n]')?.dataset.n; if (a) this[a](); }); }
    const P0 = this.pes, L = []; if (!P0) L.push(['pesan', 'Pesan minum', '']); else if (P0.u >= TUNGGU && P0.sisa > 0) L.push(['seruput', diMakan(P0.id) ? 'Gigit' : 'Seruput', '']); L.push(['henti', 'Berdiri', 'dua']); const h = L.map(([a, t, k]) => `<button class="tbl ${k}" data-n="${a}">${T(t)}</button>`).join(''); if (h !== this.h) { this.h = h; this.el.innerHTML = h; } this.el.style.display = 'flex';
  }
  pesan() {
    const G = this.G, S = G.S; if (this.pes) return; G.ui.dialog(`<h2>${this.cf.q.nama}</h2><p class="ukuran">${T('Uangmu')} ${rupiah(S.uang)}</p>`, [...MENU_CAFE.filter((i) => i !== 'air').map((id) => [id, `${T(MAKAN[id][0])}, ${rupiah(MAKAN[id][1])}`, 'dua kecil2']), ['batal', 'Batal', 'dua']], (id) => { G.ui.dlg.classList.remove('on'); if (!MAKAN[id] || !G.bayar(MAKAN[id][1])) return; this.pes = { id, u: 0, sisa: SERUPUT }; G.toast(`${MAKAN[id][0]} sedang disiapkan barista.`, 'ok'); this.panel(); });
    { const d = G.ui.dlg.querySelector('.deret'); if (d) d.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px'; for (const b of d.children) b.style.whiteSpace = 'normal'; }
  }
  seruput() { const P0 = this.pes; if (!P0 || P0.u < TUNGGU || this.st || P0.sisa <= 0) return; this.st = { u: 0 }; }
  benda(id) { this.lepasBenda(); const B = bendaSantap(id, !diMakan(id)), geo = B.b[0](), m = new THREE.Mesh(geo, this.G.mat); m.castShadow = true; const o = new THREE.Group(); o.add(m); if (!diMakan(id)) { const p = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.048], [0.052, -0.046], [0.068, -0.036], [0.066, -0.033], [0.05, -0.04], [0.036, -0.041]].map(([a, b]) => new THREE.Vector2(a, b)), 28), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.2 })); this.tatak = p; this.G.sc.add(p); } this.o = o; this.r = B.r || 0.034; this.tinggi = diMakan(id) ? 0.03 : 0.022; this.G.sc.add(o); }
  lepasBenda() { if (this.o) { this.o.removeFromParent(); this.o.children[0]?.geometry.dispose(); this.o = null; } if (this.tatak) { this.tatak.removeFromParent(); this.tatak.geometry.dispose(); this.tatak.material.dispose(); this.tatak = null; } }
  // sikap duduk: dua tangan di atas meja; saat menyeruput tangan kanan mengangkat cangkir ke bibir
  badan() {
    const G = this.G, R = G.rider, kaki = R.kaki || 1, t = this.t, hip = 0.43 + 0.085 * kaki, st = this.st; let w = 0, a = 0; if (st) { const u = st.u; w = smooth(0.0, 0.55, u) * (1 - smooth(2.9, 3.45, u)); a = smooth(0.6, 1.35, u) * (1 - smooth(2.3, 3.0, u)); } this.a = a; this.w = w;
    const meja = MEJA + 0.035, D = { dd: { hip: [0, hip, -0.02], L: 0.05 + 0.05 * w * (1 - a), lentur: 0.16 + 0.05 * Math.sin(t * 1.3) * 0.2, kaki: [[-0.14, 0.082, 0.34], [0.14, 0.082, 0.36]], buka: 0.3, ft: 0, siku: 0.45, angguk: -0.1 * a, look: 0.12 * Math.sin(t * 0.37) * (1 - w), tangan: [[-0.23, meja, 0.28], [0.17, meja, 0.3]] }, tn: [null, null] };
    if (this.pes && this.o) { const mk = diMakan(this.pes.id), diam = this.dunia(-0.1, MEJA + this.tinggi, 0.4); let pos = diam, miring = 0; if (a > 0.001) { /* bibir cangkir (sisi dekat wajah) menempel di celah bibir, lalu cangkirnya dimiringkan dengan bibir itu sebagai poros */ const f = G.kk.yaw, bibir = R.g.localToWorld(bibirTokoh(R)); miring = mk ? 0 : smooth(0.75, 1, a) * 0.6; const tepi = mk ? V(0, 0.045, -0.02) : V(0, 0.064, -0.036); tepi.applyAxisAngle(V(1, 0, 0), -miring).applyAxisAngle(V(0, 1, 0), f); pos = diam.clone().lerp(bibir.sub(tepi), a); pos.y += 0.05 * Math.sin(a * PI); }
      this.o.position.copy(pos); this.o.rotation.set(0, G.kk.yaw, 0); this.o.rotateX(-miring); if (w > 0.35) { const sb = V(0, 1, 0).applyQuaternion(this.o.quaternion); D.tn[0] = { id: 'cgk', tk: { g: pos.clone(), x: sb, r: this.r }, serong: 0.1, lama: 0.3, el: [-0.75, -0.65, -0.2] }; } else D.dd.tangan[0] = [lerp3(-0.23, -0.15, w / 0.35), lerp3(meja, MEJA + 0.07, w / 0.35), lerp3(0.28, 0.36, w / 0.35)]; }
    return D;
  }
  step(dt) {
    const G = this.G, p = G.p; this.t += dt; if (p.crash > 0 || !G.kk.on) return this.lepas(); G.kk.v = 0; const P0 = this.pes;
    if (P0) { P0.u += dt; if (P0.u >= TUNGGU && !this.o && P0.sisa > 0) { this.benda(P0.id); this.o.position.copy(this.dunia(-0.1, MEJA + this.tinggi, 0.4)); this.o.rotation.y = G.kk.yaw; G.toast('Pesananmu sudah datang. Selamat menikmati!', 'ok'); this.panel(); }
      if (this.tatak) this.tatak.position.copy(this.dunia(-0.1, MEJA + 0.05, 0.4)); }
    if (this.st) { const u = (this.st.u += dt); if (u > 1.7 && !this.st.kena) { this.st.kena = 1; const M = MAKAN[P0.id]; (G.cerna ||= []).push({ e: M[2] / SERUPUT / 1.2, w: M[3] / SERUPUT / 1.2, t: 1.2, j: 0 }); P0.sisa--; } if (u > 3.5) { this.st = null; if (P0.sisa <= 0) { this.lepasBenda(); this.pes = null; G.S.stat.jajan = (G.S.stat.jajan || 0) + 1; G.buku.makan(P0.id); G.save(); G.toast('Habis. Enak sekali!', 'ok'); } this.panel(); } }
    this.el.style.visibility = G.ui.isOpen || G.ui.dlg.classList.contains('on') ? 'hidden' : '';
  }
  // geser layar: kamera mengitari meja
  seret(dx) { this.orb = clamp(this.orb - dx * 0.006, -1.9, 1.3); }
  kamera(dt, c) {
    const G = this.G, q = this.cf.q, k = this.k, pot = G.pot, ar = 2.5 + this.orb, jr = pot ? 1.9 : 1.6, P0 = this.dunia(Math.sin(ar) * jr, pot ? 1.75 : 1.55, Math.cos(ar) * jr + 0.3);
    if (k.z < 2) { const [a, b] = keCafe(q, P0.x, P0.z), [X, Z] = diCafe(q, clamp(a, -4.7, 4.7), clamp(b, -3.7, 1.75)); P0.x = X; P0.z = Z; } /* kamera tetap di dalam ruangan */
    this.bidikan(dt, c, P0, this.dunia(0, 0.95, 0.32), pot ? 66 : 50, 6); G.rider.fp(false);
  }
  tekan(v) { super.tekan(v); if (v) this.pes ? this.seruput() : this.pesan(); }
  tuts() {} tombol() {}
  henti() { if (this.sb) return; this.sb = 1; tirai('Bangkit dari kursi…', () => { this.sb = 0; this.lepas(); }, 280); }
  tutup() { const G = this.G, a = this.asal; this.lepasBenda(); this.pes = null; this.st = null; if (this.el) this.el.style.display = 'none'; if (G.kk.on && G.p.crash <= 0 && a) { G.p.x = a.x; G.p.z = a.z; G.p.y = G.p.gy = G.kk.tanah(a.x, a.z); G.kk.yaw = G.p.yaw = a.yaw; G.kk.cy = a.yaw; } }
}
const diMakan = (id) => id === 'croissant' || id === 'rotipisang';
const lerp3 = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
