// Unduhan APK terbaru: mencari alamat berkasnya, lalu mengalihkan langsung ke sana.
const AWAL = 'https://github.com/justmuku/gowes-nusantara/releases/latest/download/GowesNusantara.apk';
async function cari() {
  let u = AWAL; for (let i = 0; i < 5; i++) { if (new URL(u).hostname.endsWith('.githubusercontent.com')) return u; const r = await fetch(u, { method: 'HEAD', redirect: 'manual', headers: { 'User-Agent': 'gowes-nusantara' }, signal: AbortSignal.timeout(6000) }), l = r.headers.get('location'); if (!l) return null; u = new URL(l, u).href; } return null;
}
export async function GET() {
  const u = await cari().catch(() => null); return u ? new Response(null, { status: 302, headers: { Location: u, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } }) : new Response('Unduhan sedang tidak tersedia. Coba lagi sebentar.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
export const HEAD = GET;
