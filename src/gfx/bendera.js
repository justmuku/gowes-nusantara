// Kain bendera. Bendera di tempat (tiang, umbul-umbul, marawa) dikibarkan shader (bagian kibar di material.js); bendera di sepeda dihitung di sini
// karena anginnya berasal dari laju sepeda itu sendiri. Keduanya memakai gerak yang sama: makin kencang anginnya makin terbentang dan makin cepat riaknya.
import * as THREE from 'three';
import { Geo } from './geo.js';
import { U, ARAH_ANGIN } from './material.js';
import { clamp, damp, smooth } from '../core/util.js';
// kisi kain dua muka. f(q, v) -> [x, y, z] letak tepi yang menempel di tiang + s (jarak dari tiang). q 0..1 menjauh dari tiang, v 0..1 dari atas ke bawah. Kain diam membentang ke +x
export function kain(g, nx, ny, L, jatuh, f, uv = null) {
  const V = (q, v, n, t) => { const [x, y, z, s] = f(q, v); g.sw(s, L, jatuh, 0.3); return g.v(x + s, y, z, 0, 0, n, ...t); };
  for (const n of [1, -1]) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i / nx, b = (i + 1) / nx, c = j / ny, d = (j + 1) / ny, T = (q, v) => (uv ? uv(q, v) : [q, 1 - v]), p = [V(a, d, n, T(a, d)), V(b, d, n, T(b, d)), V(b, c, n, T(b, c)), V(a, c, n, T(a, c))]; if (n < 0) p.reverse(); g.tri(p[0], p[1], p[2]); g.tri(p[0], p[2], p[3]); }
  g.nosw(); return g;
}
// ---- bendera di sepeda ----
const NX = 10, NY = 3, RT = 9, _p = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix3(), _q = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Vector3();
// o: { a: kaki tiang [x,y,z], arah: miring tiang ke belakang (rad), t: panjang tiang, L, H: ukuran kain }
export function benderaSepeda(mat, o) {
  const g = new Geo(), K = []; g.s('white', 0xf2f2ee, 0.4, 0.05); for (let j = 0; j <= RT; j++) for (let k = 0; k <= 5; k++) { const a = k / 5 * 6.2832; g.v(Math.cos(a), j, Math.sin(a), Math.cos(a), 0, Math.sin(a), 0, 0); K.push([0, j / RT, a]); } for (let j = 0; j < RT; j++) for (let k = 0; k < 5; k++) { const a = j * 6 + k; g.tri(a, a + 6, a + 1); g.tri(a + 1, a + 6, a + 7); }
  for (const n of [1, -1]) for (const [c, v0] of [[0xd01818, 0], [0xfafafa, 0.5]]) { g.s('kain', c, 0.82); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const P = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]], id = P.map(([x, y]) => { K.push([n, x / NX, v0 + y / NY / 2]); return g.v(-x, -y - v0 * 9, 0, 0, 0, n, x / NX, 1 - y / NY); }); if (n < 0) id.reverse(); g.tri(id[0], id[1], id[2]); g.tri(id[0], id[2], id[3]); } }
  const geo = g.build(), A = geo.attributes.position, N = geo.attributes.normal; A.setUsage(THREE.DynamicDrawUsage); N.setUsage(THREE.DynamicDrawUsage); const m = new THREE.Mesh(geo, mat); m.name = 'bendera'; m.castShadow = true; m.receiveShadow = true; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(o.a[0], o.a[1] + o.t * 0.5, o.a[2] - 0.2), o.t * 0.6 + o.L); geo.computeBoundingSphere = () => {};
  const S = { p: null, v: new THREE.Vector3(), t: 0, ph: Math.random() * 9, d: new THREE.Vector3(0, 0, -1), k: 0.2, bx: 0, bz: 0, vx: 0, vz: 0 }, sin = Math.sin, cos = Math.cos, T0 = [0, cos(o.arah), -sin(o.arah)];
  const susun = (dt) => {
    // tiang serat: lentur ke arah angin, berayun sebentar kalau terguncang
    const tx = clamp(S.d.x * S.k * S.k * 0.17, -0.2, 0.2), tz = clamp(S.d.z * S.k * S.k * 0.17, -0.2, 0.2), w = 13; for (let i = 0; i < 2; i++) { const h = dt / 2; S.vx += ((tx - S.bx) * w * w - S.vx * 3.4) * h; S.vz += ((tz - S.bz) * w * w - S.vz * 3.4) * h; S.bx += S.vx * h; S.bz += S.vz * h; } S.bx = clamp(S.bx, -0.3, 0.3); S.bz = clamp(S.bz, -0.32, 0.32);
    const pole = (u, r) => { const e = u * u * o.t; return r.set(o.a[0] + S.bx * e, o.a[1] + T0[1] * u * o.t - (S.bx * S.bx + S.bz * S.bz) * e * 0.5, o.a[2] + T0[2] * u * o.t + S.bz * e); }, L = o.L, H = o.H, f = S.k, d = S.d, am = L * (0.045 + 0.085 * f), k1 = 5.6 / L, th = 1.2 * (1 - f) * (1 - f), ct = cos(th), st = sin(th), px = -d.z, pz = d.x, pl = Math.hypot(px, pz) || 1;
    for (let i = 0; i < K.length; i++) {
      const [n, a, b] = K[i]; if (!n) { pole(a, _p); const r = 0.0042 - 0.0018 * a; A.setXYZ(i, _p.x + cos(b) * r, _p.y, _p.z + sin(b) * r); continue; }
      const s = a * L, u = 1 - b * H / o.t - 0.008, q = Math.pow(a, 0.75), y = b * H, c1 = s * k1 - S.ph + y * 1.1, c2 = s * k1 * 2.35 - S.ph * 1.72 + y * 4 + 1, w1 = am * q * (sin(c1) + 0.36 * sin(c2)), dw = am * q * (k1 * cos(c1) + 0.36 * 2.35 * k1 * cos(c2)), s2 = s * (1 - 0.13 * f * a) * ct; pole(u, _p);
      _p.x += d.x * s2 + px / pl * w1 + S.g.x * s * st; _p.y += d.y * s2 + S.g.y * s * st * (0.5 + 0.5 * a); _p.z += d.z * s2 + pz / pl * w1 + S.g.z * s * st; A.setXYZ(i, _p.x, _p.y, _p.z); _n.set(px / pl - d.x * dw, -d.y * dw + 0.25 * st, pz / pl - d.z * dw).normalize().multiplyScalar(-n); N.setXYZ(i, _n.x, _n.y, _n.z);
    }
    A.needsUpdate = N.needsUpdate = true;
  };
  S.g = new THREE.Vector3(0, -1, 0);
  m.onBeforeRender = () => { // sekali per bingkai, berapa pun jumlah kameranya
    const t = performance.now(), dt = Math.min(0.05, (t - S.t) / 1000); if (dt < 0.004) return; const l = t - S.t > 400; S.t = t; const e = m.matrixWorld.elements; _p.setFromMatrixPosition(m.matrixWorld); _m.setFromMatrix4(m.matrixWorld).transpose();
    if (S.p && !l) { _w.subVectors(_p, S.p).multiplyScalar(1 / dt); if (_w.length() < 32) S.v.lerp(_w, 1 - Math.exp(-dt * 9)); else S.v.set(0, 0, 0); } (S.p ||= new THREE.Vector3()).copy(_p); const a = ARAH_ANGIN + 0.35 * sin(U.uFs.value * 0.31), h = U.uAngin.value * 7; _w.set(sin(a) * h, 0, cos(a) * h).sub(S.v); const k = _w.length(); void e;
    S.k = damp(S.k, smooth(0.4, 8.5, k), 4, dt); _d.copy(_w).applyMatrix3(_m); _d.y *= 0.35; if (_d.lengthSq() > 0.04) { _d.normalize(); S.d.lerp(_d, 1 - Math.exp(-dt * (2 + k))); if (S.d.lengthSq() < 0.01) S.d.set(0.1, 0, -1); S.d.normalize(); } S.g.set(0, -1, 0).applyMatrix3(_m); S.ph += dt * Math.min(17, 3 + k * 1.75); susun(dt);
  }; susun(0.001); return m;
}
