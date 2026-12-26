// Rincian sepeda: tulisan cat, rem, kabel, botol, spakbor. Semua koordinat meter, depan = +z, kiri = +x.
import * as THREE from 'three';
import { HURUF } from './huruf.js';
const A = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => A(a, b, -1), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, mid = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const lurus = (pts, n) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal').getPoints(n).map((v) => [v.x, v.y, v.z]);
export const kabel = (g, pts, r = 0.0024, n = 14) => g.path(lurus(pts, n), r, 6, false);
export const lebar = (f, t) => { let w = 0; for (const h of t) w += (HURUF[f][h]?.[0] ?? 300) / 1000; return w; };
// taruh(x, y) -> [titik, normal]; x sepanjang baris, y 0..1 tinggi huruf
function cetak(g, f, t, taruh) { let x = -lebar(f, t) / 2; for (const h of t) { const G = HURUF[f][h]; if (!G) continue; const [w, V, I] = G, o = []; for (let i = 0; i < V.length; i += 2) { const [p, n] = taruh(x + V[i] / 1000, V[i + 1] / 1000 - 0.5); o.push(g.v(...p, ...n, 0, 0)); } for (let i = 0; i < I.length; i += 3) g.tri(o[I[i]], o[I[i + 1]], o[I[i + 2]]); x += w / 1000; } }
// membungkus pipa bb -> depan di kedua sisi; rx, ry jari-jari pipa (lonjong), c letak 0..1, h tinggi huruf
export function tulisPipa(g, f, t, bb, dpn, rx, ry, c, h, maks = 0.7) {
  const d = unit(sub(dpn, bb)), up = d[2] > 0 ? [0, d[2], -d[1]] : [0, -d[2], d[1]], L = len(sub(dpn, bb)), k = Math.min(1, L * maks / (lebar(f, t) * h)), m = mid(bb, dpn, c);
  for (const s of [-1, 1]) cetak(g, f, t, (x, y) => { const q = y * h * k / ry, cs = Math.cos(q), sn = Math.sin(q), a = -s * x * h * k; return [[m[0] + s * rx * cs, m[1] + d[1] * a + up[1] * ry * sn, m[2] + d[2] * a + up[2] * ry * sn], [s * cs, up[1] * sn, up[2] * sn]]; });
}
// melingkar di pelek / dinding ban, dua sisi. r jari-jari tengah huruf, X jarak dari bidang roda, a sudut
export function tulisRoda(g, f, t, r, X, a, h) { for (const s of [-1, 1]) cetak(g, f, t, (x, y) => { const q = a - s * x * h / r, R = r + y * h; return [[s * X, R * Math.cos(q), R * Math.sin(q)], [s, 0, 0]]; }); }
// kaliper rem pelek: c poros di jembatan, dn arah ke as, lu arah menjauhi garpu/seatstay
export function kaliper(g, bahan, perak, c, dn, lu, tw, hw, jangkau) {
  const p = A(c, lu, 0.012), Q = (x, d, o = 0) => [x, p[1] + dn[1] * d + lu[1] * o, p[2] + dn[2] * d + lu[2] * o]; bahan(g);
  g.path(lurus([Q(-0.012, -0.012, 0.002), Q(0.006, -0.006, 0.003), Q(tw / 2 + 0.012, 0.012, 0.003), Q(tw / 2 + 0.015, 0.034), Q(hw + 0.012, jangkau, -0.001)], 9), Array.from({ length: 10 }, (_, i) => 0.0068 - 0.0002 * i), 7);
  g.path(lurus([Q(0.02, -0.018, -0.003), Q(-0.006, -0.008, -0.004), Q(-tw / 2 - 0.012, 0.012, -0.003), Q(-tw / 2 - 0.015, 0.034), Q(-hw - 0.012, jangkau, -0.001)], 9), Array.from({ length: 10 }, (_, i) => 0.0068 - 0.0002 * i), 7);
  g.path([Q(0.02, -0.018, -0.003), Q(0.03, -0.026, 0)], 0.005, 6); perak(g).cyl(Q(0, 0, -0.012), Q(0, 0, 0.011), 0.0048, 0.0048, 8).cyl(Q(0.026, -0.024, -0.004), Q(0.026, -0.024, 0.007), 0.0036, 0.0036, 6);
  const tg = [0, dn[2], -dn[1]]; for (const s of [-1, 1]) { const w = Q(s * (hw + 0.0065), jangkau); g.s('white', 0x16171a, 0.8).path([A(w, tg, -0.024), w, A(w, tg, 0.024)], [0.0044, 0.0052, 0.0044], 6); perak(g).cyl(Q(s * (hw + 0.006), jangkau), Q(s * (hw + 0.021), jangkau), 0.0034, 0.0034, 6); }
}
// rem V: lengan tegak dari dudukan di bawah pelek
export function remV(g, bahan, perak, R, tw, hw, pusat, sudut, lu) {
  const dr = [0, Math.sin(sudut), Math.cos(sudut)], tg = [0, dr[2] * lu, -dr[1] * lu], P = (x, r, o = 0.014) => A(A([pusat[0] + x, pusat[1], pusat[2]], dr, r), tg, o), rp = R - tw - 0.006; bahan(g);
  for (const s of [-1, 1]) { g.path([P(s * 0.036, rp - 0.026), P(s * (hw + 0.017), rp), P(s * (tw / 2 + 0.013), rp + tw * 0.6), P(s * (tw / 2 + 0.011), R + 0.018)], [0.0072, 0.0062, 0.005, 0.0045], 7); }
  for (const s of [-1, 1]) { const w = P(s * (hw + 0.0065), rp, 0.006); g.s('white', 0x16171a, 0.8).path([A(w, tg, -0.03), w, A(w, tg, 0.03)], [0.0045, 0.0055, 0.0045], 6); perak(g).cyl(w, P(s * (hw + 0.022), rp, 0.006), 0.0036, 0.0036, 6).cyl(P(s * 0.036, rp - 0.026, 0.004), P(s * 0.036, rp - 0.026, 0.022), 0.005, 0.005, 8); }
  perak(g).cyl(P(-(tw / 2 + 0.011), R + 0.017), P(tw / 2 + 0.011, R + 0.017), 0.0012, 0.0012, 4, false).path(lurus([P(tw / 2 + 0.011, R + 0.017), P(tw / 2 - 0.002, R + 0.019), P(0.0, R + 0.032), P(-0.004, R + 0.055)], 7), 0.0028, 6);
}
// kaliper cakram: badan dua belah, baut, piston
export function kalCakram(g, bahan, perak, aks, c, putar) { g.push(...c, 0, putar); bahan(g); for (const s of [-1, 1]) g.loft([[-0.03, 0.006, 0.008], [-0.026, 0.0085, 0.015], [-0.008, 0.0095, 0.019], [0.012, 0.0095, 0.019], [0.026, 0.0085, 0.014], [0.031, 0.006, 0.007]].map(([z, w, h]) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.2832; return [s * 0.0105 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * w, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 * h, z]; }))); aks(g).cyl([0.0185, 0, 0.001], [0.0215, 0, 0.001], 0.0095, 0.008, 14); perak(g); for (const z of [-0.022, 0.022]) g.cyl([-0.02, 0.004, z], [0.0215, 0.004, z], 0.0026, 0.0026, 6); g.pop(); }
// badan botol minum: sumbu +y ke arah mulut botol, titik nol di tempat tangan menggenggam (PEG dari alasnya). Terpisah dari tempatnya supaya bisa diambil dan diminum
export const PEG = 0.126, UJUNG_BOTOL = 0.2 - PEG;
export function badanBotol(g, badan, tutup, pita) {
  const p = (L, r, seg) => g.path(L.map(([t]) => [0, t - PEG, 0]), r || L.map((q) => q[1]), seg, false); g.s('white', badan, 0.28); p([[0, 0.0005], [0.0005, 0.0285], [0.004, 0.0345], [0.012, 0.0362], [0.085, 0.0362], [0.093, 0.0325], [0.1, 0.0318], [0.108, 0.0325], [0.115, 0.0362], [0.145, 0.0362], [0.153, 0.034], [0.158, 0.030]], null, 16); g.s('white', pita, 0.35); p([[0.03, 0.03655], [0.07, 0.03655]], null, 16);
  g.s('white', tutup, 0.45); p([[0.155, 0.0335], [0.157, 0.0345], [0.17, 0.0345], [0.176, 0.029], [0.181, 0.014], [0.19, 0.0125], [0.197, 0.0125], [0.1995, 0.009], [0.2, 0.0005]], null, 14); return g;
}
// tempat botol. p alas, d arah sumbu, k arah menuju pipa atau setang
export function tempatBotol(g, p, d, k) {
  const Q = (t, o = 0, x = 0) => [p[0] + x, p[1] + d[1] * t + k[1] * o, p[2] + d[2] * t + k[2] * o];
  g.s('white', 0x18191c, 0.4, 0.1); for (const s of [-1, 1]) g.path(lurus([Q(-0.004, 0.036, s * 0.004), Q(-0.006, 0.0, s * 0.012), Q(-0.002, -0.028, s * 0.016), Q(0.03, -0.022, s * 0.031), Q(0.075, 0.006, s * 0.0385), Q(0.108, 0.02, s * 0.031), Q(0.118, 0.038, s * 0.01)], 18), 0.0027, 6); g.path([Q(-0.006, 0.04), Q(0.06, 0.0405), Q(0.12, 0.04)], [0.0045, 0.004, 0.0045], 6); for (const t of [0.022, 0.092]) g.cyl(Q(t, 0.038), Q(t, 0.06), 0.0042, 0.0042, 8); g.path(lurus([Q(-0.002, -0.028, -0.016), Q(-0.003, -0.032, 0), Q(-0.002, -0.028, 0.016)], 6), 0.0027, 6); g.path(lurus([Q(0.108, 0.02, -0.031), Q(0.106, -0.018, -0.032), Q(0.105, -0.037, 0), Q(0.106, -0.018, 0.032), Q(0.108, 0.02, 0.031)], 16), 0.0026, 6);
}
// spakbor membulat mengikuti ban, penyangga kawat ke as, karet lumpur di ujung
export function spakbor(g, bahan, perak, c, R, tw, a0, a1, xa, karet = 1) {
  const n = 22, q = R + 0.013, hw = tw / 2 + 0.0085, K = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return [t * hw, 0.012 * (1 - Math.abs(t) ** 2.4) - 0.004 * Math.abs(t) ** 8]; }), kp = [...K, ...K.slice().reverse().map(([x, y]) => [x * 0.96, y - 0.0016])], W = (a, r, x) => [c[0] + x, c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r];
  bahan(g).loft(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, e = Math.min(1, Math.min(i, n - i) / 1.2 + 0.72); return kp.map(([x, y]) => W(a, q + y, x * e)); }));
  perak(g); for (const a of [a1 - 0.18, a1 - 0.75]) { for (const s of [-1, 1]) g.cyl([c[0] + s * xa, c[1], c[2]], W(a, q + 0.002, s * hw), 0.0021, 0.0021, 5, false); g.path([-1, -0.4, 0.4, 1].map((t) => W(a, q + 0.0135 - Math.abs(t) * 0.009, t * hw)), 0.0021, 5); }
  if (karet) { // karet lumpur: pangkalnya menjepit ujung spakbor, lalu melebar dan menjuntai
    const N = [0, Math.sin(a1), Math.cos(a1)], T = [0, Math.cos(a1), -Math.sin(a1)], K2 = [-1, -0.7, -0.35, 0, 0.35, 0.7, 1]; g.s('white', 0x141416, 0.85).loft([[-0.02, 0.86, 1], [-0.004, 0.86, 0.95], [0.024, 0.98, 0.6], [0.06, 1.08, 0.3], [0.076, 1.02, 0.22], [0.08, 0.8, 0.2]].map(([t, w, k]) => { const P = (x, d) => { const h = q + 0.0125 * k * (1 - Math.abs(x) ** 2.4) + 0.0004 + d - 0.0042 * (1 - k); return [c[0] + x * w * hw, c[1] + N[1] * h + T[1] * t, c[2] + N[2] * h + T[2] * t]; }; return [...K2.map((x) => P(x, 0.0014)), ...K2.slice().reverse().map((x) => P(x, -0.001))]; }));
    perak(g); for (const x of [-0.5, 0.5]) { const h = q + 0.0125 * (1 - 0.5 ** 2.4) + 0.0018; g.ball(c[0] + x * hw, c[1] + N[1] * h - T[1] * 0.012, c[2] + N[2] * h - T[2] * 0.012, 0.0032, 0.0032, 0.0032, 7, 5); } }
}
