// Unduhan APK: mencari alamat berkasnya, lalu mengalihkan langsung ke sana. Tanpa ?v = versi terbaru; ?v=1.38 = tepat versi itu,
// supaya aplikasi menerima berkas yang ukuran dan sidiknya sama dengan yang ditawarkan walau versi yang lebih baru terbit di tengah jalan.
// Alamatnya harus dicari dengan GET: alamat hasil HEAD kadang bertanda tangan lain dan ditolak (401) saat dipakai mengunduh. Karena itu juga
// setiap alamat dicoba dulu beberapa bita pertamanya sebelum diberikan.
const RILIS = 'https://github.com/justmuku/gowes-nusantara/releases/', NAMA = 'GowesNusantara.apk', UA = { 'User-Agent': 'gowes-nusantara' };
async function cari(awal) {
  let u = awal; for (let i = 0; i < 5; i++) { if (new URL(u).hostname.endsWith('.githubusercontent.com')) return u; const r = await fetch(u, { redirect: 'manual', headers: UA, signal: AbortSignal.timeout(6000) }), l = r.headers.get('location'); r.body?.cancel().catch(() => {}); if (!l) return null; u = new URL(l, u).href; } return null;
}
async function bisa(u) { const r = await fetch(u, { headers: { ...UA, Range: 'bytes=0-1' }, signal: AbortSignal.timeout(6000) }); if (r.status !== 206) { r.body?.cancel().catch(() => {}); return false; } return (await r.text()) === 'PK'; }
async function alamat(awal) { for (let i = 0; i < 2; i++) { try { const u = await cari(awal); if (u && await bisa(u)) return u; } catch {} } return null; }
export async function GET(req) {
  const v = new URL(req.url).searchParams.get('v') || '', tepat = /^\d+(\.\d+){1,3}$/.test(v) ? await alamat(`${RILIS}download/v${v}/${NAMA}`) : null, u = tepat || await alamat(`${RILIS}latest/download/${NAMA}`);
  return u ? new Response(null, { status: 302, headers: { Location: u, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } }) : new Response('Unduhan sedang tidak tersedia. Coba lagi sebentar.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
export const HEAD = GET;
