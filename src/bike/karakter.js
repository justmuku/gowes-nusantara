// Manusia berkulit (skinned mesh). Bentuk & tekstur dari tools/karakter (bahan dasar MakeHuman, CC0).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4();
export let CHR = null; // data karakter pemain
const tex = {};
const gambar = (n, srgb) => (tex[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(t); }; i.onerror = () => no(new Error('gagal memuat ' + n)); i.src = `./char/${n}.webp`; }));
export const T = {};
export async function muatKarakter() {
  const [j, b] = await Promise.all([fetch('./char/pemain.json').then((r) => r.json()), fetch('./char/pemain.bin').then((r) => r.arrayBuffer())]);
  await Promise.all(['kepala', 'kulit', 'kaos', 'celana', 'jersey', 'bib', 'sepatu', 'kauskaki', 'mata', 'bulu', 'rambut'].map(async (n) => { T[n] = await gambar(n, true); })); await Promise.all(['kaos_n', 'celana_n', 'jersey_n', 'bib_n'].map(async (n) => { T[n] = await gambar(n, false); }));
  const geo = {}; for (const [n, m] of Object.entries(j.bagian)) geo[n] = bacaGeo(b, m); CHR = { ...j, geo, R: Object.fromEntries(Object.entries(j.sendi).map(([k, v]) => [k, V(...v)])), ix: Object.fromEntries(j.tulang.map((t, i) => [t, i])) };
}
export function bacaGeo(buf, m) { // posisi/uv terkuantisasi -> dikembalikan ke meter supaya normal & skinning tetap sederhana
  const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, m.p, m.n * 4), p = new Float32Array(m.n * 3), t = new Uint16Array(buf, m.uv, m.n * 2), uv = new Float32Array(m.n * 2); for (let i = 0; i < m.n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = m.lo[k] + q[i * 4 + k] / 65535 * m.sc[k]; for (let k = 0; k < 2; k++) uv[i * 2 + k] = m.tl[k] + t[i * 2 + k] / 65535 * m.ts[k]; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, m.no, m.n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(buf, m.ao, m.n), 1, true));
  if (m.zn !== undefined) g.setAttribute('zn', new THREE.BufferAttribute(new Uint8Array(buf, m.zn, m.n), 1));
  if (m.si !== undefined) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, m.si, m.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, m.sw, m.n * 4), 4, true)); }
  g.setIndex(new THREE.BufferAttribute(m.n < 65536 ? new Uint16Array(buf, m.ix, m.ni) : new Uint32Array(buf, m.ix, m.ni), 1)); g.computeBoundingSphere(); return g;
}
// kain: map.r = terang, .g = topeng warna aksen, .b = topeng putih/sol; warna diatur pemain
export function bahanKain(map, nmap, c1, c2, c3, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[map], normalMap: nmap ? T[nmap] : null, roughness: o.r ?? 0.86, metalness: 0, side: THREE.DoubleSide, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1) }); const u = { k1: { value: new THREE.Color(c1) }, k2: { value: new THREE.Color(c2) }, k3: { value: new THREE.Color(c3 || '#f2f2ee') } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); pakaiAO(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform vec3 k1,k2,k3;').replace('#include <map_fragment>', 'vec4 tk=texture2D(map,vMapUv); vec3 kk=mix(mix(k1,k2,tk.g),k3,tk.b); diffuseColor.rgb*=kk*(tk.r*1.22)*vAo; float bulu=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0); diffuseColor.rgb+=kk*bulu*0.10;'); }; m.customProgramCacheKey = () => 'kain' + (nmap ? 1 : 0); return m;
}
const pakaiAO = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute float ao; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo=mix(0.32,1.0,ao);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vAo;'); };
// kulit: cahaya sedikit "tembus" di batas gelap-terang (merah hangat) + minyak halus
export function bahanKulit(map, warna, rata, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[map], roughness: o.r ?? 0.56, metalness: 0 }), a = new THREE.Color(`rgb(${rata.map(Math.round).join(',')})`), w = new THREE.Color(warna); m.color.setRGB(w.r / a.r, w.g / a.g, w.b / a.b);
  m.onBeforeCompile = (s) => { pakaiAO(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb*=mix(vec3(0.62,0.40,0.34),vec3(1.0),smoothstep(0.3,1.0,vAo));')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { float nl=dot(normal,directionalLights[0].direction); float w=clamp((nl+0.38)/1.38,0.0,1.0); w=w*w-clamp(nl,0.0,1.0)*0.72; reflectedLight.directDiffuse+=max(w,0.0)*directionalLights[0].color*diffuseColor.rgb*vec3(0.95,0.34,0.20)*0.13*vAo; }
      #endif`); }; m.customProgramCacheKey = () => 'kulit'; return m;
}
export function bahanRambut(map, o = {}) { const m = new THREE.MeshStandardMaterial({ map: T[map], roughness: 0.42, metalness: 0, alphaTest: o.at ?? 0.35, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { pakaiAO(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb*=vAo;').replace('#include <alphatest_fragment>', 'diffuseColor.a=(diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),0.0001)+0.5; if(diffuseColor.a<0.5) discard; diffuseColor.a=1.0;'); }; m.customProgramCacheKey = () => 'rambut'; return m; }
// rangka: tiap tulang = matriks (sekarang x kebalikan istirahat), ditulis langsung
export class Rangka {
  constructor(n) { this.n = n; this.m = Array.from({ length: n }, M4); const bones = this.m.map(() => new THREE.Bone()); this.sk = new THREE.Skeleton(bones, bones.map(M4)); this.sk.update = () => { if (this.kotor) { this.m.forEach((x, i) => x.toArray(this.sk.boneMatrices, i * 16)); if (this.sk.boneTexture) this.sk.boneTexture.needsUpdate = true; this.kotor = false; } }; this.kotor = true; }
  mesh(geo, mat, nama) { const s = new THREE.SkinnedMesh(geo, mat); s.bindMode = THREE.DetachedBindMode; s.skeleton = this.sk; s.bindMatrix.identity(); s.bindMatrixInverse.identity(); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; s.name = nama; return s; }
}
export { V, Q, M4 };
