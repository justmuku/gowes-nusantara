// Kacamata dan masker. Semuanya dibentuk langsung di wajah yang sedang dipakai (termasuk wajah hasil geseran), jadi letaknya selalu pas.
import * as THREE from 'three';
import { Jala, bahanMotif, lembar, W } from './penutup.js';
import { warnai } from './topi.js';
const PI = Math.PI, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, pk = (x, e) => Math.sign(x) * Math.abs(x) ** e, lerp = (a, b, t) => a + (b - a) * t;
// 0 tanpa, 1 kacamata balap (jala bawaan), sisanya di bawah
export const KACA = ['Tanpa kacamata', 'Kacamata balap', 'Klasik', 'Bulat', 'Aviator', 'Kacamata baca', 'Mata kucing'], NKC = ['', 'kacamata', 'kc2', 'kc3', 'kc4', 'kc5', 'kc6'];
export const MASKER = { tanpa: 'Tanpa masker', kain: 'Masker kain', medis: 'Masker medis', buff: 'Buff wajah', leher: 'Buff leher' };
export const MOTIF_M = { asli: 'Polos', garis: 'Garis', kawung: 'Kawung', parang: 'Parang', mega: 'Mega mendung', loreng: 'Loreng', tenun: 'Tenun', polka: 'Bintik', kontur: 'Garis gunung', kamboja: 'Kamboja' };
export const warnaMasker = (s) => s.warnaMasker || (s.masker === 'medis' ? '#8fc3dc' : '#23262e');
// ---- peta wajah ---- mata, hidung, dagu, telinga, dan jarak kulit dari sumbu tegak kepala
const PETA = new WeakMap(), NT = 144, NY = 96;
export function petaWajah(geo) {
  const g = geo.kepala; let q = PETA.get(g); if (q) return q; const P = g.attributes.position, I = g.index.array, M = geo.mata.attributes.position, mt = [0, 0, 0, 0]; for (let i = 0; i < M.count; i++) if (M.getX(i) > 0) { mt[0] += M.getX(i); mt[1] += M.getY(i); mt[2] = Math.max(mt[2], M.getZ(i)); mt[3]++; } mt[0] /= mt[3]; mt[1] /= mt[3];
  let hd = 0; for (let i = 0; i < P.count; i++) if (P.getZ(i) > P.getZ(hd)) hd = i; const yh = P.getY(hd), zh = P.getZ(hd), y0 = yh - 0.215, dy = 0.3 / NY, su = (y) => lerp(0.012, 0.042, sm(yh - 0.115, yh - 0.05, y)); // sumbu: di leher lebih ke belakang
  const R = new Float32Array(NT * (NY + 1)), V = new Int32Array(NT * (NY + 1)).fill(-1), a = [0, 0, 0], T = a.map(() => [0, 0, 0]);
  for (let t = 0; t < I.length; t += 3) { let lo = 9, hi = -9; for (let k = 0; k < 3; k++) { const i = I[t + k], y = P.getY(i), x = P.getX(i), z = P.getZ(i) - su(y); T[k][0] = Math.atan2(x, z); T[k][1] = y; T[k][2] = Math.hypot(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (hi < y0 || lo > y0 + 0.3) continue; for (let k = 1; k < 3; k++) { while (T[k][0] - T[0][0] > PI) T[k][0] -= 2 * PI; while (T[k][0] - T[0][0] < -PI) T[k][0] += 2 * PI; } const [A, B, C] = T, D = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(D) < 1e-9) continue; const l = Math.min(A[0], B[0], C[0]), h = Math.max(A[0], B[0], C[0]), u = 2 * PI / NT;
    for (let j = Math.max(0, Math.ceil((lo - y0) / dy)); j <= Math.min(NY, Math.floor((hi - y0) / dy)); j++) for (let i = Math.ceil(l / u); i <= Math.floor(h / u); i++) { const x = i * u, y = y0 + j * dy, w1 = ((x - A[0]) * (C[1] - A[1]) - (y - A[1]) * (C[0] - A[0])) / D, w2 = ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) / D, w0 = 1 - w1 - w2; if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue; const r = A[2] * w0 + B[2] * w1 + C[2] * w2, n = j * NT + ((i % NT) + NT) % NT; if (r > R[n]) { R[n] = r; V[n] = I[t + (w0 >= w1 && w0 >= w2 ? 0 : w1 >= w2 ? 1 : 2)]; } } }
  for (let k = 0; k < 3; k++) for (let j = 0; j <= NY; j++) for (let i = 0; i < NT; i++) { const n = j * NT + i; if (R[n]) continue; const c = [j * NT + (i + 1) % NT, j * NT + (i + NT - 1) % NT, j ? n - NT : n, j < NY ? n + NT : n].filter((m) => R[m]); if (c.length) { R[n] = c.reduce((s, m) => s + R[m], 0) / c.length; V[n] = V[c[0]]; } }
  const ambil = (F, th, y) => { const u = ((th / (2 * PI) + 2) % 1) * NT, v = Math.min(NY - 0.001, Math.max(0, (y - y0) / dy)), i = Math.floor(u) % NT, j = Math.floor(v), fu = u - Math.floor(u), fv = v - j, i2 = (i + 1) % NT; return (F[j * NT + i] * (1 - fu) + F[j * NT + i2] * fu) * (1 - fv) + (F[(j + 1) * NT + i] * (1 - fu) + F[(j + 1) * NT + i2] * fu) * fv; };
  let yd = yh - 0.05; while (yd > yh - 0.13 && ambil(R, 0, yd) + su(yd) > zh - 0.052) yd -= 0.002; // bawah dagu
  let tl = [0, 0, 0, 0]; for (let i = 0; i < P.count; i++) if (P.getX(i) > 0.8 * 0.09 && P.getY(i) > yh - 0.02 && P.getY(i) < yh + 0.07) { const w = Math.max(0, P.getX(i) - 0.076); tl[0] = Math.max(tl[0], P.getX(i)); tl[1] += P.getY(i) * w; tl[2] += P.getZ(i) * w; tl[3] += w; } tl = [tl[0], tl[1] / (tl[3] || 1), tl[2] / (tl[3] || 1)];
  // kulit wajah paling depan di (x, y)
  const depan = (x, y) => { let z = 0; for (let k = 0, th = x * 8; k < 6; k++) { const r = ambil(R, th, y); z = r * Math.cos(th) + su(y); th = Math.asin(Math.max(-0.99, Math.min(0.99, x / r))); } return z; };
  q = { mt, yh, zh, yd, tl, su, y0, R, V, r: (th, y) => ambil(R, th, y), depan, v: (th, y) => V[Math.round(Math.min(NY, Math.max(0, (y - y0) / dy))) * NT + Math.round(((th / (2 * PI) + 2) % 1) * NT) % NT] }; PETA.set(g, q); return q;
}
// ---- kacamata ----
// garis tepi lensa: sudut -> [x ke luar, y], dalam meter dari tengah lensa
const LENSA = {
  2: (a) => { const c = Math.cos(a), s = Math.sin(a); return [pk(c, 0.66) * 0.0256 * (1 + 0.17 * s) + 0.001 * s, pk(s, s > 0 ? 0.5 : 0.78) * (s > 0 ? 0.0168 : 0.0205) + 0.0034 * Math.max(0, c) * Math.max(0, s) ** 0.5]; },
  3: (a) => [Math.cos(a) * 0.0232, Math.sin(a) * 0.0226],
  4: (a) => { const c = Math.cos(a), s = Math.sin(a), b = s < 0 ? 0.0275 : 0.0185; return [pk(c, 0.82) * 0.0278 * (1 + 0.1 * s) + 0.003 * Math.max(0, -s), pk(s, 0.86) * b - 0.001 - 0.003 * c * Math.max(0, -s)]; },
  5: (a) => [pk(Math.cos(a), 0.52) * 0.0265, pk(Math.sin(a), 0.56) * 0.0168],
  6: (a) => { const c = Math.cos(a), s = Math.sin(a); return [pk(c, 0.8) * 0.0262 * (1 + 0.13 * s) + 0.0045 * Math.max(0, c) ** 3 * Math.max(0, s) ** 0.5, pk(s, s > 0 ? 0.7 : 0.88) * (s > 0 ? 0.0145 : 0.0185) + 0.0155 * Math.max(0, c) ** 2.2 * Math.max(0, s) ** 0.55]; },
};
const LOGAM = { 3: 1, 4: 1 }, TB = { 2: 0.0021, 3: 0.0008, 4: 0.0008, 5: 0.0018, 6: 0.0022 };
export const lensaBening = (k) => k === 5;
export function geoKacamata(geo, k) {
  const F = petaWajah(geo), J = new Jala(), f = LENSA[k], n = 40, tb = TB[k], lg = LOGAM[k], cx = Math.max(0.0315, F.mt[0]) + (k === 3 ? 0.0005 : 0.0015), cy = F.mt[1] + (k === 4 ? 0.0005 : -0.002), Q = Array.from({ length: n }, (_, i) => f(i / n * 2 * PI)), RW = 0.13, mir = 0.1; // lengkung bingkai mengikuti wajah, sedikit condong
  let zf = F.mt[2] + 0.0095; const lk = (x, y) => -(x * x) / (2 * RW) + (y - cy) * mir; for (const [x, y] of Q) zf = Math.max(zf, F.depan(cx + x, cy + y) + 0.0032 + tb - lk(cx + x, cy + y)); zf = Math.min(zf, F.mt[2] + 0.021); const Z = (x, y) => zf + lk(x, y), T = (s, x, y, d = 0) => [s * x, y, Z(x, y) + d];
  for (const s of [1, -1]) {
    // bingkai: pipa pipih mengelilingi lensa
    const m = 8; J.lembar(n, m, (u, v) => { const i = Math.round(u * n) % n, [x, y] = Q[i], [x1, y1] = Q[(i + 1) % n], [x0, y2] = Q[(i + n - 1) % n], tx = x1 - x0, ty = y1 - y2, l = Math.hypot(tx, ty) || 1, nx = ty / l, ny = -tx / l, b = v * 2 * PI, w = tb * (k === 2 || k === 6 ? 1 + 0.55 * sm(0.2, 0.9, y / 0.018) : 1), o = Math.cos(b) * w, d = Math.sin(b) * (lg ? tb : 0.0019); return [T(s, cx + x + nx * o, cy + y + ny * o, d), 5, 235 - 60 * sm(0, -1, Math.cos(b)), 0, 0]; });
    // lensa sedikit cembung
    J.lembar(n, 5, (u, v) => { const [x, y] = Q[Math.round(u * n) % n], q = v; return [T(s, cx + x * q, cy + y * q, 0.0016 * (1 - q * q) - 0.0004), 4, 245, 0, 0]; });
    // tangkai: dari sudut luar bingkai ke atas telinga lalu menekuk ke bawah
    const [ax, ay] = k === 6 ? [0.0295, 0.015] : k === 4 ? [0.028, 0.0095] : k === 3 ? [0.0238, 0.003] : [0.0272, 0.0085], A = [cx + ax, cy + ay, Z(cx + ax, cy + ay)], ex = 0.0785, ey = F.tl[1] + 0.021, ez = F.tl[2] + 0.006, P = []; for (let i = 0; i <= 16; i++) { const t = i / 16; if (t < 0.72) { const q = t / 0.72, z = lerp(A[2] - 0.001, ez, q), th = Math.atan2(0.08, z - F.su(ey)), x = Math.max(lerp(A[0] + 0.0015, ex, sm(0, 0.6, q)), q > 0.12 ? Math.sin(th) * F.r(th, lerp(A[1], ey, q)) * (q < 0.62 ? 1 : 0) + 0.0016 : 0); P.push([s * Math.min(x, 0.084), lerp(A[1], ey, q * q * (3 - 2 * q)), z]); } else { const q = (t - 0.72) / 0.28; P.push([s * (ex - 0.004 * q), ey - 0.03 * q ** 1.7, ez - 0.026 * q]); } }
    const tw = lg ? 0.0007 : 0.0014, th2 = lg ? 0.0008 : k === 5 ? 0.0021 : 0.0032; J.lembar(6, 16, (u, v) => { const i = Math.round(v * 16), b = u * 2 * PI, h = lg ? th2 * (i > 11 ? 2 : 1) : th2 * (1 - 0.35 * sm(0.1, 0.7, v)); return [[P[i][0] + s * Math.cos(b) * tw * 1.1, P[i][1] + Math.sin(b) * h, P[i][2]], lg && i > 11 ? 3 : 5, 225, 0, 0]; });
    // sambungan sudut
    J.lembar(6, 4, (u, v) => { const b = u * 2 * PI, x = lerp(cx + ax - 0.003, A[0] + 0.0016, v), y = cy + ay; return [[s * x, y + Math.sin(b) * (lg ? 0.0012 : 0.003), Z(x, y) + Math.cos(b) * 0.0015 - 0.001 * v], 5, 225, 0, 0]; });
    if (lg) J.gumpal([s * (cx - 0.0215), cy - 0.006, zf - 0.007], [0.0016, 0, 0.0014], [0, 0.0042, 0], [0, 0, 0.0014], 3, 8);
  }
  // jembatan hidung
  const jb = (y, dn, t) => J.lembar(6, 10, (u, v) => { const x = (v - 0.5) * 2 * (cx - Q[n / 2][0] * -1 + 0.0012), b = u * 2 * PI, e = 1 - (v * 2 - 1) ** 2; return [[x, y + dn * e + Math.sin(b) * t, Z(0, y) + 0.0012 * e + Math.cos(b) * (lg ? t : 0.0018)], 5, 230, 0, 0]; }); if (k === 4) { jb(cy + 0.0065, 0.0012, 0.0008); jb(cy + 0.0155, 0.0006, 0.0008); } else jb(cy + (k === 3 ? 0.004 : k === 5 ? 0.004 : 0.0055), lg ? 0.0028 : 0.0014, lg ? 0.0009 : k === 5 ? 0.0019 : 0.0028);
  return J.jadi();
}
// bingkai dan lensa bawaan tiap model
const WK = { 2: ['#16171a', '#2c3238'], 3: ['#b8923e', '#4a3a2c'], 4: ['#c9b27a', '#3a4636'], 5: ['#2a2422', '#dfe8ee'], 6: ['#6e1c2a', '#3a2c34'] };
export const warnaKaca = (s) => { const q = WK[s.kacamata] || ['#1a1c20', '#3c4650']; return [s.warnaBingkai || q[0], s.warnaLensa || q[1]]; };
const BENING = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }), simpanK = new WeakMap();
export function pasangKaca(kep, geo, s, mat) {
  const k = LENSA[s.kacamata] ? s.kacamata : 2, D = simpanK.get(geo.kepala) || {}; simpanK.set(geo.kepala, D); const [a, b] = warnaKaca(s), g = warnai((D[k] ||= geoKacamata(geo, k)), { ...s, warnaBingkai: a, warnaLensa: b, logam: LOGAM[k] }), add = (q, m, n) => { const o = new THREE.Mesh(q, m); o.name = n; o.frustumCulled = false; o.castShadow = m === mat; kep.add(o); return o; };
  if (lensaBening(k)) { const I = g.index.array, Z = g.attributes.zn.array, A = [], B = []; for (let i = 0; i < I.length; i += 3) (Z[I[i]] === 4 ? B : A).push(I[i], I[i + 1], I[i + 2]); const q = g.clone(); q.setIndex(B); g.setIndex(A); const m = BENING.clone(); m.color.set(b); add(q, m, 'kacamata').userData.mt = 1; } add(g, mat, 'kacamata');
}
// ---- masker ---- kain ditegangkan di antara tonjolan wajah: tiap irisan mendatar diambil selubung cembungnya
function selubung(F, y, A, t) { const q = A.map((th) => { const r = F.r(th, y) + t; return [Math.sin(th) * r, Math.cos(th) * r]; }), H = []; for (const p of q) { while (H.length > 1 && (H[H.length - 1][0] - H[H.length - 2][0]) * (p[1] - H[H.length - 2][1]) - (H[H.length - 1][1] - H[H.length - 2][1]) * (p[0] - H[H.length - 2][0]) > 0) H.pop(); H.push(p); } let k = 0; return A.map((th) => { const sx = Math.sin(th), cz = Math.cos(th); for (; k < H.length - 2 && H[k + 1][0] * cz - H[k + 1][1] * sx < 0; k++); const [a, b] = [H[k], H[k + 1]], dx = b[0] - a[0], dz = b[1] - a[1], D = sx * dz - cz * dx; return Math.abs(D) < 1e-9 ? Math.hypot(...a) : (a[0] * dz - a[1] * dx) / D; }); }
// tarikan tegak pada kolom i, baris a..b: cekungan (misalnya antara hidung dan dagu) diluruskan
function tegang(YS, RS, i, a, b) { const H = []; for (let j = a; j < b; j++) { while (H.length > 1 && (YS[H[H.length - 1]] - YS[H[H.length - 2]]) * (RS[j][i] - RS[H[H.length - 2]][i]) - (RS[H[H.length - 1]][i] - RS[H[H.length - 2]][i]) * (YS[j] - YS[H[H.length - 2]]) > 0) H.pop(); H.push(j); } for (let k = 0; k < H.length - 1; k++) for (let j = H[k]; j < H[k + 1]; j++) RS[j][i] = lerp(RS[H[k]][i], RS[H[k + 1]][i], (j - H[k]) / (H[k + 1] - H[k])); }
export function geoMasker(geo, jenis, kerah) {
  const F = petaWajah(geo), J = new Jala(), SV = [], { yh, yd } = F, med = jenis === 'medis', wajah = med || jenis === 'kain', yb = yh + (med ? 0.019 : 0.021);
  if (wajah) {
    const nu = 56, nv = 30, lb = 1.16, A = Array.from({ length: nu + 1 }, (_, i) => (i / nu - 0.5) * 2 * lb), atas = (th) => yb - 0.024 * sm(0.1, 1.05, Math.abs(th)) - 0.004 * Math.exp(-(((Math.abs(th) - 0.42) / 0.2) ** 2)), bawah = (th) => yd - 0.004 + (yh - yd - 0.022) * sm(0.35, 1.16, Math.abs(th)), M = [];
    for (let j = 0; j <= nv; j++) { const B = A.map((th) => lerp(bawah(th), atas(th), j / nv)); M.push(B); } const YS = [], RS = []; for (let y = yd - 0.012; y < yb + 0.006; y += 0.004) { YS.push(y); RS.push(selubung(F, Math.max(y, yd + 0.004), A, 0.0036)); } // di bawah dagu kain tetap mengikuti dagu
    // tarikan tegak: tidak ada cekungan antara hidung dan dagu
    for (let i = 0; i <= nu; i++) tegang(YS, RS, i, 0, YS.length);
    const rj = (i, y) => { const v = Math.min(YS.length - 1.001, Math.max(0, (y - YS[0]) / 0.004)), j = Math.floor(v); return lerp(RS[j][i], RS[j + 1][i], v - j); };
    J.lembar(nu, nv, (u, v) => { const i = Math.round(u * nu), j = Math.round(v * nv), th = A[i], y = M[j][i], tp = Math.min(1, Math.min(i, nu - i, j, nv - j) / 1.5), lp = med ? ((v * 4) % 1) : 0, r = rj(i, y) + (med ? 0.0022 * (1 - lp) * sm(0, 0.12, v) * sm(1, 0.9, v) * sm(1.16, 0.9, Math.abs(th)) : 0) - 0.0022 * (1 - tp), z = F.su(y); SV.push(F.v(th, y)); const jl = !med && Math.abs(th) < 0.03; return [[Math.sin(th) * r, y, Math.cos(th) * r + z], tp < 0.9 || (med && (v > 0.95 || v < 0.05)) ? 1 : 0, 238 - (med ? 110 * sm(0.78, 0.99, lp) * sm(1, 0.92, v) : 0) - (jl ? 50 : 0) - 40 * (1 - tp), th * 0.1, v * 0.13 - 0.06]; });
    // tali ke telinga
    const [ex, ey, ez] = F.tl; for (const s of [1, -1]) for (const [y, e1] of [[M[nv - 2][0], 1], [M[2][0], -1]]) { const r = rj(0, y), a = [s * (Math.sin(lb) * r - 0.001), y, Math.cos(lb) * r + F.su(y)], C = new THREE.CatmullRomCurve3([a, [s * (ex - 0.008), ey + e1 * 0.024, ez + 0.012], [s * (ex - 0.006), ey + e1 * 0.027, ez - 0.004], [s * (ex - 0.011), ey + e1 * 0.012, ez - 0.02], [s * (ex - 0.012), ey, ez - 0.022]].map((p) => new THREE.Vector3(...p))).getPoints(18); J.lembar(5, 18, (u, v) => { const p = C[Math.round(v * 18)], b = u * 2 * PI; SV.push(F.v(s * 1.3, y)); return [[p.x + s * Math.cos(b) * 0.0011, p.y + Math.sin(b) * 0.0014, p.z], 1, 225, 0, 0]; }); }
  } else {
    // buff: tabung kain dari pangkal leher; 'buff' menutup sampai hidung, 'leher' melingkar longgar di leher
    const nu = 88, nv = 44, naik = jenis === 'buff', A = Array.from({ length: nu + 1 }, (_, i) => (i / nu - 0.5) * 2 * PI), y1 = yd - (naik ? 0.072 : 0.058), top = (th) => { const a = Math.abs(th); return naik ? lerp(yb - 0.002, yh - 0.012, sm(0.2, 1.05, a)) - 0.03 * sm(1.2, 2.3, a) - 0.016 * sm(2.2, 3, a) : yd - 0.004 - 0.012 * sm(0.2, 1.2, a) + 0.012 * sm(1.6, 3, a); }, bw = (th) => y1 + (kerah ? 0.026 * sm(1.5, 0.8, Math.abs(th)) : 0) + 0.017 * sm(0.6, 1.6, Math.abs(th)) + 0.014 * sm(1.8, 3, Math.abs(th));
    const YS = [], RS = []; for (let y = y1 - 0.004; y < yb + 0.004; y += 0.004) { YS.push(y); const D = A.slice(0, nu), f = D.filter((t) => Math.abs(t) <= PI / 2 + 0.01), r = D.map((t) => F.r(t, y) + 0.004), h = selubung(F, y, f, 0.004); f.forEach((t, k) => { r[D.indexOf(t)] = Math.min(h[k], F.r(t, y) + 0.03); }); r.push(r[0]); RS.push(r.map((x, i) => Math.min(x, (naik ? 0.062 : kerah ? 0.064 : 0.076) + 0.16 * sm(yd - 0.045, yd + 0.02, y) + 0.05 * sm(yd - 0.045, y1 - 0.02, y)))); }
    for (let k = 0; k < 3; k++) for (const r of RS) { const o = r.slice(); for (let i = 0; i < nu; i++) r[i] = Math.max(o[i], (o[(i + nu - 1) % nu] + 2 * o[i] + o[(i + 1) % nu]) / 4); r[nu] = r[0]; }
    if (naik) { const j0 = YS.findIndex((y) => y >= yd + 0.004); for (let i = 0; i <= nu; i++) if (Math.abs(A[i]) < 1.2) tegang(YS, RS, i, j0, RS.length); }
    // dagu ke leher: kain menggantung, tidak mengikuti lekukan di bawah dagu
    for (let i = 0; i <= nu; i++) { const w = naik ? 0.55 * sm(1.7, 0.7, Math.abs(A[i])) : 0; if (w) { const j1 = YS.findIndex((y) => y >= yd + 0.008), a = RS[0][i] + 0.004, z0 = F.su(YS[0]), zb = F.su(YS[j1]), b = RS[j1][i]; for (let j = 0; j < j1; j++) { const t = j / j1, g = lerp(a, b + (zb - F.su(YS[j])) * Math.cos(A[i]), t ** 1.25); RS[j][i] = Math.max(RS[j][i], lerp(RS[j][i], g, w)); } } }
    J.lembar(nu, nv, (u, v) => { const i = Math.round(u * nu), th = A[i], y = lerp(bw(th), top(th), v), q = Math.min(YS.length - 1.001, Math.max(0, (y - YS[0]) / 0.004)), j = Math.floor(q), lp = Math.sin(v * 21 + Math.sin(th * 1.5) * 2.2 + Math.cos(th * 2) * 1.1), kr = naik ? 0.0016 * sm(yd + 0.012, yd - 0.02, y) : (kerah ? 0.0032 : 0.0048) * sm(0, 0.12, v) * sm(1, 0.88, v), tp = Math.min(1, Math.min(v, 1 - v) * nv / 1.5), r = lerp(RS[j][i], RS[j + 1][i], q - j) + kr * (1 + lp) + (naik ? 0 : kerah ? 0.0005 : 0.0085) - 0.0026 * (1 - tp); SV.push(F.v(th, y)); return [[Math.sin(th) * r, y, Math.cos(th) * r + F.su(y)], 0, 238 - (kr > 0.0005 ? 75 * sm(-0.1, -1, lp) : 0) - 50 * (1 - tp), th * 0.08, v * 0.2 - 0.1]; });
  }
  const g = J.jadi(), P = geo.kepala.attributes, si = new Uint8Array(SV.length * 4), sw = new Uint8Array(SV.length * 4); SV.forEach((v, i) => { const k = Math.max(0, v); for (let c = 0; c < 4; c++) { si[i * 4 + c] = P.skinIndex.array[k * 4 + c]; sw[i * 4 + c] = P.skinWeight.array[k * 4 + c]; } }); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); rapatkan(g); return g;
}
// normal di sambungan belakang dan tepi lembaran disatukan
export function rapatkan(g) { const P = g.attributes.position, N = g.attributes.normal, M = new Map(); for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; let q = M.get(k); if (!q) M.set(k, (q = [0, 0, 0, []])); q[0] += N.getX(i); q[1] += N.getY(i); q[2] += N.getZ(i); q[3].push(i); } for (const q of M.values()) if (q[3].length > 1) { const l = Math.hypot(q[0], q[1], q[2]) || 1; for (const i of q[3]) N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } }
// baju berkerah: buff leher masuk ke dalam kerahnya
const KERAH = { kemeja: 1, kemejap: 1, flanel: 1, batik: 1, jaket: 1, jersey: 1 };
// warna dan motif masker
export function pasangMasker(geo, s, kecil) {
  const g = geoMasker(geo, s.masker, KERAH[s.atasan]), a = warnaMasker(s), b = s.warnaMasker2 || (s.masker === 'medis' ? '#f4f7f8' : s.aksen || '#f0b428'), n = g.attributes.position.count, Z = g.attributes.zn.array, A = g.attributes.ao.array, U = g.attributes.um, C = new Float32Array(n * 3), M = new Float32Array(n * 2), T = new Float32Array(n * 3), tp = new THREE.Color(s.masker === 'medis' ? b : a); for (let i = 0; i < n; i++) { const k = 0.3 + 0.7 * A[i] / 255; C[i * 3] = tp.r * k; C[i * 3 + 1] = tp.g * k; C[i * 3 + 2] = tp.b * k; M[i * 2] = 0.94; T[i * 3] = U.getX(i) / W + 0.5; T[i * 3 + 1] = U.getY(i) / W + 0.5; T[i * 3 + 2] = Z[i] ? 0 : k; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('rm', new THREE.BufferAttribute(M, 2)); g.setAttribute('mt', new THREE.BufferAttribute(T, 3));
  const m = s.masker !== 'medis' && MOTIF_M[s.motifM] && s.motifM !== 'asli' ? s.motifM : 'polosM'; return [g, bahanMotif(lembar(m === 'garis' ? 'garisM' : m, a, b, 0.42, kecil))];
}
