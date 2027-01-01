// Server main online Gowes Nusantara (Cloudflare Workers + Durable Objects, paket gratis).
//   Lobi  : satu objek, mencatat ruang yang terbuka dan memilihkan ruang untuk yang baru datang.
//   Ruang : satu objek per server permainan, berisi sampai 25 orang. Kalau semua penuh, lobi membuat nama ruang baru.
// Ruang memakai WebSocket yang bisa tidur (hibernasi) dan tidak punya pewaktu sendiri, jadi waktu diam tidak memakan jatah.
// Yang dihitung Cloudflare hanya pesan masuk; pesan keluar gratis. Karena itu penyaringan jarak dilakukan di sini, bukan di HP pemain.
//   Titip : satu objek untuk kode pindah simpanan (titip.js).
// Tiap peta punya kelompok ruangnya sendiri (/main?d=sumbar), dikenali dari huruf pertama nama ruang. Aplikasi lama yang tidak menyebut peta masuk ke Pulau Samudra.
import { DurableObject } from 'cloudflare:workers';
import { titipan, Titip } from './titip.js';
export { Titip };

const MAKS = 25, PETA = { samudra: 'R', sumbar: 'S', hss: 'K' }, HURUFNYA = Object.values(PETA).join('');
const RUANG = new RegExp(`^[${HURUFNYA}][A-Z0-9]{7}$`);
const ASAL = /^(https:\/\/(gowes-nusantara(-[a-z0-9-]+)?\.vercel\.app|appassets\.androidplatform\.net)|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => HURUF[v % HURUF.length]).join('');
const DEKAT = 700, WARGA = 260, JAUH = 1900, SEGAR = 72e4; // jarak posisi rapat, jarak kiriman warga, jeda kabar untuk yang jauh (md), umur catatan ruang (md)
const TOLAK = new Set(['ob', 'usir', 'kenal', 'dah', 'penuh', 'kamu', 'daftar', 'pergi', 'pindah', 'jam']);

export default {
  async fetch(req, env) {
    const u = new URL(req.url), asal = req.headers.get('Origin');
    if (u.pathname === '/jumlah') {
      try { return Response.json(await env.LOBI.getByName('lobi').jumlah(), { headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } }); } catch { return Response.json({ n: null }, { status: 503 }); }
    }
    if (/^\/(titip|ambil|titipan|batal)$/.test(u.pathname)) return asal && !ASAL.test(asal) ? new Response('asal ditolak', { status: 403 }) : titipan(req, env, u.pathname, asal);
    if (u.pathname !== '/main') return new Response('Server main online Gowes Nusantara.\n');
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('perlu websocket', { status: 426 });
    if (asal && !ASAL.test(asal)) return new Response('asal ditolak', { status: 403 });
    const h = Object.hasOwn(PETA, u.searchParams.get('d') || '') ? PETA[u.searchParams.get('d')] : 'R', bukan = (u.searchParams.get('bukan') || '').split(',').filter((k) => RUANG.test(k)).slice(0, 12), ke = u.searchParams.get('ke') || '';
    try {
      const lobi = env.LOBI.getByName('lobi'); let k = RUANG.test(ke) && ke[0] === h && !bukan.includes(ke) ? ke : null;
      for (let i = 0; i < 6; i++) {
        k ||= await lobi.pilih(bukan, req.headers.get('CF-Connecting-IP') || '', h); if (!k) return new Response('terlalu sering', { status: 429 });
        const t = new URL(req.url); t.searchParams.set('r', k); const r = await env.RUANG.getByName(k).fetch(new Request(t, req)); if (r.status !== 409) return r; bukan.push(k); k = null;
      }
      return new Response('penuh', { status: 503 });
    } catch (e) { console.error('main', e?.message); return new Response('sibuk', { status: 503 }); }
  },
};

export class Lobi extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.R = new Map([...ctx.storage.kv.list({ prefix: 'r:' })].map(([k, v]) => [k.slice(2), v])); this.ip = new Map(); }
  simpan(k, v) { if (v) { this.R.set(k, v); this.ctx.storage.kv.put('r:' + k, v); } else if (this.R.delete(k)) this.ctx.storage.kv.delete('r:' + k); }
  // ruang yang lama tidak memberi kabar dianggap sudah kosong
  sapu(t) { for (const [k, v] of this.R) if (t - v.t > (v.n ? SEGAR : 6e4)) this.simpan(k, null); }
  // ruang terisi yang masih punya tempat didahulukan, supaya pemain berkumpul; kalau tidak ada, buka ruang baru
  pilih(bukan, ip, h = 'R') {
    const t = Date.now(); if (ip) { if (this.ip.size > 3000) this.ip.clear(); const q = this.ip.get(ip); if (!q || t - q[0] > 6e4) this.ip.set(ip, [t, 1]); else if (++q[1] > 60) return null; }
    this.sapu(t); const L = [...this.R].filter(([k, v]) => k[0] === h && v.n < MAKS && !bukan.includes(k)).sort((a, b) => b[1].n - a[1].n || a[1].s - b[1].s); if (L.length) return L[0][0];
    const k = h + acak(7); this.simpan(k, { n: 0, t, s: t }); return k;
  }
  // kabar dari ruang: jumlah orangnya sekarang. Jawabannya: 1 = orang yang sendirian di situ sebaiknya pindah ke ruang yang lebih ramai
  lapor(k, n) {
    const t = Date.now(), v = this.R.get(k); if (!n) { this.simpan(k, null); return 0; } const s = v?.s ?? t; this.simpan(k, { n, t, s }); if (n > 1) return 0;
    for (const [i, q] of this.R) if (i !== k && i[0] === k[0] && q.n && q.n < MAKS && t - q.t < 3e5 && (q.n > 1 || q.s < s || (q.s === s && i < k))) return 1; return 0;
  }
  // n = semua orang, s = jumlah ruang terisi, d = orang per peta
  jumlah() { const t = Date.now(), d = {}; let n = 0, s = 0; for (const [p, h] of Object.entries(PETA)) { d[p] = 0; for (const [k, v] of this.R) if (k[0] === h && v.n && t - v.t < SEGAR) { d[p] += v.n; n += v.n; s++; } } return { n, s, d }; }
}

export class Ruang extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
    this.O = new Map(); for (const ws of ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a) { this.O.set(ws, { ...a, t: Date.now() }); this.nama = a.r; } } this.lp = 0; this.sp = 0;
  }
  simpan(ws, o) { ws.serializeAttachment({ id: o.id, sj: o.sj, kc: o.kc, d: o.d, r: this.nama }); }
  kirim(ws, dari, L) { try { ws.send(JSON.stringify([dari, L])); } catch { /* sudah putus */ } }
  semua(dari, L, kecuali) { const s = JSON.stringify([dari, L]); for (const [ws, o] of this.O) if (o.d && ws !== kecuali) try { ws.send(s); } catch { /* sudah putus */ } }
  // tuan ruang = yang paling lama di dalam; dia yang membagikan jam permainan dan cuaca
  get tuan() { let m = null; for (const o of this.O.values()) if (o.d && (!m || o.sj < m.sj)) m = o; return m?.id || null; }
  // ruang RUJI… dipakai halaman ?cekserver: tidak didaftarkan ke lobi, jadi pemain sungguhan tidak dikirim ke sana
  async lapor() { this.lp = Date.now(); if (this.nama.startsWith('RUJI')) return; let p = 0; try { p = await this.env.LOBI.getByName('lobi').lapor(this.nama, this.O.size); } catch (e) { console.error('lapor', e?.message); } if (p && this.O.size === 1) for (const ws of this.O.keys()) this.kirim(ws, '', [['pindah', {}]]); }
  // sambungan yang diam-diam mati: HP yang masih hidup mengirim 'p' tiap 20 detik
  sapu(t) { this.sp = t; for (const [ws, o] of [...this.O]) if (t - Math.max(o.t || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(ws) || 0)) > 55e3) { try { ws.close(4000, 'diam'); } catch { /* sudah tutup */ } this.keluar(ws); } }
  async fetch(req) {
    const u = new URL(req.url), t = Date.now(), id0 = u.searchParams.get('id') || '', kc0 = u.searchParams.get('kc') || ''; this.nama ||= u.searchParams.get('r'); this.sapu(t);
    // sambung ulang: tempat dan tanda pengenalnya dipakai lagi kalau kuncinya cocok
    let lama = null; if (/^[A-Z0-9]{6}$/.test(id0)) for (const [ws, o] of this.O) if (o.id === id0) lama = [ws, o]; const sah = lama && kc0 && lama[1].kc === kc0; if (sah) { this.O.delete(lama[0]); try { lama[0].close(4001, 'diganti'); } catch { /* sudah tutup */ } }
    if (this.O.size >= MAKS) { this.ctx.waitUntil(this.lapor()); return new Response('penuh', { status: 409 }); }
    let mx = 0; for (const o of this.O.values()) mx = Math.max(mx, o.sj); const o = { id: sah || (/^[A-Z0-9]{6}$/.test(id0) && !lama) ? id0 : acak(6), sj: sah ? lama[1].sj : Math.max(t, mx + 1), kc: acak(12), d: null, t };
    const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); this.O.set(s, o); this.simpan(s, o); this.kirim(s, '', [['kamu', { id: o.id, kc: o.kc, sj: o.sj, r: this.nama, w: Date.now() }]]);
    this.ctx.waitUntil(this.lapor()); return new Response(null, { status: 101, webSocket: c });
  }
  kenalan(ws, o, d) {
    if (JSON.stringify(d).length > 5000) return; const baru = !o.d; o.d = d; this.simpan(ws, o); const data = { ...d, sj: o.sj };
    if (baru) { const L = []; for (const q of this.O.values()) if (q !== o && q.d) L.push([q.id, { ...q.d, sj: q.sj }, q.a || null]); this.kirim(ws, '', [['daftar', { h: this.tuan, L }]]); this.semua('', [['masuk', { id: o.id, d: data }]], ws); } else this.semua(o.id, [['hai', data]], ws);
  }
  async webSocketMessage(ws, m) {
    const o = this.O.get(ws), t = Date.now(); if (!o) return ws.close(4000, 'tidak dikenal'); if (typeof m !== 'string' || m.length > 12000) return ws.close(1009, 'terlalu besar');
    // batas laju: sekitar 14 pesan per detik, dengan sedikit kelonggaran
    o.jt = Math.min(70, (o.jt ?? 50) + (t - (o.t || t)) / 1000 * 14); o.t = t; if (--o.jt < 0) { if ((o.lb = (o.lb || 0) + 1) > 200) ws.close(1008, 'terlalu ramai'); return; }
    let A; try { A = JSON.parse(m); } catch { return; } if (!Array.isArray(A)) return; const pos = [], warga = [], umum = [];
    for (const q of A.slice(0, 24)) {
      if (!Array.isArray(q)) continue; const [j, isi, ke] = q; if (typeof j !== 'string' || !isi || typeof isi !== 'object' || TOLAK.has(j)) continue;
      if (j === 'hai') { this.kenalan(ws, o, isi); continue; } if (j === 'jam?') { this.kirim(ws, '', [['jam', { a: isi.a, b: Date.now() }]]); continue; } if (!o.d || j === 'dny' || (j === 'dunia' && this.tuan !== o.id)) continue;
      if (j === 's') { if (!Array.isArray(isi.a) || isi.a.length > 24) continue; o.a = isi; o.x = +isi.a[1] || 0; o.z = +isi.a[3] || 0; o.w = isi.w | 0; pos.push([j, isi]); } else if (j === 'npc') warga.push([j, isi]);
      else if (typeof ke === 'string') { for (const [w2, q2] of this.O) if (q2.id === ke && q2.d) this.kirim(w2, o.id, [[j, isi]]); } else umum.push([j, isi]);
    }
    if (pos.length || warga.length || umum.length) {
      const kabari = t - (o.jh || 0) >= JAUH, K = {}; if (kabari && pos.length) o.jh = t;
      for (const [w2, q] of this.O) { if (w2 === ws || !q.d) continue; const d = q.x === undefined || o.x === undefined ? 0 : q.w !== o.w ? 1e9 : Math.hypot(q.x - o.x, q.z - o.z), k = (d < DEKAT || kabari ? 1 : 0) | (d < WARGA ? 2 : 0), s = (K[k] ??= (() => { const L = [...(k & 1 ? pos : []), ...(k & 2 ? warga : []), ...umum]; return L.length ? JSON.stringify([o.id, L]) : ''; })()); if (s) try { w2.send(s); } catch { /* sudah putus */ } }
    }
    if (t - this.sp > 2e4) this.sapu(t); if (t - this.lp > (this.O.size > 1 ? 24e4 : 11e4)) await this.lapor();
  }
  keluar(ws) { const o = this.O.get(ws); if (!o) return false; this.O.delete(ws); if (o.d) this.semua('', [['pergi', { id: o.id, h: this.tuan }]]); return true; }
  async webSocketClose(ws) { try { ws.close(); } catch { /* sudah tutup */ } if (this.keluar(ws)) await this.lapor(); }
  async webSocketError(ws) { if (this.keluar(ws)) await this.lapor(); }
}
