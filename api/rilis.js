// Versi APK terbaru: { v, url, besar, sidik, catatan }. Dibaca halaman web dan pemeriksa pembaruan di APK. Disimpan sebentar di CDN supaya sumbernya tidak ditanya terus.
const REPO = 'justmuku/gowes-nusantara', NAMA = 'GowesNusantara.apk', UA = { 'User-Agent': 'gowes-nusantara' };
const H = (s) => ({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': s ? `public, s-maxage=${s}, stale-while-revalidate=86400` : 'no-store' });
async function lewatApi() {
  const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { ...UA, Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(5000) }); if (!r.ok) return null; const j = await r.json(), a = (j.assets || []).find((q) => q.name === NAMA); if (!a) return null;
  return { v: String(j.tag_name).replace(/^v/i, ''), besar: a.size, sidik: String(a.digest || '').replace(/^sha256:/, ''), catatan: String(j.body || '') };
}
// kalau jatah API habis: nomornya dari pengalihan halaman rilis, ukurannya dari berkasnya
async function lewatHalaman() {
  const r = await fetch(`https://github.com/${REPO}/releases/latest`, { method: 'HEAD', headers: UA, redirect: 'manual', signal: AbortSignal.timeout(5000) }), tag = /\/tag\/(v[\d.]+)$/.exec(r.headers.get('location') || '')?.[1]; if (!tag) return null;
  const b = await fetch(`https://github.com/${REPO}/releases/download/${tag}/${NAMA}`, { headers: { ...UA, Range: 'bytes=0-1' }, signal: AbortSignal.timeout(5000) }); b.body?.cancel().catch(() => {}); if (b.status !== 206) return null; const c = await fetch(`https://raw.githubusercontent.com/${REPO}/${tag}/RELEASE_NOTES.md`, { headers: UA, signal: AbortSignal.timeout(5000) }).then((q) => (q.ok ? q.text() : '')).catch(() => '');
  return { v: tag.slice(1), besar: +(b.headers.get('content-range') || '').split('/')[1] || 0, sidik: '', catatan: c };
}
export async function GET(req) {
  const o = await lewatApi().catch(() => null) || await lewatHalaman().catch(() => null); if (!o) return new Response('{"galat":"belum tersedia"}', { status: 503, headers: H(0) });
  const host = new URL(req.url).host; return new Response(JSON.stringify({ ...o, url: `https://${host}/api/unduh` }), { headers: H(o.sidik ? 300 : 60) });
}
