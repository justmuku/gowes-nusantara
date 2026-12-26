// Jalur kedua untuk kode pindah. Sebagian jaringan menghalangi alamat server online, jadi permintaannya diteruskan lewat alamat web ini.
// POST /api/pindah?k=titip|ambil|titipan|batal, isinya sama persis dengan yang dikirim langsung ke server/online/titip.js. Tidak ada yang disimpan atau dicatat di sini.
const SERVER = 'https://online.gowes-nusantara.workers.dev/', JALUR = new Set(['titip', 'ambil', 'titipan', 'batal']), BERAT = 3e5;
const KEPALA = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }, jawab = (o, status) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', ...KEPALA } });
export async function POST(req) {
  const k = new URL(req.url, 'http://x').searchParams.get('k'); if (!JALUR.has(k)) return jawab({ galat: 'cara' }, 400);
  if (+(req.headers.get('content-length') || 0) > BERAT) return jawab({ galat: 'besar' }, 413); const b = await req.arrayBuffer(); if (b.byteLength > BERAT) return jawab({ galat: 'besar' }, 413);
  // alamat pengirim diteruskan supaya batas percobaan tetap dihitung per orang
  const ip = (req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 45);
  try { const r = await fetch(SERVER + k, { method: 'POST', body: b, headers: { 'Content-Type': 'text/plain', 'X-Asal': ip || 'x' }, signal: AbortSignal.timeout(20000) }); return new Response(await r.arrayBuffer(), { status: r.status, headers: { 'Content-Type': r.headers.get('content-type') || 'application/json', ...KEPALA } }); } catch { return jawab({ galat: 'sibuk' }, 503); }
}
