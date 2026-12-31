// Perawatan sepeda: ban, rantai, dan kampas rem aus dipakai. Bisa diurus sendiri di pinggir jalan, atau dibawa ke bengkel
// (dituntun jalan kaki, naik ojek, atau pickup).
import { BIKES, BAN, spec, rwt } from '../bike/catalog.js';
import { Tambal, MUNDUR, LANGKAH_BAN, LANGKAH_POMPA } from './tambal.js';
import { Urus, langkah, MUNDUR_REM } from './urus.js';
import { Setel, LANGKAH_SETEL, OLENG } from './setel.js';
import { TanganMontir } from './otomatis.js';
import { Poles, LANGKAH_POLES, JARAK } from './poles.js';
import { Tokoh } from '../orang/tokoh.js';
import { ke } from '../world/situs.js';
import { route } from '../world/map.js';
import { tirai } from '../ui/tirai.js';
import { clamp, damp, rupiah, smooth } from '../core/util.js';
const UMUR_REM = { karet: 5200, vbrake: 6500, kaliper: 7000, cakram: 11000 }, R = Math.random, bulat = (n, k = 500) => Math.round(n / k) * k;
export const JUDUL = { ban: 'Tambal ban', pompa: 'Pompa ban', rantai: 'Lumasi rantai', lepas: 'Pasang rantai', rem: 'Ganti kampas rem', stang: 'Luruskan setang', ruji: 'Setel ruji pelek', gir: 'Setel pindah gigi', amplas: 'Amplas karat', cat: 'Cat rangka' }, SETEL = /^(stang|ruji|gir)$/, POLES = /^(amplas|cat)$/;
const AWAS = { pelek: ['Pelek mulai oleng. Berhenti untuk menyetel rujinya, alatnya sudah ada.', 'Pelek oleng parah. Berhenti lalu setel rujinya!'], gir: ['Setelan gigi mulai meleset.', 'Giginya loncat-loncat. Setel dulu, ya.'], rantai: ['Rantai mulai kering, gowesan jadi seret.', 'Rantai kering kerontang. Bisa lepas sewaktu-waktu!'], rem: ['Kampas rem mulai tipis.', 'Kampas rem hampir habis. Mengeremnya lebih awal!'], ban: ['Kembang ban mulai halus.', 'Ban sudah gundul, gampang selip dan bocor.'], angin: ['Ban mulai kurang angin, gowesan jadi berat.', 'Ban hampir kempes. Berhenti dan pompa dulu.'] };
const MONTIR = [['bapak', ['badan', 'rambut'], { baju: '#35597a', celana: '#2c3038', kulit: 'gelap', rambut: '#2a2624' }], ['pria', ['badan', 'rambut'], { baju: '#8a3a2a', celana: '#30343c', kulit: 'sawo' }], ['petani', ['badan', 'rambut'], { baju: '#4a5a44', celana: '#3a3430', kulit: 'gelap' }], ['pria', ['badan', 'rambut'], { baju: '#c8c4b4', celana: '#3a4a5c', kulit: 'gelap' }]];
// harga jasa di bengkel
export const tarif = { k: 1 };
export const harga = (b, k) => { const B = BIKES[b.id]; return ({ tambal: 10000, ban: bulat(30000 + BAN[b.part.ban].harga * 0.35), rantai: 12000, rem: { karet: 12000, vbrake: 25000, kaliper: 35000, cakram: 60000, torpedo: 12000 }[b.part.rem], angin: 2000, stang: 5000, ruji: 20000, gir: 12000, setel: Math.max(5000, bulat((1 - b.kondisi) * (70000 + B.harga * 0.018))) }[k] * tarif.k / 500 | 0) * 500; };
export const BARANG = { tambal: ['Kit tambal ban', 15000, 'Untuk menambal sendiri di jalan'], oli: ['Oli rantai', 18000, 'Rantai licin lagi, sekali pakai'], kampas: ['Kampas rem cadangan', 25000, 'Bisa dipasang sendiri'] }; // kunci setang, kunci ruji, obeng, dan pompa sudah ada di tas alat sejak awal
export class Rawat {
  constructor(G) { this.G = G; this.L = G.world.bengkel; this.kp = 0; this.nanti = null; this.awas = new WeakMap(); this.mt = new Map(); this.T = 0; this.sT = 0; }
  get w() { return rwt(this.G.B); }
  terdekat(p = this.G.p) { let b = null, d = 1e9; for (const q of this.L) { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; b = q; } } return b && { b, d }; }
  // bengkel yang bisa melayani dari tempat ini
  dekat(p = this.G.p, r = 6.5) { const n = this.terdekat(p); if (!n) return null; const [x, z] = ke(n.b, 0, n.b.toko ? 8 : 2.4); return Math.min(Math.hypot(x - p.x, z - p.z), Math.hypot(n.b.jx - p.x, n.b.jz - p.z) + 1.5) < r + (n.b.toko ? 3 : 0) ? n.b : null; }
  segar() { const G = this.G; if (!G.pv) G.p.setBike(spec(G.B)); this.cap = { ...this.w }; }
  bocor(sebab) { const G = this.G; if (G.B.bocor || G.balap) return; G.B.bocor = 1; G.p.bocor = true; if (sebab !== 'letus') G.audio.desis(); G.toast(sebab === 'letus' ? 'Dor! Kebanyakan angin, bannya meletus.' : sebab === 'paku' ? 'Pssst… kena paku! Ban belakang bocor.' : 'Pssst… ban bocor! Berhenti di pinggir jalan.', 'bad', 4500); G.save(); }
  lepas() { const G = this.G; if (G.B.lepas || G.balap) return; G.B.lepas = 1; G.hud.kunci(false); G.audio.dug(0.3); G.toast('Klotak! Rantai lepas. Berhenti lalu pasang lagi.', 'bad', 4500); G.save(); }
  // ---- rusak karena benturan ----
  // jatuh: setang bisa miring, pelek oleng, dan setelan gigi meleset. d = { kind, v }
  benturan(d) {
    const G = this.G, w = this.w, v = d?.v || 0; if (G.balap || G.pembuka?.on || v < 3.6 || G.S.stat.m < 1500 || (this.bT || 0) > G.S.stat.m) return; const k = clamp((v - 3) / 7, 0.2, 1) * (G.ahl?.awet ?? 1), jt = []; if (!w.stang && R() < 0.22 + 0.26 * k) { w.stang = (R() < 0.5 ? -1 : 1) * (0.13 + 0.15 * k * R()); jt.push('stang'); } if (R() < 0.25 + 0.4 * k) w.pelek = Math.max(0.1, w.pelek - (0.16 + 0.3 * k * R())); if (G.p.s.gir.length > 1 && R() < 0.3 + 0.2 * k) w.gir = Math.max(0.1, w.gir - (0.15 + 0.35 * R())); this.bT = G.S.stat.m + 1200; this.segar();
    if (jt.length) this.kabar = { t: 0, s: 'Setangmu miring gara-gara jatuh. Turun lalu luruskan.' }; }
  // lubang yang dihantam kencang pelan-pelan membengkokkan pelek
  guncang(q) { const w = this.w; if (q > 0.55 && !this.G.balap) w.pelek = Math.max(0.1, w.pelek - 0.022 * q * (this.G.ahl?.awet ?? 1)); if (q > 0.8 && this.G.p.s.gir.length > 1) w.gir = Math.max(0.1, w.gir - 0.02); }
  // ---- aus ----
  step(dt) {
    const G = this.G, p = G.p, B = G.B, w = this.w, su = p.surf, kotor = /tanah|kerikil|rumput|pasir|lumpur/.test(su) ? 1 : 0, bs = Math.max(p.basah || 0, p.rendam > 0.05 ? 1 : 0);
    if (!G.kk.on && p.v > 0.4 && p.crash <= 0) {
      const d = p.v * dt * (G.ahl?.awet ?? 1); w.rantai = Math.max(0, w.rantai - d / 34000 * (1 + 1.6 * bs + 1.1 * kotor)); w.ban = Math.max(0, w.ban - d / 150000 * (1 + 0.8 * kotor) - (p.skid > 0.3 ? d * 1.3e-4 * p.skid : 0)); const br = p.remK || 0; w.angin = Math.max(0.06, w.angin - d / 72000 * (w.rembes ? 7 : 1)); w.gir = Math.max(0.1, w.gir - d / 90000); w.pelek = Math.max(0.1, w.pelek - d / 260000 * (1 + kotor)); if (w.rembes && w.angin < 0.1 && !B.bocor && !G.balap) { w.rembes = 0; this.bocor(); } if (w.aman > 0) w.aman -= d; if (br > 0.05 && UMUR_REM[B.part.rem]) w.rem = Math.max(0, w.rem - br * d / UMUR_REM[B.part.rem] * (1 + 0.8 * bs));
      if (!G.balap) { if (!B.bocor && !(w.aman > 0) && G.S.stat.m > 2500 && R() < d / 32000 * p.s.tyre.bocor * (1 + kotor)) this.bocor('paku'); if (!B.lepas && w.rantai < 0.14 && p.pedaling && R() < d / (400 + 9000 * w.rantai)) this.lepas(); }
    }
    if (this.kabar && p.crash <= 0 && (this.kabar.t += dt) > 2.2) { G.toast(this.kabar.s, this.kabar.j ?? 'bad', 4600); this.kabar = null; }
    // dulu kunci ruji harus dibeli; uang yang pernah membelinya kembali
    if (G.S.ruji !== undefined) { const n = G.S.ruji * 35000; delete G.S.ruji; if (n > 0) { G.S.uang += n; this.kabar = { t: 0, j: 'ok', s: `Kunci ruji sekarang bawaan. Uangmu ${rupiah(n)} kembali.` }; } G.save(); }
    this.kurang(dt);
    if ((this.sT -= dt) < 0) { this.sT = 3; const c = this.cap; if (!c || Math.abs(c.ban - w.ban) + Math.abs(c.rantai - w.rantai) + Math.abs(c.rem - w.rem) + Math.abs(c.angin - w.angin) + Math.abs(c.pelek - w.pelek) + Math.abs(c.gir - w.gir) > 0.012) this.segar(); let a = this.awas.get(B); if (!a) this.awas.set(B, (a = { ban: w.ban < 0.3 ? 1 : 0, rantai: w.rantai < 0.3 ? 1 : 0, rem: w.rem < 0.3 ? 1 : 0, angin: w.angin < 0.5 ? 1 : 0, pelek: w.pelek < 0.5 ? 1 : 0, gir: w.gir < 0.5 ? 1 : 0 })); for (const k in AWAS) { if ((k === 'gir' && BIKES[B.id].gir.length < 2) || (k === 'rem' && !UMUR_REM[B.part.rem]) || (k === 'angin' && B.bocor)) continue; const an = k === 'angin', ol = k === 'pelek' || k === 'gir', t = w[k] < (an ? 0.24 : ol ? 0.3 : 0.12) ? 2 : w[k] < (an ? 0.5 : ol ? 0.62 : 0.3) ? 1 : 0; if (t > a[k] && !G.balap) { G.toast(AWAS[k][t - 1], t > 1 ? 'bad' : '', 4200); a[k] = t; break; } if (!t) a[k] = 0; } }
    // tugas yang menunggu pemain turun dulu
    if (this.nanti) { const N = this.nanti; if (p.crash > 0 || (N.t += dt) > 9) this.nanti = null; else if (G.kk.on && G.kk.fase === 'jalan' && !G.kk.tj && !G.kk.kerja) { this.nanti = null; N.f(); } }
    this.montir(dt);
  }
  // bekal untuk memperbaiki sendiri belum ada: beri tahu sekali di mana membelinya
  kurang() {
    const G = this.G, S = G.S, B = G.B, w = this.w, p = G.p; if (G.balap || p.crash > 0 || G.pembuka?.on || p.v > 0.6 || (G.kk.on && (G.kk.kerja || G.kk.jarakSepeda() > 3))) return; const k = B.bocor && !(S.tambal > 0) ? 'tambal' : !B.bocor && !B.lepas && w.rantai < 0.12 && !(S.oli > 0) ? 'oli' : UMUR_REM[B.part.rem] && w.rem < 0.12 && !(S.kampas > 0) ? 'kampas' : ''; if (k === this.krg) return; this.krg = k; if (k) this.kabar ||= { t: 0.8, j: '', s: `Kamu belum punya ${BARANG[k][0].toLowerCase()}. Bisa dibeli di bengkel atau di Garasi, bagian Servis.` };
  }
  // ban kempes & rantai kendur di model sepeda
  view(dt) { const G = this.G, b = G.bk, B = G.B; for (const t of this.mt.values()) if (t.b) t.b.g.visible = !G.studioOn; if (!b || G.pv) return; this.kp = this.kpP ?? damp(this.kp, B.bocor ? 1 : clamp((0.45 - this.w.angin) / 0.45) * 0.6, 5, dt); const h = 0.024 * this.kp, a = Math.asin(h / (b.fa.z - b.ra.z)); b.root.rotation.x = -a; b.root.position.y = -Math.sin(a) * b.fa.z; { const w = this.w, sd = this.o?.J || this.kerja?.o?.J; if (sd !== 'stang') { b.stg = w.stang; b.stang.quaternion.setFromAxisAngle(b.axis, w.stang); } else b.stg = 0; b.wr.rotation.y = OLENG * (this.olP ?? Math.max(0, 1 - w.pelek - 0.08)); } const m = b.drive.b?.mesh; if (m) m.position.y = -0.035 * (this.rL ?? (B.lepas ? 1 : 0)); }
  // semua keluhan sepeda sekarang, yang paling mengganggu lebih dulu: [tulisan, berat]. Ban bocor sudah mencakup ban kurang angin
  keluhan() { const B = this.G.B, w = this.w, L = []; if (B.lepas) L.push(['Rantai lepas', 1]); if (B.bocor) L.push(['Ban bocor', 1]); if (w.stang) L.push(['Setang miring', 1]); if (w.pelek < 0.3) L.push(['Pelek oleng', 1]); if (w.gir < 0.3 && BIKES[B.id].gir.length > 1) L.push(['Gigi loncat-loncat', 1]); if (UMUR_REM[B.part.rem] && w.rem < 0.12) L.push(['Rem hampir habis', 1]); if (!B.lepas && w.rantai < 0.12) L.push(['Rantai kering', 0]); if (!B.bocor && w.angin < 0.24) L.push(['Ban kurang angin', 0]); if (w.ban < 0.12) L.push(['Ban gundul', 0]); return L; }
  status() { return this.keluhan()[0]?.[0] || ''; }
  // ---- tombol kontekstual ----
  aksi(L) {
    const G = this.G, p = G.p, B = G.B, S = G.S, kk = G.kk, w = this.w; if (G.balap || p.crash > 0 || this.kerja) return; const push = (t, f, u) => L.push({ t, k: u && !L.length ? '' : 'dua', f, u: u ? 1 : 0 }), kaki = kk.on; if (kaki ? kk.fase !== 'jalan' || kk.kerja || kk.tj : p.v > 1.5) return;
    const dkt = !kaki || kk.jarakSepeda() < 2.6, b = this.dekat(kaki && !dkt ? p : kaki ? kk.park : p); if (b && dkt) push(`Servis di ${b.nama}`, () => this.buka(b), 1); if (kaki && kk.tt) { push('Parkir sepeda', () => kk.lepasTuntun()); return; } if (!dkt) return;
    const rusak = B.bocor || B.lepas; if (B.lepas) push('Pasang rantai', () => this.sendiri('lepas'), 1); if (B.bocor && S.tambal > 0) push('Tambal ban sendiri', () => this.sendiri('ban'), 1); if (!rusak && w.stang) push('Luruskan setang', () => this.sendiri('stang'), 1); if (!rusak) { if (w.pelek < 0.66) push('Setel ruji pelek', () => this.sendiri('ruji')); if (w.gir < 0.66 && BIKES[B.id].gir.length > 1) push('Setel pindah gigi', () => this.sendiri('gir')); if (w.angin < 0.62) push('Pompa ban', () => this.sendiri('pompa')); if (w.rantai < 0.3 && S.oli > 0) push('Lumasi rantai', () => this.sendiri('rantai')); if (w.rem < 0.25 && S.kampas > 0 && UMUR_REM[B.part.rem]) push('Ganti kampas rem', () => this.sendiri('rem')); }
    if (!b && (rusak || w.pelek < 0.3 || Math.min(w.rantai, w.ban, UMUR_REM[B.part.rem] ? w.rem : 1) < 0.12)) push('Ke bengkel terdekat', () => this.keBengkel(), 1); if (kaki && L.length < 3) push('Tuntun sepeda', () => this.tuntun());
  }
  turunDulu(f) { const G = this.G; if (G.kk.on) return f(); if (G.p.v > 1.4) return; G.turunSepeda(); if (G.kk.on) this.nanti = { t: 0, f }; }
  tuntun() { this.turunDulu(() => this.G.kk.tuntun()); }
  // ---- urus sendiri di pinggir jalan ----
  lokal(x, z) { const k = this.G.kk.park, c = Math.cos(k.yaw), s = Math.sin(k.yaw); return { x: k.x + x * c + z * s, z: k.z - x * s + z * c }; }
  // tempat orangnya untuk tiap pekerjaan: [samping, depan-belakang, arah hadap terhadap sepeda, sisi sepeda]
  letak(k) { const b = this.G.bk; return POLES.test(k) ? [JARAK[k], (b.pipa.P[0][2] + b.pipa.P[b.pipa.P.length - 1][2]) / 2, -Math.PI / 2, 1] : k === 'stang' ? [0, b.fa.z + b.R + 0.13, Math.PI, 1] : k === 'rantai' || k === 'lepas' || k === 'gir' ? [-0.56, (b.bb.z + b.ra.z) / 2 + (k === 'gir' ? -0.05 : 0.03), Math.PI / 2, -1] : [0.6, k === 'rem' ? this.zRem() - MUNDUR_REM : b.ra.z - MUNDUR, -Math.PI / 2, 1]; }
  jalurKe(k, p) { const [x, z] = this.letak(k), kk = this.G.kk; if (k !== 'stang') return kk.jalur(x, z, p); const jl = kk.jalur(0.8, 1.35, p); jl.push(kk.lokalP(0, z + 0.22), kk.lokalP(x, z)); return jl; }
  sendiri(k) { const G = this.G; this.turunDulu(() => { const kk = G.kk; if (kk.jarakSepeda() > 4 || (k === 'rem' && !G.bk.remP)) return; kk.dekati(this.jalurKe(k), kk.park.yaw + this.letak(k)[2], () => this.mulai(k), null); }); }
  // letak kampas depan sepanjang sepeda
  zRem() { const b = this.G.bk, r = b.remP; return r ? b.hb.z + r.p[2] : b.fa.z; }
  // kerjakan sendiri: panel servis memberi masukan, pekerjaannya menggerakkan badan & alat
  // benda kerja yang sama untuk pemain dan montir. T: montirnya (kosong = pemain)
  alatKerja(k, tangan, T) {
    const G = this.G, bk = G.bk, B = G.B, w = this.w, ban = k === 'ban' || k === 'pompa', q = T || { x: G.p.x, z: G.p.z, yaw: G.kk.yaw, tanah: G.kk.tanah }, o = { obj: bk.root, bk, x: q.x, z: q.z, yaw: q.yaw, tanah: q.tanah, k: tangan, ban: B.part.ban, sisi: this.letak(k)[3], orang: T && (() => T.b), putar: (d, dt) => this.putarEngkol(d, dt) };
    if (ban) return new Tambal(G, { ...o, pompa: k === 'pompa', angin: k === 'pompa' ? this.angin0 ?? w.angin : 0 }); if (POLES.test(k)) return new Poles(G, { ...o, jenis: k, b: B, warna: G.rsk.warna }); if (SETEL.test(k)) return new Setel(G, { ...o, jenis: k, a0: this.stang0 ?? w.stang, oleng: this.oleng0 ?? 1 - w.pelek, goyang: (v) => (this.olP = v), gigi: (i) => { G.p.gi = i; } }); return new Urus(G, { ...o, jenis: k, lepasRantai: (v) => (this.rL = v) });
  }
  langkahKerja(k) { return k === 'pompa' ? LANGKAH_POMPA : k === 'ban' ? LANGKAH_BAN : LANGKAH_SETEL[k] || LANGKAH_POLES[k] || langkah(k, this.G.bk); }
  usaiKerja() { this.kpP = this.rL = this.olP = undefined; }
  mulai(k) {
    const G = this.G, kk = G.kk; kk.lebur0(0.55); const ban = k === 'ban' || k === 'pompa', q = (this.o = this.alatKerja(k, G.srv));
    const usai = () => { kk.kerja = null; kk.lebur0(0.5); q.buang(); this.o = null; this.usaiKerja(); }; G.srv.mulai({ judul: JUDUL[k], L: this.langkahKerja(k), kam: (p) => q.kam(p), henti: usai }); q.mulai?.();
    kk.kerja = (dt) => { const d = q.pose(dt); if (ban) this.kpP = q.kempes; if (d) return d; const n = G.srv.hasil(), rapi = !G.srv.oto && n > 0.88; G.srv.tutup(); usai(); this.beres(k, n, rapi, q); return {}; };
  }
  putarEngkol(d, dt) { const G = this.G, b = G.bk, p = G.p; p.crank += d; b.crank.rotation.x = p.crank; b.peds.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * 0.07, b.bb.y - s * Math.cos(p.crank) * b.cl, b.bb.z - s * Math.sin(p.crank) * b.cl); }); b.drive.update(p.gi, p.crank, dt); }
  // n: kerapian 0..1; pekerjaan yang rapi membuat sepeda lebih awet, yang asal-asalan ada akibatnya
  beres(k, n = 0.6, rapi = 0, q) {
    const G = this.G, B = G.B, S = G.S, w = this.w, T = (t, j = 'ok', d = 4200) => G.toast(t, j, d); if (POLES.test(k)) G.rsk.usai(k, n);
    if (k === 'ban') { B.bocor = 0; G.p.bocor = false; w.angin = q?.angin ?? 1; w.rembes = 0; w.aman = 0; if (!(G.ahl?.kit && R() < 0.5)) S.tambal--; else T('Kit tambalnya masih bisa dipakai lagi.'); if (rapi) { w.aman = 8000; T('Tambalanmu rapi sekali! Aman dari bocor sampai 8 km ke depan.'); } else if (n < 0.45) { w.rembes = 1; T('Ban sudah bisa dipakai, tapi tambalannya kurang rapat. Anginnya bisa rembes pelan-pelan.', '', 5200); } else T(w.angin < 0.8 ? 'Ban sudah ditambal, tapi masih kurang angin.' : 'Ban sudah keras lagi. Siap gowes!'); }
    if (k === 'pompa') { if (q?.letus) { w.angin = 0.06; this.bocor('letus'); this.segar(); return; } w.angin = q?.angin ?? 1; T(w.angin > 1.12 ? 'Bannya agak terlalu keras. Hati-hati di jalan licin.' : w.angin < 0.85 ? 'Lumayan, tapi masih kurang angin.' : 'Tekanannya pas. Gowesan jadi ringan!'); }
    if (k === 'rantai') { S.oli--; w.rantai = Math.max(w.rantai, 0.76 + 0.24 * n); B.lepas = 0; T(rapi ? 'Rantainya bersih dan licin merata.' : 'Rantai licin lagi.'); } if (k === 'rem') { S.kampas--; w.rem = 0.78 + 0.22 * n; T(rapi ? 'Rem pakem, setelannya pas sekali.' : 'Rem pakem lagi.'); } if (k === 'lepas') { B.lepas = 0; T(w.rantai < 0.2 ? 'Rantai terpasang. Lumasi supaya tidak lepas lagi.' : 'Rantai terpasang lagi.'); }
    if (k === 'stang') { w.stang = q?.hasil?.() || 0; T(w.stang ? 'Lumayan, tapi setangnya masih miring sedikit.' : rapi ? 'Setangnya lurus sempurna.' : 'Setangnya sudah lurus lagi.', w.stang ? '' : 'ok'); } if (k === 'ruji') { w.pelek = 0.72 + 0.28 * n; T(rapi ? 'Peleknya lurus seperti baru!' : 'Roda tidak oleng lagi.'); } if (k === 'gir') { w.gir = 0.7 + 0.3 * n; T(rapi ? 'Pindah giginya mulus sekali.' : 'Gigi sudah tidak loncat lagi.'); }
    S.stat.rawat = (S.stat.rawat || 0) + 1; G.xp(Math.round((k === 'ban' ? 25 : k === 'ruji' ? 24 : k === 'pompa' ? 8 : POLES.test(k) ? 28 : 15) * (rapi ? 2 : 1))); this.segar(); G.save();
  }
  // berhenti di tengah pekerjaan (pindah tempat, jatuh)
  batal() { this.G.srv?.tutup(); this.o?.buang(); this.o = null; this.usaiKerja(); this.nanti = null; }
  // ---- menuju bengkel: dituntun, naik ojek, atau pickup ----
  keBengkel() {
    const G = this.G, p = G.p, n = this.terdekat(); if (!n) return; const b = n.b, R0 = route(p, { x: b.jx, y: b.jy, z: b.jz }); let m = 0; for (let i = 1; i < (R0?.length || 0); i++) m += Math.hypot(R0[i].x - R0[i - 1].x, R0[i].z - R0[i - 1].z); m = Math.max(m, n.d); const jr = m > 950 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(m / 10) * 10 + ' m', oj = Math.max(7000, bulat(5000 + m * 6)), pk = Math.max(14000, bulat(10000 + m * 9)), st = this.status();
    G.pause(true); G.ui.dialog(`<h2>${st || 'Ke bengkel'}</h2><p>Bengkel terdekat: <b>${b.nama}</b>, ${jr}.</p><div class="pilb"><div><b>Tuntun sepeda</b><small>Gratis. Dorong sepedanya sambil jalan kaki, garis kuning menunjukkan arahnya.</small></div><div><b>Naik ojek</b><small>${rupiah(oj)}. Sepedamu dipegangi dari boncengan, jalannya pelan.</small></div><div><b>Naik pickup</b><small>${rupiah(pk)}. Sepeda di bak, kamu duduk santai dan tenaga pulih.</small></div></div>`, [['tuntun', 'Tuntun'], ['ojek', `Ojek ${rupiah(oj)}`, G.S.uang < oj ? 'dua mati' : 'dua'], ['pickup', `Pickup ${rupiah(pk)}`, G.S.uang < pk ? 'dua mati' : 'dua'], ['nanti', 'Nanti', 'dua']], (a) => { G.pause(false); if (a === 'tuntun') { this.tuntun(); G.mampirKe({ ...b, bengkel: 1 }); } else if (a === 'ojek') this.naik(b, oj, m, 0); else if (a === 'pickup') this.naik(b, pk, m, 1); });
  }
  naik(b, h, m, pickup) {
    const G = this.G; if (!G.bayar(h)) return; this.batal(); G.mampir = null; G.hud.kunci(false); G.audio.klakson(pickup ? 'pickup' : 'ojol', { d: 3, pan: 0 }); this.pindah = 1;
    return tirai(pickup ? `Naik pickup ke ${b.nama}` : `Naik ojek ke ${b.nama}`, () => { const S = G.S, p = G.p; const [x, z] = ke(b, b.toko ? 1.4 : 0.5, b.toko ? 9.2 : 2.75); G.teleport(x, z, b.yaw + Math.PI / 2); if (G.misi) G.misi.t += m / (pickup ? 9 : 6); if (S.set.waktu === 'jalan') S.jam = (S.jam + m / (pickup ? 9 : 6) / 100) % 24; G.sky.set(S.jam); if (pickup) p.wb = Math.min(1, p.wb + 0.5); const t = G.tujuanMisi(); if (t) G.setTujuan(t); G.save(); }, 1300).then(() => { this.pindah = 0; G.toast(pickup ? 'Sampai. Makasih, Bang!' : 'Sampai di bengkel. Ojeknya langsung narik lagi.', 'ok'); });
  }
  // ---- bengkel ----
  buka(b) { const G = this.G; if (G.kk.on && G.kk.tt) G.kk.lepasTuntun(); G.selesaiMampir?.(); G.bengkel.buka(b); }
  // montir di bengkel terdekat
  montir(dt) {
    if ((this.T -= dt) < 0) { this.T = 0.5; const p = this.G.p; for (const b of this.L) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < 80 && !this.mt.has(b)) { const [x, z] = b.toko ? ke(b, 4.5, 2.6) : ke(b, -0.55, 0.75), i = this.L.indexOf(b); this.mt.set(b, new Tokoh(this.G, { org: b.org || MONTIR[i % MONTIR.length], x, z, yaw: b.yaw + 0.15, lihat: 9 })); } else if (d > 110 && this.mt.has(b) && this.kerja?.b !== b) { this.mt.get(b).hapus(); this.mt.delete(b); } } } for (const m of this.mt.values()) m.step(dt); if (this.kerja) this.garap(dt);
  }
  // K: daftar pekerjaan; dibayar & dicatat saat itu juga, lalu montir mengerjakannya satu per satu dengan gerakan yang sama seperti pemain
  servis(b, K) {
    const G = this.G, B = G.B, w = this.w, bcr = !!B.bocor, lps = !!B.lepas; this.angin0 = w.angin; this.stang0 = w.stang || 0.05; this.oleng0 = 1 - w.pelek; const Q = [];
    for (const k of K) { if (k === 'tambal' || k === 'ban') Q.push('ban'); else if (k === 'angin') Q.push('pompa'); else if (k === 'rantai') Q.push(...(lps ? ['lepas'] : []), 'rantai'); else if (k === 'setel') { if (!K.includes('stang')) Q.push('stang'); if (!K.includes('ruji')) Q.push('ruji'); } else if (k !== 'rem' || G.bk.remP) Q.push(k); }
    for (const k of K) { if (k === 'tambal' || k === 'ban' || k === 'angin') { w.angin = 1; if (k !== 'angin') { B.bocor = 0; w.rembes = 0; } if (k === 'ban') w.ban = 1; } if (k === 'rantai') { w.rantai = 1; B.lepas = 0; } if (k === 'rem') w.rem = 1; if (k === 'setel') B.kondisi = 1; if (k === 'stang') w.stang = 0; if (k === 'ruji') w.pelek = 1; if (k === 'gir') w.gir = 1; } this.segar(); this.kpP = bcr ? 1 : undefined; this.rL = lps ? 1 : undefined; this.olP = K.includes('ruji') ? this.oleng0 : undefined; G.p.bocor = false; G.save();
    this.turunDulu(() => { const T = this.mt.get(b), P = G.kk.park; if (!T || !P || !Q.length) return this.selesai(b); this.kerja = { b, T, t: 0, f: 'jalan', Q }; if (K.includes('stang')) { G.bk.stang.quaternion.setFromAxisAngle(G.bk.axis, this.stang0); } G.toast(`"Sebentar ya, saya kerjakan."`, '', 2600); this.berikut(); }); if (!this.nanti && !this.kerja) this.selesai(b);
  }
  // montir berjalan ke tempat pekerjaan berikutnya, lalu mulai
  berikut() {
    const E = this.kerja, G = this.G, k = (E.k = E.Q.shift()); if (!k) return this.selesai(E.b); const T = E.T; E.f = 'jalan'; E.t = 0; T.pergi(this.jalurKe(k, T), G.kk.park.yaw + this.letak(k)[2], () => { if (this.kerja !== E) return; T.lebur(0.5); E.f = 'garap'; E.t = 0; E.o = this.alatKerja(k, new TanganMontir(this.langkahKerja(k)), T); E.o.mulai?.(); T.kerja = (dt) => this.poseMontir(dt); });
  }
  poseMontir(dt) { const E = this.kerja; if (!E?.o) return {}; const d = E.o.pose(dt * 1.35); if (E.k === 'ban' || E.k === 'pompa') this.kpP = E.o.kempes; if (d) return d; E.tamat = 1; return {}; }
  garap(dt) { const E = this.kerja, G = this.G, p = G.p, jauh = Math.hypot(p.x - E.b.x, p.z - E.b.z) > 40; E.t += dt; if (jauh || (!G.kk.on && E.t > 1.5) || E.t > 45) return this.selesai(E.b); if (E.tamat) { E.tamat = 0; E.o.buang(); E.o = null; if (E.k === 'pompa' || E.k === 'ban') this.kpP = undefined; if (E.k === 'lepas') this.rL = undefined; if (E.k === 'ruji') this.olP = undefined; E.T.kerja = null; E.T.lebur(0.45); this.berikut(); } }
  selesai(b) { const E = this.kerja, G = this.G; this.usaiKerja(); this.angin0 = this.stang0 = this.oleng0 = undefined; this.kerja = null; if (E) { E.o?.buang(); const T = E.T; T.kerja = null; T.lebur(0.5); const P = G.kk.park; if (P) { const c = Math.cos(P.yaw), s = Math.sin(P.yaw), dx = T.o.x - P.x, dz = T.o.z - P.z; T.pergi(G.kk.jalur(dx * c - dz * s, dx * s + dz * c, T), T.o.yaw); } } G.audio.duit(); G.toast('"Beres. Hati-hati di jalan!"', 'ok', 3200); }
}
