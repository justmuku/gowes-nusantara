// Menanam helai rambut langsung di kulit kepala dan wajah: tiap pita tipis (kartu) berpangkal di kulit, tumbuh mengikuti arah sisirnya, dibelokkan supaya tidak masuk ke kepala.
// Dipakai janggut.js (kumis, jenggot) dan rambut.js (gaya rambut). Gambar helainya public/char/rambut_kartu.webp dari tools/karakter/kartu.py. Acaknya tetap, jadi semua pemain melihat bentuk yang sama.
import * as THREE from 'three';
import { tulisJarak } from './gerak_rambut.js';
export const benih = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// kolom gambar: lebat 0-1, mengumpul 2-3, jarang 4, pendek 5, pendek jarang 6, berombak 7
const KOL = 8;
// ---- jari-jari kepala ke segala arah, untuk menjaga helai tetap di luar kulit ----
const NA = 72, NB = 40;
export function petaJari(g, c, tanpaTelinga) {
  const P = g.attributes.position.array, I = g.index.array, R = new Float32Array(NA * NB), v = [0, 0, 0]; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3; for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5 - i; j++) { const u = i / 5, w = j / 5, q = 1 - u - w; for (let k = 0; k < 3; k++) v[k] = P[a + k] * u + P[b + k] * w + P[d + k] * q; if (tanpaTelinga && Math.abs(v[0]) > tanpaTelinga && v[2] < c[2] + 0.05) continue; const x = v[0] - c[0], y = v[1] - c[1], z = v[2] - c[2], r = Math.hypot(x, y, z), n = (Math.floor((Math.atan2(x, z) / 6.28319 + 0.5) * NA) % NA) + Math.min(NB - 1, Math.floor((Math.acos(y / r) / 3.14159) * NB)) * NA; if (r > R[n]) R[n] = r; } }
  for (let k = 0; k < 6; k++) { const Q = R.slice(); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) if (!Q[i + j * NA]) { let s = 0, m = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const q = Q[((i + x + NA) % NA) + Math.min(NB - 1, Math.max(0, j + y)) * NA]; if (q) { s += q; m++; } } if (m) R[i + j * NA] = s / m; } }
  return { c, R };
}
// tonjolan halus di tempat telinga: rambut panjang lewat di atasnya tanpa patah
export function tonjol(J, p, t, s) { const R = J.R.slice(), e = p.map((v, i) => v - J.c[i]), l = Math.hypot(...e); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { const b = ((j + 0.5) / NB) * 3.14159, a = ((i + 0.5) / NA - 0.5) * 6.28319, x = Math.abs(Math.sin(b) * Math.sin(a)), y = Math.cos(b), z = Math.sin(b) * Math.cos(a), w = Math.acos(Math.min(1, (x * e[0] + y * e[1] + z * e[2]) / l)); R[i + j * NA] += t * Math.exp(-((w / s) ** 2)); } return { c: J.c, R }; }
export function jari(J, x, y, z) { // halus di antara petak
  const r = Math.hypot(x, y, z) || 1e-6, a = (Math.atan2(x, z) / 6.28319 + 0.5) * NA - 0.5, b = (Math.acos(Math.max(-1, Math.min(1, y / r))) / 3.14159) * NB - 0.5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, i0 = (i + NA) % NA, i1 = (i + 1) % NA, j0 = Math.max(0, j) * NA, j1 = Math.min(NB - 1, j + 1) * NA, R = J.R; return (R[i0 + j0] * (1 - u) + R[i1 + j0] * u) * (1 - v) + (R[i0 + j1] * (1 - u) + R[i1 + j1] * u) * v;
}
// ---- pangkal helai ---- medan(p, n, r) mengisi r dan mengembalikan kerapatan 0..1; rapat = jumlah kartu per cm2. g0: kepala dasar, daerahnya selalu dihitung di sini
// Hasilnya disimpan sebagai letak di segitiga, jadi saat bentuk wajah digeser cukup dipindahkan (pindah) tanpa menanam ulang
export function pangkal(g0, medan, rapat, rn, L = []) {
  const P = g0.attributes.position.array, N = g0.attributes.normal, I = g0.index.array, si = g0.attributes.skinIndex, sw = g0.attributes.skinWeight, e = [0, 0, 0], nn = [0, 0, 0], nk = N.array, ns = N.itemSize; let sisa = rn();
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], A = a * 3, B = b * 3, C = c * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], wx = P[C] - P[A], wy = P[C + 1] - P[A + 1], wz = P[C + 2] - P[A + 2]; sisa += Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) * 5000 * rapat;
    while (sisa >= 1) { sisa -= 1; let u = rn(), w = rn(); if (u + w > 1) { u = 1 - u; w = 1 - w; } const q = 1 - u - w; for (let k = 0; k < 3; k++) { e[k] = P[A + k] * q + P[B + k] * u + P[C + k] * w; nn[k] = nk[a * ns + k] * q + nk[b * ns + k] * u + nk[c * ns + k] * w; } const l = Math.hypot(nn[0], nn[1], nn[2]) || 1; nn[0] /= l; nn[1] /= l; nn[2] /= l; const r = { a: rn(), b: rn(), c: rn() }, x = rn(), d = medan(e, nn, r); if (d <= 0 || x > d) continue;
      const i = q > u && q > w ? a : u > w ? b : c; r.t = [a, b, c, q, u, w]; r.p0 = [e[0], e[1], e[2]]; r.p = [0, 0, 0]; r.n = [0, 0, 0]; r.o = [0, 0, 0]; r.si = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)]; r.sw = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)]; L.push(r); }
  }
  return L;
}
// letakkan pangkal di kepala yang sudah dibentuk pemain
export function pindah(L, g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, ns = g.attributes.normal.itemSize; for (const r of L) { const [a, b, c, q, u, w] = r.t; for (let k = 0; k < 3; k++) { r.p[k] = P[a * 3 + k] * q + P[b * 3 + k] * u + P[c * 3 + k] * w; r.n[k] = N[a * ns + k] * q + N[b * ns + k] * u + N[c * ns + k] * w; r.o[k] = r.p[k] - r.p0[k]; } const l = Math.hypot(r.n[0], r.n[1], r.n[2]) || 1; r.n[0] /= l; r.n[1] /= l; r.n[2] /= l; } return L;
}
// ---- pita ---- tiap pangkal r: d arah tumbuh, naik sudut berdiri (rad), L panjang, w lebar, kol kolom gambar, seg ruas, g jatuh, k [lebar, putaran] ikal, arus(p, t, d) belokan, lp jarak lapis dari kulit, lk kuat menempel ke lapisnya (di atas tinggi ly)
const S = new THREE.Vector3(), D = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Vector3(), M = new THREE.Vector3();
export function pita(L, o) { // o: J jari kepala, bulat 0..1 kadar arah cahaya membulat, tb tebal rambut untuk gelapnya bagian dalam, tulang [i, i..] pengganti. r.lg, r.gs(t), r.fs: kebebasan, jarak dari ikatan, dan fase gerak saat tertiup angin (gerak_rambut.js), dipakai kalau o.gerak
  let nv = 0, ni = 0; for (const r of L) { nv += (r.seg + 1) * 2; ni += r.seg * 6; } const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), uv = new Float32Array(nv * 2), ao = new Uint8Array(nv), gr = o.gerak && new Uint8Array(nv * 4), s1 = new Uint8Array(nv * 4), s2 = new Uint8Array(nv * 4), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), J = o.J, c = J?.c; let q = 0, h = 0;
  for (const r of L) {
    const nn = r.n, dn = r.d[0] * nn[0] + r.d[1] * nn[1] + r.d[2] * nn[2]; D.set(r.d[0] - nn[0] * dn, r.d[1] - nn[1] * dn, r.d[2] - nn[2] * dn); if (D.lengthSq() < 1e-8) D.set(nn[1], -nn[0], 0.01); D.normalize().multiplyScalar(Math.cos(r.naik)).addScaledVector(U.set(nn[0], nn[1], nn[2]), Math.sin(r.naik)); let x = r.p[0] + nn[0] * (r.kd ?? 0.0002), y = r.p[1] + nn[1] * (r.kd ?? 0.0002), z = r.p[2] + nn[2] * (r.kd ?? 0.0002); const st = r.L / r.seg, ro = r.rol ?? (r.a - 0.5) * 1.1, cr = Math.cos(ro), sr = Math.sin(ro), kol = r.kol, u0 = (kol + 0.03) / KOL, u1 = (kol + 0.97) / KOL, bl = r.b < 0.5, v0 = q, fk = r.fk ?? r.b * 6.283;
    for (let i = 0; i <= r.seg; i++) {
      const t = i / r.seg; if (i) { const px = x, py = y, pz = z; D.y -= (r.g || 0) * st * 60; if (r.arus) r.arus([x - r.o[0], y - r.o[1], z - r.o[2]], t, D, r); D.normalize(); x += D.x * st; y += D.y * st; z += D.z * st; if (J && r.lp !== undefined) { const ax = x - c[0], ay = y - c[1], az = z - c[2], l = Math.hypot(ax, ay, az), R0 = jari(J, ax, ay, az), R = R0 + r.lp * Math.min(1, t * 2.2), Rm = r.lk ? R0 + 0.0005 : R; if (l < Rm && y > (r.yk ?? -9)) { const f = Rm / l; x = c[0] + ax * f; y = c[1] + ay * f; z = c[2] + az * f; D.set(x - px, y - py, z - pz).normalize(); }
        if (r.lk) { /* mendekati lapisnya pelan-pelan, jadi helai yang berdekatan tetap sejajar */ const k = r.lk * Math.min(1, t * 4) * sm((r.ly ?? -9) - 0.014, (r.ly ?? -9) + 0.014, y), dr = (D.x * ax + D.y * ay + D.z * az) / l, h = ((Math.max(-0.7, Math.min(0.7, ((R - l) * 0.55) / st)) - dr) * k) / l; D.x += ax * h; D.y += ay * h; D.z += az * h; } } }
      if (c) U.set(x - c[0], y - c[1], z - c[2]).normalize(); else if (r.u) U.set(r.u[0], r.u[1], r.u[2]).normalize(); else U.set(nn[0], nn[1], nn[2]); S.crossVectors(D, U); if (S.lengthSq() < 1e-4) S.set(nn[2], 0, -nn[0]); S.normalize(); W.crossVectors(S, D).normalize(); Q.copy(S).multiplyScalar(cr).addScaledVector(W, sr); M.crossVectors(Q, D).normalize(); if (M.dot(U) < 0) M.negate();
      let ex = 0, ey = 0, ez = 0; if (r.k) { const A = r.k[0] * sm(0, 0.35, t), f = t * r.k[1] * 6.283 + fk, C = Math.cos(f) * A, E = Math.sin(f) * A; ex = S.x * C + W.x * E; ey = S.y * C + W.y * E; ez = S.z * C + W.z * E; }
      const lb = r.w * 0.5 * (r.pf ? r.pf(t) : 0.82 + 0.18 * sm(0, 0.25, t)); M.lerp(U, o.bulat ?? 0.6).normalize(); if (r.gt) M.lerp(Q, (r.a - 0.5) * r.gt).normalize(); const g = Math.round(255 * (r.ao ?? 1) * (0.42 + 0.58 * sm(0, 0.55, t)));
      for (const s of [-1, 1]) { p[q * 3] = x + ex + Q.x * lb * s; p[q * 3 + 1] = y + ey + Q.y * lb * s; p[q * 3 + 2] = z + ez + Q.z * lb * s; n[q * 4] = M.x * 127; n[q * 4 + 1] = M.y * 127; n[q * 4 + 2] = M.z * 127; uv[q * 2] = (s > 0) === bl ? u0 : u1; uv[q * 2 + 1] = 0.004 + t * 0.97; ao[q] = g; if (gr) { tulisJarak(gr, q * 4, r.gs ? r.gs(t) : t * r.L); gr[q * 4 + 1] = Math.round(((r.fs ?? r.b) - Math.floor(r.fs ?? r.b)) * 255); gr[q * 4 + 2] = (r.lg ?? 1) * 255; } for (let e = 0; e < 4; e++) { s1[q * 4 + e] = r.si[e]; s2[q * 4 + e] = Math.round(r.sw[e] * 255); } q++; }
    }
    for (let i = 0; i < r.seg; i++) { const e = v0 + i * 2; ix[h++] = e; ix[h++] = e + 1; ix[h++] = e + 2; ix[h++] = e + 1; ix[h++] = e + 3; ix[h++] = e + 2; }
  }
  const G = new THREE.BufferGeometry(), A = (a, b, e, f) => G.setAttribute(a, new THREE.BufferAttribute(b, e, f)); A('position', p, 3); A('normal', n, 4, true); A('uv', uv, 2); A('ao', ao, 1, true); if (gr) A('gr', gr, 4, true); A('skinIndex', s1, 4); A('skinWeight', s2, 4, true); G.setIndex(new THREE.BufferAttribute(ix, 1)); G.computeBoundingSphere(); return G;
}
