// Badan jalan, marka, trotoar, persimpangan, zebra cross.
import * as THREE from 'three';
import { edges, nodes, pointAt, region } from './map.js';
import { U, L } from '../gfx/material.js';
import { hash2 } from '../core/util.js';
export function buildRoads(scene) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uArr: U.uArr, uNoise: U.uNoise });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vR=aR; vW=position;');
    // aR: x = meter melintang dr tengah, y = meter memanjang, z = setengah lebar, w = jenis
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform highp sampler2DArray uArr; uniform sampler2D uNoise; varying vec4 vR; varying vec3 vW; float rgh;
      float ln(float c,float w){ float f=fwidth(vR.x)*0.75; return 1.0-smoothstep(w-f,w+f,abs(abs(vR.x)-c)); }`)
      .replace('#include <map_fragment>', `
      vec2 p=vW.xz; float k=floor(vR.w+0.5), ax=abs(vR.x), hw=vR.z; float d=smoothstep(8.0,60.0,length(vW-cameraPosition)); vec3 n=texture2D(uNoise,p*0.021).rgb, m=texture2D(uNoise,p*0.13).rgb; vec3 c; rgh=0.88;
      if(k<3.5 || k>6.5){ float ly = k>2.5&&k<3.5 ? ${L.concrete}.0 : ${L.aspal}.0; c=mix(texture(uArr,vec3(p*0.5,ly)).rgb,texture(uArr,vec3(p*0.07,ly)).rgb,0.3+0.5*d); 
        if(k>2.5&&k<3.5){ c*=mix(0.62,1.02,n.r); float j=abs(fract(vR.y/4.0)-0.5)*4.0; c*=1.0-0.4*(1.0-smoothstep(0.02,0.06,j)); }
        else { c*=0.86+0.4*n.r; float pt=smoothstep(0.66,0.7,n.g)*(k>0.5?1.0:0.4); c=mix(c,c*0.6,pt); float tr = k<0.5 ? min(abs(ax-1.9),abs(ax-5.2)) : abs(ax-hw*0.48); c*=1.0-0.1*(1.0-smoothstep(0.3,1.0,abs(tr-0.75))); 
          if(k<6.5){ float wear=smoothstep(0.30,0.62,m.r+0.12); vec3 w=vec3(0.86,0.86,0.82)*wear; float q=0.0;
            if(k<0.5){ q=ln(0.16,0.06); q=max(q,ln(hw-0.35,0.07)); float ds=step(fract(vR.y/8.0),0.42); q=max(q,ln(3.55,0.06)*ds); }
            else { float ds=step(fract(vR.y/7.0),0.44); q=max(q,ln(0.0,0.06)*ds); if(k>1.5) q=max(q,ln(hw-0.3,0.055)*0.9); }
            c=mix(c,w,q*wear*0.92); } }
        float ed=smoothstep(hw-0.45,hw+0.05,ax+(m.g-0.5)*0.7); if(k>1.5&&k<6.5) c=mix(c,texture(uArr,vec3(p*0.4,${L.tanah}.0)).rgb*0.9,ed*0.85); }
      else if(k<4.5){ c=mix(texture(uArr,vec3(p*0.45,${L.kerikil}.0)).rgb,texture(uArr,vec3(p*0.09,${L.kerikil}.0)).rgb,0.25+0.4*d); vec3 t=texture(uArr,vec3(p*0.3,${L.tanah}.0)).rgb; float tr=1.0-smoothstep(0.2,0.65,abs(ax-0.95)); c=mix(c,t*1.05,0.55*tr); float md=1.0-smoothstep(0.1,0.45,ax+(m.r-0.5)*0.5); vec3 g=texture(uArr,vec3(p*0.42,${L.rumput}.0)).rgb; c=mix(c,g,md*0.75); c=mix(c,g,smoothstep(hw-0.7,hw,ax+(m.g-0.5)*1.4)); c*=0.8+0.35*n.r; rgh=0.97; }
      else { c=mix(texture(uArr,vec3(p*0.4,${L.tanah}.0)).rgb,texture(uArr,vec3(p*0.09,${L.tanah}.0)).rgb,0.3); c*=0.72+0.5*m.g; vec3 g=texture(uArr,vec3(p*0.42,${L.hutan}.0)).rgb; c=mix(c,g,smoothstep(hw-0.5,hw+0.05,ax+(m.g-0.5)*0.9)); rgh=0.98; }
      diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;');
  };
  const add = (P, N, R, I) => { if (!I.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 4)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); };
  for (const e of edges) {
    const hw = e.t.hw, k = e.t.id, PR = [-hw - 1.5, -hw, -hw * 0.5, 0, hw * 0.5, hw, hw + 1.5], yo = 0.012 * (3 - Math.min(3, k)); const CH = 32;
    for (let c = 0; c < e.n; c += CH) { const P = [], N = [], R = [], I = [], q = Math.min(CH, e.n - c); for (let i = 0; i <= q; i++) { const j = c + i, s = j * e.ds, g = (e.y[Math.min(e.n, j + 1)] - e.y[Math.max(0, j - 1)]) / (e.ds * (j === 0 || j === e.n ? 1 : 2)), l = Math.hypot(1, g); PR.forEach((o, m) => { const x = e.x[j] - e.tz[j] * o, z = e.z[j] + e.tx[j] * o, sk = m === 0 || m === 6; P.push(x, e.y[j] + yo - (sk ? 0.34 : 0) + (sk ? 0 : (1 - Math.abs(o) / hw) * 0.02), z); N.push(-e.tx[j] * g / l, 1 / l, -e.tz[j] * g / l); R.push(o, s, hw, k); }); } for (let i = 0; i < q; i++) for (let m = 0; m < 6; m++) { const a = i * 7 + m, b = a + 7; I.push(a, b, a + 1, a + 1, b, b + 1); }
      // orientasi: pastikan menghadap atas
      const ax = P[3 * I[1]] - P[3 * I[0]], az = P[3 * I[1] + 2] - P[3 * I[0] + 2], bx = P[3 * I[2]] - P[3 * I[0]], bz = P[3 * I[2] + 2] - P[3 * I[0] + 2]; if (az * bx - ax * bz < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
      add(P, N, R, I); }
  }
  // persimpangan
  for (const n of Object.values(nodes)) { if (n.edges.length < 2) continue; const hard = n.edges.some((e) => e.t.id < 3), gang = n.edges.some((e) => e.t.id === 3), grav = n.edges.some((e) => e.t.id === 4), k = hard ? 7 : gang ? 3 : grav ? 4 : 5, r = n.r * (n.edges.length > 2 ? 1.38 : 1.0) + 0.1, P = [n.x, n.y + 0.055, n.z], N = [0, 1, 0], R = [k === 4 || k === 5 ? 0.9 : 1, 1, 60, k], I = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.2832; P.push(n.x + Math.cos(a) * r, n.y + 0.045, n.z + Math.sin(a) * r); N.push(0, 1, 0); R.push(1, 1, 60, k); if (i) I.push(0, i + 1, i); } add(P, N, R, I); }
}
// trotoar kota & zebra memakai material uber: dikembalikan sebagai data ke Geo
export function buildCurbs(Geo, mat, scene) {
  for (const e of edges) { if (e.t.id > 1) continue; const g = new Geo(), hw = e.t.hw, A = nodes[e.a], B = nodes[e.b], s0 = A.r + 3.2, s1 = e.len - B.r - 3.2, W = 2.6; if (region(e.x[e.n >> 1], e.z[e.n >> 1]).kota < 0.6) continue;
    for (const sd of [-1, 1]) for (let s = s0; s < s1 - 0.5; s += 1.5) { const q = Math.min(s + 1.5, s1), a = pointAt(e, s, sd * hw, {}), b = pointAt(e, q, sd * hw, {}), a2 = pointAt(e, s, sd * (hw + 0.22), {}), b2 = pointAt(e, q, sd * (hw + 0.22), {}), a3 = pointAt(e, s, sd * (hw + W), {}), b3 = pointAt(e, q, sd * (hw + W), {}), h = 0.17, dk = Math.round((s - s0) / 1.5) % 2;
      const F = (p, y) => [p.x, p.y + y, p.z], Q = (w, x, y, z, uv) => { const n = new THREE.Vector3().subVectors(new THREE.Vector3(...x), new THREE.Vector3(...w)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...z), new THREE.Vector3(...w))); sd * 0 + n.y < 0 ? g.quad(w, z, y, x, uv) : g.quad(w, x, y, z, uv); };
      g.s('concrete', dk ? 0x35332f : 0xe8e6dc, 0.8); const f0 = F(a, -0.05), f1 = F(b, -0.05), f2 = F(b, h), f3 = F(a, h); const ox = (a.x - a2.x), oz = (a.z - a2.z), nn = (f1[0] - f0[0]) * 0 + ((f3[1] - f0[1]) * (f1[2] - f0[2]) * ox - (f3[1] - f0[1]) * (f1[0] - f0[0]) * oz); nn > 0 ? g.quad(f0, f3, f2, f1) : g.quad(f0, f1, f2, f3); Q(f3, f2, F(b2, h), F(a2, h), [0, 0, 1, 0.2]); g.s('ubin', dk ? 0xd8b9a8 : 0xd8c2b4, 0.85); Q(F(a2, h), F(b2, h), F(b3, h), F(a3, h), [0, s / 3, 0.8, q / 3]); }
    const m = new THREE.Mesh(g.build(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
  }
  // zebra cross
  const g = new Geo(); for (const n of Object.values(nodes)) { if (n.edges.length < 3 || region(n.x, n.z).kota < 0.9) continue; for (const e of n.edges) { const s = e.a === n.id ? n.r + 4.2 : e.len - n.r - 4.2; for (let o = -e.t.hw + 0.5; o < e.t.hw - 0.3; o += 0.95) { const p = pointAt(e, s, o, {}), a = Math.atan2(p.tx, p.tz); g.push(p.x, p.y + 0.062, p.z, a).s('concrete', 0xf4f2e8, 0.8); g.quad([-0.24, 0, 1.3], [0.24, 0, 1.3], [0.24, 0, -1.3], [-0.24, 0, -1.3]); g.pop(); } } }
  const m = new THREE.Mesh(g.build(), mat); m.receiveShadow = true; scene.add(m);
}
