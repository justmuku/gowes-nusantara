// Tanah: potongan dekat (petak 8 m), jala tengah (20 m), dan jala jauh (60 m), dgn tekstur campuran & sawah.
// Tepi tiap lapis melebur perlahan ke bentuk lapis di luarnya (aK = tinggi & arah permukaan yang lebih kasar), jadi bukit tidak meloncat bentuknya dan tidak ada celah.
import * as THREE from 'three';
import { terrainH, region, nearestRoad, SEA_Z, laut, isSawah } from './map.js';
import { SUMBAR, KDG } from './daerah.js';
import { DANAU, jarakPulau } from './wilayah.js';
import { clamp, smooth, lerp, fbm } from '../core/util.js';
import { U, L, terang, relief, MUTU, HJ } from '../gfx/material.js';
import { bahanAir, Kedalaman } from './air.js';
export const CS = 160, Q = 20, D = CS / Q; // potongan 160 m, petak 8 m
const key = (a, b) => (a + 100) * 1000 + b + 100;
function splat(x, z, h, slope, o, i) { // bobot: rumput, tanah, hutan, sawah | pasir, batu, paving, basah
  const r = region(x, z), n = fbm(x / 34, z / 34, 3), rd = nearestRoad(x, z), nr = rd.edge < 1e8 ? 1 - smooth(1, 7, rd.edge) : 0; const sw = isSawah(x, z, r) ? 1 : 0;
  let pas = KDG ? 0 : SUMBAR ? smooth(-150, -62, laut(x, z) + n * 30) * (1 - smooth(6.2, 10.5, h + n * 5)) : z > 2300 ? smooth(0.80, 0.90, jarakPulau(x, z) + n * 0.05) : smooth(SEA_Z - 170, SEA_Z - 70, z + n * 30), bt = (SUMBAR ? smooth(lerp(1.0, 0.62, clamp(r.karst * 3)), lerp(1.5, 0.95, clamp(r.karst * 3)), slope) : smooth(0.62, 0.95, slope)) * (1 - pas), pav = r.kota * (1 - pas) * (KDG ? (1 - smooth(6, 10, rd.edge)) * (rd.e?.t.layang ? 0 : 1 - smooth(0.3, 0.6, slope)) : 1), sawah = sw * (1 - pas) * (rd.edge > 5 ? 1 : 0), ht = Math.max(r.hutan * (0.55 + 0.45 * smooth(-0.3, 0.2, n)), r.sawit * (0.34 + 0.4 * smooth(-0.1, 0.45, n))), tn = clamp(smooth(0.16, 0.5, n) * 0.42 + nr * 0.55 + r.kampung * 0.3 + r.sawit * 0.36);
  if (r.teh > 0.3 && !sawah && rd.edge > 3) { o.set([tn * 0.4, 0, -smooth(0.3, 0.6, r.teh), 0], i); return [bt * 0.5, 0, 0, 0]; } o.set([tn * (1 - r.sabana * 0.35), ht, sawah, pas], i); return [Math.max(bt, r.karst * smooth(0.42, 0.8, slope)), pav, r.sabana * (1 - pas), r.abu * (0.75 + 0.25 * smooth(-0.2, 0.3, n))];
}
// tinggi untuk jala kasar: titik di dekat jalan diturunkan ke bawah jalannya, supaya lereng yang disederhanakan tidak menelan jalan
const kasar = (x, z, D) => { const h = terrainH(x, z), n = nearestRoad(x, z); return n.e && !n.e.t.layang && n.edge < D * 0.6 ? Math.min(h, n.y - 0.25 - D * 0.01) : h; };
// tinggi & arah permukaan jala kasar H (baris M titik, jarak G) di titik (i, j) dalam satuan petak; segitiganya sama dengan yang digambar
function diKasar(H, M, G, u, v, o, k) {
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, at = (a, b) => H[(j + b + 1) * M + i + a + 1], nx = (a, b) => (H[(j + b + 1) * M + i + a + 2] - H[(j + b + 1) * M + i + a]) / (2 * G), nz = (a, b) => (H[(j + b + 2) * M + i + a + 1] - H[(j + b) * M + i + a + 1]) / (2 * G);
  const e = fu < 1e-6 && fv < 1e-6, T = (f) => (e ? f(0, 0) : fu + fv <= 1 ? f(0, 0) + (fu ? (f(1, 0) - f(0, 0)) * fu : 0) + (fv ? (f(0, 1) - f(0, 0)) * fv : 0) : f(1, 1) + (f(0, 1) - f(1, 1)) * (1 - fu) + (f(1, 0) - f(1, 1)) * (1 - fv)), sx = T(nx), sz = T(nz), l = 1 / Math.sqrt(1 + sx * sx + sz * sz); o[k] = T(at); o[k + 1] = -sx * l; o[k + 2] = l; o[k + 3] = -sz * l;
}
const indeks = (n) => { const N = n + 1, I = N * N < 65536 ? new Uint16Array(n * n * 6) : new Uint32Array(n * n * 6); let t = 0; for (let b = 0; b < n; b++) for (let i = 0; i < n; i++) { const a = b * N + i; I[t++] = a; I[t++] = a + N; I[t++] = a + 1; I[t++] = a + 1; I[t++] = a + N; I[t++] = a + N + 1; } return new THREE.BufferAttribute(I, 1); };
// jala tanah berpusat di sekitar pemain: n x n petak selebar D. Dibangun baris demi baris di balik layar lalu ditukar; titik yang sudah pernah dihitung dipakai lagi.
// st = langkah pusatnya, kali = perbandingan dengan jala yang lebih kasar di luarnya (0 = paling luar)
class Jala {
  constructor(scene, mat, D, n, st, kali) { Object.assign(this, { D, n, st, kali, I: indeks(n), J: null, L: null }); this.m = new THREE.Mesh(new THREE.BufferGeometry(), mat); this.m.frustumCulled = false; this.m.renderOrder = 4; this.m.matrixAutoUpdate = false; scene.add(this.m); }
  get jari() { return this.L ? this.n * this.D / 2 : 0; }
  langkah(x, z, ms) { const st = this.st; if (ms > 1e6) this.J = null; if (!this.J) { const L = this.L; if (L && Math.abs(x - L.cx) <= st * 0.75 && Math.abs(z - L.cz) <= st * 0.75) return true; this.J = this.baru(Math.round(x / st) * st, Math.round(z / st) * st); } const t0 = performance.now(); do { if (this.baris(this.J)) { this.J = null; return true; } } while (performance.now() - t0 < ms); return false; }
  baru(cx, cz) { const { D, n, kali } = this, N = n + 1, M = n + 3, K = kali ? n / kali + 3 : 0; return { cx, cz, r: 0, x0: cx - D * n / 2, z0: cz - D * n / 2, H: new Float32Array(M * M), HK: new Float32Array(K * K), P: new Float32Array(N * N * 3), No: new Float32Array(N * N * 3), S: new Float32Array(N * N * 4), S2: new Float32Array(N * N * 4), AK: kali ? new Float32Array(N * N * 4) : null }; }
  // satu baris; true kalau selesai
  baris(J) {
    const { D, n, kali, L } = this, N = n + 1, M = n + 3, K = kali ? n / kali + 3 : 0, G = D * kali; let r = J.r++;
    if (r < M) { const di = L ? Math.round((J.x0 - L.x0) / D) : 0, q = L ? r + Math.round((J.z0 - L.z0) / D) : -1, ada = q >= 0 && q < M; for (let i = 0; i < M; i++) { const k = i + di; J.H[r * M + i] = ada && k >= 0 && k < M ? L.H[q * M + k] : kasar(J.x0 + (i - 1) * D, J.z0 + (r - 1) * D, D); } return false; } r -= M;
    if (r < K) { const di = L ? Math.round((J.x0 - L.x0) / G) : 0, q = L ? r + Math.round((J.z0 - L.z0) / G) : -1, ada = q >= 0 && q < K; for (let i = 0; i < K; i++) { const k = i + di; J.HK[r * K + i] = ada && k >= 0 && k < K ? L.HK[q * K + k] : kasar(J.x0 + (i - 1) * G, J.z0 + (r - 1) * G, G); } return false; } r -= K;
    if (r < N) { const di = L ? Math.round((J.x0 - L.x0) / D) : 0, q = L ? r + Math.round((J.z0 - L.z0) / D) : -1, ada = q >= 0 && q < N, Z = J.z0 + r * D; for (let i = 0; i < N; i++) { const k = r * N + i, w = (r + 1) * M + i + 1, hs = J.H, sx = (hs[w + 1] - hs[w - 1]) / (2 * D), sz = (hs[w + M] - hs[w - M]) / (2 * D), l = 1 / Math.sqrt(1 + sx * sx + sz * sz), X = J.x0 + i * D, o = i + di; J.P[k * 3] = X; J.P[k * 3 + 1] = hs[w]; J.P[k * 3 + 2] = Z; J.No[k * 3] = -sx * l; J.No[k * 3 + 1] = l; J.No[k * 3 + 2] = -sz * l; if (ada && o >= 0 && o < N) { const e = (q * N + o) * 4; for (let c = 0; c < 4; c++) { J.S[k * 4 + c] = L.S[e + c]; J.S2[k * 4 + c] = L.S2[e + c]; } } else J.S2.set(splat(X, Z, hs[w], Math.hypot(sx, sz), J.S, k * 4), k * 4); if (kali) diKasar(J.HK, K, G, i / kali, r / kali, J.AK, k * 4); } return false; }
    const g = new THREE.BufferGeometry(), at = (a, c) => new THREE.BufferAttribute(a, c); g.setAttribute('position', at(J.P, 3)); g.setAttribute('normal', at(J.No, 3)); g.setAttribute('aS', at(J.S, 4)); g.setAttribute('aS2', at(J.S2, 4)); if (kali) g.setAttribute('aK', at(J.AK, 4)); g.setIndex(this.I); const lama = this.m.geometry; this.m.geometry = g; lama.setIndex(null); lama.dispose(); this.L = J; return true;
  }
}
export class Terrain {
  constructor(scene, q) {
    this.scene = scene; this.ch = new Map(); this.R = q.near; this.queue = [];
    const mk = (far) => { // far: 0 dekat, 1 tengah, 2 jauh
      const m = new THREE.MeshStandardMaterial({ roughness: 0.96, metalness: 0 }); m.onBeforeCompile = (s) => {
      terang(s, 1);
      Object.assign(s.uniforms, { uArr: U.uArr, uNoise: U.uNoise, uPl: U.uPl, uR: this.uR, uTg: this.uTg, uPm: this.uPm[far] || this.uTg, uTime: U.uTime, uWet: U.uWet });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; attribute vec4 aS2;' + (far < 2 ? ' attribute vec4 aK; uniform vec4 uPm;' : '') + ' varying vec4 vS; varying vec4 vS2; varying vec3 vW; varying float vNw;').replace('#include <beginnormal_vertex>', far < 2 ? 'float mf=smoothstep(uPm.z,uPm.w,max(abs(position.x-uPm.x),abs(position.z-uPm.y))); vec3 objectNormal=normalize(mix(normal,aK.yzw,mf));' : '#include <beginnormal_vertex>').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (far < 2 ? ' transformed.y=mix(position.y,aK.x,mf);' : '') + ' vS=aS; vS2=aS2; vW=transformed; vNw=objectNormal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform highp sampler2DArray uArr; uniform sampler2D uNoise; uniform vec3 uPl,uTg; uniform float uR,uTime,uWet; varying vec4 vS; varying vec4 vS2; varying vec3 vW; varying float vNw; float wetK,rl,rs;
        ${HJ}
        // tiap lapisan hanya dibaca kalau memang terlihat: dihitung dari yang paling atas ke bawah, sisa = bagian yang belum tertutup.
        // Di kejauhan cukup satu ulangan besar, jadi satu piksel tanah rata-rata hanya membaca satu sampai tiga tekstur
        void Lw(float w,float l){ if(w>0.5){ rl=l; rs=w*2.0-1.0; } else rs*=1.0-2.0*w; }
        vec3 T(float l, vec2 p, float d){ vec3 b=texture(uArr,vec3(p.yx*0.061,l)).rgb; if(d>0.985) return b; return mix(texture(uArr,vec3(p*0.42,l)).rgb,b,0.35+0.65*d); }`)
        .replace('#include <map_fragment>', `${['', 'if(max(abs(vW.x-uPl.x),abs(vW.z-uPl.z))<uR) discard;', 'if(max(abs(vW.x-uTg.x),abs(vW.z-uTg.y))<uTg.z) discard;'][far]}
        vec2 p=vW.xz; float d=smoothstep(12.0,90.0,length(vW-cameraPosition)); vec3 nz=texture2D(uNoise,p*0.0055).rgb; vec3 n2=texture2D(uNoise,p*0.043).rgb;
        vec3 c=vec3(0.0); float sisa=1.0; wetK=0.0; rl=${L.rumput}.0; rs=1.0; float cur=smoothstep(0.86,0.66,vNw+(n2.g-0.5)*0.12), al=smoothstep(0.35,0.75,n2.r*0.6+nz.g*0.5);
        float wS=vS2.z>0.02?vS2.z*(0.72+0.28*smoothstep(0.3,0.7,nz.r)):0.0, wH=vS.y>0.01?smoothstep(0.24,0.74,vS.y+(n2.g-0.5)*0.55+(nz.b-0.5)*0.45):0.0, wT=smoothstep(0.30,0.72,vS.x*0.86+(n2.r-0.5)*0.9+(nz.g-0.5)*0.5), wP=smoothstep(0.3,0.6,vS.z), wE=smoothstep(0.2,0.6,-vS.z), wA=vS2.w>0.02?clamp(vS2.w*1.25-0.3*(1.0-al),0.0,1.0):0.0, wB=smoothstep(0.2,0.8,vS2.x+(n2.r-0.5)*0.6), wV=smoothstep(0.4,0.6,vS2.y+(n2.g-0.5)*0.12), wL=smoothstep(0.35,0.65,vS.w+(n2.g-0.5)*0.4);
        float bund=0.0,row=0.0,sh=0.0,gen=0.0; if(wP>0.0){ vec2 w=p+(nz.rg-0.5)*36.0; vec2 g=vec2(w.x*0.92+w.y*0.38,w.y*0.92-w.x*0.38)/vec2(38.0,24.0); vec2 id=floor(g), f=fract(g); sh=fract((fract(id.x*0.1031)+1.7)*(fract(id.y*0.2973)+2.3)*17.31); vec2 e=min(f,1.0-f)*vec2(38.0,24.0); bund=1.0-smoothstep(0.35,0.9,min(e.x,e.y));
          float ar=(sh*7.0-floor(sh*7.0))*1.57; vec2 rq=vec2(p.x*cos(ar)+p.y*sin(ar),p.y*cos(ar)-p.x*sin(ar))*vec2(20.9,25.0); float rf=max(fwidth(rq.x),fwidth(rq.y)); row=0.5+0.5*sin(rq.x)*sin(rq.y); row=mix(row,0.5,sh>=0.84?1.0:smoothstep(0.7,2.2,rf)); if(sh>=0.84){ float lm=texture2D(uNoise,p*0.21).r*0.55+texture2D(uNoise,p*0.071+0.37).g*0.45; gen=smoothstep(0.60,0.42,lm); wetK=(1.0-bund)*vS.z*mix(0.38,1.0,gen); } }
        Lw(wH,${L.hutan}.0); Lw(wT,${L.tanah}.0); Lw(wP,${L.tanah}.0); rs*=1.0-wetK; Lw(wA,${L.pasir}.0); Lw(wB,${L.batu}.0); Lw(wV,${L.paving}.0); Lw(wL,${L.pasir}.0);
        vec3 tP=vec3(0.0),tT=vec3(0.0); bool aP=false,aT=false;
        if(wL>0.004){ tP=T(${L.pasir}.0,p,d); aP=true; c+=tP*wL; sisa=1.0-wL; }
        if(wV*sisa>0.004){ c+=texture(uArr,vec3(p*0.231,${L.paving}.0)).rgb*mix(vec3(0.74,0.735,0.72),vec3(1.02),n2.r*0.6+nz.g*0.4)*(1.0-0.16*smoothstep(0.55,0.8,texture2D(uNoise,p*0.017+0.4).g))*wV*sisa; sisa*=1.0-wV; }
        if(wB*sisa>0.004){ vec3 b=vec3(0.0); if(cur<0.996) b+=T(${L.batu}.0,p,d)*(1.0-cur); if(cur>0.004){ vec2 tb=vec2(p.x*0.8+p.y*0.6,vW.y*0.9); vec3 bb=T(${L.batu}.0,tb,d); ${SUMBAR ? 'if(d>0.02){ vec3 na=texture2D(uNoise,tb*vec2(0.0071,0.016)).rgb; vec3 bc=texture(uArr,vec3(vec2(tb.y*0.041+na.g*0.9,tb.x*0.027+0.37),' + L.batu + '.0)).rgb; bb=mix(bb,mix(bb,bc,smoothstep(0.34,0.62,na.r)),d); float lp=vW.y*0.31+na.b*3.4; bb*=mix(1.0,0.80+0.34*smoothstep(0.15,0.85,0.5+0.5*sin(lp))*(0.65+0.7*na.r),d*0.9); }' : ''} b+=bb*cur; } c+=b*${SUMBAR ? 'mix(vec3(1.22,1.04,0.80),vec3(1.02,0.93,0.78),nz.g)' : '0.95'}*wB*sisa; sisa*=1.0-wB; }
        if(wA*sisa>0.004){ vec3 ab=vec3(0.0); if(cur<0.996){ if(!aP) tP=T(${L.pasir}.0,p,d); ab+=tP*(1.0-cur); } if(cur>0.004) ab+=T(${L.batu}.0,vec2(p.x*0.8+p.y*0.6,vW.y*0.9)*0.55,d)*1.15*cur; float lu=dot(ab,vec3(0.33)); c+=vec3(0.215,0.195,0.185)*(0.45+lu*1.25)*mix(0.78,1.22,al)*wA*sisa; sisa*=1.0-wA; }
        if(wE*sisa>0.004){ float q=abs(fract((p.y*0.94+p.x*0.34)/1.8)-0.5)*2.0; q=mix(q,0.5,smoothstep(0.35,0.9,fwidth((p.y*0.94+p.x*0.34)/1.8))); vec3 t=mix(vec3(0.045,0.095,0.02),vec3(0.13,0.24,0.045),smoothstep(0.15,0.8,q))*(0.75+0.5*n2.g); c+=mix(t,vec3(0.085,0.165,0.032)*(0.8+0.4*n2.g),d*0.7)*wE*sisa; sisa*=1.0-wE; }
        if(max(wP,wT)*sisa>0.004){ tT=T(${L.tanah}.0,p,d); aT=true; }
        if(wP*sisa>0.004){ vec3 pd = sh<0.42? vec3(0.17,0.33,0.045) : sh<0.66? vec3(0.30,0.42,0.07) : sh<0.84? vec3(0.52,0.42,0.12) : vec3(0.13,0.12,0.075); pd*=(0.62+0.6*row)*(0.8+0.4*n2.b); if(sh<0.84) pd=mix(tT*vec3(0.50,0.46,0.36)*(0.7+0.5*row)+pd*0.22,pd,smoothstep(0.12,0.62,d)); else pd=tT*mix(vec3(0.50,0.45,0.37),vec3(0.27,0.24,0.18),gen)*(0.8+0.4*n2.b); /* lumpur: bagian tinggi agak kering, cekungannya tergenang */ pd=mix(pd,tT*vec3(0.62,0.85,0.45),bund); c+=pd*wP*sisa; sisa*=1.0-wP; }
        if(wT*sisa>0.004){ c+=tT*mix(vec3(0.88,0.79,0.71),vec3(1.06,0.92,0.80),n2.b)*wT*sisa; sisa*=1.0-wT; }
        if(wH*sisa>0.004){ c+=T(${L.hutan}.0,p,d)*${SUMBAR ? 'mix(vec3(0.42,0.74,0.36),vec3(0.62,0.98,0.44),nz.r)' : 'mix(vec3(0.62,0.70,0.68),vec3(0.80,0.86,0.80),nz.r)'}*wH*sisa; sisa*=1.0-wH; }
        if(sisa>0.004){ vec3 sv=T(${L.rumput}.0,p,d), g=hj(sv*mix(vec3(0.80,0.95,0.62),vec3(1.22,1.12,0.8),nz.r)*(0.82+0.36*n2.g)); if(wS>0.0) g=mix(g,mix(vec3(0.52,0.40,0.17),vec3(0.78,0.64,0.32),n2.g)*(dot(sv,vec3(0.35,0.5,0.15))*3.2+0.25),wS); c+=g*sisa; } else c/=max(1.0-sisa,0.5);
        float wl=(1.0-smoothstep(0.15,1.1,vW.y))*vS.w; c*=1.0-0.42*wl; if(vS.w>0.4&&vW.y<1.3&&vW.y>-0.4){ float ay=0.42+0.24*sin(uTime*0.6+nz.r*11.0)+0.08*sin(uTime*1.3+nz.g*23.0), bs=smoothstep(0.17,0.0,abs(vW.y-ay)+(texture2D(uNoise,p*0.21+uTime*0.01).r-0.5)*0.22)+0.55*smoothstep(0.09,0.0,abs(vW.y-ay+0.2)); c=mix(c,vec3(0.93,0.96,0.96),clamp(bs,0.0,1.0)*0.62*(1.0-d*0.6)); } wetK=max(wetK,wl*0.7);
        if(uWet>0.01){ float gn=smoothstep(0.60,0.70,n2.b*0.6+nz.g*0.4+0.10*vS.x)*smoothstep(0.3,0.9,uWet)*smoothstep(0.985,0.998,vNw)*(1.0-smoothstep(0.1,0.4,abs(vS.z))); c*=1.0-0.34*uWet; c=mix(c,c*0.55+vec3(0.02,0.014,0.008),gn); wetK=max(wetK,max(gn*0.95,0.34*uWet)); }
        diffuseColor.rgb=c;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.09,wetK);');
      if (!far) relief(s, `float kp=rl==${L.paving}.0?0.231:0.42; normal=datar(normal,(texture(uNrm,vec3(vW.xz*kp,rl)).rg*2.0-1.0)*dk*rs*(1.0-wetK));`);
      }; m.customProgramCacheKey = () => 'ter' + far; return m; };
    this.uR = { value: 0 }; this.uTg = { value: new THREE.Vector3() }; const r1 = q.near * CS - 4, r2 = q.tengah * 10 - 150; this.uPm = [new THREE.Vector4(0, 0, r1 * 0.6, r1), new THREE.Vector4(0, 0, r2 * 0.6, r2)].map((value) => ({ value })); this.mNear = mk(0);
    this.tg = new Jala(scene, mk(1), 20, q.tengah, 120, 3); this.jh = new Jala(scene, mk(2), 60, q.farN, 360, 0);
    // laut & danau
    this.dalam = new Kedalaman();
    const wg = new THREE.PlaneGeometry(12000, 6400, 1, 1).rotateX(-Math.PI / 2); this.sea = new THREE.Mesh(wg, bahanAir(0x0f4a5c, 1, MUTU.pantul)); this.sea.position.set(0, 0.35, SEA_Z - 60 + 3200); if (SUMBAR) { this.sea.rotation.y = Math.PI / 2; this.sea.position.set(-1000 - 3200, 0.35, 0); } scene.add(this.sea); if (KDG) this.sea.visible = false;
    this.danau();
  }
  // danau di dataran tinggi & kawah
  danau() { this.dn = DANAU.map((d) => { const m = bahanAir(d.c, 0.14, MUTU.pantul), g = new THREE.CircleGeometry(d.r, 40).rotateX(-Math.PI / 2); if (d.rz) g.scale(1, 1, d.rz / d.r); const o = new THREE.Mesh(g, m); o.position.set(d.x, d.y, d.z); this.scene.add(o); return o; }); }
  // satu potongan dibangun baris demi baris supaya tidak menahan bingkai
  mulai(a, b) { const N = Q + 1, M = N + 2; return { a, b, r: 0, x0: a * CS, z0: b * CS, hs: new Float32Array(M * M), P: new Float32Array(N * N * 3), No: new Float32Array(N * N * 3), S: new Float32Array(N * N * 4), S2: new Float32Array(N * N * 4), HK: new Float32Array(121), AK: new Float32Array(N * N * 4) }; }
  baris(J) { // -> true bila selesai
    const N = Q + 1, M = N + 2, { hs, x0, z0 } = J; if (J.r < M) { const j = J.r++ - 1; for (let i = -1; i <= N; i++) hs[(j + 1) * M + i + 1] = terrainH(x0 + i * D, z0 + j * D); return false; }
    if (J.r < M + 11) { const j = J.r++ - M; for (let i = 0; i < 11; i++) J.HK[j * 11 + i] = kasar(x0 + (i - 1) * 20, z0 + (j - 1) * 20, 20); return false; }
    const j = J.r++ - M - 11; for (let i = 0; i < N; i++) { const k = j * N + i, q = (j + 1) * M + i + 1, h = hs[q], sx = (hs[q + 1] - hs[q - 1]) / (2 * D), sz = (hs[q + M] - hs[q - M]) / (2 * D), l = 1 / Math.sqrt(1 + sx * sx + sz * sz), x = x0 + i * D, z = z0 + j * D; J.P.set([x, h, z], k * 3); J.No.set([-sx * l, l, -sz * l], k * 3); J.S2.set(splat(x, z, h, Math.hypot(sx, sz), J.S, k * 4), k * 4); diKasar(J.HK, 11, 20, i * D / 20, j * D / 20, J.AK, k * 4); } if (j < N - 1) return false;
    this.iQ ||= indeks(Q);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(J.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(J.No, 3)); g.setAttribute('aS', new THREE.BufferAttribute(J.S, 4)); g.setAttribute('aS2', new THREE.BufferAttribute(J.S2, 4)); g.setAttribute('aK', new THREE.BufferAttribute(J.AK, 4)); g.setIndex(this.iQ);
    const m = new THREE.Mesh(g, this.mNear); m.receiveShadow = true; m.renderOrder = 3; m.matrixAutoUpdate = false; g.computeBoundingSphere(); this.scene.add(m); this.ch.set(key(J.a, J.b), { a: J.a, b: J.b, m, P: J.P }); return true;
  }
  // muat potongan di sekitar; budget potongan per frame
  update(x, z, budget = 1) {
    const ca = Math.floor(x / CS), cb = Math.floor(z / CS), R = this.R; let J = this.kj; if (J && (Math.abs(J.a - ca) > R || Math.abs(J.b - cb) > R)) J = this.kj = null;
    if (J || this.pa !== ca || this.pb !== cb || budget > 1 || this.kurang) {
      const want = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const k = key(ca + i, cb + j); if (!this.ch.has(k)) want.push([Math.hypot(i, j), ca + i, cb + j]); } want.sort((p, q) => p[0] - q[0]); this.pa = ca; this.pb = cb;
      if (budget > 1) { this.kj = null; for (let i = 0; i < Math.min(budget, want.length); i++) { const o = this.mulai(want[i][1], want[i][2]); while (!this.baris(o)); } }
      else if (want.length) { const dekat = want[0][0] < 1.5; J ||= this.kj = this.mulai(want[0][1], want[0][2]); for (let q = 0; q < (dekat ? 55 : 7); q++) if (this.baris(J)) { this.kj = null; break; } }
      const sisa = want.filter((w) => !this.ch.has(key(w[1], w[2]))); this.kurang = sisa.length;
      for (const [k, c] of this.ch) if (Math.abs(c.a - ca) > R + 1 || Math.abs(c.b - cb) > R + 1) { this.scene.remove(c.m); c.m.geometry.setIndex(null); c.m.geometry.dispose(); this.ch.delete(k); }
      const hole = sisa.length ? sisa[0][0] : R + 1; U.uPl.value.set((ca + 0.5) * CS, 0, (cb + 0.5) * CS); this.uR.value = Math.max(0, (hole > R ? R + 0.5 : Math.max(0.5, Math.floor(hole / 1.42) - 0.5)) * CS);
    }
    const semua = budget > 1 ? 1e9 : 0; this.tg.langkah(x, z, semua || 1.1); this.jh.langkah(x, z, semua || 0.7); { const L = this.tg.L; if (L) this.uTg.value.set(L.cx, L.cz, this.tg.jari); for (const u of this.uPm) { u.value.x = x; u.value.y = z; } } this.dalam.langkah({ x, z }, budget > 1); this.sea.position[SUMBAR ? 'z' : 'x'] = Math.round((SUMBAR ? z : x) / 300) * 300; return this.kurang;
  }
  h(x, z) { // tinggi persis seperti segitiga yang terlihat
    const c = this.ch.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!c) return terrainH(x, z);
    const fx = (x - c.a * CS) / D, fz = (z - c.b * CS) / D, i = Math.min(Q - 1, Math.floor(fx)), j = Math.min(Q - 1, Math.floor(fz)), u = fx - i, v = fz - j, N = Q + 1, P = c.P, y = (a, b) => P[((j + b) * N + i + a) * 3 + 1];
    return u + v < 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * u + (y(0, 1) - y(0, 0)) * v : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - u) + (y(1, 0) - y(1, 1)) * (1 - v);
  }
}
