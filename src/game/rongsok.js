// Sepeda rongsok: warga menjual sepeda tua yang karatan. Pemain membelinya, memperbaikinya sendiri, mengamplas dan mengecat, lalu menjualnya lagi atau menyimpannya di rumah.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { buildBike, disposeBike } from '../bike/build.js';
import { BIKES, rwt } from '../bike/catalog.js';
import { newBike } from '../core/save.js';
import { Tokoh } from '../orang/tokoh.js';
import { nearestRoad, pointAt, region, terrainH } from '../world/map.js';
import { SUMBAR } from '../world/daerah.js';
import { tirai } from '../ui/tirai.js';
import { BESI } from './poles.js';
import { clamp, rupiah } from '../core/util.js';
const R = Math.random, satu = (l) => l[Math.floor(R() * l.length)], bulat = (n, k = 5000) => Math.round(n / k) * k;
// id sepeda: [harga rongsok, harga jual kalau sempurna, level]
export const RONGSOK = { ontel: [180000, 345000, 1], city: [290000, 500000, 3], lipat: [440000, 700000, 6], fixie: [610000, 920000, 9] };
const CERITA = SUMBAR ? { ontel: ['Ko dulu dipakai Apak ka sawah. Lah lamo di bawah rumah.', 'Dulu ini dipakai Bapak ke sawah. Sudah lama di kolong rumah.'], city: ['Dulu untuak amai pai ka pasa.', 'Dulu dipakai Ibu ke pasar.'], lipat: ['Punyo anak den, inyo lah marantau.', 'Punya anak saya, dia sudah merantau.'], fixie: ['Dibali katiko sadang rami, sudah tu dibiakan sajo.', 'Dibeli waktu sedang ramai, lalu dibiarkan saja.'] } : { ontel: ['', 'Ini peninggalan kakek. Sudah lama berkarat di gudang.'], city: ['', 'Dulu dipakai ibu saya ke pasar. Sekarang cuma jadi sarang laba-laba.'], lipat: ['', 'Dibawa pulang anak saya dari kota, lalu kehujanan setahun.'], fixie: ['', 'Dibeli waktu sedang ramai-ramainya. Sesudah itu tidak pernah dipakai.'] };
const CACAT = { bocor: 'bannya bocor', lepas: 'rantainya lepas', stang: 'setangnya miring', pelek: 'peleknya oleng', rem: 'kampas remnya habis', rantai: 'rantainya kering' }, LUNTUR = { ontel: ['#4a4038', '#5a5a4a', '#3f4c46'], city: ['#6a7a70', '#7a5a4c', '#5c6676'], lipat: ['#8a6a4a', '#5f7a72', '#7a4a42'], fixie: ['#7a7468', '#5a6470', '#8a5248'] };
export const CAT = [['#c22a22', 'Merah'], ['#1f5fae', 'Biru'], ['#1f7a4a', 'Hijau'], ['#f0b428', 'Kuning'], ['#16181c', 'Hitam'], ['#f2efe6', 'Putih'], ['#e07b28', 'Jingga'], ['#7a3f9c', 'Ungu'], ['#e87aa0', 'Merah muda'], ['#5fb8b0', 'Toska']], HARGA_CAT = 25000;
export const rusaknya = (b) => { const w = rwt(b), L = []; if (b.karat) L.push('berkarat'); else if (b.dasar) L.push('belum dicat'); if (b.lepas) L.push(CACAT.lepas); if (b.bocor) L.push(CACAT.bocor); if (w.stang) L.push(CACAT.stang); if (w.pelek < 0.6) L.push(CACAT.pelek); if (w.rem < 0.25) L.push(CACAT.rem); if (!b.lepas && w.rantai < 0.3) L.push(CACAT.rantai); return L; };
// harga jual sekarang: 0 kalau belum layak
export const nilaiJual = (b) => { if (!b.bekas || rusaknya(b).length) return 0; const w = rwt(b), q = clamp(0.3 * (b.catR ?? 0.6) + 0.2 * w.pelek + 0.2 * w.rantai + 0.15 * clamp(w.angin) + 0.15 * w.ban); return bulat(RONGSOK[b.id][1] * (0.62 + 0.38 * q)); };
let papan = null; const tulisan = () => { if (papan) return papan; const c = document.createElement('canvas'); c.width = 256; c.height = 144; const g = c.getContext('2d'); g.fillStyle = '#b98f5c'; g.fillRect(0, 0, 256, 144); g.fillStyle = 'rgba(90,60,30,.16)'; for (let i = 0; i < 30; i++) g.fillRect(0, R() * 144, 256, 1 + R() * 2); g.fillStyle = '#20160c'; g.font = '700 62px "Barlow Semi Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('DIJUAL', 128, 94); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (papan = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); };
export class Rongsok {
  constructor(G) { this.G = G; this.t = 1; this.tk = null; this.bk = null; }
  get D() { const S = this.G.S; return (S.rsk ||= { nt: 150, spot: null, n: 0, jual: 0 }); }
  get spot() { const q = this.D.spot; return q && q.d === (SUMBAR ? 'sumbar' : 'samudra') ? q : null; }
  jarak() { const q = this.spot, p = this.G.p; return q ? Math.hypot(q.x - p.x, q.z - p.z) : 1e9; }
  // ---- tawaran baru di pinggir jalan kampung ----
  step(dt) {
    const G = this.G, D = this.D; if (this.tk) this.tk.step(dt); if ((this.t -= dt) > 0) return; const lw = 1; this.t = 1; const q = this.spot, d = this.jarak(); if (q) { if (d < 95 && !this.g) this.pajang(q); else if (d > 125 && this.g) this.kosong(); if (d < 60 && !D.lihat) { D.lihat = 1; G.toast('Ada sepeda tua dijual warga di pinggir jalan. Berhenti kalau mau melihatnya.', 'ok', 5200); } if ((q.u = (q.u || 0) + lw) > 1500 && d > 300) { D.spot = null; D.nt = 200; } return; }
    if (this.g) this.kosong(); if (D.spot && D.spot.d !== (SUMBAR ? 'sumbar' : 'samudra')) D.spot = null; if (G.S.lv < 2 || G.pembuka?.on || G.S.sepeda.some((b) => b.bekas && rusaknya(b).length) || (D.nt -= lw) > 0) return; if (G.traffic.asal || G.balap || G.cerita.bc) return; this.cari();
  }
  cari() {
    const G = this.G, p = G.p; for (let i = 0; i < 24; i++) { const a = R() * 6.283, r = 80 + R() * 90, n = nearestRoad(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r), e = n.e; if (!e || e.t.layang || e.t.id > 4 || n.s < 12 || n.s > e.len - 12) continue; const sd = R() < 0.5 ? -1 : 1, q = pointAt(e, n.s, sd * (e.t.hw + 2.3), {}), x = q.x, z = q.z, c = pointAt(e, n.s, 0, {}), g = region(x, z), h = terrainH(x, z); if (Math.hypot(x - p.x, z - p.z) < 60 || (g.kampung || 0) < 0.25 || g.kota > 0.5 || Math.abs(h - terrainH(c.x, c.z)) > 0.7 || !G.giat.bebas(x, z, 1.5) || Math.abs(terrainH(x + 1, z) - h) > 0.3 || Math.abs(terrainH(x, z + 1) - h) > 0.3) continue;
      const B = Object.keys(RONGSOK).filter((k) => RONGSOK[k][2] <= G.S.lv), id = this.D.n ? satu(B) : 'ontel', pool = ['bocor', 'stang', 'pelek', 'rem', R() < 0.5 ? 'lepas' : 'rantai'].sort(() => R() - 0.5).slice(0, 3); Object.assign(this.D, { lihat: 0, spot: { d: SUMBAR ? 'sumbar' : 'samudra', x: +x.toFixed(2), z: +z.toFixed(2), yaw: +Math.atan2(c.tx, c.tz).toFixed(3), hj: +Math.atan2(c.x - x, c.z - z).toFixed(3), id, w: satu(LUNTUR[id]), c: pool, h: bulat(RONGSOK[id][0] * (0.92 + R() * 0.16)), jd: Math.floor(R() * 3) } }); return true; } this.D.nt = 12; return false;
  }
  sepeda(q) { const b = newBike(q.id), w = (b.rwt = { ban: 0.55, rantai: 0.62, rem: 0.6, angin: 0.7, pelek: 0.95, stang: 0, gir: 0.9 }); Object.assign(b, { karat: 1, bekas: 1, kondisi: 0.45, km: 0, warna: { ...b.warna, rangka: q.w, sadel: '#5a4636' } }); for (const c of q.c) if (c === 'bocor') { b.bocor = 1; w.angin = 0.06; } else if (c === 'lepas') { b.lepas = 1; w.rantai = 0.35; } else if (c === 'stang') w.stang = 0.24; else if (c === 'pelek') w.pelek = 0.26; else if (c === 'rem') w.rem = 0.06; else if (c === 'rantai') w.rantai = 0.08; if (BIKES[q.id].rem === 'torpedo') w.rem = 1; return b; }
  pajang(q) {
    const G = this.G, y = G.kk.tanah(q.x, q.z); this.g = new THREE.Group(); this.g.position.set(q.x, y, q.z); this.g.rotation.y = q.yaw; G.sc.add(this.g); const b = this.sepeda(q); this.bk = buildBike(b, G.mat); this.bk.stang.quaternion.setFromAxisAngle(this.bk.axis, b.rwt.stang); this.bk.wr.rotation.y = 0.05 * (1 - b.rwt.pelek); if (this.bk.drive.b?.mesh && b.lepas) this.bk.drive.b.mesh.position.y = -0.035; this.bk.drive.update(0, 0, 0); this.g.add(this.bk.root); const k = this.bk, z = k.ra.z * 0.45, st = new THREE.Mesh(new Geo().s('karat', 0x9a8a78, 0.7, 0.3).cyl([0.05, k.bb.y - 0.02, z], [0.19, 0.03, z - 0.05], 0.009, 0.009, 7).build(), G.mat); k.root.add(st);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.19), tulisan()), tl = k.pipa.P[0].map((v, i) => (v + k.pipa.P[k.pipa.P.length - 1][i]) / 2), sisi = Math.sin(q.hj - q.yaw) > 0 ? 1 : -1; m.position.set(sisi * 0.045, tl[1] - 0.15, tl[2]); m.rotation.y = sisi * Math.PI / 2; m.castShadow = true; this.g.add(m); { const t = new THREE.Mesh(new Geo().s('white', 0xd8c8a0, 0.9).cyl([sisi * 0.03, tl[1] + 0.005, tl[2] - 0.13], [sisi * 0.045, tl[1] - 0.06, tl[2] - 0.13], 0.002, 0.002, 4).cyl([sisi * 0.03, tl[1] + 0.005, tl[2] + 0.13], [sisi * 0.045, tl[1] - 0.06, tl[2] + 0.13], 0.002, 0.002, 4).build(), G.mat); this.g.add(t); }
    // penjualnya berdiri di dekat roda depan, menghadap jalan
    const s = Math.sin(q.yaw), c = Math.cos(q.yaw), org = SUMBAR ? [['uda', ['badan', 'rambut', 'peci'], { kepala: '#15161a', baju: '#7a5a3a', celana: '#3a3a40' }], ['bapak', ['badan', 'rambut'], { baju: '#4a6a5a', celana: '#3a3430' }], ['uda', ['badan', 'rambut', 'peci'], { kepala: '#15161a', baju: '#c8c0a8', celana: '#4a4038' }]] : [['bapak', ['badan', 'rambut'], { baju: '#7a5a3a', celana: '#3a3a40', kulit: 'gelap' }], ['petani', ['badan', 'rambut'], { baju: '#4a6a5a', celana: '#3a3430', kulit: 'sawo' }], ['pria', ['badan', 'rambut'], { baju: '#c8b890', celana: '#4a4038', kulit: 'gelap' }]]; this.tk = new Tokoh(G, { org: org[q.jd % 3], x: q.x + s * 1.25, z: q.z + c * 1.25, yaw: q.hj, lihat: 9 });
  }
  kosong() { if (this.bk) disposeBike(this.bk); this.bk = null; this.tk?.hapus(); this.tk = null; this.g?.removeFromParent(); this.g?.traverse((m) => m.geometry?.dispose()); this.g = null; }
  // ---- tombol ----
  aksi(A) {
    const G = this.G, p = G.p, kk = G.kk, S = G.S; if (G.akt || G.balap || p.crash > 0 || this.sb) return; const kaki = kk.on; if (kaki ? kk.fase !== 'jalan' || kk.kerja || kk.tj || kk.tt : p.v > 1.5) return; const push = (t, f) => A.push({ t, k: A.length ? 'dua' : '', f }); if (this.g && this.jarak() < (kaki ? 2.6 : 6)) push('Lihat sepeda tuanya', () => this.lihat());
    const b = S.sepeda[S.aktif]; if (!b?.bekas || (kaki && kk.jarakSepeda() > 2.6)) return; if (b.karat) push('Amplas karatnya', () => G.rawat.sendiri('amplas')); else if (b.dasar) push('Cat ulang', () => this.pilihCat()); else { const n = nilaiJual(b), bg = n && G.rawat.dekat(kaki ? kk.park : p); if (bg && !G.misi) push('Jual sepeda ini', () => this.jual(bg)); }
  }
  lihat(tawar = 0) {
    const G = this.G, q = this.spot; if (!q) return; const B = BIKES[q.id], c = CERITA[q.id], h = q.h, jl = RONGSOK[q.id][1]; this.tk.bicara = 1; G.pause(true); G.ui.dialog(`<h2>${B.jenis} tua</h2><p>"${SUMBAR && c[0] ? c[0] : c[1]}"</p><p>Berkarat, ${q.c.map((k) => CACAT[k]).join(', ')}. Kalau sudah dipulihkan, bisa laku sampai ${rupiah(jl)}, atau dipakai sendiri.</p>`, [['beli', `Beli ${rupiah(h)}`, S0(G, h)], ...(q.tw ? [] : [['tawar', 'Tawar', 'dua']]), ['batal', 'Nanti dulu', 'dua']], (a) => {
      G.pause(false); if (this.tk) this.tk.bicara = 0; if (a === 'beli') return this.beli(); if (a !== 'tawar') return; q.tw = 1; const r = R(), pt = r < 0.3 ? 0.8 : r < 0.72 ? 0.89 : 1; if (pt < 1) { q.h = bulat(h * pt); G.toast(satu([`"Ya sudah, ${rupiah(q.h)} saja, buat kamu."`, `"Boleh, ${rupiah(q.h)}. Asal dirawat baik-baik."`]), 'ok', 3600); } else G.toast('"Wah, belum bisa kurang. Itu sudah murah."', '', 3600); G.save(); setTimeout(() => this.spot && this.lihat(1), 350); });
  }
  beli() {
    const G = this.G, S = G.S, q = this.spot; if (!q || !G.bayar(q.h)) return; this.sb = 1; const b = this.sepeda(q); tirai('Sepedanya jadi milikmu. Yang lama dititipkan di rumah.', () => { this.kosong(); this.D.spot = null; this.D.nt = 420; S.sepeda.push(b); S.aktif = S.sepeda.length - 1; for (const [c, k] of [['bocor', 'tambal'], ['rantai', 'oli'], ['rem', 'kampas']]) if (q.c.includes(c)) S[k] = Math.max(S[k] || 0, 1); G.gantiSepeda(); G.p.reset(q.x, q.z, q.yaw); G.hud.kunci(false); G.turunSepeda(); this.sb = 0; G.save(); }, 700).then(() => G.toast('Perbaiki satu per satu lewat tombol di dekat sepedanya, lalu amplas dan cat. Penjualnya sekalian memberi suku cadangnya.', 'ok', 7000));
  }
  // ---- cat ----
  pilihCat() {
    const G = this.G; G.pause(true); G.ui.dialog(`<h2>Pilih warna cat</h2><p>Satu kaleng cukup untuk seluruh rangka.</p><div class="rcw">${CAT.map(([c, n], i) => `<button data-c="${i}" aria-label="${n}" title="${n}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div>`, [['cat', `Beli dan cat, ${rupiah(HARGA_CAT)}`, S0(G, HARGA_CAT)], ['batal', 'Nanti dulu', 'dua']], (a) => { G.pause(false); if (a !== 'cat' || !G.bayar(HARGA_CAT)) return; this.warna = CAT[this.wi || 0][0]; G.rawat.sendiri('cat'); }); this.wi = 0; const L = [...document.querySelectorAll('.rcw button')]; L.forEach((b, i) => b.addEventListener('click', () => { this.wi = i; G.audio.klik(); L.forEach((x, k) => x.classList.toggle('on', k === i)); }));
  }
  // dipanggil sesudah langkahnya selesai: n = kerapian 0..1
  usai(k, n) {
    const G = this.G, b = G.B; if (k === 'amplas') { b.karat = 0; b.dasar = BESI; b.polos = 0; G.toast('Karatnya habis. Sekarang tinggal dicat.', 'ok', 4200); } else { b.dasar = 0; b.warna.rangka = this.warna; b.catR = n; b.kondisi = Math.max(b.kondisi, 0.86); if (!b.sl) { b.sl = 1; this.D.n++; } const s = rusaknya(b); G.toast(s.length ? `Catnya sudah kering. Tinggal ${s.join(', ')}.` : 'Sepedanya sudah seperti baru! Bisa dijual ke bengkel mana saja, atau disimpan di rumah.', 'ok', 6200); if (!s.length) G.audio.menang(); } G.segarSepeda();
  }
  jual(bg) {
    const G = this.G, S = G.S, i = S.aktif, b = S.sepeda[i], n = nilaiJual(b); if (!n || S.sepeda.length < 2) return; G.pause(true); G.ui.dialog(`<h2>Jual ${BIKES[b.id].nama}?</h2><p>${bg.nama} berani membayar ${rupiah(n)}. Sepedamu yang lain akan diantar ke sini.</p>`, [['ya', `Jual ${rupiah(n)}`], ['batal', 'Simpan saja', 'dua']], (a) => { G.pause(false); if (a !== 'ya') return; S.sepeda.splice(i, 1); let k = 0; S.sepeda.forEach((q, j) => { if (!q.bekas) k = j; }); S.aktif = k; this.D.jual += n; G.gantiSepeda(); G.uang(n); G.audio.duit(); G.xp(40); G.toast(`Terjual ${rupiah(n)}!`, 'ok', 4200); G.save(); });
  }
}
const S0 = (G, h) => (G.S.uang < h ? 'dua mati' : '');
