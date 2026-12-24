// Laporan pemain online. Yang dilaporkan banyak orang berbeda dalam sepekan ditahan dulu dari main online.
// POST { id, p } melaporkan pemain p; POST { id, cek: 1 } -> { tahan: 0 | 1 } untuk diri sendiri. id = kunci rahasia pemain, p = sidik umumnya.
import { createHash } from 'node:crypto';
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, KUNCI = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN, BATAS = 8, UMUR = 7 * 86400;
const sidik = (id) => createHash('sha256').update('gowes-nusantara:' + id).digest('hex').slice(0, 12), CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const jawab = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS } });
async function redis(L) { const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + KUNCI, 'Content-Type': 'application/json' }, body: JSON.stringify(L) }); if (!r.ok) throw new Error('redis ' + r.status); return (await r.json()).map((q) => { if (q.error) throw new Error(q.error); return q.result; }); }
export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }
export async function POST(req) {
  if (!URL_ || !KUNCI) return jawab({ e: 'belum' }, 503); let b; try { const t = await req.text(); if (t.length > 300) return jawab({ e: 'isi' }, 413); b = JSON.parse(t); } catch { return jawab({ e: 'isi' }, 400); } if (typeof b?.id !== 'string' || !/^[a-z0-9]{20,40}$/.test(b.id)) return jawab({ e: 'isi' }, 400);
  const h = sidik(b.id); try {
    if (b.cek) return jawab({ tahan: (await redis([['SCARD', 'gn:lp:' + h]]))[0] >= BATAS ? 1 : 0 }); if (typeof b.p !== 'string' || !/^[0-9a-f]{12}$/.test(b.p) || b.p === h) return jawab({ e: 'isi' }, 400);
    // satu pelapor paling banyak sepuluh laporan sehari
    const [n] = await redis([['INCR', 'gn:lq:' + h], ['EXPIRE', 'gn:lq:' + h, 86400]]); if (n > 10) return jawab({ e: 'cepat' }, 429); await redis([['SADD', 'gn:lp:' + b.p, h], ['EXPIRE', 'gn:lp:' + b.p, UMUR]]); return jawab({ ok: 1 });
  } catch (e) { console.error(e); return jawab({ e: 'sibuk' }, 503); }
}
