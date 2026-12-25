// Jumlah orang yang sedang main online, tampil di tombol Main online di menu utama dan di halaman Main bareng.
// Ditanyakan tiap 30 detik selama ada yang menampilkannya. Kalau belum diketahui (luring, atau server utama sedang istirahat), angkanya disembunyikan.
import { ambil, JARINGAN } from '../core/waktu.js';
import { bahasa } from '../i18n/bahasa.js';
let n = null, per = {}, tn = -1e9, jalan = 0; // per = jumlah di tiap peta, untuk kartu pilihan peta (data-ol berisi nama petanya)
const teks = (n) => bahasa === 'en' ? (n ? `${n} online` : 'Nobody online yet') : n ? `${n} orang online` : 'Belum ada yang online';
const tampil = () => [...document.querySelectorAll('[data-ol]')].filter((e) => e.parentElement.offsetParent !== null || e.parentElement.getClientRects().length);
export function gambarDaring() { for (const e of document.querySelectorAll('[data-ol]')) { const p = e.dataset.ol, v = p ? per[p] ?? null : n; e.hidden = v === null; if (v !== null) { e.textContent = teks(v); e.classList.toggle('ada', v > 0); } } }
export async function daring(paksa) {
  gambarDaring(); if (!JARINGAN || jalan || document.hidden || (!paksa && performance.now() - tn < 28000) || !tampil().length) return; jalan = 1; tn = performance.now();
  try { const r = await ambil('/api/online', { batas: 6000 }), d = r.ok ? await r.json() : null; n = Number.isInteger(d?.n) && d.n >= 0 ? d.n : null; per = n !== null && d.d && typeof d.d === 'object' ? d.d : {}; } catch { n = null; per = {}; } jalan = 0; gambarDaring();
}
if (JARINGAN) { setInterval(daring, 5000); document.addEventListener('visibilitychange', () => { if (!document.hidden) daring(); }); }
