// Tujuh jembatan di atas Sungai Amandit, mengikuti rupa aslinya: Jembatan Antaludin dekat Tugu Dodol dengan deret tiang lengkung keemasan dan gapura di kedua ujungnya,
// rangka baja rendah di Jl. 3 Desember, Loklua, dan Jl. Hasan Basri, serta rangka baja tinggi di Jl. Lingkar, Jl. Getek, dan Jl. Nomura.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { MUTU } from '../gfx/material.js';
import { edges, pointAt, terrainH, nearestRoad } from './map.js';
import { ikutRuas } from './roads.js';
import { airSB } from './sumbar.js';
import { rng } from '../core/util.js';
import { T } from './props.js';
const PI = Math.PI, EMAS = 0xb4722c, EMAS2 = 0xcf9a58, HITAM = 0x25272b, KUNING = 0xe6a136, BAJA = [0x8f908d, 0x858683, 0x999894], JINGGA = 0xd8943c;
// jembatan yang mana: dicari dari letaknya
const DEKAT = [['antaludin', -98, 62], ['poni', -717, -366], ['poni', 177, 394], ['lingkar', 1547, 670], ['poni', 2534, 2347], ['getek', -1762, -1494], ['nomura', 1198, 491]];
export const jenisJembatan = (e) => { const m = pointAt(e, e.len / 2, 0, {}); let b = 'poni', d = 1e9; for (const [j, x, z] of DEKAT) { const q = Math.hypot(m.x - x, m.z - z); if (q < d) { d = q; b = j; } } return b; };
const kur = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sil = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, tam = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// balok lurus dari a ke b: w = lebar searah lat, h = tebal tegak lurus lat
function balok(g, a, b, w, h, lat, tutup = false) {
  const d = nor(kur(b, a)); let s = tam(lat, d, -(lat[0] * d[0] + lat[1] * d[1] + lat[2] * d[2])); s = nor(s); const u = sil(s, d), L = Math.hypot(...kur(b, a)), C = (p, i, j) => tam(tam(p, s, i * w / 2), u, j * h / 2);
  for (const [i, j, k, l, t] of [[1, -1, 1, 1, h], [1, 1, -1, 1, w], [-1, 1, -1, -1, h], [-1, -1, 1, -1, w]]) g.quad(C(a, i, j), C(b, i, j), C(b, k, l), C(a, k, l), [0, 0, L / 2, t / 2]);
  if (tutup) { g.quad(C(a, -1, -1), C(a, 1, -1), C(a, 1, 1), C(a, -1, 1)); g.quad(C(b, 1, -1), C(b, -1, -1), C(b, -1, 1), C(b, 1, 1)); }
}
// baja berpenampang H: dua pelat sejajar bidang rangka dan badannya di tengah
function bajaH(g, a, b, w, d, lat) { if (MUTU.hemat) return balok(g, a, b, d, w, lat); for (const s of [-1, 1]) balok(g, tam(a, lat, s * d / 2), tam(b, lat, s * d / 2), 0.022, w, lat); balok(g, a, b, d, 0.022, lat); }
// dua batang tipis yang disatukan pelat-pelat pendek, seperti tangga
function bajaTangga(g, a, b, w, d, lat) { if (MUTU.hemat) return balok(g, a, b, d * 0.8, w, lat); const k = nor(kur(b, a)), u = sil(nor(lat), k), L = Math.hypot(...kur(b, a)); for (const s of [-1, 1]) balok(g, tam(a, u, s * (w / 2 - 0.02)), tam(b, u, s * (w / 2 - 0.02)), d, 0.04, lat); const n = Math.max(2, Math.round(L / 0.62)); for (let i = 1; i < n; i++) { const c = tam(a, k, L * i / n); for (const s of [-1, 1]) balok(g, tam(tam(c, k, -0.06), lat, s * d / 2), tam(tam(c, k, 0.06), lat, s * d / 2), 0.014, w, lat); } }
// pelat buhul di simpul rangka, lengkap dengan baut
function buhul(g, c, k, lat, w, h, d) { const u = [0, 1, 0]; for (const s of [-1, 1]) { const q = tam(c, lat, s * (d / 2 + 0.012)); balok(g, tam(q, k, -w / 2), tam(q, k, w / 2), 0.024, h, lat, true); if (MUTU.hd) for (let i = 0; i < 5; i++) for (const j of [-0.32, 0.32]) { const b = tam(tam(tam(q, k, (i - 2) * w * 0.2), u, j * h), lat, s * 0.012); g.cyl(b, tam(b, lat, s * 0.02), 0.019, 0.019, 6); } } }
// kerb belang: potongan n meter bergantian warna
function belang(Q, g, o, w, h, L0, L1, n, c, sisi) { const m = Math.max(1, Math.round((L1 - L0) / n)); for (let i = 0; i < m; i++) { const a = L0 + (L1 - L0) * i / m, b = L0 + (L1 - L0) * (i + 1) / m; g.s('concrete', c[i % 2], 0.75); const R = (s) => [[o, -0.05], [o + 0.03, h], [o + w, h], [o + w, -0.3]].map(([x, y]) => Q(s, x * sisi, y)), A = R(a), B = R(b); for (let k = 0; k < 3; k++) { const q = [A[k], B[k], B[k + 1], A[k + 1]]; sisi > 0 ? g.quad(q[3], q[2], q[1], q[0]) : g.quad(...q); } if (!i) sisi > 0 ? g.quad(A[0], A[1], A[2], A[3]) : g.quad(A[3], A[2], A[1], A[0]); if (i === m - 1) sisi > 0 ? g.quad(B[3], B[2], B[1], B[0]) : g.quad(B[0], B[1], B[2], B[3]); } }
// air di bawah jembatan: [s awal, s akhir]
const rentangAir = (e) => { let a = 1e9, b = -1; for (let s = 0; s <= e.len; s += 0.5) { const p = pointAt(e, s, 0, {}); if (airSB(p.x, p.z) > 0) { a = Math.min(a, s); b = Math.max(b, s); } } return [a, b]; };
function alas(Q, g, e, hw, tg) { // pelat lantai, gelagar memanjang, dan kepala jembatan di kedua ujung
  const n = Math.max(2, Math.round(e.len / 3)), S = Array.from({ length: n + 1 }, (_, i) => e.len * i / n); g.s('concrete', 0xb9b5aa, 0.88); g.loft(S.map((s) => [[hw, -0.02], [hw, -0.28], [-hw, -0.28], [-hw, -0.02]].map(([o, y]) => Q(s, o, y))), { close: false });
  for (const o of tg ? [-hw * 0.72, -hw * 0.24, hw * 0.24, hw * 0.72] : [-hw * 0.5, 0, hw * 0.5]) { g.s('white', 0x6f6a62, 0.7, 0.2); const t = tg || 0.55; g.loft(S.map((s) => [[o + 0.16, -0.28], [o + 0.16, -0.28 - t], [o - 0.16, -0.28 - t], [o - 0.16, -0.28]].map(([x, y]) => Q(s, x, y))), { close: false }); }
  for (const s of [0, e.len]) { const p = pointAt(e, s, 0, {}), d = s ? -1 : 1; g.push(p.x, p.y, p.z, Math.atan2(p.tx * d, p.tz * d)); g.s('concrete', 0xb4afa2, 0.9).box(0, -7.5, 0.5, hw * 2 + 0.7, 7.3, 1.5, 3, 'tfblr'); for (const a of [-1, 1]) g.box(a * (hw + 0.25), -7.5, 2.1, 0.35, 6.9, 2.4, 3, 'tfblr'); g.pop(); }
}
// ---- Jembatan Antaludin ----
const tianganTepi = (e) => ({ s0: 3.1, s1: e.len - 3.1 });
function antaludin(Q, K, g, e) {
  const hw = e.t.hw, { s0, s1 } = tianganTepi(e), L = s1 - s0, hd = !MUTU.hemat; alas(Q, g, e, hw + 0.5, 0.95);
  { const [a, b] = rentangAir(e); if (b > 0) for (const s of [a - 2.4, b + 2.4]) { const p = pointAt(e, s, 0, {}), y = terrainH(p.x, p.z) - p.y; g.push(p.x, p.y, p.z, Math.atan2(p.tx, p.tz)); g.s('concrete', 0xb4afa4, 0.9).box(0, -2.15, 0, hw * 2 + 0.3, 0.9, 1.3, 2); for (const o of [-2.7, 2.7]) g.cyl([o, y - 2, 0], [o, -2.1, 0], 0.55, 0.5, 14, false, 3, 4); g.pop(); } }
  for (const sd of [-1, 1]) {
    belang(Q, g, hw - 0.02, 0.36, 0.2, s0 - 0.2, s1 + 0.2, 0.6, [HITAM, KUNING], sd);
    // tiang-tiang besi cor hitam
    const np = Math.round(L / 1.95), o = hw + 0.17; for (let i = 0; i <= np; i++) { const s = s0 + 0.15 + (L - 0.3) * i / np; K(s, () => { const x = (v) => -sd * (o + v); g.s('white', 0x2b2d31, 0.55, 0.2); g.loft([[0.15, 0, 0.12, 0.085], [0.5, 0.0, 0.115, 0.08], [0.86, 0.035, 0.11, 0.08], [1.0, 0.06, 0.09, 0.075], [1.05, 0.07, 0.05, 0.06]].map(([y, c, a, b]) => { const r = [[c - a, b], [c + a, b], [c + a, -b], [c - a, -b]].map(([u, v]) => [x(u), y, v]); return sd > 0 ? r : r.reverse(); }), { capA: false }); }); }
    // pipa sandaran: tiga menembus tiang hitam, satu di atasnya
    const nr = Math.round(L / 2), garis = (off, y) => Array.from({ length: nr + 1 }, (_, i) => Q(s0 + L * i / nr, sd * (o + off), y)); for (const [off, y, r] of [[0, 0.4, 0.03], [0, 0.65, 0.03], [0.03, 0.89, 0.03], [0.02, 1.2, 0.034]]) { g.s('white', EMAS, 0.42, 0.45); g.path(garis(off, y), r, hd ? 8 : 5); }
    // tiang lengkung keemasan: naik dari kerb, mengayun ke luar di pucuknya
    const nt = Math.round(L / 3.85); for (let i = 0; i < nt; i++) { const s = s0 + L * (i + 0.5) / nt; K(s, () => { const x = (v) => -sd * (o + v), P = [[0.06, 0.15], [0.015, 0.62], [-0.02, 1.08], [-0.01, 1.5], [0.06, 1.88], [0.2, 2.2], [0.4, 2.47], [0.58, 2.64]], T = P.map(([v, y]) => [x(v), y, 0]); g.s('white', EMAS2, 0.38, 0.45); g.path(T, P.map((_, k) => 0.052 - k * 0.0012), hd ? 10 : 6); g.s('white', 0xe6c090, 0.35, 0.4).ball(T[7][0], T[7][1], 0, 0.045, 0.045, 0.045, 8, 6);
      if (hd) { g.s('white', 0xd9dcde, 0.4, 0.5); for (const [v, y] of [[-0.004, 1.3], [0.03, 1.74], [0.15, 2.1], [0.34, 2.4]]) g.cyl([x(v), y - 0.012, 0], [x(v + 0.006), y + 0.012, 0], 0.056, 0.056, 10, false); }
      g.s('white', 0xffd27a, 0.4, 2); g.path(P.slice(1).map(([v, y]) => [x(v - 0.062), y, 0.0]), 0.011, 4, false); }); }
    // lampu: tiang hitam berselubung keemasan di kakinya, kepala lampu seperti gelang pipih
    for (const s of titikLampu(e)) K(s, () => { const x = -sd * (hw - 0.16); g.push(x, 0, 0); g.s('white', 0xc08238, 0.5, 0.25).cyl([0, 0, 0], [0, 0.12, 0], 0.17, 0.15, 6).cyl([0, 0.12, 0], [0, 1.34, 0], 0.125, 0.105, 6).cyl([0, 1.34, 0], [0, 1.4, 0], 0.13, 0.13, 6); g.s('white', 0x1d1f23, 0.5, 0.3).cyl([0, 1.4, 0], [0, 4.7, 0], 0.062, 0.05, 10).cyl([0, 2.95, 0], [0, 3.02, 0], 0.07, 0.07, 10); for (const a of [-1, 1]) g.path([[0, 4.66, 0], [a * 0.06, 4.84, 0], [a * 0.2, 5.04, 0], [a * 0.27, 5.24, 0], [a * 0.24, 5.4, 0]], 0.03, 7); g.push(0, 5.43, 0, 0, 0, sd * 0.1); g.s('white', 0xa9adb0, 0.4, 0.5).ball(0, 0, 0, 0.4, 0.07, 0.19, 18, 8); g.s('white', 0xfff0cc, 0.3, 2).ball(0, -0.05, 0, 0.27, 0.035, 0.13, 14, 6); g.pop(); g.pop(); });
  }
  for (const s of [0, e.len]) gapura(g, e, s);
}
const titikLampu = (e) => { const n = 4; return Array.from({ length: n }, (_, i) => 6.5 + (e.len - 13) * i / (n - 1)); };
const ujung = (e, s) => { const p = pointAt(e, s, 0, {}), d = s ? 1 : -1; return { x: p.x + p.tx * d * 0.7, y: p.y, z: p.z + p.tz * d * 0.7, yaw: Math.atan2(p.tx * d, p.tz * d) }; }; // +z menghadap ke luar jembatan
export const GAPURA = { a: 5.25, w: 0.88, t: 7.5, b0: 5.85, b1: 7.05, ar: [-2.6, 2.6, 7.1, 7.8], lt: [-4.45, 0.55, 6.1, 6.76] };
function gapura(g, e, s) { // tiang dan balok berlapis panel abu-abu muda
  const q = ujung(e, s), G = GAPURA, w = G.w; g.push(q.x, q.y, q.z, q.yaw); const PNL = 0xd3d6da, NAT = 0x6b7075;
  for (const a of [-1, 1]) { const x = a * G.a; g.s('ubin', 0x1f2124, 0.35).box(x, -0.7, 0, w + 0.06, 1.75, w + 0.06, 1.2, 'fblrt'); g.s('white', PNL, 0.34, 0.25).box(x, 1.05, 0, w, G.t - 1.05, w, 0, 'fblrt'); g.s('white', NAT, 0.6); for (let y = 2.2; y < G.t - 0.2; y += 1.14) g.box(x, y, 0, w + 0.008, 0.016, w + 0.008, 0, 'fblr'); g.s('white', 0x2c2e32, 0.5).box(x + a * 0.1, G.t, 0.1, 0.05, 0.28, 0.05).box(x + a * 0.1, G.t + 0.2, 0.24, 0.34, 0.22, 0.14); g.s('white', 0xfff2d4, 0.3, 2).box(x + a * 0.1, G.t + 0.23, 0.312, 0.28, 0.16, 0.01, 0, 'f'); }
  const p = (G.a + w / 2 + 0.55) * 2; g.s('white', PNL, 0.34, 0.25).box(0, G.b0, 0, p, G.b1 - G.b0, w - 0.1); g.s('white', NAT, 0.6); for (let x = -p / 2 + 1.1; x < p / 2 - 0.4; x += 1.12) g.box(x, G.b0 - 0.003, 0, 0.016, G.b1 - G.b0 + 0.006, w - 0.092, 0, 'fbtu');
  { const [x0, x1, y0, y1] = G.ar; g.s('white', 0x4b4f58, 0.55, 0.2).box(0, y0 - 0.06, 0.24, x1 - x0 + 0.16, y1 - y0 + 0.14, 0.12); g.s('white', 0x33363c, 0.6); for (const x of [x0 + 0.3, 0, x1 - 0.3]) balok(g, [x, y1 - 0.06, 0.16], [x, G.b1, -0.22], 0.05, 0.05, [1, 0, 0]); }
  { const T = [[-0.27, 0.36], [0.27, 0.36], [0.27, -0.16], [0, -0.38], [-0.27, -0.16]], x = 3.75, y = 6.44, z = (w - 0.1) / 2; for (const [k, c, d] of [[1, 0x9aa0a6, 0.02], [0.84, 0xe6e9ec, 0.034]]) { g.s('white', c, 0.4, 0.2); const P = T.map(([a, b]) => [x + a * k, y + b * k, z + d]); for (let i = 0; i < 5; i++) g.tri3([x, y, z + d], P[(i + 1) % 5], P[i]); } } // perisai
  // tembok ujung sandaran berwarna jingga, dengan undakan kecil di depannya
  for (const a of [-1, 1]) { const x = a * (e.t.hw + 0.42); g.s('plaster', JINGGA, 0.75).box(x, -0.3, -2.1, 0.32, 1.28, 2.5, 2, 'fblrt'); g.s('plaster', 0xe4a654, 0.75).box(x, 0.98, -2.1, 0.42, 0.08, 2.6, 0); g.s('plaster', 0xc9822e, 0.8).box(x - a * 0.165, 0.2, -2.1, 0.02, 0.58, 2.0, 2); g.s('plaster', 0xcf8632, 0.8).box(x - a * 0.28, -0.2, -1.5, 0.34, 0.52, 1.2, 2); }
  g.pop();
}
let bhn = null; function tulisan(scene, e) { // huruf timbul di gapura: ucapan selamat datang dalam huruf Arab Melayu dan nama jembatannya
  const P = [], N = [], T = [], I = []; for (const s of [0, e.len]) { const q = ujung(e, s), c = Math.cos(q.yaw), n = Math.sin(q.yaw), V = (x, y, z) => [q.x + c * x + n * z, q.y + y, q.z - n * x + c * z]; for (const [[x0, x1, y0, y1], z, v0, v1] of [[GAPURA.ar, 0.312, 134 / 272, 1], [GAPURA.lt, (GAPURA.w - 0.1) / 2 + 0.022, 34 / 272, 130 / 272]]) { const o = P.length / 3; for (const [x, y, u, v] of [[x0, y0, 0, v0], [x1, y0, 1, v0], [x1, y1, 1, v1], [x0, y1, 0, v1]]) { P.push(...V(x, y, z)); N.push(n, 0, c); T.push(u, v); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  if (!bhn) { const t = new THREE.TextureLoader().load('./tex/antaludin.png'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; bhn = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.25, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); } const m = new THREE.Mesh(g, bhn); m.matrixAutoUpdate = false; m.receiveShadow = true; scene.add(m); ikutRuas(m);
}
// ---- rangka baja ----
const baja = (g, i, k = 0) => g.s('white', k || BAJA[i % 3], 0.52, 0.32);
function poni(Q, K, g, e) { // rangka rendah: batang atas setinggi kepala, tiap simpul satu tiang tegak dan dua batang miring
  const hw = e.t.hw, o = hw + 0.42, N = Math.max(4, Math.round(e.len / 5.8)), p = e.len / N, H = 2.75, B = -0.5, m = pointAt(e, e.len / 2, 0, {}), lat = [m.tz, 0, -m.tx], t = [m.tx, 0, m.tz]; alas(Q, g, e, hw + 0.25);
  for (const sd of [-1, 1]) {
    for (let i = 0; i < N; i++) { const a = i * p, b = a + p, c = a + p / 2; baja(g, i); balok(g, Q(a, sd * o, H), Q(b, sd * o, H), 0.3, 0.2, lat); baja(g, 1, 0x84705f); balok(g, Q(a, sd * o, H + 0.11), Q(b, sd * o, H + 0.11), 0.36, 0.022, lat); baja(g, i + 1); balok(g, Q(a, sd * o, B), Q(b, sd * o, B), 0.28, 0.26, lat); bajaTangga(g, Q(a + 0.1, sd * o, H - 0.1), Q(c - 0.06, sd * o, B), 0.2, 0.17, lat); bajaTangga(g, Q(b - 0.1, sd * o, H - 0.1), Q(c + 0.06, sd * o, B), 0.2, 0.17, lat); }
    for (let i = 0; i <= N; i++) { const s = Math.min(e.len - 0.1, Math.max(0.1, i * p)), u = i === 0 || i === N; baja(g, i + 1); bajaH(g, Q(s, sd * o, B), Q(s, sd * o, H + (u ? 0.12 : 0)), u ? 0.3 : 0.2, 0.24, lat); baja(g, i, 0x7f807c); buhul(g, Q(s, sd * o, H - 0.2), t, lat, u ? 0.5 : 0.72, 0.42, 0.25); }
    for (const [y, c] of [[0.52, 0x8c6f5c], [0.98, 0xa3a9ab]]) { g.s('white', c, 0.5, 0.35); g.path(Array.from({ length: N * 2 + 1 }, (_, i) => Q(e.len * i / (N * 2), sd * (o - 0.17), y)), 0.03, 6); }
    belang(Q, g, hw, 0.24, 0.13, 0, e.len, 3, [0xb5b1a6, 0xaaa69b], sd);
    for (const s of [-0.9, e.len + 0.9]) { const q = s < 0 ? ujung(e, 0) : ujung(e, e.len); g.push(q.x, q.y, q.z, q.yaw); g.s('concrete', 0xaaa598, 0.9).box(sd * (o + 0.05), -0.5, 0.25, 0.5, 1.15, 1.5, 2).box(sd * (o + 0.05), 0.65, 0.25, 0.6, 0.16, 1.6, 2); g.pop(); }
  }
}
function tinggi(Q, K, g, e, { H = 5.5, tr = 0.42, silang = 0, rel = [[0.55, 0x8c6f5c], [1.0, 0x9a9fa1]], trotoar = 0, kerb = [0xb5b1a6, 0xaaa69b], palang = 1, w = 0.28 }) { // rangka tinggi: kendaraan lewat di dalamnya
  const hw = e.t.hw, o = hw + tr, N = Math.max(5, Math.round(e.len / 5.1)), p = e.len / N, B = -0.5, m = pointAt(e, e.len / 2, 0, {}), lat = [m.tz, 0, -m.tx], t = [m.tx, 0, m.tz]; alas(Q, g, e, o - 0.2);
  const A = (i, sd) => Q((i + 0.5) * p, sd * o, H), C = (i, sd) => Q(Math.min(e.len - 0.1, Math.max(0.1, i * p)), sd * o, B);
  for (const sd of [-1, 1]) {
    for (let i = 0; i < N; i++) { baja(g, i); balok(g, C(i, sd), C(i + 1, sd), 0.32, 0.34, lat); if (i < N - 1) { baja(g, i + 1); balok(g, A(i, sd), A(i + 1, sd), 0.34, 0.34, lat); } baja(g, i + 2); bajaH(g, C(i, sd), A(i, sd), w, 0.3, lat); bajaH(g, C(i + 1, sd), A(i, sd), w, 0.3, lat); baja(g, i, 0x82827f); buhul(g, tam(A(i, sd), [0, -1, 0], 0.16), t, lat, 0.8, 0.62, 0.31); }
    rel.forEach(([y, c]) => { g.s('white', c, 0.5, 0.35); g.path(Array.from({ length: N * 2 + 1 }, (_, i) => Q(e.len * i / (N * 2), sd * (o - 0.2), y + (trotoar ? 0.2 : 0))), 0.032, 7); });
    if (trotoar) { const R = (s) => [[hw + 0.28, 0.215], [o - 0.15, 0.215], [o - 0.15, -0.25]].map(([x, y]) => Q(s, x * sd, y)), n = N * 2; g.s('concrete', 0x5c9a82, 0.85); for (let i = 0; i < n; i++) { const a = R(e.len * i / n), b = R(e.len * (i + 1) / n); for (let k = 0; k < 2; k++) { const q = [a[k], b[k], b[k + 1], a[k + 1]]; sd > 0 ? g.quad(q[3], q[2], q[1], q[0], [0, 0, 1, 1]) : g.quad(...q, [0, 0, 1, 1]); } } }
    belang(Q, g, hw, trotoar ? 0.3 : 0.24, 0.215, 0, e.len, 0.75, kerb, sd);
    for (const s of [0, e.len]) { const q = ujung(e, s); g.push(q.x, q.y, q.z, q.yaw); g.s('concrete', trotoar ? 0xe0a63c : 0xaaa598, 0.85).box(sd * (o + 0.1), -0.5, 0.3, 0.45, 1.35, 1.7, 2); if (trotoar) g.s('concrete', 0x2b2d30, 0.85).box(sd * (o + 0.1), 0.2, 0.3, 0.47, 0.3, 1.72, 2); g.pop(); }
  }
  const up = [0, 1, 0]; for (let i = 0; i < N; i++) { const u = i === 0 || i === N - 1, c = silang || 0x858683; g.s('white', c, 0.55, 0.25); if (palang || u) balok(g, tam(A(i, -1), up, 0.02), tam(A(i, 1), up, 0.02), 0.2, u ? 0.34 : 0.16, t); if (i < N - 1) { balok(g, tam(A(i, -1), up, 0.05), tam(A(i + 1, 1), up, 0.05), 0.14, 0.1, t); balok(g, tam(A(i, 1), up, 0.1), tam(A(i + 1, -1), up, 0.1), 0.14, 0.1, t); } }
}
export function jembatanKD(scene, mat, e) {
  const g = new Geo(), Q = (s, o, y) => { const p = pointAt(e, s, o, {}); return [p.x, p.y + y, p.z]; }, K = (s, f) => { const p = pointAt(e, s, 0, {}); g.push(p.x, p.y, p.z, Math.atan2(p.tx, p.tz)); f(); g.pop(); }, j = jenisJembatan(e);
  if (j === 'antaludin') { antaludin(Q, K, g, e); tulisan(scene, e); } else if (j === 'poni') poni(Q, K, g, e); else tinggi(Q, K, g, e, { lingkar: { tr: 1.35, silang: 0x9a3640, trotoar: 1, palang: 0, kerb: [0x2b2d30, 0xe0b040], rel: [[0.5, 0xd4d8d8], [0.95, 0xa04048]] }, getek: { palang: 0, kerb: [0x3a3a38, 0xc8a84a], rel: [[0.55, 0xb49848], [1.0, 0xbaa050]] }, nomura: { H: 4.7, w: 0.24 } }[j]);
  const m = new THREE.Mesh(g.build(), mat); m.castShadow = !MUTU.hemat; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); ikutRuas(m);
}
// penghalang di kedua tepi, tiang gapura, cahaya lampu, dan pohon-pohon besar yang menaungi kedua tepi sungai
export function isiJembatanKD(w, hapusBenda, hapusPadat) {
  { const B = hapusBenda(w, (o) => T[o.t] && airSB(o.x, o.z) > terrainH(o.x, o.z) + 0.3); hapusPadat(w, (h) => h.kind === 'pohon' && B.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < 0.1)); } // pohon yang tumbuh di tengah sungai
  const r = rng(1957); for (const e of edges) { if (!e.t.layang) continue; const j = jenisJembatan(e), A = j === 'antaludin';
    for (let s = 1; s < e.len; s += 3.8) for (const sd of [-1, 1]) { const p = pointAt(e, s, sd * (e.t.hw + (j === 'lingkar' ? 1.1 : 0.15)), {}); w.hit(p.x, p.z, 0.16, 2, Math.atan2(p.tx, p.tz), 1.3, 'pagar'); }
    if (A) for (const s of [0, e.len]) { const q = ujung(e, s), c = Math.cos(q.yaw), n = Math.sin(q.yaw); for (const a of [-GAPURA.a, GAPURA.a]) w.hit(q.x + c * a, q.z - n * a, 0.47, 0.47, q.yaw, 7, 'bangunan'); } if (A) for (const s of titikLampu(e)) for (const sd of [-1, 1]) { const p = pointAt(e, s, sd * (e.t.hw - 0.16), {}); w.lamps.push({ x: p.x, z: p.z, y: p.y + 5.3 }); }
    if (!A) continue; const M = pointAt(e, e.len / 2, 0, {}), dekat = (o, lb, pj) => { const n = nearestRoad(o.x, o.z); const dx = o.x - M.x, dz = o.z - M.z; return Math.abs(dx * M.tx + dz * M.tz) < e.len / 2 + pj && Math.abs(-dx * M.tz + dz * M.tx) < lb && n.e !== undefined; };
    const B = hapusBenda(w, (o) => dekat(o, 17, 6) && !/^(kd|lubang)/.test(o.t)), ada = (h) => B.some((o) => Math.abs(o.x - h.x) < 0.06 && Math.abs(o.z - h.z) < 0.06); hapusPadat(w, ada); w.lamps = w.lamps.filter((l) => !(l.k === undefined && B.some((o) => o.t === 'lampu' && Math.hypot(o.x - l.x, o.z - l.z) < 2.4)));
    for (const sd of [-1, 1]) for (let s = -3; s < e.len + 4; s += 6.2) for (const [lo, hi] of [[8, 11.5], [14.5, 20]]) { const q = pointAt(e, Math.min(e.len, Math.max(0, s + r() * 3)), 0, {}), d = s < 0 ? s : s > e.len ? s - e.len : 0, o = sd * (lo + r() * (hi - lo)), x = q.x + q.tx * d - q.tz * o, z = q.z + q.tz * d + q.tx * o; if (airSB(x, z) > 0) continue; w.tree(r.pick(lo < 10 ? ['mangga', 'glodokan', 'mangga', 'kelapa', 'glodokan', 'mangga'] : ['beringin', 'mangga', 'kelapa', 'bambu', 'beringin']), x, z, r, 2.2); } }
}
