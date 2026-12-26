// Bentuk wajah dan badan pilihan pemain. Datanya dari tools/karakter/bentuk.py: geseran titik wajah untuk tiap pengatur, dan geseran tiap lapis pakaian untuk berat/otot.
// Baju, celana, sepatu, dan jam punya geseran sendiri yang sudah dicocokkan dengan kulit di bawahnya, jadi tidak ditembus badan.
import { BSN } from './busana.js';
import * as THREE from 'three';
import { bin } from '../core/unduh.js';
import { clamp } from '../core/util.js';
// urutan huruf di isian "wjh" (jangan diubah, hanya boleh ditambah di belakang): a = -10, k = 0, u = +10
export const WAJAH = ['tembam', 'pipi', 'rahang', 'dagu', 'maju', 'mbesar', 'mjarak', 'mmiring', 'mbuka', 'atinggi', 'asudut', 'hlebar', 'hpanjang', 'hmancung', 'hbatang', 'hujung', 'blebar', 'btebal', 'bsudut', 'btinggi'];
export const MUKA = ['asli', 'bulat', 'lonjong', 'kotak', 'panjang', 'lancip', 'wajik'], BADAN = ['berat', 'otot', 'tinggi'];
const NOL = 'k'.repeat(WAJAH.length), NB = 'kkk', KUAT = { m: 0.8, gemuk: 1.5, kurus: 1.1, otot: 1.3, lembek: 1 }, TG = 0.055;
export const baca = (t, n) => Array.from({ length: n }, (_, i) => { const c = (t || '').charCodeAt(i) - 107; return c >= -10 && c <= 10 ? c : 0; }), tulisB = (L) => L.map((v) => String.fromCharCode(107 + clamp(Math.round(v), -10, 10))).join('');
const kunci = (s) => { const w = tulisB(baca(s.wjh, WAJAH.length)), b = tulisB(baca(s.bdn, 3)), m = MUKA.includes(s.muka) ? s.muka : 'asli'; return w === NOL && b === NB && m === 'asli' ? '' : w + m + b; };
export const adaBentuk = (s) => !!kunci(s);
const DT = {}, jd = {};
export const muatBentuk = (id) => (jd[id] ||= Promise.all([fetch(`./char/bentuk_${id}.json`).then((r) => r.json()), bin(`./char/bentuk_${id}.bin`)]).then(([j, b]) => (DT[id] = { ...j, b, bdn: j.b })).catch((e) => { delete jd[id]; throw e; }));
const BB = {}, jb = {}, muatBadan = (id) => (jb[id] ||= bin(`./char/badan_${id}.bin`).then((b) => (BB[id] = b)).catch((e) => { delete jb[id]; throw e; }));
export const siapBentuk = (s) => { if (!adaBentuk(s)) return null; const id = s.karakter || 'pria', [a, b] = baca(s.bdn, 2); return Promise.all([muatBentuk(id), a || b ? muatBadan(id) : 0]); };
// ---- yang menempel di kepala (rambut, kerudung, tali helm, kacamata) ikut titik kepala terdekat; petanya dihitung sekali ----
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, EK = /^(rambut_|kerudung|tali|kacamata|topi)/;
function peta(C, g) {
  const S = (g.userData.bt ||= {}); if (S.hb) return S; const P = g.attributes.position.array, N = P.length / 3;
    const H = C.geo.kepala.attributes.position.array, HN = H.length / 3, h = (S.hi = new Uint16Array(N * 3)), hw = (S.hw = new Float32Array(N * 3)), hb = (S.hb = new Float32Array(N)), pt = new Map(), u = 0.02; for (let i = 0; i < HN; i++) { const k = `${Math.floor(H[i * 3] / u)},${Math.floor(H[i * 3 + 1] / u)},${Math.floor(H[i * 3 + 2] / u)}`; (pt.get(k) || pt.set(k, []).get(k)).push(i); }
    for (let v = 0; v < N; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], a = Math.floor(x / u), b = Math.floor(y / u), c = Math.floor(z / u); let D3 = [1, 1, 1], J = [0, 0, 0]; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) for (const i of pt.get(`${a + p},${b + q},${c + r}`) || []) { const d = Math.hypot(H[i * 3] - x, H[i * 3 + 1] - y, H[i * 3 + 2] - z); if (d < D3[2]) { if (d < D3[0]) { D3 = [d, D3[0], D3[1]]; J = [i, J[0], J[1]]; } else if (d < D3[1]) { D3 = [D3[0], d, D3[1]]; J = [J[0], i, J[1]]; } else { D3[2] = d; J[2] = i; } } } hb[v] = D3[0] < 1 ? 1 - sm(0.014, 0.042, D3[0]) : 0; let t = 0; const w = D3.map((d) => 1 / (d * d + 4e-6)); w.forEach((q) => { t += q; }); for (let k = 0; k < 3; k++) { h[v * 3 + k] = J[k]; hw[v * 3 + k] = w[k] / t; } }
  return S;
}
// arah permukaan mengikuti bentuk baru: selisih normal segitiga lama dan baru ditambahkan ke normal aslinya, jadi jahitan tetap halus
function rekat(g) { const u = g.userData; if (u.rk) return u.rk; const P = g.attributes.position.array, N = P.length / 3, M = new Map(), r = new Uint32Array(N); let n = 0; for (let i = 0; i < N; i++) { const k = `${Math.round(P[i * 3] * 2e4)},${Math.round(P[i * 3 + 1] * 2e4)},${Math.round(P[i * 3 + 2] * 2e4)}`; let q = M.get(k); if (q === undefined) M.set(k, (q = n++)); r[i] = q; } return (u.rk = { r, n, N0: normal(P, g.index.array, r, n) }); }
function normal(P, I, r, n) { const O = new Float32Array(n * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], u = P[c] - P[a], v = P[c + 1] - P[a + 1], w = P[c + 2] - P[a + 2], nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u; for (let k = 0; k < 3; k++) { const q = r[I[t + k]] * 3; O[q] += nx; O[q + 1] += ny; O[q + 2] += nz; } } for (let i = 0; i < n; i++) { const l = Math.hypot(O[i * 3], O[i * 3 + 1], O[i * 3 + 2]) || 1; O[i * 3] /= l; O[i * 3 + 1] /= l; O[i * 3 + 2] /= l; } return O; }
function geser(g, dD) { // geometri baru dengan titik digeser; sisanya dipakai bersama
  const A = g.attributes, P0 = A.position.array, N = P0.length / 3, P = new Float32Array(P0), q = new THREE.BufferGeometry(); for (const k in A) if (k !== 'position' && k !== 'normal') q.setAttribute(k, A[k]); q.setIndex(g.index); for (let i = 0; i < N * 3; i++) P[i] += dD[i];
  const { r, n, N0 } = rekat(g), N1 = normal(P, g.index.array, r, n), nl = A.normal, O = new Int8Array(N * 4); for (let i = 0; i < N; i++) { const j = r[i] * 3; let x = nl.getX(i) + N1[j] - N0[j], y = nl.getY(i) + N1[j + 1] - N0[j + 1], z = nl.getZ(i) + N1[j + 2] - N0[j + 2]; const l = 127 / (Math.hypot(x, y, z) || 1); O[i * 4] = x * l; O[i * 4 + 1] = y * l; O[i * 4 + 2] = z * l; }
  q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(O, 4, true)); q.computeBoundingSphere(); return q;
}
// ---- tubuh turunan ---- C dasar + pilihan pemain -> data karakter baru (sendi, geometri). Dipakai bersama kalau pilihannya sama
const JD = new Map();
export function tubuh(C, s) {
  const k0 = kunci(s), D = DT[C.id]; if (!k0 || !D) return C; const k = C.id + k0; let T = JD.get(k); if (T) { JD.delete(k); JD.set(k, T); return T; }
  const w = baca(s.wjh, WAJAH.length), [be, ot, tg] = baca(s.bdn, 3), S = [], B = []; WAJAH.forEach((n, i) => { if (w[i]) S.push([n + (w[i] < 0 ? '-' : '+'), Math.abs(w[i]) / 10]); }); if (s.muka && s.muka !== 'asli' && MUKA.includes(s.muka)) S.push(['m_' + s.muka, KUAT.m]);
  if (be) B.push([be > 0 ? 'gemuk' : 'kurus', Math.abs(be) / 10]); if (ot) B.push([ot > 0 ? 'otot' : 'lembek', Math.abs(ot) / 10]); for (const q of B) q[1] *= KUAT[q[0]]; if (B.length > 1 && be > 0 && ot > 0) { const z = Math.min(1, 1.95 / (B[0][1] + B[1][1])); B[0][1] *= z; B[1][1] *= z; } /* gemuk sekaligus berotot: jumlahnya dibatasi supaya pakaian tetap menutup */ for (const [n, a] of B) S.push(['b_' + n, a]);
  // geseran titik kepala, mata, bulu mata
  const [nk, nm, nb] = D.n, H = new Float32Array((nk + nm + nb) * 3); for (const [n, a] of S) { const [oi, od, c, sk] = D.set[n], ix = new Uint16Array(D.b, oi, c), d = new Int8Array(D.b, od, c * 3); for (let i = 0; i < c; i++) { const j = ix[i] * 3; H[j] += d[i * 3] * sk * a; H[j + 1] += d[i * 3 + 1] * sk * a; H[j + 2] += d[i * 3 + 2] * sk * a; } }
  // sendi ikut badan
  const J = {}, bb = BB[C.id], nama = [...C.tulang, ...['L', 'R'].flatMap((e) => [1, 2, 3, 4, 5].map((i) => `ujung${i}.${e}`))]; for (const [n, a] of B) { const jj = D.j[n]; nama.forEach((b, i) => { const v = (J[b] ||= [0, 0, 0]); for (let c = 0; c < 3; c++) v[c] += jj[i * 3 + c] * 1e-4 * a; }); }
  const sc = 1 + tg / 10 * TG, R = {}; for (const [b, v] of Object.entries(C.R)) { const j = J[b]; R[b] = new THREE.Vector3(v.x + (j ? j[0] : 0), v.y + (j ? j[1] : 0), v.z + (j ? j[2] : 0)).multiplyScalar(sc); }
  { const M = C.geo.mata.attributes.position, c = { '.L': [0, 0, 0, 0], '.R': [0, 0, 0, 0] }; for (let i = 0; i < nm; i++) { const q = c[M.getX(i) > 0 ? '.L' : '.R'], j = (nk + i) * 3; q[0] += H[j]; q[1] += H[j + 1]; q[2] += H[j + 2]; q[3]++; } for (const e in c) if (c[e][3]) R['orbicularis03' + e].add(new THREE.Vector3(c[e][0], c[e][1], c[e][2]).multiplyScalar(sc / c[e][3])); }
  const wj = J['wrist.L'] || [0, 0, 0], tn = (p) => ({ ...p, c: p.c.map((v, i) => (v + wj[i]) * sc) }), L = new Map(), geo = {}; T = { ...C, dasar: C, kunci: k, skala: sc, R, genggam: C.genggam.map(tn), rem: C.rem.map(tn), lemas: tn(C.lemas), geo, pakai: 0 };
  const bagi = { kepala: [0, nk], mata: [nk, nm], bulu: [nk + nm, nb] }, buat = (n) => {
    const g = C.geo[n], N = g.attributes.position.count; if (bagi[n]) return geser(g, H.subarray(bagi[n][0] * 3, (bagi[n][0] + bagi[n][1]) * 3)); const dD = new Float32Array(N * 3); let ada = 0;
    const X = BSN[C.id], L4 = D.bdn[n] || X?.b[n], bf = D.bdn[n] ? bb : X?.bb, G4 = ['gemuk', 'kurus', 'otot', 'lembek']; if (L4 && bf) { const [c, r] = L4, sb = g.userData.sumber; for (const [nb_, a] of B) { const [o, k] = r[G4.indexOf(nb_)], d = new Int8Array(bf, o, c * 3); for (let v = 0; v < N; v++) { const u = v < c ? v : sb?.[v - c] ?? 0; dD[v * 3] += d[u] * k * a; dD[v * 3 + 1] += d[u + c] * k * a; dD[v * 3 + 2] += d[u + c * 2] * k * a; } } ada = B.length; }
    const m = EK.test(n) ? peta(C, g) : null; if (m && (S.length || B.length)) { for (let v = 0; v < N; v++) { const hb = m.hb[v]; if (!hb) continue; let a = 0, b = 0, c = 0; for (let k = 0; k < 3; k++) { const q = m.hi[v * 3 + k] * 3, u = m.hw[v * 3 + k]; a += H[q] * u; b += H[q + 1] * u; c += H[q + 2] * u; } dD[v * 3] += (a - dD[v * 3]) * hb; dD[v * 3 + 1] += (b - dD[v * 3 + 1]) * hb; dD[v * 3 + 2] += (c - dD[v * 3 + 2]) * hb; } ada = 1; }
    if (!ada) return g; if (n === 'kacamata') { let x = 0, y = 0, z = 0, c = 0; for (let v = 0; v < N; v++) if (m.hb[v] > 0.5 && Math.abs(g.attributes.position.getX(v)) < 0.03) { x += dD[v * 3]; y += dD[v * 3 + 1]; z += dD[v * 3 + 2]; c++; } if (c) for (let v = 0; v < N; v++) { dD[v * 3] = 0; dD[v * 3 + 1] = y / c; dD[v * 3 + 2] = Math.max(0, z / c); } } // kacamata kaku: ikut pangkal hidung
    return geser(g, dD); };
  const pasang = (n) => Object.defineProperty(geo, n, { enumerable: true, configurable: true, get() { let g = L.get(n); const q = C.geo[n]; if (g && g !== q && q.attributes.pl && !g.attributes.pl) { g.dispose(); g = null; } if (!g) L.set(n, (g = buat(n))); return g; }, set(v) { L.set(n, v); } }); for (const n of Object.keys(C.geo)) pasang(n); T.pasang = pasang;
  T.buang = () => { for (const [n, g] of L) if (g !== C.geo[n]) { for (const q of g.userData.rapat?.values() || []) q.dispose(); for (const q of Object.values(g.userData.tekan || {})) q.dispose(); g.dispose(); } L.clear(); }; JD.set(k, T); for (const [q, t] of JD) if (JD.size > 6 && !t.pakai && t !== T) { t.buang(); JD.delete(q); } return T;
}
// pakaian yang baru diunduh juga dikenali oleh tubuh yang sudah dibentuk
export const tambahBagian = (id, L) => { for (const T of JD.values()) if (T.id === id) for (const n of L) T.pasang(n); };
export const pegangTubuh = (C) => { if (C.kunci) C.pakai++; }, lepasTubuh = (C) => { if (C.kunci) C.pakai = Math.max(0, C.pakai - 1); };
