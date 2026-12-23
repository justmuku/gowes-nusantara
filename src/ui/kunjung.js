// Jumlah kunjungan versi web, tampil kecil di samping pilihan bahasa pada halaman pembuka.
// Angkanya disimpan di Abacus (abacus.jasoncameron.dev), layanan penghitung gratis tanpa akun; yang dikirim hanya "tambah satu".
// Satu kunjungan = membuka situs lagi setelah lebih dari 30 menit; memuat ulang halaman tidak ikut dihitung.
const RUMAH = 'gowes-nusantara.vercel.app', KE = (a) => `https://abacus.jasoncameron.dev/${a}/${RUMAH}/kunjungan`, KUNCI = 'gowes-kunjung', JEDA = 18e5;
let janji = null;
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } }, simpan = (q) => { try { localStorage.setItem(KUNCI, JSON.stringify(q)); } catch {} };
async function ambil(a) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(KE(a), { signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }), n = r.ok ? +(await r.json()).value : 0; return n > 0 ? n : 0; } finally { clearTimeout(t); } }
// jumlah kunjungan sampai sekarang; 0 kalau belum diketahui (luring atau layanannya sedang mati)
export function kunjungan() {
  return (janji ||= (async () => {
    if (location.hostname !== RUMAH) return 0; const q = baca(), baru = !(Date.now() - q.t < JEDA); let n = 0;
    try { n = await ambil(baru ? 'hit' : 'get'); } catch {} if (n || !baru) simpan({ t: Date.now(), n: n || q.n || 0 }); return n || q.n || 0;
  })());
}
