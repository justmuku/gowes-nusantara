// Debu jalan: kepulan di belakang roda, butir tanah yang terlempar, dan debu yang terbawa angin di sabana & lautan pasir. Hanya saat permukaannya kering;
// makin basah tanahnya makin sedikit debunya sampai hilang, lalu gantinya ceplukan lumpur dari ban. Semua gerak dihitung di kartu grafis.
import * as THREE from 'three';
import { nearestRoad, region, terrainH } from './map.js';
import { mukaAir } from './wilayah.js';
import { U } from '../gfx/material.js';
import { clamp, smooth } from '../core/util.js';
const R = Math.random, rr = {};
// warna debu tiap permukaan (warna linear) dan seberapa mudah berdebu
const J = { merah: [0.46, 0.215, 0.105, 1], tanah: [0.40, 0.265, 0.155, 0.85], kerikil: [0.47, 0.40, 0.31, 0.75], pasir: [0.62, 0.52, 0.37, 0.7], abu: [0.30, 0.275, 0.25, 1.15], sabana: [0.50, 0.385, 0.235, 0.9], rumput: [0.36, 0.30, 0.17, 0.16], aspal: [0.42, 0.41, 0.39, 0] };
export class Debu {
  constructor(scene, q, sky) {
    this.sky = sky; const N = (this.N = q.debu || 200); this.i = 0; this.S = new Map(); this.hidup = 0; this.k = Math.min(1.25, 0.34 + N / 900);
    const g = new THREE.InstancedBufferGeometry(), A = (k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    // aP: letak & waktu lahir; aV: laju & umur; aK: ukuran awal, ukuran akhir, tinggi tanah, pekat (negatif = butir padat); aC: warna
    this.P = A('aP'); this.V = A('aV'); this.K = A('aK'); this.C = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); g.setAttribute('aC', this.C); this.P.array.fill(-99); g.instanceCount = N;
    this.u = { t: U.uTime, n: U.uNoise, uA: { value: new THREE.Vector3() }, uL: { value: new THREE.Color() }, uS: { value: new THREE.Color() }, uD: { value: sky.dir } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: this.u, vertexShader: `attribute vec4 aP,aV,aK; attribute vec3 aC; uniform float t; uniform vec3 uA,uL,uS,uD; varying vec2 u; varying vec3 c; varying float a,sd,l,h;
      void main(){ float s=t-aP.w; l=s/max(aV.w,0.01); u=position.xy; sd=fract(aP.x*7.31+aP.z*3.17+aP.w*5.0); if(s<0.0||l>=1.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
       if(aK.w<0.0){ vec3 p=aP.xyz+aV.xyz*s-vec3(0.0,4.9*s*s,0.0); if(p.y<aK.z){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; } vec3 e=p-cameraPosition; float D=length(e), z=max(aK.x,D*0.0007); vec3 n=normalize(cross(e,vec3(0.0,1.0,0.0))), b=normalize(cross(n,e)); gl_Position=projectionMatrix*viewMatrix*vec4(p+(n*position.x+b*position.y)*z,1.0); a=-aK.w*smoothstep(0.2,0.6,D)*min(1.0,aK.x/(D*0.0007)); c=aC*(uL+uS*0.55); h=1.0; return; }
       float k=1.7, e=(1.0-exp(-k*s))/k, z=mix(aK.x,aK.y,1.0-exp(-2.3*l)); vec3 p=aP.xyz+aV.xyz*e+uA*(s-e)*0.75; p.y+=z*0.42+0.10*s; vec3 q=p-cameraPosition; float D=length(q), r=sd*6.283+(sd-0.5)*s*0.9, cr=cos(r), sr=sin(r); vec3 n=normalize(cross(q,vec3(0.0,1.0,0.0))), b=normalize(cross(n,q)); vec2 o=vec2(position.x*cr-position.y*sr,position.x*sr+position.y*cr)*z; vec3 w=p+n*o.x+b*o.y*0.82; h=(w.y-aK.z)/max(z*0.5,0.05); w.y=max(w.y,aK.z+0.01);
       a=aK.w*smoothstep(0.0,0.09,l)*pow(1.0-l,1.6)*smoothstep(0.35,1.9,D); float f=max(dot(q/max(D,0.01),uD),0.0); c=aC*(uL+uS*(0.62+1.5*pow(f,6.0))); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    fragmentShader: `uniform sampler2D n; varying vec2 u; varying vec3 c; varying float a,sd,l,h; void main(){ float d=dot(u,u); if(d>1.0) discard; float o; if(h>0.999&&l<0.0) discard; vec3 q=c;
       vec3 e=texture2D(n,u*0.085+vec2(sd*7.1,sd*3.3)+l*0.012).rgb, g=texture2D(n,u*0.22+vec2(sd*2.7,sd*9.1)-l*0.02).rgb; float f=e.r*0.58+g.g*0.42; o=a*(1.0-smoothstep(0.05,1.0,d))*smoothstep(0.30+0.16*l,0.74,f+0.16*(1.0-d)); o*=smoothstep(-0.1,0.7,h); q*=0.82+0.42*f;
       if(o<0.003) discard; gl_FragColor=vec4(q,o);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    // butir padat memakai bahan yang sama tapi digambar sebagai bulatan kecil: h = 1 dan l diabaikan
    m.fragmentShader = m.fragmentShader.replace('float o; if(h>0.999&&l<0.0) discard; vec3 q=c;', 'float o; vec3 q=c; if(bt>0.5){ gl_FragColor=vec4(c*(0.8+0.4*(1.0-d)),a*(1.0-smoothstep(0.55,1.0,d)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n return; }').replace('varying float a,sd,l,h;', 'varying float a,sd,l,h; flat varying float bt;'); m.vertexShader = m.vertexShader.replace('varying float a,sd,l,h;', 'varying float a,sd,l,h; flat varying float bt;').replace('void main(){', 'void main(){ bt=aK.w<0.0?1.0:0.0;');
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m);
  }
  // permukaan di titik ini: [warna..., mudah berdebu], null kalau tidak berdebu. Hasil per petak 4 m disimpan sebentar
  bahan(x, z) {
    const k = Math.floor(x / 4) * 16384 + Math.floor(z / 4), C = (this.C2 ||= new Map()); let v = C.get(k); if (v !== undefined) return v; if (C.size > 3000) C.clear();
    const r = nearestRoad(x, z, rr), g = region(x, z), e = r.e; if (e && r.edge < 0.1) { const s = e.t.surf; v = s === 'aspal' || s === 'beton' ? null : g.abu > 0.35 ? J.abu : g.sabana > 0.4 ? J.sabana : e.t.id === 6 ? J.merah : s === 'kerikil' ? J.kerikil : J.tanah; } else v = g.abu > 0.35 ? J.abu : g.pantai > 0.75 ? J.pasir : g.kota > 0.5 ? null : e && r.edge < 1.6 ? J.tanah : g.sabana > 0.4 ? J.sabana : g.kampung > 0.45 || g.hutan > 0.5 || g.sawit > 0.5 ? J.tanah : J.rumput;
    if (v && terrainH(x, z) < mukaAir(x, z) + 0.7) v = null;
    C.set(k, v); return v;
  }
  tambah(x, y, z, vx, vy, vz, umur, s0, s1, gy, pekat, c) { const i = (this.i = (this.i + 1) % this.N), o = i * 4, t = U.uTime.value; this.P.array.set([x, y, z, t], o); this.V.array.set([vx, vy, vz, umur], o); this.K.array.set([s0, s1, gy, pekat], o); const v = 0.88 + R() * 0.24; this.C.array[i * 3] = c[0] * v; this.C.array[i * 3 + 1] = c[1] * v; this.C.array[i * 3 + 2] = c[2] * v; this.kotor = 1; this.hidup = Math.max(this.hidup, t + umur); }
  // satu roda. o = { x, y, z, fx, fz, v, lb (lebar ban), b (besar kendaraan: 1 sepeda, 1.6 motor, 3 mobil, 5 truk), selip, id, jt (0..1 karena jauh), blk }
  roda(dt, o) {
    const c = this.bahan(o.x, o.z); if (!c || !c[3]) return; const kr = this.kering, v = o.v, jl = v * dt; let S = this.S.get(o.id); if (!S) { if (this.S.size > 90) this.S.clear(); this.S.set(o.id, (S = { d: 0, b: 0 })); }
    const sl = o.selip || 0, B = o.b, ku = (smooth(1.6, 8, v) + sl * 0.9) * c[3];
    if (kr > 0.02 && ku > 0.01) {
      S.d += (jl * (2.1 + 0.5 * B) + sl * dt * 26) * ku * kr * this.k * o.jt; let n = Math.min(4, Math.floor(S.d)); S.d -= Math.floor(S.d);
      while (n--) { const q = R() * jl, sm = (R() - 0.5) * 2, u = 0.55 + R() * 0.45; this.tambah(o.x - o.fx * q + o.fz * sm * o.lb, o.y + 0.03, o.z - o.fz * q - o.fx * sm * o.lb, o.fx * v * 0.16 * R() + o.fz * sm * (0.25 + 0.05 * v) * (0.6 + 0.3 * B), 0.22 + 0.055 * v * u + 0.10 * B, o.fz * v * 0.16 * R() - o.fx * sm * (0.25 + 0.05 * v) * (0.6 + 0.3 * B), (1.0 + 0.42 * B) * (0.75 + R() * 0.6), 0.07 + 0.075 * B, (0.42 + 0.36 * B) * u * (0.75 + 0.035 * v), o.y - 0.02, Math.min(0.66, (0.27 + 0.05 * B) * (0.55 + 0.6 * ku)), c); }
    }
    // butir tanah kering, atau ceplukan lumpur saat becek
    if (o.jt > 0.6 && o.blk) { const lm = 1 - kr, r = (kr > 0.5 ? 2.4 * kr : 5.5 * lm) * smooth(2.5, 9, v) * c[3] + sl * 22; S.b += r * dt * this.k * (0.7 + 0.5 * B); let n = Math.min(5, Math.floor(S.b)); S.b -= Math.floor(S.b); const w = kr > 0.5 ? 0.62 : 0.30, C = [c[0] * w, c[1] * w, c[2] * w]; while (n--) { const a = 0.35 + R() * 0.75, sm = (R() - 0.5) * 2; this.tambah(o.x + o.fz * sm * o.lb, o.y + 0.03, o.z - o.fx * sm * o.lb, o.fx * v * 0.2 * (1 - R() * 1.5) + o.fz * sm * 0.7, Math.sin(a) * v * 0.26 + 0.35, o.fz * v * 0.2 * (1 - R() * 1.5) - o.fx * sm * 0.7, 0.9, (0.0035 + 0.0075 * R() ** 2) * (0.8 + 0.35 * B) * (kr > 0.5 ? 1 : 1.35), 0, o.y - 0.01, -0.95, C); } }
  }
  // hentakan: jatuh, melompat, atau langkah kaki. k = besar
  hentak(x, y, z, k) { const c = this.bahan(x, z), kr = this.kering; if (!c || !c[3] || kr < 0.05) return; const n = Math.ceil(k * 5 * c[3] * kr * Math.min(1, this.k)); for (let i = 0; i < n; i++) { const a = R() * 6.283, s = (0.3 + R() * 0.7) * (0.5 + k * 0.6); this.tambah(x, y + 0.03, z, Math.cos(a) * s, 0.25 + R() * 0.4 * k, Math.sin(a) * s, 0.7 + R() * 0.7 + k * 0.35, 0.05 + 0.05 * k, 0.28 + 0.5 * k * (0.6 + R() * 0.6), y - 0.02, 0.16 + 0.12 * Math.min(1, k), c); } }
  langkah(dt, cam, basah, angin) {
    this.kering = 1 - smooth(0.04, 0.24, basah); const s = this.sky, nt = s.night, w = 0.3 + angin * 3.4, t = U.uTime.value * 0.05; this.u.uA.value.set(Math.sin(t) * w * 0.4 + w * 0.8, 0, Math.cos(t * 1.3) * w * 0.55); this.u.uL.value.copy(s.hemi.color).multiplyScalar(s.hemi.intensity * 0.27); this.u.uS.value.copy(s.sun.color).multiplyScalar(s.sun.intensity * 0.21 * (1 - 0.6 * nt));
    // debu tipis yang menyapu tanah lapang saat berangin
    if (this.kering > 0.5 && cam && (this.at = (this.at || 0) - dt) <= 0) { this.at = 0.10 + 0.22 * R(); const e = cam.matrixWorld.elements, a = Math.atan2(-e[8], -e[10]) + (R() - 0.5) * 1.5, d = 7 + R() * 34, x = cam.position.x + Math.sin(a) * d, z = cam.position.z + Math.cos(a) * d, g = region(x, z), k = Math.max(g.abu * 1.2, g.sabana * 0.7) * smooth(0.12, 0.5, angin + 0.12); if (k > 0.25 && R() < k && this.tanah) { const c = g.abu > g.sabana ? J.abu : J.sabana, A = this.u.uA.value, y = this.tanah(x, z); this.tambah(x, y + 0.1, z, A.x * 1.1, 0.12, A.z * 1.1, 2.6 + R() * 2.2, 0.8, 3.2 + R() * 2.4, y, 0.10 * k * this.kering, c); } }
    if (this.kotor) { this.kotor = 0; this.P.needsUpdate = this.V.needsUpdate = this.K.needsUpdate = this.C.needsUpdate = true; } this.m.visible = this.hidup > U.uTime.value;
  }
}
