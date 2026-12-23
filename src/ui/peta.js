// Gambar dasar peta: warna wilayah + bayangan bukit dari tinggi tanah sungguhan. Dihitung sekali, bertahap.
import { BATAS, SEA_Z, region, rawH, isSawah } from '../world/map.js';
import { DANAU } from '../world/wilayah.js';
import { smooth, lerp, clamp } from '../core/util.js';
export const PETA = { x: (BATAS.x0 + BATAS.x1) / 2, z: (BATAS.z0 + BATAS.z1) / 2, r: Math.max(BATAS.x1 - BATAS.x0, BATAS.z1 - BATAS.z0) / 2 + 350 }; let cv = null, siap = false;
const W = { rumput: [104, 138, 84], sawah: [146, 176, 92], kota: [150, 152, 146], kampung: [140, 150, 104], hutan: [52, 88, 54], gunung: [98, 112, 80], teh: [92, 154, 74], sawit: [66, 108, 52], pasir: [222, 204, 154], laut: [58, 138, 158], abu: [96, 90, 86], sabana: [190, 170, 96], karst: [120, 140, 104], dalam: [34, 98, 128] };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function petaDasar(cb) {
  if (cv) return cv; const N = 416; cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N), st = PETA.r * 2 / N, H = new Float32Array(N * N); let j = 0;
  const baris = () => { const t0 = performance.now(); while (j < N && performance.now() - t0 < 14) { const z = PETA.z - PETA.r + (j + 0.5) * st; for (let i = 0; i < N; i++) { const x = PETA.x - PETA.r + (i + 0.5) * st, h = H[j * N + i] = rawH(x, z), r = region(x, z); let q = W.rumput; if (isSawah(x, z, r)) q = W.sawah; q = mix(q, W.gunung, clamp(r.gunung * 0.8)); q = mix(q, W.hutan, clamp(r.hutan * 0.85)); q = mix(q, W.teh, r.teh); q = mix(q, W.sawit, (r.sawit || 0) * 0.9); q = mix(q, W.sabana, r.sabana * 0.85); q = mix(q, W.abu, r.abu * 0.9); q = mix(q, W.karst, r.karst * 0.6); q = mix(q, W.kampung, r.kampung * 0.8); q = mix(q, W.kota, r.kota); q = mix(q, W.pasir, r.pantai); if (h < 0.35) q = mix(W.laut, W.dalam, clamp(-h / 14 + smooth(SEA_Z, SEA_Z + 900, z) * 0.6)); else if (DANAU.some((d) => Math.hypot(x - d.x, z - d.z) < d.r && h < d.y)) q = [60, 142, 156]; else { const a = i ? H[j * N + i - 1] : h, b = j ? H[(j - 1) * N + i] : h, s = clamp(0.94 + ((h - a) + (h - b)) / st * 1.7, 0.62, 1.22); q = [q[0] * s, q[1] * s, q[2] * s]; } const o = (j * N + i) * 4; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255; } j++; } c.putImageData(im, 0, 0); if (j < N) setTimeout(baris, 0); else siap = true; cb?.(); }; baris(); return cv;
}
export const petaSiap = () => siap;
// warna tepi supaya di luar peta pun tetap menyatu
export const TEPI = 'rgb(58,120,120)';
