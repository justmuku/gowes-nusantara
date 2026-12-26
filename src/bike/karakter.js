// Manusia berkulit (skinned mesh). Bentuk & tekstur dari tools/karakter (bahan dasar MakeHuman, CC0).
import { bin } from '../core/unduh.js';
import * as THREE from 'three';
import { terang } from '../gfx/material.js';
import { M4, siapkan } from '../orang/boneka.js';
import { siapDesain } from './desain.js';
import { siapBentuk } from './bentuk.js';
import { siapJanggut } from './janggut.js';
export const CHRS = {}; // karakter pemain yang sudah dimuat: id -> { sendi, geo, rata, ... }
// ---- katalog karakter & lemari ----
export const TOKOH = { pria: { nama: 'Bagas', ket: 'Tukang antar paling rajin se-kampung', rambut: ['short01', 'short03', 'short04'] }, wanita: { nama: 'Sari', ket: 'Lincah di tanjakan, jago di pasar', rambut: ['ponytail01', 'bob01', 'long01'] }, bapak: { nama: 'Pak Slamet', ket: 'Perut boleh maju, gowes jalan terus', rambut: ['short02', 'short01', 'short03'] } };
const GEO = { pria: ['pemain', 'pria'], wanita: ['wanita'], bapak: ['bapak'] }, SRGB = (n) => !/_n$|^(rambut|topeng|rias)_/.test(n);
const tex = {}, jl = {};
export const T = {};
export const gambar = (n) => (tex[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); if (SRGB(n)) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; T[n] = t; ok(t); }; i.onerror = () => { delete tex[n]; no(new Error('gagal memuat ' + n)); }; i.src = `./char/${n}.webp`; }));
export async function muatTubuh(id) {
  if (CHRS[id]) return CHRS[id]; return (jl[id] ||= (async () => { const F = await Promise.all(GEO[id].map((n) => Promise.all([fetch(`./char/${n}.json`).then((r) => r.json()), bin(`./char/${n}.bin`)]))), geo = {}; for (const [j, b] of F) for (const [n, m] of Object.entries(j.bagian)) geo[n] = bacaGeo(b, m); const j = F[0][0]; if (id === 'pria') { delete geo.rambut; } return (CHRS[id] = { id, ...siapkan(j, j.tulang), geo, rata: j.rata, tudung: j.tudung }); })());
}
// tekstur yang dibutuhkan satu gaya
export function perlu(s) { const L = [s.karakter === 'pria' || !s.karakter ? 'kepala' : 'kepala_' + s.karakter, 'kulit', 'mata', 'bulu', 'topeng_' + (s.karakter || 'pria'), 'rambut_' + rambutDari(s)]; const A = { kaos: ['kaos', 'kaos_n'], jersey: ['jersey', 'jersey_n'], flanel: ['flanel', 'kemeja_n'], batik: ['batik', 'kemeja_n'], kemeja: ['kemeja', 'kemeja_n'], jaket: ['jaket', 'jaket_n'] }; L.push(...(A[s.atasan] || A.kaos)); L.push(...(s.bawahan === 'bib' ? ['bib', 'bib_n'] : ['celana', 'celana_n'])); L.push(...(s.kaki === 'sandal' ? ['sandal'] : ['sepatu', 'kauskaki'])); if (s.sarung || s.kerudung) L.push('kauskaki'); if (s.bibir || s.pipi || s.kelopak) L.push('rias_' + (s.karakter || 'pria')); return [...new Set(L)]; }
export const rambutDari = (s) => { const R = TOKOH[s.karakter || 'pria'].rambut; return R[(s.rambut || 0) % R.length]; };
// penutup kepala baru: satu berkas untuk semua karakter, dipindahkan ke tiap kepala memakai tabel jari-jari (tools/karakter/topi_baru.py)
export const TOPI = {}; let jt = null;
const muatTopi = () => (jt ||= (async () => { try { const [j, b] = await Promise.all([fetch('./char/topi.json').then((r) => r.json()), bin('./char/topi.bin')]); for (const [n, m] of Object.entries(j.bagian)) TOPI[n] = bacaGeo(b, m); TOPI.meta = j; } catch (e) { jt = null; throw e; } })());
export const muatGaya = (s) => Promise.all([muatTubuh(s.karakter || 'pria').then((C) => siapDesain(s, C.geo)), muatTopi(), siapBentuk(s), siapJanggut(s), ...perlu(s).map(gambar)]);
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
  // kj: cat kumis & jenggot [batas, kuat, batas, kuat]. rias: { t, r1 bibir, r2 pipi, r3 kelopak } warna + kuat. tl: tahi lalat, cr: cat pipi (lihat tanda di rias.js)
  const kj = tp && o.kj, rs = tp && o.rias && T[o.rias.t], tl = tp && o.tl, cr = tp && o.cr, bs = kj || tl || cr;
  m.onBeforeCompile = (s) => { pakaiAO(s); if (tp) { s.uniforms.tp = { value: tp }; s.uniforms.wr = wr; let d = '\n uniform sampler2D tp; uniform vec3 wr;'; if (bs) d += ' float hs2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),f.x),f.y); }';
      if (kj) { s.uniforms.wj = { value: new THREE.Color(o.janggut || o.rambut || '#1f1a17') }; s.uniforms.kj = { value: new THREE.Vector4(...kj) }; d += ' uniform vec3 wj; uniform vec4 kj;'; } if (rs) { s.uniforms.rs = { value: rs }; for (const k of ['r1', 'r2', 'r3']) s.uniforms[k] = { value: o.rias[k] }; d += ' uniform sampler2D rs; uniform vec4 r1,r2,r3;'; }
      if (tl) { s.uniforms.tl = { value: tl.c }; s.uniforms.tm = { value: tl.m }; d += ' uniform vec3 tl; uniform vec4 tm;'; } if (cr) { s.uniforms.cc = { value: cr.c }; s.uniforms.cm = { value: cr.m }; s.uniforms.cw = { value: cr.w }; d += ' uniform vec3 cc,cw; uniform vec4 cm;'; } s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + d); }
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n ' + (tp ? 'vec3 kt=texture2D(tp,vMapUv).rgb; kt.r=pow(kt.r,2.2); diffuseColor.rgb=mix(diffuseColor.rgb,wr*(0.42+9.0*texture2D(map,vMapUv).g),kt.r);' : '')
      + (rs ? ' vec3 ri=texture2D(rs,vMapUv).rgb; { float lm=dot(diffuseColor.rgb,vec3(0.3,0.55,0.15)); diffuseColor.rgb=mix(diffuseColor.rgb,r1.rgb*(0.45+2.6*lm),ri.r*r1.a); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.45+r2.rgb*(0.25+1.5*lm),ri.g*r2.a); diffuseColor.rgb=mix(diffuseColor.rgb,r3.rgb*(0.30+2.0*lm),ri.b*r3.a); }' : '')
      + (tl ? ' { vec2 q=vMapUv-tl.xy; q=vec2(tm.x*q.x+tm.z*q.y,tm.y*q.x+tm.w*q.y); float d=length(q)/(tl.z*(0.88+0.24*vn(q*900.0+3.0))); diffuseColor.rgb*=mix(vec3(1.0),vec3(0.17,0.11,0.09),1.0-smoothstep(0.62,1.18,d)); }' : '')
      + (cr ? ' { vec2 q=vec2(vMapUv.x,0.5+abs(vMapUv.y-0.5))-cc.xy; q=vec2(cm.x*q.x+cm.z*q.y,cm.y*q.x+cm.w*q.y)*1000.0; float n=vn(q*0.9)*0.6+vn(q*2.7+5.0)*0.4, a=0.0; vec3 w=cw; if(cc.z<1.5){ vec2 e=vec2(11.0,7.4)+(n-0.5)*1.8-abs(q); a=smoothstep(-0.2,0.7,min(e.x,e.y)); w=mix(vec3(0.86,0.85,0.82),vec3(0.66,0.012,0.02),smoothstep(-0.35,0.35,q.y+(n-0.5)*0.8)); } else if(cc.z<2.5){ float x=q.x/12.0; a=smoothstep(-0.2,0.7,3.1*sqrt(max(0.0,1.0-x*x*x*x))+(n-0.5)*1.2-abs(q.y+1.4*x*x)); } else if(cc.z<3.5){ float y=abs(abs(q.y)-3.6); a=smoothstep(-0.2,0.6,min(2.1+(n-0.5)*0.8-y,10.5+(n-0.5)*4.0-abs(q.x))); } else { vec2 p=vMapUv*vec2(768.0,1408.0); float f=smoothstep(0.30,0.44,vMapUv.x)*smoothstep(0.95,0.8,vMapUv.x)*smoothstep(0.23,0.15,abs(vMapUv.y-0.5)); for(int k=0;k<2;k++){ float c=k==0?58.0:24.0; vec2 h=p/c+float(k)*7.3, i=floor(h); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=i+vec2(x,y); float r=hs2(g+3.7); if(r<0.60) continue; vec2 v=h-g-vec2(0.2+0.6*hs2(g),0.2+0.6*hs2(g+9.1)); float ra=0.05+0.62*(r-0.60)*(r-0.60)*4.0, d=length(v*vec2(1.0,0.86))*(1.0+0.55*(vn(p*0.22)-0.5)+0.35*(vn(p*0.6)-0.5)); a=max(a,smoothstep(ra,ra*0.72,d)); } } a*=f; w=vec3(0.115,0.068,0.038)*(0.7+0.7*n); n=0.8; } a*=0.86+0.14*n; diffuseColor.rgb=mix(diffuseColor.rgb,w*(0.72+0.4*n),a*0.93); }' : '')
      + (kj ? ' { vec2 q=vMapUv*vec2(768.0,1408.0); float n=vn(q*vec2(0.42,1.15))*0.6+vn(q*vec2(0.9,2.2)+7.0)*0.4; float a=smoothstep(kj.x-0.07,kj.x+0.05,kt.g)*kj.y, b=smoothstep(kj.z-0.07,kj.z+0.05,kt.b)*kj.w; float c=max(a,b); c=clamp(c*(0.55+0.9*n),0.0,0.94); diffuseColor.rgb=mix(diffuseColor.rgb,wj*(0.55+0.7*n),c); }' : '') + ' diffuseColor.rgb*=mix(vec3(0.62,0.40,0.34),vec3(1.0),smoothstep(0.3,1.0,vAo));')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { float nl=dot(normal,directionalLights[0].direction); float w=clamp((nl+0.38)/1.38,0.0,1.0); w=w*w-clamp(nl,0.0,1.0)*0.72; reflectedLight.directDiffuse+=max(w,0.0)*directionalLights[0].color*diffuseColor.rgb*vec3(0.95,0.34,0.20)*0.13*vAo; }
      #endif`); }; m.customProgramCacheKey = () => 'kulit' + (tp ? 't' : '') + (kj ? 'k' : '') + (rs ? 'r' : '') + (tl ? 'l' : '') + (cr ? 'c' : ''); return m;
}
// w: warna selaput mata pilihan pemain (kosong: cokelat tua asli). Pusat dua mata di gambar: (0,705 0,703) dan (0,291 0,291)
export const bahanMata = (w) => { const m = new THREE.MeshStandardMaterial({ map: T.mata, roughness: 0.08, envMapIntensity: 1.3 }); const u = w && { value: new THREE.Color(w) }; m.onBeforeCompile = (s) => { terang(s); if (u) { s.uniforms.wm = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform vec3 wm;').replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 e=min(abs(vMapUv-vec2(0.705,0.703)),9.0), f=vMapUv-vec2(0.291,0.291); float r=min(length(e),length(f)), lm=dot(texture2D(map,vMapUv).rgb,vec3(0.4,0.4,0.2)); float a=smoothstep(0.036,0.046,r)*(1.0-smoothstep(0.100,0.116,r)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(wm,vec3(0.33))),wm,0.78)*(0.20+17.0*lm)*(0.30+0.75*smoothstep(0.108,0.066,r)),a); }'); } }; m.customProgramCacheKey = () => 'mata' + (u ? 'w' : ''); return m; };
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
  constructor(n, m) { this.n = n; this.m = m || Array.from({ length: n }, M4); const bones = this.m.map(() => new THREE.Bone()); this.sk = new THREE.Skeleton(bones, bones.map(M4)); this.sk.update = () => { if (this.kotor) { const B = this.sk.boneMatrices, k = this.skala || 1; this.m.forEach((x, i) => { x.toArray(B, i * 16); if (k !== 1) for (let j = i * 16, e = j + 12; j < e; j++) B[j] *= k; }); if (this.sk.boneTexture) this.sk.boneTexture.needsUpdate = true; this.kotor = false; } }; this.kotor = true; }
  mesh(geo, mat, nama) { const s = new THREE.SkinnedMesh(geo, mat); s.bindMode = THREE.DetachedBindMode; s.skeleton = this.sk; s.bindMatrix.identity(); s.bindMatrixInverse.identity(); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; s.name = nama; return s; }
}
