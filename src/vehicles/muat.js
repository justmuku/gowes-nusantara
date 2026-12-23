// Baca model kendaraan hasil tools/kendaraan (terkuantisasi) -> BufferGeometry material uber.
import { bin } from '../core/unduh.js';
import * as THREE from 'three';
export const K = {}; const half = (h) => THREE.DataUtils.fromHalfFloat(h);
export async function muatKendaraan() { const [j, b] = await Promise.all([fetch('./model/kendaraan.json').then((r) => r.json()), bin('./model/kendaraan.bin')]); for (const [n, v] of Object.entries(j)) K[n] = { ...v, l: v.l.map((m) => baca(b, m, v.sw)) }; }
export function baca(b, m, sw) { // -> larik biasa supaya bisa digabung dgn orang
  const n = m.n, q = new Uint16Array(b, m.p, n * 3), no = new Int8Array(b, m.no, n * 4), uv = new Uint16Array(b, m.uv, n * 2), c = new Uint8Array(b, m.c, n * 4), mt = new Uint8Array(b, m.m, n * 4), w = new Uint8Array(b, m.w, n), o = { n, P: new Float32Array(n * 3), N: new Float32Array(n * 3), T: new Float32Array(n * 2), C: new Float32Array(n * 3), M: new Float32Array(n * 4), S: new Float32Array(n * 4), I: n < 65536 ? new Uint16Array(b, m.ix, m.ni) : new Uint32Array(b, m.ix, m.ni) };
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { o.P[i * 3 + k] = m.lo[k] + q[i * 3 + k] / 65535 * m.sc[k]; o.N[i * 3 + k] = no[i * 4 + k] / 127; const v = c[i * 4 + k] / 255; o.C[i * 3 + k] = v * v; } o.T[i * 2] = half(uv[i * 2]); o.T[i * 2 + 1] = half(uv[i * 2 + 1]); o.M[i * 4] = mt[i * 4]; o.M[i * 4 + 1] = mt[i * 4 + 1] / 255; o.M[i * 4 + 2] = mt[i * 4 + 2] / 255; o.M[i * 4 + 3] = mt[i * 4 + 3] / 80; for (let k = 0; k < 4; k++) o.S[i * 4 + k] = sw[w[i]][k]; }
  // roda kendaraan beroda empat: simpan letak x tengah roda (utk membelokkan roda depan) di angka mode 2 +- 0,3 (0,32-0,48 dipakai pedal sepeda)
  { const H = {}; for (let i = 0; i < n; i++) if (o.S[i * 4 + 3] === 2) { const x = o.P[i * 3], k = w[i] * 2 + (x > 0 ? 1 : 0), h = H[k] ||= [1e9, -1e9]; h[0] = Math.min(h[0], x); h[1] = Math.max(h[1], x); } for (let i = 0; i < n; i++) if (o.S[i * 4 + 3] === 2) { const h = H[w[i] * 2 + (o.P[i * 3] > 0 ? 1 : 0)], c = (h[0] + h[1]) / 2; if (Math.min(Math.abs(h[0]), Math.abs(h[1])) > 0.22) o.S[i * 4 + 3] = 2 + c * 0.25; } } return o;
}
// gabung beberapa larik jadi satu geometri. bagian = { P,N,T,C,M,S?,I }, P/N boleh diganti hasil pose
export function geoDari(...bag) {
  const n = bag.reduce((a, o) => a + o.n, 0), ni = bag.reduce((a, o) => a + o.I.length, 0), f = (k) => new Float32Array(n * k), P = f(3), N = new Int8Array(n * 4), T = f(2), C = f(3), M = f(4), S = f(4), I = n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let a = 0, q = 0;
  for (const o of bag) { P.set(o.P, a * 3); T.set(o.T, a * 2); C.set(o.C, a * 3); M.set(o.M, a * 4); if (o.S) S.set(o.S, a * 4); for (let i = 0; i < o.n; i++) { const j = (a + i) * 4; for (let k = 0; k < 3; k++) N[j + k] = Math.round(o.N[i * 3 + k] * 127); } for (let i = 0; i < o.I.length; i++) I[q + i] = o.I[i] + a; a += o.n; q += o.I.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(M, 4)); g.setAttribute('aSw', new THREE.BufferAttribute(S, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
