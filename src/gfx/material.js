// Satu material "uber" utk bangunan, kendaraan, orang: tekstur array + warna per instance + animasi roda/kaki di shader.
import { SUMBAR, KDG } from '../world/daerah.js';
import * as THREE from 'three';
import './warna.js';
import { Padat } from './padat.js';
import { SILUET, KAMAR } from './pantul.js';
import { KB, KB_FN } from './kubus.js';
import { RG, RG_FN, RG_KODE, peta } from './ruangan.js';
export const TEX = ['white', 'plaster', 'genteng', 'wood', 'woodold', 'gedek', 'brick', 'concrete', 'seng', 'ijuk', 'ubin', 'paving', 'jendela', 'pintu', 'rolling', 'ruko2', 'tower', 'office', 'warung', 'papan1', 'papan2', 'baktruk', 'sayur', 'terpal', 'karung', 'karat', 'ban', 'kulit', 'kain', 'rumput', 'tanah', 'batu', 'pasir', 'hutan', 'kerikil', 'aspal', 'org1', 'org2', 'baju1', 'baju2', 'baju3', 'jrs', 'detail', 'kaca', 'papan3', 'papan4', 'bulu', 'sisik', 'hide', 'papan5', 'papan6', 'papan7', 'papan8', 'jati', 'parket', 'tegel', 'rajut', 'sprei', 'rotan', 'batik', 'karpet', 'karpet2', 'benda1', 'benda2', 'daunrumah', 'papan9', 'spandek', 'papan10', 'org3', 'org4', 'papan11', 'helai', ...(SUMBAR ? ['ukir', 'ukirj', 'papansb1', 'papansb2', 'papansb3', 'papansb4', 'papansb5', 'songket', 'songket2', 'sarung'] : KDG ? ['songket', 'songket2', 'sarung', 'papankd1', 'papankd2', 'papankd3', 'papankd4', 'papankd5', 'papankd6', 'papankd7', 'papankd8', 'papankd9', 'papankd10', 'papankd11', 'papankd12', 'plazakd', 'pvjingga', 'mozkd', 'ketupat', 'sirap', 'papanadat', 'ukirkd'] : [])];
export const L = Object.fromEntries(TEX.map((n, i) => [n, i]));
// isian sementara 1 piksel: pohon jauh dipotret sebelum tekstur gerak orang jadi, dan jenis teksturnya harus sudah cocok
const kosongVP = () => { const x = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAIntegerFormat, THREE.UnsignedShortType); x.internalFormat = 'RGBA16UI'; x.minFilter = x.magFilter = THREE.NearestFilter; x.needsUpdate = true; return x; };
export const ARAH_ANGIN = 0.95; // ke mana angin bertiup (yaw), sama dengan arah layangan
export const GESER_VAT = 16777216; // pengurang alamat titik VAT di aSw.x, lihat vatU()
export const U = { uArr: { value: null }, uNight: { value: 0 }, uTime: { value: 0 }, uAl: { value: new THREE.Vector2() }, uNoise: { value: null }, uWet: { value: 0 }, uHujan: { value: 0 }, uAngin: { value: 0.1 }, uFs: { value: 0 }, uLampu: { value: 0 }, uPl: { value: new THREE.Vector3() }, uVP: { value: kosongVP() }, uLm: { value: null }, uLp: { value: new THREE.Vector4(0, 0, 1 / 240, 0) }, uNrm: { value: null }, uGr: { value: new THREE.Vector3(0, 0, 30) }, uAo: { value: null }, uAp: { value: new THREE.Vector4(0, 0, 1 / 180, 0) }, uAwan: { value: new THREE.Vector4(0, 0, 0.4, 0) }, uRiak: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uKn: { value: 0 }, uKl: { value: Array.from({ length: 10 }, () => new THREE.Vector3()) }, uKc: { value: Array.from({ length: 10 }, () => new THREE.Vector3()) } };
// Pantulan lampu di permukaan basah: kilau GGX dari lampu terdekat (lampu jalan, lampu kendaraan, lampu merah). Memanjang ke arah mata seperti di aspal basah sungguhan.
const KILAP = `if(uKn>0&&uWet>0.1){ vec3 kn=inverseTransformDirection(normal,viewMatrix); if(kn.y>0.75){ vec3 kv=normalize(cameraPosition-vCw); float nv=max(dot(kn,kv),0.02), ka=clamp(roughnessFactor*roughnessFactor,0.012,0.4), k2=ka*ka; vec3 ks=vec3(0.0);
  for(int i=0;i<10;i++){ if(i>=uKn) break; vec3 kl=uKl[i]-vCw; float d2=dot(kl,kl); kl*=inversesqrt(d2); float nl=dot(kn,kl); if(nl<=0.0) continue; vec3 kh=normalize(kl+kv); float nh=dot(kn,kh), q=nh*nh*(k2-1.0)+1.0, D=k2/(3.1416*q*q), F=0.03+0.97*pow(1.0-max(dot(kh,kv),0.0),5.0), G=0.5/(nl*sqrt(nv*nv*(1.0-k2)+k2)+nv*sqrt(nl*nl*(1.0-k2)+k2)); ks+=uKc[i]*min(D*F*G*nl/d2,3.0); }
  outgoingLight+=ks*smoothstep(0.1,0.7,uWet); } }`;
// Cahaya lampu jalan: peta terang kecil (dilihat dari atas) di sekitar pemain, dibaca semua bahan. Aspal, dinding, motor, dan orang ikut terkena.
// Sifat yang mengikuti mutu grafis; diisi sebelum bahan pertama dibuat
export const MUTU = { hd: false, kubus: false, awan: false, ao: true, relief: 256, dekat: 24, pantul: false, kamar: 45 };
// bayangan lembut langit (lihat oklusi.js): cahaya langit berkurang dekat dinding & di bawah pohon, cahaya matahari hanya sedikit
const TEDUH = `{ vec2 au=(vCw.xz-uAp.xy)*uAp.z; if(uAp.w>0.5&&au.x>0.0&&au.y>0.0&&au.x<1.0&&au.y<1.0){ vec2 ao=texture2D(uAo,au).rg; if(ao.r>0.004){ float ay=vCw.y-ao.g/ao.r, an=dot(normal,(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz), ak=ao.r*(1.0-smoothstep(0.25,mix(3.4,1.5,max(an,0.0)),ay)); reflectedLight.indirectDiffuse*=1.0-0.78*ak; reflectedLight.indirectSpecular*=1.0-ak; reflectedLight.directDiffuse*=1.0-0.22*ak; } } }`;
// Relief permukaan dekat kamera. Kerangka singgungnya dihitung dari turunan layar, jadi geometri tidak perlu data tambahan.
const RL_FN = `uniform highp sampler2DArray uNrm; vec3 tegak(vec3 N,vec3 p,vec2 q,vec2 n){ vec3 q0=dFdx(p), q1=dFdy(p); vec2 s0=dFdx(q), s1=dFdy(q); vec3 a=cross(q1,N), b=cross(N,q0), T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); return d<1e-20?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(d)); }
vec3 datar(vec3 N,vec2 n){ return normalize(N+(viewMatrix*vec4(n.x,0.0,n.y,0.0)).xyz); }`;
export const relief = (s, kode) => { if (!MUTU.relief) return; s.uniforms.uNrm = U.uNrm; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RL_FN).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float dn=length(vViewPosition), dk=1.0-smoothstep(${(MUTU.dekat * 0.45).toFixed(1)},${MUTU.dekat.toFixed(1)},dn); if(dk>0.0){ ${kode} } }`); };
// bayangan awan yang bergeser di atas tanah (mutu Ultra). uAwan: xy = geseran, z = tutupan awan, w = pekatnya
const AWAN = 'if(uAwan.w>0.01){ vec2 aq=(vCw.xz+uAwan.xy)*0.00021; float an=texture2D(uNsA,aq).r*0.62+texture2D(uNsA,aq*2.7+0.31).g*0.26+texture2D(uNsA,aq*7.1+0.7).b*0.12, ab=mix(0.66,0.40,uAwan.z), aw=1.0-uAwan.w*smoothstep(ab,ab+0.13,an); reflectedLight.directDiffuse*=aw; reflectedLight.directSpecular*=aw; }\n';
const LN = 160, LC = 1.5; export function terang(s, basah) {
  if (MUTU.ao) { s.uniforms.uAo = U.uAo; s.uniforms.uAp = U.uAp; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2D uAo; uniform vec4 uAp;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + TEDUH); }
  s.fragmentShader = s.fragmentShader.replace(/vec3 (totalDiffuse|outgoingLight) = reflectedLight/, (m) => RG_KODE + '\n' + m);
  if (MUTU.awan) { s.uniforms.uAwan = U.uAwan; s.uniforms.uNsA = U.uNoise; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uAwan; uniform sampler2D uNsA;').replace(/vec3 (totalDiffuse|outgoingLight) = reflectedLight/, (m) => AWAN + m); }
  peta(); Object.assign(s.uniforms, RG); s.uniforms.uLm = U.uLm; s.uniforms.uLp = U.uLp; if (basah) for (const k of ['uKn', 'uKl', 'uKc']) s.uniforms[k] = U[k];
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCw;').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 cw=vec4(transformed,1.0);
  #ifdef USE_INSTANCING
  cw=instanceMatrix*cw;
  #endif
  vCw=(modelMatrix*cw).xyz; }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCw; uniform sampler2D uLm; uniform vec4 uLp;\n' + RG_FN + (basah ? '\nuniform int uKn; uniform vec3 uKl[10]; uniform vec3 uKc[10];' : '')).replace('#include <opaque_fragment>', `if(uLp.w>0.01&&rgD<0.5){ vec2 lm=texture2D(uLm,(vCw.xz-uLp.xy)*uLp.z).rg; if(lm.r>0.004){ float ny=dot(normal,(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz); outgoingLight+=(diffuseColor.rgb+0.012)*vec3(1.0,0.66,0.34)*(lm.r*uLp.w*max(0.46+0.54*ny,0.1)*smoothstep(7.3,5.2,vCw.y-lm.g/lm.r)); } }
  ${basah ? KILAP : ''}
  #include <opaque_fragment>`);
}
export class Lampu {
  constructor() { this.d = new Uint16Array(LN * LN * 2); this.f = new Float32Array(LN * LN * 2); const t = this.t = new THREE.DataTexture(this.d, LN, LN, THREE.RGFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLm.value = t; this.x = 1e9; this.z = 0; }
  // dihitung ulang hanya setelah pemain berpindah cukup jauh
  langkah(p, L, k) { U.uLp.value.w = k; if (k < 0.01 || Math.hypot(p.x - this.x, p.z - this.z) < 26) return; this.x = p.x; this.z = p.z; const F = this.f, ox = Math.round(p.x / LC) * LC - LN * LC / 2, oz = Math.round(p.z / LC) * LC - LN * LC / 2, R = 12.5, q = Math.ceil(R / LC); F.fill(0); for (const l of L) { const cx = (l.x - ox) / LC - 0.5, cz = (l.z - oz) / LC - 0.5; if (cx < -q || cz < -q || cx > LN + q || cz > LN + q) continue; for (let j = Math.max(1, Math.ceil(cz - q)); j <= Math.min(LN - 2, cz + q); j++) for (let i = Math.max(1, Math.ceil(cx - q)); i <= Math.min(LN - 2, cx + q); i++) { const d = Math.hypot(i - cx, j - cz) * LC / R; if (d >= 1) continue; const w = (1 - d) * (1 - d) * (1 + 1.6 * d) * (l.tr ?? 1), o = (j * LN + i) * 2; F[o] += w; F[o + 1] += w * (l.y - 7); } } const H = THREE.DataUtils.toHalfFloat; for (let i = 0; i < F.length; i++) this.d[i] = F[i] ? H(F[i]) : 0; this.t.needsUpdate = true; U.uLp.value.x = ox; U.uLp.value.y = oz; }
}
// mutu Ultra: pantulan sekitar yang sungguhan (kubus.js) untuk kaca, cat, dan logam; cat kendaraan & rangka sepeda punya lapisan bening mengilap di atas warnanya
const KUBUS = 'if(uKUc.w>0.5&&roughnessFactor<0.55){ vec3 kr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); radiance=mix(radiance,kubus(vCw,kr,roughnessFactor),1.0-smoothstep(0.38,0.55,roughnessFactor)); }';
const CAT = 'if(uKUc.w>0.5&&vM.z<0.36&&vM.w>0.015&&vM.w<0.36&&dlm<0.5){ float cv=clamp(dot(normal,geometryViewDir),0.0,1.0), cf=0.05+0.95*pow(1.0-cv,5.0); vec3 cr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); outgoingLight=mix(outgoingLight,kubus(vCw,cr,0.05),cf); }';
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('gagal memuat ' + src)); i.src = src; });
export let leafTex, waterN;
// relief tiap tekstur: kuat, lalu bobot tinggi dari merah/hijau/biru (nat bata lebih pucat daripada batanya, jadi dihitung dari selisih merah-biru)
const RELIEF = { papan9: [0.6], spandek: [1.2], plaster: [0.75], genteng: [1.5], wood: [0.8], woodold: [1], gedek: [1.25], brick: [1.1, [1.3, -0.2, -1.1]], concrete: [0.9], seng: [1.3], ijuk: [1.1], ubin: [1], paving: [1.3], jendela: [0.9], pintu: [1], rolling: [1.2], ruko2: [0.9], tower: [0.35], office: [0.4], warung: [0.35], terpal: [0.25], karung: [0.8], karat: [0.5], ban: [0.9], kulit: [0.8], kain: [0.7], rumput: [1.25], tanah: [1.35], batu: [1.7], pasir: [1.1], hutan: [1.35], kerikil: [1.6], aspal: [1.5], bulu: [0.5], sisik: [0.8], hide: [0.6], jati: [0.35], parket: [0.6], tegel: [0.3], rajut: [0.9], sprei: [1.1], rotan: [1.3], batik: [0.25], ketupat: [1.5], plazakd: [0.5], pvjingga: [1.2, [1.2, -0.1, -0.9]], mozkd: [0.35], sirap: [1.4], papanadat: [0.7], ukirkd: [0.55], karpet: [0.6], karpet2: [0.6], benda1: [0.5], daunrumah: [0.6], helai: [0.9], ukir: [1.4], ukirj: [1.2] };
const NM = KDG ? { detail: 'detail_kd', papan1: 'papan1_kd', papan3: 'papan3_kd', papan7: 'papan7_kd', songket: 'sasirangan', songket2: 'sasirangan2' } : SUMBAR ? { detail: 'detail_sb', papan1: 'papan1_sb' } : {}; // plat nomor, stiker, dan nama warung setempat
export async function loadTextures(renderer, size, prog) {
  let done = 0; const biasa = (n) => img(`./tex/${NM[n] || n}.webp`), besar = (i) => { if (!MUTU.hd || i.width >= size) return i; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = size; x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, size, size); return c; }, imgs = await Promise.all(TEX.map((n) => (MUTU.hd && n !== 'white' ? img(`./hd/tex/${NM[n] || n}.webp`).catch(() => biasa(n)) : biasa(n)).then((i) => { prog(++done / TEX.length * 0.5); return besar(i); }))), lum = [0.3, 0.5, 0.2];
  const pd = new Padat(renderer, TEX.length, size, MUTU.relief), isi = () => imgs.forEach((im, k) => { const r = RELIEF[TEX[k]]; pd.lapis(k, im, r?.[1] || lum, r ? r[0] : 0); });
  let ok = false; try { isi(); ok = pd.benar(); } catch (e) { if (!pd.etc) throw e; console.warn(e); } if (!ok && pd.etc) { console.warn('tekstur padat tidak cocok di perangkat ini', pd.galat); pd.etc = null; pd.buat(); isi(); } MUTU.padat = !!pd.etc; [U.uArr.value, U.uNrm.value] = pd.tutup();
  const mk = async (s, srgb, rep) => { const x = new THREE.Texture(await img(s)); if (srgb) x.colorSpace = THREE.SRGBColorSpace; if (rep) x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = MUTU.hd ? 16 : 4; x.needsUpdate = true; return x; };
  leafTex = await (MUTU.hd ? mk('./hd/tex/daun.webp', true, false).catch(() => mk('./tex/daun.webp', true, false)) : mk('./tex/daun.webp', true, false)); U.uNoise.value = await mk('./tex/noise.png', false, true); waterN = await mk('./tex/air.png', false, true);
}
// celana (3), kerudung (4), baju pengendara (6): warna yang lazim dipakai, linear
const PALET = { 3: [[0.069, 0.107, 0.188], [0.012, 0.013, 0.016], [0.069, 0.107, 0.188], [0.07, 0.058, 0.046], [0.26, 0.19, 0.115], [0.03, 0.045, 0.09], [0.15, 0.16, 0.17], [0.1, 0.105, 0.06]], 4: [[0.74, 0.62, 0.5], [0.82, 0.81, 0.78], [0.02, 0.032, 0.08], [0.25, 0.02, 0.045], [0.24, 0.33, 0.22], [0.013, 0.013, 0.015], [0.6, 0.32, 0.32], [0.04, 0.2, 0.21]], 6: [[0.3, 0.05, 0.04], [0.05, 0.12, 0.28], [0.45, 0.42, 0.36], [0.03, 0.035, 0.045], [0.08, 0.2, 0.12], [0.5, 0.3, 0.06], [0.22, 0.24, 0.27], [0.28, 0.16, 0.09]] };
const KG = [0.507, 0.368, 0.258], KK = [1.325, 1.153, 0.836], KG2 = [0.44, 0.31, 0.21], KK2 = [0.95, 0.72, 0.5];
export function warnaKode(k, t) { if (k < 1.0001) return [0, 1, 2].map((i) => 1 + (t[i] - 1) * k); if (k < 2.5) return [t[2] * 0.8 + 0.08, t[0] * 0.8 + 0.08, t[1] * 0.8 + 0.08]; const q = [0, 1, 2].map((i) => Math.floor(Math.sqrt(t[i]) * 255 + 0.5)), j = Math.floor(k + 0.01), x = (q[0] * 0.1031 + q[1] * 0.2157 + q[2] * 0.3719) * (j - 1.6), h = x - Math.floor(x); if (PALET[j]) return PALET[j][Math.floor(h * 8)]; const [a, b] = k < 5.01 ? [KG, KK] : [KG2, KK2]; return a.map((v, i) => v + (b[i] - v) * h); }
const VP = `
attribute vec3 aCol; attribute vec4 aMat; attribute vec4 aSw;
#ifdef USE_INSTANCING
attribute vec3 iTint; attribute float iPh; attribute float iBl; attribute float iLm; // iLm: sein (1 kiri, 2 kanan) + 3 x rem
#else
uniform vec3 iTint; uniform float iPh;
#define iBl 0.0
#define iLm 0.0
#endif
varying vec3 vC; varying vec4 vM; varying vec2 vU; flat varying float vSeed; varying float vLp; varying vec2 vLk;
uniform highp usampler2D uVP;
// f = bingkai ke berapa. Alamatnya dihitung dengan bilangan bulat: pecahan 32 bit hanya tepat sampai 16,7 juta, sedangkan titik di mutu Ultra lebih dari 22 juta (orangnya jadi robek).
// aSw.x disimpan dikurangi ${GESER_VAT} supaya yang muat dua kali lipat
ivec2 vatU(float f){ int a=int(aSw.x)+${GESER_VAT}+int(f+0.5)*int(aSw.z+0.5); return ivec2(a&4095,a>>12); }
// satu titik pada satu bingkai: xyz = letak (-8..8 m), w = arah permukaan (segi delapan, 8+8 bit). Kolom 0 = letak, kolom 1 = normal
mat2x3 vatT(float f){ uvec4 q=texelFetch(uVP,vatU(f),0); vec2 o=vec2(float(q.w&255u),float(q.w>>8))/127.5-1.0; vec3 n=vec3(o,1.0-abs(o.x)-abs(o.y)); float t=max(-n.z,0.0); n.x+=n.x>=0.0?-t:t; n.y+=n.y>=0.0?-t:t; return mat2x3(vec3(q.xyz)/4095.9375-8.0,normalize(n)); }
uniform float uTime,uAngin,uFs;
// warga: aSw.w = 11; iPh = putaran langkah, iBl = klip (0 diam, 1 ngobrol, 2 lari, 3 melambai) + bobot. aSw.w = 11 + n + laju: orang yang bekerja (klip 1 = pekerjaannya, 8n bingkai, laju < 1 putaran per detik; tanpa klip lari dan lambai)
mat2x3 vatA(float f0,float f1,float w){ return vatT(f0)*(1.0-w)+vatT(f1)*w; }
// antarbingkai dilengkungkan (Hermite monoton), bukan garis lurus: gerak warga mengalir dan tidak patah-patah walaupun bingkainya sedikit. o = bingkai pertama klip, n = banyaknya
vec3 vatM(vec3 p,vec3 q){ vec3 s=p*q; return mix(vec3(0.0),2.0*s/(p+q),greaterThan(s,vec3(1e-12))); }
mat2x3 vatH(float o,float n,float g,float t){ mat2x3 b=vatT(o+g),c=vatT(o+mod(g+1.0,n)); vec3 a=vatT(o+mod(g+n-1.0,n))[0],d=vatT(o+mod(g+2.0,n))[0],e=c[0]-b[0],m0=vatM(b[0]-a,e),m1=vatM(e,d-c[0]); float s=1.0-t;
  return mat2x3(b[0]+e*(t*t*(3.0-2.0*t))+m0*(t*s*s)-m1*(t*t*s),b[1]*s+c[1]*t); }
mat2x3 vatW(){ float fr=fract(iPh*aSw.y)*16.0,f0=floor(fr); mat2x3 a=vatH(0.0,16.0,f0,fr-f0); float k=floor(iBl+0.001),w=clamp((iBl-k)*1.03,0.0,1.0); if(w<0.004) return a;
  bool kj=aSw.w>11.95; if(k>1.5&&k<2.5){ if(kj) return a; return a*(1.0-w)+vatH(32.0,16.0,f0,fr-f0)*w; } float nk=kj&&k>0.5?floor(aSw.w-11.0+0.001)*8.0:8.0,q=fract(uTime*(k<0.5?0.16:kj?fract(aSw.w):k<2.0?0.30:0.80)+fract(iTint.r*13.7+iTint.b*7.3))*nk,g=floor(q),o=k<0.5?16.0:(k<2.0||kj)?24.0:48.0; return a*(1.0-w)+vatH(o,nk,g,q-g)*w; }
// pengendara: 10 = mengayuh 16 bingkai; 10.1 = itu + 8 bingkai kaki turun saat berhenti; 10.3 = dua pose saja (motor: melaju, berhenti). iBl = bobot berhenti
mat2x3 vatK(){ float b=clamp(iBl,0.0,1.0); if(aSw.w>10.2) return vatA(0.0,1.0,b); float c=fract(iPh*aSw.y), fr=c*16.0, f0=floor(fr); mat2x3 a=vatA(f0,mod(f0+1.0,16.0),fr-f0); if(aSw.w>10.05&&b>0.004){ float q=c*8.0, g=floor(q); a=a*(1.0-b)+vatA(16.0+g,16.0+mod(g+1.0,8.0),q-g)*b; } return a; }
mat2x3 vatO(){ if(aSw.w>10.5) return vatW(); return vatK(); }
// kode warna (aMat.y) per orang, diundi dari warnanya sendiri supaya sama di semua layar; padanannya di JS: warnaKode()
vec3 warnaKode(float k){ if(k<1.0001) return mix(vec3(1.0),iTint,k); if(k<2.5) return iTint.brg*0.8+0.08; vec3 q=floor(sqrt(iTint)*255.0+0.5); float h=fract(dot(q,vec3(0.1031,0.2157,0.3719))*(floor(k+0.01)-1.6)); int i=int(h*8.0);
  ${[3, 4, 6].map((j) => `if(k>${j}.0-0.5&&k<${j}.0+0.5){ ${PALET[j].map((c, i) => `if(i==${i}) return vec3(${c.map((v) => v.toFixed(3))});`).join(' ')} }`).join('\n  ')}
  if(k<5.01) return mix(vec3(0.507,0.368,0.258),vec3(1.325,1.153,0.836),h); return mix(vec3(0.44,0.31,0.21),vec3(0.95,0.72,0.50),h); }
// 2.3 + panjang engkol/2 = pedal: ikut berputar mengelilingi poros tetapi tetap datar
// kaki dua ruas: 3/4 = paha/betis pesepeda, 5/6 = becak, 7/8 = pejalan. aSw.xy = pinggul (y,z), aSw.z = sisi
vec2 rt2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }
vec3 legA(){ float L=0.42; float t,k; if(aSw.w<6.5){ float a=iPh*1.26+(aSw.z>0.0?0.0:3.14159); vec2 bb = aSw.w<4.5 ? vec2(-0.63,0.19) : vec2(-0.58,0.38); vec2 an=bb+vec2(-cos(a)*0.165+0.085,-sin(a)*0.165-0.07); float D=min(length(an),0.835); float f=atan(an.y,-an.x), al=acos(clamp(D/(2.0*L),-1.0,1.0)); t=f+al; vec2 kn=L*vec2(-cos(t),sin(t)); vec2 e=an-kn; k=atan(e.y,-e.x); }
 else { float a=iPh*0.5+(aSw.z>0.0?0.0:3.14159); t=0.44*sin(a)+0.05; k=t-(0.12+0.85*pow(max(0.0,sin(a+1.15)),1.5)); } return vec3(-t,-k,L); }
// roda depan mobil dibelokkan pada porosnya
vec3 belok(vec3 p){ float c=cos(iBl),s=sin(iBl); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); }
bool rodaBelok(){ return aSw.w>1.5&&aSw.w<2.5&&aSw.y>0.3&&abs(aSw.w-2.0)>0.02; }
mat2 swR(){ float a = aSw.w > 8.5 ? aSw.z*sin(iPh*0.5) : aSw.w < 1.5 ? aSw.z*sin(iPh)*(0.55+1.5*uAngin) : aSw.z*iPh; float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
// kain bendera (aSw.w = 0.3): aSw.xyz = jarak dari tiang, panjang kain, seberapa kain terkulai saat angin lemah. Kain diam membentang ke +x, di sini diputar ke arah angin lalu beriak
vec3 kbN;
vec3 kibar(vec3 p,float sisi){
 #ifdef USE_INSTANCING
  mat3 R=mat3(instanceMatrix); vec3 o=instanceMatrix[3].xyz;
 #else
  mat3 R=mat3(modelMatrix); vec3 o=modelMatrix[3].xyz;
 #endif
  float ph=o.x*0.7+o.z*0.9, f=clamp(uAngin*1.55,0.0,1.0), s=aSw.x, L=aSw.y, q=s/L, ar=${ARAH_ANGIN.toFixed(3)}+0.35*sin(uFs*0.31+ph)+0.15*sin(uFs*0.83+ph*1.7);
  vec3 W=vec3(sin(ar),0.0,cos(ar)); vec2 d=normalize(vec2(dot(R[0],W),dot(R[2],W))), n=vec2(-d.y,d.x); float t=uFs*5.4+ph, U1=1.0-aSw.z, K=5.4/L, A=L*(0.05+0.085*f)*(1.0+2.2*U1)*pow(q+0.0001,0.75), yk=0.9+3.6*U1, a=s*K-t+p.y*yk, b=s*K*2.35-t*1.72+p.y*yk*2.2+1.0;
  float w=A*(sin(a)+0.36*sin(b)), dw=A*K*(cos(a)+0.85*cos(b)), th=1.2*(1.0-f)*(1.0-f)*aSw.z, e=s*(1.0-0.12*f*q)*cos(th);
  vec3 r=vec3(p.x-s,p.y-s*sin(th)*(0.5+0.5*q),p.z); r.xz+=d*e+n*w; vec2 m=n-d*dw*1.35; kbN=normalize(vec3(m.x,0.25*sin(th)-A*yk*cos(a)*1.2,m.y))*sisi; return r; }`;
// dinding (plester, anyaman, bata, beton): percikan tanah di kaki dinding, lumut lembap, alur air hujan; tiap bangunan berbeda
const KOTOR = `if(vM.x>0.5&&vM.x<7.5&&vM.w>-0.1&&vM.w<1.05&&abs(vM.x-2.0)>0.6&&abs(vM.x-3.5)>1.0){ vec2 q=vLk+vec2(vSeed*37.0,0.0); vec3 n1=texture2D(uNoise,q*vec2(0.09,0.07)).rgb, n2=texture2D(uNoise,q*vec2(0.42,0.018)+0.3).rgb; float t=max(vLk.y-0.2,0.0);
  float bw=smoothstep(0.55+n1.r*0.9,0.0,t); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.52,0.43,0.34)+vec3(0.035,0.022,0.012),bw*0.62*(0.35+vSeed*0.65)); float lm=smoothstep(0.5,0.72,n1.g+0.16*vSeed)*smoothstep(1.6,0.1,t); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.50,0.56,0.42),lm*0.55);
  float al=smoothstep(0.52,0.78,n2.r)*(0.35+0.65*n1.b); diffuseColor.rgb*=1.0-0.26*al*(0.3+0.7*vSeed); diffuseColor.rgb*=0.93+0.12*n1.b; }`;
// sisi dalam kabin kendaraan: pelapis abu-abu, kaca bening dari dalam
const DALAM = `
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing){ if(vM.w>0.38&&vM.w<0.46&&vM.z<0.08) discard; dlm=1.0; diffuseColor.rgb=mix(vec3(0.20,0.195,0.18),diffuseColor.rgb*0.5,0.22); }
#endif
`;
export const uberKend = () => uber({ side: THREE.DoubleSide, shadowSide: THREE.BackSide });
// kaca kendaraan dari dekat: bening agak gelap, menggelap penuh sebelum modelnya berganti ke yang ringan. uKj = [mulai menggelap, gelap penuh]
export const KACA_J = { value: new THREE.Vector2(14, 22) };
export const uberKaca = () => { const m = uber({ side: THREE.DoubleSide, transparent: true, depthWrite: false }); m.defines = { ...m.defines, KACA: 1 }; return m; };
export function uber(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, envMapIntensity: 1, ...opts });
  const own = { iTint: { value: new THREE.Color(1, 1, 1) }, iPh: { value: 0 } }; m.userData.u = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uArr: U.uArr, uNoise: U.uNoise, uNight: U.uLampu, uWet: U.uWet, uTime: U.uTime, uVP: U.uVP, uAngin: U.uAngin, uFs: U.uFs }, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n mat2x3 vT; if(aSw.w>9.5){ vT=vatO(); objectNormal=vT[1]; } else if(aSw.w>0.25&&aSw.w<0.35){ vT[0]=kibar(position,sign(objectNormal.z)); objectNormal=kbN; } else if(aSw.w>2.5&&aSw.w<8.5){ vec3 g=legA(); objectNormal.yz = rt2(objectNormal.yz, mod(aSw.w,2.0)>0.5?g.x:g.y); } else if(aSw.w>0.5&&(aSw.w<2.32||aSw.w>2.48)){ objectNormal.yz = swR()*objectNormal.yz; if(rodaBelok()) objectNormal=belok(objectNormal); }')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if(aSw.w>9.5||(aSw.w>0.25&&aSw.w<0.35)) transformed=vT[0]; else if(aSw.w>2.5&&aSw.w<8.5){ vec3 g=legA(); vec2 q=transformed.yz-aSw.xy; if(mod(aSw.w,2.0)>0.5) q=rt2(q,g.x); else { q-=vec2(-g.z,0.0); q=rt2(q,g.y)+rt2(vec2(-g.z,0.0),g.x); } transformed.yz=q+aSw.xy; } else if(aSw.w>2.32&&aSw.w<2.48){ vec2 c=vec2((position.x>0.0?2.3-aSw.w:aSw.w-2.3)*2.0,0.0); transformed.yz+=swR()*c-c; } else if(aSw.w>0.5){ transformed.yz = swR()*(transformed.yz-aSw.xy)+aSw.xy; if(rodaBelok()){ vec3 o=vec3((aSw.w-2.0)/0.25,0.0,aSw.y); transformed=belok(transformed-o)+o; } }
        vLp = aMat.w>2.25&&aMat.w<2.55 ? step(abs(mod(iLm,3.0)-(position.x>0.0?1.0:2.0)),0.5) : floor(iLm/3.0+0.01);
        vC = aCol*warnaKode(aMat.y); vM = aMat; vU = uv; vLk = vec2(position.x+position.z, position.y);
        #ifdef USE_INSTANCING
        vSeed = fract(instanceMatrix[3].x*0.137+instanceMatrix[3].z*0.071);
        #else
        vSeed = 0.3;
        #endif`);
    if (m.defines?.KACA) { s.uniforms.uKj = KACA_J; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uKj;').replace('#include <opaque_fragment>', `{ float cv=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0), a=max(0.34+0.5*pow(1.0-cv,4.0),smoothstep(uKj.x,uKj.y,length(vViewPosition))); diffuseColor.a=a; outgoingLight/=mix(1.0,max(a,0.3),0.6); }\n#include <opaque_fragment>`); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2DArray uArr; uniform sampler2D uNoise; uniform float uNight,uWet; varying vec3 vC; varying vec4 vM; varying vec2 vU; flat varying float vSeed; varying float vLp; varying vec2 vLk;`)
      .replace('#include <map_fragment>', 'vec4 tx = texture(uArr, vec3(vU, floor(vM.x+0.5))); diffuseColor.rgb *= tx.rgb*vC; float dlm=0.0;\n' + KOTOR + DALAM)
      .replace('#include <roughnessmap_fragment>', 'float glass = vM.w>1.1&&vM.w<1.5 ? smoothstep(1.08,1.3,tx.b/max(tx.r,0.02)) : 0.0; float up=clamp((vec4(vNormal,0.0)*viewMatrix).y,0.0,1.0), bs=uWet*(0.3+0.7*up); diffuseColor.rgb*=1.0-0.27*bs*step(0.35,vM.z); float kcm=step(0.38,vM.w)*step(vM.w,0.46)*step(vM.z,0.08)*(1.0-dlm); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.012,0.018,0.020)+diffuseColor.rgb*0.4,kcm); float roughnessFactor = mix(mix(mix(vM.z,max(0.16,vM.z*0.42),bs), 0.08, glass), 0.92, dlm);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = (vM.w>1.1 ? glass*0.12 : max(vM.w,0.0)*(1.0-kcm))*(1.0-dlm);')
      .replace('#include <emissivemap_fragment>', `
        if(vM.w<-0.1) totalEmissiveRadiance += diffuseColor.rgb*(vM.w<-1.0 ? vec3(1.05,1.1,1.15)*(1.0-uNight)+vec3(0.02,0.03,0.05) : mix(vec3(0.20,0.18,0.15),vec3(0.13,0.09,0.055),uNight)); // isi rumah: cahaya pantulan ruangan; jendela dilihat dari dalam: terang siang
        else if(vM.w>2.25 && vM.w<2.55) totalEmissiveRadiance += diffuseColor.rgb*(vLp*3.4+0.02); // sein: hanya menyala saat berkedip
        else if(vM.w>2.55 && vM.w<2.85) totalEmissiveRadiance += diffuseColor.rgb*(uNight*1.0+vLp*3.0); // lampu belakang + rem
        else if(vM.w>1.5 && vM.w<2.25) totalEmissiveRadiance += diffuseColor.rgb*(uNight*3.2+0.05)*(vM.w>2.1 ? smoothstep(0.30,0.55,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))) : 1.0); // 2.15: hanya huruf terangnya yang menyala, alasnya tidak
        else if(vM.w>2.5) totalEmissiveRadiance += diffuseColor.rgb*2.2;
        else if(vM.w>1.1){ float ly=floor(vM.x+0.5); vec2 cl = floor(vU*(ly==16.0?vec2(8.0):ly==17.0?vec2(6.0,4.0):vec2(2.0,1.0))); float h = fract(sin(dot(cl,vec2(12.9,78.2))+vSeed*91.7)*4375.5); totalEmissiveRadiance += glass*uNight*step(ly>15.5&&ly<17.5?0.80:0.56,h)*(ly>15.5&&ly<17.5?0.18+0.34*fract(h*31.7):0.7+0.3*fract(h*31.7))*mix(vec3(1.0,0.72,0.38),vec3(0.8,0.9,1.0),step(0.8,h))*(${MUTU.kamar ? 'mix(vec3(0.34),kmr*1.05,kw)' : '0.34'}); ${MUTU.kamar ? 'totalEmissiveRadiance+=kmr*kw*(0.17*(1.0-uNight)+0.006);' : ''} }
        else if(floor(vM.x+0.5)==18.0) totalEmissiveRadiance += diffuseColor.rgb*uNight*0.6;`);
    if (MUTU.kamar) { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + KAMAR(MUTU.kamar, L.tower, L.office)).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + (MUTU.kubus ? 'reflectedLight.indirectSpecular*=1.0+1.1*kcm+0.35*glass;' : SILUET)); }
    terang(s, 1); if (MUTU.kubus) { Object.assign(s.uniforms, KB); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KB_FN).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + KUBUS).replace('#include <opaque_fragment>', CAT + '\n#include <opaque_fragment>'); } relief(s, 'normal=tegak(normal,-vViewPosition,vU,(texture(uNrm,vec3(vU,floor(vM.x+0.5))).rg*2.0-1.0)*dk*(1.0-glass)*(1.0-dlm)*(vM.w<-0.1?0.42:1.0));');
    s.fragmentShader = s.fragmentShader.replace('rgD=1.0;', 'rgD=1.0; if(vM.w<-0.1&&vM.w>-1.0) totalEmissiveRadiance=vec3(0.0);'); // di ruangan aktif cahayanya dihitung sungguhan
  };
  m.customProgramCacheKey = () => 'uber'; return m;
}
// bayangan utk orang beranimasi (kaki & kayuhan ikut bergerak di bayangan)
export function uberDalam() { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uTime: U.uTime, uVP: U.uVP, iTint: { value: new THREE.Color(1, 1, 1) }, iPh: { value: 0 } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', `#include <begin_vertex>
  if(aSw.w>9.5) transformed=vatO()[0];`); }; m.customProgramCacheKey = () => 'uberDalam'; return m; }
// di kejauhan (tingkat mip tinggi) rata-rata tembus pandang tekstur daun turun; dinaikkan lagi supaya tajuk pohon tidak menipis
export const TEBAL = 'vec2 tx=vMapUv*vec2(textureSize(map,0)); float lv=0.5*log2(max(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx))),1.0)); diffuseColor.a*=1.0+lv*0.22; ';
// hijau daun & rumput yang lebih alami: tidak menyala, condong ke zaitun. Dipakai daun, rumpun, dan tanah berumput supaya warnanya tetap menyatu
export const HJ = 'vec3 hj(vec3 c){ float l=dot(c,vec3(0.30,0.56,0.14)); return mix(c,l*vec3(0.90,0.98,0.68),0.32*clamp((c.g-max(c.r*0.82,c.b))*16.0,0.0,1.0)); }';
export function foliage(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ map: leafTex, alphaTest: 0.42, side: THREE.DoubleSide, ...opts });
  m.onBeforeCompile = (s) => {
    terang(s); s.uniforms.uTime = U.uTime; s.uniforms.uFs = U.uFs; s.uniforms.uAngin = U.uAngin; s.uniforms.uGr = U.uGr; s.uniforms.uSunV = SUNV; s.uniforms.uSunC = SUNC;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec3 aCol; varying vec3 vC; varying float vKt; uniform float uTime,uAngin,uFs; uniform vec3 uGr;\n#ifdef USE_INSTANCING\n attribute vec3 iTint;\n#endif')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vKt=aCol.b>0.2&&aCol.b<0.5?1.0:0.0;
      #ifdef USE_INSTANCING
       if(aCol.b>0.5) transformed*=1.0-smoothstep(uGr.z*0.72,uGr.z*1.02*aCol.b,distance(instanceMatrix[3].xz,uGr.xy)); // rumput mengecil halus di tepi jangkauan
       float ph = instanceMatrix[3].x*0.3+instanceMatrix[3].z*0.4; float k = aCol.g*0.035*position.y*(0.10+uAngin*1.7); k=min(k,0.03+0.5*uAngin); float gst=k*uAngin*(1.1+0.9*sin(uFs*0.45+ph*0.25)), hl=aCol.g*(0.004+0.022*uAngin); // dahan berayun pelan, daun bergetar halus; keduanya mengikuti kuat angin
       transformed.x += sin(uFs*1.1+ph+position.y*0.35)*k+gst+sin(uFs*3.7+position.y*5.0+position.z*7.0+ph)*hl; transformed.z += cos(uFs*0.9+ph*1.3+position.x*0.4)*k*0.6+cos(uFs*4.3+position.x*6.0+ph)*hl; vC = iTint*aCol.r;
      #else
       vC = vec3(aCol.r);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n ' + HJ + ' varying vec3 vC; varying float vKt; uniform vec3 uSunV, uSunC;')
      .replace('#include <color_fragment>', TEBAL + 'diffuseColor.rgb = hj(diffuseColor.rgb)*vC; if(vKt>0.5){ vec3 gn=cross(dFdx(vViewPosition),dFdy(vViewPosition)); diffuseColor.a*=smoothstep(0.10,0.50,abs(dot(gn,normalize(vViewPosition)))/max(length(gn),1e-12)); } // lembar daun yang tepat menyamping tampak seperti garis: hilangkan')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', 'float tr = pow(max(dot(normalize(-vViewPosition), uSunV),0.0),3.0); outgoingLight += diffuseColor.rgb*vec3(1.10,1.06,0.62)*uSunC*tr*0.25;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'foliage'; return m;
}
export const SUNV = { value: new THREE.Vector3(0, 1, 0) }, SUNC = { value: new THREE.Color(1, 1, 1) };
