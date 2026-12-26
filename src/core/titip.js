// Kode pindah: simpanan dipadatkan lalu dititipkan sebentar di server online, dan perangkat lain mengambilnya dengan 6 angka (server/online/titip.js).
import { ALAMAT } from '../net/awan.js';
import { ambil } from './waktu.js';
const PANGKAL = ALAMAT.replace(/^ws/, 'http'), BERAT = 295e3, BONGKAR = 12e6;
export const TAUT = 'https://gowes-nusantara.vercel.app/#pindah=';
const PESAN = { besar: 'Simpanannya terlalu besar untuk kode pindah. Pakai ekspor ke berkas.', sering: 'Terlalu sering dicoba. Tunggu 10 menit, lalu coba lagi.', salah: 'Kodenya tidak ditemukan. Cek lagi angkanya, atau buat kode baru.', terpakai: 'Kode ini sudah dipakai. Buat kode baru di perangkat lama.' };
// Alamat server online dihalangi di sebagian jaringan. Kalau tidak tersambung, permintaan yang sama dikirim lewat alamat web game (api/pindah.js), dan jalur yang berhasil dipakai terus.
let memutar = false;
async function sambung(jalur, body) {
  if (!memutar) try { return await fetch(PANGKAL + jalur, { method: 'POST', body, signal: AbortSignal.timeout?.(jalur === '/titip' ? 15000 : 9000) }); } catch (e) { if (navigator.onLine === false) throw e; }
  const r = await ambil('/api/pindah?k=' + jalur.slice(1), { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, batas: 25000 }); memutar = true; return r;
}
export const lewatMana = () => (memutar ? 'jalur kedua' : 'langsung');
async function panggil(jalur, body) {
  let r; try { r = await sambung(jalur, body); } catch { throw new Error(navigator.onLine === false ? 'Tidak ada internet. Pakai ekspor ke berkas.' : 'Server tidak bisa dihubungi. Coba lagi sebentar, atau pakai ekspor ke berkas.'); }
  if (r.ok) return r; let g = ''; try { g = (await r.json()).galat; } catch { /* bukan jawaban server kita */ } throw new Error(PESAN[g] || 'Server sedang sibuk. Coba lagi sebentar, atau pakai ekspor ke berkas.');
}
const alir = async (b, jenis, batas) => { const rd = new Blob([b]).stream().pipeThrough(jenis).getReader(), L = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > batas) { rd.cancel().catch(() => {}); throw new Error(PESAN.besar); } L.push(value); } const o = new Uint8Array(n); n = 0; for (const v of L) { o.set(v, n); n += v.length; } return o; };
// { kode, kunci, sampai }
export async function titipkan(teks) { let b = new TextEncoder().encode(teks); if (typeof CompressionStream === 'function') b = await alir(b, new CompressionStream('gzip'), BONGKAR); if (b.length > BERAT) throw new Error(PESAN.besar); const j = await (await panggil('/titip', new Blob([b], { type: 'text/plain' }))).json(); return { kode: j.kode, kunci: j.kunci, sampai: Date.now() + j.sisa }; }
export async function ambilTitipan(kode) {
  let b = new Uint8Array(await (await panggil('/ambil', kode)).arrayBuffer()); if (b[0] === 31 && b[1] === 139) { if (typeof DecompressionStream !== 'function') throw new Error('Browser ini terlalu lama untuk kode pindah. Pakai ekspor ke berkas.'); b = await alir(b, new DecompressionStream('gzip'), BONGKAR); } return new TextDecoder().decode(b);
}
// ada | diambil | habis
export const keadaanTitipan = async (q) => (await (await panggil('/titipan', `${q.kode} ${q.kunci}`)).json()).k;
export const batalkanTitipan = (q) => panggil('/batal', `${q.kode} ${q.kunci}`).catch(() => {});
