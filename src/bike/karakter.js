// Manusia berkulit (skinned mesh). Bentuk & tekstur dari tools/karakter (bahan dasar MakeHuman, CC0).
import { bin } from '../core/unduh.js';
import * as THREE from 'three';
import { terang } from '../gfx/material.js';
import { M4, siapkan } from '../orang/boneka.js';
import { siapDesain } from './desain.js';
export const CHRS = {}; // karakter pemain yang sudah dimuat: id -> { sendi, geo, rata, ... }
// ---- katalog karakter & lemari ----
export const TOKOH = { pria: { nama: 'Bagas', ket: 'Tukang antar paling rajin se-kampung', rambut: ['short01', 'short03', 'short04'] }, wanita: { nama: 'Sari', ket: 'Lincah di tanjakan, jago di pasar', rambut: ['ponytail01', 'bob01', 'long01'] }, bapak: { nama: 'Pak Slamet', ket: 'Perut boleh maju, gowes jalan terus', rambut: ['short02', 'short01', 'short03'] } };
const GEO = { pria: ['pemain', 'pria'], wanita: ['wanita'], bapak: ['bapak'] }, SRGB = (n) => !n.endsWith('_n') && !n.startsWith('rambut_');
const tex = {}, jl = {};
export const T = {};
export const gambar = (n) => (tex[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); if (SRGB(n)) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; T[n] = t; ok(t); }; i.onerror = () => { delete tex[n]; no(new Error('gagal memuat ' + n)); }; i.src = `./char/${n}.webp`; }));
export async function muatTubuh(id) {
  if (CHRS[id]) return CHRS[id]; return (jl[id] ||= (async () => { const F = await Promise.all(GEO[id].map((n) => Promise.all([fetch(`./char/${n}.json`).then((r) => r.json()), bin(`./char/${n}.bin`)]))), geo = {}; for (const [j, b] of F) for (const [n, m] of Object.entries(j.bagian)) geo[n] = bacaGeo(b, m); const j = F[0][0]; if (id === 'pria') { delete geo.rambut; } return (CHRS[id] = { id, ...siapkan(j, j.tulang), geo, rata: j.rata, tudung: j.tudung }); })());
}
// tekstur yang dibutuhkan satu gaya
export function perlu(s) { const L = [s.karakter === 'pria' || !s.karakter ? 'kepala' : 'kepala_' + s.karakter, 'kulit', 'mata', 'bulu', 'topeng_' + (s.karakter || 'pria'), 'rambut_' + rambutDari(s)]; const A = { kaos: ['kaos', 'kaos_n'], jersey: ['jersey', 'jersey_n'], flanel: ['flanel', 'kemeja_n'], batik: ['batik', 'kemeja_n'], kemeja: ['kemeja', 'kemeja_n'], jaket: ['jaket', 'jaket_n'] }; L.push(...(A[s.atasan] || A.kaos)); L.push(...(s.bawahan === 'bib' ? ['bib', 'bib_n'] : ['celana', 'celana_n'])); L.push(...(s.kaki === 'sandal' ? ['sandal'] : ['sepatu', 'kauskaki'])); if (s.sarung || s.kerudung) L.push('kauskaki'); return [...new Set(L)]; }
export const rambutDari = (s) => { const R = TOKOH[s.karakter || 'pria'].rambut; return R[(s.rambut || 0) % R.length]; };
// penutup kepala baru: satu berkas untuk semua karakter, dipindahkan ke tiap kepala memakai tabel jari-jari (tools/karakter/topi_baru.py)
export const TOPI = {}; let jt = null;
const muatTopi = () => (jt ||= (async () => { try { const [j, b] = await Promise.all([fetch('./char/topi.json').then((r) => r.json()), bin('./char/topi.bin')]); for (const [n, m] of Object.entries(j.bagian)) TOPI[n] = bacaGeo(b, m); TOPI.meta = j; } catch (e) { jt = null; throw e; } })());
export const muatGaya = (s) => Promise.all([muatTubuh(s.karakter || 'pria').then((C) => siapDesain(s, C.geo)), muatTopi(), ...perlu(s).map(gambar)]);
export function bacaGeo(buf, m) { // posisi/uv terkuantisasi -> dikembalikan ke meter supaya normal & skinning tetap sederhana
  const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, m.p, m.n * 4), p = new Float32Array(m.n * 3), t = new Uint16Array(buf, m.uv, m.n * 2), uv = new Float32Array(m.n * 2); for (let i = 0; i < m.n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = m.lo[k] + q[i * 4 + k] / 65535 * m.sc[k]; for (let k = 0; k < 2; k++) uv[i * 2 + k] = m.tl[k] + t[i * 2 + k] / 65535 * m.ts[k]; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, m.no, m.n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(buf, m.ao, m.n), 1, true));
  if (m.zn !== undefined) g.setAttribute('zn', new THREE.BufferAttribute(new Uint8Array(buf, m.zn, m.n), 1));
  if (m.si !== undefined) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, m.si, m.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, m.sw, m.n * 4), 4, true)); }
  g.setIndex(new THREE.BufferAttribute(m.n < 65536 ? new Uint16Array(buf, m.ix, m.ni) : new Uint32Array(buf, m.ix, m.ni), 1)); g.computeBoundingSphere(); return g;
}
// kain: map.r = terang, .g = topeng warna aksen, .b = topeng putih/sol; warna diatur pemain
export function bahanKain(map, nmap, c1, c2, c3, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[map], normalMap: nmap ? T[nmap] : null, roughness: o.r ?? 0.86, metalness: 0, side: THREE.DoubleSide, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1) }); const u = { k1: { value: new THREE.Color(c1) }, k2: { value: new THREE.Color(c2) }, k3: { value: new THREE.Color(c3 || '#f2f2ee') } }, ds = o.ds; if (ds) { u.ds = { value: ds.tex }; m.userData.lepas = ds.lepas; } // ds: lembar desain pemain, menimpa warna kain
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); pakaiAO(s); if (ds) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec2 pl; varying vec2 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPl=pl;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform vec3 k1,k2,k3;' + (ds ? 'uniform sampler2D ds; varying vec2 vPl;' : '')).replace('#include <map_fragment>', 'vec4 tk=texture2D(map,vMapUv); vec3 kk=mix(mix(k1,k2,tk.g),k3,tk.b); ' + (ds ? 'vec4 dz=texture2D(ds,vPl); kk=kk*(1.0-dz.a)+dz.rgb; { vec4 tb=texture2D(map,vMapUv,4.0); tk.r=mix(tk.r,tb.r,smoothstep(0.0,0.06,max(tb.g,tb.b))*dz.a); } ' : '') + 'diffuseColor.rgb*=kk*(tk.r*1.22)*vAo; float bulu=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0); diffuseColor.rgb+=kk*bulu*0.10; if(!gl_FrontFacing) diffuseColor.rgb*=0.5;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \?/, '( gl_FrontFacing || dot( vNormal, vViewPosition ) > 0.0 ) ?')); }; m.customProgramCacheKey = () => 'kain2' + (nmap ? 1 : 0) + (ds ? 'd' : ''); return m;
}
const pakaiAO = (s) => { terang(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute float ao; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo=mix(0.32,1.0,ao);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vAo;'); };
// kulit: cahaya sedikit "tembus" di batas gelap-terang (merah hangat) + minyak halus
export function bahanKulit(map, warna, rata, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[map], roughness: o.r ?? 0.56, metalness: 0 }), a = new THREE.Color(`rgb(${rata.map(Math.round).join(',')})`), w = new THREE.Color(warna); m.color.setRGB(w.r / a.r, w.g / a.g, w.b / a.b);
  const tp = o.tp && T[o.tp], wr = { value: new THREE.Color(o.rambut || '#1f1a17') }; // tp: topeng kepala, bagian yang dicat rambut ikut warna rambut pemain
  m.onBeforeCompile = (s) => { pakaiAO(s); if (tp) { s.uniforms.tp = { value: tp }; s.uniforms.wr = wr; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform sampler2D tp; uniform vec3 wr;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n ' + (tp ? 'vec3 kt=texture2D(tp,vMapUv).rgb; diffuseColor.rgb=mix(diffuseColor.rgb,wr*(0.42+9.0*texture2D(map,vMapUv).g),kt.r);' : '') + ' diffuseColor.rgb*=mix(vec3(0.62,0.40,0.34),vec3(1.0),smoothstep(0.3,1.0,vAo));')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { float nl=dot(normal,directionalLights[0].direction); float w=clamp((nl+0.38)/1.38,0.0,1.0); w=w*w-clamp(nl,0.0,1.0)*0.72; reflectedLight.directDiffuse+=max(w,0.0)*directionalLights[0].color*diffuseColor.rgb*vec3(0.95,0.34,0.20)*0.13*vAo; }
      #endif`); }; m.customProgramCacheKey = () => 'kulit' + (tp ? 't' : ''); return m;
}
export const bahanMata = () => { const m = new THREE.MeshStandardMaterial({ map: T.mata, roughness: 0.08, envMapIntensity: 1.3 }); m.onBeforeCompile = (s) => { terang(s); }; m.customProgramCacheKey = () => 'mata'; return m; };
// bulu mata: kartu bergambar biasa
export function bahanBulu(map, o = {}) { const m = new THREE.MeshStandardMaterial({ map: T[map], color: o.warna || '#ffffff', roughness: 0.42, metalness: 0, alphaTest: o.at ?? 0.35, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { pakaiAO(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb*=vAo;').replace('#include <alphatest_fragment>', TAJAM); }; m.customProgramCacheKey = () => 'bulu'; return m; }
const TAJAM = 'diffuseColor.a=(diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),0.0001)+0.5; if(diffuseColor.a<0.5) discard; diffuseColor.a=1.0;';
// rambut: peta helai dari tools/karakter/rambut.py (R terang gelap helai, GB arah helai, A tepi). Kilapnya memanjang melintasi helai (Kajiya-Kay, dua lapis), bukan bulatan seperti plastik
export function bahanRambut(map, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[map], color: o.warna || '#ffffff', roughness: 0.82, metalness: 0, envMapIntensity: 0.55, alphaTest: o.at ?? 0.38, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    pakaiAO(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n vec3 hD; float hL;')
      .replace('#include <map_fragment>', 'vec4 hT=texture2D(map,vMapUv); hL=hT.r; diffuseColor.a*=hT.a; diffuseColor.rgb*=(0.16+1.5*hL*hL)*vAo;').replace('#include <alphatest_fragment>', TAJAM)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 t0=dFdx(vMapUv), t1=dFdy(vMapUv); float dt=t0.x*t1.y-t0.y*t1.x, sg=dt<0.0?-1.0:1.0; vec3 Tu=(q0*t1.y-q1*t0.y)*sg, Tv=(q1*t0.x-q0*t1.x)*sg; Tu/=max(length(Tu),1e-9); Tv/=max(length(Tv),1e-9);
          vec2 c2=hT.gb*2.0-1.0; float a=0.5*atan(c2.y,c2.x); hD=Tu*cos(a)+Tv*sin(a); hD-=normal*dot(hD,normal); hD/=max(length(hD),1e-5);
          vec2 e=vec2(-sin(a),cos(a))/1024.0; float rl=texture2D(map,vMapUv+e*1.2).r-texture2D(map,vMapUv-e*1.2).r, jr=1.0-smoothstep(0.0012,0.006,length(fwidth(vMapUv))); vec3 Sg=normalize(Tv*cos(a)-Tu*sin(a)); normal=normalize(normal-Sg*rl*0.85*jr); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { vec3 L=directionalLights[0].direction, Vw=normalize(vViewPosition), Hf=normalize(L+Vw), Lc=directionalLights[0].color; float nl=clamp(dot(normal,L),0.0,1.0); vec3 lj=BRDF_Lambert(material.diffuseColor)*Lc*max(nl,0.02); float by=clamp(dot(reflectedLight.directDiffuse,vec3(1.0))/max(dot(lj,vec3(1.0)),1e-5),0.0,1.0)*smoothstep(0.0,0.25,nl);
        float g=(hL-0.5); vec3 t1=normalize(hD+normal*g*0.44), t2=normalize(hD+normal*g*0.70); float d1=dot(t1,Hf), d2=dot(t2,Hf), s1=pow(max(1.0-d1*d1,0.0),70.0), s2=pow(max(1.0-d2*d2,0.0),22.0);
        reflectedLight.directSpecular*=0.0; reflectedLight.directSpecular+=Lc*by*vAo*(vec3(0.030,0.028,0.026)*s1*(0.25+1.4*hL)+(diffuse*0.22+vec3(0.0028,0.0024,0.0021))*s2*(0.2+1.5*hL)); }
      #endif
      reflectedLight.indirectSpecular*=0.25+0.9*hL;`);
  }; m.customProgramCacheKey = () => 'rambut'; return m;
}
// rangka: tiap tulang = matriks (sekarang x kebalikan istirahat), ditulis langsung
export class Rangka {
  constructor(n, m) { this.n = n; this.m = m || Array.from({ length: n }, M4); const bones = this.m.map(() => new THREE.Bone()); this.sk = new THREE.Skeleton(bones, bones.map(M4)); this.sk.update = () => { if (this.kotor) { this.m.forEach((x, i) => x.toArray(this.sk.boneMatrices, i * 16)); if (this.sk.boneTexture) this.sk.boneTexture.needsUpdate = true; this.kotor = false; } }; this.kotor = true; }
  mesh(geo, mat, nama) { const s = new THREE.SkinnedMesh(geo, mat); s.bindMode = THREE.DetachedBindMode; s.skeleton = this.sk; s.bindMatrix.identity(); s.bindMatrixInverse.identity(); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; s.name = nama; return s; }
}
