// Air laut & danau: warna mengikuti kedalaman, buih di tepi, riak dari angin, dan pantulan langit (grafis Tinggi: juga pantulan sekitarnya).
import * as THREE from 'three';
import { terrainH, laut } from './map.js';
import { SUMBAR as SB, KDG } from './daerah.js';
const SUMBAR = SB || KDG;
import { DANAU, mukaAir } from './wilayah.js';
import { sungaiDekat } from './sumbar.js';
import { U, waterN, MUTU } from '../gfx/material.js';
import { pakaiPantul } from '../gfx/pantul.js';
import { KB, KB_FN } from '../gfx/kubus.js';
const N = 128, C = 4, S = N * C, LAUT = 0.35;
export const UK = { uKd: { value: null }, uKp: { value: new THREE.Vector4(0, 0, 1 / S, 0) } };
// peta kedalaman kecil di sekitar pemain, dihitung bertahap hanya bila ada air di dekatnya
export class Kedalaman {
  constructor() { this.d = new Uint16Array(N * N); this.b = new Uint16Array(N * N); const t = (this.t = new THREE.DataTexture(this.d, N, N, THREE.RedFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; UK.uKd.value = t; this.x = 1e9; this.z = 1e9; this.j = null; }
  dekat(p) { if (SUMBAR) for (const o of sungaiDekat(p.x, p.z)) if (!o.kr && o.d < 230) return true; if (laut(p.x, p.z) > (SUMBAR ? -900 : -420)) return true; for (const d of DANAU) if (Math.hypot(p.x - d.x, p.z - d.z) < d.r + 260) return true; return false; }
  langkah(p, penuh) {
    this.ada = this.dekat(p); if (!this.j) { if (!this.ada || Math.hypot(p.x - this.x, p.z - this.z) < 70) return; this.j = { r: 0, ox: Math.round(p.x / C) * C - S / 2, oz: Math.round(p.z / C) * C - S / 2, x: p.x, z: p.z }; }
    const J = this.j, t0 = performance.now(), H = THREE.DataUtils.toHalfFloat; while (J.r < N) { const z = J.oz + (J.r + 0.5) * C; for (let i = 0; i < N; i++) { const x = J.ox + (i + 0.5) * C; let a = SUMBAR ? Math.max(LAUT, mukaAir(x, z)) : LAUT; if (!SUMBAR) for (const d of DANAU) if (Math.abs(x - d.x) < d.r && Math.abs(z - d.z) < d.r) a = d.y; this.b[J.r * N + i] = H(Math.max(-2, Math.min(20, a - terrainH(x, z)))); } J.r++; if (!penuh && performance.now() - t0 > 0.9) return; }
    this.d.set(this.b); this.t.needsUpdate = true; UK.uKp.value.set(J.ox, J.oz, 1 / S, 1); this.x = J.x; this.z = J.z; this.j = null;
  }
}
// buih: 1 laut berombak, 0.3 danau
export function bahanAir(warna, buih, pantul) {
  const m = new THREE.MeshStandardMaterial({ color: warna, roughness: 0.07, metalness: 0, transparent: true }); m.userData.air = 1;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uAl: U.uAl, uWN: { value: waterN }, uAngin: U.uAngin, uNoise: U.uNoise, uHujan: U.uHujan, uNight: U.uNight, uBuih: { value: buih } }, UK); if (pantul) pakaiPantul(s); if (pantul && MUTU.kubus) { Object.assign(s.uniforms, KB); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KB_FN); }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime,uAngin,uHujan,uBuih,uNight; uniform vec2 uAl; uniform sampler2D uWN,uNoise; uniform highp sampler2D uKd; uniform vec4 uKp; varying vec3 vWp; float bh,fo; vec2 gel(vec2 p,vec2 d,float k,float w,float a){ return d*(a*k*cos(dot(p,d)*k-uTime*w)); }')
      .replace('#include <map_fragment>', `vec2 wp=vWp.xz+uAl; float D=length(vWp-cameraPosition), ps=texture2D(uNoise,wp*0.0016+uTime*0.0006).r; vec3 Vw=normalize(cameraPosition-vWp); bh=pow(1.0-clamp(Vw.y,0.0,1.0),3.0);
       vec2 kd=(vWp.xz-uKp.xy)*uKp.z; float tp=min(min(kd.x,kd.y),min(1.0-kd.x,1.0-kd.y)), dp=8.0; if(uKp.w>0.5&&tp>0.0) dp=mix(8.0,max(texture2D(uKd,kd).r,0.0),smoothstep(0.0,0.08,tp));
       // makin dalam makin pekat; di tempat dangkal dasar air terlihat dan warnanya kehijauan
       float tb=1.0-exp(-dp*0.62); vec3 dg=diffuseColor.rgb*vec3(1.9,2.6,2.1)+vec3(0.02,0.06,0.05); diffuseColor.rgb=mix(dg*0.5,diffuseColor.rgb*0.42*mix(vec3(0.62,0.80,0.92),vec3(1.0,1.08,1.04),ps),tb);${KDG ? ' diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.062,0.058,0.026),0.72*tb);' : ''}
       // buih: garis ombak yang datang ke tepi + sisa buih berlubang-lubang
       vec2 nb=texture2D(uNoise,wp*0.085+vec2(uTime*0.012,-uTime*0.009)).rg; float nb2=texture2D(uNoise,wp*0.31-uTime*0.02).b; float gb=fract(dp*0.62+uTime*0.085+nb.r*0.35), bl=smoothstep(0.80,0.97,gb)*(1.0-smoothstep(0.97,1.0,gb))*smoothstep(1.9,0.25,dp)*uBuih; float tpi=smoothstep(0.42*uBuih+0.02,0.0,dp+(nb.g-0.5)*0.35*uBuih); fo=clamp((bl*0.9+tpi)*smoothstep(0.30,0.62,nb2+0.28*tpi),0.0,1.0)*(0.4+0.6*uBuih); fo*=1.0-smoothstep(90.0,260.0,D);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.86,0.90,0.90),fo); diffuseColor.a=clamp(mix(mix(0.16,0.94,tb),1.0,clamp(bh*1.3+0.0011*D,0.0,1.0))+fo*0.8,0.0,1.0)*smoothstep(0.0,0.05,dp+0.02);`)
      .replace('#include <normal_fragment_maps>', `{ float k=1.0/(1.0+D*0.013), an=0.30+uAngin*0.9, dl=smoothstep(0.1,2.0,dp); vec2 a=texture2D(uWN,wp*0.017+vec2(uTime*0.006,uTime*0.009)).xy-0.5, b=texture2D(uWN,wp.yx*0.057-vec2(uTime*0.015,-uTime*0.011)).xy-0.5, c=texture2D(uWN,vec2(wp.x*0.8-wp.y*0.6,wp.x*0.6+wp.y*0.8)*0.19+vec2(-uTime*0.04,uTime*0.03)).xy-0.5; vec2 n=(a*0.40+b*0.34*k+c*0.30*k*k*(1.0+uHujan))*an*(0.30+0.70*k);
       n+=(gel(wp,vec2(0.28,-0.96),0.16,1.1,0.16)+gel(wp,vec2(-0.38,-0.925),0.27,1.5,0.08)+gel(wp,vec2(0.72,-0.69),0.45,1.9,0.035))*uBuih*dl*(0.4+0.6*uAngin)*(0.25+0.75*k); n*=(1.0-0.5*bh); normal=normalize((viewMatrix*vec4(n.x*1.35,1.0,n.y*1.35,0.0)).xyz); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,0.30,clamp(D*0.0010,0.0,1.0)),0.8,fo);')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${pantul ? `if(uSk>0.5&&D<220.0){ vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,normalize(mix(normal,(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz,0.55))),viewMatrix); rw.y=abs(rw.y); vec4 pl=pantulLayar(vWp,normalize(rw),1.0); float fr=0.02+0.98*pow(1.0-clamp(dot(normal,geometryViewDir),0.0,1.0),5.0); ${MUTU.kubus ? 'if(uKUc.w>0.5) reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,mix(textureLod(uKUa,normalize(rw),0.36).rgb,textureLod(uKUb,normalize(rw),0.36).rgb,uKUw)*fr,(1.0-fo)*(1.0-smoothstep(120.0,220.0,D)));' : ''} reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,pl.rgb*fr,pl.a*(1.0-fo)*(1.0-smoothstep(50.0,130.0,D))); }` : ''}`);
  }; m.customProgramCacheKey = () => 'air' + (pantul ? 1 : 0); return m;
}
