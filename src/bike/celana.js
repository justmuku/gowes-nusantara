// Jenis celana, motifnya, dan saku kargo. Bentangan uv celana hampir seukuran kain aslinya (1,43 m tiap u, 0,80 m tiap v; jahitan luar di u 0,265 dan 0,77),
// jadi motif cukup digambar di satu lembar yang sama untuk semua celana.
import * as THREE from 'three';
import { gambarMotif } from './desain.js';
// jl: jala, tx: tekstur kain, pj: menutup sampai mata kaki, tg: sampai betis
export const CELANA = { pendek: { n: 'Celana pendek', jl: 'celana', tx: 'celana' }, santai: { n: 'Kolor santai', jl: 'celana', tx: 'celana2' }, kargop: { n: 'Kargo pendek', jl: 'celana', tx: 'celana2', saku: 1 }, tigaper: { n: 'Tiga perempat', jl: 'tigaper', tx: 'celana2', tg: 1 }, panjang: { n: 'Celana panjang', jl: 'panjang', tx: 'celana', pj: 1 }, kain: { n: 'Celana kain', jl: 'panjang', tx: 'celana2', pj: 1 }, kargo: { n: 'Kargo panjang', jl: 'panjang', tx: 'celana2', pj: 1, saku: 1 }, training: { n: 'Celana training', jl: 'panjang', tx: 'celana2', pj: 1, garis: 1 }, bib: { n: 'Celana balap' } };
export const MOTIF_C = { asli: 'Polos', garis: 'Garis samping', flanel: 'Kotak-kotak', lurik: 'Lurik', kawung: 'Kawung', parang: 'Parang', mega: 'Mega mendung', loreng: 'Loreng', tenun: 'Tenun', kamboja: 'Kamboja', polka: 'Bintik', kontur: 'Garis gunung' };
export const motifC = (s) => { const c = CELANA[s.bawahan], m = s.motifC || 'asli'; return m === 'asli' ? (c?.garis ? 'garis' : null) : MOTIF_C[m] ? m : null; };
const W = 1.43, H = 1.024, V1 = 1.28, LUAR = [0.265, 0.77], LEMBAR = new Map();
// lembar motif celana: { tex, lepas() }, atau null kalau polos
export function lembarCelana(s, kecil) {
  const m = motifC(s); if (!m || s.bawahan === 'bib') return null; const a = s.celana || '#23262e', b = s.warnaCelana2 || s.aksen || '#f0b428', d = '#f2ead8', k = [m, a, b, kecil ? 1 : 0].join(); let q = LEMBAR.get(k);
  if (!q) {
    const u = kecil ? 330 : 640, cv = document.createElement('canvas'); cv.width = Math.round(W * u); cv.height = Math.round(H * u); const c = cv.getContext('2d'); c.fillStyle = a; c.fillRect(0, 0, cv.width, cv.height);
    LUAR.forEach((x, i) => { const x0 = i ? W * 0.52 : 0, x1 = i ? W : W * 0.52, P = { t: 'badan', b: i, k: 0, x0: x0 - x * W, x1: x1 - x * W, y0: 0, y1: H, w: x1 - x0, h: H }; c.setTransform(u, 0, 0, u, x * W * u, 0); c.save(); c.beginPath(); c.rect(P.x0, 0, P.w, H); c.clip(); if (m === 'garis') { c.fillStyle = b; c.fillRect(-0.0165, 0, 0.033, H); c.fillStyle = d; for (const e of [-0.0215, 0.0185]) c.fillRect(e, 0, 0.003, H); } else gambarMotif(m, c, P, a, b, m === 'mega' ? '#' + new THREE.Color(b).lerp(new THREE.Color('#fff'), 0.42).getHexString() : d); c.restore(); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 4; LEMBAR.set(k, (q = { tex: t, n: 0 }));
  }
  q.n++; let ok = 1; return { tex: q.tex, lepas: () => { if (ok) { ok = 0; if (!--q.n) { q.tex.dispose(); LEMBAR.delete(k); } } } };
}
// letak tiap titik celana di lembar motif
export function petaCelana(g) { if (g.attributes.pl) return; const T = g.attributes.uv, a = new Float32Array(T.count * 2); for (let i = 0; i < T.count; i++) { a[i * 2] = T.getX(i); a[i * 2 + 1] = (1 - T.getY(i)) / V1; } g.setAttribute('pl', new THREE.BufferAttribute(a, 2)); }
// ---- saku kargo ---- sepetak kain di paha luar digembungkan dari celananya sendiri, jadi ikut bentuk badan dan ikut menekuk
const v3 = () => new THREE.Vector3(), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TS = [0, 0.012, 0.05, 0.11, 0.2, 0.32, 0.5, 0.68, 0.8, 0.89, 0.95, 0.988, 1], TT = [0, 0.01, 0.035, 0.1, 0.18, 0.27, 0.285, 0.36, 0.48, 0.62, 0.76, 0.87, 0.94, 0.985, 1];
export function geoSaku(g) {
  const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index.array, po = [], uv = [], ao = [], si = [], sw = [], ix = [], nm = [];
  LUAR.forEach((x, sisi) => {
    const uc = x + (sisi ? -0.012 : 0.012), du = 0.098, v0 = 0.63, dv = 0.205, tri = []; for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], um = (T.getX(a) + T.getX(b) + T.getX(c)) / 3, vm = (T.getY(a) + T.getY(b) + T.getY(c)) / 3; if (Math.abs(um - uc) < du * 0.5 + 0.05 && vm < v0 + 0.06 && vm > v0 - dv - 0.06) tri.push([a, b, c]); }
    const o = po.length / 3, nx = TS.length, ny = TT.length, p = v3(), n = v3(), q = v3(); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const s = TS[i], t = TT[j], u = uc + (s - 0.5) * du, v = v0 - t * dv; let hit = null, bd = -9; for (const f of tri) { const [a, b, c] = f, ax = T.getX(a), ay = T.getY(a), bx = T.getX(b) - ax, by = T.getY(b) - ay, cx = T.getX(c) - ax, cy = T.getY(c) - ay, D = bx * cy - by * cx; if (Math.abs(D) < 1e-9) continue; const w1 = ((u - ax) * cy - (v - ay) * cx) / D, w2 = (bx * (v - ay) - by * (u - ax)) / D, w0 = 1 - w1 - w2, m = Math.min(w0, w1, w2); if (m > bd) { bd = m; hit = [f, w0, w1, w2]; if (m >= 0) break; } }
      p.set(0, 0, 0); n.set(0, 0, 0); const [f, ...w] = hit; f.forEach((k, z) => { p.addScaledVector(q.fromBufferAttribute(P, k), w[z]); n.addScaledVector(q.fromBufferAttribute(N, k), w[z]); }); n.normalize();
      const tp = i === 0 || j === 0 || i === nx - 1 || j === ny - 1, e = Math.min(s, 1 - s) * du * 1.43, eb = (1 - t) * dv * 0.8, tl = t < 0.28, h = tp ? -0.002 : 0.004 + 0.0085 * sm(0, 0.03, Math.min(e, eb)) * sm(0.05, 0.6, t) + (tl ? 0.0052 : 0); p.addScaledVector(n, h); po.push(p.x, p.y, p.z); nm.push(n.x, n.y, n.z); uv.push(u, v); const mk = f[w.indexOf(Math.max(...w))]; for (let k = 0; k < 4; k++) { si.push(SI.array[mk * 4 + k]); sw.push(SW.array[mk * 4 + k]); }
      ao.push(tp ? 70 : t > 0.28 && t < 0.3 ? 95 : e < 0.004 || eb < 0.004 || t < 0.02 ? 165 : 235);
    }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = o + j * nx + i; ix.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); G.setIndex(ix); G.computeVertexNormals(); const M = G.attributes.normal; { let d = 0; for (let i = 0; i < M.count; i++) d += M.getX(i) * nm[i * 3] + M.getY(i) * nm[i * 3 + 1] + M.getZ(i) * nm[i * 3 + 2]; if (d < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; G.setIndex(ix); G.computeVertexNormals(); } }
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(ao), 1, true)); G.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(si), 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(sw), 4, true)); G.computeBoundingSphere(); return G;
}

