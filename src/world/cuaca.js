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
  tetes(scene, q) {
    const N = this.N = q.hujan || 1100, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A[i] = Math.random(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = 0;
    this.uH = { t: { value: 0 }, vk: { value: this.vk }, an: { value: new THREE.Vector3() }, dg: { value: new THREE.Vector3() }, w: { value: new THREE.Color() }, k: { value: 0 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: this.uH, vertexShader: `attribute vec4 aP; uniform float t; uniform vec3 vk,an,dg; varying float a; varying float y;
      void main(){ vec3 B=vec3(18.0,12.0,18.0); vec3 v=vec3(an.x,-8.6-2.4*aP.w,an.z); vec3 p=mod(aP.xyz*B+vec3(dg.x,v.y*t,dg.z)-cameraPosition,B)-B*0.5; float D=length(p); vec3 d=normalize(v-vk*0.8); vec3 s=normalize(cross(d,p)); float L=0.20+0.022*length(v-vk);
        vec3 w=cameraPosition+p-d*position.y*L+s*position.x*(0.006+0.0014*D); a=smoothstep(0.6,2.2,D)*(1.0-smoothstep(6.0,9.6,D)); y=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    fragmentShader: `uniform vec3 w; uniform float k; varying float a,y; void main(){ gl_FragColor=vec4(w,a*k*(0.25+0.75*(1.0-y))); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.mH = new THREE.Mesh(g, m); this.mH.frustumCulled = false; this.mH.renderOrder = 6; this.mH.visible = false; scene.add(this.mH);
    // percik di permukaan jalan: cincin kecil yang melebar + mahkota air
    const M = this.M = q.percik || 90, r = new THREE.InstancedBufferGeometry(), P = this.pP = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4); r.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, -1, 1, 0, 1, 1, 0, 1, 2, 0, -1, 2, 0], 3)); r.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); r.setAttribute('aP', P); r.instanceCount = 0; this.uP = { w: this.uH.w, k: { value: 0 } };
    this.mP = new THREE.Mesh(r, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.uP, vertexShader: `attribute vec4 aP; varying vec2 u; varying float l,j; void main(){ l=aP.w; j=step(0.5,position.y); vec3 p; if(j<0.5){ u=position.xz; p=aP.xyz+position*(0.012+0.055*l)+vec3(0.0,0.012,0.0); } else { u=vec2(position.x,position.y-1.0); vec3 s=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0])); p=aP.xyz+s*position.x*0.022+vec3(0.0,(position.y-1.0)*0.055*sin(min(l*1.6,1.0)*3.14159),0.0); } gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); gl_Position.z-=0.0006*gl_Position.w; }`,
      fragmentShader: `uniform vec3 w; uniform float k; varying vec2 u; varying float l,j; void main(){ float a; if(j<0.5){ float d=length(u); a=smoothstep(0.55,0.8,d)*(1.0-smoothstep(0.85,1.0,d))*(1.0-l)*0.75; } else { float q=abs(abs(u.x)-0.45*u.y-0.15); a=(1.0-smoothstep(0.06,0.24,q))*(1.0-u.y)*(1.0-l)*0.8; } if(a<0.02) discard; gl_FragColor=vec4(w,a*k);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); this.mP.frustumCulled = false; this.mP.renderOrder = 5; this.mP.visible = false; scene.add(this.mP);
  }
  gambar(dt, cam, p, tanah, cahaya) {
    const h = this.hujan, on = h > 0.01; this.mH.visible = this.mP.visible = on; const c = cam.position; if (this.kamL) { const v = _v.copy(c).sub(this.kamL).divideScalar(Math.max(dt, 1e-3)); if (v.lengthSq() < 2500) this.vk.lerp(v, Math.min(1, dt * 6)); } else this.kamL = new THREE.Vector3(); this.kamL.copy(c); if (!on) return;
    this.uH.t.value += dt; this.uH.an.value.set(2.6 * this.angin, 0, 1.3 * this.angin); this.uH.dg.value.addScaledVector(this.uH.an.value, dt); this.uH.w.value.copy(cahaya); this.uH.k.value = 0.24 + 0.3 * h; this.mH.geometry.instanceCount = Math.floor(this.N * clamp(0.1 + 0.9 * h));
    const n = Math.floor(this.M * clamp(0.25 + h)), A = this.pP.array, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); this.uP.k.value = 0.35 + 0.35 * h; for (let i = 0; i < n; i++) { const o = i * 4; A[o + 3] += dt * (3.4 + (i % 5) * 0.4); if (A[o + 3] >= 1 || !A[o + 1]) { const R = 1 + 9 * Math.sqrt(Math.random()), a = Math.random() * 6.283, x = p.x - fx * 3.2 + Math.cos(a) * R, z = p.z - fz * 3.2 + Math.sin(a) * R; A[o] = x; A[o + 2] = z; A[o + 1] = tanah(x, z); A[o + 3] = Math.random() * 0.15; } } this.mP.geometry.instanceCount = n; this.pP.needsUpdate = true;
  }
}
const _v = new THREE.Vector3();
