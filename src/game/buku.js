// Buku Nusantara: album yang terisi dari berkunjung, memotret hewan & kendaraan, mencicipi makanan, dan menangkap momen langka.
import * as THREE from 'three';
import { V } from '../vehicles/models.js';
import { MAKAN } from './kedai.js';
import { U } from '../gfx/material.js';
import { region } from '../world/map.js';
import { SUMBAR, KDG, LUAR, kunciLM } from '../world/daerah.js';
import { JAJAN_SB } from './sumbar_data.js';
import { JAJAN_KD } from './banjar_data.js';
import { IKAN } from './ikan.js';
import { rupiah } from '../core/util.js';
export const SATWA = { kerbau: ['Kerbau', 'Sawah'], sapi: ['Sapi bali', 'Sabana dan sawah'], kambing: ['Kambing', 'Kampung dan kebun teh'], kuda: ['Kuda', 'Sabana Timur'], rusa: ['Rusa', 'Sabana dan hutan'], kucing: ['Kucing', 'Kota dan kampung'], anjing: ['Anjing kampung', 'Kampung dan pantai'], monyet: ['Monyet ekor panjang', 'Hutan dan Lembah Karst'], komodo: ['Komodo', 'Pulau Karang'], biawak: ['Biawak', 'Hutan dan Lembah Karst'], jago: ['Ayam jago', 'Kampung'], ayamb: ['Ayam betina', 'Kampung'], pitik: ['Anak ayam', 'Selalu dekat induknya'], bebek: ['Bebek', 'Sawah'], kuntul: ['Kuntul', 'Sawah, sering menumpang kerbau'], merpati: ['Merpati', 'Kota'], merak: ['Merak', 'Sabana, jarang muncul'] };
export const JALAN = { angkot: ['Angkot', 'Kota dan desa'], bajaj: ['Bajaj', 'Kota'], becak: ['Becak', 'Kota dan kampung'], bentor: ['Bentor', 'Kota dan kampung'], delman: ['Delman', 'Kota dan kampung'], ojol: ['Ojek online', 'Kota'], gerobak: ['Tukang bakso', 'Pinggir jalan'], mieayam: ['Tukang mie ayam', 'Pinggir jalan'], sayur: ['Tukang sayur', 'Pagi di kampung'], kerupuk: ['Tukang kerupuk', 'Jalan desa'], galon: ['Pengantar galon', 'Kota dan kampung'], petani: ['Petani bersepeda', 'Jalan desa'], anaksd: ['Anak sekolah', 'Kampung'], goweser: ['Pesepeda balap', 'Jalan raya'], bus: ['Bus antarkota', 'Jalan raya'], busmini: ['Bus desa', 'Jalan antardesa'], truk: ['Truk barang', 'Jalan raya'], pasir: ['Truk pasir', 'Jalan raya'], tangki: ['Truk tangki', 'Jalan raya'], ambulans: ['Ambulans', 'Jarang lewat'], pickup: ['Pikap', 'Jalan desa'], roda3: ['Motor roda tiga', 'Kampung'], bendi: ['Bendi', 'Kota di Sumatera Barat'], angkotsb: ['Angkot Ranah', 'Jalanan Sumatera Barat'], sate: ['Tukang sate Padang', 'Pinggir jalan di Sumatera Barat'] };
const SETEMPAT = SUMBAR ? { delman: 'bendi', angkot: 'angkotsb', gerobak: 'sate' } : {}; // kendaraan yang berganti rupa di wilayah ini
export const MOMEN = { terbit: ['Matahari terbit', 'Hadapkan kamera ke timur sekitar pukul enam pagi'], terbenam: ['Matahari terbenam', 'Hadapkan kamera ke barat sekitar pukul setengah enam sore'], pelangi: ['Pelangi', 'Muncul setelah hujan, di seberang matahari'], hujan: ['Hujan deras', 'Potret jalan saat hujan sedang deras'], kabut: ['Kabut pagi', 'Dataran tinggi atau kebun teh, pagi hari'], malam: ['Lampu kota', 'Potret kota di malam hari'], bintang: ['Langit berbintang', 'Arahkan ke atas, malam cerah, jauh dari kota'], puncak: ['Swafoto di puncak', 'Kamera depan di Menara Pandang Puncak'] };
// [kunci simpanan, nama bagian, daftar, gelar saat lengkap]
export const BAGIAN = { tempat: ['Tempat', KDG ? 'Penjelajah Banua' : SUMBAR ? 'Penjelajah Ranah' : 'Penjelajah Nusantara'], satwa: ['Satwa', 'Sahabat Satwa'], jalan: ['Jalanan', 'Pengamat Jalanan'], kuliner: ['Kuliner', 'Raja Kuliner'], ikan: ['Ikan', 'Pemancing Sejati'], momen: ['Momen', 'Pemburu Momen'] };
export const TAHAP = [[0.25, 1], [0.5, 1], [0.75, 1], [1, 2]]; // [bagian terisi, poin keahlian]
export const daftar = (G, b) => (b === 'tempat' ? G.world.LM.map((l, i) => [kunciLM(i), l[1]]) : b === 'satwa' ? Object.entries(SATWA) : b === 'jalan' ? Object.entries(JALAN) : b === 'kuliner' ? Object.entries(MAKAN) : b === 'ikan' ? Object.values(IKAN).map((v) => [v.id, [v.nama, v.ket]]) : Object.entries(MOMEN)).map(([k, v]) => ({ k, nama: Array.isArray(v) ? v[0] : v, ket: b === 'tempat' ? '' : b === 'kuliner' ? (JAJAN_SB[k] ? 'Dijual di Sumatera Barat' : JAJAN_KD[k] ? 'Dijual di Kandangan' : v[1] ? 'Dijual di warung' : 'Pemberian orang yang kamu kenal') : v[1] }));
export const punya = (S, b, k) => (b === 'tempat' ? !!S.nemu?.[k] : !!S.buku?.[b]?.[k]);
export const isi = (G, b) => { const L = daftar(G, b), n = L.filter((q) => punya(G.S, b, q.k)).length; return { n, m: L.length, f: n / L.length }; };
export const gelar = (S) => S.buku?.gelar || '';
const _p = new THREE.Vector3(), _d = new THREE.Vector3();
export class Buku {
  constructor(G) { this.G = G; this.T = 0; }
  // ---- isi baru ----
  catat(b, k, diam) {
    const G = this.G, S = G.S; if (b !== 'tempat') { if (S.buku?.[b]?.[k]) return false; S.buku = { ...S.buku, [b]: { ...S.buku?.[b], [k]: 1 } }; } const q = daftar(G, b).find((x) => x.k === k); if (!q) return false;
    if (b !== 'tempat') { const n = (b === 'momen' ? 15000 : b === 'kuliner' ? 3000 : 6000) + 500 * S.lv; G.uang(n); G.xp(b === 'momen' ? 60 : 25); if (!diam) G.toast(`${q.nama} masuk Buku Nusantara. +${rupiah(n)}`, 'ok', 4200); } this.tahap(b); return q.nama;
  }
  tahap(b) { const G = this.G, S = G.S, { n, m, f } = isi(G, b), T = S.buku?.t || {}; const kt = b === 'tempat' && LUAR ? (KDG ? 'tempath' : 'tempatb') : b; let i = T[kt] || 0, dpt = 0; while (i < TAHAP.length && f >= TAHAP[i][0] - 1e-6) { dpt += TAHAP[i][1]; i++; } if (!dpt) return; S.buku = { ...S.buku, t: { ...T, [kt]: i } }; S.poin = (S.poin || 0) + dpt; if (i === TAHAP.length) { S.buku.gelar = BAGIAN[b][1]; G.audio.menang(); } setTimeout(() => G.toast(i === TAHAP.length ? `Halaman ${BAGIAN[b][0]} lengkap! Gelar baru: ${BAGIAN[b][1]}` : `Halaman ${BAGIAN[b][0]}: ${n} dari ${m}. +${dpt} poin keahlian`, 'ok', 5000), 700); G.save(); }
  // simpanan lama: tempat yang sudah dikunjungi langsung dihitung
  mulai() { this.tahap('tempat'); }
  makan(id) { if (MAKAN[id]) this.catat('kuliner', id); }
  // ---- kamera: apa yang sedang dibidik ----
  bidik(depan) {
    const G = this.G, c = G.cam, S = G.S, tb = Math.tan(c.fov * 0.00873); c.updateMatrixWorld(); c.getWorldDirection(_d); let b = null, bd = 0.045; const coba = (jn, k, o, H) => { const L = Math.hypot(o.x - c.position.x, o.z - c.position.z); if (L > 45 || L < 0.6) return; _p.set(o.x, o.y + H * 0.5, o.z).project(c); if (_p.z > 1 || Math.abs(_p.x) > 0.85 || Math.abs(_p.y) > 0.9) return; const u = H / (2 * L * tb) * (1 - 0.45 * Math.hypot(_p.x, _p.y)) * (punya(S, jn, k) ? 0.6 : 1); if (u > bd && this.tampak(o)) { bd = u; b = [jn, k]; } };
    this.hewan = 0; if (!depan) { for (const h of G.satwa.L) if (SATWA[h.t]) coba('satwa', h.t, h, Math.max(V[h.t].H, V[h.t].L * 0.45) * (h.s || 1)); for (const v of G.traffic.near) { const k = SETEMPAT[v.t] || v.t; if (JALAN[k]) coba('jalan', k, v, V[v.t].H); } }
    this.hewan = b?.[0] === 'satwa' ? 1 : 0; if (b && !punya(S, ...b)) return b; const m = this.momen(depan); return m && !punya(S, 'momen', m) ? ['momen', m] : b || (m && ['momen', m]);
  }
  // tidak terhalang bangunan
  tampak(o) { const w = this.G.world, c = this.G.cam.position, L = Math.hypot(o.x - c.x, o.z - c.z), n = Math.floor(L / 1.5); for (let i = 1; i < n; i++) { const t = i / n; if (w.diRumah(c.x + (o.x - c.x) * t, c.z + (o.z - c.z) * t, 0)) return false; } return true; }
  momen(depan) {
    const G = this.G, w = G.sky.cuaca, s = G.sky.dir, jam = G.S.jam, dl = Math.hypot(_d.x, _d.z) || 1, sl = Math.hypot(s.x, s.z) || 1, k = (_d.x * s.x + _d.z * s.z) / dl / sl, g = region(G.p.x, G.p.z), nt = U.uNight.value;
    if (depan) return Math.hypot(G.p.x - G.world.LM[3][2], G.p.z - G.world.LM[3][3]) < 45 ? 'puncak' : null;
    if (w.pelangi > 0.3 && k < -0.55) return 'pelangi'; if (jam > 5.3 && jam < 7.1 && k > 0.8 && w.gelap < 0.45) return 'terbit'; if (jam > 16.8 && jam < 18.6 && k > 0.8 && w.gelap < 0.45) return 'terbenam';
    if (w.hujan > 0.55) return 'hujan'; if (w.kabut > 5 && jam < 10) return 'kabut'; if (nt > 0.85 && g.kota > 0.6 && _d.y < 0.3) return 'malam'; if (nt > 0.85 && g.kota < 0.2 && _d.y > 0.28 && w.awan < 0.6 && w.gelap < 0.3) return 'bintang'; return null;
  }
  // label kecil di layar kamera
  nama([b, k]) { return daftar(this.G, b).find((q) => q.k === k)?.nama || ''; }
}
