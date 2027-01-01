// Bang Togar, rival tetap: menyusul di jalan, mengajak adu sprint, dan lama-lama jadi teman latihan. Jaya juga bisa diajak gowes bareng.
import { setara, TOKOH } from './cerita.js';
import { OBROL3 } from './babak3.js';
import { OBROL4 } from './babak4.js';
import { LUAR as SUMBAR } from '../world/daerah.js';
import { clamp, lerp, rupiah } from '../core/util.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)];
// tiap larik: [meremehkan, mulai mengakui, sudah jadi teman]
const LEDEK = [['Masih naik jemuran itu?', 'Kukira tadi truk sayur. Ternyata kamu.', 'Pelan sekali. Kamu gowes atau parkir?'], ['Kakimu lumayan. Sekarang buktikan.', 'Aku sengaja lewat jalan ini. Tahu kenapa?', 'Kemarin aku cuma salah makan. Ulangi.'], ['Ayo, sekali saja. Dokter bilang jangan, jadi cepat.', 'Kamu bikin aku rajin latihan lagi. Menyebalkan.', 'Yang kalah beli es teh.']];
const KALAH = [['Anginnya dari depan. Itu tidak dihitung.', 'Tali sepatuku lepas. Lain kali tidak.'], ['Oke. Yang itu sah.', 'Baiklah, besok aku latihan tanjakan.'], ['Bagus. Aku yang mengajari, kan?', 'Lututku titip salam. Dia menyerah.']], MENANG = [['Sampai ketemu minggu depan. Kalau kamu sudah sampai rumah.', 'Jemuranmu ketinggalan di jalan.'], ['Hampir. Hampir itu tetap kalah, ya.', 'Kamu habis di akhir. Simpan tenaga.'], ['Tenang, es tehnya yang murah saja.', 'Sengaja aku percepat di akhir. Biar kamu kesal.']];
const OBROL = { togar: ['Jaga jarak satu ban saja. Anginnya hilang.', 'Bahu jangan tegang. Itu setang, bukan jemuran.', 'Kalau masih kuat ngobrol, berarti masih kuat gowes.', 'Dulu aku jatuh di tikungan seperti itu. Dua kali.'], jaya: ['Lihat ujung tikungannya, bukan lubangnya.', 'Dulu aku benci pemandangan. Kecepatan bikin semuanya buram.', 'Kalau lelah bilang saja. Aku pura-pura tidak dengar.'], ...OBROL3, ...OBROL4 };
export class Togar {
  constructor(G) { this.G = G; this.t = 240; this.bT = 0; }
  get s() { return (this.G.S.tgr ||= { m: 0, k: 0 }); }
  get siap() { const c = this.G.S.crt; return !!c && !SUMBAR && (c.usai || (c.b > 4 && c.b !== 17 && this.G.cerita.lk?.di !== 'togar')); }
  get tahap() { const s = this.s, n = s.m + s.k, c = this.G.S.crt; return c?.usai || c?.b > 15 || n >= 6 || this.G.akrab.hati('togar') >= 3 ? 2 : n >= 2 ? 1 : 0; }
  pamit() { return acak(['Aku duluan. Kapan-kapan kutantang lagi.', 'Duluan, ya. Latihan dulu sana.', 'Aku lanjut. Jangan lupa minum.']); }
  get sibuk() { const G = this.G; return G.balap || G.p.crash > 0 || G.misi || G.mampir || G.kk.on || G.ponsel.on || G.ponsel.tw || G.cerita.bc || G.cerita.bawaan || G.acak.e || G.bareng?.on || G.paused; }
  step(dt) {
    const G = this.G, p = G.p, K = G.kawan; if (this.nt && !G.kk.on && p.v > 1.2 && !G.balap) { const n = this.nt; this.nt = null; K.ajak(n, G.JRS[n], 480); this.x0 = G.S.stat.m; this.bT = 25; }
    if (K.bareng && this.x0 !== undefined) { if ((this.bT -= dt) < 0) { this.bT = 55 + R() * 45; G.toast(`${TOKOH[K.n].nama}: “${acak(OBROL[K.n])}”`, '', 5200); } this.nk = K.n; } else if (this.x0 !== undefined && !this.nt && !G.balap) { const m = G.S.stat.m - this.x0; this.x0 = undefined; if (m > 400 && this.nk) { G.akrab.tambah(this.nk, 8); G.toast(`${TOKOH[this.nk].nama} pamit pulang. Gowes bareng ${(m / 1000).toFixed(1).replace('.', ',')} km.`, 'ok', 4600); } }
    if (!this.siap || this.sibuk || K.ada || (this.t -= dt) > 0) return; this.t = 6; if (p.v < 3.2 || !G.acak.lintasan(p)) return; if (K.datang('togar', G.JRS.togar, () => this.tantang(1))) { this.t = 420 + R() * 260; G.toast('Ada yang menyusul dari belakang…', '', 3200); }
  }
  // ---- adu sprint ----
  tantang(jalan) {
    const G = this.G, p = G.p, K = G.acak.lintasan(p), s = this.s; if (!K || (jalan && this.sibuk)) return jalan ? 0 : G.toast('Jalannya belum aman untuk balapan. Coba lagi sebentar.'); const fee = Math.round((15000 + 3000 * Math.min(8, G.S.lv - 1)) / 1000) * 1000, L = K.L, mulai = () => { const k = clamp(0.93 + 0.018 * (s.m - s.k * 0.6), 0.86, 1.04), w = setara(p, 0, k * lerp(0.98, 1.02, R()), 0.42); if (G.S.uang < fee) return G.toast('Uangmu kurang ' + rupiah(fee - G.S.uang), 'bad'); G.mulaiBalap({ id: 'adu', tgr: 1, duel: 'Bang Togar', nama: 'Adu sprint lawan Bang Togar', fee, had: [fee * 2], pw: [w, w], n: 1, nm: ['Bang Togar'], path: () => K, dari: { x: p.x, z: p.z }, cda: 0.42, jam: G.S.jam, lv: 1 }); };
    if (!jalan) return mulai(); G.ponsel.tawaran({ judul: 'Bang Togar', harga: rupiah(fee), isi: `“${acak(LEDEK[this.tahap])}”`, kecil: `Adu sprint ${L > 950 ? (L / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(L / 10) * 10 + ' m'}. Skor sejauh ini: kamu ${s.m}, dia ${s.k}.`, ya: 'Gas!', tidak: 'Lain kali', cb: mulai });
  }
  hasil(b, pos) { if (!b.tgr) return; const G = this.G, s = this.s, h = this.tahap; if (pos === 1) s.m++; else s.k++; G.akrab.tambah('togar', 6); setTimeout(() => G.ponsel.pesan('Bang Togar', acak((pos === 1 ? KALAH : MENANG)[h])), 1800); if (this.tahap > h) setTimeout(() => G.ponsel.pesan('Bang Togar', this.tahap > 1 ? 'Capek jadi musuh terus. Kapan-kapan gowes bareng saja. Cari aku di jalan timur.' : 'Oke, kamu bukan anak kemarin sore. Aku catat.'), 6000); G.save(); }
  // tambahan pilihan saat menyapa
  sapaan(n) { const G = this.G, o = []; if (G.bareng?.on) return o; if (n === 'togar' && this.siap && !G.misi) o.push(['Adu sprint, Bang', 'adu', [['togar', 'Sekarang? Boleh. Jangan menangis, ya.']], null, null, () => setTimeout(() => this.tantang(), 150)]); if (['togar', 'jaya', 'puti', 'rajo', 'ridha', 'utuh'].includes(n) && G.akrab.hati(n) >= 2 && !G.balap) o.push(['Gowes bareng, yuk', 'bareng', [[n, 'Ayo. Naik sepedamu, aku ikut di samping.']], null, null, () => { this.nt = n; if (!G.kk.naik()) G.toast('Naik sepeda dulu, lalu jalan.'); }]); return o; }
}
