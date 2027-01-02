// Pindah wilayah: loket tiket di bandara dan pelabuhan, adegan terbang dan berlayar, geladak kapal yang bisa dijalani, dan kedatangan.
import * as THREE from 'three';
import { DAERAH, SUMBAR, KDG, WILAYAH, INI, TAMU, SESI, catatSesi } from '../world/daerah.js';
import { nearestRoad, pointAt } from '../world/map.js';
import { save } from '../core/save.js';
import { Geo } from '../gfx/geo.js';
import { U } from '../gfx/material.js';
import { pesawat, kapal, GELADAK, ke } from '../world/angkutan.js';
import { pasangLantai } from '../world/lantai.js';
import { LAPANGAN } from '../world/wilayah.js';
import { Tokoh } from '../orang/tokoh.js';
import { V } from '../vehicles/models.js';
import { buatKend } from '../vehicles/korban.js';
import { tirai } from '../ui/tirai.js';
import { clamp, lerp, smooth, wrapPi, rupiah } from '../core/util.js';
export const HARGA = { bandara: 1300000, pelabuhan: 450000 }; // pulang-pergi
const RUTE_KD = 600000; // tiket pertama ke Kandangan, sesudah itu rutenya bebas
const TUJUAN = (j) => Object.keys(WILAYAH).filter((d) => d !== DAERAH && !WILAYAH[d].uji && (j !== 'pelabuhan' || d !== 'hss')), PI = Math.PI, SELESAI = { bandara: [7, 12, 23], pelabuhan: [9.5] }, SAMPAI = { bandara: [10.5, 19], pelabuhan: [11] };
// jalur melihat dari jendela pesawat: [x awal, z awal, arah, tinggi, sisi jendela]. Sisi 1 = kiri
const JENDELA = SUMBAR ? { x: 40, z: -2560, yaw: 0, y: 470, s: -1 } : { x: 4900, z: 1560, yaw: -PI / 2, y: 330, s: -1 };
const LAUT = SUMBAR ? { x: -6400, z: 1900, yaw: 0 } : { x: 3700, z: 6100, yaw: PI }; // tempat berlayar, jauh dari darat

// bus antarkota di Terminal Kandangan: jalur masuk dan keluar, sumbu lokal terminal [a selatan, b ke jalan]
const MASUK = [[-170, 27.6], [-90, 27.5], [-34, 27.4], [2, 27.2], [15, 24], [23.4, 15], [26, 3], [26, -9]], KELUAR = [[26, -9], [26, 5], [24.6, 18], [18, 29], [4, 33], [-34, 33.4], [-90, 33.4], [-170, 33.4]];
// tempat pemain berdiri saat dunia selesai dimuat: posisi tersimpan di wilayah ini, atau tempat tiba
export function titikMulai(G) {
  const S = G.S, w = G.world, tb = S.tiba?.j || SESI?.j;
  if (TAMU && !tb) { const l = w.LM.find((q) => q[1] === (KDG ? 'Tugu Dodol' : SUMBAR ? 'Menara Jam Gonjong' : 'Tugu Merdeka')), n = nearestRoad(l[2], l[3]), a = pointAt(n.e, clamp(n.s + (Math.random() - 0.5) * 24, 6, n.e.len - 6), -1.9, {}); return { x: a.x, z: a.z, yaw: Math.atan2(a.tx, a.tz) }; } // online di peta lain: mulai di pusat kotanya, tempat orang berkumpul
  if (!tb && S.pos && (S.pos.d || 'samudra') === DAERAH) return S.pos;
  if (KDG) { const q = w.angkutan.terminal, [x, z] = ke(q, 15, 20); return { x, z, yaw: q.yaw }; } // pelataran terminal, menghadap Jl. H.M. Yusi
  if (!tb && !SUMBAR) { const h = w.rumahku.find((q) => q.id === 'bapak'); return { x: h.jx, z: h.jz, yaw: h.yaw + PI / 2 }; }
  const q = w.angkutan[tb] || w.angkutan.bandara, [x, z] = ke(q, 4, q.j === 'bandara' ? 27 : 24); return { x, z, yaw: q.yaw };
}
export class Perjalanan {
  constructor(G) {
    this.G = G; this.on = false; this.dek = null; this.T = new Map(); document.getElementById('ui').insertAdjacentHTML('beforeend', '<div id="pjl"><s></s><u></u><p></p><button class="tbl dua kecil2">Lewati</button><i></i></div>'); this.el = document.getElementById('pjl'); this.tx = this.el.querySelector('p'); this.el.querySelector('button').addEventListener('click', () => { G.audio.klik(); this.lewati(); });
  }
  // ---- loket ----
  dekat() { const G = this.G, p = G.p; for (const q of Object.values(G.world.angkutan)) { const d = Math.hypot(q.loket.x - p.x, q.loket.z - p.z); if (d < 5.5) return q; } return null; }
  aksi(L) {
    const G = this.G; if (this.on || G.balap || G.p.crash > 0) return; if (this.dek) { if (!this.dek.akh) L.push({ t: this.dek.jam > 18.2 ? 'Tidur di kabin' : 'Istirahat di kabin sampai pagi', k: '', f: () => this.kabin() }); return; }
    if (G.p.v > 1.5 || G.kk.on && (G.kk.fase !== 'jalan' || G.kk.kerja)) return; const q = this.dekat(); if (q) L.push({ t: q.j === 'terminal' ? 'Loket bus dan pesawat' : q.j === 'bandara' ? 'Loket tiket pesawat' : 'Loket tiket kapal', k: L.length ? 'dua' : '', f: () => this.loket(q) });
  }
  gratis(d) { return !!(this.G.S.bebas?.[d] || this.G.bareng?.on); }
  halangan() {
    const G = this.G; if (G.misi) return `Order untuk ${G.misi.untuk || 'pelanggan'} belum selesai. Antar dulu, atau batalkan lewat HP. Order hanya berlaku di wilayah ini.`; if (G.balap) return 'Balapannya belum selesai.'; if (G.cerita.bawaan) return 'Masih ada titipan yang harus diantar di wilayah ini.'; if (G.usaha?.kirim) return 'Kiriman usahamu belum sampai.'; return '';
  }
  loket(q, d = null) {
    const G = this.G, S = G.S, U0 = G.ui, h = this.halangan(), L = TUJUAN(q.j), bus = q.j === 'terminal'; G.audio.klik(); if (!d) this.T.get(q.j)?.sapa(1.6);
    if (!h && !d && L.length > 1) return U0.dialog(`<h2>${q.nama}</h2><p>Mau ke mana?</p>`, [...L.map((k, i) => [k, WILAYAH[k].nama, i ? 'dua' : '']), ['batal', 'Nanti saja', 'dua']], (a) => WILAYAH[a] && setTimeout(() => this.loket(q, a), 30));
    d ||= L[0]; const T = WILAYAH[d], kd = d === 'hss', udara = q.j !== 'pelabuhan', gr = this.gratis(d), hg = kd ? RUTE_KD : HARGA[udara ? 'bandara' : 'pelabuhan'];
    const sore = !udara && S.jam < 16.4, brk = udara ? 'Sekarang' : S.jam > 17.4 ? 'Malam ini, naik sekarang' : 'Pukul 16.30', baris = [['Tujuan', T.nama], ['Turun di', udara ? T.bandara : T.pelabuhan], ...(bus || kd ? [['Rute', bus ? 'Bus ke Banjarmasin, lalu pesawat' : 'Pesawat ke Banjarmasin, lalu bus']] : []), ['Berangkat', brk], ['Lama perjalanan', bus || kd ? 'Sekitar 5 jam' : udara ? '1 jam 45 menit' : 'Semalam, tiba pagi'], ['Harga tiket', gr ? 'Gratis' : kd ? `${rupiah(hg)}, sekali saja` : `${rupiah(hg)} pulang-pergi`]];
    const ket = G.bareng?.on ? `Selama online, perjalanan gratis dan kamu tetap online di sana.${d === (S.daerah || 'samudra') ? '' : ` Selesai online, kamu kembali ke ${WILAYAH[S.daerah || 'samudra'].nama}.`}` : gr ? 'Kamu bebas bolak-balik ke sana. Sepedamu ikut.' : kd ? 'Sesudah tiket pertama ini, rute ke Kandangan gratis seterusnya. Sepedamu ikut.' : `Tiketnya sudah termasuk pulang. Sepedamu ikut. ${d === 'sumbar' ? 'Cerita di sana baru terbuka setelah Gran Fondo Nusantara.' : ''}`;
    U0.dialog(`<h2>${q.nama}</h2>${h ? `<p>${h}</p>` : `<div class="rinci2">${baris.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div><p>${ket}</p>`}`, h ? [['batal', 'Mengerti', '']] : [['ya', gr ? (bus ? 'Naik bus' : udara ? 'Naik pesawat' : 'Naik kapal') : `Beli tiket`, ''], ['batal', 'Nanti saja', 'dua']], (a) => { if (a !== 'ya' || this.halangan()) return; if (!gr && !G.bayar(hg)) return; if (kd) S.bebas = { ...S.bebas, hss: 1 }; G.kawan?.hapus(); if (sore) S.jam = 16.4; this.berangkat(q, d); });
  }
  // ---- adegan ----
  layar(t) { if (this.tl !== t) { this.tl = t; if (t) this.tx.textContent = t; this.tx.classList.toggle('on', !!t); } }
  film(mode, A) {
    const G = this.G; this.pb ||= G.pembuka; G.pembuka = this; this.on = true; G.p.aman = 1; this.akh = 0; this.mode = mode; this.A = A; this.t = 0; this.b = -1; this.el.className = 'on gelap'; this.layar(''); document.body.classList.add('sinema'); this.dens = G.traffic.dens; G.pl.visible = false; if (G.kk.on) { G.kk.langsung(); G.pl.visible = false; } G.p.v = 0; G.audio.set({}); setTimeout(() => this.on && this.el.classList.remove('gelap'), window.__uji ? 0 : 420);
  }
  badan(jenis) {
    if (this.ms?.jenis === jenis) return this.ms.m; const naik = jenis === 'pesawat-terbang'; this.ms?.m.removeFromParent(); this.ms?.m.geometry.dispose(); const g = new Geo(), m = new THREE.Mesh((jenis !== 'kapal' ? pesawat(g, { rinci: 1, roda: naik ? 0 : 1 }) : kapal(g, { rinci: 1 })).build(), this.G.mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; this.G.sc.add(m); this.ms = { jenis, m }; return m;
  }
  berangkat(q, tuju) { this.tuju = tuju; this.q = q; const udara = q.j === 'bandara', B = this.G.bareng; this.G.save(); this.ol = B?.on ? (B.umum ? { u: 1 } : { k: B.r.kode }) : null; if (this.ol) B.keluar(1); /* keluar dari ruang dulu: jam di perjalanan tidak boleh mengubah jam pemain lain */ if (q.j === 'terminal') { this.film('bus', q); return this.step(0); } if (udara) this.badan('pesawat'); else { this.badan('kapal'); this.ikat(false); } this.film(udara ? 'terbang' : 'layar', q); this.step(0); }
  // kapal yang bersandar disembunyikan selama kapal adegan dipakai
  ikat(ada) { const w = this.G.world, k = w.angkutan.pelabuhan.kapal, [i, j] = w.petakDi(k.x, k.z), c = w.isiPetak(i, j); if (!ada) { const n = c.findIndex((o) => o.t === 'bdkapal'); if (n >= 0) this.kp0 = c.splice(n, 1)[0]; } else if (this.kp0) { c.push(this.kp0); this.kp0 = null; } w.last.set(1e9, 0, 0); }
  // pesawat di landasan: jarak s dari ujung, kemudian naik
  posLandas(t, turun) {
    const q = this.G.world.angkutan.bandara, R = q.landasan, dir = q.yaw + PI / 2; let s, y = 0, pt = 0, rl = 0; if (!turun) { const tr = Math.max(0, t - 0.8); s = 5.6 * tr * tr; const u = Math.max(0, s - 250); y = u < 1 ? 0 : (u ** 1.55) * 0.012; pt = -smooth(190, 330, s) * 0.19; } else { const w = t - 3.4; s = w < 0 ? 74 * w : 74 * w - 3.9 * w * w; y = w < 0 ? 0.035 * (-s) ** 1.12 : 0; pt = w < 0 ? -0.075 : lerp(-0.075, 0, smooth(0.25, 1.5, w)); } // roda utama dulu, hidung menyusul
    const a = turun ? R.a0 + 75 + s : R.a0 + 30 + s, [x, z] = ke(q, a, R.b); return { x, z, y: q.y + 0.03 + y, yaw: wrapPi(dir), pt, rl, s, tinggi: y };
  }
  // bus: kurva halus lewat titik-titik jalur, mulai dan berhenti perlahan
  langkahBus(t) {
    const q = this.q, kel = this.mode === 'bus', SL = kel ? 9.5 : 11, b = t < SL ? 0 : -1; if (b < 0) return this.selesai(); if (this.b < 0) { this.b = 0; this.ms?.m.removeFromParent(); const m = buatKend(V.busmini, [0.16, 0.48, 0.66], this.G.mat).mesh; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; this.G.sc.add(m); this.ms = { jenis: 'bus', m }; this.jl = new THREE.CatmullRomCurve3((kel ? KELUAR : MASUK).map(([a, c]) => { const [x, z] = ke(q, a, c); return new THREE.Vector3(x, 0, z); })); this.jl.arcLengthDivisions = 400; this.G.terr.update(q.x, q.z, 9); this.G.sky.set(this.G.S.jam); }
    const L = this.jl.getLength(), w = kel ? Math.max(0, t - 1.3) : 9.4 - Math.min(t, 9.4), s = Math.min(L * 0.999, kel ? 1.15 * w * w : 1.15 * w * w + w * 2 * smooth(0, 1, w)), k = kel ? s / L : 1 - s / L, p = this.jl.getPointAt(clamp(k)), a = this.jl.getTangentAt(clamp(k)), n = nearestRoad(p.x, p.z), y = n.e && n.edge < 0.4 ? n.y + 0.02 : q.y - 0.15; this.P = { x: p.x, z: p.z, y: (this.yB = this.yB === undefined || t < 0.05 ? y : lerp(this.yB, y, 0.12)), yaw: Math.atan2(a.x, a.z), pt: 0, rl: Math.sin(t * 9) * 0.0025 }; this.taruh(this.P); this.u = t; this.G.audio.gemuruh(0.1, 150); if (!kel && t > 9.6 && !this.rmB) { this.rmB = 1; this.G.audio.dug(0.25); }
    this.layar(kel ? (t > 1 ? (this.tuju === 'samudra' || this.tuju === 'sumbar' ? `Bus ke Banjarmasin, lalu terbang ke ${WILAYAH[this.tuju].nama}` : '') : '') : t > 0.8 && t < 9.5 ? 'Tiga jam dari Banjarmasin, akhirnya sampai di Kandangan.' : ''); const c = this.G.cam.position; this.G.p.x = c.x; this.G.p.z = c.z; this.G.p.v = 0;
  }
  taruh(P) { const m = this.ms.m; m.position.set(P.x, P.y, P.z); m.rotation.set(P.pt || 0, P.yaw, P.rl || 0); m.updateMatrixWorld(); }
  step(dt) {
    const G = this.G; if (!this.on) return; if (this.mode === 'bus' || this.mode === 'tibaB') { if (!this.akh) this.langkahBus(this.t += dt); return; } const t0 = this.t, t = (this.t += dt), S = this.mode === 'terbang' ? SELESAI.bandara : this.mode === 'tibaU' ? SAMPAI.bandara : this.mode === 'layar' ? SELESAI.pelabuhan : SAMPAI.pelabuhan, b = S.findIndex((x) => t < x); if (b < 0) return this.selesai(); const mulai = b !== this.b; this.b = b; const u = t - (S[b - 1] || 0); this.u = u;
    if (this.mode === 'terbang' || this.mode === 'tibaU') {
      const udara = this.mode === 'terbang' ? b === 2 : b === 0; if (mulai) this.badan(udara ? 'pesawat-terbang' : 'pesawat'); if (!udara) { const P = (this.P = this.posLandas(this.mode === 'terbang' ? t : u, this.mode === 'tibaU')); this.taruh(P); } else { const J = JENDELA, v = 62, tj = (this.mode === 'terbang' ? 3 : 0) + u, P = (this.P = { x: J.x + Math.sin(J.yaw) * v * tj, z: J.z + Math.cos(J.yaw) * v * tj, y: J.y + Math.sin(u * 0.7) * 1.5, yaw: J.yaw, pt: -0.02, rl: -J.s * (0.10 + 0.03 * Math.sin(u * 0.5)) }); this.taruh(P); }
      if (mulai) { this.el.classList.toggle('kaca', udara); G.terr.update(this.P.x, this.P.z, udara ? 60 : 9); G.sky.set(G.S.jam); } const kc = this.mode === 'tibaU' && b === 1; G.audio.gemuruh(udara ? 0.16 : 0.10 + 0.30 * smooth(0.4, 2.6, t) * (kc ? smooth(9, 3, u) : 1), udara ? 420 : kc ? 700 : 500 + 900 * smooth(0.5, 4, t)); if (kc && t0 - S[0] < 3.4 && u >= 3.4) G.audio.dug(0.5);
      this.layar(this.mode === 'terbang' ? (b === 0 && u > 1 ? `Lepas landas dari ${INI.bandara}` : b === 2 && u > 1.2 && u < 9 ? `Tujuan berikutnya: ${WILAYAH[this.tuju].nama}` : '') : b === 0 && u > 1 && u < 9 ? (SUMBAR ? 'Di bawah sana Danau Talago dan jalan berkelok menuju tepinya.' : 'Kota Samudra sudah terlihat dari jendela.') : b === 1 && u > 0.6 && u < 6 ? `Mendarat di ${INI.bandara}` : '');
    } else {
      const k = G.world.angkutan.pelabuhan.kapal, maju = this.mode === 'layar' ? 0.42 * Math.max(0, u - 1.4) ** 2 : 0, jauh = this.mode === 'tibaL' ? 78 * (1 - smooth(0, 9.6, u)) ** 1.3 : 0, a = this.mode === 'layar' ? maju : -jauh, geser = this.mode === 'layar' ? smooth(0.6, 5, u) * 5 : 5 * (1 - smooth(5, 10, u)), sx = Math.sin(k.yaw), cz = Math.cos(k.yaw), L = this.G.world.angkutan.pelabuhan, nx = -Math.sin(L.yaw), nz = -Math.cos(L.yaw); this.P = { x: k.x + sx * a + nx * geser, z: k.z + cz * a + nz * geser, y: 0.35 + Math.sin(t * 0.9) * 0.05, yaw: k.yaw, pt: Math.sin(t * 0.7) * 0.004, rl: Math.sin(t * 0.55) * 0.012 }; this.taruh(this.P);
      if (mulai) { G.terr.update(k.x, k.z, 9); G.sky.set(G.S.jam); this.kabutLaju(0); } G.audio.gemuruh(0.13, 170); if (t0 < 1 && t >= 1) this.stom(); this.layar(this.mode === 'layar' ? (u > 1.2 ? `Kapal meninggalkan ${INI.pelabuhan}` : '') : u > 1 && u < 9 ? `Pagi di ${INI.pelabuhan}` : '');
    }
    const c = G.cam.position; G.p.x = c.x; G.p.z = c.z; G.p.v = 0;
  }
  stom() { const A = this.G.audio; if (!A.c) return; for (const [f, v] of [[98, 0.2], [147, 0.13], [196, 0.07]]) { A.blip(f, 2.6, v, 'sawtooth', f * 0.985); A.blip(f, 1.7, v * 0.9, 'sawtooth', f * 0.985, 3.1); } }
  kamera(dt, c) {
    const G = this.G, P = this.P, u = this.u || 0, b = this.b, pot = G.pot; if (!P) return; const m = this.ms.m, lk = (x, y, z) => m.localToWorld(_v.set(x, y, z)); let fov = pot ? 62 : 44;
    if (this.ms.jenis === 'bus') { const [x, z] = ke(this.q, 15, 19.4), l = Math.hypot(P.x - x, P.z - z); c.position.set(x, this.q.y + 1.9, z); c.up.set(0, 1, 0); c.lookAt(P.x, P.y + 1.5, P.z); fov = pot ? lerp(74, 44, smooth(12, 90, l)) : lerp(56, 26, smooth(12, 90, l)); }
    else if (this.mode === 'terbang' && b === 0) { const [x, z] = ke(G.world.angkutan.bandara, 30, -98); c.position.set(x, G.terr.h(x, z) + 1.9, z); c.up.set(0, 1, 0); c.lookAt(P.x, P.y + 3.4, P.z); fov = pot ? 58 : lerp(46, 34, smooth(0, 5, u)); }
    else if (this.mode === 'terbang' && b === 1) { const q = lk(lerp(26, 20, u / 5), 7.5, -34); c.position.copy(q); c.position.y = Math.max(c.position.y, G.terr.h(q.x, q.z) + 2.4); c.lookAt(P.x, P.y + 4, P.z); fov = pot ? 66 : 50; }
    else if (this.mode === 'terbang' || this.mode === 'tibaU' && b === 0) { const s = JENDELA.s, q = lk(s * 1.62, 4.2, 8.2).clone(), l = lk(s * 13, lerp(-3.0, -1.6, Math.sin(u * 0.25)), 5.4); c.position.copy(q); c.lookAt(l); fov = pot ? 76 : 58; }
    else if (this.mode === 'tibaU') { const B = G.world.angkutan.bandara, R = B.landasan, [x, z] = ke(B, -20, -98); void R; c.position.set(x, G.terr.h(x, z) + 1.7, z); c.lookAt(P.x, P.y + 3, P.z); fov = pot ? lerp(40, 58, smooth(1.5, 6, u)) : lerp(22, 44, smooth(1.5, 6, u)); }
    else { const q = G.world.angkutan.pelabuhan, l = this.mode === 'layar', f = smooth(0, 9, u), B0 = LAPANGAN.pelabuhan, [x, z] = ke(q, l ? lerp(-34, -44, f) : lerp(-52, -40, f), (B0.bk ?? B0.b0) - (l ? 6 : 14)); c.position.set(x, Math.max(G.terr.h(x, z), 0.4) + lerp(l ? 3.2 : 5.5, l ? 6 : 3.4, f), z); c.lookAt(P.x, 6.5, P.z); fov = pot ? 74 : 52; }
    c.fov = fov; c.near = 0.1; c.updateProjectionMatrix();
  }
  lewati() { if (!this.on || this.akh) return; if (this.mode === 'terbang') return this.selesai(); this.selesai(); }
  // akhir satu adegan
  selesai() {
    if (this.akh) return; this.akh = 1; const G = this.G; this.el.classList.add('gelap'); const j = this.q?.j; setTimeout(() => {
      G.audio.gemuruh(0); this.el.classList.remove('kaca'); if (this.mode === 'bus') return this.muat('bandara', wrapJam(G.S.jam + 5)); if (this.mode === 'terbang') return this.muat('bandara', wrapJam(G.S.jam + (this.tuju === 'hss' ? 5 : 2.25))); if (this.mode === 'layar') return this.geladak(); this.bubar(); void j;
    }, window.__uji ? 0 : 430);
  }
  bubar() { // kembali ke permainan biasa
    const G = this.G; if (this.pb) G.pembuka = this.pb; this.pb = null; this.on = false; this.akh = 0; this.ms?.m.removeFromParent(); this.ms?.m.geometry.dispose(); this.ms = null; if (this.kp0) this.ikat(true); G.traffic.dens = this.dens ?? 1; document.body.classList.remove('sinema'); this.el.className = ''; this.layar(''); G.cam.up.set(0, 1, 0); G.pl.visible = true; G.p.aman = 0; const m = titikMulai(G); G.p.reset(m.x, m.z, m.yaw); G.ck.snap = 1; G.terr.update(m.x, m.z, 9); G.dkX = undefined; U.uAl.value.set(0, 0); G.S.tiba = null; if (SESI) SESI.j = ''; G.save();
    if (this.sapaT) { G.toast(this.sapaT, 'ok', 5600); this.sapaT = ''; } G.hud.resize();
  }
  // ---- geladak: berjalan-jalan sementara kapal berlayar ----
  geladak() {
    const G = this.G, L = LAUT; G.pembuka = this.pb; this.pb = null; this.on = false; this.akh = 0; document.body.classList.remove('sinema'); this.el.className = 'on gelap'; this.layar(''); G.traffic.dens = 0; G.traffic.clear(); const q = { x: L.x, z: L.z, yaw: L.yaw, y: 0.35 }, X = (a, b) => ke(q, a, b), W = G.world, y = q.y + GELADAK.y; this.taruh({ ...q });
    const hit = (a, b, hw, hd, h = 3, k = 'pagar') => { const [x, z] = X(a, b); return W.hit(x, z, hw, hd, q.yaw, h, k); }, K = [], { z0, z1, hw } = GELADAK, zc = (z0 + z1) / 2, hd = (z1 - z0) / 2 + 2.6; for (const s of [-1, 1]) K.push(hit(s * 6.72, zc, 0.16, hd)); K.push(hit(0, -33.75, 6.8, 0.16), hit(0, 9.55, 6.8, 0.2, 5, 'bangunan'), hit(0, -26.8, 1.75, 2.5, 6, 'bangunan')); for (const s of [-1, 1]) for (const b of [-15, -9, -3, 3]) K.push(hit(s * 5.2, b, 0.36, 0.98, 0.9)); for (const x of [-3.6, 3.6]) for (const b of [-20, -13, -6, 1, 8]) K.push(hit(x, b, 0.1, 0.1));
    const [lx, lz] = X(0, zc), lt = pasangLantai({ x: lx, z: lz, yaw: q.yaw, hw: hw + 0.35, hd: hd + 0.1, y }); const bt = Math.cos(q.yaw) > 0 ? -1 : 1, [px, pz] = X(bt * 2.6, -5.2), [bx, bz] = X(-bt * 2.4, 7.4); G.pl.visible = true; G.p.x = px; G.p.z = pz; G.p.y = G.p.gy = y; G.kk.muncul({ x: px, z: pz, yaw: -PI / 2, park: { x: bx, z: bz, yaw: q.yaw + PI / 2 } }); G.kk.cy = -PI / 2 + 0.25; G.kk.cp = 0.1; // menghadap barat, tempat matahari terbenam G.ck.snap = 1;
    this.dek = { q, K, lt, jam: Math.max(16.7, G.S.jam), t: 0, org: ORANG.map(([o, a, b, w]) => { const [x, z] = X(a, b), t = new Tokoh(G, { org: o, x, z, yaw: q.yaw + w }); return t; }) }; G.S.jam = this.dek.jam; G.sky.set(G.S.jam); G.sky.cuaca.atur('cerah'); G.terr.update(q.x, q.z, 9); this.kabutLaju(7.5); this.busaPasang(q); G.hud.resize(); G.dkX = undefined; setTimeout(() => { this.el.className = ''; G.toast('Kapal sudah di laut lepas. Berjalanlah di geladak, sebentar lagi matahari terbenam.', 'ok', 6500); }, window.__uji ? 0 : 500);
  }
  // laut bergerak mundur di bawah kapal yang diam: arah aliran = kebalikan haluan
  kabutLaju(v) { this.laju = v; }
  busaPasang(q) { // buih di haluan, sisi, dan buritan
    const uT = { t: U.uTime, nz: U.uNoise }, m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uT, { ch: (this.uCh = { value: 1 }) }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vL=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float t,ch; uniform sampler2D nz; varying vec3 vL;').replace('#include <map_fragment>', 'float a=abs(vL.x), z=vL.z, bk=max(0.0,-38.0-z), w=z>-38.0?6.6*smoothstep(46.0,28.0,z)+0.5:6.0+bk*0.16; float n=texture2D(nz,vec2(vL.x*0.06,(z+t*7.5)*0.045)).r*0.6+texture2D(nz,vec2(vL.x*0.17,(z+t*7.5)*0.11)).g*0.5; float tepi=z>-38.0?smoothstep(w+2.6,w+0.2,a)*smoothstep(w-1.6,w-0.4,a)*smoothstep(47.0,36.0,z):(0.35+0.65*smoothstep(w-4.0,w,a))*smoothstep(w+1.5,w-0.5,a)*exp(-bk*0.016); diffuseColor.rgb=vec3(0.86,0.92,0.94)*ch; diffuseColor.a=smoothstep(0.38,0.72,n+tepi*0.42)*tepi*0.85;'); }; const g = new THREE.PlaneGeometry(64, 200, 1, 1).rotateX(-PI / 2).translate(0, 0, -52), o = new THREE.Mesh(g, m); o.position.set(q.x, 0.47, q.z); o.rotation.y = q.yaw; o.renderOrder = 5; o.frustumCulled = false; this.G.sc.add(o); this.busa = o;
  }
  lanjut(dt) { // tiap langkah, dipanggil dari putaran utama
    const G = this.G; if (this.dek) { const D = this.dek, h = dt; D.t += h; D.jam += h * (D.jam < 17.4 ? 0.022 : D.jam < 18.6 ? 0.0165 : 0.03) * (D.jam > 20 ? 0 : 1); G.S.jam = D.jam; if ((D.sT = (D.sT || 0) - h) <= 0) { D.sT = 0.2; G.sky.set(D.jam); } const y = 0.35 + Math.sin(D.t * 0.8) * 0.045; this.ms.m.position.y = y; D.lt.y = y + GELADAK.y; this.busa.position.y = y + 0.12; if (this.uCh) this.uCh.value = lerp(1, 0.12, smooth(17.4, 18.7, D.jam)); const v = this.laju; U.uAl.value.x += Math.sin(D.q.yaw) * v * h; U.uAl.value.y += Math.cos(D.q.yaw) * v * h; for (const o of D.org) { o.step(h); if (o.d < 3 && !o.wv) { o.wv = 1; o.sapa(1.8); } } G.audio.gemuruh(0.05, 150); if (D.jam > 18.05 && !D.k1) { D.k1 = 1; G.toast('Matahari sudah turun. Kabin di belakang anjungan selalu terbuka kalau mengantuk.', '', 5200); } return; }
    for (const q of Object.values(G.world.angkutan)) { const d = Math.hypot(q.petugas.x - G.p.x, q.petugas.z - G.p.z); let t = this.T.get(q.j); if (d < 60 && !t) this.T.set(q.j, (t = new Tokoh(G, { org: PETUGAS[q.j], x: q.petugas.x, z: q.petugas.z, yaw: q.petugas.yaw }))); if (!t) continue; if (d > 95) { t.hapus(); this.T.delete(q.j); continue; } t.step(dt); if (t.d < 6 && !t.wv) { t.wv = 1; t.sapa(1.8); } if (t.d > 25) t.wv = 0; }
  }
  kabin() { const D = this.dek, G = this.G; if (!D || D.akh) return; D.akh = 1; G.S.energi = 1; tirai('Kapal berlayar semalaman…', () => this.muat('kapal', 6.1), 1200); }
  // simpan tujuan lalu muat dunia wilayah lain
  muat(j, jam) {
    const G = this.G, S = G.S, ol = this.ol; this.pindahKan = 1; if (jam < S.jam) S.hari = (S.hari || 0) + 1; const T = { j: this.tuju === 'hss' ? 'terminal' : j === 'bandara' ? 'bandara' : 'pelabuhan' };
    if (ol) { S.jam = jam; catatSesi(this.tuju === (S.daerah || 'samudra') ? null : this.tuju, { ...ol, ...T }); G.save(); } else { S.jam = jam; S.pos = null; S.tiba = T; S.daerah = this.tuju; save(S); }
    this.el.className = 'on gelap'; this.layar(''); document.getElementById('muat')?.classList.remove('off'); if (window.__uji === 2) return void (window.__pindah = { ...T, ke: this.tuju }); setTimeout(() => location.reload(), 60);
  }
  // baru tiba di wilayah ini: adegan mendarat atau merapat
  tiba() {
    const G = this.G, S = G.S, T = S.tiba || (SESI?.j && { j: SESI.j }); if (!T || !G.world.angkutan[T.j]) return false; this.q = G.world.angkutan[T.j]; this.sapaT = KDG ? (S.kenalKD ? 'Selamat datang kembali di Kandangan.' : 'Selamat datang di Kandangan, Hulu Sungai Selatan! Buka Peta untuk melihat tempat-tempatnya.') : SUMBAR ? (S.kenalSB ? 'Selamat datang kembali di Sumatera Barat.' : 'Selamat datang di Sumatera Barat! Buka Peta untuk melihat tempat-tempatnya.') : 'Kembali di Pulau Samudra.'; if (KDG) { S.kenalKD = 1; this.film('tibaB', this.q); this.step(0); return true; } if (SUMBAR) { S.kenalSB = 1; } const udara = T.j === 'bandara'; this.badan(udara ? 'pesawat' : 'kapal'); if (!udara) this.ikat(false); this.film(udara ? 'tibaU' : 'tibaL', this.q); this.step(0); return true;
  }
}
const _v = new THREE.Vector3(), wrapJam = (j) => (j >= 24 ? j - 24 : j);
const PETUGAS = { terminal: ['pria', ['badan', 'rambut'], { baju: '#2f6a8a', celana: '#22262c', kulit: 'sawo' }], bandara: ['mbak', ['badan', 'hijab'], { baju: '#1f3f6e', celana: '#1c2436', kepala: '#c8a040' }], pelabuhan: ['pria', ['badan', 'rambut'], { baju: '#f2f2ee', celana: '#1c2c44', kulit: 'sawo' }] };
const ORANG = [[['ibu', ['badan', 'hijab'], { baju: '#8a4a6a', kepala: '#e8d8c0', celana: '#3a3440' }], -5.9, -5.5, -PI / 2], [['pria', ['badan', 'rambut'], { baju: '#3a7a6a', celana: '#2c3038', kulit: 'sawo' }], -5.9, -6.9, -PI / 2 + 0.3], [['bapak', ['badan', 'rambut'], { baju: '#d8d0b8', celana: '#4a4640', kulit: 'gelap' }], 5.9, -12, PI / 2], [['mbak', ['badan', 'hijab'], { baju: '#d8a040', kepala: '#4a5a7a', celana: '#2c3040' }], 1.2, -31.5, PI - 0.2]];
