// Pembangun geometri: menumpuk banyak bentuk ke satu BufferGeometry utk material uber.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { L } from './material.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), _v = V(), _n = V(), _c = new THREE.Color();
// dua bidang cembung [u, w, u, w, ...] benar-benar saling menimpa (lebih dari 1 cm), bukan cuma kotak batasnya
function numpuk(A, B) { for (const Q of [A, B]) for (let i = 0, n = Q.length; i < n; i += 2) { const j = (i + 2) % n; let x = Q[j + 1] - Q[i + 1], y = Q[i] - Q[j]; const l = Math.hypot(x, y); if (l < 1e-4) continue; x /= l; y /= l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let k = 0; k < A.length; k += 2) { const t = A[k] * x + A[k + 1] * y; if (t < a0) a0 = t; if (t > a1) a1 = t; } for (let k = 0; k < B.length; k += 2) { const t = B[k] * x + B[k + 1] * y; if (t < b0) b0 = t; if (t > b1) b1 = t; } if (Math.min(a1, b1) - Math.max(a0, b0) < 0.01) return false; } return true; }
export class Geo {
  constructor() { this.P = []; this.Nn = []; this.T = []; this.C = []; this.M = []; this.S = []; this.I = []; this.Qd = []; this.m = new THREE.Matrix4(); this.stk = []; this.set({ tex: 'white', col: 0xffffff, tint: 0, r: 0.8, m: 0, sw: [0, 0, 0, 0] }); }
  set(o) { this.st = { ...this.st, ...o }; if (o.col !== undefined) { _c.set(o.col); this.c = [_c.r, _c.g, _c.b]; } this.nm = new THREE.Matrix3().getNormalMatrix(this.m); return this; }
  // gaya cepat: s('genteng', warna, kasar, logam, tint)
  s(tex, col = 0xffffff, r = 0.85, m = 0, tint = 0) { return this.set({ tex, col, r, m, tint }); }
  sw(py, pz, amp, mode) { return this.set({ sw: [py, pz, amp, mode] }); }
  nosw() { return this.set({ sw: [0, 0, 0, 0] }); }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sc = 1) { this.stk.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof sc === 'number' ? V(sc, sc, sc) : V(...sc))); this.nm = new THREE.Matrix3().getNormalMatrix(this.m); return this; }
  pop() { this.m = this.stk.pop(); this.nm = new THREE.Matrix3().getNormalMatrix(this.m); return this; }
  v(x, y, z, nx, ny, nz, u, w) { _v.set(x, y, z).applyMatrix4(this.m); _n.set(nx, ny, nz).applyMatrix3(this.nm).normalize(); const t = this.st; this.P.push(_v.x, _v.y, _v.z); this.Nn.push(_n.x, _n.y, _n.z); this.T.push(u, w); this.C.push(...this.c); this.M.push(L[t.tex] ?? 0, t.tint, t.r, t.m); this.S.push(...t.sw); return this.P.length / 3 - 1; }
  tri(a, b, c) { this.I.push(a, b, c); }
  // 4 titik berlawanan jarum jam dilihat dari luar
  quad(a, b, c, d, uv = [0, 0, 1, 1]) { const e1 = V().subVectors(V(...b), V(...a)), e2 = V().subVectors(V(...d), V(...a)); let n = e1.cross(e2); if (n.lengthSq() < 1e-9) n = V().subVectors(V(...c), V(...b)).cross(V().subVectors(V(...d), V(...b))); n.normalize(); const i = this.v(...a, n.x, n.y, n.z, uv[0], uv[1]); this.v(...b, n.x, n.y, n.z, uv[2], uv[1]); this.v(...c, n.x, n.y, n.z, uv[2], uv[3]); this.v(...d, n.x, n.y, n.z, uv[0], uv[3]); this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); this.Qd.push(i); return this; }
  // muka persegi yang sebidang & saling menimpa saling berkedip di layar: yang dibuat belakangan digeser keluar sedikit
  rapikan(eps) {
    const P = this.P, N = this.Nn, H = new Map();
    // dinding berbayang, tutup tabung, dan bentuk lain yang bukan persegi tidak digeser, tetapi persegi yang persis menempel padanya ikut dinaikkan (t = penghalang)
    { const I = this.I, S = new Uint8Array(P.length / 3); for (const i of this.Qd) S[i] = S[i + 1] = S[i + 2] = S[i + 3] = 1; for (let k = 0; k < I.length; k += 3) { const i = I[k]; if (S[i]) continue; let ax = -1; for (let q = 0; q < 3; q++) if (Math.abs(N[i * 3 + q]) > 0.995) ax = q; if (ax < 0) continue; const a = i * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, d0 = P[a + ax]; if (Math.abs(P[b + ax] - d0) > 0.001 || Math.abs(P[c + ax] - d0) > 0.001) continue; const sg = Math.sign(N[a + ax]), u = (ax + 1) % 3, w = (ax + 2) % 3, u0 = Math.min(P[a + u], P[b + u], P[c + u]), u1 = Math.max(P[a + u], P[b + u], P[c + u]), w0 = Math.min(P[a + w], P[b + w], P[c + w]), w1 = Math.max(P[a + w], P[b + w], P[c + w]); if ((u1 - u0) * (w1 - w0) < 0.02) continue; const q = (ax * 2 + (sg > 0 ? 1 : 0)) * 1e6 + Math.round(d0 * sg / eps); let g = H.get(q); if (!g) H.set(q, g = []); g.push({ d: d0 * sg, u0, u1, w0, w1, t: 1, T: [P[a + u], P[a + w], P[b + u], P[b + w], P[c + u], P[c + w]] }); } }
    for (const i of this.Qd) { const n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], ax = Math.abs(n[0]) > 0.995 ? 0 : Math.abs(n[1]) > 0.995 ? 1 : Math.abs(n[2]) > 0.995 ? 2 : -1; if (ax < 0) continue; const sg = Math.sign(n[ax]), u = (ax + 1) % 3, w = (ax + 2) % 3; let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (let k = 0; k < 4; k++) { const a = P[(i + k) * 3 + u], b = P[(i + k) * 3 + w]; u0 = Math.min(u0, a); u1 = Math.max(u1, a); w0 = Math.min(w0, b); w1 = Math.max(w1, b); } if ((u1 - u0) * (w1 - w0) < 0.002) continue; const T = []; for (let k = 0; k < 4; k++) T.push(P[(i + k) * 3 + u], P[(i + k) * 3 + w]); let d = P[i * 3 + ax] * sg; const L = (ax * 2 + (sg > 0 ? 1 : 0)) * 1e6, near = []; for (const q of [-1, 0, 1, 2, 3]) { const g = H.get(L + Math.round(d / eps) + q); if (g) near.push(...g); }
      let naik = d; for (let u2 = 0, lagi = true; lagi && u2 < 6; u2++) { lagi = false; for (const o of near) if (Math.abs(o.d - naik) < (o.t ? 0.004 : eps * 0.95) && Math.min(u1, o.u1) - Math.max(u0, o.u0) > 0.02 && Math.min(w1, o.w1) - Math.max(w0, o.w0) > 0.02 && numpuk(T, o.T)) { const t = Math.max(naik, o.d + eps); if (t > naik + 1e-6) { naik = t; lagi = true; } } } if (naik > d) { for (let k = 0; k < 4; k++) P[(i + k) * 3 + ax] += (naik - d) * sg; d = naik; } const k = L + Math.round(d / eps); let g = H.get(k); if (!g) H.set(k, g = []); g.push({ d, u0, u1, w0, w1, T }); }
    return this;
  }
  tri3(a, b, c, uv = [0, 0, 1, 0, 0.5, 1]) { const n = V().subVectors(V(...b), V(...a)).cross(V().subVectors(V(...c), V(...a))).normalize(); const i = this.v(...a, n.x, n.y, n.z, uv[0], uv[1]); this.v(...b, n.x, n.y, n.z, uv[2], uv[3]); this.v(...c, n.x, n.y, n.z, uv[4], uv[5]); this.tri(i, i + 1, i + 2); return this; }
  // kotak, y = alas. k = meter per ulangan tekstur (0 = pas satu)
  box(x, y, z, w, h, d, k = 0, faces = 'fblrtu') {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h, q = (a, b) => (k ? [0, 0, a / k, b / k] : [0, 0, 1, 1]);
    if (faces.includes('f')) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], q(w, h));
    if (faces.includes('b')) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], q(w, h));
    if (faces.includes('r')) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], q(d, h));
    if (faces.includes('l')) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], q(d, h));
    if (faces.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], q(w, d));
    if (faces.includes('u')) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], q(w, d)); return this;
  }
  // tabung meruncing antar dua titik
  cyl(a, b, r0, r1 = r0, seg = 8, cap = true, ku = 1, kv = 1) {
    const A = V(...a), B = V(...b), d = V().subVectors(B, A), l = d.length(); d.normalize(); const p = Math.abs(d.y) < 0.95 ? V(0, 1, 0) : V(1, 0, 0), u = V().crossVectors(p, d).normalize(), w = V().crossVectors(d, u); const o = this.P.length / 3;
    for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), nx = u.x * c + w.x * s, ny = u.y * c + w.y * s, nz = u.z * c + w.z * s; this.v(A.x + nx * r0, A.y + ny * r0, A.z + nz * r0, nx, ny, nz, i / seg * ku, 0); this.v(B.x + nx * r1, B.y + ny * r1, B.z + nz * r1, nx, ny, nz, i / seg * ku, kv); }
    for (let i = 0; i < seg; i++) { const q = o + i * 2; this.tri(q, q + 2, q + 1); this.tri(q + 1, q + 2, q + 3); }
    if (cap) for (const [c, r, s] of [[A, r0, -1], [B, r1, 1]]) if (r > 1e-3) { const e = this.v(c.x, c.y, c.z, d.x * s, d.y * s, d.z * s, 0.5, 0.5); for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t); this.v(c.x + (u.x * cs + w.x * sn) * r, c.y + (u.y * cs + w.y * sn) * r, c.z + (u.z * cs + w.z * sn) * r, d.x * s, d.y * s, d.z * s, 0.5 + cs / 2, 0.5 + sn / 2); } for (let i = 1; i <= seg; i++) s > 0 ? this.tri(e, e + i, e + i + 1) : this.tri(e, e + i + 1, e + i); }
    return this;
  }
  path(pts, r, seg = 6, cap = true) { // tabung mulus lewat banyak titik
    const n = pts.length, rr = (i) => (Array.isArray(r) ? r[i] : r); let prevU = null; const o = this.P.length / 3; let len = 0;
    for (let k = 0; k < n; k++) { const p = V(...pts[k]), d = V().subVectors(V(...pts[Math.min(n - 1, k + 1)]), V(...pts[Math.max(0, k - 1)])).normalize(); let u = prevU ? prevU.clone().addScaledVector(d, -prevU.dot(d)).normalize() : V().crossVectors(Math.abs(d.y) < 0.95 ? V(0, 1, 0) : V(1, 0, 0), d).normalize(); prevU = u; const w = V().crossVectors(d, u); if (k) len += p.distanceTo(V(...pts[k - 1])); for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), nx = u.x * c + w.x * s, ny = u.y * c + w.y * s, nz = u.z * c + w.z * s; this.v(p.x + nx * rr(k), p.y + ny * rr(k), p.z + nz * rr(k), nx, ny, nz, i / seg, len * 4); } }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < seg; i++) { const q = o + k * (seg + 1) + i, z = q + seg + 1; this.tri(q, q + 1, z); this.tri(q + 1, z + 1, z); }
    if (cap) { this.ball(...pts[0], rr(0), rr(0), rr(0), seg, 3); this.ball(...pts[n - 1], rr(n - 1), rr(n - 1), rr(n - 1), seg, 3); } return this;
  }
  ball(x, y, z, rx, ry = rx, rz = rx, sg = 10, rg = 7, y0 = 0, y1 = 1) {
    const o = this.P.length / 3; for (let j = 0; j <= rg; j++) { const p = (y0 + (y1 - y0) * j / rg) * Math.PI, sp = Math.sin(p), cp = Math.cos(p); for (let i = 0; i <= sg; i++) { const t = i / sg * Math.PI * 2, nx = sp * Math.cos(t), nz = sp * Math.sin(t); this.v(x + nx * rx, y + cp * ry, z + nz * rz, nx / rx, cp / ry, nz / rz, i / sg, 1 - j / rg); } }
    for (let j = 0; j < rg; j++) for (let i = 0; i < sg; i++) { const a = o + j * (sg + 1) + i, b = a + sg + 1; this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b); } return this;
  }
  // selimut halus lewat cincin-cincin titik (tiap cincin jumlah titik sama)
  loft(rings, { close = true, capA = true, capB = true, uv = null } = {}) {
    const n = rings.length, k = rings[0].length, o = this.P.length / 3, K = close ? k : k - 1, N = Array.from({ length: n * (k + 1) }, () => V());
    const at = (i, j) => rings[i][close ? j % k : Math.min(j, k - 1)];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < K; j++) { const a = V(...at(i, j)), b = V(...at(i, j + 1)), c = V(...at(i + 1, j + 1)), d = V(...at(i + 1, j)); const nn = V().subVectors(c, a).cross(V().subVectors(d, b)); for (const [p, q] of [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]]) { N[p * (k + 1) + q].add(nn); if (close && q === k) N[p * (k + 1)].add(nn); if (close && q === 0) N[p * (k + 1) + k].add(nn); } }
    let ori = 0; for (let i = 0; i < n; i++) { const c = V(); rings[i].forEach((p) => c.add(V(...p))); c.multiplyScalar(1 / k); for (let j = 0; j < k; j++) ori += V().subVectors(V(...rings[i][j]), c).dot(N[i * (k + 1) + j].clone().normalize()); } if (ori < 0) N.forEach((q) => q.negate());
    for (let i = 0; i < n; i++) for (let j = 0; j <= k; j++) { const p = at(i, j), q = N[i * (k + 1) + Math.min(j, close ? k : k - 1)].normalize(); const t = uv ? uv(i / (n - 1), j / K, p) : [j / k, i / (n - 1)]; this.v(...p, q.x, q.y, q.z, ...t); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < K; j++) { const a = o + i * (k + 1) + j, d = a + k + 1; this.tri(a, a + 1, d); this.tri(a + 1, d + 1, d); }
    const cap = (i, s) => { const c = V(); rings[i].forEach((p) => c.add(V(...p))); c.multiplyScalar(1 / k); const m = V(); for (let j = 0; j < k; j++) m.add(V().subVectors(V(...rings[i][j]), c).cross(V().subVectors(V(...rings[i][(j + 1) % k]), c))); m.normalize(); const d0 = V(...at(i, 0)).sub(V(...at(i === 0 ? 1 : i - 1, 0))); if (m.dot(d0) < 0) m.negate(); const e = this.v(c.x, c.y, c.z, m.x, m.y, m.z, 0.5, 0.5); rings[i].forEach((p) => this.v(...p, m.x, m.y, m.z, 0, 0)); for (let j = 0; j < k; j++) s > 0 ? this.tri(e, e + 1 + j, e + 1 + (j + 1) % k) : this.tri(e, e + 1 + (j + 1) % k, e + 1 + j); };
    if (capA && close) cap(0, -1); if (capB && close) cap(n - 1, 1); return this;
  }
  torus(x, y, z, R, r, sg = 28, ts = 8, ax = 'x', ku = 1, kv = 24) { const o = this.P.length / 3; for (let i = 0; i <= sg; i++) { const a = i / sg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); for (let j = 0; j <= ts; j++) { const b = j / ts * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b), q = R + r * cb; if (ax === 'x') this.v(x + r * sb, y + q * ca, z + q * sa, sb, cb * ca, cb * sa, j / ts * ku, i / sg * kv); else this.v(x + q * ca, y + r * sb, z + q * sa, cb * ca, sb, cb * sa, j / ts * ku, i / sg * kv); } } for (let i = 0; i < sg; i++) for (let j = 0; j < ts; j++) { const a = o + i * (ts + 1) + j, b = a + ts + 1; if (ax === 'x') { this.tri(a, b, a + 1); this.tri(b, b + 1, a + 1); } else { this.tri(a, a + 1, b); this.tri(b, a + 1, b + 1); } } return this; }
  build() {
    const P = this.P, Q = this.Nn, I = this.I; // pastikan arah muka sesuai normal
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; if ((uy * vz - uz * vy) * (Q[a] + Q[b] + Q[c]) + (uz * vx - ux * vz) * (Q[a + 1] + Q[b + 1] + Q[c + 1]) + (ux * vy - uy * vx) * (Q[a + 2] + Q[b + 2] + Q[c + 2]) < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } }
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.Nn, 3)); g.setAttribute('uv', f(this.T, 2)); g.setAttribute('aCol', f(this.C, 3)); g.setAttribute('aMat', f(this.M, 4)); g.setAttribute('aSw', f(this.S, 4)); g.setIndex(this.I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
// kumpulan instance dgn warna & fase sendiri. teduh = bentuk lebih ringan yang hanya dipakai saat menggambar peta bayangan (dari jauh tidak terlihat bedanya);
// TEDUH.jauh = kamera lapis bayangan luas (Ultra); bila teduhJauh, lapis dekatnya tetap memakai bentuk lengkap
export const TEDUH = { jauh: null };
// model paling halus menyimpan arah permukaan 16 bit, yang lain 8 bit: disamakan dulu sebelum digabung
const samaArah = (a, b) => { const p = a.attributes.normal.array, q = b.attributes.normal.array; if (p.constructor === q.constructor || !(p instanceof Int16Array)) return b; const g = b.clone(); g.setAttribute('normal', new THREE.BufferAttribute(Int16Array.from(q, (v) => v * 258), 4, true)); return g; };
export class Batch {
  constructor(geo, mat, max, cast = false, teduh = null, teduhJauh = false) { let g = geo.clone(); if (cast && teduh) { const n = geo.index.count, m = teduh.index.count; g = mergeGeometries([geo, samaArah(geo, teduh)], false); g.setDrawRange(0, n); g.boundingSphere = geo.boundingSphere?.clone() || null; this.pakaiTeduh = [n, m, teduhJauh]; } this.tint = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); this.ph = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); this.bl = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); this.pakaiBl = false; g.setAttribute('iTint', this.tint); g.setAttribute('iPh', this.ph); g.setAttribute('iBl', this.bl); this.mesh = new THREE.InstancedMesh(g, mat, max); this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = true; this.mesh.matrixAutoUpdate = false; if (this.pakaiTeduh) { const [n, m, j] = this.pakaiTeduh, D = g.drawRange; this.nB = n; this.mesh.onBeforeShadow = (r, o, c, sc) => { if (j === 2 && sc === TEDUH.jauh) { D.count = 0; return; } if (j === true && sc !== TEDUH.jauh) return; D.start = n; D.count = m; }; this.mesh.onAfterShadow = () => { D.start = 0; D.count = this.nB; }; } this.max = max; this.n = 0; this.mesh.count = 0; this.a = this.mesh.instanceMatrix.array; }
  // kaca kendaraan dipisah ke jala kedua yang tembus pandang (titik, warna, dan letaknya dipakai bersama), digambar sesudah badannya
  kaca(mat) {
    const g = this.mesh.geometry, M = g.attributes.aMat, I = g.index.array, n = this.pakaiTeduh ? this.pakaiTeduh[0] : I.length, A = [], K = []; for (let i = 0; i < n; i += 3) { const v = I[i], w = M.getW(v); (w > 0.375 && w < 0.465 && M.getZ(v) < 0.085 ? K : A).push(I[i], I[i + 1], I[i + 2]); } if (!K.length) return this;
    I.set(A, 0); I.set(K, A.length); this.nB = A.length; g.setDrawRange(0, A.length); const q = new THREE.BufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setDrawRange(A.length, K.length); q.boundingSphere = g.boundingSphere;
    const m = (this.km = new THREE.InstancedMesh(q, mat, this.max)); m.instanceMatrix = this.mesh.instanceMatrix; m.frustumCulled = m.castShadow = m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = 6; m.count = 0; this.mesh.add(m); return this;
  }
  begin() { this.n = 0; }
  // yaw: arah +z lokal; pitch & roll kecil
  add(x, y, z, yaw, s = 1, tint = null, ph = 0, pitch = 0, roll = 0, sy = s, bl = 0) {
    if (this.n >= this.max) return -1; const i = this.n++, o = i * 16, a = this.a, cy = Math.cos(yaw), sn = Math.sin(yaw);
    if (pitch || roll) { const cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll); a[o] = (cy * cr + sn * sp * sr) * s; a[o + 1] = cp * sr * s; a[o + 2] = (-sn * cr + cy * sp * sr) * s; a[o + 4] = (-cy * sr + sn * sp * cr) * sy; a[o + 5] = cp * cr * sy; a[o + 6] = (sn * sr + cy * sp * cr) * sy; a[o + 8] = sn * cp * s; a[o + 9] = -sp * s; a[o + 10] = cy * cp * s; } else { a[o] = cy * s; a[o + 1] = 0; a[o + 2] = -sn * s; a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 8] = sn * s; a[o + 9] = 0; a[o + 10] = cy * s; }
    a[o + 3] = a[o + 7] = a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1; const t = this.tint.array; if (tint) { t[i * 3] = tint[0]; t[i * 3 + 1] = tint[1]; t[i * 3 + 2] = tint[2]; } else t[i * 3] = t[i * 3 + 1] = t[i * 3 + 2] = 1; this.ph.array[i] = ph; if (bl || this.pakaiBl) { this.bl.array[i] = bl; this.pakaiBl = true; }
  }
  // lampu kendaraan: 1 sein kiri, 2 sein kanan, +3 rem
  lampu(v) { if (!this.lm) { if (!v) return; this.lm = new THREE.InstancedBufferAttribute(new Float32Array(this.max), 1); this.mesh.geometry.setAttribute('iLm', this.lm); } if (this.n) this.lm.array[this.n - 1] = v; }
  end() { this.mesh.count = this.n; if (this.km) this.km.count = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; this.up(this.mesh.instanceMatrix, 16); this.up(this.tint, 3); this.up(this.ph, 1); if (this.pakaiBl) this.up(this.bl, 1); if (this.lm) this.up(this.lm, 1); }
  up(at, k) { at.clearUpdateRanges(); at.addUpdateRange(0, this.n * k); at.needsUpdate = true; }
}
// bentuk paling ringan untuk bangunan jauh: potongan kecil (pot, antena, bubungan, tiang) dibuang, badan dan atap tetap
export function ringkas(geo, min = 1.5, tipis = 0.34) {
  const p = geo.attributes.position, I = geo.index.array, n = p.count, id = new Int32Array(n).map((_, i) => i), cari = (a) => { while (id[a] !== a) a = id[a] = id[id[a]]; return a; }, K = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(p.getX(i) * 50)},${Math.round(p.getY(i) * 50)},${Math.round(p.getZ(i) * 50)}`; if (K.has(k)) id[cari(i)] = cari(K.get(k)); else K.set(k, i); } for (let i = 0; i < I.length; i += 3) { const a = cari(I[i]); id[cari(I[i + 1])] = a; id[cari(I[i + 2])] = a; }
  const B = new Map(); for (let i = 0; i < n; i++) { const r = cari(i), v = [p.getX(i), p.getY(i), p.getZ(i)], b = B.get(r) || B.set(r, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).get(r); for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], v[k]); b[k + 3] = Math.max(b[k + 3], v[k]); } }
  const ya = (r) => { const b = B.get(r), d = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((x, y) => y - x); return d[0] >= min && d[1] >= tipis; }, J = []; for (let i = 0; i < I.length; i += 3) if (ya(cari(I[i]))) J.push(I[i], I[i + 1], I[i + 2]); const g = geo.clone(); g.setIndex(J); g.boundingSphere = geo.boundingSphere; return g;
}
export const rgb = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
