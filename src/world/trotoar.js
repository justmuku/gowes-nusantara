// Trotoar kota: lajur di tepi jalan + pojok persimpangan yang membulat. Bentuknya dipakai bersama oleh gambar dan fisika.
import * as THREE from 'three';
import { edges, nodes, pointAt, region } from './map.js';
import { smooth } from '../core/util.js';
import { warnaKanstin, medanKD, WM } from './median.js';
export const LEBAR = 2.6, TINGGI = 0.17, LANDAI = 1.3, RAM = 0.9; // bentang trotoar tiap ruas [awal, akhir]; jalan yang keluar kota hanya bertrotoar sampai batas kota
export const jangkau = (e) => { if (e._ly !== undefined) return e._ly; e._ly = null; if (e.t.id > 2 || e.t.layang) return null; const k = (i) => region(e.x[i], e.z[i]).kota; if (e.t.id < 2 && k(e.n >> 1) >= 0.6) return (e._ly = [0, e.len]); if (k(0) >= 0.6) { let i = 0; while (i < e.n && k(i + 1) >= 0.5) i++; if (i > 3) e._ly = i >= e.n ? [0, e.len] : [0, i * e.ds]; } else if (k(e.n) >= 0.6) { let i = e.n; while (i > 0 && k(i - 1) >= 0.5) i--; if (e.n - i > 3) e._ly = [i * e.ds, e.len]; } return e._ly; };
const layak = (e, n) => { const j = jangkau(e); return !!j && (e.a === n.id ? j[0] === 0 : j[1] === e.len); };
const kali = (a, b) => a[0] * b[1] - a[1] * b[0], temu = (p, d, q, e) => { const c = kali(d, e); if (Math.abs(c) < 0.12) return null; const w = [q[0] - p[0], q[1] - p[1]]; return [kali(w, e) / c, kali(w, d) / c]; };
let siap = null;
export function susunTrotoar() {
  if (siap) return siap; const lajur = new Map(), pojok = []; for (const e of edges) { const j = jangkau(e); if (j) { const L = [Math.max(1.5, j[0]), Math.min(e.len - 1.5, j[1]), 1, 1]; lajur.set(e, { [-1]: L, 1: [...L] }); } } // [awal, akhir, tutup awal, tutup akhir]
  for (const n of Object.values(nodes)) {
    if (n.edges.length < 2 || !n.edges.some((e) => layak(e, n))) continue; const L = n.edges.map((e) => { const a = e.a === n.id, p = pointAt(e, a ? 3 : e.len - 3, 0, {}), g = a ? 1 : -1; return { e, a, d: [p.tx * g, p.tz * g], th: Math.atan2(p.tz * g, p.tx * g) }; }).sort((x, y) => x.th - y.th);
    for (let i = 0; i < L.length; i++) {
      const A = L[i], B = L[(i + 1) % L.length], ka = layak(A.e, n), kb = layak(B.e, n); if (!ka && !kb) continue; let gp = B.th - A.th; if (gp <= 0) gp += Math.PI * 2; const m1 = [-A.d[1], A.d[0]], m2 = [B.d[1], -B.d[0]], ga = (h) => [n.x + m1[0] * h, n.z + m1[1] * h], gb = (h) => [n.x + m2[0] * h, n.z + m2[1] * h], h1 = A.e.t.hw, h2 = B.e.t.hw;
      const t0 = temu(ga(h1), A.d, gb(h2), B.d), t1 = temu(ga(h1 + LEBAR), A.d, gb(h2 + LEBAR), B.d), t2 = temu(ga(h1 + LEBAR + LANDAI), A.d, gb(h2 + LEBAR + LANDAI), B.d); let l1 = 0.02, l2 = 0.02, I, J, J2; if (t0) { const T = gp > Math.PI ? 1.6 : 2.8; l1 = Math.max(0.3, t0[0] + T, (t1?.[0] ?? 0) + 0.04, (t2?.[0] ?? 0) + 0.04); l2 = Math.max(0.3, t0[1] + T, (t1?.[1] ?? 0) + 0.04, (t2?.[1] ?? 0) + 0.04); I = [ga(h1)[0] + A.d[0] * t0[0], ga(h1)[1] + A.d[1] * t0[0]]; if (t1) J = [ga(h1 + LEBAR)[0] + A.d[0] * t1[0], ga(h1 + LEBAR)[1] + A.d[1] * t1[0]]; if (t2) J2 = [ga(h1 + LEBAR + LANDAI)[0] + A.d[0] * t2[0], ga(h1 + LEBAR + LANDAI)[1] + A.d[1] * t2[0]]; }
      else if (Math.abs(h1 - h2) > 0.3) l1 = l2 = 1.5; l1 = Math.min(l1, A.e.len * 0.42); l2 = Math.min(l2, B.e.len * 0.42);
      if (!(ka && kb)) { const Q = ka ? A : B, l = Math.max(0.3, (t0 ? t0[ka ? 0 : 1] : 0) + 0.9), s = lajur.get(Q.e)[ka ? (Q.a ? 1 : -1) : Q.a ? -1 : 1]; if (Q.a) { s[0] = l; s[2] = 1; } else { s[1] = Q.e.len - l; s[3] = 1; } continue; }
      const oa = A.a ? 1 : -1, ob = B.a ? -1 : 1, sa = lajur.get(A.e)[oa], sb = lajur.get(B.e)[ob]; if (A.a) { sa[0] = l1; sa[2] = 0; } else { sa[1] = A.e.len - l1; sa[3] = 0; } if (B.a) { sb[0] = l2; sb[2] = 0; } else { sb[1] = B.e.len - l2; sb[3] = 0; }
      const P = (o, e, l, a, w) => { const q = pointAt(e, a ? l : e.len - l, o * w, {}); return [q.x, q.y, q.z]; }, P1 = P(oa, A.e, l1, A.a, h1), P2 = P(ob, B.e, l2, B.a, h2), B1 = P(oa, A.e, l1, A.a, h1 + LEBAR), B2 = P(ob, B.e, l2, B.a, h2 + LEBAR), C1 = P(oa, A.e, l1, A.a, h1 + LEBAR + LANDAI), C2 = P(ob, B.e, l2, B.a, h2 + LEBAR + LANDAI); J2 ||= [(C1[0] + C2[0]) / 2, (C1[2] + C2[2]) / 2]; I ||= [(P1[0] + P2[0]) / 2, (P1[2] + P2[2]) / 2]; J ||= [(B1[0] + B2[0]) / 2, (B1[2] + B2[2]) / 2];
      const N = t0 ? 9 : 1, K = Array.from({ length: N + 1 }, (_, k) => { const t = k / N, u = 1 - t; return [u * u * P1[0] + 2 * u * t * I[0] + t * t * P2[0], P1[1] + (P2[1] - P1[1]) * t, u * u * P1[2] + 2 * u * t * I[1] + t * t * P2[2]]; }); pojok.push({ n, K, B1, B2, J: [J[0], (P1[1] + P2[1]) / 2, J[1]], C1, C2, J2: [J2[0], (P1[1] + P2[1]) / 2, J2[1]], I, tikung: !!t0 && gp < Math.PI, th: A.th, r: Math.max(l1, l2) + 6 }); (n.pojok ||= []).push(pojok[pojok.length - 1]);
    }
  }
  return (siap = { lajur, pojok });
}
const dalam = (V, x, z) => { let k = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const a = V[i], b = V[j]; if (a[2] > z !== b[2] > z && x < (b[0] - a[0]) * (z - a[2]) / (b[2] - a[2]) + a[0]) k = !k; } return k; };
const jarak = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[2]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a[0] + vx * t - x, a[2] + vz * t - z); }, turun = (y, t, d) => Math.max(t, y + TINGGI + 0.02 - 0.4 * d / LANDAI);
// ujung lajur yang terbuka ditutup bidang miring sepanjang RAM, bukan undakan tegak. Hasil: 1 di atas lajur, 0..1 di bidang miring, -1 di luar
const ujung = (S, s, tol) => (s < S[0] - tol ? (S[2] && s > S[0] - RAM ? 1 - (S[0] - s) / RAM : -1) : s > S[1] + tol ? (S[3] && s < S[1] + RAM ? 1 - (s - S[1]) / RAM : -1) : 1);
// lajur ruas e di (x, z): dipakai di dekat simpang, saat jalan terdekat belum tentu pemilik trotoarnya. aw = simpangnya di awal ruas
const _q = [0, 0, 1];
function diLajur(lajur, e, aw, x, z) {
  const L = lajur.get(e); if (!L) return null; const m = Math.min(e.n, Math.ceil(34 / e.ds)); let bd = 1e9, s = 0, y = 0, sd = 1; for (let k = 0; k < m; k++) { const i = aw ? k : e.n - 1 - k, ax = e.x[i], az = e.z[i], bx = e.x[i + 1] - ax, bz = e.z[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))), px = x - ax - bx * t, pz = z - az - bz * t, d = px * px + pz * pz; if (d < bd) { bd = d; s = (i + t) * e.ds; y = e.y[i] + (e.y[i + 1] - e.y[i]) * t; sd = bx * pz - bz * px < 0 ? -1 : 1; } }
  const g = Math.sqrt(bd) - e.t.hw, S = L[sd]; if (g < 0 || g >= LEBAR + LANDAI) return null; const k = ujung(S, s, 0.02); if (k < 0 || (k < 1 && g > LEBAR)) return null; _q[0] = y; _q[1] = g; _q[2] = k; return _q;
}
// [tinggi, permukaan] trotoar di (x, z) memakai hasil nearestRoad rd; null bila bukan trotoar. t = tinggi tanah di titik itu
export function diTrotoar(x, z, rd, t) {
  const { lajur } = susunTrotoar(), e = rd.e; if (!e) return null; const datar = (y, g, k) => (k < 1 ? Math.max(t, y - 0.02 + (TINGGI + 0.03) * k * smooth(0, 0.3, g)) : g < LEBAR ? y + TINGGI * smooth(0, 0.3, g) + 0.02 : turun(y, t, g - LEBAR)); let h = null;
  if (rd.edge >= 0 && rd.edge < LEBAR + LANDAI) { const s = lajur.get(e)?.[rd.side < 0 ? -1 : 1]; const k = s ? ujung(s, rd.s, 0.05) : -1; if (k === 1 || (k >= 0 && rd.edge < LEBAR)) h = datar(rd.y, rd.edge, k); }
  for (const id of [rd.s < 24 ? e.a : 0, rd.s > e.len - 24 ? e.b : 0]) {
    const n = id && nodes[id]; if (!n || !(n._tr ??= n.edges.some((f) => lajur.has(f)) ? 1 : 0)) continue; for (const f of n.edges) { if (f === e) continue; const q = diLajur(lajur, f, f.a === n.id, x, z); if (q) h = Math.max(h ?? -1e9, datar(q[0], q[1], q[2])); }
    if (h === null) for (const p of n.pojok || []) { if (Math.abs(x - p.J[0]) > 14 || Math.abs(z - p.J[2]) > 14) continue; if (!dalam([...p.K, p.B2, p.J, p.B1], x, z)) { if (p.tikung && dalam([[p.I[0], 0, p.I[1]], ...p.K], x, z)) return [p.K[0][1] + 0.06, 'aspal']; if (dalam([p.B1, p.J, p.B2, p.C2, p.J2, p.C1], x, z)) return [turun(p.J[1], t, Math.min(jarak(x, z, p.B1, p.J), jarak(x, z, p.J, p.B2))), 'trotoar']; continue; } let d = 9; for (let i = 0; i < p.K.length - 1; i++) d = Math.min(d, jarak(x, z, p.K[i], p.K[i + 1])); return [p.J[1] + TINGGI * smooth(0, 0.3, d) + 0.02, 'trotoar']; }
  }
  return h === null ? null : [h, 'trotoar'];
}
const V3 = (p) => new THREE.Vector3(...p);
export function gambarTrotoar(Geo, tambah, kasar = 0) { // tambah(geo): pasang potongan ke dunia. kasar: untuk mutu rendah, ubin dan tepi belakang dibuat dari lembar 6 m dan bibir kanstin tidak dibulatkan
  const { lajur, pojok } = susunTrotoar(), h = TINGGI, naik = (p, y) => [p[0], p[1] + y, p[2]];
  // muka menghadap arah a (atas/keluar), apa pun urutan titiknya
  const muka = (g, w, x, y, z, a, uv) => { const n = V3(x).sub(V3(w)).cross(V3(z).sub(V3(w))); n.x * a[0] + n.y * a[1] + n.z * a[2] < 0 ? g.quad(w, z, y, x, uv && [uv[0], uv[1], uv[2], uv[3]]) : g.quad(w, x, y, z, uv); };
  const kanstin = (g, a, b, a2, b2, dk) => { const wk = warnaKanstin(a[0], a[2]); g.s('concrete', wk ? wk[dk ? 0 : 1] : dk ? 0x35332f : 0xe8e6dc, 0.8); const o = [a[0] - a2[0], 0, a[2] - a2[2]]; muka(g, naik(a, -0.12), naik(b, -0.12), naik(b, h - 0.025), naik(a, h - 0.025), o); if (kasar) { muka(g, naik(a, h - 0.025), naik(b, h - 0.025), naik(b2, h), naik(a2, h), [0, 1, 0], [0, 0, 1, 0.2]); return; } const c = (p, q) => [p[0] + (q[0] - p[0]) * 0.16, p[1] + h, p[2] + (q[2] - p[2]) * 0.16]; muka(g, naik(a, h - 0.025), naik(b, h - 0.025), c(b, b2), c(a, a2), [o[0], 0.3, o[2]]); muka(g, c(a, a2), c(b, b2), naik(b2, h), naik(a2, h), [0, 1, 0], [0, 0, 1, 0.2]); };
  // tepi belakang melandai masuk ke tanah, bertekstur paving yang sama dengan halaman
  const landai = (g, a, b, c, d) => { g.s('paving', 0xdcdcdc, 0.95); const P = [naik(a, h), naik(b, h), naik(c, -0.23), naik(d, -0.23)], F = P.map((q) => g.v(...q, 0, 1, 0, q[0] * 0.231, q[2] * 0.231)); g.tri(F[0], F[1], F[2]); g.tri(F[0], F[2], F[3]); };
  for (const [e, S] of lajur) { const g = new Geo(), hw = e.t.hw; for (const sd of [-1, 1]) { const [s0, s1, t0, t1] = S[sd]; if (s1 - s0 < 0.6) continue; const n = Math.max(1, Math.round((s1 - s0) / 1.5)), T = (s, o) => { const p = pointAt(e, s, sd * (hw + o), {}); return [p.x, p.y, p.z]; }; const W = LEBAR + LANDAI; let L = [T(s0, 0), T(s0, 0.22), T(s0, LEBAR), T(s0, W)], A = L, sa = s0;
    for (let i = 1; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, M = [T(s, 0), T(s, 0.22), T(s, LEBAR), T(s, W)], dk = i % 2; kanstin(g, L[0], M[0], L[1], M[1], dk); if (!kasar || i % 4 === 0 || i === n) { const jg = warnaKanstin(M[0][0], M[0][2])?.[2]; g.s('ubin', jg ? (kasar ? 0xe6b48c : dk ? 0xe08a4c : 0xf0ece0) : kasar ? 0xd8beae : dk ? 0xd8b9a8 : 0xd8c2b4, 0.85); muka(g, naik(A[1], h), naik(M[1], h), naik(M[2], h), naik(A[2], h), [0, 1, 0], [0, (kasar ? sa : s - 1.5) / 3, 0.8, s / 3]); landai(g, A[2], M[2], M[3], A[3]); A = M; sa = s; } L = M; }
    for (const [ada, s, a] of [[t0, s0, -1], [t1, s1, 1]]) if (ada) { const z = Math.max(0.05, Math.min(e.len - 0.05, s + a * RAM)), A0 = T(s, 0), A1 = T(s, LEBAR), Z0 = T(z, 0), Z1 = T(z, LEBAR); g.s('ubin', 0xd8beae, 0.85); muka(g, naik(A0, h), naik(A1, h), naik(Z1, -0.03), naik(Z0, -0.03), [0, 1, 0], [0, 0, 0.87, 0.3]);
      g.s('concrete', 0xc9c5b9, 0.9); for (const [p, q, d] of [[A0, Z0, -1], [A1, Z1, 1]]) { const n = [(A1[0] - A0[0]) * d, 0, (A1[2] - A0[2]) * d]; muka(g, naik(p, -0.14), naik(q, -0.14), naik(q, -0.03), naik(p, h), n); } } } tambah(g); }
  const G = new Map(); for (const p of pojok) { const k = Math.floor(p.J[0] / 200) + ',' + Math.floor(p.J[2] / 200); if (!G.has(k)) G.set(k, new Geo()); const g = G.get(k), K = p.K, dl = K.map((q, i) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)]; let nx = -(b[2] - a[2]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (p.J[0] - q[0]) + nz * (p.J[2] - q[2]) < 0) { nx = -nx; nz = -nz; } return [q[0] + nx * 0.22, q[1], q[2] + nz * 0.22]; });
    { const mm = (a, b, t) => a + (b - a) * t; dl[0] = [mm(K[0][0], p.B1[0], 0.22 / LEBAR), K[0][1], mm(K[0][2], p.B1[2], 0.22 / LEBAR)]; const z = K.length - 1; dl[z] = [mm(K[z][0], p.B2[0], 0.22 / LEBAR), K[z][1], mm(K[z][2], p.B2[2], 0.22 / LEBAR)]; }
    let s = 0, dk = 0; for (let i = 0; i < K.length - 1; i++) { kanstin(g, K[i], K[i + 1], dl[i], dl[i + 1], dk); s += Math.hypot(K[i + 1][0] - K[i][0], K[i + 1][2] - K[i][2]); if (s > 1.1) { s = 0; dk ^= 1; } }
    g.s('ubin', warnaKanstin(p.J[0], p.J[2])?.[2] ? 0xecc8a8 : 0xd8beae, 0.85); const c = Math.cos(p.th), sn = Math.sin(p.th), R = [...dl, p.B2, p.J, p.B1], uv = (q) => [(-q[0] * sn + q[2] * c) / 3, (q[0] * c + q[2] * sn) / 3], F = R.map((q) => { const [a, b] = uv(q); return g.v(q[0], q[1] + h, q[2], 0, 1, 0, a, b); }), jn = R.length - 2; for (let i = 0; i < R.length; i++) { const j = (i + 1) % R.length; if (i !== jn && j !== jn) g.tri(F[jn], F[i], F[j]); }
    landai(g, p.B1, p.J, p.J2, p.C1); landai(g, p.J, p.B2, p.C2, p.J2);
  } for (const g of G.values()) tambah(g);
  // taman tengah: kanstin jingga-putih mengelilingi tanah berumput, ujungnya membulat
  for (const { e, s0, s1 } of medanKD()) {
    const g = new Geo(), n = Math.round((s1 - s0) / 1.2), T = (s, o) => { const p = pointAt(e, s, o, {}); return [p.x, p.y, p.z]; }, lb = (s) => { const d = Math.min(s - s0, s1 - s); return d >= WM ? WM : Math.sqrt(Math.max(0.0004, WM * WM - (WM - d) * (WM - d))); }, S = [s0, s0 + 0.12, s0 + 0.32]; for (let i = 1; i < n; i++) S.push(s0 + (s1 - s0) * i / n); S.push(s1 - 0.32, s1 - 0.12, s1);
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1], dk = i % 2; for (const sd of [-1, 1]) kanstin(g, T(a, sd * lb(a)), T(b, sd * lb(b)), T(a, sd * Math.max(0, lb(a) - 0.16)), T(b, sd * Math.max(0, lb(b) - 0.16)), dk); const k = (s) => Math.max(0, lb(s) - 0.15); g.s('hutan', 0x86ac50, 0.95); muka(g, naik(T(a, -k(a)), h + 0.03), naik(T(b, -k(b)), h + 0.03), naik(T(b, k(b)), h + 0.03), naik(T(a, k(a)), h + 0.03), [0, 1, 0], [0, a / 2, 0.5, b / 2]); } tambah(g);
  }
}
