// Toko sepeda yang bisa didatangi: sepeda sungguhan dipajang, dilihat dari dekat, lalu dibeli di tempat.
import * as THREE from 'three';
import { K, geoDari } from '../vehicles/muat.js';
import { TS } from '../world/gedung.js';
import { buildBike, disposeBike } from '../bike/build.js';
import { BIKES } from '../bike/catalog.js';
import { newBike } from '../core/save.js';
import { nilai } from '../ui/ui.js';
import { rupiah } from '../core/util.js';
const MODEL = { city: 'citybike', road: 'roadbike' }, FULL = 7.5, F = 0.07;
const kartu = (id) => { const B = BIKES[id], c = document.createElement('canvas'); c.width = 320; c.height = 136; const x = c.getContext('2d'); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 320, 136); x.fillStyle = '#f6c21a'; x.fillRect(0, 0, 320, 12); x.fillStyle = '#191c1e'; x.textAlign = 'center'; x.font = '700 40px "Barlow Condensed"'; x.fillText(B.nama, 160, 58); x.fillStyle = '#c23a22'; x.font = '700 48px "Barlow Condensed"'; x.fillText(rupiah(B.harga), 160, 112); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export class Toko {
  constructor(G) { this.G = G; this.L = G.world.LM.filter((l) => l[0] === 'tokosepeda').map((l) => ({ nama: l[1], x: l[2], z: l[3], yaw: l[4], y: G.world.lahan.find((q) => q.l === l)?.y ?? 0 })); this.g = new THREE.Group(); this.g.visible = false; G.sc.add(this.g); this.isi = null; this.T = 0; }
  ke(s, a, b) { const c = Math.cos(s.yaw), q = Math.sin(s.yaw); return [s.x + c * a + q * b, s.z - q * a + c * b]; }
  buat() { // sekali saja: satu set pajangan dipindah ke toko terdekat
    const mk = new THREE.PlaneGeometry(0.46, 0.195), cm = new THREE.MeshStandardMaterial({ color: 0x24282c, roughness: 0.5, metalness: 0.4 });
    this.isi = TS.pajang.map(([id, a, b, y]) => { const M = K[MODEL[id] || 'pj_' + id], W = new THREE.Color(BIKES[id].def.rangka), l = M.l[0], C = l.C.slice(); if (MODEL[id]) for (let i = 0; i < l.n; i++) if (l.M[i * 4 + 1] > 0.5) { C[i * 3] *= W.r; C[i * 3 + 1] *= W.g; C[i * 3 + 2] *= W.b; } const g = new THREE.Group(), m = new THREE.Mesh(geoDari({ ...l, C, S: null }), this.G.mat); m.castShadow = true; m.receiveShadow = true; g.add(m); g.position.set(a, F + (b < 5 ? 0.12 : 0.01), b); g.rotation.y = y;
      const k = new THREE.Mesh(mk, new THREE.MeshBasicMaterial({ map: kartu(id), side: THREE.DoubleSide })), st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), cm); k.position.set(0.34, 0.42, 0.62); k.rotation.set(-0.35, 0, 0); k.rotation.y = -y; st.position.set(0.34, 0.17, 0.6); g.add(k, st); this.g.add(g); return { id, a, b, g, m, k, penuh: null }; });
  }
  langkah(dt, p) {
    this.T -= dt; if (this.T > 0) return; this.T = 0.25; let s = null, d = 1e9; for (const q of this.L) { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; s = q; } } this.dk = d < 14 ? s : null; const on = d < 95; this.g.visible = on; if (!on) { this.lepas(); return; } if (!this.isi) this.buat(); if (this.kini !== s) { this.kini = s; this.g.position.set(s.x, s.y, s.z); this.g.rotation.y = s.yaw; }
    // model penuh (jari-jari, tulisan merek, kabel) hanya untuk tiga yang paling dekat; satu per langkah supaya tidak tersendat
    const U = this.isi.map((q) => { const [x, z] = this.ke(s, q.a, q.b); return [Math.hypot(x - p.x, z - p.z), q]; }).sort((a, b) => a[0] - b[0]); this.dekat = U[0][0] < 1.9 ? U[0][1] : null; let baru = 0; U.forEach(([e, q], i) => { const mau = e < FULL && i < 3; if (mau && !q.penuh && !baru) { baru = 1; q.penuh = buildBike(newBike(q.id), this.G.mat); q.g.add(q.penuh.root); q.m.visible = false; } else if (q.penuh && (e > FULL + 2 || i > 4)) { disposeBike(q.penuh); q.penuh = null; q.m.visible = true; } });
  }
  lepas() { if (this.isi) for (const q of this.isi) if (q.penuh) { disposeBike(q.penuh); q.penuh = null; q.m.visible = true; } this.dekat = null; }
  aksi(L) { const G = this.G, p = G.p, s = this.dk; if (!s || G.misi && G.diMisi) return; if (G.kk.on) { const q = this.dekat; if (q && G.kk.fase === 'jalan') L.push({ t: `${BIKES[q.id].nama}, ${rupiah(BIKES[q.id].harga)}`, k: L.length ? 'dua' : '', f: () => this.lihat(q.id) }); } else if (p.v < 1.5) L.push({ t: 'Lihat-lihat sepeda', k: L.length ? 'dua' : '', f: () => G.turunSepeda() }); }
  lihat(id) {
    const G = this.G, S = G.S, B = BIKES[id], punya = S.sepeda.some((b) => b.id === id), kr = B.harga - S.uang; G.pause(true);
    const tutup = () => { G.ui.dlg.classList.remove('on'); G.pause(false); };
    G.ui.dialog(`<h2>${B.nama}</h2><p class="ukuran">${B.jenis}, ${B.kg.toFixed(1).replace('.', ',')} kg, ${B.fixed ? 'gir mati' : B.gir.length + ' percepatan'}</p><p>${B.ket}</p><div class="stat" style="margin:12px 0 4px">${nilai(newBike(id)).map(([n, v]) => `<span>${n}</span><u><s style="width:${v * 100}%"></s></u>`).join('')}</div>${punya ? '<p class="ukuran">Sepeda ini sudah ada di garasimu.</p>' : kr > 0 ? `<p class="ukuran">Uangmu kurang ${rupiah(kr)}.</p>` : ''}`, punya || kr > 0 ? [['tutup', 'Tutup', 'dua']] : [['beli', `Beli ${rupiah(B.harga)}`], ['tutup', 'Tutup', 'dua']], (i) => { if (i === 'beli') { this.beli(id); } tutup(); });
  }
  beli(id) { // sepeda baru menunggu di depan toko
    const G = this.G, S = G.S, B = BIKES[id], s = this.dk || this.kini; if (!G.bayar(B.harga)) return; S.sepeda.push(newBike(id)); S.aktif = S.sepeda.length - 1; const [x, z] = this.ke(s, 1.4, 9.2); G.gantiSepeda(); G.teleport(x, z, s.yaw + Math.PI / 2); G.audio.menang(); G.toast(`${B.nama} jadi milikmu. Selamat gowes!`, 'ok', 4000); G.save();
  }
}
