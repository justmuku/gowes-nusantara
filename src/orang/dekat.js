// Kepala, wajah, dan rambut halus untuk orang yang dilihat dari dekat, di semua mutu grafis. Dari jauh tetap model ringan; begitu pemain mendekat,
// kepala ringannya disembunyikan dan diganti kepala ini, menumpang pada tulang yang sama (jadi kedip, bicara, dan toleh ikut bergerak).
// Datanya dibuat tools/karakter/dekat.py: susunan titik sama untuk semua orang, tiap orang hanya punya letak titik sendiri.
import * as THREE from 'three';
import { bin } from '../core/unduh.js';
import { T, gambar, bahanKulit, bahanRambut, bahanBulu, bahanMata } from '../bike/karakter.js';
import { L as LY, U } from '../gfx/material.js';
import { V, poseSaat, bendaJala } from '../vehicles/models.js';
import { buatOrang } from '../vehicles/korban.js';
import { W, lengkap } from './warga.js';
const REF = [172, 135, 111], SKN = { sawo: '#a87450', gelap: '#7e5439', kuning: '#c39066' }, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, MAKS = 3;
let J = null, B = null, jl = null; const BR = {}, GB = new Map(), aktif = new Set();
const muat = () => (jl ||= Promise.all([fetch('./char/dekat.json').then((r) => r.json()), bin('./char/dekat.bin')]).then(([j, b]) => { J = j; B = b; }).catch(() => { jl = null; }));
// bagian yang sama untuk semua orang: uv, tulang, segitiga
const bersama = (n) => (BR[n] ||= (() => { const m = J.r[n], q = new Uint16Array(B, m.uv, m.n * 2), uv = new Float32Array(m.n * 2); for (let i = 0; i < m.n; i++) for (let k = 0; k < 2; k++) uv[i * 2 + k] = m.tl[k] + q[i * 2 + k] / 65535 * m.ts[k]; const I = new Uint16Array(B, m.ix, m.ni); return { n: m.n, uv: new THREE.BufferAttribute(uv, 2), ao: new THREE.BufferAttribute(new Uint8Array(B, m.ao, m.n), 1, true), si: new THREE.BufferAttribute(new Uint8Array(B, m.si, m.n * 4), 4), sw: new THREE.BufferAttribute(new Uint8Array(B, m.sw, m.n * 4), 4, true), I, ix: new THREE.BufferAttribute(I, 1), w: new Uint16Array(B, m.w, m.n) }; })());
function bentuk(kunci, n, q, ubah, dahi) {
  if (GB.has(kunci)) return GB.get(kunci); const s = bersama(n), P = new Float32Array(s.n * 3), N = new Float32Array(s.n * 3), S = new Float32Array(s.n * 3), p = new Uint16Array(B, q.p, s.n * 3), I = s.I, w = s.w; for (let i = 0; i < s.n * 3; i++) P[i] = q.lo[i % 3] + p[i] / 65535 * q.sc[i % 3];
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; for (let e = 0; e < 3; e++) { const j = w[I[t + e]] * 3; S[j] += nx; S[j + 1] += ny; S[j + 2] += nz; } }
  for (let i = 0; i < s.n; i++) { const j = w[i] * 3, l = Math.hypot(S[j], S[j + 1], S[j + 2]) || 1; for (let k = 0; k < 3; k++) N[i * 3 + k] = S[j + k] / l; } ubah?.(P, N, s.n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', s.uv); g.setAttribute('ao', dahi ? aoDahi(s.ao, P, dahi) : s.ao); g.setAttribute('skinIndex', s.si); g.setAttribute('skinWeight', s.sw); g.setIndex(s.ix); GB.set(kunci, g); return g;
}
// bayangan bawaan di dahi (dari rambut) jadi blok kemerahan di wajah perempuan, jadi dilembutkan di atas mata. d = [tinggi mata, sasaran]
function aoDahi(a, P, [y0, ke]) { const b = a.clone(); for (let i = 0; i < b.count; i++) { const t = sm(y0 + 0.006, y0 + 0.028, P[i * 3 + 1]); if (t) b.setX(i, Math.max(a.getX(i), a.getX(i) + (ke - a.getX(i)) * t)); } return b; }
// kepala ringan tanpa kulit kepala, mata, dan rambutnya: atributnya dipakai bersama, hanya daftar segitiganya yang disaring
// lengan: letak titik di sepanjang lengan. 0 di bahu, 1 di siku, 2 di pergelangan; A = letak di tulangnya
function sepanjang(R) {
  const a = R['upperarm01.L'], e = R['lowerarm01.L'], u = e.clone().sub(a), v = R['wrist.L'].clone().sub(e), uu = u.lengthSq(), vv = v.lengthSq(); return (x, y, z, A) => { const s = x < 0 ? -1 : 1, X = x * s; let q = ((X - e.x) * v.x + (y - e.y) * v.y + (z - e.z) * v.z) / vv, t = 1 + q; if (q <= 0) { q = Math.min(1, ((X - a.x) * u.x + (y - a.y) * u.y + (z - a.z) * u.z) / uu); t = q; if (A) A.copy(a).addScaledVector(u, q); } else if (A) A.copy(e).addScaledVector(v, q); if (A) A.x *= s; return t; };
}
const KLT = new Set([LY.org1, LY.org2, LY.org3, LY.org4]), LGN = /^(upperarm|lowerarm|wrist|finger|metacarpal)/;
// kulit lengan di model ringan; hasil: ya(i), awalnya di sepanjang lengan (di bawah lengan baju), dan ujung lengan bajunya
function kulitLengan(g, C) {
  const P = g.attributes.position, M = g.attributes.aMat, S = g.attributes.skinIndex, B = g.attributes.skinWeight, tl = sepanjang(C.R), L = new Set(Object.entries(C.ix).filter(([n]) => LGN.test(n)).map(([, i]) => i)), ya = new Uint8Array(P.count); let awal = 9, ujung = 0;
  for (let i = 0; i < P.count; i++) { const kl = KLT.has(M.getX(i)); let w = 0; for (let k = 0; k < 4; k++) if (L.has(S.getComponent(i, k))) w += B.getComponent(i, k); if (w > 0.5) { const t = tl(P.getX(i), P.getY(i), P.getZ(i)); if (kl) { ya[i] = 1; awal = Math.min(awal, t); } else ujung = Math.max(ujung, t); } } return { ya, awal, ujung: Math.min(2.2, Math.max(ujung, awal)) };
}
// lengan halus: hanya dari ujung lengan baju ke bawah; yang masuk ke dalam lengan baju mengecil supaya tidak menembus kainnya
function lenganHalus(n, v, R, awal, ujung) {
  const a = Math.round(Math.max(0.3, awal) * 50) / 50, u = Math.round(ujung * 50) / 50, kc = n + 't' + a + '_' + u; if (GB.has(kc)) return GB.get(kc); const tl = sepanjang(R), A = new THREE.Vector3(), dd = R['neck01'].y, dada = (x, y) => Math.abs(x) < 0.101 * v.k && y > dd - 0.28 * v.k, g = bentuk(kc, 'tangan', v.tangan, (P, N, z) => { for (let i = 0; i < z; i++) { const o = i * 3; if (dada(P[o], P[o + 1])) { for (let d = 0; d < 3; d++) P[o + d] -= N[o + d] * 0.011; continue; } const w = 0.24 * (1 - sm(u - 0.03, u + 0.05, tl(P[o], P[o + 1], P[o + 2], A))); if (w) { P[o] += (A.x - P[o]) * w; P[o + 1] += (A.y - P[o + 1]) * w; P[o + 2] += (A.z - P[o + 2]) * w; } } });
  const P = g.attributes.position, I = g.index, o = []; for (let t = 0; t < I.count; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (q.some((i) => dada(P.getX(i), P.getY(i)) || tl(P.getX(i), P.getY(i), P.getZ(i)) > a - 0.14)) o.push(...q); } g.setIndex(o); return g;
}
function tanpaKepala(g, ly, k, sg, kl2) { // sg = letak sanggul yang tetap dipakai, kl2 = kulit lengan
  const P = g.attributes.position, M = g.attributes.aMat, I = g.index, o = [], kl = new Set([LY.org1, LY.org2, LY.org3, LY.org4]), b = (i) => (M.getX(i) === LY.helai && !(sg && Math.hypot(P.getX(i) - sg[0], P.getY(i) - sg[1], P.getZ(i) - sg[2]) < sg[3])) || (kl.has(M.getX(i)) && (kl2[i] || (P.getY(i) > ly + 0.012 * k ? Math.abs(P.getX(i)) < 0.17 : P.getY(i) > ly - 0.25 * k && Math.abs(P.getX(i)) < 0.15 * k))); for (let t = 0; t < I.count; t += 3) { const x = I.getX(t), y = I.getX(t + 1), z = I.getX(t + 2); if (!(b(x) && b(y) && b(z))) o.push(x, y, z); }
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(o); q.boundingSphere = g.boundingSphere; return q;
}
// titik wajah yang tertutup kerudung ditekan ke bawah kainnya, jadi tepi wajahnya mengikuti lubang kerudung tanpa gerigi. c = pusat kepala
function bawahKain(g, LY, ly, c, k) {
  const P = g.attributes.position, M = g.attributes.aMat, I = g.index, kl = new Set([LY.org1, LY.org2, LY.org3, LY.org4, LY.helai]), T = []; for (let t = 0; t < I.count; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (q.some((i) => kl.has(M.getX(i)) || P.getY(i) < ly - 0.1 * k || Math.hypot(P.getX(i) - c[0], P.getY(i) - c[1], P.getZ(i) - c[2]) > 0.3 * k)) continue; const [a, b, d] = q.map((i) => [P.getX(i) - c[0], P.getY(i) - c[1], P.getZ(i) - c[2]]), e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; T.push([a, e, f]); }
  const jr = (x, y, z) => { let r = 9; for (const [a, e, f] of T) { const px = y * f[2] - z * f[1], py = z * f[0] - x * f[2], pz = x * f[1] - y * f[0], dt = e[0] * px + e[1] * py + e[2] * pz; if (Math.abs(dt) < 1e-9) continue; const u = -(a[0] * px + a[1] * py + a[2] * pz) / dt; if (u < -0.02 || u > 1.02) continue; const qx = -a[1] * e[2] + a[2] * e[1], qy = -a[2] * e[0] + a[0] * e[2], qz = -a[0] * e[1] + a[1] * e[0], v = (x * qx + y * qy + z * qz) / dt; if (v < -0.02 || u + v > 1.02) continue; const s = (f[0] * qx + f[1] * qy + f[2] * qz) / dt; if (s > 0.03 && s < r) r = s; } return r; };
  return (P, z) => { for (let i = 0; i < z; i++) { const o = i * 3, X = P[o] - c[0], Y = P[o + 1] - c[1], Z = P[o + 2] - c[2], r = Math.hypot(X, Y, Z) || 1, x = X / r, y = Y / r, w = Z / r; if (r > 0.3 * k) continue; let b = jr(x, y, w) - 0.005 * k; if (b > 5) { const h = Math.hypot(x, w) || 1, sx = w / h, sz = -x / h; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) { const A = x + sx * p * 0.09, B = y + q * 0.09, C = w + sz * p * 0.09, l = Math.hypot(A, B, C); b = Math.min(b, jr(A / l, B / l, C / l) - 0.0015 * k); } } if (b < r) { const m = b / r; P[o] = c[0] + X * m; P[o + 1] = c[1] + Y * m; P[o + 2] = c[2] + Z * m; } } };
}
const TUTUP = ['helm', 'caping', 'topi', 'peci', 'deta'];
// b = Boneka, m = jala ringannya, org = [varian, kelompok, warna]
function pasang(b, m, org) {
  const [n, G0, wr = {}] = org, G = lengkap(n, G0), v = J.v[n], kl = J.kulit[n], c = v.pusat, k = v.k, ly = W[n].C.R.neck01.y, kain = G.some((g) => /hijab|tanduak/.test(g)), H = [], add = (g, mt, nm) => { const o = b.rk.mesh(g, mt, nm); b.kul.add(o); H.push(o); return o; }, sk = SKN[wr.kulit] || wr.kulit || SKN.sawo, rw = kain ? '#' + new THREE.Color(wr.kepala || '#c03028').multiplyScalar(0.35).getHexString() : wr.rambut || '#15110f'; // di balik kerudung: ciput sewarna kainnya, lebih gelap
  add(bentuk(n + (kain ? 'k' : ''), 'kepala', v.kepala, (P, N, z) => { for (let i = 0; i < z; i++) { const a = i * 3, y = P[a + 1] - ly, q = Math.min(1, Math.max(0, (0.045 - y) / 0.05)); if (q) for (let d = 0; d < 3; d++) P[a + d] -= N[a + d] * 0.011 * q; if (kain) { const X = P[a] - c[0], Y = P[a + 1] - c[1], Z = P[a + 2] - c[2], r = Math.hypot(X, Y, Z) || 1, s = Math.max(sm(0.85, 1.2, Math.abs(Math.atan2(X, Z))), sm(0.5, 0.75, Math.asin(Y / r))) * 0.02 * k / r; P[a] -= X * s; P[a + 1] -= Y * s; P[a + 2] -= Z * s; } } if (kain) bawahKain(m.geometry, LY, ly, c, k)(P, z); }, kain || /^m[3478]$/.test(kl) ? [v.mata.lo[1] + v.mata.sc[1], kain ? 0.96 : 0.9] : null), bahanKulit('dk_' + kl, sk, REF, { tp: 'dkt_' + kl, rambut: rw, botak: kain, luas: kain }), 'dk'); /* di balik kerudung tidak ada ciput yang dicat: dahinya bersih */
  const lg = kulitLengan(m.geometry, W[n].C); if (lg.awal < 9) add(lenganHalus(n, v, W[n].C.R, lg.awal, lg.ujung), bahanKulit('kulit', sk, REF), 'dkt');
  add(bentuk(n + 'm', 'mata', v.mata), bahanMata(), 'dkm'); add(bentuk(n + 'b', 'bulu', v.bulu), bahanBulu('bulu', { at: 0.3 }), 'dkb').castShadow = false;
  const r = G.find((g) => /^rambut/.test(g)), tp = G.find((g) => TUTUP.includes(g)); if (r) { const q = v[(r === 'rambut2' && !v.rambut2 ? 'rambut' : r) + (tp ? '_' + tp : '')] || v[r] || v.rambut; if (q) { const col = new THREE.Color(rw), L = col.r + col.g + col.b; add(bentuk(n + r + (tp || ''), 'r_' + q.j, q, (P, N, z) => { for (let i = 0; i < z; i++) { const a = i * 3, X = P[a] - c[0], Y = P[a + 1] - c[1], Z = P[a + 2] - c[2], d = Math.hypot(X, Y, Z) || 1, w = 0.72 * (1 - sm(0.112 * k, 0.132 * k, d)) * sm(-0.102 * k, -0.084 * k, Z), s = N[a] * X + N[a + 1] * Y + N[a + 2] * Z < 0 && w > 0.36 ? -1 : 1; let x = N[a] * s * (1 - w) + X / d * w, y = N[a + 1] * s * (1 - w) + Y / d * w, e = N[a + 2] * s * (1 - w) + Z / d * w; const l = Math.hypot(x, y, e) || 1; N[a] = x / l; N[a + 1] = y / l; N[a + 2] = e / l; } }), bahanRambut('rambut_' + q.j, { warna: col.multiplyScalar(L > 1.2 ? 1.7 : 2.6) }), 'dkr'); } }
  const g0 = m.geometry, g1 = tanpaKepala(g0, ly, k, n === 'nenek' ? [0, c[1], c[2] - 0.105 * k, 0.062 * k] : null, lg.ya); m.geometry = g1; return { lepas() { m.geometry = g0; g1.dispose(); for (const o of H) { b.kul.remove(o); o.material.dispose(); } } };
}
const teks = (org) => { const n = org[0], v = J.v[n], L = ['dk_' + J.kulit[n], 'dkt_' + J.kulit[n], 'mata', 'bulu', 'kulit'], r = lengkap(n, org[1]).find((g) => /^rambut/.test(g)); if (r) L.push('rambut_' + (v[r] || v.rambut || {}).j); return L; };
// dipanggil tiap langkah untuk tiap Tokoh yang tubuhnya sudah ada: hanya beberapa orang terdekat yang memakai kepala halus
export function aturDekat(t, d) {
  const org = t.o.org; if (t.dk) { if (d > 6.4 || !t.b) lepasDekat(t); return; } if (d > 5.2 || !t.b || !t.m || t.dkx) return; if (!J) { muat(); return; } if (!J.v[org[0]] || !W[org[0]]) { t.dkx = 1; return; }
  if (aktif.size >= MAKS) { let j = null; for (const q of aktif) if (!j || q.d > j.d) j = q; if (j.d < d + 0.6) return; lepasDekat(j); }
  const L = teks(org); if (L.some((n) => !T[n])) { if (!t.dkm) { t.dkm = 1; Promise.all(L.map(gambar)).catch(() => {}).then(() => { t.dkm = 0; }); } return; } try { t.dk = pasang(t.b, t.m, org); aktif.add(t); } catch (e) { console.warn('kepala dekat', e); t.dkx = 1; }
}
export function lepasDekat(t) { if (!t.dk) return; t.dk.lepas(); t.dk = null; aktif.delete(t); }
// ---- kerumunan: pejalan, penjual, dan warga yang duduk digambar bersama-sama di kartu grafis. Yang paling dekat dengan pemain yang sedang pelan digantikan
// pemeran: badan, benda, dan gerakannya sama persis, hanya kepalanya yang halus ----
const wakil = new Map(); let tg = 0;
export const siapkan = async (org) => { await muat(); await Promise.all(teks(org).map(gambar)); };
export class Wakil {
  constructor(tr, p) {
    const v = V[p.t], org = v.opsi[0].org[0], tf = org[4], { b, m } = buatOrang(org, p.tint || [1, 1, 1], tr.kb.mat); this.p = p; this.t = p.t; this.v = v; this.b = b; this.m = m; this.sc = tr.sc; m.castShadow = true; m.frustumCulled = false; this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.isi = new THREE.Group(); this.tf = tf; if (tf) this.isi.rotation.y = tf.ry || 0; this.isi.add(b.g); this.B = bendaJala(v, p.tint || [1, 1, 1], tr.kb.mat); for (const o of this.B) this.isi.add(o); this.g.add(this.isi); this.dk = pasang(b, m, org); this.sc.add(this.g); p.wk = this;
  }
  gambar(x, y, z, yaw, rol, s, sy, ph, bl) { const { g, isi, tf } = this, q = poseSaat(this.v, ph, bl, this.p.tint || [1, 1, 1], U.uTime.value, this.b.m4); this.b.rk.kotor = true; g.position.set(x, y, z); g.rotation.set(0, yaw, rol); g.scale.set(s, sy, s); isi.position.set(tf?.x || 0, tf?.y || 0, (tf?.z || 0) + q.dz); this.B.forEach((o, i) => { o.matrix.fromArray(q.B[i]); o.matrixWorldNeedsUpdate = true; }); }
  lepas() { this.dk.lepas(); this.g.removeFromParent(); this.m.geometry.dispose(); for (const o of this.B) o.geometry.dispose(); this.b.rk.sk.dispose?.(); if (this.p.wk === this) this.p.wk = null; }
}
const bisa = (p) => { const v = V[p.t]; return v && (v.ped && !v.animal || v.dorong) && !p.korban && J?.v[v.opsi[0].org[0][0]] && W[v.opsi[0].org[0][0]]; };
// L = [{ p, x, y, z, yaw, rol, s, sy, ph, bl }] semua orang kerumunan bingkai ini; hasil: yang sudah digambar pemerannya ditandai p.wk
export function aturWarga(tr, L, cam, pl, maks, dt) {
  const jr = (q) => Math.min(Math.hypot(q.x - cam.x, q.z - cam.z), Math.hypot(q.x - pl.x, q.z - pl.z) + 1.2); for (const [p, w] of wakil) { w.ada = 0; if (p.korban || w.t !== p.t) { w.lepas(); wakil.delete(p); } }
  const jh = tr.q.rinci ? 1.7 : 1; let k = null, kd = 4.4 * jh; const pelan = (pl.v || 0) < 3.2; for (const q of L) { const d = jr(q), w = wakil.get(q.p); if (w) { w.d = d; if (d < 5.6 * jh) { w.ada = 1; w.gambar(q.x, q.y, q.z, q.yaw, q.rol, q.s, q.sy, q.ph, q.bl); } } else if (pelan && d < kd) { kd = d; k = q; } }
  for (const [p, w] of wakil) if (!w.ada) { w.lepas(); wakil.delete(p); } if (!k || (tg -= dt) > 0) return; if (!J) { muat(); tg = 0.5; return; } if (!bisa(k.p)) return; let jauh = null; for (const w of wakil.values()) if (!jauh || w.d > jauh.d) jauh = w; if (wakil.size >= Math.max(1, maks - aktif.size)) { if (!jauh || jauh.d < kd + 0.7) return; jauh.lepas(); wakil.delete(jauh.p); }
  const org = V[k.p.t].opsi[0].org[0], n = teks(org); if (n.some((x) => !T[x])) { tg = 0.4; Promise.all(n.map(gambar)).catch(() => {}); return; } tg = 0.12; try { const w = new Wakil(tr, k.p); w.d = kd; wakil.set(k.p, w); w.gambar(k.x, k.y, k.z, k.yaw, k.rol, k.s, k.sy, k.ph, k.bl); } catch (e) { console.warn('pemeran', k.p.t, e); tg = 9; }
}
export const bersihWarga = () => { for (const w of wakil.values()) w.lepas(); wakil.clear(); };
