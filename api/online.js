// Jumlah orang yang sedang main online: { n, d: { samudra, sumbar } }. Ditahan 20 detik di CDN, jadi berapa pun orang yang membuka menu, server permainan hanya ditanya sekali.
// n = null berarti server utama tidak bisa ditanya (misalnya jatah hariannya habis); menu menyembunyikan angkanya.
const SERVER = 'https://online.gowes-nusantara.workers.dev/jumlah';
export async function GET() {
  let n = null, p; try { const r = await fetch(SERVER, { signal: AbortSignal.timeout(4000) }); if (r.ok) { const d = await r.json(); if (Number.isInteger(d.n) && d.n >= 0) { n = d.n; if (d.d && typeof d.d === 'object') p = Object.fromEntries(Object.entries(d.d).slice(0, 20).filter(([, v]) => Number.isInteger(v) && v >= 0)); } } } catch { /* tidak terjangkau */ }
  return new Response(JSON.stringify({ n, d: p }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': `public, max-age=5, s-maxage=${n === null ? 45 : 20}, stale-while-revalidate=40` } });
}
