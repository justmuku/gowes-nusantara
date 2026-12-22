// Pemuat berkas biner. Di web berkasnya dipadatkan (.binz) saat dibangun; di APK dibaca apa adanya.
const D = document.documentElement.dataset, padat = D.gz !== undefined && typeof DecompressionStream !== 'undefined', janji = new Map();
export const laju = { n: 0, total: padat ? +D.gz || 0 : 0, lapor: null };
const hitung = () => new TransformStream({ transform(c, k) { laju.n += c.byteLength; laju.lapor?.(laju); k.enqueue(c); } });
async function ambil(u) {
  for (let i = 0; ; i++) {
    const n0 = laju.n; try {
      if (padat) { const r = await fetch(u + 'z'); if (r.ok && r.body) return await new Response(r.body.pipeThrough(hitung()).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
      const r = await fetch(u); if (!r.ok) throw new Error('berkas ' + u.split('/').pop() + ' tidak ditemukan'); return await r.arrayBuffer();
    } catch (e) { if (!padat || i > 2) throw e; laju.n = n0; await new Promise((ok) => setTimeout(ok, 900 * (i + 1))); }
  }
}
export function bin(u) { const p = janji.get(u); if (p) { janji.delete(u); return p; } return ambil(u); }
// mulai mengunduh lebih awal supaya semua berkas besar berjalan bersamaan
export function duluan(L) { if (padat) for (const u of L) if (!janji.has(u)) { const p = ambil(u); p.catch(() => {}); janji.set(u, p); } return padat; }
export const terunduh = () => Promise.all([...janji.values()]);
