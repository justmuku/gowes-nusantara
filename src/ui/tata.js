// Menata rumah: ruangannya digambar sendiri seperti rumah boneka tanpa atap. Perabot digeser dengan jari, diputar, disimpan di gudang, atau dibeli.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { potret } from './potret.js';
import { ruang, dalamRuang, larangan } from '../world/rumah_model.js';
import { PERABOT, KATEGORI, tapak, bertumpuk, sahkah, rupaPerabot, muatPerabot, adaPerabot } from '../world/perabot.js';
import { nyaman, cahayaTata, bayangPerabot } from '../game/rumah.js';
import { clamp, rupiah, wrapPi } from '../core/util.js';
const SNAP = 0.05, bulat = (v) => Math.round(v / SNAP) * SNAP, _r = new THREE.Raycaster(), _n = new THREE.Vector2(), _p = new THREE.Plane(), _v = new THREE.Vector3(), MAKS = { kecil: 34, besar: 52 };
export class Tata {
  constructor(root, G) {
    this.G = G; this.on = false; this.cg = new Map(); this.th = new Map(); root.insertAdjacentHTML('beforeend', '<div id="tata"><div class="ttc"></div><div class="tth"></div><div class="ttb"></div><div class="tts"></div></div>'); this.el = root.querySelector('#tata'); [this.area, this.kep, this.alat, this.lbr] = this.el.children;
    this.el.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; G.audio.klik(); const [a, v] = b.dataset.t.split(':'); this.aksi(a, v); });
    const P = (this.P = new Map()); this.area.addEventListener('pointerdown', (e) => { this.area.setPointerCapture?.(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) this.pegang(e); else { this.lepas(); this.cubit = this.jarak(); } });
    this.area.addEventListener('pointermove', (e) => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; if (P.size > 1) { const j = this.jarak(); if (this.cubit) this.z = clamp(this.z * this.cubit / j, 0.45, 1.25); this.cubit = j; return; } if (this.tr) this.geser(e); else { this.a = wrapPi(this.a - dx * 0.008); this.e = clamp(this.e + dy * 0.005, 0.5, 1.35); } });
    const up = (e) => { P.delete(e.pointerId); if (!P.size) this.lepas(); }; this.area.addEventListener('pointerup', up); this.area.addEventListener('pointercancel', up); this.area.addEventListener('wheel', (e) => { e.preventDefault(); this.z = clamp(this.z * (1 + Math.sign(e.deltaY) * 0.08), 0.45, 1.25); }, { passive: false });
    addEventListener('keydown', (e) => { if (!this.on || e.target.tagName === 'INPUT') return; if (e.code === 'KeyR') this.aksi('putar'); else if (e.code === 'Escape') return; else return; e.preventDefault(); e.stopPropagation(); }, true);
  }
  jarak() { const [a, b] = [...this.P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; }
  // ---- buka & tutup ----
  buka(q) {
    const G = this.G; if (!q || this.on) return; if (!adaPerabot()) { muatPerabot().then(() => this.buka(q)).catch(() => G.ui?.toast?.('Perabot belum bisa dimuat, coba lagi')); return; } this.q = q; this.R = q.R; this.L = G.rumah.susun(q); this.gd = { ...(G.S.gudang || {}) }; this.sel = -1; this.kat = 'tidur'; this.tab = 'toko'; this.a = 0; this.e = 0.95; this.z = 1; this.tr = null; this.kb = null; this.on = true; G.pause(true); this.siapkan(); this.el.classList.add('on'); this.gambarUi();
  }
  tutup() { const G = this.G, q = this.q; if (!this.on) return; this.on = false; this.el.classList.remove('on'); this.simpan(); for (const m of this.M) m.removeFromParent(); this.M = []; for (const w of Object.values(this.sh)) { w.removeFromParent(); w.geometry.dispose(); } this.sh = {}; G.rumah.pasang(); G.rumah.cahaya(); const [x, z] = this.keluar(); G.p.x = q.x + Math.cos(q.yaw) * x + Math.sin(q.yaw) * z; G.p.z = q.z - Math.sin(q.yaw) * x + Math.cos(q.yaw) * z; G.p.v = G.kk.v = 0; G.ck.snap = 1; G.pause(false); G.save(); }
  // pemain dipindah ke titik kosong terdekat kalau tempatnya berdiri sekarang diisi perabot
  keluar() { const [a, b] = this.G.rumah.lokal(this.q, this.G.p), D = dalamRuang(this.R), T = this.L.filter((i) => !PERABOT[i[0]].rata).map(tapak), bebas = (x, z) => x > D.x0 + 0.3 && x < D.x1 - 0.3 && z > D.z0 + 0.3 && z < D.z1 - 0.25 && !T.some((t) => bertumpuk(t, { x, z, hw: 0.3, hd: 0.3 })); for (let r = 0; r < 6; r += 0.25) for (let i = 0; i < (r ? 16 : 1); i++) { const x = a + Math.cos(i * 0.3927) * r, z = b + Math.sin(i * 0.3927) * r; if (bebas(x, z)) return [x, z]; } return [this.R.pintu[0], this.R.zf - 1]; }
  simpan() { const S = this.G.S; S.perabot = { ...S.perabot, [this.q.id]: this.L.map(([i, x, z, r]) => [i, +x.toFixed(2), +z.toFixed(2), r]) }; S.gudang = Object.fromEntries(Object.entries(this.gd).filter(([k, n]) => n > 0 && sahkah(k))); }
  // ---- adegan ----
  geo(id) { let g = this.cg.get(id); if (!g) { g = rupaPerabot([[id, 0, 0, 0]]); this.cg.set(id, g); } return g; }
  siapkan() {
    const G = this.G, R = this.R; if (!this.sc) { const sc = (this.sc = new THREE.Scene()); sc.background = new THREE.Color('#16241f'); const h = new THREE.HemisphereLight(0xfff6e8, 0x9a8a78, 1.5), s = new THREE.DirectionalLight(0xfff0dc, 1.7); s.position.set(3, 9, 5); sc.add(h, s, s.target); this.cam = new THREE.PerspectiveCamera(36, 1, 0.3, 60); this.rg = new THREE.Group(); sc.add(this.rg); this.sh = {}; this.M = [];
      const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); f.setIndex([0, 2, 1, 0, 3, 2]); this.kt = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ color: 0x40c878, transparent: true, opacity: 0.38, depthWrite: false })); this.kt.renderOrder = 3; this.kt.visible = false; sc.add(this.kt); this.lr = [0, 1].map(() => { const m = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ color: 0xe08a2a, transparent: true, opacity: 0.22, depthWrite: false })); m.visible = false; m.renderOrder = 2; sc.add(m); return m; }); }
    for (const b of ['lantai', 'kiri', 'kanan', 'belakang', 'depan']) { const g = new Geo(); ruang(g, R, b); this.sh[b] = new THREE.Mesh(g.rapikan(0.004).build(), G.mat); this.sh[b].position.y = -R.f; this.rg.add(this.sh[b]); }
    larangan(R).forEach((q, i) => { this.lr[i].position.set(q.x, 0.012, q.z); this.lr[i].scale.set(q.hw, 1, q.hd); }); this.M = this.L.map((i) => this.benda(i)); this.r2 = Math.hypot(R.x, (R.zf - R.zb) / 2); this.cz = (R.zf + R.zb) / 2;
  }
  benda(i) { const m = new THREE.Mesh(this.geo(i[0]), this.G.mat); this.letak(m, i); this.rg.add(m); return m; }
  letak(m, [id, x, z, r]) { m.position.set(x, PERABOT[id].rata ? 0.002 : 0.004, z); m.rotation.y = r * Math.PI / 2; }
  ukur() { const w = innerWidth, h = innerHeight, s = this.lbr.getBoundingClientRect(), pot = h > w; return { w, h, pot, bw: pot ? 0 : s.width, bh: pot ? s.height : 0 }; }
  kamera() { const { w, h, pot, bw, bh } = this.ukur(), c = this.cam, W = w - bw, H = h - bh - (pot ? 96 : 56), t = Math.tan(c.fov * 0.00873), s = Math.min(W / h, H / h), D = this.r2 * 0.92 / (t * s) * this.z, e = this.e, a = this.a; c.aspect = w / h; c.position.set(Math.sin(a) * Math.cos(e) * D, Math.sin(e) * D, this.cz + Math.cos(a) * Math.cos(e) * D); c.lookAt(0, 0.35, this.cz); c.setViewOffset(w, h, bw / 2, bh / 2 - (pot ? 34 : 22), w, h); c.updateMatrixWorld(); const x = c.position.x, z = c.position.z, R = this.R; this.sh.kiri.visible = x > -R.x; this.sh.kanan.visible = x < R.x; this.sh.belakang.visible = z > R.zb; this.sh.depan.visible = z < R.zf; }
  gambar() { const r = this.G.r; this.kamera(); { const k = JSON.stringify(this.L); if (k !== this.kb) { this.kb = k; bayangPerabot(this.L); } cahayaTata(this.R, this.L); } const i = this.L[this.sel]; this.kt.visible = !!i; if (i) { const t = tapak(i); this.kt.position.set(t.x, 0.03, t.z); this.kt.scale.set(t.hw + 0.05, 1, t.hd + 0.05); this.kt.material.color.set(this.tr && !this.tr.sah ? 0xe8432e : 0x40c878); } for (const m of this.lr) m.visible = !!this.tr?.gerak; r.setRenderTarget(null); r.render(this.sc, this.cam); if (this.mini?.length) this.potret(this.mini.shift()); }
  // ---- gambar kecil barang untuk toko ----
  potret(id) { const u = potret(this.G, this.geo(id)); this.th.set(id, u); for (const e of this.lbr.querySelectorAll(`[data-g="${id}"]`)) e.src = u; }
  // ---- sentuhan ----
  sinar(e) { const { w, h } = this.ukur(); _n.set(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2); _r.setFromCamera(_n, this.cam); return _r.ray; }
  lantai(e, y = 0) { _p.setComponents(0, 1, 0, -y); const q = this.sinar(e).intersectPlane(_p, _v); return q && [q.x, q.z]; }
  pegang(e) {
    this.kamera(); const ray = this.sinar(e), B = new THREE.Box3(), o = new THREE.Vector3(); let n = -1, d = 1e9; this.L.forEach((i, k) => { const p = PERABOT[i[0]], t = tapak(i); B.min.set(t.x - t.hw, 0, t.z - t.hd); B.max.set(t.x + t.hw, Math.max(0.04, p.h), t.z + t.hd); if (!ray.intersectBox(B, o)) return; const j = o.distanceTo(ray.origin) + (p.rata ? 100 : 0) - (k === this.sel ? 0.6 : 0); if (j < d) { d = j; n = k; } });
    if (n < 0) { if (this.sel >= 0) { this.sel = -1; this.gambarAlat(); } return; } const ganti = n !== this.sel; this.sel = n; const i = this.L[n], q = this.lantai(e, 0); if (q) this.tr = { dx: i[1] - q[0], dz: i[2] - q[1], asal: [...i], baik: [...i], sah: true, gerak: 0, x0: e.clientX, y0: e.clientY }; if (ganti) this.gambarAlat();
  }
  geser(e) { const t = this.tr, i = this.L[this.sel]; if (!i) return; if (!t.gerak && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 6) return; t.gerak = 1; const q = this.lantai(e, 0); if (!q) return; i[1] = q[0] + t.dx; i[2] = q[1] + t.dz; this.jepit(i); t.sah = this.sah(i); if (t.sah) t.baik = [...i]; this.letak(this.M[this.sel], i); }
  lepas() { const t = this.tr; this.tr = null; if (!t?.gerak) return; const i = this.L[this.sel]; if (!i) return; if (!t.sah) { Object.assign(i, t.baik); this.letak(this.M[this.sel], i); this.kabar('Tidak muat di situ.'); } else this.G.audio.blip(300, 0.06, 0.06, 'triangle', 180); }
  // ditahan di dalam ruangan, dan menempel ke dinding kalau sudah dekat
  jepit(i) { const D = dalamRuang(this.R), t = tapak(i); let x = bulat(i[1]), z = bulat(i[2]); const x0 = D.x0 + t.hw, x1 = D.x1 - t.hw, z0 = D.z0 + t.hd, z1 = D.z1 - t.hd; if (x < x0 + 0.13) x = x0; if (x > x1 - 0.13) x = x1; if (z < z0 + 0.13) z = z0; if (z > z1 - 0.13) z = z1; i[1] = x; i[2] = z; }
  sah(i, abai = i) { const t = tapak(i), D = dalamRuang(this.R); if (t.x - t.hw < D.x0 - 0.01 || t.x + t.hw > D.x1 + 0.01 || t.z - t.hd < D.z0 - 0.01 || t.z + t.hd > D.z1 + 0.01) return false; if (!t.rata && larangan(this.R).some((q) => bertumpuk(t, q, 0.02))) return false; return !this.L.some((o) => { if (o === i || o === abai) return false; const u = tapak(o); return u.rata || t.rata ? u.rata && t.rata && Math.hypot(u.x - t.x, u.z - t.z) < 0.3 : bertumpuk(t, u, 0.02); }); }
  // cari tempat kosong terdekat dari (x, z)
  cari(id, x, z, r, abai) { for (const q of abai ? [r] : [r, (r + 1) % 4]) for (let s = 0; s < (abai ? 2.5 : 9); s += 0.25) for (let k = 0; k < (s ? 20 : 1); k++) { const i = [id, x + Math.cos(k * 0.314) * s, z + Math.sin(k * 0.314) * s, q]; this.jepit(i); if (this.sah(i, abai)) return i; } return null; }
  // ---- tombol ----
  aksi(a, v) {
    const G = this.G, i = this.L[this.sel]; if (a === 'kat') { this.tab = 'toko'; this.kat = v; return this.gambarLbr(); } if (a === 'gudang') { this.tab = 'gudang'; return this.gambarLbr(); }
    if (a !== 'beli') this.yk = null; if (a === 'tutup') return this.tutup(); if (a === 'beli' && this.yk !== v) { this.yk = v; for (const e of this.lbr.querySelectorAll('.ttp')) { const s = e.dataset.t === 'beli:' + v; e.classList.toggle('ykn', s); e.querySelector('small').textContent = s ? 'Ketuk lagi: beli' : rupiah(PERABOT[e.dataset.t.split(':')[1]].harga); } return; }
    if (a === 'beli') { this.yk = null; const p = PERABOT[v]; if (!G.bayar(p.harga)) return this.kabar('Uangmu kurang ' + rupiah(p.harga - G.S.uang) + '.'); G.audio.duit(); this.pasang(v, 1); this.gambarUi(); return this.simpan(); }
    if (a === 'taruh') { if (!this.gd[v]) return; if (this.pasang(v)) { this.gd[v]--; if (!this.gd[v]) delete this.gd[v]; } this.gambarUi(); return; }
    if (!i) return; if (a === 'putar') { const r = (i[3] + 1) % 4, n = this.cari(i[0], i[1], i[2], r, i); if (n) { Object.assign(i, n); this.letak(this.M[this.sel], i); } else this.kabar('Tidak cukup ruang untuk memutarnya.'); }
    if (a === 'simpan') { this.buang(); this.gd[i[0]] = (this.gd[i[0]] || 0) + 1; this.kabar(`${PERABOT[i[0]].nama} masuk gudang.`); this.gambarUi(); }
    if (a === 'jual') { const n = this.jual(i[0]); this.buang(); G.uang(n); this.kabar(`${PERABOT[i[0]].nama} terjual, ${rupiah(n)}.`); this.gambarUi(); this.simpan(); }
  }
  jual(id) { return Math.round(PERABOT[id].harga * 0.5 / 5000) * 5000; }
  buang() { this.M[this.sel].removeFromParent(); this.M.splice(this.sel, 1); this.L.splice(this.sel, 1); this.sel = -1; }
  pasang(id, baru) { const penuh = this.L.length >= MAKS[this.R.nama], i = penuh ? null : this.cari(id, 0, this.cz + 0.8, 0); if (!i) { if (baru) this.gd[id] = (this.gd[id] || 0) + 1; this.kabar(baru ? 'Ruangan sudah penuh, barangnya masuk gudang.' : 'Ruangan sudah penuh. Pindahkan atau simpan barang lain dulu.'); return false; } this.L.push(i); this.M.push(this.benda(i)); this.sel = this.L.length - 1; this.kabar(baru ? `${PERABOT[id].nama} sudah datang. Geser ke tempat yang kamu mau.` : `${PERABOT[id].nama} keluar dari gudang.`); return true; }
  // ---- tampilan ----
  kabar(t) { let e = this.kb; if (!e) { e = this.kb = document.createElement('p'); e.className = 'ttk'; this.el.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(this.kbT); this.kbT = setTimeout(() => e.classList.remove('on'), 2600); }
  gambarUi() { this.kep.innerHTML = `<b>${this.q.nama}</b><span>Nyaman <u>${nyaman(this.L)}</u></span><button class="tbl kecil2" data-t="tutup">Selesai</button>`; this.gambarAlat(); this.gambarLbr(); }
  gambarAlat() { const i = this.L[this.sel]; this.alat.classList.toggle('on', !!i); this.alat.innerHTML = i ? `<b>${PERABOT[i[0]].nama}</b><button class="tbl dua kecil2" data-t="putar">Putar<kbd>R</kbd></button><button class="tbl dua kecil2" data-t="simpan">Simpan</button><button class="tbl dua kecil2" data-t="jual">Jual ${rupiah(this.jual(i[0]))}</button>` : ''; }
  gambarLbr() {
    const S = this.G.S, n = Object.values(this.gd).reduce((a, b) => a + b, 0), L = this.tab === 'gudang' ? Object.keys(this.gd) : Object.keys(PERABOT).filter((k) => PERABOT[k].kat === this.kat && !PERABOT[k].khusus), kartu = (id) => { const p = PERABOT[id], g = this.tab === 'gudang', u = this.th.get(id); return `<button class="ttp" data-t="${g ? 'taruh' : 'beli'}:${id}" ${!g && S.uang < p.harga ? 'disabled' : ''}><img data-g="${id}" alt="" ${u ? `src="${u}"` : ''}><b>${p.nama}</b><small>${g ? `Punya ${this.gd[id]}` : rupiah(p.harga)}</small><em>Nyaman +${p.n}</em></button>`; };
    this.lbr.innerHTML = `<div class="ttu"><span class="saldo">${rupiah(S.uang)}</span><div class="pil">${KATEGORI.map(([k, t]) => `<button class="${this.tab === 'toko' && this.kat === k ? 'on' : ''}" data-t="kat:${k}">${t}</button>`).join('')}<button class="${this.tab === 'gudang' ? 'on' : ''}" data-t="gudang">Gudang${n ? ` ${n}` : ''}</button></div></div><div class="ttl">${L.map(kartu).join('') || '<p class="ksg">Gudang masih kosong. Barang yang kamu simpan muncul di sini.</p>'}</div>`; this.mini = L.filter((k) => !this.th.has(k)); this.el.style.setProperty('--tth', this.lbr.offsetHeight + 'px');
  }
}
