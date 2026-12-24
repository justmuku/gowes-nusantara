// Peringkat mingguan. Data disimpan di Upstash Redis (paket gratis) dan terhapus sendiri setelah 15 hari.
// GET  /api/peringkat          -> 50 teratas tiap kategori minggu ini; ditahan 2 menit di CDN supaya hemat perintah
// POST /api/peringkat (JSON)   -> { id, nama, lv, m, v: { jarak, naik, order, lomba }, lb, r: 1 (minta peringkatku), lalu: minggu lalu }  ;  { id, hapus: 1 } untuk berhenti ikut
import { createHash } from 'node:crypto';
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, KUNCI = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KAT = ['jarak', 'naik', 'order', 'lomba'], N = 50, UMUR = 15 * 86400;
// lomba minggu ini bergiliran; angka = waktu tercepat yang masih masuk akal (detik). Urutannya sama dengan src/game/peringkat.js
const LOMBA = [['kriterium', 165], ['lawas', 310], ['samudra', 270], ['pulau', 370]];
export const minggu = (t = Date.now()) => Math.floor((Math.floor((t + 7 * 36e5) / 864e5) - 4) / 7), awal = (m) => (m * 7 + 4) * 864e5 - 7 * 36e5; // Senin 00.00 WIB
const K = (m, k) => `gn:${m}:${k}`, sidik = (id) => createHash('sha256').update('gowes-nusantara:' + id).digest('hex').slice(0, 12);
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const jawab = (d, s = 200, c = 'no-store') => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': c, ...CORS } });
async function redis(L) { const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + KUNCI, 'Content-Type': 'application/json' }, body: JSON.stringify(L) }); if (!r.ok) throw new Error('redis ' + r.status); return (await r.json()).map((q) => { if (q.error) throw new Error(q.error); return q.result; }); }
const KASAR = /(k[o0]nt[o0]l|m[e3]m[e3]k|ng?[e3]nt[o0]t|bangs[a4]t|j[a4]nc[o0]k|p[e3]p[e3]k|puk[i1]m[a4]k|[a4]nj[i1]ng|b[a4]jing[a4]n|l[o0]nt[e3]|p[e3]l[a4]cur|t[a4][i1]k|fuck|n[i1]gg|b[i1]tch|cunt|p[o0]rn|sh[i1]t|hitler|nazi)/i;
export const nama = (s) => { const t = String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); return t.length < 2 || KASAR.test(t.replace(/[\s_.'-]/g, '')) ? 'Pesepeda' : t; };
const angka = (v, mx) => { const n = Math.floor(+v); return n > 0 && Number.isFinite(n) ? Math.min(n, mx) : 0; };

export function OPTIONS() { return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Max-Age': '86400' } }); }

export async function GET() {
  if (!URL_ || !KUNCI) return jawab({ e: 'belum' }, 503); const m = minggu();
  try {
    const R = await redis(KAT.flatMap((k) => [['ZRANGE', K(m, k), 0, N - 1, ...(k === 'lomba' ? [] : ['REV']), 'WITHSCORES'], ['ZCARD', K(m, k)]])), H = [...new Set(KAT.flatMap((_, i) => R[i * 2].filter((_, j) => j % 2 === 0)))], P = {};
    if (H.length) (await redis([['HMGET', K(m, 'p'), ...H]]))[0].forEach((q, i) => { try { P[H[i]] = JSON.parse(q); } catch { /* datanya sudah dihapus */ } });
    const L = {}, n = {}; KAT.forEach((k, i) => { const A = R[i * 2]; L[k] = []; n[k] = R[i * 2 + 1]; for (let j = 0; j < A.length; j += 2) L[k].push([A[j], P[A[j]]?.n || 'Pesepeda', P[A[j]]?.l || 1, +A[j + 1]]); });
    return jawab({ m, lb: LOMBA[m % LOMBA.length][0], L, n }, 200, 'public, max-age=20, s-maxage=120, stale-while-revalidate=600');
  } catch (e) { console.error(e); return jawab({ e: 'sibuk' }, 503); }
}

export async function POST(req) {
  if (!URL_ || !KUNCI) return jawab({ e: 'belum' }, 503); let b; try { const t = await req.text(); if (t.length > 1200) return jawab({ e: 'isi' }, 413); b = JSON.parse(t); } catch { return jawab({ e: 'isi' }, 400); }
  if (typeof b?.id !== 'string' || !/^[a-z0-9]{20,40}$/.test(b.id)) return jawab({ e: 'isi' }, 400); const h = sidik(b.id), m = minggu(), kini = Date.now();
  try {
    if (b.hapus) { await redis([m, m - 1].flatMap((w) => [...KAT.map((k) => ['ZREM', K(w, k), h]), ['HDEL', K(w, 'p'), h]])); return jawab({ ok: 1 }); }
    if (b.m !== m) return jawab({ e: 'minggu', m }, 409);
    const ip = sidik((req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || h), J = Math.floor(kini / 36e5), [boleh, kali, , lama] = await redis([['SET', `gn:j:${h}`, 1, 'EX', 15, 'NX'], ['INCR', `gn:ip:${ip}:${J}`], ['EXPIRE', `gn:ip:${ip}:${J}`, 3700], ['HGET', K(m, 'p'), h]]); if (!boleh || kali > 240) return jawab({ e: 'cepat' }, 429);
    // kenaikan yang tidak mungkin dicapai dengan bersepeda dipotong ke batas wajarnya
    let p = null; try { p = JSON.parse(lama); } catch { /* catatan rusak: dianggap baru */ } const a = p?.v || [0, 0, 0], dt = Math.max(0, (kini - (p?.t || awal(m))) / 1000), v = b.v || {}, naik = (x, i, laju, bebas) => Math.max(a[i], Math.min(angka(x, 1e8), Math.floor(a[i] + laju * dt + bebas)));
    const V = [naik(v.jarak, 0, 19, 1500), naik(v.naik, 1, 2.6, 120), naik(v.order, 2, 1 / 25, 3)], T = [], [lb, mn] = LOMBA[m % LOMBA.length]; V.forEach((x, i) => { if (x > a[i]) T.push(['ZADD', K(m, KAT[i]), x, h]); }); if (b.lb === lb && +v.lomba >= mn * 1000 && +v.lomba < 36e5) T.push(['ZADD', K(m, 'lomba'), 'LT', Math.round(+v.lomba), h]);
    T.push(['HSET', K(m, 'p'), h, JSON.stringify({ n: nama(b.nama), l: angka(b.lv, 200) || 1, t: kini, v: V })]); if (!p) for (const k of [...KAT, 'p']) T.push(['EXPIRE', K(m, k), UMUR]);
    const lalu = Number.isInteger(b.lalu) && b.lalu === m - 1, W = [...(b.r ? [m] : []), ...(lalu ? [b.lalu] : [])], n0 = T.length; for (const w of W) for (const k of KAT) T.push([k === 'lomba' ? 'ZRANK' : 'ZREVRANK', K(w, k), h], ['ZCARD', K(w, k)]);
    const R = (await redis(T)).slice(n0), baca = (o) => Object.fromEntries(KAT.map((k, i) => [k, R[o + i * 2] === null ? null : [R[o + i * 2] + 1, R[o + i * 2 + 1]]]));
    return jawab({ m, h, v: V, ...(b.r ? { p: baca(0) } : {}), ...(lalu ? { lalu: { m: b.lalu, p: baca(b.r ? 8 : 0) } } : {}) });
  } catch (e) { console.error(e); return jawab({ e: 'sibuk' }, 503); }
}
