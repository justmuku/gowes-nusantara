// Memegang sepeda dari samping: tangan depan di setang, tangan satunya di sadel (atau di stem kalau setangnya jauh, seperti pada sepeda balap).
// Semua titik dihitung dari sepeda yang sebenarnya, jadi pas untuk setiap bentuk setang dan setiap tubuh.
import * as THREE from 'three';
import { clamp } from '../core/util.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
export const ROL = -0.075; // sepeda sedikit condong ke penuntunnya
// b: { grips, hb, sad, stem: [y, z] (tengah setang), lebar: pengali lebar sadel }
const jauh = (b) => b.grips[0].p.z + b.hb.z - b.sad.z > 0.7;
const pegB = (b, sadel) => { if (!sadel && jauh(b)) return { p: V(0, b.C.y + 0.004, b.C.z - 0.052), r: 0.021 }; const r = b.sadL > 1.2 ? 0.0275 : 0.0235; return { p: V(0, b.sad.y - 0.004 - r, b.sad.z + 0.05), r }; };
// letak badan di samping sepeda (ruang sepeda): cari jarak dan condong yang membuat kedua lengan nyaman
export function letak(b, C) {
  const S = C.R['upperarm01.L'], O = C.R['upperleg01.L'], sy = S.y, sx = S.x, UA = S.distanceTo(C.R['lowerarm01.L']) + C.R['lowerarm01.L'].distanceTo(C.R['wrist.L']), g = b.grips[0].p.clone().add(b.hb), h = pegB(b).p, tx = -ROL, G = [g.x + g.y * tx, g.y, g.z], H = [h.x + h.y * tx, h.y, h.z], X = g.x < 0.25 ? 0.395 : 0.42, ts = sy - O.y; let best = null;
  for (let z = -0.45; z < 0.4; z += 0.015) for (let L = 0.05; L < 0.36; L += 0.03) for (let th = 0.1; th < 0.5; th += 0.05) {
    const y = sy - 0.012 - ts * (1 - Math.cos(L * 1.25)), f = ts * Math.sin(L * 1.25) - 0.03, c = Math.cos(th) * sx, s = Math.sin(th) * sx, d = (x, zz, T) => Math.hypot(x - T[0], y - T[1], zz - T[2]), a = d(X + c, z + f + s, G), e = d(X - c, z + f - s, H), mau = UA + 0.01, k = (a - mau) ** 2 * 30 + (e - mau) ** 2 * 30 + Math.max(0, a - UA - 0.05) * 60 + Math.max(0, e - UA - 0.05) * 60 + (L - 0.07) ** 2 * 6 + (th - 0.2) ** 2 * 2 + Math.max(0, z + f + s + 0.27 - G[2]) * 6;
    if (!best || k < best.k) best = { k, x: X, z, L, th, a, e };
  }
  return best;
}
// tangan di setang. M = matriks dunia sepeda, sd = sisi orangnya (+1 kiri). Belokan setang dibaca dari sepedanya
export function diStang(M, b, sd, o = {}) {
  const G = b.grips[0], sq = b.steer ? (b.stang ? Q.copy(b.steer.quaternion).multiply(b.stang.quaternion) : Q.copy(b.steer.quaternion)) : Q.identity(), g = V(G.p.x * sd, G.p.y, G.p.z).applyQuaternion(sq).add(b.hb).applyMatrix4(M), W = Q2.setFromRotationMatrix(M).multiply(sq).clone(), a = V(G.a.x * sd, G.a.y, G.a.z).applyQuaternion(W);
  if (G.t && (!o.R || o.R.gg.length > 1)) return { id: 'hood' + sd, hood: { g, G, W }, el: o.el || [sd * 0.6, -0.65, -0.45], lama: o.lama };
  return { id: 'stang' + sd, tk: { g, x: G.t ? a : a.negate() }, serong: o.serong ?? 0.5, el: o.el || [sd * 0.55, -0.75, -0.4], lama: o.lama };
}
export function diSadel(M, b, sd, o = {}) {
  const { p, r } = pegB(b, o.sadel), W = Q2.setFromRotationMatrix(M); return { id: 'sadel', tk: { g: p.clone().applyMatrix4(M), x: V(0, 0, 1).applyQuaternion(W), r }, serong: o.serong ?? 0.2, el: o.el || [-sd * 0.35, -0.35, -0.9], lama: o.lama };
}
