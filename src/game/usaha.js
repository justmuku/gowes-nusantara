// Usaha kurir bareng Sari: kios Gowes Ekspres di alun-alun, kurir yang direkrut dan dijaga semangatnya, cabang, dan kiriman antarkota.
import { LUAR as SUMBAR } from '../world/daerah.js';
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { sign } from '../world/props.js';
import { bohlam } from '../world/bagian.js';
import { V } from '../vehicles/models.js';
import { buatKend } from '../vehicles/korban.js';
import { Tokoh } from '../orang/tokoh.js';
import { JENIS, namaTempat } from './jobs.js';
import { route, pathLen } from '../world/map.js';
import { rgb } from '../gfx/geo.js';
import { clamp, rupiah } from '../core/util.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)], MODAL = 400000, KUNING = '#f2b01e', bulat = (n) => Math.round(n / 500) * 500;
const ORANG = [['Ucok', 'Hafal semua gang, lupa semua janji.'], ['Dewi', 'Mantan atlet voli. Lemparannya tepat sasaran.'], ['Joni', 'Tidak pernah telat, kecuali kalau ada bakso.'], ['Siti', 'Bisa membaca peta terbalik.'], ['Bayu', 'Diam, cepat, dan selalu basah kehujanan.'], ['Lala', 'Pelanggan minta diantar dia terus.'], ['Reno', 'Sepedanya lebih wangi daripada orangnya.'], ['Tari', 'Pernah mengejar truk demi satu paket.']], UPAH = [0, 150000, 260000, 420000, 650000, 950000, 1350000, 1900000];
const MODALNYA = { listrik: ['Motor listrik untuk sepeda', 1400000, 'Penghasilan semua kurir naik 40%'], brankas: ['Brankas besar', 900000, 'Kas muat dua setengah kali lebih banyak'], samudra: ['Cabang Kota Samudra', 2600000, 'Dua kurir lagi dan kiriman ke Samudra'], lawas: ['Cabang Kota Lawas', 2600000, 'Dua kurir lagi dan kiriman ke Kota Lawas'] };
const TUJUAN = [['Desa Karanganyar', 1960, -100], ['Kampung Nelayan', 640, 1640], ['Kaki Gunung', 0, -950], ['Desa Sukamaju', 1260, 230], ['Kota Samudra', 3950, 250, 'samudra'], ['Kampung Nelayan Timur', 2860, 1520, 'samudra'], ['Kota Lawas', -3900, 150, 'lawas'], ['Lembah Karst', -3500, -1800, 'lawas']], ISI = ['Dokumen tender', 'Kain batik pesanan', 'Suku cadang mesin', 'Oleh-oleh satu dus', 'Obat untuk klinik', 'Kamera servis'];
const JALAN = ['Sukamaju', 'Kaki Gunung', 'Pantai Selatan', 'Karanganyar', 'Kampung Rawa'];
// tekstur kayunya gelap kemerahan; diterangkan supaya catnya terlihat cerah
const kw = (g, col, r) => { g.s('wood', col, r); g.c = [g.c[0] * 1.9, g.c[1] * 2.4, g.c[2] * 2.9]; return g; };
function kios() {
  const g = new Geo(), W = 2.5, D = 1.6, H = 2.3; g.s('concrete', 0xb8b0a4, 0.85).box(0, -0.35, 0, W + 0.3, 0.42, D + 0.3, 1.2); kw(g, 0xe8b83a, 0.7); g.box(0, 0.07, -D / 2 + 0.04, W, H, 0.08, 0.9).box(-W / 2 + 0.04, 0.07, 0, 0.08, H, D, 0.9).box(W / 2 - 0.04, 0.07, 0, 0.08, H, D, 0.9); kw(g, 0xfff0d0, 0.7).box(0, 0.07, D / 2 - 0.05, W, 0.92, 0.1, 0.9).box(0, 0.99, D / 2 + 0.02, W + 0.08, 0.05, 0.42, 0.8);
  g.s('seng', 0xf0ece0, 0.6, 0.2).push(0, H + 0.06, 0.06, 0, 0.12).box(0, 0, 0, W + 0.5, 0.05, D + 0.7, 0.8).pop(); for (let i = 0; i < 8; i++) { const w = (W + 0.4) / 8, x = -(W + 0.4) / 2 + w * (i + 0.5); g.s('kain', i % 2 ? 0xffffff : 0xf2b01e, 0.85); g.quad([x - w / 2, 1.98, D / 2 + 0.62], [x + w / 2, 1.98, D / 2 + 0.62], [x + w / 2, 2.24, D / 2 + 0.02], [x - w / 2, 2.24, D / 2 + 0.02]); g.quad([x + w / 2, 1.975, D / 2 + 0.62], [x - w / 2, 1.975, D / 2 + 0.62], [x - w / 2, 2.235, D / 2 + 0.02], [x + w / 2, 2.235, D / 2 + 0.02]); g.quad([x - w / 2, 1.86, D / 2 + 0.625], [x + w / 2, 1.86, D / 2 + 0.625], [x + w / 2, 1.985, D / 2 + 0.622], [x - w / 2, 1.985, D / 2 + 0.622]); g.quad([x + w / 2, 1.86, D / 2 + 0.62], [x - w / 2, 1.86, D / 2 + 0.62], [x - w / 2, 1.985, D / 2 + 0.617], [x + w / 2, 1.985, D / 2 + 0.617]); }
  sign(g, 0, H + 0.14, D / 2 + 0.12, 2.3, 0.44, 40); for (const y of [1.35, 1.78]) kw(g, 0xd8a860, 0.7).box(0, y, -D / 2 + 0.24, W - 0.2, 0.03, 0.32, 0.8); let k = 0; for (const y of [0.07, 1.38, 1.81]) for (let x = -0.95; x < 1; x += 0.34) { k++; if (k % 5 === 0) continue; const h = 0.16 + (k * 7 % 5) * 0.03, w = 0.22 + (k * 3 % 4) * 0.02; g.s('white', [0xc89a62, 0xb88850, 0xd4aa74][k % 3], 0.9).push(x, y, -D / 2 + 0.25, (k % 3 - 1) * 0.12).box(0, 0, 0, w, h, 0.22, 0.6).s('white', 0xf4f0e0, 0.8).box(0, h, 0, 0.05, 0.002, 0.22).pop(); }
  g.s('white', 0x2a3a34, 0.6).box(-0.62, 1.04, D / 2 + 0.02, 0.34, 0.03, 0.24).s('white', 0xf6f2e4, 0.8).box(-0.62, 1.07, D / 2 + 0.02, 0.3, 0.02, 0.21); g.s('white', 0xc8322a, 0.35).box(0.62, 1.04, D / 2 + 0.02, 0.14, 0.09, 0.18); bohlam(g, 0, 1.98, 0.1); kw(g, 0xc89050, 0.7).box(1.95, 0.36, 0.25, 0.36, 0.05, 1.3, 0.7); for (const z of [-0.3, 0.8]) g.box(1.95, 0, z, 0.32, 0.36, 0.06, 0.6); g.s('white', 0xc89a62, 0.9).push(-1.75, 0, 0.5, 0.2).box(0, 0, 0, 0.5, 0.36, 0.42, 0.6).pop().push(-1.7, 0.36, 0.48, -0.1).box(0, 0, 0, 0.36, 0.26, 0.32, 0.6).pop(); return g.build();
}
export class Usaha {
  constructor(G) { this.G = G; this.t = 5; this.kT = 260; this.sT = 90; this.kr = []; const q = this.cari(); if (q) this.q = q; }
  get s() { return this.G.S.ush; }
  get siap() { const c = this.G.S.crt; return !!c && (c.usai || c.b >= 9); }
  // sejajar dengan tenda-tenda di tepi alun-alun, di celah antara papan nama dan tenda, supaya tulisan alun-alun tetap terlihat utuh
  cari() { if (SUMBAR) return null; const l = this.G.world.LM.find((q) => q[1] === 'Tugu Merdeka'), x = l[2] + 10.6, z = l[3] + 40.4, j = this.G.cerita.tepi(x, z + 4); return { x, z, yaw: 0, jx: j.jx, jz: j.jz, jy: j.jy }; }
  // ---- hitungan ----
  get slot() { const u = this.s.up; return 4 + (u.samudra ? 2 : 0) + (u.lawas ? 2 : 0); }
  get muat() { const s = this.s; return bulat((200000 + 60000 * s.k.length) * (s.up.brankas ? 2.5 : 1)); }
  get laju() { const s = this.s, u = s.up; return s.k.reduce((a, q) => a + 1100 * (0.55 + 0.65 * q.m), 0) * (1 + Math.min(0.5, s.rep * 0.02)) * (u.listrik ? 1.4 : 1) * (1 + (u.samudra ? 0.15 : 0) + (u.lawas ? 0.15 : 0)); }
  kabar() { const S = this.G.S; if (!this.siap || S.ush || S.plh?.ushK || !this.G.cerita.tenang || (!S.crt.usai && S.crt.b < 10)) return; /* sesudah pamit ke Mbah Karyo, supaya tidak menyela kepulangan Bapak */ S.plh = { ...S.plh, ushK: 1 }; setTimeout(() => { this.G.ponsel.pesan('Sari', `Aku nemu kios kosong di alun-alun. Bagaimana kalau kita buka usaha kurir sendiri? Modalnya ${rupiah(MODAL)}. Sapa aku kalau tertarik.`); this.G.toast('Pesan dari Sari soal usaha kurir.', 'ok', 4600); }, 6000); }
  sapaan(n) {
    const G = this.G, S = G.S; if (n !== 'sari' || !this.siap || S.ush) return []; if (S.uang < MODAL) return [['Soal usaha kurir…', 'ush', [['sari', `Modalnya ${rupiah(MODAL)}. Kumpulkan dulu, kiosnya aku tahan.`]]]];
    return [[`Patungan usaha kurir, ${rupiah(MODAL)}`, 'ush', [['sari', 'Sah! Kiosnya di sana, catnya masih basah.'], ['sari', 'Namanya Gowes Ekspres. Maaf, papannya sudah terlanjur aku pesan.'], ['sari', 'Kurir pertama kita Ucok. Jaga semangatnya, nanti uangnya ikut.']], { sari: 10 }, null, () => { if (S.ush || !G.bayar(MODAL)) return; S.ush = { k: [{ n: 'Ucok', m: 0.75 }], kas: 0, up: {}, rep: 0, w: Date.now(), tr: -1 }; G.save(); G.audio.menang(); G.toast('Gowes Ekspres dibuka! Kelola lewat aplikasi Usaha di HP.', 'ok', 5600); }]];
  }
  // ---- tiap langkah ----
  step(dt) {
    const G = this.G, p = G.p, s = this.s; if (!s) { if ((this.t -= dt) < 0) { this.t = 8; this.kabar(); } this.kiosk(false, dt); return; } if (!this.mulaiOk) { this.mulaiOk = 1; this.offline(); } this.kiosk(true, dt);
    const m0 = s.kas; s.kas = Math.min(this.muat, s.kas + this.laju * dt / 60); if (m0 < this.muat && s.kas >= this.muat) G.ponsel.pesan('Sari', 'Kasnya penuh! Ambil dulu, aku deg-degan menyimpannya.'); if ((this.t -= dt) < 0) { this.t = 4; s.w = Date.now(); for (const q of s.k) q.m = clamp(q.m - 0.0009); this.warnai(); }
    if (G.togar.sibuk || G.tutN || G.kawan.ada || (this.kT -= dt) > 0) return; this.kT = 380 + R() * 260; this.kejadian();
  }
  // penghasilan selama game ditutup: seperempat laju biasa, paling lama delapan jam
  offline() { const s = this.s, G = this.G, mnt = clamp((Date.now() - (s.w || Date.now())) / 60000, 0, 480); s.w = Date.now(); if (mnt < 5) return; const n = bulat(Math.min(this.muat - s.kas, this.laju * mnt * 0.25)); if (n < 1000) return; s.kas += n; setTimeout(() => G.ponsel.pesan('Sari', `Selama kamu istirahat, kurir kita mengumpulkan ${rupiah(n)}. Uangnya di kas.`), 3000); }
  // sebagian pesepeda di jalan memakai kaus kuning Gowes Ekspres
  warnai() { const G = this.G, tint = (this.kn ||= rgb(KUNING)); for (const v of G.traffic.list) if (v.t === 'goweser' && !v.kur) { v.kur = 1; if (v.id % 3 === 0) { v.tint = tint; v.kurir = 1; } } if ((this.sT -= 4) < 0 && !G.balap) { const v = G.traffic.near.find((q) => q.kurir && !q.korban && q.d < 13); if (v) { this.sT = 200; G.toast(`${acak(this.s.k)?.n || 'Kurir'}: “${acak(['Pagi, Bos! Paketnya aman.', 'Bos! Remnya sudah saya setel sendiri.', 'Satu antaran lagi, lalu makan.'])}”`, '', 3800); } } }
  kiosk(on, dt) {
    const G = this.G, q = this.q, p = G.p; if (!q) return; if (!on) { if (this.g) { this.g.removeFromParent(); this.g = null; G.world.lepasHit(this.h); this.tk?.hapus(); this.tk = null; } return; }
    if (!this.g) { const y = G.kk.tanah(q.x, q.z), m = new THREE.Mesh(kios(), G.mat), g = (this.g = new THREE.Group()); m.castShadow = m.receiveShadow = true; g.add(m); for (const [x, z, r] of [[-2.7, 0.3, 0.25], [-3.35, 0.2, 0.18]]) { const b = buatKend(V.goweser, rgb(KUNING), G.mat); b.mesh.position.set(x, 0, z); b.mesh.rotation.set(0, r, -0.13, 'YXZ'); g.add(b.mesh); } g.position.set(q.x, y, q.z); g.rotation.y = q.yaw; G.sc.add(g); this.h = G.world.hit(q.x, q.z, 1.35, 0.95, q.yaw, 2.6, 'bangunan'); }
    this.d = Math.hypot(q.x - p.x, q.z - p.z); this.g.visible = this.d < 260; if (this.s.k.length && !this.tk) { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), x = 1.5, z = 1.5; this.tk = new Tokoh(G, { org: ['pria', ['badan', 'helm'], { baju: KUNING, celana: '#2a2e34', kepala: '#22262c', kulit: 'sawo' }], x: q.x + x * c + z * s, z: q.z - x * s + z * c, yaw: q.yaw + 0.3, lihat: 9 }); } this.tk?.step(dt);
  }
  aksi(L) { const s = this.s, G = this.G, p = G.p; if (!s || !this.q || this.d > 12 || p.v > 2 || (G.kk.on && G.kk.fase !== 'jalan')) return; if (this.d < 5 || Math.hypot(this.q.jx - p.x, this.q.jz - p.z) < 5) { if (s.kas >= 5000) L.push({ t: `Ambil kas ${rupiah(bulat(s.kas))}`, k: L.length ? 'dua' : '', f: () => this.ambil() }); L.push({ t: 'Buka buku usaha', k: 'dua', f: () => G.ponsel.buka('usaha') }); } }
  ambil() { const s = this.s, n = bulat(s.kas); if (n < 500) return; s.kas = 0; this.G.uang(n); this.G.toast(`Kas diambil. +${rupiah(n)}`, 'ok'); }
  // ---- kabar dari kurir: tiap jawaban mengubah semangat atau nama baik ----
  semangat(q, v) { q.m = clamp(q.m + v); if (q.m > 0.12) return; const s = this.s; s.k = s.k.filter((o) => o !== q); if (!s.k.length) { this.tk?.hapus(); this.tk = null; } this.G.ponsel.pesan(q.n, 'Maaf, Bos. Saya cari kerja yang ada payungnya. Terima kasih untuk semuanya.'); this.G.toast(`${q.n} berhenti jadi kurir.`, 'bad', 4600); }
  kejadian() {
    const G = this.G, s = this.s; if (!s.k.length) return; const q = acak(s.k), n = q.n, semua = (v) => [...s.k].forEach((o) => this.semangat(o, v)), P = (t, d = 2500) => setTimeout(() => G.ponsel.pesan(n, t), d), T = (harga, isi, kecil, ya, tidak, cb, cbT) => G.ponsel.tawaran({ judul: 'Kabar dari kurir', harga: harga ? rupiah(harga) : '', isi, kecil, ya, tidak, cb: () => { if (harga && !G.bayar(harga)) return cbT(); cb(); G.save(); }, cbT: () => { cbT(); G.save(); } });
    [() => T(25000, `${n} bocor ban di ${acak(JALAN)}.`, 'Kirim uang servis, atau dia menuntun sepedanya pulang.', 'Kirim uang', 'Biarkan', () => { this.semangat(q, 0.18); P('Terima kasih, Bos! Sudah jalan lagi.'); }, () => { P('Sampai juga, Bos. Enam kilometer. Jalan kaki.'); this.semangat(q, -0.22); }),
      () => T(0, `Hujan deras. ${n} minta izin berteduh dulu.`, 'Kalau berteduh, antarannya telat sedikit.', 'Berteduhlah', 'Jalan terus', () => { s.kas = Math.max(0, s.kas * 0.95); this.semangat(q, 0.12); P('Siap, Bos. Di sini ada gorengan juga.'); }, () => { this.semangat(q, -0.18); if (R() < 0.4) { s.rep = Math.max(0, s.rep - 1); P('Paketnya basah, Bos. Saya juga.'); } else P('Sampai, Bos. Sepatunya jadi akuarium.'); }),
      () => T(40000, 'Pelanggan bilang paketnya penyok.', 'Ganti rugi menjaga nama baik Gowes Ekspres.', 'Ganti rugi', 'Tolak', () => { s.rep += 2; G.ponsel.pesan('Pelanggan', 'Cepat sekali ditanggapi. Besok saya kirim lewat sini lagi.'); }, () => { s.rep = Math.max(0, s.rep - 2); G.ponsel.pesan('Pelanggan', 'Baik. Saya ceritakan ke grup RT, ya.'); }),
      () => T(30000, `Hari ini ${n} ulang tahun.`, 'Belikan kue untuk semua kurir?', 'Belikan kue', 'Nanti saja', () => { semua(0.12); P('Bos! Lilinnya ditiup Ucok duluan. Terima kasih!'); }, () => { P('Tidak apa-apa, Bos. Saya juga hampir lupa.'); this.semangat(q, -0.12); }),
      () => T(0, 'Toko besar minta 50 paket diantar hari ini.', `Kas bertambah ${rupiah(bulat(28000 * s.k.length))}, tapi semua kurir lembur.`, 'Ambil', 'Tolak', () => { s.kas = Math.min(this.muat, s.kas + bulat(28000 * s.k.length)); P('Beres semua, Bos. Kaki saya sudah tidak terasa.'); semua(-0.12); }, () => { semua(0.05); P('Terima kasih, Bos. Hari ini bisa makan malam di rumah.'); })][Math.floor(R() * 5)]();
  }
  // ---- kiriman antarkota: diantar sendiri oleh pemain dari kios ----
  kiriman() {
    const G = this.G, s = this.s, d = G.akrab.hari; if (this.kd === d && this.kr.length) return this.kr; this.kd = d; this.kr = []; if (!this.q) return this.kr; const dari = { x: this.q.jx, y: this.q.jy, z: this.q.jz, nama: 'Gowes Ekspres', area: 'Pusat Kota' }, T = TUJUAN.filter((t) => !t[3] || s.up[t[3]]).sort(() => R() - 0.5).sort((a, b) => (b[3] ? 1 : 0) - (a[3] ? 1 : 0)).slice(0, 3), J = JENIS.kurir;
    for (const [, x, z] of T) { const H = G.jobs.rumah.map((h) => ({ h, e: Math.hypot(h.x - x, h.z - z) })).sort((a, b) => a.e - b.e), h = H[Math.floor(R() * 5)].h, r = route(dari, h) || [], L = pathLen(r); if (!L) continue; const naik = r.reduce((a, p, i) => a + (i ? Math.max(0, p.y - r[i - 1].y) : 0), 0); this.kr.push({ id: 'kurir', J, dari, ke: [{ x: h.x, y: h.y, z: h.z, area: namaTempat(h.x, h.z) }], L, naik, bayar: bulat((60000 + L * 52 + naik * 420) * (1 + Math.min(0.4, s.rep * 0.015)) * (1 + 0.035 * (G.S.lv - 1))), batas: Math.round(L / 4.6 + naik * 1.6 + 60), isi: acak(ISI), untuk: acak(['Bu Camat', 'Pak Lurah', 'Toko Makmur', 'Klinik Sehat', 'Mang Ujang', 'Uni Rina']), kunci: '', ush: 1 }); } return this.kr;
  }
  selesai(m) { const s = this.s; if (!m.ush || !s) return; s.rep += 2; this.kr = this.kr.filter((o) => o.isi !== m.isi || o.L !== m.L); this.G.toast('Nama baik Gowes Ekspres naik.', 'ok', 3600); }
  // ---- aplikasi Usaha ----
  tekan(v) {
    const G = this.G, S = G.S, s = this.s, [a, b] = (v || '').split('.'); if (a === 'sari') { G.ponsel.tutup(); return G.akrab.tunjuk('sari'); } if (!s) return; if (a === 'kas') this.ambil(); if (a === 'kios' && this.q) { G.ponsel.tutup(); if (G.misi) return G.toast('Selesaikan ordermu dulu.'); return G.navigasi({ nama: 'Gowes Ekspres', x: this.q.jx, z: this.q.jz, ik: 'kurir' }); }
    if (a === 'rekrut' && s.k.length < this.slot) { const c = this.calon(); if (c && G.bayar(UPAH[s.k.length])) { s.k.push({ n: c[0], m: 0.7 }); G.audio.duit(); G.toast(`${c[0]} bergabung dengan Gowes Ekspres.`, 'ok', 3800); } }
    if (a === 'traktir' && s.tr !== G.akrab.hari && G.bayar(15000 * s.k.length)) { s.tr = G.akrab.hari; for (const q of s.k) q.m = clamp(q.m + 0.16); G.audio.duit(); G.toast('Semua kurir dapat bakso. Semangat naik!', 'ok'); }
    if (a === 'beli' && MODALNYA[b] && !s.up[b] && G.bayar(MODALNYA[b][1])) { s.up[b] = 1; this.kr = []; G.audio.menang(); G.toast(`${MODALNYA[b][0]} siap dipakai.`, 'ok', 3800); }
    if (a === 'antar' && !G.misi) { const o = this.kiriman()[+b]; if (o) { G.ponsel.tutup(); G.ponsel.terima(o); return; } } G.save(); if (G.ponsel.on) G.ponsel.gambar();
  }
  calon() { const L = this.s.k.map((q) => q.n); return ORANG.find(([n]) => !L.includes(n)); }
  layar() {
    const G = this.G, S = G.S, s = this.s; if (!s) return `<div class="hpk aktif"><h4>Usaha kurir</h4><p>Sari ingin membuka usaha kurir di alun-alun. Modalnya ${rupiah(MODAL)}.</p><button class="tbl kecil2" data-h="ush:sari">Tunjukkan jalan ke Sari</button></div>`; const c = this.calon(), n = s.k.length, hb = (x) => (S.uang < x ? 'disabled' : ''), j = (x) => (x / 1000).toFixed(1).replace('.', ',') + ' km';
    return `<div class="hpk aktif"><h4>Kas Gowes Ekspres<em>${rupiah(bulat(s.kas))}</em></h4><div class="bar"><i style="width:${Math.round(s.kas / this.muat * 100)}%"></i></div><small>Muat sampai ${rupiah(this.muat)}. Masuk sekitar ${rupiah(Math.round(this.laju / 100) * 100)} per menit. Nama baik ${s.rep}.</small><div class="deret"><button class="tbl dua kecil2" data-h="ush:kios">Ke kios</button><button class="tbl kecil2" data-h="ush:kas" ${s.kas < 500 ? 'disabled' : ''}>Ambil kas</button></div></div>
    <h5>Kurir, ${n} dari ${this.slot}</h5>${s.k.map((q) => `<div class="hpk"><h4>${q.n}<em class="smg">${q.m > 0.66 ? 'Penuh semangat' : q.m > 0.36 ? 'Biasa saja' : 'Lesu'}</em></h4><small>${ORANG.find((o) => o[0] === q.n)?.[1] || ''}</small><div class="bar"><i style="width:${Math.round(q.m * 100)}%;background:${q.m > 0.36 ? '#3fbf74' : '#e0563a'}"></i></div></div>`).join('')}
    <div class="hpk lebar"><div class="deret">${n ? `<button class="tbl dua kecil2" data-h="ush:traktir" ${s.tr === G.akrab.hari ? 'disabled' : hb(15000 * n)}>${s.tr === G.akrab.hari ? 'Sudah ditraktir hari ini' : `Traktir bakso ${rupiah(15000 * n)}`}</button>` : ''}${c && n < this.slot ? `<button class="tbl kecil2" data-h="ush:rekrut" ${hb(UPAH[n])}>Rekrut ${c[0]}${UPAH[n] ? ' ' + rupiah(UPAH[n]) : ''}</button>` : ''}</div></div>
    <h5>Kiriman antarkota</h5>${this.kiriman().map((o, i) => `<div class="hpk"><h4>${o.isi}<em>${rupiah(o.bayar)}</em></h4><small>Dari kios ke ${o.ke[0].area}. ${j(o.L)}.</small><button class="tbl kecil2" data-h="ush:antar.${i}" ${G.misi ? 'disabled' : ''}>Antar sendiri</button></div>`).join('')}
    <h5>Kembangkan usaha</h5>${Object.entries(MODALNYA).map(([k, [t, h, d]]) => `<div class="hpk"><h4>${t}<em>${s.up[k] ? 'Punya' : rupiah(h)}</em></h4><small>${d}</small>${s.up[k] ? '' : `<button class="tbl kecil2" data-h="ush:beli.${k}" ${hb(h)}>Beli</button>`}</div>`).join('')}`;
  }
}
