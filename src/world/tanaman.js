// Tanaman di tepi jalan: bagian rendahnya (daun, dahan, akar) tidak boleh menjorok ke aspal. Yang menjorok digeser menjauh; kalau tempatnya sempit, tanamannya dikecilkan.
// Dijalankan setelah dunia tersusun, tanpa undian, jadi letak benda lain tidak berubah.
import { T } from './props.js';
import { nearestRoad, terrainH } from './map.js';
const ARAH = 48, TINGGI = 2.3, bentang = new Map(), q = {}, q2 = {};
// jangkauan bagian rendah tanaman jenis t ke tiap arah (ruang tanaman, skala s dibulatkan)
function rendah(t, s) {
  const k = t + Math.round(s * 5); let E = bentang.get(k); if (E) return E; E = new Float32Array(ARAH + 1); const batas = TINGGI / (Math.round(s * 5) / 5 || 0.2), p = T[t];
  for (const g of [p.rapat || p.leaf, p.bark]) { if (!g) continue; const A = g.attributes.position.array; for (let i = 0; i < A.length; i += 3) { if (A[i + 1] > batas) continue; const r = Math.hypot(A[i], A[i + 2]), a = Math.floor((Math.atan2(A[i + 2], A[i]) / 6.28319 + 1) * ARAH) % ARAH; if (r > E[a]) E[a] = r; if (r > E[ARAH]) E[ARAH] = r; } }
  bentang.set(k, E); return E;
}
// seberapa jauh bagian rendahnya masuk ke aspal kalau tanaman o berdiri di (x, z) dengan skala s
function menjorok(o, x, z, s, tepi) {
  const E = rendah(o.t, s), co = Math.cos(o.yaw), si = Math.sin(o.yaw); let m = 0; for (let i = 0; i < ARAH; i++) { const r = E[i] * s; if (r <= tepi) continue; const a = (i + 0.5) / ARAH * 6.28319, lx = Math.cos(a) * r, lz = Math.sin(a) * r, n = nearestRoad(x + co * lx + si * lz, z - si * lx + co * lz, q2); if (n.e && !n.e.t.layang && -n.edge > m) m = -n.edge; } return m;
}
// sel = daftar sel yang diperiksa: seluruh dunia saat awal, lalu tiap sel alam liar yang baru ditumbuhkan
export function rapikanTanaman(w, sel = w.cells) {
  const geser = [], buang = new Set(); for (const c of sel) for (const o of c) {
    const p = T[o.t]; if (!p || !p.h) continue; const s = o.s || 1, E = rendah(o.t, s); if (!E[ARAH]) continue; const n = nearestRoad(o.x, o.z, q); if (!n.e || n.e.t.layang || n.edge > E[ARAH] * s) continue;
    if (n.edge < -0.3) { if (Math.abs(n.edge + n.e.t.hw) > 0.6 || !w.adaMedan) buang.add(o); continue; } const m = menjorok(o, o.x, o.z, s, n.edge); if (m > 0.05) geser.push([o, m]);
  }
  for (const [o, m0] of geser) {
    const x0 = o.x, z0 = o.z, H = o.hit ? [o.hit] : w.near(x0, z0).filter((h) => h.kind === 'pohon' && Math.abs(h.x - x0) < 0.06 && Math.abs(h.z - z0) < 0.06); let X = x0, Z = z0, m = m0, s = o.s || 1;
    // menjauh tegak lurus dari jalan terdekat, paling banyak tiga kali
    for (let k = 0; k < 3 && m > 0.05; k++) { const h = 0.05, ex = nearestRoad(X + h, Z, q2).edge - nearestRoad(X - h, Z, q2).edge, ez = nearestRoad(X, Z + h, q2).edge - nearestRoad(X, Z - h, q2).edge, l = Math.hypot(ex, ez); if (l < 0.02) break; const A = X + ex / l * (m + 0.08), B = Z + ez / l * (m + 0.08); if (Math.hypot(A - x0, B - z0) > 3.2 || w.near(A, B).some((h) => !H.includes(h) && Math.hypot(h.x - A, h.z - B) < h.r + 0.7 && Math.abs((A - h.x) * h.c - (B - h.z) * h.s) < h.hw + 0.7 && Math.abs((A - h.x) * h.s + (B - h.z) * h.c) < h.hd + 0.7)) break; X = A; Z = B; m = menjorok(o, X, Z, s, nearestRoad(X, Z, q2).edge); }
    for (let k = 0; k < 9 && m > 0.05; k++) { s *= 0.86; m = menjorok(o, X, Z, s, nearestRoad(X, Z, q2).edge); }
    if (X !== x0 || Z !== z0) { o.y += terrainH(X, Z) - terrainH(x0, z0); o.x = X; o.z = Z; for (const h of H) { w.lepasHit(h); const b = w.hit(X, Z, h.hw, h.hd, Math.atan2(h.s, h.c), h.h, h.kind); if (o.hit) o.hit = b; } } o.s = s;
  }
  for (const o of buang) { if (o.hit) w.lepasHit(o.hit); const c = sel.find((c) => c.includes(o)); c.splice(c.indexOf(o), 1); w.count--; }
  return [geser.length, buang.size];
}
