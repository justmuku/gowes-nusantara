// Identitas pemain: julukan yang terbuka dari kebiasaan bermain, warna kartu, dan cara menyapa. Yang dikirim ke pemain lain hanya kuncinya,
// jadi tidak ada tulisan bebas di sini.
import { BAGIAN, isi } from './buku.js';
const km = (S) => S.stat.m / 1000;
// kunci: [julukan, cara membukanya, sudah terbuka?]
export const JULUKAN = {
  kampung: ['Anak Kampung', 'Sudah milikmu sejak awal', () => 1],
  antar: ['Tukang Antar', 'Selesaikan 10 order', (S) => S.stat.order >= 10],
  andalan: ['Kurir Andalan', 'Selesaikan 60 order', (S) => S.stat.order >= 60],
  kaki: ['Kaki Besi', 'Gowes 100 km', (S) => km(S) >= 100],
  jauh: ['Pelahap Kilometer', 'Gowes 500 km', (S) => km(S) >= 500],
  tanjak: ['Raja Tanjakan', 'Kumpulkan tanjakan 2.000 m', (S) => S.stat.naik >= 2000],
  kilat: ['Si Kilat', 'Melaju 55 km/jam', (S) => S.stat.vmax >= 55 / 3.6],
  juara: ['Juara Jalanan', 'Menang 5 balapan', (S) => S.stat.menang >= 5],
  rantau: ['Anak Rantau', 'Sampai di Sumatera Barat', (S) => !!S.bebas?.sumbar],
  banua: ['Bubuhan Banua', 'Sampai di Kandangan, Hulu Sungai Selatan', (S) => !!S.bebas?.hss],
  sultan: ['Sultan Kampung', 'Kumpulkan penghasilan Rp 3.000.000', (S) => S.stat.duit >= 3e6],
  suhu: ['Suhu Gowes', 'Capai level 20', (S) => S.lv >= 20],
  ...Object.fromEntries(Object.entries(BAGIAN).map(([k, v]) => ['b' + k, [v[1], `Lengkapi bagian ${v[0]} di Buku Nusantara`, (S, G) => S.buku?.gelar === v[1] || isi(G, k).f >= 1]])),
};
export const terbuka = (G, k) => { const q = JULUKAN[k]; if (!q) return false; try { return !!q[2](G.S, G); } catch { return false; } };
export const namaJulukan = (g) => (Object.hasOwn(JULUKAN, g?.julukan || '') ? JULUKAN[g.julukan][0] : '');
// warna kartu: [nama, warna gelap, warna terang, warna tulisan kecil]
export const KARTU = { hijau: ['Hijau sawah', '#0f3d2a', '#2f7d4f', '#d9f0dc'], malam: ['Malam kota', '#141a33', '#3b4a8c', '#d5dcf7'], senja: ['Senja', '#5a1f2e', '#d9703a', '#ffe6cf'], laut: ['Laut', '#0b3a4a', '#1f8c9c', '#d3f1f2'], merah: ['Merah putih', '#6a1018', '#c4302e', '#ffe3df'], emas: ['Emas', '#3d2c0d', '#a87a24', '#fbeecb'], ungu: ['Ungu wisteria', '#2a1840', '#7a55a8', '#ecdff8'], arang: ['Arang', '#17191c', '#454b52', '#e3e6e8'] };
export const SAPAAN = { lambai: 'Lambai', semangat: 'Kepalan tangan', hormat: 'Hormat', makasih: 'Terima kasih', tepuk: 'Tepuk tangan' };
export const KATA = ['Tanpa ucapan', 'Halo!', 'Semangat, Kak!', 'Permisi, duluan ya!', 'Ayo gowes bareng!', 'Hati-hati di jalan!', 'Assalamualaikum!', 'Sampurasun!', 'Horas!', 'Om swastiastu!', 'Monggo!', 'Baa kaba?', 'Apa habar?'];
export const statKartu = (S) => [Math.min(99999, Math.round(km(S))), Math.min(99999, S.stat.order | 0), Math.min(9999, S.stat.menang | 0)];
