// Badan jalan, marka, trotoar, persimpangan, zebra cross.
import * as THREE from 'three';
import { edges, nodes, pointAt, region, simpangR, zebraS } from './map.js';
import { U, L, terang, relief } from '../gfx/material.js';
import { hash2 } from '../core/util.js';
import { susunTrotoar, gambarTrotoar, jangkau } from './trotoar.js';
export const ruas = []; // tiap potong badan jalan + letaknya, supaya yang jauh tidak ikut digambar
let giliran = 0;
export function jalanTampak(p, R) { const n = Math.ceil(ruas.length / 12); for (let q = 0; q < n; q++) { const o = ruas[giliran = (giliran + 1) % ruas.length], d = Math.hypot(o.x - p.x, o.z - p.z) - o.r; o.m.visible = d < R; } }
export function buildRoads(scene) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -8 });
  mat.onBeforeCompile = (s) => {
    terang(s, 1);
    Object.assign(s.uniforms, { uArr: U.uArr, uNoise: U.uNoise, uWet: U.uWet, uHujan: U.uHujan, uTime: U.uTime });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR,aZ; varying vec4 vR,vZ; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vR=aR; vZ=aZ; vW=position;');
    // aR: x = meter melintang dr tengah, y = meter memanjang, z = setengah lebar, w = jenis
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform highp sampler2DArray uArr; uniform sampler2D uNoise; varying vec4 vR,vZ; varying vec3 vW; float rgh,gen,rl,rk2; uniform float uWet,uHujan,uTime;
      // riak tetes hujan di genangan
      vec2 riak(vec2 p,float t){ vec2 g=floor(p),f=fract(p)-0.5; float h=fract(sin(dot(g,vec2(41.3,289.1)))*4375.5), q=fract(t*1.25+h), i=floor(t*1.25+h); vec2 o=(fract(vec2(h*7.3+i*0.37,h*13.1+i*0.71))-0.5)*0.55, d=f-o; float l=length(d); return d/max(l,0.02)*sin((l-q*0.42)*70.0)*smoothstep(0.075,0.0,abs(l-q*0.42))*(1.0-q); }
      // tepi jalan tanah memakai campuran rumput & tanah yang sama persis dengan lapangan di sebelahnya, supaya tidak ada garis sambungan
      vec3 tepi(vec2 p,float x,vec3 nz,vec3 n2,float D){ float d=smoothstep(12.0,90.0,D), m=0.35+0.55*d; vec3 g=mix(texture(uArr,vec3(p*0.42,${L.rumput}.0)).rgb,texture(uArr,vec3(p.yx*0.061,${L.rumput}.0)).rgb,m)*mix(vec3(0.80,0.95,0.62),vec3(1.22,1.12,0.8),nz.r)*(0.82+0.36*n2.g), t=mix(texture(uArr,vec3(p*0.42,${L.tanah}.0)).rgb,texture(uArr,vec3(p.yx*0.061,${L.tanah}.0)).rgb,m)*mix(vec3(0.86,0.90,0.92),vec3(1.04),n2.b); return mix(g,t,smoothstep(0.30,0.72,x*0.86+(n2.r-0.5)*0.9+(nz.g-0.5)*0.5)); }
      float ln(float c,float w){ float f=fwidth(vR.x)*0.75; return 1.0-smoothstep(w-f,w+f,abs(abs(vR.x)-c)); }`)
      .replace('#include <map_fragment>', `
      vec2 p=vW.xz; float k=floor(vR.w+0.5), ax=abs(vR.x), hw=vR.z; float d=smoothstep(8.0,60.0,length(vW-cameraPosition)); vec3 n=texture2D(uNoise,p*0.021).rgb, m=texture2D(uNoise,p*0.13).rgb; vec3 c; rgh=0.88; rl=-1.0; rk2=1.0;
      if(k<3.5 || k>6.5){ float ly = k>2.5&&k<3.5 ? ${L.concrete}.0 : ${L.aspal}.0; rl=ly; c=mix(texture(uArr,vec3(p*0.5,ly)).rgb,texture(uArr,vec3(p*0.07,ly)).rgb,0.3+0.5*d); 
        if(k>2.5&&k<3.5){ c*=mix(0.62,1.02,n.r); float j=abs(fract(vR.y/4.0)-0.5)*4.0; c*=1.0-0.4*(1.0-smoothstep(0.02,0.06,j)); }
        else { c*=0.86+0.4*n.r; c*=1.0-0.16*smoothstep(0.45,0.85,n.g);
          // tambalan persegi: aspal baru lebih gelap dan halus, dibingkai garis ter
          vec2 cl=vec2(floor(vR.y/11.0),step(0.0,vR.x)+k*7.0); float h1=fract(sin(dot(cl,vec2(127.1,311.7))+floor(vW.x*0.004)*3.1)*43758.5); if(h1>0.80&&k<2.5&&d<0.98){ float h2=fract(h1*91.7),h3=fract(h1*413.3); vec2 q=vec2(ax-hw*(0.32+0.3*h2),fract(vR.y/11.0)*11.0-3.5-4.0*h3), z=vec2(0.55+0.5*h3,0.8+1.9*h2); vec2 w2=abs(q)+vec2((m.g-0.5)*0.10,(m.r-0.5)*0.10)-z; float sd=max(w2.x,w2.y), fw=fwidth(sd)+0.012, dl=1.0-smoothstep(-fw,fw,sd); c=mix(c,c*0.66+vec3(0.006),dl*0.8*(1.0-d)); c*=1.0-0.45*(1.0-smoothstep(0.012,0.03+fw,abs(sd)))*(1.0-d); }
          { float rt=abs(texture2D(uNoise,p*0.085+0.21).r-0.5), rk=1.0-smoothstep(0.0015,0.0055+fwidth(rt),rt); c*=1.0-0.24*rk*smoothstep(0.52,0.62,n.r)*(1.0-smoothstep(0.0,0.45,d)); } float tr = k<0.5 ? min(abs(ax-1.9),abs(ax-5.2)) : abs(ax-hw*0.48); c*=1.0-0.1*(1.0-smoothstep(0.3,1.0,abs(tr-0.75))); 
          if(k<6.5){ float wear=smoothstep(0.30,0.62,m.r+0.12); vec3 w=vec3(0.86,0.86,0.82)*wear; float q=0.0;
            if(k<0.5){ q=ln(0.16,0.06); q=max(q,ln(hw-0.35,0.07)); float ds=step(fract(vR.y/8.0),0.42); q=max(q,ln(3.55,0.06)*ds); }
            else { float ds=step(fract(vR.y/7.0),0.44); q=max(q,ln(0.0,0.06)*ds); if(k>1.5) q=max(q,ln(hw-0.3,0.055)*0.9); }
            // vZ: letak zebra di ujung a & b, lalu batas persimpangan di ujung a & b
            float za=vR.y-vZ.x, zb=vR.y-vZ.y, zd=min(abs(za),abs(zb)); q*=step(vZ.z,vR.y)*step(vR.y,vZ.w)*step(k<1.5?2.75:0.0,zd);
            if(zd<4.0){ float fy=fwidth(vR.y)*0.75, fx=fwidth(vR.x)/0.96, st=abs(fract((vR.x+hw)/0.96)-0.5), zs=(1.0-smoothstep(0.26-fx,0.26+fx,st))*(1.0-smoothstep(1.35-fy,1.35+fy,zd))*step(ax,hw-0.42); zs=mix(zs,0.52*(1.0-smoothstep(1.35-fy,1.35+fy,zd))*step(ax,hw-0.42),smoothstep(0.25,0.6,fx));
              float gs=abs(za)<abs(zb)?abs(za-2.45)+step(vR.x,0.2)*9.0:abs(zb+2.45)+step(-vR.x,0.2)*9.0; zs=max(zs,(1.0-smoothstep(0.15-fy,0.15+fy,gs))*step(ax,hw-0.4)); q=max(q,zs); wear=max(wear,0.74); w=vec3(0.86,0.86,0.82)*wear; }
            c=mix(c,w,q*wear*0.92); rk2=1.0-0.65*q*wear; } }
        float ed=smoothstep(hw-0.45,hw+0.05,ax+(m.g-0.5)*0.7); if(k>1.5&&k<6.5) c=mix(c,texture(uArr,vec3(p*0.4,${L.tanah}.0)).rgb*0.9,ed*0.85); }
      else if(k<4.5){ c=mix(texture(uArr,vec3(p*0.45,${L.kerikil}.0)).rgb,texture(uArr,vec3(p*0.09,${L.kerikil}.0)).rgb,0.25+0.4*d); vec3 t=texture(uArr,vec3(p*0.3,${L.tanah}.0)).rgb; float tr=1.0-smoothstep(0.2,0.65,abs(ax-0.95)); c=mix(c,t*1.05,0.55*tr); float md=1.0-smoothstep(0.1,0.45,ax+(m.r-0.5)*0.5); vec3 g=texture(uArr,vec3(p*0.42,${L.rumput}.0)).rgb; c=mix(c,g,md*0.75); c*=0.8+0.35*n.r; { float te=smoothstep(hw-0.9,hw-0.1,ax+(m.g-0.5)*1.3); if(te>0.0) c=mix(c,tepi(p,(vR.w-k)/0.4,texture2D(uNoise,p*0.0055).rgb,texture2D(uNoise,p*0.043).rgb,length(vW-cameraPosition)),te); } rgh=0.97; rl=mix(tr*0.55,1.0,md*0.75)>0.5?${L.rumput}.0:${L.kerikil}.0; }
      else { c=mix(texture(uArr,vec3(p*0.4,${L.tanah}.0)).rgb,texture(uArr,vec3(p*0.09,${L.tanah}.0)).rgb,0.3); c*=0.72+0.5*m.g; vec3 g=texture(uArr,vec3(p*0.42,${L.hutan}.0)).rgb; c=mix(c,g,smoothstep(hw-0.5,hw+0.05,ax+(m.g-0.5)*0.9)); rgh=0.98; rl=${L.tanah}.0; }
      // basah: aspal menggelap & mengilap, air menggenang di cekungan dan tepi
        gen=0.0; if(uWet>0.01){ float kr=step(3.5,k)*step(k,6.5), q=texture2D(uNoise,p*0.034+0.37).g, b=n.b*0.42+q*0.40+m.r*0.18+0.07*smoothstep(hw*0.55,hw*0.95,ax)*(1.0-kr)+(kr>0.5?0.08*(1.0-smoothstep(0.2,0.7,abs(ax-0.95))):0.0); gen=smoothstep(0.545-0.05*uWet,0.70-0.06*uWet,b)*smoothstep(0.15,0.7,uWet)*(1.0-smoothstep(hw-0.15,hw+0.1,ax)); c*=mix(1.0,mix(0.60,0.70,kr),uWet); c=mix(c,c*0.62+(kr>0.5?vec3(0.045,0.030,0.016):vec3(0.0)),gen); rgh=mix(rgh,mix(0.44,0.68,kr),uWet); rgh=mix(rgh,0.05,smoothstep(0.2,0.8,gen)); }
      diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 if(uHujan>0.02&&gen>0.05){ float D=length(vW-cameraPosition); if(D<16.0){ vec2 r=(riak(vW.xz*3.1,uTime)+riak(vW.xz*4.3+5.7,uTime+0.4)*0.8)*gen*(1.0-smoothstep(8.0,16.0,D))*min(1.0,uHujan*1.6); normal=normalize(normal+(viewMatrix*vec4(r.x,0.0,r.y,0.0)).xyz*0.42); } }`).replace('#include <aomap_fragment>', `#include <aomap_fragment>\n if(uWet>0.01){ vec3 rf=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); float bk=0.30+0.70*smoothstep(0.02,0.5,rf.y+0.10*(texture2D(uNoise,rf.xz*1.7).r-0.5)); reflectedLight.indirectSpecular*=mix(1.0,bk*mix(0.62,0.86,gen),uWet); }`);
    relief(s, `float kp=rl==${L.aspal}.0?0.5:rl==${L.kerikil}.0?0.45:0.42; vec2 nt=texture(uNrm,vec3(vW.xz*kp,rl)).rg*2.0-1.0; if(rl==${L.aspal}.0) nt+=(texture(uNrm,vec3(vW.zx*1.37,rl)).gr*2.0-1.0)*0.55*(1.0-smoothstep(4.0,12.0,dn)); normal=datar(normal,nt*dk*rk2*(1.0-gen));`);
  };
  const add = (P, N, R, I, Z = [-99, -99, 0, 0]) => { if (!I.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 4)); { const n = P.length / 3, z = new Float32Array(n * 4); for (let i = 0; i < n; i++) z.set(Z, i * 4); g.setAttribute('aZ', new THREE.BufferAttribute(z, 4)); } g.setIndex(I); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; g.computeBoundingSphere(); const b = g.boundingSphere; ruas.push({ m, x: b.center.x, z: b.center.z, r: b.radius }); scene.add(m); };
  for (const e of edges) {
    const hw = e.t.hw, k = e.t.id, PR = [-hw - 1.5, -hw, -hw * 0.5, 0, hw * 0.5, hw, hw + 1.5], yo = 0.012 * (3 - Math.min(3, k)); const CH = 32, A = nodes[e.a], B = nodes[e.b], jk = jangkau(e), kk = (s) => (k === 2 && jk && s >= jk[0] && s <= jk[1] ? 1 : k), zeb = (n) => (k < 2 || k === 2 && kk(n === A ? 0 : e.len) < 2) && !e.t.layang && n.edges.length > 2 && region(n.x, n.z).kota > 0.8, jz = (n) => (n.edges.length > 2 ? simpangR(n) - 0.3 : -9), Z = [zeb(A) ? zebraS(A) : -99, zeb(B) ? e.len - zebraS(B) : -99, jz(A), e.len - jz(B)];
    const rg = region(e.x[e.n >> 1], e.z[e.n >> 1]), tl = k === 4 ? 0.4 * Math.min(1, (0.7 + rg.kampung * 0.3) * (1 - rg.sabana * 0.35)) : 0;
    for (let c = 0; c < e.n; c += CH) { const P = [], N = [], R = [], I = [], q = Math.min(CH, e.n - c); for (let i = 0; i <= q; i++) { const j = c + i, s = j * e.ds, g = (e.y[Math.min(e.n, j + 1)] - e.y[Math.max(0, j - 1)]) / (e.ds * (j === 0 || j === e.n ? 1 : 2)), l = Math.hypot(1, g); PR.forEach((o, m) => { const x = e.x[j] - e.tz[j] * o, z = e.z[j] + e.tx[j] * o, sk = m === 0 || m === 6; P.push(x, e.y[j] + yo - (sk ? 0.34 : 0) + (sk ? 0 : (1 - Math.abs(o) / hw) * 0.02), z); N.push(-e.tx[j] * g / l, 1 / l, -e.tz[j] * g / l); R.push(o, s, hw, kk(s) + tl); }); } for (let i = 0; i < q; i++) for (let m = 0; m < 6; m++) { const a = i * 7 + m, b = a + 7; I.push(a, b, a + 1, a + 1, b, b + 1); }
      // orientasi: pastikan menghadap atas
      const ax = P[3 * I[1]] - P[3 * I[0]], az = P[3 * I[1] + 2] - P[3 * I[0] + 2], bx = P[3 * I[2]] - P[3 * I[0]], bz = P[3 * I[2] + 2] - P[3 * I[0] + 2]; if (az * bx - ax * bz < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
      add(P, N, R, I, Z); }
  }
  // persimpangan: gabungan badan jalan yang bertemu + sudut membulat, tidak menggembung ke sisi yang tak ada jalannya
  for (const n of Object.values(nodes)) { if (n.edges.length < 2) continue; const hard = n.edges.some((e) => e.t.id < 3 || e.t.id === 8), gang = n.edges.some((e) => e.t.id === 3), grav = n.edges.some((e) => e.t.id === 4), k = hard ? 7 : gang ? 3 : grav ? 4 : 5, R0 = simpangR(n), NS = 72, P = [n.x, n.y + 0.066, n.z], N = [0, 1, 0], R = [k === 4 || k === 5 ? 0.9 : 1, 1, 60, k], I = [];
    const ar = n.edges.map((e) => { const a = e.a === n.id, q = a ? Math.min(e.n, 3) : Math.max(0, e.n - 3); return [Math.atan2(e.z[q] - n.z, e.x[q] - n.x), e.t.hw + 0.05]; }), jr = Array.from({ length: NS }, (_, i) => { const a = i / NS * 6.2832; let b = 0.6; for (const [t, hw] of ar) { const c = Math.cos(a - t), s = Math.abs(Math.sin(a - t)); if (c > 0) b = Math.max(b, Math.min(R0, hw / Math.max(s, 1e-3))); else b = Math.max(b, Math.min(hw, R0)); } return b; }), W = 6;
    for (let i = 0; i <= NS; i++) { let q = 0; for (let j = -W; j <= W; j++) q += jr[(i + j + NS) % NS]; const a = i / NS * 6.2832, r = Math.max(jr[i % NS], q / (2 * W + 1)); P.push(n.x + Math.cos(a) * r, n.y + 0.056, n.z + Math.sin(a) * r); N.push(0, 1, 0); R.push(1, 1, 60, k); if (i) I.push(0, i + 1, i); } add(P, N, R, I); }
  // aspal di balik pojok trotoar yang membulat
  for (const o of susunTrotoar().pojok) { if (!o.tikung) continue; const n = o.n, P = [], N = [], R = [], I = [], l = Math.hypot(n.x - o.I[0], n.z - o.I[1]) || 1, put = (x, y, z) => { P.push(x, y, z); N.push(0, 1, 0); R.push(1, 1, 60, 7); }; put(o.I[0] + (n.x - o.I[0]) / l * 1.1, n.y + 0.06, o.I[1] + (n.z - o.I[1]) / l * 1.1); for (const q of o.K) { const m = Math.hypot(o.J[0] - q[0], o.J[2] - q[2]) || 1; put(q[0] + (o.J[0] - q[0]) / m * 0.12, q[1] + 0.05, q[2] + (o.J[2] - q[2]) / m * 0.12); } for (let i = 1; i < o.K.length; i++) { const ax = P[3 * i] - P[0], az = P[3 * i + 2] - P[2], bx = P[3 * i + 3] - P[0], bz = P[3 * i + 5] - P[2]; az * bx - ax * bz > 0 ? I.push(0, i, i + 1) : I.push(0, i + 1, i); } add(P, N, R, I); }
}
// trotoar kota memakai material uber, potongannya ikut disembunyikan saat jauh
export function buildCurbs(Geo, mat, scene) { gambarTrotoar(Geo, (g) => { if (!g.P.length) return; const gg = g.build(), b = gg.boundingSphere, m = new THREE.Mesh(gg, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; ruas.push({ m, x: b.center.x, z: b.center.z, r: b.radius }); scene.add(m); }); }
