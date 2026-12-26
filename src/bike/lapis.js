// Kain tipis yang dibentuk langsung dari kulit pemain: sarung tangan, manset tangan, dan kaus kaki. Kulitnya digembungkan sedikit, lalu dipotong rapi di shader,
// jadi selalu pas di badan kurus, gemuk, atau berotot, dan ikut menekuk bersama jari, siku, serta lutut. Jahitan, bantalan, dan rajutannya juga dihitung di shader.
// Atribut lp tiap titik (meter): sarung = [jarak ke potongan setengah jari, jarak dari pergelangan ke arah jari, sisi telapak -1..1, letak melintang tangan];
// manset & kaus kaki = [jarak sepanjang anggota badan, sudut keliling, 0, 0]
import * as THREE from 'three';
import { terang } from '../gfx/material.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _p = V(), _n = V();
// jarak titik ke deret ruas: [jarak tegak, jarak sepanjang deret dari titik pertama]
const keDeret = (p, L) => { let bd = 9, bs = 0, s0 = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; _a.subVectors(b, a); const l = _a.length(); _b.subVectors(p, a); let t = _b.dot(_a) / (l * l); if (i < L.length - 2) t = Math.min(1, t); if (i) t = Math.max(0, t); const d = _b.addScaledVector(_a, -t).length(); if (d < bd) { bd = d; bs = s0 + t * l; } s0 += l; } return [bd, bs]; };
// salin sebagian jala kulit, digembungkan t meter. ambil(p) -> dipakai atau tidak; isi(p, n, k) -> 4 angka lp, k = nomor titik asal
function kupas(g, t, ambil, isi, rapi = 0, terangi = 0) {
  const A = g.attributes, P = A.position, N = A.normal, n = P.count, I = g.index.array, pakai = new Uint8Array(n); for (let i = 0; i < n; i++) pakai[i] = ambil(_p.fromBufferAttribute(P, i)) ? 1 : 0;
  const peta = new Int32Array(n).fill(-1), T = [], K = []; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (!(pakai[a] || pakai[b] || pakai[c])) continue; for (const v of [a, b, c]) { if (peta[v] < 0) { peta[v] = K.length; K.push(v); } T.push(peta[v]); } }
  // titik kembar di jahitan uv disatukan arahnya supaya kainnya tidak robek saat digembungkan
  const kb = new Map(), nr = new Float32Array(K.length * 3), rep = new Int32Array(K.length); K.forEach((v, j) => { const k = `${Math.round(P.getX(v) * 2e4)},${Math.round(P.getY(v) * 2e4)},${Math.round(P.getZ(v) * 2e4)}`; let r = kb.get(k); if (r === undefined) kb.set(k, (r = j)); rep[j] = r; nr[r * 3] += N.getX(v); nr[r * 3 + 1] += N.getY(v); nr[r * 3 + 2] += N.getZ(v); });
  if (rapi) for (let k = 0; k < rapi; k++) { const q = new Float32Array(nr.length); for (let i = 0; i < T.length; i += 3) for (let a = 0; a < 3; a++) { const u = rep[T[i + a]], w = rep[T[i + (a + 1) % 3]]; for (let c = 0; c < 3; c++) { q[u * 3 + c] += nr[w * 3 + c]; q[w * 3 + c] += nr[u * 3 + c]; } } for (let i = 0; i < nr.length; i += 3) { const l = Math.hypot(q[i], q[i + 1], q[i + 2]) || 1, m = Math.hypot(nr[i], nr[i + 1], nr[i + 2]) || 1; for (let c = 0; c < 3; c++) nr[i + c] = nr[i + c] / m + 0.6 * q[i + c] / l; } }
  const m = K.length, po = new Float32Array(m * 3), no = new Float32Array(m * 3), lp = new Float32Array(m * 4), ao = new Uint8Array(m), si = new Uint8Array(m * 4), sw = new Uint8Array(m * 4), SI = A.skinIndex, SW = A.skinWeight;
  K.forEach((v, j) => { const r = rep[j] * 3; _n.set(nr[r], nr[r + 1], nr[r + 2]).normalize(); _p.fromBufferAttribute(P, v); const q = isi(_p, _n, v); lp.set(q, j * 4); const h = typeof t === 'function' ? t(q) : t; po[j * 3] = _p.x + _n.x * h; po[j * 3 + 1] = _p.y + _n.y * h; po[j * 3 + 2] = _p.z + _n.z * h; no[j * 3] = _n.x; no[j * 3 + 1] = _n.y; no[j * 3 + 2] = _n.z; ao[j] = A.ao && !terangi ? A.ao.array[v] : 246; for (let c = 0; c < 4; c++) { si[j * 4 + c] = SI.array[v * 4 + c]; sw[j * 4 + c] = SW.array[v * 4 + c]; } });
  const G = new THREE.BufferGeometry(), at = (k, a, s, z) => G.setAttribute(k, new THREE.BufferAttribute(a, s, z)); at('position', po, 3); at('normal', no, 3); at('lp', lp, 4); at('ao', ao, 1, true); at('skinIndex', si, 4); at('skinWeight', sw, 4, true); G.setIndex(new THREE.BufferAttribute(m > 65535 ? new Uint32Array(T) : new Uint16Array(T), 1)); G.computeBoundingSphere(); return G;
}
// ---- sarung tangan ----
const JARI = [0.42, 0.36, 0.35, 0.36, 0.4]; // potongan setengah jari: bagian panjang jari dari pangkalnya
export function geoSarung(g, C) {
  const S = [1, -1].map((s) => { const R = (n) => C.R[n + (s > 0 ? '.L' : '.R')], w = R('wrist'), lg = w.clone().sub(R('lowerarm02')).normalize(), F = [1, 2, 3, 4, 5].map((k) => { const a = [w, R(`finger${k}-1`), R(`finger${k}-2`), R(`finger${k}-3`), R('ujung' + k)], p0 = a[0].distanceTo(a[1]), pj = a[1].distanceTo(a[2]) + a[2].distanceTo(a[3]) + a[3].distanceTo(a[4]); return { a, pot: p0 + pj * JARI[k - 1] }; }), td = R('finger3-1').clone().sub(w).normalize(), li = R('finger2-1').clone().sub(R('finger5-1')); li.addScaledVector(td, -li.dot(td)).normalize(); const tp = V().crossVectors(td, li), uj = R('ujung3').clone().sub(R('finger3-1')); if (tp.dot(uj) < 0) tp.negate(); return { w, lg, F, td, li, tp }; });
  const sisi = (p) => S[p.x > 0 ? 0 : 1], q = V();
  return kupas(g, 0.0016, (p) => q.subVectors(p, sisi(p).w).dot(sisi(p).lg) > -0.05, (p, n) => { const s = sisi(p), c = q.subVectors(p, s.w).dot(s.lg), li = q.dot(s.li); let b = 9, k = 0, pj = 0; s.F.forEach((f, i) => { const [d, l] = keDeret(p, f.a); if (d < b) { b = d; k = i; pj = l; } }); return [pj - s.F[k].pot, c, n.dot(s.tp), li + (k === 0 ? 0.03 : 0)]; }, 1);
}
// ---- manset tangan ---- s: 0 di pergelangan, naik ke bahu
export function geoManset(g, C) {
  const S = [1, -1].map((s) => { const R = (n) => C.R[n + (s > 0 ? '.L' : '.R')]; return { a: ['wrist', 'lowerarm02', 'lowerarm01', 'upperarm02', 'upperarm01'].map(R) }; }), dp = V(0, 0, 1);
  return kupas(g, 0.0012, (p) => { const [d, l] = keDeret(p, S[p.x > 0 ? 0 : 1].a); return l > -0.03 && d < 0.09; }, (p, n) => { const [, l] = keDeret(p, S[p.x > 0 ? 0 : 1].a); return [l, Math.atan2(n.dot(dp), n.y * 0.7 + n.x * Math.sign(p.x) * 0.7), 0, 0]; }, 1);
}
// ---- kaus kaki ---- s: tinggi dari mata kaki sepanjang tungkai. L: jala kulit atau kaus kaki bawaan
export function geoKaos(g, C, t, y0 = -9, terangi = 0) {
  const S = [1, -1].map((s) => { const R = (n) => C.R[n + (s > 0 ? '.L' : '.R')]; return { a: ['foot', 'lowerleg02', 'lowerleg01'].map(R) }; }); return kupas(g, t, (p) => p.y > y0 && p.y < C.R['lowerleg01.L'].y + 0.05, (p, n) => { const s = S[p.x > 0 ? 0 : 1].a, [, l] = keDeret(p, s); return [p.y < s[0].y ? p.y - s[0].y : l, Math.atan2(n.x * Math.sign(p.x), n.z), 0, 0]; }, 0, terangi);
}
// kulit mata kaki untuk kaus kaki pendek atau tanpa kaus kaki; di bawah yt dikecilkan sedikit supaya tidak menembus kaus kaki dan sepatu
export function mataKaki(g, yt) { const D = (g.userData.mk ||= {}); return (D[yt] ||= (() => { const P = g.attributes.position, N = g.attributes.normal, I = g.index.array, T = [], q = new THREE.BufferGeometry(), p = P.array.slice(); for (let i = 0; i < I.length; i += 3) if (Math.min(P.getY(I[i]), P.getY(I[i + 1]), P.getY(I[i + 2])) > 0.045) T.push(I[i], I[i + 1], I[i + 2]); for (let i = 0; i < P.count; i++) { const t = Math.min(1, Math.max(0, (yt - P.getY(i)) / 0.008)) * 0.0045; p[i * 3] -= N.getX(i) * t; p[i * 3 + 1] -= N.getY(i) * t; p[i * 3 + 2] -= N.getZ(i) * t; } for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setIndex(T); q.boundingSphere = g.boundingSphere; return q; })()); }
// kulit kaki yang tertutup celana tiga perempat dibuang supaya tidak menyembul di lutut. yb: tinggi ujung celana
export function kakiBawah(g, yb) { return (g.userData.kb ||= (() => { const P = g.attributes.position, I = g.index.array, T = [], q = new THREE.BufferGeometry(); for (let i = 0; i < I.length; i += 3) if (Math.min(P.getY(I[i]), P.getY(I[i + 1]), P.getY(I[i + 2])) < yb + 0.035) T.push(I[i], I[i + 1], I[i + 2]); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(T); q.boundingSphere = g.boundingSphere; return q; })()); }
// betis tanpa bayangan kaus kaki yang ikut terpanggang di kulitnya
export function betisTerang(g) { return (g.userData.tr ||= (() => { const P = g.attributes.position, A = g.attributes.ao, a = A.array.slice(), q = new THREE.BufferGeometry(); for (let i = 0; i < P.count; i++) { const t = Math.min(1, Math.max(0, (0.32 - P.getY(i)) / 0.09)); a[i] = Math.max(a[i], a[i] + (232 - a[i]) * t); } for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setAttribute('ao', new THREE.BufferAttribute(a, 1, true)); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; return q; })()); }
// ---- bahan ---- jenis: sarung | manset | kaos. k1 warna utama, k2 warna kedua, k3 warna telapak; pot: [bawah, atas] batas yang dipakai
const RUPA = {
  // punggung rajut, telapak kulit sintetis berbantal, tali perekat di pergelangan, tepi berjahit
  sarung: `float tl=smoothstep(0.02,0.16,L.z), cf=L.y-pt.x, uj=pt.y>0.5?1.0:-L.x; if(uj<0.0||cf<0.0) discard;
    float tp=min(uj,cf), kl=1.0-smoothstep(0.0028,0.0034,tp); vec2 q=vec2(L.w,L.y); float pd=0.0;
    vec2 a=(q-vec2(-0.012,0.028))/vec2(0.0145,0.026), b=(q-vec2(0.022,0.03))/vec2(0.013,0.022), c=(q-vec2(0.004,0.072))/vec2(0.027,0.011); pd=max(max(smoothstep(1.0,0.72,length(a)),smoothstep(1.0,0.72,length(b))),smoothstep(1.0,0.72,length(c)))*tl;
    vec2 rj=vec2(L.w+L.z*0.01,L.y)*900.0; float ra=sin(rj.x*1.0+sin(rj.y)*0.6)*sin(rj.y), as=smoothstep(0.55,0.25,length(fwidth(rj)))*(1.0-tl);
    float st=(1.0-tl)*smoothstep(0.0066,0.0072,cf)*smoothstep(0.0262,0.0256,cf)*smoothstep(-0.034,-0.0335,L.w), sj=smoothstep(0.0007,0.0002,abs(cf-0.0085))+smoothstep(0.0007,0.0002,abs(cf-0.0243));
    float jh=smoothstep(0.012,0.0,abs(L.z-0.07))*(1.0-st), vn=0.0; if(tl<0.5&&st<0.5){ vec2 v=vec2(L.w*200.0,L.y*200.0-9.0); vec2 w=fract(v)-0.5; vn=smoothstep(0.24,0.16,length(w))*step(0.0,v.y)*step(v.y,4.0)*step(abs(L.w),0.024); }
    kk=mix(k1,k3,tl); kk=mix(kk,k3*0.8,vn*0.75); kk=mix(kk,k2,max(st,kl)); kk*=1.0-0.18*jh; kk*=1.0+0.10*ra*as; kk=mix(kk,kk*1.35+0.02,st*sj*0.6); ro=mix(0.88,0.62,tl); ro=mix(ro,0.75,st);
    hg=0.0011*pd+0.0007*st+0.0004*kl-0.0005*jh-0.0003*vn+0.00006*ra*as;`,
  manset: `float s=L.x; if(s<pt.x||s>pt.y) discard; float e=min(s-pt.x,pt.y-s), kl=1.0-smoothstep(0.010,0.0108,e); vec2 rj=vec2(L.y*34.0,s*900.0); float ra=sin(rj.y), as=smoothstep(1.6,0.6,fwidth(rj.y));
    float g=smoothstep(0.052,0.0525,s)*smoothstep(0.0585,0.058,s)+smoothstep(0.064,0.0645,s)*smoothstep(0.0675,0.067,s); kk=mix(k1,k2,clamp(g+kl*0.0,0.0,1.0)); kk*=1.0+0.05*ra*as-0.10*smoothstep(0.0012,0.0004,abs(e-0.0104)); ro=0.7; hg=0.0003*kl+0.00004*ra*as;`,
  kaos: `float s=L.x; if(s<pt.x||s>pt.y) discard; float e=pt.z<0.0?1.0:pt.y-s, kr=1.0-smoothstep(0.024,0.0246,e); float w=L.y*mix(26.0,34.0,kr), ra=sin(w), as=smoothstep(1.4,0.5,fwidth(w))*mix(0.35,1.0,kr); vec2 rj=vec2(L.y*38.0,s*1000.0); float rn=sin(rj.y)*smoothstep(1.6,0.6,fwidth(rj.y));
    float g=smoothstep(0.0315,0.032,e)*smoothstep(0.0405,0.04,e)+smoothstep(0.0465,0.047,e)*smoothstep(0.0555,0.055,e); kk=mix(k1,k2,clamp(g*pt.z,0.0,1.0)); kk*=1.0+0.13*ra*as+0.04*rn; ro=0.95; hg=0.00045*ra*as+0.00005*rn+0.0003*kr;`,
};
export function bahanLapis(jenis, k1, k2, k3, pot, garis = 0) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.DoubleSide }), u = { k1: { value: new THREE.Color(k1) }, k2: { value: new THREE.Color(k2) }, k3: { value: new THREE.Color(k3 || '#202225') }, pt: { value: V(pot[0], pot[1], garis) } }; m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); terang(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute float ao; attribute vec4 lp; varying float vAo; varying vec4 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo=mix(0.32,1.0,ao); vL=lp;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vAo; varying vec4 vL; uniform vec3 k1,k2,k3,pt; float hg, ro;').replace('#include <map_fragment>', `vec3 kk; { vec4 L=vL; ${RUPA[jenis]} } diffuseColor.rgb*=kk*vAo; { float bulu=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0); diffuseColor.rgb+=kk*bulu*0.08; } if(!gl_FrontFacing) diffuseColor.rgb*=0.45;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;')
      .replace('#include <normal_fragment_maps>', '{ vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition), r1=cross(q1,normal), r2=cross(normal,q0); float d=dot(q0,r1); vec2 h=vec2(dFdx(hg),dFdy(hg)); vec3 gr=sign(d)*(h.x*r1+h.y*r2); normal=normalize(abs(d)*normal-clamp(length(gr)>0.0?1.0:0.0,0.0,1.0)*gr*step(length(h),0.004)); }');
  }; m.customProgramCacheKey = () => 'lapis_' + jenis; return m;
}
