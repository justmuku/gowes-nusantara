// Jumlah kunjungan (web dan aplikasi jadi satu angka), tampil kecil di menu utama dan halaman pembuka web, di samping pilihan bahasa.
// Angkanya disimpan di Abacus (abacus.jasoncameron.dev), layanan penghitung gratis tanpa akun; yang dikirim hanya "tambah satu".
// Satu kunjungan = membuka game lagi setelah lebih dari 30 menit ditinggal; memuat ulang atau pindah aplikasi sebentar tidak ikut dihitung.
import { app } from '../core/alat.js';
import { bahasa } from '../i18n/bahasa.js';
const RUMAH = 'gowes-nusantara.vercel.app', KE = (a) => `https://abacus.jasoncameron.dev/${a}/${RUMAH}/kunjungan`, KUNCI = 'gowes-kunjung', JEDA = 18e5, aktif = (app || location.hostname === RUMAH) && !window.__uji;
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } }, simpan = (q) => { try { localStorage.setItem(KUNCI, JSON.stringify(q)); } catch {} };
let jumlah = baca().n || 0, jalan = null, tc = 0;
const gambar = () => { if (jumlah > 0) for (const e of document.querySelectorAll('[data-kj]')) { e.hidden = false; e.textContent = bahasa === 'en' ? `${jumlah.toLocaleString('en-US')} ${jumlah === 1 ? 'visit' : 'visits'}` : `${jumlah.toLocaleString('id-ID')} kunjungan`; } };
async function ambil(a) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(KE(a), { signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }), n = r.ok ? +(await r.json()).value : 0; return n > 0 ? n : 0; } finally { clearTimeout(t); } }
// isi semua elemen [data-kj]; angkanya disembunyikan selama belum diketahui (luring atau layanannya sedang mati)
export function kunjungan() {
  if (!aktif) return; gambar(); if (jalan || Date.now() - tc < 6e4) return; tc = Date.now(); const q = baca(), baru = !(Date.now() - q.t < JEDA);
  jalan = ambil(baru ? 'hit' : 'get').catch(() => 0).then((n) => { if (n) jumlah = n; if (n || !baru) simpan({ t: Date.now(), n: jumlah }); jalan = null; gambar(); });
}
if (aktif) document.addEventListener('visibilitychange', () => { const q = baca(); if (document.hidden) { if (q.t) simpan({ ...q, t: Date.now() }); } else if (!(Date.now() - q.t < JEDA)) { tc = 0; kunjungan(); } });
