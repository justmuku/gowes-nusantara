// Tempat jajan: warung, tenda, bakso, nasi padang, apotek. Isi perut & tenaga, bisa dibungkus untuk bekal.
import { SUMBAR, KDG } from '../world/daerah.js';
import { JAJAN_SB, TOKO_SB } from './sumbar_data.js';
import { JAJAN_KD, TOKO_KD, tokoKD } from './banjar_data.js';
import { nearestRoad, pointAt } from '../world/map.js';
import { clamp } from '../core/util.js';
import { diCafe } from '../world/cafe.js';
// [id, nama, harga, perut, tenaga, bisa dibawa]
export const MAKAN = {
  nasibungkus: ['Nasi bungkus ayam', 13000, 0.6, 0.15], gorengan: ['Gorengan 3 biji', 5000, 0.2, 0.05], esteh: ['Es teh manis', 4000, 0.06, 0.32], air: ['Air mineral', 4000, 0, 0.28, 1], pisang: ['Pisang', 3000, 0.14, 0.12, 1], kopi: ['Kopi hitam', 5000, 0.02, 0.5], mirebus: ['Mi rebus telur', 12000, 0.5, 0.1], pisgor: ['Pisang goreng', 6000, 0.24, 0.1], roti: ['Roti sobek', 7000, 0.28, 0.08, 1], isotonik: ['Minuman isotonik', 8000, 0.03, 0.6, 1], cokelat: ['Wafer cokelat', 5000, 0.15, 0.18, 1],
  soto: ['Soto ayam + nasi', 15000, 0.62, 0.22], lele: ['Pecel lele', 18000, 0.72, 0.15], jeruk: ['Es jeruk', 6000, 0.08, 0.36], bakso: ['Bakso kuah', 15000, 0.52, 0.2], mieayam: ['Mie ayam pangsit', 14000, 0.58, 0.15], rendang: ['Nasi rendang', 25000, 0.9, 0.2], padang: ['Nasi ayam pop', 21000, 0.8, 0.2], vitamin: ['Vitamin C', 9000, 0, 0.45, 1], ikanasap: ['Ikan asap', 0, 0.5, 0.12, 1], madu: ['Madu sabana', 0, 0.1, 0.55, 1],
};
Object.assign(MAKAN, { espresso: ['Espresso', 15000, 0.01, 0.56], cappuccino: ['Cappuccino', 22000, 0.12, 0.5], latte: ['Caffe latte', 24000, 0.15, 0.48], kopiaren: ['Kopi susu gula aren', 18000, 0.15, 0.52, 1], kopiseduh: ['Kopi seduh manual', 20000, 0.02, 0.6], croissant: ['Croissant mentega', 18000, 0.36, 0.1, 1], rotipisang: ['Roti pisang', 15000, 0.38, 0.12, 1] });
export const MENU_CAFE = KDG ? ['espresso', 'latte', 'kopiaren', 'kopiseduh', 'apam', 'croissant', 'rotipisang', 'air'] : SUMBAR ? ['espresso', 'latte', 'kopiaren', 'kawa', 'tehtalua', 'croissant', 'rotipisang', 'air'] : ['espresso', 'cappuccino', 'latte', 'kopiaren', 'kopiseduh', 'croissant', 'rotipisang', 'air'];
const TOKO = { warung0: ['Warung Bu Tini', ['nasibungkus', 'gorengan', 'esteh', 'air', 'pisang']], warung1: ['Warung Kopi Pak De', ['kopi', 'mirebus', 'pisgor', 'roti', 'air']], warung2: ['Toko Sembako Berkah', ['roti', 'isotonik', 'air', 'cokelat', 'pisang']], tenda: ['Soto Ayam Lamongan', ['soto', 'lele', 'jeruk', 'esteh', 'air']], ruko1: ['Bakso & Mie Ayam', ['bakso', 'mieayam', 'esteh', 'jeruk', 'air']], ruko2: ['RM Padang Salero', ['rendang', 'padang', 'jeruk', 'esteh', 'air']], ruko3: ['Apotek Sehat', ['vitamin', 'isotonik', 'air']] };
if (SUMBAR) { Object.assign(TOKO, TOKO_SB); } if (KDG) Object.assign(TOKO, TOKO_KD); Object.assign(MAKAN, JAJAN_SB, JAJAN_KD);
const KELILING = { sate: ['Sate Padang Ajo Ranah', ['sate', 'esteh']], bakso: ['Bakso Pak Kumis', ['bakso', 'esteh']], mieayam: ['Mie Ayam Pakde Giman', ['mieayam', 'esteh']] };
export class Kedai {
  constructor(world) { this.L = []; for (const c of world.cells) for (const o of c) { let T = TOKO[o.t]; if (!T) continue; if (KDG) { const k = tokoKD(o); if (k) T = [k[1], k[2] || T[1]]; } const f = o.t[0] === 'r' ? 5.9 : o.t.startsWith('mgruko') ? 6.1 : o.t === 'tenda' ? 1.9 : o.t === 'kdkios' ? 3.9 : o.t === 'kdwarkop' ? 1.3 : 2.7, x = o.x + Math.sin(o.yaw) * f, z = o.z + Math.cos(o.yaw) * f, n = nearestRoad(x, z); if (!n.e || n.edge > 14) continue; const a = pointAt(n.e, clamp(n.s, 3, n.e.len - 3), 0, {}), sd = (x - a.x) * -a.tz + (z - a.z) * a.tx > 0 ? 1 : -1, p = pointAt(n.e, clamp(n.s, 3, n.e.len - 3), sd * (n.e.t.hw - 0.7), {}); this.L.push({ nama: T[0], menu: T[1], x, z, y: o.y, yaw: o.yaw, jx: p.x, jz: p.z, jy: p.y, obat: o.t === 'ruko3' }); }
    for (const q of world.kopdes || []) this.L.push({ nama: 'Koperasi Merah Putih', menu: ['nasibungkus', 'roti', 'pisang', 'air', 'isotonik', 'cokelat', 'vitamin'], x: q.px, z: q.pz, y: q.y, yaw: q.yaw, jx: q.jx, jz: q.jz, jy: q.y, murah: 0.8, kopdes: q });
    { const q = world.cafe; if (q) { const [x, z] = diCafe(q, -0.9, 0.1); this.L.push({ nama: q.nama, menu: MENU_CAFE, x, z, y: q.y, yaw: q.yaw, jx: q.jx, jz: q.jz, jy: q.jy, r: 4.4, cafe: q }); } } }
  // harga di kedai ini: koperasi memberi harga anggota
  static harga(k, id) { return k?.murah ? Math.round(MAKAN[id][1] * k.murah / 500) * 500 : MAKAN[id][1]; }
  // yang bisa dibeli dari tempat berdiri / berhenti sekarang
  dekat(p, kaki) { let b = null, bd = 1e9; for (const k of this.L) { const d = Math.min(Math.hypot(k.x - p.x, k.z - p.z), kaki ? 1e9 : Math.hypot(k.jx - p.x, k.jz - p.z)); if (d < (kaki ? k.r || 2.6 : 5.2) && d < bd) { bd = d; b = k; } } return b; }
  // pedagang gerobak yang lewat: berhenti kalau ada yang mendekat pelan
  keliling(p, tr, V) { for (const v of tr.near) { const m = V[v.t]; if (!m.dagang || v.korban || v.turn || Math.hypot(v.x - p.x, v.z - p.z) > 3.8) continue; v.stop = Math.max(v.stop || 0, 5); tr.lapor?.(v, 'stop', 6); const K = KELILING[m.dagang]; return { nama: K[0], menu: K[1], v }; } return null; }
  terdekat(p) { let b = null, bd = 1e9; for (const k of this.L) { if (k.obat) continue; const d = Math.hypot(k.x - p.x, k.z - p.z); if (d < bd) { bd = d; b = k; } } return b && { k: b, d: bd }; }
}
export const BEKAL_MAKS = 5, jumlahBekal = (S) => Object.values(S.bekal || {}).reduce((a, n) => a + n, 0);
// bekal terbagi dua: yang diminum (menambah tenaga) dan yang dimakan (menambah isi perut)
const DIMINUM = new Set(['espresso', 'cappuccino', 'latte', 'kopiaren', 'kopiseduh', 'air', 'isotonik', 'vitamin', 'madu', 'esteh', 'jeruk', 'kopi', 'kawa', 'tehtalua', 'tebak']);
export const diminum = (k) => DIMINUM.has(k);
export const isiTas = (S, j) => Object.keys(S.bekal || {}).filter((k) => MAKAN[k] && S.bekal[k] > 0 && DIMINUM.has(k) === (j === 'minum')), banyakTas = (S, j) => isiTas(S, j).reduce((a, k) => a + S.bekal[k], 0);
// pilih yang paling pas dengan kekurangannya (kr 0..1): yang terbesar tanpa banyak terbuang, atau yang terkecil kalau semuanya kebesaran
export function pilihBekal(S, j, kr) { const i = j === 'minum' ? 3 : 2, L = isiTas(S, j).sort((a, b) => MAKAN[b][i] - MAKAN[a][i]); return L.find((k) => MAKAN[k][i] <= kr + 0.1) || L[L.length - 1]; }
