// Tanah: potongan dekat (detail) + jala jauh satu dunia, dgn tekstur campuran & sawah.
import * as THREE from 'three';
import { terrainH, region, nearestRoad, SEA_Z, isSawah } from './map.js';
import { DANAU, jarakPulau } from './wilayah.js';
import { clamp, smooth, fbm } from '../core/util.js';
import { U, L, waterN, terang, relief } from '../gfx/material.js';
export const CS = 160, Q = 20, D = CS / Q; // potongan 160 m, petak 8 m
const key = (a, b) => (a + 100) * 1000 + b + 100;
function splat(x, z, h, slope, o, i) { // bobot: rumput, tanah, hutan, sawah | pasir, batu, paving, basah
  const r = region(x, z), n = fbm(x / 34, z / 34, 3), rd = nearestRoad(x, z), nr = rd.edge < 1e8 ? 1 - smooth(1, 7, rd.edge) : 0; const sw = isSawah(x, z, r) ? 1 : 0;
  let pas = z > 2300 ? smooth(0.80, 0.90, jarakPulau(x, z) + n * 0.05) : smooth(SEA_Z - 170, SEA_Z - 70, z + n * 30), bt = smooth(0.62, 0.95, slope) * (1 - pas), pav = r.kota * (1 - pas), sawah = sw * (1 - pas) * (rd.edge > 5 ? 1 : 0), ht = r.hutan * (0.55 + 0.45 * smooth(-0.3, 0.2, n)), tn = clamp(smooth(0.16, 0.5, n) * 0.42 + nr * 0.55 + r.kampung * 0.3);
  if (r.teh > 0.3 && !sawah && rd.edge > 3) { o.set([tn * 0.4, 0, -smooth(0.3, 0.6, r.teh), 0], i); return [bt * 0.5, 0, 0, 0]; } o.set([tn * (1 - r.sabana * 0.35), ht, sawah, pas], i); return [Math.max(bt, r.karst * smooth(0.42, 0.8, slope)), pav, r.sabana * (1 - pas), r.abu * (0.75 + 0.25 * smooth(-0.2, 0.3, n))];
}
export class Terrain {
  constructor(scene, q) {
    this.scene = scene; this.ch = new Map(); this.R = q.near; this.queue = [];
    const mk = (far) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.96, metalness: 0 }); m.onBeforeCompile = (s) => {
      terang(s, 1);
      Object.assign(s.uniforms, { uArr: U.uArr, uNoise: U.uNoise, uPl: U.uPl, uR: this.uR, uTime: U.uTime, uWet: U.uWet });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; attribute vec4 aS2; varying vec4 vS; varying vec4 vS2; varying vec3 vW; varying float vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vS=aS; vS2=aS2; vW=position; vNw=normal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform highp sampler2DArray uArr; uniform sampler2D uNoise; uniform vec3 uPl; uniform float uR,uTime,uWet; varying vec4 vS; varying vec4 vS2; varying vec3 vW; varying float vNw; float wetK,rl,rs;
        void Lp(inout vec3 c,vec3 k,float w,float l){ c=mix(c,k,w); if(w>0.5){ rl=l; rs=w*2.0-1.0; } else rs*=1.0-2.0*w; }
        vec3 T(float l, vec2 p, float d){ return mix(texture(uArr,vec3(p*0.42,l)).rgb, texture(uArr,vec3(p.yx*0.061,l)).rgb, 0.35+0.55*d); }`)
        .replace('#include <map_fragment>', `${far ? 'if(max(abs(vW.x-uPl.x),abs(vW.z-uPl.z))<uR) discard;' : ''}
        vec2 p=vW.xz; float d=smoothstep(12.0,90.0,length(vW-cameraPosition)); vec3 nz=texture2D(uNoise,p*0.0055).rgb; vec3 n2=texture2D(uNoise,p*0.043).rgb;
        vec3 c=T(${L.rumput}.0,p,d)*mix(vec3(0.80,0.95,0.62),vec3(1.22,1.12,0.8),nz.r)*(0.82+0.36*n2.g); wetK=0.0; rl=${L.rumput}.0; rs=1.0;
        if(vS2.z>0.02){ vec3 sv=T(${L.rumput}.0,p,d); float lu=dot(sv,vec3(0.35,0.5,0.15)); c=mix(c,mix(vec3(0.52,0.40,0.17),vec3(0.78,0.64,0.32),n2.g)*(lu*3.2+0.25),vS2.z*(0.72+0.28*smoothstep(0.3,0.7,nz.r))); } if(vS.y>0.01) Lp(c,T(${L.hutan}.0,p,d),smoothstep(0.24,0.74,vS.y+(n2.g-0.5)*0.55+(nz.b-0.5)*0.45),${L.hutan}.0); { float gt=smoothstep(0.30,0.72,vS.x*0.86+(n2.r-0.5)*0.9+(nz.g-0.5)*0.5); Lp(c,T(${L.tanah}.0,p,d)*mix(vec3(0.86,0.90,0.92),vec3(1.04),n2.b),gt,${L.tanah}.0); }
        if(vS.z>0.02){ vec2 w=p+(nz.rg-0.5)*36.0; vec2 g=vec2(w.x*0.92+w.y*0.38,w.y*0.92-w.x*0.38)/vec2(38.0,24.0); vec2 id=floor(g), f=fract(g); float h=fract((fract(id.x*0.1031)+1.7)*(fract(id.y*0.2973)+2.3)*17.31); vec2 e=min(f,1.0-f)*vec2(38.0,24.0); float bund=1.0-smoothstep(0.35,0.9,min(e.x,e.y));
          float ar=(h*7.0-floor(h*7.0))*1.57; vec2 rq=vec2(p.x*cos(ar)+p.y*sin(ar),p.y*cos(ar)-p.x*sin(ar))*vec2(20.9,25.0); float rf=max(fwidth(rq.x),fwidth(rq.y)), row=0.5+0.5*sin(rq.x)*sin(rq.y); row=mix(row,0.5,h>=0.84?1.0:smoothstep(0.7,2.2,rf)); vec3 pd = h<0.42? vec3(0.17,0.33,0.045) : h<0.66? vec3(0.30,0.42,0.07) : h<0.84? vec3(0.52,0.42,0.12) : vec3(0.13,0.12,0.075); pd*=(0.62+0.6*row)*(0.8+0.4*n2.b); if(h<0.84) pd=mix(T(${L.tanah}.0,p,d)*vec3(0.50,0.46,0.36)*(0.7+0.5*row)+pd*0.22,pd,smoothstep(0.12,0.62,d)); if(h>=0.84) wetK=(1.0-bund)*vS.z; pd=mix(pd,T(${L.tanah}.0,p,d)*vec3(0.62,0.85,0.45),bund); Lp(c,pd,smoothstep(0.3,0.6,vS.z),${L.tanah}.0); rs*=1.0-wetK; }
        if(vS.z<-0.02){ vec2 w=p+(nz.rg-0.5)*20.0; float q=abs(fract((w.y*0.94+w.x*0.34)/1.8)-0.5)*2.0; vec3 t=mix(vec3(0.045,0.095,0.02),vec3(0.13,0.24,0.045),smoothstep(0.15,0.8,q))*(0.75+0.5*n2.g); c=mix(c,mix(t,vec3(0.085,0.165,0.032)*(0.8+0.4*n2.g),d*0.7),smoothstep(0.2,0.6,-vS.z)); }
        float cur=smoothstep(0.86,0.66,vNw+(n2.g-0.5)*0.12); if(vS2.w>0.02){ vec3 ab=mix(T(${L.pasir}.0,p,d),T(${L.batu}.0,vec2(p.x*0.8+p.y*0.6,vW.y*0.9)*0.55,d)*1.15,cur); float lu=dot(ab,vec3(0.33)); float al=smoothstep(0.35,0.75,n2.r*0.6+nz.g*0.5); Lp(c,vec3(0.215,0.195,0.185)*(0.45+lu*1.25)*mix(0.78,1.22,al),clamp(vS2.w*1.25-0.3*(1.0-al),0.0,1.0),${L.pasir}.0); } Lp(c,mix(T(${L.batu}.0,p,d),T(${L.batu}.0,vec2(p.x*0.8+p.y*0.6,vW.y*0.9),d),cur)*0.95,smoothstep(0.2,0.8,vS2.x+(n2.r-0.5)*0.6),${L.batu}.0); Lp(c,texture(uArr,vec3(p*0.231,${L.paving}.0)).rgb*mix(vec3(0.74,0.735,0.72),vec3(1.02),n2.r*0.6+nz.g*0.4)*(1.0-0.16*smoothstep(0.55,0.8,texture2D(uNoise,p*0.017+0.4).g)),smoothstep(0.4,0.6,vS2.y+(n2.g-0.5)*0.12),${L.paving}.0); Lp(c,T(${L.pasir}.0,p,d),smoothstep(0.35,0.65,vS.w+(n2.g-0.5)*0.4),${L.pasir}.0); float wl=(1.0-smoothstep(0.15,1.1,vW.y))*vS.w; c*=1.0-0.42*wl; if(vS.w>0.4&&vW.y<1.3&&vW.y>-0.4){ float ay=0.42+0.24*sin(uTime*0.6+nz.r*11.0)+0.08*sin(uTime*1.3+nz.g*23.0), bs=smoothstep(0.17,0.0,abs(vW.y-ay)+(texture2D(uNoise,p*0.21+uTime*0.01).r-0.5)*0.22)+0.55*smoothstep(0.09,0.0,abs(vW.y-ay+0.2)); c=mix(c,vec3(0.93,0.96,0.96),clamp(bs,0.0,1.0)*0.85*(1.0-d*0.6)); } wetK=max(wetK,wl*0.7);
        if(uWet>0.01){ float gn=smoothstep(0.60,0.70,n2.b*0.6+nz.g*0.4+0.10*vS.x)*smoothstep(0.3,0.9,uWet)*smoothstep(0.985,0.998,vNw)*(1.0-smoothstep(0.1,0.4,abs(vS.z))); c*=1.0-0.34*uWet; c=mix(c,c*0.55+vec3(0.02,0.014,0.008),gn); wetK=max(wetK,max(gn*0.95,0.34*uWet)); }
        diffuseColor.rgb=c;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.09,wetK);');
      if (!far) relief(s, `float kp=rl==${L.paving}.0?0.231:0.42; normal=datar(normal,(texture(uNrm,vec3(vW.xz*kp,rl)).rg*2.0-1.0)*dk*rs*(1.0-wetK));`);
      }; m.customProgramCacheKey = () => 'ter' + far; return m; };
    this.uR = { value: 0 }; this.mNear = mk(false); this.mFar = mk(true);
    // jala jauh: mengikuti pemain, dibangun bertahap di balik layar lalu ditukar
    this.fN = q.farN; this.fD = 62; this.far = new THREE.Mesh(new THREE.BufferGeometry(), this.mFar); this.far.frustumCulled = false; this.far.position.y = -0.7; scene.add(this.far); this.fc = null; this.fj = null;
    // laut
    // tiga lapis riak dari letak dunia; makin jauh makin tenang supaya tidak berbintik
    const wm = new THREE.MeshStandardMaterial({ color: 0x14596a, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 1 }); this.airM = (warna) => { const m = wm.clone(); m.color.set(warna); m.onBeforeCompile = pasang; m.customProgramCacheKey = () => 'air'; return m; };
    const pasang = (s) => { s.uniforms.uTime = U.uTime; s.uniforms.uWN = { value: waterN }; s.uniforms.uAngin = U.uAngin; s.uniforms.uNoise = U.uNoise; s.uniforms.uHujan = U.uHujan; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.0)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime,uAngin,uHujan; uniform sampler2D uWN,uNoise; varying vec3 vWp; float bh;')
        .replace('#include <map_fragment>', `vec2 wp=vWp.xz; float D=length(vWp-cameraPosition), ps=texture2D(uNoise,wp*0.0016+uTime*0.0006).r; vec3 Vw=normalize(cameraPosition-vWp); bh=pow(1.0-clamp(Vw.y,0.0,1.0),3.0); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.05,1.5,1.35),diffuseColor.rgb*vec3(0.55,0.68,0.82),smoothstep(0.25,0.8,ps*0.55+0.45*(1.0-exp(-D*0.004)))); diffuseColor.a=mix(0.80,0.985,clamp(bh*1.6+0.0016*D,0.0,1.0));`)
        .replace('#include <normal_fragment_maps>', `{ float k=1.0/(1.0+D*0.011), an=0.35+uAngin*0.9; vec2 a=texture2D(uWN,wp*0.021+vec2(uTime*0.007,uTime*0.010)).xy-0.5, b=texture2D(uWN,wp.yx*0.063-vec2(uTime*0.016,-uTime*0.012)).xy-0.5, c=texture2D(uWN,wp*0.21+vec2(-uTime*0.045,uTime*0.03)).xy-0.5; vec2 n=(a*0.55+b*0.42*k+c*0.36*k*k*(1.0+uHujan))*an*(0.35+0.65*k)*(1.0-0.55*bh); normal=normalize((viewMatrix*vec4(n.x*1.5,1.0,n.y*1.5,0.0)).xyz); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,0.34,clamp(D*0.0011,0.0,1.0));'); };
    const wg = new THREE.PlaneGeometry(12000, 6400, 1, 1).rotateX(-Math.PI / 2); this.sea = new THREE.Mesh(wg, this.airM(0x14596a)); this.sea.position.set(0, 0.35, SEA_Z - 60 + 3200); scene.add(this.sea);
    this.danau();
  }
  // danau di dataran tinggi & kawah
  danau() { this.dn = DANAU.map((d) => { const m = this.airM(d.c), g = new THREE.CircleGeometry(d.r, 40).rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(d.x, d.y, d.z); this.scene.add(o); return o; }); }
  // jala jauh berpusat dekat pemain; n baris per panggilan
  jauh(x, z, baris) {
    const D = this.fD, N = this.fN + 1, st = D * 6; if (!this.fj) { if (this.fc && Math.abs(x - this.fc[0]) < st * 1.1 && Math.abs(z - this.fc[1]) < st * 1.1) return true; const cx = Math.round(x / st) * st, cz = Math.round(z / st) * st, M = N + 2; this.fj = { cx, cz, r: 0, hs: new Float32Array(M * M), x0: cx - D * this.fN / 2, z0: cz - D * this.fN / 2, P: new Float32Array(N * N * 3), No: new Float32Array(N * N * 3), S: new Float32Array(N * N * 4), S2: new Float32Array(N * N * 4) }; }
    const J = this.fj, M = N + 2; for (let q = 0; q < baris; q++) { if (J.r < M) { const r = J.r - 1; for (let i = -1; i <= N; i++) J.hs[J.r * M + i + 1] = terrainH(J.x0 + i * D, J.z0 + r * D); J.r++; continue; } const j = J.r - M; if (j < N) { for (let i = 0; i < N; i++) { const k = j * N + i, w = (j + 1) * M + i + 1, hs = J.hs, sx = (hs[w + 1] - hs[w - 1]) / (2 * D), sz = (hs[w + M] - hs[w - M]) / (2 * D), l = 1 / Math.sqrt(1 + sx * sx + sz * sz), X = J.x0 + i * D, Z = J.z0 + j * D; J.P[k * 3] = X; J.P[k * 3 + 1] = hs[w]; J.P[k * 3 + 2] = Z; J.No[k * 3] = -sx * l; J.No[k * 3 + 1] = l; J.No[k * 3 + 2] = -sz * l; J.S2.set(splat(X, Z, hs[w], Math.hypot(sx, sz), J.S, k * 4), k * 4); } J.r++; continue; }
      const g = new THREE.BufferGeometry(), at = (a, n) => new THREE.BufferAttribute(a, n); g.setAttribute('position', at(J.P, 3)); g.setAttribute('normal', at(J.No, 3)); g.setAttribute('aS', at(J.S, 4)); g.setAttribute('aS2', at(J.S2, 4)); if (!this.fI) { const n = this.fN, I = new Uint32Array(n * n * 6); let t = 0; for (let b = 0; b < n; b++) for (let i = 0; i < n; i++) { const a = b * N + i; I[t++] = a; I[t++] = a + N; I[t++] = a + 1; I[t++] = a + 1; I[t++] = a + N; I[t++] = a + N + 1; } this.fI = at(I, 1); } g.setIndex(this.fI); const lama = this.far.geometry; this.far.geometry = g; lama.setIndex(null); lama.dispose(); this.fc = [J.cx, J.cz]; this.fj = null; return true; } return false;
  }
  // satu potongan dibangun baris demi baris supaya tidak menahan bingkai
  mulai(a, b) { const N = Q + 1, M = N + 2; return { a, b, r: 0, x0: a * CS, z0: b * CS, hs: new Float32Array(M * M), P: new Float32Array(N * N * 3), No: new Float32Array(N * N * 3), S: new Float32Array(N * N * 4), S2: new Float32Array(N * N * 4) }; }
  baris(J) { // -> true bila selesai
    const N = Q + 1, M = N + 2, { hs, x0, z0 } = J; if (J.r < M) { const j = J.r++ - 1; for (let i = -1; i <= N; i++) hs[(j + 1) * M + i + 1] = terrainH(x0 + i * D, z0 + j * D); return false; }
    const j = J.r++ - M; for (let i = 0; i < N; i++) { const k = j * N + i, q = (j + 1) * M + i + 1, h = hs[q], sx = (hs[q + 1] - hs[q - 1]) / (2 * D), sz = (hs[q + M] - hs[q - M]) / (2 * D), l = 1 / Math.sqrt(1 + sx * sx + sz * sz), x = x0 + i * D, z = z0 + j * D; J.P.set([x, h, z], k * 3); J.No.set([-sx * l, l, -sz * l], k * 3); J.S2.set(splat(x, z, h, Math.hypot(sx, sz), J.S, k * 4), k * 4); } if (j < N - 1) return false;
    if (!this.iQ) { const I = new Uint16Array(Q * Q * 6); let t = 0; for (let v = 0; v < Q; v++) for (let i = 0; i < Q; i++) { const a = v * N + i; I[t++] = a; I[t++] = a + N; I[t++] = a + 1; I[t++] = a + 1; I[t++] = a + N; I[t++] = a + N + 1; } this.iQ = new THREE.BufferAttribute(I, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(J.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(J.No, 3)); g.setAttribute('aS', new THREE.BufferAttribute(J.S, 4)); g.setAttribute('aS2', new THREE.BufferAttribute(J.S2, 4)); g.setIndex(this.iQ);
    const m = new THREE.Mesh(g, this.mNear); m.receiveShadow = true; m.matrixAutoUpdate = false; g.computeBoundingSphere(); this.scene.add(m); this.ch.set(key(J.a, J.b), { a: J.a, b: J.b, m, P: J.P }); return true;
  }
  // muat potongan di sekitar; budget potongan per frame
  update(x, z, budget = 1) {
    const ca = Math.floor(x / CS), cb = Math.floor(z / CS), R = this.R; let J = this.kj; if (J && (Math.abs(J.a - ca) > R || Math.abs(J.b - cb) > R)) J = this.kj = null;
    if (J || this.pa !== ca || this.pb !== cb || budget > 1 || this.kurang) {
      const want = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const k = key(ca + i, cb + j); if (!this.ch.has(k)) want.push([Math.hypot(i, j), ca + i, cb + j]); } want.sort((p, q) => p[0] - q[0]); this.pa = ca; this.pb = cb;
      if (budget > 1) { this.kj = null; for (let i = 0; i < Math.min(budget, want.length); i++) { const o = this.mulai(want[i][1], want[i][2]); while (!this.baris(o)); } }
      else if (want.length) { const dekat = want[0][0] < 1.5; J ||= this.kj = this.mulai(want[0][1], want[0][2]); for (let q = 0; q < (dekat ? 44 : 6); q++) if (this.baris(J)) { this.kj = null; break; } }
      const sisa = want.filter((w) => !this.ch.has(key(w[1], w[2]))); this.kurang = sisa.length;
      for (const [k, c] of this.ch) if (Math.abs(c.a - ca) > R + 1 || Math.abs(c.b - cb) > R + 1) { this.scene.remove(c.m); c.m.geometry.setIndex(null); c.m.geometry.dispose(); this.ch.delete(k); }
      const hole = sisa.length ? sisa[0][0] : R + 1; U.uPl.value.set((ca + 0.5) * CS, 0, (cb + 0.5) * CS); this.uR.value = Math.max(0, (hole > R ? R + 0.5 : Math.max(0.5, Math.floor(hole / 1.42) - 0.5)) * CS);
    }
    this.jauh(x, z, budget > 1 ? 9999 : 3); this.sea.position.x = Math.round(x / 300) * 300; return this.kurang;
  }
  h(x, z) { // tinggi persis seperti segitiga yang terlihat
    const c = this.ch.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!c) return terrainH(x, z);
    const fx = (x - c.a * CS) / D, fz = (z - c.b * CS) / D, i = Math.min(Q - 1, Math.floor(fx)), j = Math.min(Q - 1, Math.floor(fz)), u = fx - i, v = fz - j, N = Q + 1, P = c.P, y = (a, b) => P[((j + b) * N + i + a) * 3 + 1];
    return u + v < 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * u + (y(0, 1) - y(0, 0)) * v : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - u) + (y(1, 0) - y(1, 1)) * (1 - v);
  }
}
