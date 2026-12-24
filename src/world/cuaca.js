// Cuaca: rangkaian cerah - berawan - mendung - gerimis - hujan - badai yang berganti perlahan, plus tetesan & percik hujan.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth } from '../core/util.js';
import { U } from '../gfx/material.js';

const J = { // awan, gelap, hujan, angin, kabut (pengali), lama (detik)
  cerah: { nama: 'Cerah', ikon: 'cerah', awan: 0.42, gelap: 0, hujan: 0, angin: 0.09, kabut: 1, lama: [150, 290] },
  berawan: { nama: 'Berawan', ikon: 'awan', awan: 0.6, gelap: 0.24, hujan: 0, angin: 0.2, kabut: 1.1, lama: [90, 180] },
  mendung: { nama: 'Mendung', ikon: 'awan', awan: 0.92, gelap: 0.62, hujan: 0, angin: 0.45, kabut: 1.5, lama: [45, 80] },
  gerimis: { nama: 'Gerimis', ikon: 'hujan', awan: 0.88, gelap: 0.56, hujan: 0.3, angin: 0.28, kabut: 1.8, lama: [60, 120] },
  hujan: { nama: 'Hujan', ikon: 'hujan', awan: 1, gelap: 0.76, hujan: 0.72, angin: 0.55, kabut: 2.6, lama: [90, 160] },
  badai: { nama: 'Hujan petir', ikon: 'hujan', awan: 1, gelap: 0.88, hujan: 1, angin: 1, kabut: 3.4, lama: [60, 100], petir: 1 },
  kabut: { nama: 'Berkabut', ikon: 'awan', awan: 0.55, gelap: 0.3, hujan: 0, angin: 0.05, kabut: 9.5, lama: [90, 150] },
};
const LANJUT = {
  cerah: [['cerah', 2], ['berawan', 3]], berawan: [['cerah', 3], ['mendung', 2.4]], mendung: [['gerimis', 3], ['hujan', 2.4], ['berawan', 1.6]],
  gerimis: [['hujan', 2.2], ['berawan', 2], ['cerah', 1.4]], hujan: [['gerimis', 3], ['badai', 1.6], ['berawan', 1]], badai: [['hujan', 3], ['gerimis', 1]], kabut: [['cerah', 2], ['berawan', 1]],
};
const acak = (L) => { let s = 0; for (const [, w] of L) s += w; let u = Math.random() * s; for (const [k, w] of L) if ((u -= w) <= 0) return k; return L[0][0]; };

export class Cuaca {
  constructor(scene, q) {
    this.jenis = 'cerah'; this.sisa = 110 + Math.random() * 120; this.awan = 0.42; this.gelap = 0; this.hujan = 0; this.angin = 0.09; this.kabut = 1; this.basah = 0; this.kilat = 0; this.pelangi = 0; this.tP = 8; this.kunci = null; this.habis = 999; this.ev = []; this.vk = new THREE.Vector3(); this.kamL = null; this.tetes(scene, q); Object.assign(this, { nama: J.cerah.nama, ikon: J.cerah.ikon });
  }
  ganti(k, langsung) { const a = J[k]; if (!a) return; const lama = this.jenis; this.jenis = k; this.sisa = lerp(...a.lama, Math.random()); this.nama = a.nama; this.ikon = a.ikon; this.versi = (this.versi || 0) + 1; if (lama !== k) this.ev.push([k, lama]); if (langsung) { for (const n of ['awan', 'gelap', 'hujan', 'angin', 'kabut']) this[n] = a[n]; this.basah = a.hujan > 0.2 ? 1 : this.basah; } }
  // mode setelan: 'ubah' (berganti sendiri) atau jenis tetap
  atur(m) { this.kunci = m === 'ubah' || !J[m] ? null : m; if (this.kunci && this.jenis !== m) this.ganti(m, true); }

  step(dt, jam, gunung) {
    this.sisa -= dt; if (this.sisa <= 0) { let k = this.kunci || acak(LANJUT[this.jenis]); if (!this.kunci && k !== 'mendung' && this.hujan < 0.05 && jam > 4.3 && jam < 7.6 && Math.random() < 0.3 + gunung * 0.4) k = 'kabut'; this.ganti(k); }
    const a = J[this.jenis], k = this.jenis === 'cerah' || this.jenis === 'berawan' ? 0.07 : 0.11, D = (n, r = k) => { this[n] = damp(this[n], a[n], r, dt); };
    D('awan'); D('gelap'); D('angin', 0.2); D('kabut'); // hujan turun setelah langit gelap, berhenti sebelum langit terang
    this.hujan = damp(this.hujan, this.gelap > 0.42 ? a.hujan : 0, 0.16, dt); if (this.hujan < 0.004) this.hujan = 0;
    this.basah = clamp(this.basah + (this.hujan > 0.04 ? (0.012 + 0.05 * this.hujan) : -0.0045 * (1.2 - this.gelap)) * dt);
    this.habis = this.hujan > 0.1 ? 0 : this.habis + dt; const siang = smooth(6, 7, jam) * (1 - smooth(16.8, 17.6, jam)), rendah = 1 - smooth(8.6, 10, jam) + smooth(14, 15.4, jam); // pelangi: matahari rendah sehabis hujan
    this.pelangi = damp(this.pelangi, this.habis > 4 && this.habis < 95 && this.gelap < 0.5 ? siang * clamp(rendah) : 0, 0.18, dt);
    // petir
    this.kilat = Math.max(0, this.kilat - dt * (this.kilat > 0.5 ? 9 : 3.2)); if (this.ulang > 0) { this.ulang -= dt; if (this.ulang <= 0) this.kilat = 0.75; }
    if (a.petir && this.hujan > 0.6) { this.tP -= dt; if (this.tP <= 0) { this.tP = 6 + Math.random() * 13; this.kilat = 1; this.ulang = Math.random() < 0.6 ? 0.13 + Math.random() * 0.1 : 0; this.ev.push(['petir', Math.random()]); } }
    U.uWet.value = this.basah; U.uHujan.value = this.hujan; U.uAngin.value = this.angin * (0.8 + 0.35 * Math.sin(U.uTime.value * 0.37) + 0.2 * Math.sin(U.uTime.value * 0.91 + 2)); U.uFs.value += dt * (0.9 + 1.5 * U.uAngin.value);
  }

  // ---- hujan yang terlihat ----
  // Tiga lapis: butir dekat yang tipis dan kabur karena geraknya, tirai hujan di kejauhan (satu lembar berisi belasan garis), dan percikan di tanah.
  // Tebal garis tidak pernah kurang dari satu piksel; yang seharusnya lebih tipis dibuat lebih bening. Dekat lampu jalan, butirnya ikut kena cahaya.
  tetes(scene, q) {
    const acakN = (n) => { const A = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) A[i] = Math.random(); return new THREE.InstancedBufferAttribute(A, 4); }, kotak = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', acakN(n)); g.instanceCount = 0; return g; };
    this.uH = { t: { value: 0 }, vk: { value: this.vk }, an: { value: new THREE.Vector3() }, dg: { value: new THREE.Vector3() }, w: { value: new THREE.Color() }, k: { value: 0 }, px: { value: 0.002 }, uLm: U.uLm, uLp: U.uLp };
    const LAMPU = `uniform sampler2D uLm; uniform vec4 uLp; varying vec3 lm; void sinar(vec3 p){ lm=vec3(0.0); if(uLp.w>0.01){ vec2 q=textureLod(uLm,(p.xz-uLp.xy)*uLp.z,0.0).rg; if(q.x>0.004) lm=vec3(1.0,0.72,0.42)*min(q.x*uLp.w,2.2)*smoothstep(7.0,4.2,p.y-q.y/q.x); } }`, akhir = `
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`, bahan = (v, f) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: this.uH, vertexShader: v, fragmentShader: f }), pasang = (g, m, ro) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = ro; o.visible = false; scene.add(o); return o; };
    const N = this.N = q.hujan || 1100; this.mH = pasang(kotak(N), bahan(`attribute vec4 aP; uniform float t,px; uniform vec3 vk,an,dg; varying float a,y,x; ${LAMPU}
      void main(){ vec3 B=vec3(16.0,11.0,16.0); float b=0.55+0.9*fract(aP.w*7.13); vec3 v=vec3(an.x,-7.0-3.2*b,an.z)+vec3(sin(aP.w*40.0+t*0.7),0.0,cos(aP.w*31.0+t*0.6))*0.35; vec3 p=mod(aP.xyz*B+vec3(dg.x,v.y*t,dg.z)-cameraPosition,B)-B*0.5; float D=length(p); vec3 r=v-vk*0.85, d=normalize(r), s=normalize(cross(d,p)); float L=(0.05+0.017*length(r))*(0.7+0.6*b), tb=0.0013+0.0016*b, lb=max(tb,D*px*1.15);
        vec3 w=cameraPosition+p-d*position.y*L+s*position.x*lb*1.7; a=smoothstep(0.5,1.6,D)*(1.0-smoothstep(5.5,8.0,D))*min(1.0,0.30+0.70*tb/lb)*(0.55+0.45*b); y=position.y; x=position.x*2.0; sinar(w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    `uniform vec3 w; uniform float k; varying float a,y,x; varying vec3 lm; void main(){ float e=(1.0-x*x)*smoothstep(0.0,0.18,y)*(1.0-smoothstep(0.55,1.0,y)); gl_FragColor=vec4(w+lm,a*k*e*(1.0+0.6*min(lm.r,1.0)));${akhir}`), 6);
    // tirai: lembar tinggi 5 m di jarak 7 sampai 38 m
    const T = this.T = q.tirai || 0; if (T) this.mT = pasang(kotak(T), bahan(`attribute vec4 aP; uniform float t,px; uniform vec3 vk,an,dg; varying float a,sd,lj; varying vec2 u; ${LAMPU}
      void main(){ vec3 B=vec3(76.0,22.0,76.0); vec3 v=vec3(an.x,-9.4,an.z); vec3 p=mod(aP.xyz*B+vec3(dg.x,v.y*t*0.35,dg.z)-vec3(cameraPosition.x,cameraPosition.y-4.0,cameraPosition.z),B)-B*0.5; p.y+=4.0; float D=length(p.xz); vec3 d=normalize(v-vk*0.25*8.0/max(D,8.0)), s=normalize(cross(d,p)); float W=1.5+0.055*D; vec3 w=cameraPosition+p-d*(position.y-0.5)*5.2+s*position.x*W;
        a=smoothstep(6.5,12.0,D)*(1.0-smoothstep(27.0,38.0,D))*(0.55+0.45*sin(aP.w*17.0+t*0.8)); u=vec2(position.x+0.5,position.y); sd=aP.w; lj=t; sinar(vec3(w.x,w.y,w.z)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    `uniform vec3 w; uniform float k; varying float a,sd,lj; varying vec2 u; varying vec3 lm; float h(float n){ return fract(sin(n*127.1+sd*311.7)*43758.5453); } void main(){ float c=u.x*13.0, i=floor(c), f=abs(fract(c)-0.5)*2.0, r=h(i), y=fract(u.y*(1.6+1.4*r)+r*9.0-lj*0.0), g=(1.0-smoothstep(0.10,0.55+0.3*r,f))*smoothstep(0.0,0.25,y)*(1.0-smoothstep(0.35+0.3*r,0.95,y))*step(0.22,h(i+3.7)); float e=u.y*(1.0-u.y)*4.0*smoothstep(0.0,0.15,u.x)*smoothstep(1.0,0.85,u.x); float o=a*k*g*e*0.42; if(o<0.003) discard; gl_FragColor=vec4(w*0.92+lm*0.7,o);${akhir}`), 6);
    // percikan di tanah: cincin tipis yang melebar, mahkota air, dan butir kecil yang terlontar
    const M = this.M = q.percik || 90, r = new THREE.InstancedBufferGeometry(), P = this.pP = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4); P.setUsage(THREE.DynamicDrawUsage); r.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, -1, 1, 0, 1, 1, 0, 1, 2, 0, -1, 2, 0], 3)); r.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); r.setAttribute('aP', P); r.instanceCount = 0;
    this.uP = { ...this.uH, k: { value: 0 } }; const mp = bahan(`attribute vec4 aP; varying vec2 u; varying float l,j,sd,a; ${LAMPU}
      void main(){ l=aP.w; j=step(0.5,position.y); sd=fract(aP.x*5.17+aP.z*3.71); float bs=0.6+0.8*sd, D=distance(aP.xyz,cameraPosition); a=1.0-smoothstep(9.0,16.0,D); vec3 p; if(j<0.5){ u=position.xz; p=aP.xyz+position*(0.010+0.05*l)*bs+vec3(0.0,0.012,0.0); } else { u=vec2(position.x,position.y-1.0); vec3 s=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0])); p=aP.xyz+s*position.x*0.055*bs+vec3(0.0,0.006+(position.y-1.0)*0.085*bs,0.0); } sinar(p); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); gl_Position.z-=0.0006*gl_Position.w; }`,
    `uniform vec3 w; uniform float k; varying vec2 u; varying float l,j,sd,a; varying vec3 lm; float h(float n){ return fract(sin(n*91.7+sd*417.3)*43758.5453); } void main(){ float o, fw=max(fwidth(u.x),fwidth(u.y))*1.1; if(j<0.5){ float d=length(u); o=smoothstep(0.62-fw,0.82,d)*(1.0-smoothstep(0.86,1.0,d))*(1.0-l)*(1.0-l)*0.55; }
      else { o=0.0; for(int i=0;i<6;i++){ float n=float(i), vx=(n-2.5)*0.36+(h(n)-0.5)*0.4, vy=1.7+1.5*h(n+7.0); vec2 c=vec2(vx*l*1.1,vy*l-3.4*l*l); float z=(0.050+0.065*h(n+3.0))*(1.0-0.45*l); if(c.y>-0.02) o=max(o,(1.0-smoothstep(max(0.0,z*0.45-fw),z+fw,length((u-c)*vec2(0.65,1.0))))*min(1.0,z/(fw+0.001))); } float m=sin(min(l*2.6,1.0)*3.14159)*0.34, q=abs(abs(u.x)-0.10-0.42*u.y-0.12*l); o=max(o*0.85,(1.0-smoothstep(0.02,0.11+fw,q))*(1.0-smoothstep(m*0.5,m+0.01+fw,u.y))*0.5)*(1.0-l*l); }
      o*=a*k; if(o<0.012) discard; gl_FragColor=vec4(w+lm*0.8,o);${akhir}`); mp.uniforms = this.uP; this.mP = pasang(r, mp, 5);
  }
  gambar(dt, cam, p, tanah, cahaya) {
    const h = this.hujan, on = h > 0.01; this.mH.visible = this.mP.visible = on; if (this.mT) this.mT.visible = h > 0.12; const c = cam.position; if (this.kamL) { const v = _v.copy(c).sub(this.kamL).divideScalar(Math.max(dt, 1e-3)); if (v.lengthSq() < 2500) this.vk.lerp(v, Math.min(1, dt * 6)); } else this.kamL = new THREE.Vector3(); this.kamL.copy(c); if (!on) return;
    // angin datang berembus-embus: arah dan derasnya bergeser pelan
    this.uH.t.value += dt; const t = this.uH.t.value, em = this.angin * (0.75 + 0.45 * Math.sin(t * 0.6) + 0.25 * Math.sin(t * 1.7 + 1)); this.uH.an.value.set(2.9 * em, 0, 1.5 * em + 0.3 * Math.sin(t * 0.43)); this.uH.dg.value.addScaledVector(this.uH.an.value, dt); this.uH.w.value.copy(cahaya); this.uH.k.value = 0.42 + 0.34 * h; this.uH.px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (innerHeight * Math.min(devicePixelRatio || 1, 1.5)); this.mH.geometry.instanceCount = Math.floor(this.N * clamp(0.08 + 0.92 * h)); if (this.mT) this.mT.geometry.instanceCount = Math.floor(this.T * clamp((h - 0.1) * 1.2));
    // percikan tersebar di depan kamera, lebih rapat di dekatnya
    const n = Math.floor(this.M * clamp(0.15 + 0.9 * h)), A = this.pP.array, e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, a0 = Math.atan2(-e[8] / l, -e[10] / l); this.uP.k.value = 0.5 + 0.35 * h; for (let i = 0; i < n; i++) { const o = i * 4; A[o + 3] += dt * (3.0 + (i % 5) * 0.45); if (A[o + 3] >= 1 || !A[o + 1]) { const R = 1 + 13 * Math.pow(Math.random(), 0.8), a = a0 + (Math.random() - 0.5) * 2.3, x = c.x + Math.sin(a) * R, z = c.z + Math.cos(a) * R; A[o] = x; A[o + 2] = z; A[o + 1] = tanah(x, z) || 1e-4; A[o + 3] = Math.random() * 0.2; } } this.mP.geometry.instanceCount = n; this.pP.needsUpdate = true;
  }
}
const _v = new THREE.Vector3();
