// Kejadian acak di jalan: pesepeda bocor ban, dompet jatuh, nenek mau menyeberang, dan tantangan sprint. Yang lain ada di kejadian.js.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { V } from '../vehicles/models.js';
import { Bocor } from './ban.js';
import { Mogok, pilihMogok, KASUS } from './mogok.js';
import { KEJADIAN } from './kejadian.js';
import { Kecelakaan } from './kecelakaan.js';
import { nodes, nearestRoad, pointAt, region } from '../world/map.js';
import { rgb } from '../gfx/geo.js';
import { clamp, rupiah, lerp } from '../core/util.js';
KEJADIAN.celaka = Kecelakaan;
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)], ORG = ['Bu Haji', 'Pak Darmo', 'Mbak Lestari', 'Mas Yanto', 'Pak Guru', 'Bude Yem'], tP = {};
export class Acak {
  constructor(G) { this.G = G; this.e = null; this.t = 70; this.akhir = ''; this.ri = []; this.sisa = []; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f6c21a'; x.beginPath(); x.arc(48, 42, 34, 0, 7); x.fill(); x.beginPath(); x.moveTo(36, 70); x.lineTo(60, 70); x.lineTo(48, 92); x.fill(); x.fillStyle = '#20190a'; x.font = '700 54px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 48, 44); this.tk = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: true, transparent: true })); this.tk.scale.set(0.62, 0.62, 1); this.tk.visible = false; G.sc.add(this.tk); this.g = new THREE.Group(); G.sc.add(this.g); }
  get parkir() { const b = this.e?.bc; return b && b.f !== 'pergi' ? b : null; }
  bersih() { const e = this.e; if (!e) return; if (e.k) { this.e = null; e.k.lepasArah(); e.k.tutup(); } if (e.bc && e.bc.f !== 'pergi') { if (this.G.kk.tj || this.G.kk.kerja) { this.G.kk.tj = this.G.kk.kerja = null; } e.bc.hapus(); } e.bc?.alat(false); for (const p of e.org || []) { p.acak = 0; p.klp = p.ke = p.hd2 = null; p.dekat = 0; if (V[p.t].giat || V[p.t].animal) continue; p.jd = 'jalan'; p.tm = 12; p.sd = Math.sign(p.o) || 1; p.base = Math.max(Math.abs(p.o), p.e.t.hw + 0.8); } for (const m of [...this.g.children]) { this.g.remove(m); m.traverse((q) => q.geometry?.dispose()); } this.tk.visible = false; this.e = null; this.t = 65 + R() * 75; }
  mesh(geo, x, y, z, yaw, roll = 0) { const m = new THREE.Mesh(geo, this.G.mat); m.position.set(x, y, z); m.rotation.set(0, yaw, roll, 'YXZ'); m.castShadow = m.receiveShadow = true; this.g.add(m); return m; }
  // warga khusus: berdiri menunggu di tepi jalan
  orang(t, e, s, sd, o, tint) { const p = { t, e, s, sd, base: o, o: sd * o, dir: 1, v: V[t].v, tint: rgb(tint), ph: 0, jd: 'acak', tm: 999, vs: 0, vo: 0, x: 0, z: 0, y: 0, yaw: 0, tw: 0.5, cl: 0, cw: 0.97, acak: 1 }; const q = pointAt(e, s, p.o, tP); p.x = q.x; p.z = q.z; p.y = q.y; this.G.traffic.pj.list.push(p); return p; }
  // titik di tepi jalan, 90-170 m di depan arah gerak pemain
  tempat(min = 90) { const p = this.G.p, r = nearestRoad(p.x, p.z); if (!r.e || r.edge > 6 || r.e.t.id > 3 || r.e.t.layang) return null; const e = r.e, q = pointAt(e, clamp(r.s, 1, e.len - 1), 0, tP), dir = q.tx * Math.sin(p.yaw) + q.tz * Math.cos(p.yaw) >= 0 ? 1 : -1, s = r.s + dir * (min + R() * 70); if (s < 16 || s > e.len - 16) return null; return { e, s, dir, sd: -dir }; }
  mulai(j) {
    const G = this.G, bc = j === 'ban' || j === 'mogok', T = this.tempat(bc ? 66 : 90); if (!T) return false; this.ri = [j, ...this.ri].slice(0, 6); if (KEJADIAN[j]) { const E = this.e = { j, ...T, t: 0, f: 'tunggu', org: [] }; this.akhir = j; try { E.k = new KEJADIAN[j](this, T); if (E.k.mulai()) return true; } catch (e) { console.error('kejadian', j, e); } this.bersih(); return false; } const { e, s, sd } = T, hw = e.t.hw, kota = region(pointAt(e, s, 0, tP).x, tP.z).kota > 0.5, tepi = hw + (kota ? 1.1 : 0.9), y = (x, z) => G.kk.tanah(x, z); this.akhir = j; const E = this.e = { j, e, s, sd, t: 0, f: 'tunggu' };
    if (bc) { const K = j === 'mogok' ? pilihMogok(G.traffic, e, this.rk) : null, o = j === 'ban' || K ? this.lapang(T, hw + (kota ? 0.95 : 0.6), K) : 0; if (!o) { this.e = null; return false; } E.bc = K ? new Mogok(G, T, o, K) : new Bocor(G, T, o); if (K) this.rk = [K.j, ...(this.rk || [])].slice(0, 2); G.toast(K ? KASUS[K.j].kb : 'Ada pesepeda berhenti di depan. Bannya bocor.', '', 4200); }
    else if (j === 'nenek') { E.org = [this.orang('orang7', e, s, sd, hw + 0.5, '#8a6ab0')]; G.toast('Seorang nenek ingin menyeberang di depan.', '', 4200); }
    else if (j === 'dompet') { const q = pointAt(e, s, sd * (hw - 0.5), {}); E.x = q.x; E.z = q.z; const yy = y(q.x, q.z); this.mesh(new Geo().s('kulit', 0x6a3a20, 0.6).box(0, 0, 0, 0.21, 0.035, 0.13, 0.2).push(0.02, 0.035, 0.01, 0.12).box(0, 0, 0, 0.2, 0.016, 0.125, 0.2).pop().s('white', 0x4a9a5a, 0.8).box(0.1, 0.02, 0.02, 0.1, 0.004, 0.06).build(), q.x, yy + 0.02, q.z, R() * 6, 0); E.y = yy; }
    return true;
  }
  // jarak dari tengah jalan yang kosong dan rata untuk sepeda, pemiliknya, dan penolongnya. Kerusakan di sisi rantai butuh tempat di antara sepeda dan aspal
  lapang(T, o0, K) {
    const G = this.G, { e, s, sd, dir } = T, ty = (a, o) => { const q = pointAt(e, clamp(s + a * dir, 0.5, e.len - 0.5), sd * o, {}); return { q, y: G.kk.tanah(q.x, q.z) }; }, bebas = (a, o) => { const { q } = ty(a, o); return !G.world.near(q.x, q.z).some((b) => (b.h || 3) > 0.3 && Math.abs((q.x - b.x) * b.c - (q.z - b.z) * b.s) < b.hw + 0.5 && Math.abs((q.x - b.x) * b.s + (q.z - b.z) * b.c) < b.hd + 0.5); };
    for (const t of K && /^(gir|lepas|rantai)$/.test(K.j) ? [0.55, 0.75, 0.4, 0.95, 0.25] : [0, 0.25, 0.5]) { const o = o0 + t; if (![-1.6, -0.7, 0.2, 0.9].every((a) => bebas(a, o + 0.45))) continue; if (K) { const y0 = ty(0, o).y; if (![[-0.5, -0.56], [0.5, -0.56], [0, 0.47], [-0.9, 0], [0.9, 0]].every(([a, x]) => Math.abs(ty(a, o + x).y - y0) < 0.09)) continue; } return o; }
    return 0;
  }
  // ---- tiap langkah ----
  step(dt) {
    const G = this.G, p = G.p, E = this.e; if (this.sisa.length) this.sisa = this.sisa.filter((q) => { if (Math.hypot(q.x - p.x, q.z - p.z) < 150) return true; q.m.removeFromParent(); q.m.geometry.dispose(); return false; }); if (!E) { if (G.kawan.ada || G.traffic.asal || G.balap || G.p.crash > 0 || G.misi || G.mampir || G.kk.on || G.ponsel.on || G.ponsel.tw || (this.t -= dt) > 0) return; this.t = 9; if (p.v < 2) return; const L = ['ban', 'mogok', 'mogok', 'dompet', 'nenek', 'adu', 'celaka', ...Object.keys(KEJADIAN)].filter((j) => !(j === 'mogok' ? this.ri.slice(0, 3) : this.ri).includes(j) && !(j === 'nenek' && G.traffic.malam) && (!KEJADIAN[j] || KEJADIAN[j].bisa(G))), j = acak(L); if (j === 'adu') { this.ri = [j, ...this.ri].slice(0, 6); this.adu(); } else if (!this.mulai(j)) this.t = 5; return; }
    E.t += dt; if (E.k) { if (G.traffic.asal || G.balap) return this.bersih(); E.d = 0; E.k.t += dt; E.k.step(dt); return; } const o = E.org?.[0] || E.bc?.o, x = o ? o.x : E.x, z = o ? o.z : E.z, d = Math.hypot(x - p.x, z - p.z); E.d = d; this.tk.visible = E.f === 'tunggu' || (E.f === 'jalan' && E.j === 'nenek'); this.tk.position.set(x, (o ? o.y + 1.95 : E.y + 0.7) + Math.sin(G.now * 3) * 0.05, z); if (E.bc) return this.ban(dt, d); if (o) { o.dekat = d < 7; o.hd2 = d < 14 ? Math.atan2(p.x - o.x, p.z - o.z) : null; if (o.korban || !G.traffic.pj.list.includes(o)) return this.bersih(); }
    if (E.j === 'nenek' && E.f === 'jalan') { if (o.jd === 'jalan') { E.f = 'beres'; if (d < 16) { const n = 15000 + 1000 * G.S.lv; G.S.stat.bantu = (G.S.stat.bantu || 0) + 1; G.uang(n); G.xp(60); G.toast(`"Terima kasih, Nak. Ini buat jajan." +${rupiah(n)}`, 'ok', 4600); } else G.toast('Nenek sudah sampai di seberang.', 'ok'); this.bersih(); return; } }
    if (E.f === 'balik') { if (Math.hypot(E.ke.x - p.x, E.ke.z - p.z) < 6.5 && p.v < 2.4) { const n = 45000 + 2500 * G.S.lv; G.S.stat.bantu = (G.S.stat.bantu || 0) + 1; G.uang(n); G.xp(120); G.navi = null; G.setTujuan(null); G.ponsel.pesan(E.nm, 'Alhamdulillah dompet saya kembali utuh. Terima kasih banyak ya!'); G.toast(`${E.nm} senang sekali. Imbalan +${rupiah(n)}`, 'ok', 4600); this.bersih(); } else if (!G.navi && !G.mampir && Math.hypot(E.ke.x - p.x, E.ke.z - p.z) > 60) this.bersih(); return; }
    if (d > 260 || (E.t > 200 && d > 40)) this.bersih();
  }
  // pesepeda bocor ban
  ban(dt, d) {
    const G = this.G, p = G.p, E = this.e, B = E.bc; if (!B.hidup) return this.bersih(); if (E.f === 'kerja' && B.f === 'tunggu') E.f = 'tunggu'; B.step(dt, d); if (B.f === 'pergi') return this.bersih();
    if (!G.kk.on && p.v > 1.6 && p.crash <= 0) { const a = Math.hypot(B.x - p.x, B.z - p.z); if (a < 1.5 || d < 0.75) { B.lepas(); this.bersih(); return; } } if (B.f === 'tunggu' && E.t > 200 && d > 40) this.bersih();
  }
  // tombol kontekstual
  aksi(L) {
    const G = this.G, E = this.e, p = G.p; if (!E || E.d === undefined) return; if (E.k) return E.k.aksi(L); const kk = E.bc && (KASUS[E.bc.j] || { m: 'Bantu tambal ban', n: 1 }); if (E.bc && E.f === 'tunggu' && E.d < 7.5 && p.v < 1.6) L.push(G.kk.on ? { t: kk.m, f: () => { E.f = 'kerja'; E.bc.bantu((q, rapi) => { const n = Math.round((12000 + 1500 * G.S.lv) * kk.n * (rapi ? 1.5 : 1) / 500) * 500; E.f = 'beres'; G.S.stat.bantu = (G.S.stat.bantu || 0) + 1; G.uang(n); G.xp(Math.round(70 * kk.n)); G.toast(rapi ? `"Rapi sekali, kayak di bengkel!" +${rupiah(n)}` : `"Wah, makasih banyak!" +${rupiah(n)}`, 'ok', 4200); }); } } : { t: 'Turun untuk membantu', f: () => G.turunSepeda() });
    if (E.j === 'nenek' && E.f === 'tunggu' && E.d < 7.5 && p.v < 1.6) L.push({ t: 'Bantu nenek menyeberang', f: () => { const o = E.org[0]; E.f = 'jalan'; o.jd = 'seberang'; o.arah = -o.sd; o.v = 0.62; G.toast(G.kk.on ? 'Temani nenek sampai ke seberang.' : 'Kendaraan berhenti. Awasi sampai nenek sampai di seberang.', 'ok', 3600); } });
    if (E.j === 'dompet' && E.f === 'tunggu' && E.d < 3.2 && p.v < 3) L.push({ t: 'Ambil dompet', f: () => this.dompet() });
  }
  dompet() {
    const G = this.G, E = this.e, isi = Math.round(6 + R() * 10) * 10000, nm = acak(ORG); this.tk.visible = false; for (const m of [...this.g.children]) { this.g.remove(m); m.geometry.dispose(); } E.f = 'pilih'; E.nm = nm; const H = G.jobs.rumah.filter((h) => { const d = Math.hypot(h.x - G.p.x, h.z - G.p.z); return d > 220 && d < 900; }), h = H.length ? acak(H) : null;
    G.pause(true); G.ui.dialog(`<h2>Dompet jatuh</h2><p>Isinya KTP atas nama ${nm}${h ? ', alamat ' + h.area : ''}, dan uang ${rupiah(isi)}.</p>`, [['balik', 'Kembalikan'], ['ambil', 'Ambil uangnya', 'dua']], (a) => { G.pause(false); G.S.plh = { ...G.S.plh, dompet: a === 'ambil' ? 'ambil' : 'balik' }; if (a === 'ambil' || !h) { if (a === 'ambil') { G.uang(isi); G.S.karma = 3; G.save(); G.toast('Uangnya masuk saku. Kabar cepat menyebar, pelanggan jadi enggan memberi tip.', '', 5200); } this.bersih(); return; } E.f = 'balik'; E.ke = h; G.navigasi({ nama: 'Rumah ' + nm, x: h.x, z: h.z }); });
  }
  // lintasan lurus di depan pemain untuk adu sprint, minimal 450 m
  lintasan(p) { if (this.G.kk.on) p = this.G.kk.park; const r = nearestRoad(p.x, p.z); if (!r.e || r.edge > 5 || r.e.t.id > 2 || r.e.t.layang) return null; const q = pointAt(r.e, clamp(r.s, 1, r.e.len - 1), 0, {}), yaw = p.yaw; let hasil = null; for (const arah of [0, 1]) { let e = r.e, rev = (q.tx * Math.sin(yaw) + q.tz * Math.cos(yaw) < 0) !== !!arah, L = rev ? r.s : e.len - r.s; const K = [{ e, rev }], sudah = new Set([e]); while (L < 800) { const n = nodes[rev ? e.a : e.b], i = rev ? 0 : e.n, dx = e.tx[i] * (rev ? -1 : 1), dz = e.tz[i] * (rev ? -1 : 1); let b = null, bd = 0.1; for (const f of n.edges) { if (sudah.has(f) || f.t.id > 2 || f.t.layang) continue; const rv = f.b === n.id, k = rv ? f.n : 0, c = (f.tx[k] * dx + f.tz[k] * dz) * (rv ? -1 : 1); if (c > bd) { bd = c; b = { e: f, rev: rv }; } } if (!b) break; K.push(b); sudah.add(b.e); e = b.e; rev = b.rev; L += e.len; } if (L >= 450) { hasil = K; hasil.L = L; break; } } return hasil; }
  // tantangan sprint dari pesepeda lain, mulai dari tempat pemain berada
  adu() {
    const G = this.G, p = G.p, K = this.lintasan(p), L = K?.L; if (!K) { this.t = 8; return; }
    const nm = acak(['Raka', 'Bimo', 'Tania', 'Dewa', 'Joko', 'Nadia']), fee = 10000 + 2500 * Math.min(8, G.S.lv - 1), ftp = p.fit.ftp0 || p.fit.ftp; this.t = 150 + R() * 120; G.ponsel.tawaran({ judul: 'Ditantang sprint', harga: rupiah(fee), isi: `${nm} mengajak adu cepat ${L > 950 ? (L / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(L / 10) * 10 + ' m'}`, kecil: `Taruhan ${rupiah(fee)}. Yang menang membawa semuanya.`, ya: 'Terima', tidak: 'Lain kali', cb: () => { this.akhir = 'adu'; G.mulaiBalap({ id: 'adu', duel: nm, nama: 'Adu sprint lawan ' + nm, fee, had: [fee * 2], pw: [ftp * 0.98, ftp * lerp(0.98, 1.16, R())], n: 1, path: () => K, dari: { x: p.x, z: p.z }, cda: 0.4, jam: G.S.jam, lv: 1 }); } });
  }
}
