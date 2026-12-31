// Alat kedai kopi untuk pandangan dekat: mesin espresso, penggiling, portafilter, tamper, kendi susu, ceret, gelas, cangkir, dan cairannya.
// Ukuran dalam meter seperti aslinya. Semua tepi dibulatkan sedikit supaya menangkap kilau, seperti benda sungguhan.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, C = Math.cos, S = Math.sin;
const acak = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// ---- bentuk dasar ----
// profil [r, y, bulat]: sudut dengan angka ketiga dibulatkan dengan jari-jari itu
export function profil(P, n = 4) {
  const o = []; P.forEach((p, i) => {
    const q = p[2]; if (!q || !i || i === P.length - 1) return o.push(new THREE.Vector2(Math.max(p[0], 0), p[1]));
    const a = P[i - 1], b = P[i + 1], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(q, da * 0.48, db * 0.48), A = [p[0] + (a[0] - p[0]) / da * k, p[1] + (a[1] - p[1]) / da * k], B = [p[0] + (b[0] - p[0]) / db * k, p[1] + (b[1] - p[1]) / db * k];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; o.push(new THREE.Vector2(Math.max(0, u * u * A[0] + 2 * u * t * p[0] + t * t * B[0]), u * u * A[1] + 2 * u * t * p[1] + t * t * B[1])); }
  }); return o;
}
// profil ditulis dari alas ke luar lalu naik; bubutTurun untuk yang ditulis dari atas ke bawah
export const bubut = (P, n = 64) => new THREE.LatheGeometry(profil(P), n);
const bubutTurun = (P, n = 64) => new THREE.LatheGeometry(profil(P).reverse(), n);
export const pipa = (P, r, n = 40, m = 14, tutup = 0) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => V3(...p)), false, 'centripetal'), n, r, m, false); if (!tutup) return g; const a = new THREE.SphereGeometry(r, m, 8), b = a.clone(); a.translate(...P[0]); b.translate(...P[P.length - 1]); return gabung([g, a, b]); };
// pipa yang tebalnya berubah: jr(t) mengembalikan [lebar, tebal]
export function pipaUbah(P, jr, n = 40, m = 16) {
  const k = new THREE.CatmullRomCurve3(P.map((p) => V3(...p)), false, 'centripetal'), F = k.computeFrenetFrames(n, false), g = new THREE.TubeGeometry(k, n, 1, m, false), A = g.attributes.position, p = V3();
  for (let i = 0; i <= n; i++) { k.getPointAt(i / n, p); const [a, b] = jr(i / n); for (let j = 0; j <= m; j++) { const v = j / m * PI * 2, s = S(v), c = -C(v), N = F.normals[i], B = F.binormals[i]; A.setXYZ(i * (m + 1) + j, p.x + c * a * N.x + s * b * B.x, p.y + c * a * N.y + s * b * B.y, p.z + c * a * N.z + s * b * B.z); } }
  g.computeVertexNormals(); return g;
}
export const kotak = (w, h, d, r = 0.004, n = 3) => new RoundedBoxGeometry(w, h, d, n, Math.min(r, w * 0.49, h * 0.49, d * 0.49));
export const gabung = (L) => mergeGeometries(L.map((g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; return g; }), false);
export const geser = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); return g.translate(x, y, z); };
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const teks = (c, warna = 1, ulang = 0) => { const t = new THREE.CanvasTexture(c); if (warna) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// peta normal dari gambar tinggi (abu-abu)
function normalDari(c, kuat = 2) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, o = kanvas(w, h, () => {}), x = o.getContext('2d'), I = x.createImageData(w, h), t = (i, j) => d[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (t(i - 1, j) - t(i + 1, j)) * kuat, dy = (t(i, j + 1) - t(i, j - 1)) * kuat, l = Math.hypot(dx, dy, 1), k = (j * w + i) * 4; I.data[k] = (dx / l * 0.5 + 0.5) * 255; I.data[k + 1] = (dy / l * 0.5 + 0.5) * 255; I.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; I.data[k + 3] = 255; }
  x.putImageData(I, 0, 0); return teks(o, 0, 1);
}

// ---- bahan ----
export function bahanKopi(halus = 1) {
  const U = halus ? 1024 : 512, B = {};
  const gores = kanvas(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1700; i++) { const v = 90 + acak(i) * 90 | 0; c.strokeStyle = `rgba(${v},${v},${v},.35)`; c.lineWidth = 0.6 + acak(i + 0.5); const y = acak(i * 3.1) * h, x = acak(i * 1.7) * w, l = 40 + acak(i * 2.3) * 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.moveTo(x - w, y); c.lineTo(x - w + l, y); c.stroke(); } });
  const nGores = normalDari(gores, 0.5), kasarG = teks(gores, 0, 1);
  // krom, baja digosok, baja kusam
  B.krom = new THREE.MeshStandardMaterial({ color: 0xe4e7ea, metalness: 1, roughness: 0.07 });
  B.baja = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.42, roughnessMap: kasarG, normalMap: nGores, normalScale: new THREE.Vector2(0.35, 0.35) });
  B.bajaTua = new THREE.MeshStandardMaterial({ color: 0x8d9195, metalness: 1, roughness: 0.38 });
  B.kuningan = new THREE.MeshStandardMaterial({ color: 0xd9b36a, metalness: 1, roughness: 0.2 });
  B.hitam = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0e, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.18 });
  B.cor = new THREE.MeshPhysicalMaterial({ color: 0x2a2c2f, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  B.karet = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.82 });
  B.merah = new THREE.MeshPhysicalMaterial({ color: 0x8f150c, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 });
  // kayu: serat panjang digambar sendiri
  const kayu = (a, b, k, n = 7) => kanvas(U, U / 2, (c, w, h) => { const I = c.createImageData(w, h), A = new THREE.Color(a).convertLinearToSRGB(), Z = new THREE.Color(b).convertLinearToSRGB(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * PI * 2, v = y / h, g = v * n + 0.22 * S(u + v * 5) + 0.1 * S(u * 2 + v * 13) + 0.05 * S(u * 3 + v * 31), t = Math.pow(Math.abs(S(g * PI * 1.6)), 1.6), s = acak(y * 7.7 + (x >> 4) * 0.013) * 0.22 + acak(y * 3 + (x / 60 | 0) * 97) * 0.2, q = Math.min(1, t * 0.62 + s), i = (y * w + x) * 4; I.data[i] = (A.r + (Z.r - A.r) * q) * 255; I.data[i + 1] = (A.g + (Z.g - A.g) * q) * 255; I.data[i + 2] = (A.b + (Z.b - A.b) * q) * 255; I.data[i + 3] = 255; } c.putImageData(I, 0, 0); c.globalAlpha = k; for (let i = 0; i < 900; i++) { c.strokeStyle = i % 3 ? '#1c0d05' : '#c89a68'; c.lineWidth = 0.7; const y = acak(i * 1.3) * h, x = acak(i * 5.1) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + acak(i) * 34, y + acak(i * 2) * 1.5); c.stroke(); } });
  const kw = kayu(0x6b3c1e, 0x34190b, 0.28), kt = teks(kw, 1, 1); B.kayu = new THREE.MeshPhysicalMaterial({ map: kt, roughness: 0.46, bumpMap: teks(kw, 0, 1), bumpScale: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  // batu meja: putih gading berbintik, dipoles
  const batu = kanvas(U, U, (c, w, h) => { c.fillStyle = '#d9d3c8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = acak(i) * w, y = acak(i + 0.3) * h, r = 40 + acak(i * 7) * 150, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 2 ? 'rgba(196,186,170,.20)' : 'rgba(238,234,226,.22)'); g.addColorStop(1, 'rgba(220,214,204,0)'); c.fillStyle = g; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { c.save(); c.translate(a, b); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); } } const W = ['#8f8576', '#b9ab95', '#5e564c', '#efe9dd', '#a98f6d', '#cbbfae']; for (let i = 0; i < 2600 * (U / 1024) ** 0; i++) { const x = acak(i * 1.1) * w, y = acak(i * 2.7) * h, r = (0.5 + acak(i * 9) ** 5 * 6) * U / 1024, n = 5 + (i % 4), a0 = acak(i * 4) * 6; c.globalAlpha = 0.55; c.fillStyle = W[i % 6]; c.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * PI * 2, q = r * (0.65 + acak(i * 13 + k) * 0.6); c.lineTo(x + C(a) * q, y + S(a) * q); } c.fill(); } c.globalAlpha = 1; });
  const tb = teks(batu, 1, 1); tb.repeat.set(1.7, 1.7); B.batu = new THREE.MeshPhysicalMaterial({ map: tb, roughness: 0.36, clearcoat: 0.4, clearcoatRoughness: 0.24 });
  B.keramik = new THREE.MeshPhysicalMaterial({ color: 0xf1ede4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide });
  B.keramikHijau = new THREE.MeshPhysicalMaterial({ color: 0x17382d, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide });
  // kopi bubuk: butiran
  const btr = kanvas(256, 256, (c, w, h) => { c.fillStyle = '#2a1509'; c.fillRect(0, 0, w, h); const W = ['#3d2110', '#1a0c05', '#54301a', '#2f190c', '#120803', '#6a3f22']; for (let i = 0; i < 9000; i++) { c.fillStyle = W[i % 6]; const r = 0.6 + acak(i) * 1.6; c.fillRect(acak(i * 1.3) * w, acak(i * 2.9) * h, r, r * (0.6 + acak(i * 4) * 0.8)); } }), bt = teks(btr, 1, 1); bt.repeat.set(2, 2); const bn = normalDari(btr, 3.2); bn.repeat.set(2, 2);
  B.bubuk = new THREE.MeshStandardMaterial({ map: bt, normalMap: bn, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.95 }); B.bubukTeks = bt;
  B.biji = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  B.susu = new THREE.MeshPhysicalMaterial({ color: 0xf6efe1, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  B.kertas = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.92, side: THREE.DoubleSide });
  B.kaca = kaca(0xf2fafa); B.kacaTebal = kaca(0xe6f2f0, 0.1);
  return B;
}
// kaca: bening di tengah, memantul dan menebal ke tepi. Dua lapis (sisi jauh lalu sisi dekat) supaya tampak berongga
export function kaca(warna = 0xffffff, isi = 0.045) {
  const m = new THREE.MeshPhysicalMaterial({ color: warna, roughness: 0.02, metalness: 0, transparent: true, opacity: 1, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.25, specularIntensity: 1 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fk=pow(1.0-abs(dot(normalize(vViewPosition),normal)),2.6); vec3 kl=totalSpecular+(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat; float ks=clamp(max(kl.r,max(kl.g,kl.b))*1.3,0.0,1.0); outgoingLight=kl/max(max(ks,fk*0.42),0.06)+totalDiffuse*0.22; diffuseColor.a=clamp(${isi.toFixed(3)}+fk*0.42+ks,0.0,0.96);
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'kacakopi' + isi; return m;
}
export const pasangKaca = (geo, mat, ur = 5) => { const g = new THREE.Group(); for (const s of [THREE.BackSide, THREE.FrontSide]) { const m = mat.clone(); m.onBeforeCompile = mat.onBeforeCompile; m.customProgramCacheKey = mat.customProgramCacheKey; m.side = s; const o = new THREE.Mesh(geo, m); o.renderOrder = ur + (s === THREE.FrontSide ? 3 : 0); g.add(o); } return g; };
const jala = (g, m, bayang = 1) => { const o = new THREE.Mesh(g, m); o.castShadow = !!bayang; o.receiveShadow = true; return o; };

// ---- biji kopi: lonjong, punggungnya bulat, perutnya rata dengan alur ----
export function geoBiji(n = 14) {
  const g = new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < 0) { y *= 0.32; const a = Math.max(0, 1 - Math.abs(z + 0.1 * S(x * 2.6)) / 0.2); y += a * a * 0.3 * (1 - x * x); } P.setXYZ(i, x * 0.0056, y * 0.0033, z * 0.0040); } g.computeVertexNormals(); return g;
}
export function tumpukBiji(mat, L, n = 14) {
  const m = new THREE.InstancedMesh(geoBiji(n), mat, L.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Color(), W = [0x3a1c0c, 0x472410, 0x2c1408, 0x54290f, 0x341809]; L.forEach((p, i) => { e.set(acak(i) * 6.3, acak(i + 0.3) * 6.3, acak(i + 0.6) * 6.3); M.compose(V3(...p), q.setFromEuler(e), V3(1, 1, 1).multiplyScalar(0.9 + acak(i * 3) * 0.25)); m.setMatrixAt(i, M); m.setColorAt(i, k.setHex(W[i % 5]).multiplyScalar(0.8 + acak(i * 5) * 0.5)); }); m.receiveShadow = true; m.castShadow = true; return m;
}

// ---- portafilter: kepala krom, saringan baja, dua corong, gagang kayu. Pusat = tengah saringan di bibir atas, gagang ke arah -z ----
export const RB = 0.0292; // jari-jari saringan
export function portafilter(B) {
  const g = new THREE.Group(), badan = gabung([
    bubutTurun([[0.0315, 0.0], [0.0352, 0.0, 0.0012], [0.0352, -0.0045, 0.0012], [0.0338, -0.0065, 0.001], [0.0338, -0.024, 0.006], [0.02, -0.0335, 0.004], [0.009, -0.036, 0.003], [0.009, -0.0365], [0, -0.0365]], 72),
    geser(kotak(0.016, 0.0055, 0.0075, 0.002), 0.0372, -0.0065, 0), geser(kotak(0.016, 0.0055, 0.0075, 0.002), -0.0372, -0.0065, 0),
    pipaUbah([[0, -0.014, -0.030], [0, -0.0135, -0.046], [0, -0.012, -0.062]], (t) => [0.0105 - 0.003 * S(t * PI * 0.5), 0.0125 - 0.0045 * S(t * PI * 0.5)], 14, 20), geser(bubut([[0, 0], [0.0125, 0, 0.0015], [0.0135, 0.004, 0.001], [0.0125, 0.008, 0.0015], [0, 0.008]], 32), 0, -0.0118, -0.060, -PI / 2),
    /* corong ganda */ geser(bubutTurun([[0.0085, 0], [0.0098, 0, 0.001], [0.0098, -0.007, 0.001], [0.0085, -0.009]], 24), 0, -0.0345, 0), ...[-1, 1].map((s) => pipaUbah([[0, -0.0425, 0], [s * 0.007, -0.0455, 0], [s * 0.0128, -0.0525, 0], [s * 0.0135, -0.0605, 0]], (t) => [0.0062 - 0.0012 * t, 0.0062 - 0.0012 * t], 14, 16)) ]);
  g.add(jala(badan, B.krom)); g.add(jala(bubut([[RB + 0.0032, 0.0008], [RB + 0.0012, 0.0016, 0.0006], [RB, 0.0006, 0.0006], [RB - 0.0006, -0.02, 0.002], [RB - 0.004, -0.0225, 0.001], [0, -0.0225]], 64), Object.assign(B.baja.clone(), { side: THREE.DoubleSide })));
  const gg = geser(bubut([[0, 0], [0.0102, 0, 0.002], [0.0118, 0.012, 0.01], [0.0148, 0.045, 0.02], [0.0132, 0.082, 0.02], [0.0150, 0.105, 0.012], [0.0118, 0.118, 0.008], [0, 0.1195]], 40), 0, 0, 0, -PI / 2, 0, 0); geser(gg, 0, 0, 0, -0.10); geser(gg, 0, -0.0112, -0.068); g.add(jala(gg, B.kayu)); g.add(jala(geser(new THREE.SphereGeometry(0.0062, 20, 12), 0, 0.0008, -0.1868), B.krom));
  // titik genggam gagang dan arah batangnya
  g.userData = { g: V3(0, -0.0055, -0.122), x: V3(0, -0.1, 1).normalize(), r: 0.0145 }; return g;
}
// bubuk di saringan: gundukan yang tumbuh. f = isi 0..1,2; rata = 0 gundukan, 1 rata ditekan
export class Bubuk {
  constructor(B, r = RB - 0.0008, n = 56) { this.r = r; this.g = new THREE.RingGeometry(0.0001, r, n, 18); this.g.rotateX(-PI / 2); this.m = jala(this.g, B.bubuk, 0); this.A = this.g.attributes.position; this.X = Float32Array.from(this.A.array); const U = this.g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, this.X[i * 3] * 11, this.X[i * 3 + 2] * 11); }
  atur(f, rata = 0, dasar = -0.021, tinggi = 0.019, puncak = 0.017) {
    const A = this.A, X = this.X, R = this.r, k = Math.min(1.25, f), lb = Math.min(1, 0.35 + k * 0.75); this.m.visible = f > 0.015; for (let i = 0; i < A.count; i++) { const x = X[i * 3], z = X[i * 3 + 2], d = Math.hypot(x, z) / R, a = Math.atan2(z, x), ng = (S(a * 5 + d * 9) * 0.35 + S(a * 9 - d * 17) * 0.25 + (acak(i) - 0.5) * 0.9) * 0.0011 * (1 - rata * 0.94), gd = Math.pow(Math.max(0, 1 - Math.pow(d / lb, 1.7)), 0.85); A.setXYZ(i, x * lb, dasar + k * tinggi * (0.35 + 0.65 * (rata || (1 - d * 0.5))) + (1 - rata) * gd * puncak * Math.min(1, k * 1.3) + ng * (d < 0.96 ? 1 : 0.2), z * lb); } A.needsUpdate = true; this.g.computeVertexNormals(); return dasar + k * tinggi;
  }
}
// tamper: alas baja rata, leher, gagang kayu bulat. Pusat = alas
export function tamper(B) { const g = new THREE.Group(); g.add(jala(bubut([[0, 0], [RB - 0.001, 0, 0.0008], [RB - 0.001, 0.0085, 0.001], [0.0245, 0.0115, 0.002], [0.0115, 0.0155, 0.005], [0.0085, 0.026, 0.006], [0.0098, 0.031, 0.001], [0, 0.031]], 72), B.krom)); g.add(jala(bubut([[0, 0.031], [0.0112, 0.031, 0.0015], [0.0128, 0.042, 0.012], [0.0178, 0.064, 0.014], [0.0185, 0.078, 0.01], [0.0125, 0.0885, 0.008], [0, 0.0905]], 48), B.kayu)); g.userData = { g: V3(0, 0.060, 0), x: V3(0, 1, 0), r: 0.0165 }; return g; }

// ---- kendi susu baja. Pusat = alas; bibir ke +x, gagang ke -x ----
const RK = [[0.0435, 0.002], [0.0452, 0.012], [0.0448, 0.04], [0.0405, 0.066], [0.0372, 0.084], [0.0385, 0.098]];
const jrKendi = (y) => { let i = 0; while (i < RK.length - 2 && y > RK[i + 1][1]) i++; const [a, b] = [RK[i], RK[i + 1]], t = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * (t * t * (3 - 2 * t) * 0.5 + t * 0.5); };
export function kendi(B) {
  const g = new THREE.Group(), n = 96, H = 44, L = []; for (let j = 0; j <= H; j++) L.push([jrKendi(j / H * 0.098), j / H * 0.098]);
  const buat = (dl) => { const P = [], I = [], U = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, y = L[j][1], r0 = L[j][0] - dl, d = Math.min(a, PI * 2 - a), t = Math.max(0, (y - 0.052) / 0.046), b = Math.exp(-((d / 0.27) ** 2)) * t * t * 0.0175, r = r0 + b, up = Math.exp(-((d / 0.33) ** 2)) * Math.max(0, (y - 0.08) / 0.018) * 0.0055; P.push(C(a) * r, y + up, S(a) * r); U.push(i / n * 3, j / H); } for (let j = 0; j < H; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); const N = q.attributes.normal; for (let j = 0; j <= H; j++) { const a = j * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } return q; };
  const bj = B.baja.clone(); bj.roughness = 0.34; bj.normalScale = new THREE.Vector2(0.18, 0.18); bj.side = THREE.DoubleSide; const luar = buat(0), dalam = buat(0.0009); g.add(jala(luar, bj)); const dl = jala(dalam, bj, 0); g.add(dl);
  // bibir atas menutup sela kedua lapis
  { const P = luar.attributes.position, P0 = []; for (let i = 0; i <= n; i++) { const k = H * (n + 1) + i; P0.push(V3(P.getX(k) * 0.994, P.getY(k), P.getZ(k) * 0.994)); } const c = new THREE.CatmullRomCurve3(P0.slice(0, -1), true); g.add(jala(new THREE.TubeGeometry(c, 120, 0.0009, 6, true), B.krom, 0)); }
  g.add(jala(gabung([bubut([[0, 0.0005], [0.040, 0.0005, 0.002], [0.0438, 0.0025]], 64), pipaUbah([[-0.0385, 0.084, 0], [-0.056, 0.0865, 0], [-0.0705, 0.077, 0], [-0.0735, 0.055, 0], [-0.068, 0.034, 0], [-0.0555, 0.0235, 0], [-0.0440, 0.0245, 0]], () => [0.0024, 0.0072], 60, 16)]), bj));
  g.userData = { g: V3(-0.0735, 0.054, 0), x: V3(0.03, 1, 0).normalize(), r: 0.0072, bibir: V3(0.0562, 0.1035, 0), jr: jrKendi }; return g;
}
// ---- ceret leher angsa dan ceret biasa. Pusat = alas; corong ke +x, gagang ke -x ----
export function ceret(B, angsa = 1) {
  const g = new THREE.Group(), m = angsa ? Object.assign(B.cor.clone(), { roughness: 0.42 }) : B.baja, bd = angsa ? [[0, 0.001], [0.066, 0.001, 0.004], [0.069, 0.006, 0.006], [0.060, 0.062, 0.03], [0.047, 0.096, 0.012], [0.044, 0.100, 0.002], [0.042, 0.100]] : [[0, 0.001], [0.068, 0.001, 0.006], [0.074, 0.022, 0.02], [0.070, 0.075, 0.03], [0.050, 0.112, 0.012], [0.047, 0.115, 0.002], [0.045, 0.115]];
  const y = angsa ? 0.1 : 0.115, ct = angsa ? [[0.058, 0.026, 0], [0.080, 0.030, 0], [0.096, 0.050, 0], [0.098, 0.080, 0], [0.104, 0.108, 0], [0.122, 0.119, 0], [0.139, 0.113, 0]] : [[0.060, 0.052, 0], [0.082, 0.062, 0], [0.098, 0.084, 0], [0.108, 0.106, 0], [0.122, 0.117, 0]];
  g.add(jala(gabung([bubut(bd, 80), pipaUbah(ct, angsa ? (t) => [0.0085 - 0.0048 * Math.min(1, t * 1.5), 0.0085 - 0.0048 * Math.min(1, t * 1.5)] : (t) => [0.0165 - 0.0075 * t, 0.0145 - 0.0058 * t], 60, 20)]), m));
  g.add(jala(gabung([bubut([[0.0445, y], [0.0425, y + 0.004, 0.002], [0.018, y + 0.0115, 0.01], [0.005, y + 0.0125, 0.001], [0.005, y + 0.018], [0, y + 0.018]], 64)]), angsa ? m : B.baja)); g.add(jala(bubut([[0, y + 0.018], [0.0095, y + 0.018, 0.002], [0.0125, y + 0.026, 0.005], [0.009, y + 0.033, 0.003], [0, y + 0.034]], 32), angsa ? B.kayu : B.hitam));
  const h0 = angsa ? [[-0.0465, 0.089, 0], [-0.070, 0.100, 0], [-0.098, 0.096, 0]] : [[-0.050, 0.104, 0], [-0.072, 0.114, 0], [-0.100, 0.108, 0]], h1 = angsa ? [[-0.098, 0.096, 0], [-0.113, 0.080, 0], [-0.116, 0.050, 0], [-0.112, 0.012, 0]] : [[-0.100, 0.108, 0], [-0.118, 0.090, 0], [-0.121, 0.058, 0], [-0.115, 0.022, 0]]; g.add(jala(pipaUbah(h0, () => [0.0042, 0.0075], 20, 14), B.krom)); g.add(jala(gabung([pipaUbah(h1, (t) => [0.0092 - 0.0015 * Math.abs(t - 0.4), 0.0118], 40, 20), geser(new THREE.SphereGeometry(1, 16, 10).scale(0.0118, 0.0118, 0.0118), ...h1[3])]), angsa ? B.kayu : B.hitam));
  g.userData = { g: angsa ? V3(-0.1155, 0.058, 0) : V3(-0.1205, 0.066, 0), x: V3(0.06, 1, 0).normalize(), r: 0.0105, bibir: angsa ? V3(0.142, 0.1115, 0) : V3(0.1255, 0.119, 0) }; return g;
}
// botol gula aren: kaca berisi, gagangnya badan botol
export function botol(B, warna = 0x3a1606) { const g = new THREE.Group(); g.add(jala(bubut([[0, 0.003], [0.0215, 0.003, 0.004], [0.0225, 0.07, 0.014], [0.0085, 0.094, 0.01], [0.0075, 0.105], [0, 0.105]], 40), new THREE.MeshPhysicalMaterial({ color: warna, roughness: 0.12, clearcoat: 1 }))); g.add(pasangKaca(bubut([[0, 0], [0.0238, 0, 0.003], [0.0248, 0.074, 0.016], [0.0106, 0.099, 0.012], [0.0102, 0.128, 0.002], [0.0125, 0.130, 0.001], [0.0125, 0.135, 0.001], [0.0092, 0.135]], 48), B.kaca, 5)); g.userData = { g: V3(0, 0.048, 0), x: V3(0, 1, 0), r: 0.0255, bibir: V3(0.0105, 0.135, 0) }; return g; }

// ---- wadah ----
export const GELAS = { r: (y) => 0.0275 + 0.0085 * Math.min(1, Math.max(0, y) / 0.1), h: 0.1, dasar: 0.0085 };
export function gelas(B) { const g = pasangKaca(bubut([[0, 0.0005], [0.026, 0.0005, 0.002], [0.0285, 0.004, 0.003], [0.0378, 0.1055, 0.0008], [0.0368, 0.1068, 0.0008], [0.0360, 0.1055, 0.0006], [0.0275, 0.0095, 0.003], [0, 0.0085]], 72), B.kaca, 5); return g; }
export const CANGKIR = { r: (y) => 0.0465 * Math.pow(1 - Math.pow(1 - Math.min(1, Math.max(0.02, (y + 0.002) / 0.058)), 2.2), 0.55), h: 0.056 };
export function cangkir(B, m = B.keramik) { const g = new THREE.Group(), L = [], D = []; for (let i = 0; i <= 18; i++) { const y = i / 18 * 0.056; L.push([CANGKIR.r(y) + 0.0036, y + 0.0035]); D.push([CANGKIR.r(0.056 - y), 0.0605 - y]); } g.add(jala(gabung([bubut([[0, 0.0015], [0.0205, 0.0015], [0.0215, 0, 0.0008], [0.0245, 0, 0.0008], [0.0245, 0.0035], ...L, [0.0492, 0.0608, 0.0012], ...D, [0, 0.0045]], 96), pipaUbah([[-0.0455, 0.048, 0], [-0.062, 0.050, 0], [-0.0705, 0.038, 0], [-0.0625, 0.0235, 0], [-0.0390, 0.0165, 0]], (t) => [0.0036, 0.0058 + 0.0014 * Math.abs(t * 2 - 1)], 48, 16)]), m)); return g; }
export const CK = { r: (y) => 0.0255 + 0.004 * Math.min(1, y / 0.06), h: 0.06, dasar: 0.006 };
export function sloki(B) { return pasangKaca(bubut([[0, 0.0005], [0.0265, 0.0005, 0.002], [0.0275, 0.004, 0.002], [0.0315, 0.068, 0.0008], [0.0307, 0.069, 0.0006], [0.0298, 0.068, 0.0005], [0.0255, 0.0075, 0.003], [0, 0.0062]], 64), B.kacaTebal, 5); }
export function tatakan(B, m = B.keramik) { return jala(bubut([[0, 0.003], [0.026, 0.003], [0.027, 0, 0.0006], [0.0325, 0, 0.001], [0.036, 0.0035, 0.004], [0.0715, 0.0125, 0.004], [0.0735, 0.0145, 0.0009], [0.0715, 0.0158, 0.0012], [0.040, 0.0075, 0.006], [0.0285, 0.0062, 0.002], [0.027, 0.0048, 0.001], [0, 0.0048]], 96), m); }
export function mangkuk(B) { const L = [], D = []; const r = (y) => 0.062 * Math.pow(Math.min(1, (y + 0.004) / 0.06), 0.5); for (let i = 0; i <= 16; i++) { const y = i / 16 * 0.056; L.push([r(y) + 0.0035, y + 0.0045]); D.push([r(0.056 - y), 0.0615 - y]); } return jala(bubut([[0, 0.002], [0.026, 0.002], [0.027, 0], [0.031, 0, 0.0008], [0.031, 0.0045], ...L, [0.0655, 0.0622, 0.001], ...D, [0, 0.0055]], 96), B.keramik); }
export const MANGKUK = { r: (y) => 0.062 * Math.pow(Math.min(1, (y + 0.0045) / 0.06), 0.5), h: 0.056, dasar: 0.0055 };

// sendok panjang: gagang ke +y, pusat = ujung mangkuk sendok
export function sendok(B, pj = 0.18) {
  const g = new THREE.Group(), m = new THREE.SphereGeometry(1, 28, 16, 0, PI * 2, PI / 2, PI / 2), P = m.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x * 0.0125 * (1 - 0.12 * z), y * 0.0058, z * 0.0185); } m.computeVertexNormals(); geser(m, 0, 0.018, 0.0008, -PI / 2);
  g.add(jala(m, Object.assign(B.krom.clone(), { side: THREE.DoubleSide, roughness: 0.14 }))); g.add(jala(pipaUbah([[0, 0.034, 0.0008], [0, 0.044, 0.0036], [0, 0.07, 0.0036], [0, pj - 0.02, 0.0015], [0, pj, 0.0005]], (t) => [0.0011 + 0.0005 * t, 0.0021 + 0.0026 * Math.pow(t, 4)], 40, 12), B.krom)); g.userData = { u: V3(0, pj - 0.042, 0.002) }; return g;
}
// kocokan kawat: pusat = ujung bawah, gagang ke +y
export function kocokan(B) {
  const g = new THREE.Group(), L = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI, c = C(a), s = S(a), P = [[0.0036, 0.126], [0.0080, 0.104], [0.0160, 0.072], [0.0225, 0.040], [0.0195, 0.015], [0.0090, 0.0024]]; L.push(pipa([...P.map(([r, y]) => [c * r, y, s * r]), [0, 0.0004 * i, 0], ...P.slice().reverse().map(([r, y]) => [-c * r, y, -s * r])], 0.00072, 72, 6)); }
  g.add(jala(gabung([...L, bubut([[0, 0.121], [0.0060, 0.121, 0.001], [0.0062, 0.135, 0.001], [0, 0.136]], 28), bubut([[0, 0.235], [0.0078, 0.235, 0.0012], [0.0066, 0.241, 0.002], [0, 0.242]], 28), pipa([[-0.0022, 0.239, 0], [-0.0052, 0.252, 0], [-0.0040, 0.262, 0], [0, 0.2652, 0], [0.0040, 0.262, 0], [0.0052, 0.252, 0], [0.0022, 0.239, 0]], 0.0012, 40, 8)]), B.krom));
  g.add(jala(bubut([[0, 0.132], [0.0080, 0.132, 0.0016], [0.0098, 0.165, 0.02], [0.0098, 0.203, 0.02], [0.0086, 0.236, 0.0016], [0, 0.236]], 32), B.kayu)); g.userData = { u: V3(0, 0.163, 0) }; return g;
}
// dripper keramik beralur di atas server kaca. Pusat = alas server
export function seduhManual(B) {
  const g = new THREE.Group(); g.add(pasangKaca(bubut([[0, 0.0005], [0.050, 0.0005, 0.004], [0.0555, 0.018, 0.02], [0.050, 0.058, 0.02], [0.036, 0.078, 0.008], [0.038, 0.084, 0.0008], [0.0368, 0.084, 0.0006], [0.0345, 0.078, 0.008], [0.0485, 0.057, 0.02], [0.054, 0.018, 0.02], [0.0488, 0.002, 0.003], [0, 0.002]], 72), B.kaca, 5));
  const n = 96, H = 24, P = [], I = []; for (const sisi of [0, 1]) for (let j = 0; j <= H; j++) for (let i = 0; i <= n; i++) { const t = j / H, a = i / n * PI * 2, al = sisi ? 0 : Math.pow(Math.abs(S((a + t * 1.1) * 8)), 14) * 0.0009, r = 0.012 + t * 0.045 + (sisi ? 0.0032 : -al), y = 0.094 + t * 0.057; P.push(C(a) * r, y, S(a) * r); } const m = n + 1, k = (H + 1) * m; for (const s of [0, 1]) for (let j = 0; j < H; j++) for (let i = 0; i < n; i++) { const a = s * k + j * m + i, b = a + m; s ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } for (let i = 0; i < n; i++) { const a = H * m + i, b = k + a; I.push(a, a + 1, b, b, a + 1, b + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); q.setIndex(I); q.computeVertexNormals();
  g.add(jala(gabung([q, bubut([[0.0115, 0.094], [0.0385, 0.0875, 0.002], [0.0475, 0.0855, 0.0015], [0.0475, 0.0895, 0.0015], [0.018, 0.0985]], 72), pipaUbah([[-0.050, 0.137, 0], [-0.068, 0.138, 0], [-0.077, 0.124, 0], [-0.068, 0.108, 0], [-0.034, 0.104, 0]], () => [0.0035, 0.0062], 40, 14)]), B.keramik));
  // saringan kertas
  { const ks = bubut([[0.010, 0.0945], [0.0605, 0.1605]], 72); const o = jala(ks, B.kertas); g.add(o); } return g;
}

// ---- cairan di dalam wadah: badan berwarna bertingkat + permukaan. jr(y) = jari-jari dalam ----
export class Cairan {
  constructor(jr, dasar, n = 48, m = 14) {
    this.jr = jr; this.d0 = dasar; this.n = n; this.m = m; const N = (n + 1) * (m + 1), g = (this.g = new THREE.BufferGeometry()), I = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(I); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * 3), 3)); this.o = new THREE.Group();
    this.mt = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.05 }); this.b = new THREE.Mesh(g, this.mt); this.b.receiveShadow = true; this.b.castShadow = true; this.b.frustumCulled = false; this.o.add(this.b); this.p = new THREE.Mesh(new THREE.CircleGeometry(1, n).rotateX(-PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a1206, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 })); this.p.receiveShadow = true; this.o.add(this.p); this._c = new THREE.Color(); this._d = new THREE.Color();
  }
  // lapis: [[warna, tinggi m, lebur m]] dari bawah; atas = warna permukaan
  atur(lapis, atas) {
    let tot = 0; for (const l of lapis) tot += l[1]; this.y = this.d0 + tot; this.o.visible = tot > 0.0004; if (!this.o.visible) return; const { n, m, _c: c, _d: d } = this, P = this.g.attributes.position, N = this.g.attributes.normal, W = this.g.attributes.color;
    for (let j = 0; j <= m; j++) { const h = tot * j / m, y = this.d0 + h, r = this.jr(y) - 0.0004; let t = 0, k = 0; while (k < lapis.length - 1 && h > t + lapis[k][1]) t += lapis[k++][1]; c.set(lapis[k][0]); const bt = t + lapis[k][1], lb = 0.006; if (k < lapis.length - 1 && bt - h < lb) c.lerp(d.set(lapis[k + 1][0]), 0.5 * (1 - (bt - h) / lb)); if (k && h - t < lb) c.lerp(d.set(lapis[k - 1][0]), 0.5 * (1 - (h - t) / lb)); for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, q = j * (n + 1) + i; P.setXYZ(q, C(a) * r, y, S(a) * r); N.setXYZ(q, C(a), 0.05, S(a)); W.setXYZ(q, c.r, c.g, c.b); } }
    P.needsUpdate = N.needsUpdate = W.needsUpdate = true; const r = this.jr(this.y) - 0.0004; this.p.position.y = this.y; this.p.scale.set(r, 1, r); if (atas !== undefined) this.p.material.color.set(atas);
  }
}
// ---- aliran zat cair: pipa yang bergoyang halus, makin ke bawah makin ramping, dari titik a jatuh ke b ----
export class Aliran {
  constructor(warna, r = 0.002, tb = 0) { this.n = 26; this.m = 12; this.r = r; const n = this.n, m = this.m, g = (this.g = new THREE.BufferGeometry()), I = []; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3)); this.mt = tb ? Object.assign(kaca(warna, 0.34), { side: THREE.FrontSide }) : new THREE.MeshPhysicalMaterial({ color: warna, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 }); this.o = new THREE.Mesh(g, this.mt); this.o.frustumCulled = false; this.o.castShadow = !tb; this.o.renderOrder = tb ? 9 : 0; this.o.visible = false; }
  // v = kecepatan mendatar awal (m/s) ke arah b; tebal 0..1
  atur(a, b, t, tebal = 1, goyang = 1) {
    const o = this.o; if (!a || tebal <= 0.01) { o.visible = false; return; } o.visible = true; const { n, m } = this, P = this.g.attributes.position, N = this.g.attributes.normal, h = Math.max(0.002, a.y - b.y); let px = a.x, pz = a.z; for (let j = 0; j <= n; j++) { const u = j / n, jt = Math.sqrt(u), y = a.y - h * u, k = u * (1 - u) * 4, gx = (S(t * 23 + u * 9) * 0.00025 + S(t * 37 - u * 21) * 0.00016) * goyang * k * Math.min(1, h / 0.05), gz = C(t * 19 + u * 11) * 0.00022 * goyang * k, x = a.x + (b.x - a.x) * jt + gx, z = a.z + (b.z - a.z) * jt + gz, kj = Math.sqrt(tebal), rr = this.r * kj * (0.55 + 0.45 / Math.sqrt(1 + u * h * 60)) * (1 + 0.07 * S(t * 41 - u * 26) * goyang) * (u > 0.96 ? 1 + (u - 0.96) * 6 : 1); for (let i = 0; i <= m; i++) { const q = i / m * PI * 2, e = j * (m + 1) + i; P.setXYZ(e, x + C(q) * rr, y, z + S(q) * rr); N.setXYZ(e, C(q), 0, S(q)); } px = x; pz = z; } P.needsUpdate = N.needsUpdate = true;
  }
}

// ---- penggiling: rumah cor hitam, corong biji kaca, garpu tempat portafilter. Pusat = alas; muka kerja ke -z ----
export function penggiling(B, padat = 1) {
  const g = new THREE.Group(); g.add(jala(gabung([geser(kotak(0.165, 0.022, 0.225, 0.009), 0, 0.011, -0.02), geser(kotak(0.115, 0.245, 0.135, 0.028, 5), 0, 0.140, 0.035), geser(kotak(0.135, 0.085, 0.165, 0.030, 5), 0, 0.283, 0.022), geser(bubut([[0, -0.012], [0.040, -0.012, 0.004], [0.050, 0.008, 0.004], [0.050, 0.02], [0, 0.02]], 56), 0, 0.330, 0.022)]), B.cor));
  // cincin pengatur halus-kasar, bergerigi dan berangka
  const gir = []; for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; gir.push(geser(new THREE.BoxGeometry(0.0025, 0.013, 0.0022), C(a) * 0.0565, 0.3565, 0.022 + S(a) * 0.0565, 0, -a)); } g.add(jala(gabung([geser(bubut([[0.03, 0], [0.0555, 0, 0.0015], [0.0565, 0.015, 0.0015], [0.05, 0.0175, 0.001], [0.03, 0.0175]], 64), 0, 0.3488, 0.022), ...gir]), B.bajaTua));
  // corong keluar + garpu + tombol
  g.add(jala(gabung([geser(kotak(0.046, 0.052, 0.055, 0.010, 4), 0, 0.262, -0.068), geser(bubut([[0.0135, 0], [0.0165, 0.002, 0.001], [0.0215, 0.034, 0.003], [0.019, 0.036], [0.0125, 0.003]], 40), 0, 0.2105, -0.078)]), B.krom)); const gp = jala(gabung([...[-1, 1].map((s) => pipa([[s * 0.030, 0.1235, -0.030], [s * 0.0405, 0.1228, -0.060], [s * 0.0405, 0.1228, -0.098], [s * 0.034, 0.1235, -0.112]], 0.0038, 24, 12, 1)), geser(kotak(0.092, 0.018, 0.012, 0.004), 0, 0.1235, -0.030)]), B.krom); g.add(gp); g.add(jala(geser(bubut([[0, 0], [0.010, 0, 0.001], [0.0095, 0.006, 0.002], [0, 0.0068]], 28), 0, 0.176, -0.0325, -PI / 2), B.merah));
  // corong biji dan isinya
  const cr = [[0.034, 0.3665], [0.040, 0.372, 0.004], [0.078, 0.438, 0.012], [0.082, 0.520, 0.002], [0.0805, 0.5205, 0.0006], [0.0762, 0.438, 0.012], [0.0385, 0.373, 0.004], [0.0325, 0.3665]]; g.add(geser2(pasangKaca(bubut(cr, 72), B.kacaTebal, 5), 0, 0, 0.022)); g.add(jala(geser(bubutTurun([[0, 0.012], [0.079, 0.012, 0.002], [0.0855, 0.009, 0.001], [0.0855, 0, 0.001], [0.080, -0.001]], 64), 0, 0.5205, 0.022), B.hitam));
  const L = [], n = padat ? 560 : 260, rs = (y) => (y < 0.438 ? 0.0385 + (y - 0.373) / 0.065 * 0.036 : 0.0755); for (let i = 0; i < n; i++) { const dl = i > n * 0.62, y = dl ? 0.482 + acak(i) * 0.006 : 0.376 + Math.pow(acak(i * 1.7), 0.75) * 0.106, r = (rs(y) - 0.005) * (dl ? Math.sqrt(acak(i * 2.1)) : 0.93 + acak(i * 2.1) * 0.08), a = acak(i * 3.3) * PI * 2; L.push([C(a) * r, y, 0.022 + S(a) * r]); } const bj = tumpukBiji(B.biji, L, padat ? 14 : 8); g.add(bj); g.add(jala(geser(bubut([[0, 0.372], [0.034, 0.374], [0.068, 0.438], [0.0695, 0.479], [0, 0.481]], 32), 0, 0, 0.022), new THREE.MeshStandardMaterial({ color: 0x1c0c05, roughness: 0.7 }), 0));
  g.userData = { biji: bj, garpuM: gp, mulut: V3(0, 0.2105, -0.078), garpu: V3(0, 0.136, -0.078) }; return g;
}
const geser2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// ---- mesin espresso dua kepala. Pusat = alas tengah; muka kerja ke -z ----
export const KEPALA_X = 0.165, UJUNG_UAP = V3(-0.345, 0.178, -0.275); // letak kepala seduh, ujung pipa uap kanan (sisi kanan barista = -x)
export function mesinEspresso(B, nama = 'KAYUH') {
  const g = new THREE.Group(), krom = [], baja = [], hitam = [], kr = (q) => krom.push(q), bj = (q) => baja.push(q), ht = (q) => hitam.push(q);
  for (const a of [-0.31, 0.31]) for (const b of [-0.17, 0.17]) ht(geser(bubut([[0, 0], [0.021, 0, 0.002], [0.018, 0.022, 0.002], [0, 0.022]], 28), a, 0, b));
  bj(geser(kotak(0.76, 0.075, 0.46, 0.010), 0, 0.058, 0)); g.add(jala(geser(kotak(0.735, 0.30, 0.225, 0.022, 5), 0, 0.245, 0.112), B.merah)); bj(geser(kotak(0.72, 0.275, 0.012, 0.004), 0, 0.235, -0.006)); // dada mesin
  for (const s of [-1, 1]) kr(geser(kotak(0.016, 0.40, 0.45, 0.007), s * 0.379, 0.225, 0)); bj(geser(kotak(0.775, 0.052, 0.47, 0.016, 5), 0, 0.420, 0)); kr(geser(kotak(0.742, 0.010, 0.006, 0.0025), 0, 0.392, -0.236)); kr(geser(kotak(0.742, 0.010, 0.006, 0.0025), 0, 0.447, -0.236));
  // panel atas berisi pengukur, saklar, dan lampu
  bj(geser(kotak(0.735, 0.062, 0.115, 0.010), 0, 0.366, -0.165));
  // pagar cangkir
  { const y = 0.482, P = [[-0.37, y, -0.215], [-0.37, y, 0.215], [0.37, y, 0.215], [0.37, y, -0.215]]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; kr(pipa([a, [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2], b], 0.004, 4, 10, 1)); kr(geser(new THREE.CylinderGeometry(0.0035, 0.0035, 0.04, 10), a[0], 0.462, a[2])); } }
  // nampan tetes: bak dan kisi-kisi
  bj(geser(kotak(0.742, 0.012, 0.215, 0.004), 0, 0.092, -0.135)); ht(geser(new THREE.BoxGeometry(0.715, 0.002, 0.190), 0, 0.0992, -0.135)); for (let i = 0; i < 48; i++) kr(geser(kotak(0.0052, 0.004, 0.196, 0.0018, 2), -0.3525 + i * 0.015, 0.1035, -0.135)); for (const z of [-0.236, -0.034]) kr(geser(kotak(0.735, 0.006, 0.007, 0.002), 0, 0.1035, z));
  // kepala seduh
  for (const s of [-1, 1]) { const x = s * KEPALA_X; kr(geser(kotak(0.092, 0.062, 0.10, 0.022, 6), x, 0.318, -0.055)); kr(geser(bubutTurun([[0, 0.052], [0.030, 0.052, 0.006], [0.042, 0.040, 0.008], [0.046, 0.020, 0.004], [0.046, -0.004, 0.002], [0.0435, -0.010, 0.002], [0.0435, -0.020, 0.002], [0.039, -0.022, 0.001], [0.037, -0.016], [0, -0.016]], 72), x, 0.300, -0.115)); kr(geser(bubut([[0, 0], [0.0095, 0, 0.001], [0.0095, 0.010, 0.001], [0.0065, 0.013, 0.002], [0, 0.0135]], 6), x, 0.350, -0.115));
    // tuas seduh di samping kepala
    kr(geser(bubut([[0, -0.012], [0.0115, -0.012, 0.002], [0.0115, 0.016, 0.002], [0, 0.016]], 28), x - 0.056, 0.318, -0.115, 0, 0, PI / 2)); }
  // pipa uap + bola sendi + kenop
  for (const s of [-1, 1]) { const x = s * 0.318; kr(geser(new THREE.SphereGeometry(0.0145, 28, 18), x, 0.336, -0.198)); kr(geser(bubut([[0, 0], [0.012, 0, 0.001], [0.0135, 0.018, 0.002], [0, 0.018]], 28), x, 0.340, -0.198)); kr(pipa([[x, 0.334, -0.198], [x + s * 0.004, 0.318, -0.212], [x + s * 0.012, 0.288, -0.236], [x + s * 0.0215, 0.232, -0.262], [x + s * 0.0265, 0.192, -0.2735]], 0.0046, 48, 16)); kr(geser(bubut([[0, 0], [0.0032, 0.0006, 0.001], [0.0058, 0.007, 0.002], [0.0054, 0.016], [0, 0.016]], 24), s * 0.345, 0.178, -0.275, 0.09, 0, s * -0.05)); ht(pipa([[x + s * 0.0092, 0.297, -0.2292], [x + s * 0.0138, 0.279, -0.2412], [x + s * 0.0178, 0.255, -0.2525]], 0.0088, 18, 18, 1));
    const gr = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; gr.push(geser(kotak(0.0062, 0.0062, 0.030, 0.0026, 2), x + C(a) * 0.0195, 0.366 + S(a) * 0.0195, -0.250, 0, 0, a)); } ht(gabung([geser(bubut([[0, 0], [0.0205, 0, 0.003], [0.0195, 0.034, 0.004], [0, 0.034]], 40), x, 0.366, -0.232, -PI / 2), ...gr])); kr(geser(bubut([[0, 0], [0.0125, 0, 0.0006], [0.012, 0.0015, 0.0006], [0, 0.002]], 32), x, 0.366, -0.2662, -PI / 2)); }
  // pengukur tekanan
  const muka = teks(kanvas(256, 256, (c) => { c.fillStyle = '#f7f4ea'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.lineWidth = 9; c.strokeStyle = '#3f8f4a'; c.beginPath(); c.arc(0, 0, 92, PI * 0.75 + 8 / 16 * PI * 1.5, PI * 0.75 + 10 / 16 * PI * 1.5); c.stroke(); c.strokeStyle = '#1a1a1a'; c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 26px "Barlow Condensed", sans-serif'; for (let i = 0; i <= 16; i++) { const a = PI * 0.75 + i / 16 * PI * 1.5; c.lineWidth = i % 4 ? 2 : 5; c.beginPath(); c.moveTo(C(a) * 100, S(a) * 100); c.lineTo(C(a) * (i % 4 ? 88 : 82), S(a) * (i % 4 ? 88 : 82)); c.stroke(); if (i % 4 === 0) c.fillText(String(i), C(a) * 62, S(a) * 62); } c.font = '600 22px "Barlow Condensed", sans-serif'; c.fillText('bar', 0, 46); }));
  g.userData.jarum = []; for (const x of [-0.045, 0.045]) { kr(geser(bubut([[0.0275, 0], [0.0325, 0, 0.001], [0.0315, 0.012, 0.002], [0.0275, 0.013, 0.001], [0.0265, 0.006]], 56), x, 0.366, -0.2215, -PI / 2)); const d = new THREE.Mesh(new THREE.CircleGeometry(0.0272, 48), new THREE.MeshPhysicalMaterial({ map: muka, roughness: 0.6, clearcoat: 1, clearcoatRoughness: 0.03 })); d.position.set(x, 0.366, -0.2285); d.rotation.y = PI; g.add(d); const j = new THREE.Group(); j.position.set(x, 0.366, -0.2300); j.rotation.y = PI; const w = new THREE.Mesh(gabung([geser(new THREE.BoxGeometry(0.0225, 0.0012, 0.0006), 0.0075, 0, 0), new THREE.CylinderGeometry(0.0028, 0.0028, 0.001, 16).rotateX(PI / 2)]), new THREE.MeshStandardMaterial({ color: 0xb01c12, roughness: 0.5 })); j.add(w); g.add(j); g.userData.jarum.push(w); }
  // saklar dan lampu
  for (const x of [-0.125, 0.125]) ht(geser(kotak(0.022, 0.032, 0.008, 0.003), x, 0.366, -0.2255)); const lp = jala(geser(new THREE.SphereGeometry(0.0052, 18, 12), -0.165, 0.366, -0.2235), new THREE.MeshStandardMaterial({ color: 0x1a7a34, emissive: 0x38ff70, emissiveIntensity: 1.6 }), 0); g.add(lp);
  // pelat nama
  const pn = teks(kanvas(512, 96, (c) => { const q = c.createLinearGradient(0, 0, 0, 96); q.addColorStop(0, '#7e1a10'); q.addColorStop(1, '#5c0f08'); c.fillStyle = q; c.fillRect(0, 0, 512, 96); c.strokeStyle = '#d9b36a'; c.lineWidth = 5; c.strokeRect(6, 6, 500, 84); c.fillStyle = '#ecd29a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px "Barlow Condensed", sans-serif'; c.letterSpacing = '12px'; c.fillText(nama, 262, 52); })), pl = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.0245), new THREE.MeshPhysicalMaterial({ map: pn, roughness: 0.35, metalness: 0.3, clearcoat: 1 })); pl.position.set(0, 0.420, -0.2358); pl.rotation.y = PI; g.add(pl);
  g.add(jala(gabung(krom), B.krom)); g.add(jala(gabung(baja), B.baja)); g.add(jala(gabung(hitam), B.hitam));
  // tuas yang bisa bergerak di kepala kanan barista
  const tu = new THREE.Group(); tu.position.set(-KEPALA_X - 0.070, 0.318, -0.115); tu.add(jala(pipa([[0, 0, 0], [-0.004, -0.004, -0.016], [-0.006, -0.010, -0.040], [-0.006, -0.012, -0.058]], 0.0036, 20, 12, 1), B.krom)); tu.add(jala(geser(new THREE.SphereGeometry(0.0095, 24, 16), -0.006, -0.012, -0.064), B.hitam)); g.add(tu); g.userData.tuas = tu;
  return g;
}
