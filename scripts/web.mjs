// Khusus versi web: padatkan berkas biner, lalu tulis service worker berisi daftar berkas + sidiknya (yang berubah saja yang diunduh ulang).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { gzipSync } from 'zlib';
import { createHash } from 'crypto';
import { join } from 'path';
const D = 'dist', semua = (d = '') => readdirSync(join(D, d)).flatMap((n) => { const p = d ? d + '/' + n : n; return statSync(join(D, p)).isDirectory() ? semua(p) : [p]; });
let total = 0; const padat = new Set(); for (const p of semua().filter((p) => p.endsWith('.bin'))) { const z = gzipSync(readFileSync(join(D, p)), { level: 9 }); writeFileSync(join(D, p + 'z'), z); padat.add(p); if (!p.startsWith('hd/') && /kendaraan|hewan|warga|pemain|pria/.test(p)) total += z.length; }
const h = readFileSync(join(D, 'index.html'), 'utf8').replace('<html lang="id">', `<html lang="id" data-gz="${total}">`).replace('</head>', process.env.VERCEL_PROJECT_PRODUCTION_URL ? `<meta property="og:url" content="https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/">\n<meta property="og:image" content="https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/bagikan.jpg">\n</head>` : '</head>'); if (!h.includes('data-gz')) throw new Error('index.html berubah'); writeFileSync(join(D, 'index.html'), h);
writeFileSync(join(D, 'catatan.md'), readFileSync('RELEASE_NOTES.md')); // isi pop-up "Versi baru sudah siap"; tidak ikut disimpan luring supaya selalu yang terbaru
const L = {}; for (const p of semua()) if (!padat.has(p) && p !== 'sw.js' && !/^(bagikan|robots|catatan\.md|tentang\/|hd\/)|\.map$/.test(p)) L[p] = createHash('sha256').update(readFileSync(join(D, p))).digest('hex').slice(0, 12);
writeFileSync(join(D, 'sw.js'), `// dibuat otomatis oleh scripts/web.mjs
const L = ${JSON.stringify(L)}, C = 'gowes-berkas', kunci = (p) => new URL(p, registration.scope).href + '?h=' + L[p];
const simpan = async (c, p) => { const r = await fetch(new URL(p, registration.scope), { cache: 'no-cache' }); if (!r.ok) throw new Error(p); await c.put(kunci(p), r.clone()); return r; };
self.addEventListener('install', (e) => e.waitUntil((async () => { const c = await caches.open(C), ada = new Set((await c.keys()).map((r) => r.url)), A = Object.keys(L).filter((p) => !ada.has(kunci(p))); await Promise.all([0, 1, 2, 3].map(async () => { for (let p; (p = A.shift()); ) await simpan(c, p); })); })()));
self.addEventListener('activate', (e) => e.waitUntil((async () => { const c = await caches.open(C), K = new Set(Object.keys(L).map(kunci)); for (const r of await c.keys()) if (!K.has(r.url)) await c.delete(r); await clients.claim(); })()));
self.addEventListener('message', (e) => { if (e.data === 'ganti') skipWaiting(); });
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url), s = new URL(registration.scope); if (e.request.method !== 'GET' || u.origin !== s.origin || !u.pathname.startsWith(s.pathname)) return; const p = decodeURIComponent(u.pathname.slice(s.pathname.length)) || 'index.html'; if (!L[p]) return; e.respondWith((async () => { const c = await caches.open(C); return (await c.match(kunci(p))) || simpan(c, p); })()); });
`);
console.log(`web: ${Object.keys(L).length} berkas luring, unduhan biner awal ${(total / 1048576).toFixed(1)} MB`);
