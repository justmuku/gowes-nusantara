// Air di jalan: di mana genangannya (persis sama dengan yang digambar di roads.js), cipratan, kabut air, riak, jejak ban basah, dan percikan ke layar.
import * as THREE from 'three';
import { nearestRoad, nodes, simpangR, isSawah } from './map.js';
import { mukaAir } from './wilayah.js';
import { U } from '../gfx/material.js';
import { clamp, lerp, smooth } from '../core/util.js';
const R = Math.random, rr = {}, G0 = 9.8;

export class Genangan {
  constructor(scene, world, q, warna) {
    this.w = world; this.q = q; this.N = q.ciprat || 420; this.i = 0; this.kunci = new Map(); this.ev = []; this.rk = 0; this.tb = 0; this.lensa = 0;
    const g = new THREE.InstancedBufferGeometry(), N = this.N, A = (k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.P = A('aP'); this.V = A('aV'); this.K = A('aK'); this.P.array.fill(-99); g.instanceCount = N;
    // aP: letak & waktu lahir; aV: laju & umur; aK: ukuran, jenis (0 butir, 1 kabut, 2 lembar air), tinggi tanah, keruh
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { t: U.uTime, w: warna, n: U.uNoise }, vertexShader: `attribute vec4 aP,aV,aK; uniform float t; varying vec2 u; varying float a,j,kr,l,sd;
      void main(){ float s=t-aP.w; l=s/max(aV.w,0.01); u=position.xy; j=aK.y; kr=aK.w; sd=fract(aP.x*7.31+aP.z*3.17+aP.w*5.0); if(s<0.0||l>=1.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
        bool kb=j>0.5&&j<1.5; float k=kb?2.4:0.9, e=(1.0-exp(-k*s))/k, gr=kb?0.35:${G0.toFixed(1)}; vec3 v=vec3(aV.x*exp(-k*s),aV.y*exp(-k*s)-gr*s,aV.z*exp(-k*s)), p=aP.xyz+aV.xyz*e-vec3(0.0,0.5*gr*s*s,0.0);
        if(j<0.5&&p.y<aK.z){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
        vec3 c=p-cameraPosition; float D=length(c), z=aK.x; vec3 q;
        if(j<0.5){ float sp=length(v); vec3 d=v/max(sp,0.01), n=normalize(cross(d,c)); float lb=max(z*0.55,D*0.0008); q=p+n*position.x*lb+d*position.y*max(lb,z*0.6+sp*0.0065); a=(1.0-l*l)*smoothstep(0.12,0.5,D)*min(1.0,z*0.55/(D*0.0008)+0.35); }
        else if(kb){ z*=1.0+2.6*l; vec3 n=normalize(cross(c,vec3(0.0,1.0,0.0))), b=normalize(cross(n,c)); q=p+n*position.x*z+b*position.y*z*0.8; q.y=max(q.y,aK.z+0.01); a=smoothstep(0.0,0.12,l)*(1.0-l)*(1.0-l)*smoothstep(0.4,2.2,D); }
        else { float sp=length(aV.xyz); vec3 d=normalize(aV.xyz-vec3(0.0,gr*s*0.8,0.0)), n=normalize(cross(d,c)); float L=z*(1.0+2.4*l); q=p+n*position.x*L*(0.55+0.25*position.y)+d*position.y*L*(0.9+sp*0.10); q.y=max(q.y,aK.z+0.004); a=smoothstep(0.0,0.10,l)*(1.0-l)*smoothstep(0.25,0.9,D); }
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.0); }`,
    fragmentShader: `uniform vec3 w; uniform sampler2D n; varying vec2 u; varying float a,j,kr,l,sd; void main(){ float d=dot(u,u); if(d>1.0) discard; vec3 c=mix(w,w*vec3(0.62,0.50,0.38),kr); float o;
        if(j<0.5){ c*=0.86+0.5*(1.0-smoothstep(0.0,0.5,length(u-vec2(-0.2,0.3)))); o=a*(1.0-smoothstep(0.25,1.0,d))*0.62; }
        else if(j<1.5){ float g=exp(-3.2*d)-0.04; o=a*max(g,0.0)*0.17; c*=0.92; }
        else { // selaput air tipis: tengahnya nyaris bening, tepinya terang; makin ke ujung makin robek jadi butir
          float y=u.y*0.5+0.5, f=texture2D(n,vec2(u.x*0.13+sd,y*0.10+sd*3.7-l*0.04)).r*0.62+texture2D(n,vec2(u.x*0.37-sd*2.0,y*0.20+sd-l*0.06)).g*0.38, th=0.30+0.34*y+0.34*l, m=smoothstep(th,th+0.05,f), rm=m*(1.0-smoothstep(th+0.05,th+0.16,f));
          vec2 q=vec2(u.x*5.5+sd*9.0,y*6.5-l*1.2), id=floor(q), g=fract(q)-0.5; float h1=fract(sin(dot(id+sd,vec2(127.1,311.7)))*43758.5), h2=fract(h1*57.3), h3=fract(h1*191.7), rd=0.07+0.17*h3*h3, b=(1.0-smoothstep(rd*0.5,rd,length((g-(vec2(h1,h2)-0.5)*0.5)*vec2(1.0,0.75))))*step(1.0-(0.25+0.55*y),h2);
          o=a*(1.0-smoothstep(0.45,1.0,d))*max(m*0.13+rm*0.42,b*0.62); c*=0.78+0.30*rm+0.22*b; }
        if(o<0.004) discard; gl_FragColor=vec4(c,o);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.visible = false; scene.add(this.m); this.hidup = 0;
    // jejak ban: pita tipis di belakang sepeda pemain
    const n = this.Jn = 96, j = new THREE.BufferGeometry(); j.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); j.setAttribute('aJ', new THREE.BufferAttribute(new Float32Array(n * 6).fill(-99), 3)); { const I = []; for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); j.setIndex(I); } this.J = [];
    this.jm = new THREE.Mesh(j, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -70, uniforms: { t: U.uTime }, vertexShader: 'attribute vec3 aJ; uniform float t; varying float a,x; void main(){ x=aJ.z; float s=t-aJ.x; a=aJ.y*(1.0-smoothstep(1.5,9.0,s)); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }', fragmentShader: 'varying float a,x; void main(){ float e=(1.0-smoothstep(0.55,1.0,abs(x)))*a; if(e<0.01) discard; gl_FragColor=vec4(0.0,0.0,0.0,e); }' })); this.jm.frustumCulled = false; this.jm.renderOrder = 4; this.jm.visible = false; scene.add(this.jm);
  }

  // 0 = kering, 1 = genangan penuh. Rumusnya kembaran `gen` di shader jalan; kalau yang satu diubah, ubah juga yang lain.
  di(x, z, o = {}) {
    const w = this.basah; o.g = 0; o.kr = 0; o.lubang = null; o.jalan = false; if (w < 0.05) return o; const r = nearestRoad(x, z, rr), e = r.e; if (!e || r.edge > 0.1) return o; o.jalan = true; o.y = r.y;
    let ax = r.d, hw = e.t.hw, k = e.t.id; for (const n of [nodes[e.a], nodes[e.b]]) if (n.edges.length > 1 && Math.hypot(x - n.x, z - n.z) < simpangR(n)) { ax = 1; hw = 60; }
    const kr = k > 3 && k < 7 ? 1 : 0, N = this.w, b = N.noiseAt(x * 0.021, z * 0.021, 2) * 0.42 + N.noiseAt(x * 0.034 + 0.37, z * 0.034 + 0.37, 1) * 0.4 + N.noiseAt(x * 0.13, z * 0.13, 0) * 0.18 + (kr ? 0.08 * (1 - smooth(0.2, 0.7, Math.abs(ax - 0.95))) : 0.07 * smooth(hw * 0.55, hw * 0.95, ax));
    o.g = smooth(0.57 - 0.05 * w, 0.705 - 0.06 * w, b) * smooth(0.15, 0.7, w) * (1 - smooth(hw - 0.15, hw + 0.1, ax)); o.kr = kr; return o;
  }
  // air di luar jalan: tepian laut & danau, dan petak sawah yang sedang digenangi. h = tinggi tanah; o.y = muka airnya
  kolam(x, z, h, o) {
    o.g = 0; const a = mukaAir(x, z); if (a > h + 0.004) { o.g = smooth(0, 0.09, a - h); o.y = a; o.kr = 0.22; return true; }
    const k = Math.floor(x / 3) * 32768 + Math.floor(z / 3), S = (this.sw ||= new Map()); let s = S.get(k); if (s === undefined) { if (S.size > 1500) S.clear(); s = isSawah(x, z) && nearestRoad(x, z, rr).edge > 5; S.set(k, s); } if (!s) return false;
    const p = this.w.plot(x, z); if (p.h < 0.84 || p.e < 0.7) return false; o.g = 0.6 * smooth(0.7, 1.2, p.e); o.y = h + 0.012; o.kr = 0.95; return true;
  }
  // lubang yang terisi air di titik ini (0..1)
  lubang(x, z, L) { if (this.basah < 0.3 || !L) return 0; for (const h of L) { if (!h) continue; const dx = h.x - x, dz = h.z - z; if (dx * dx + dz * dz < (0.42 * h.s) ** 2) return smooth(0.3, 0.7, this.basah); } return 0; }

  tambah(x, y, z, vx, vy, vz, umur, z0, jenis, gy, keruh) {
    const i = this.i = (this.i + 1) % this.N, o = i * 4, t = U.uTime.value; this.P.array.set([x, y, z, t], o); this.V.array.set([vx, vy, vz, umur], o); this.K.array.set([z0, jenis, gy, keruh], o); this.kotor = 1; this.hidup = Math.max(this.hidup, t + umur);
  }
  riak(x, z, k) { const a = U.uRiak.value[this.rk = (this.rk + 1) % U.uRiak.value.length]; a.set(x, z, U.uTime.value, k); }

  // satu roda yang melaju: o = { x, y, z (titik sentuh), fx, fz (arah), v, g (genangan), r (jari-jari), lb (lebar ban), b (besar cipratan), kr, blk (roda belakang), id }
  roda(dt, o) {
    const { x, y, z, fx, fz, v, g } = o, W = this.basah, sx = fz, sz = -fx, S = Math.min(1.5, 0.25 + this.N / 1200) * o.b * (o.jt ?? 1); let S0 = this.kunci.get(o.id); if (!S0) this.kunci.set(o.id, (S0 = { g: 0, n: 0, m: 0, r: 0, t: 0 })); S0.t = U.uTime.value;
    const jl = v * dt, keruh = clamp(o.kr * 0.85 + (o.lb2 || 0)); if (v < 0.6) { S0.g = g; return; }
    // genangan: air tersibak ke dua sisi, makin kencang makin lebar dan tinggi
    if (g > 0.12) {
      const kn = clamp(v / 9), dalam = smooth(0.1, 0.7, g), masuk = S0.g <= 0.12; let n = jl * 46 * dalam * (0.35 + kn) * S + (masuk ? 26 * dalam * (0.4 + kn) * S : 0) + S0.n; S0.n = n % 1; n = Math.min(30, Math.floor(n));
      // lembar air yang membuka seperti kipas dari kedua sisi ban
      S0.h = (S0.h || 0) + (jl * 15 + (masuk ? 5 : 0)) * dalam * (0.25 + kn) * Math.min(1.5, S); let m = Math.min(12, Math.floor(S0.h)); S0.h -= Math.floor(S0.h); for (let i = 0; i < m; i++) { const sd = i & 1 ? -1 : 1, q = R(), sp = v * lerp(0.2, 0.42, q) + 0.25, up = v * lerp(0.12, 0.26, 1 - q) + 0.35 + o.lb * 1.6, fw = v * lerp(0.25, 0.6, R()), k = R() * jl; this.tambah(x - fx * k + sx * sd * (o.lb * 0.5 + 0.02), y + 0.02, z - fz * k + sz * sd * (o.lb * 0.5 + 0.02), fx * fw + sx * sd * sp, Math.min(up, 4), fz * fw + sz * sd * sp, 0.24 + 0.2 * R() + o.lb * 0.4, (0.055 + 0.05 * R()) * (0.7 + 0.6 * kn) * (1 + o.lb * 5.5), 2, y, keruh); }
     
      for (let i = 0; i < n; i++) { const sd = R() < 0.5 ? -1 : 1, q = R(), sp = v * lerp(0.16, 0.52, q) + 0.35, up = v * lerp(0.10, 0.36, R() ** 1.4) + 0.5 + o.lb * 1.5, fw = v * lerp(0.12, 0.62, R()), k = R() * jl; this.tambah(x - fx * k + sx * sd * (o.lb * 0.5 + 0.01), y + 0.015, z - fz * k + sz * sd * (o.lb * 0.5 + 0.01), fx * fw + sx * sd * sp + (R() - 0.5) * 0.4, Math.min(up, 4.6), fz * fw + sz * sd * sp + (R() - 0.5) * 0.4, 0.45 + R() * 0.5, (0.0028 + 0.0075 * R() ** 3) * (0.8 + o.lb * 3.2), 0, y, keruh); }
      if (v > 4) { S0.m += jl * (0.7 + o.lb * 5) * dalam * S; while (S0.m > 1) { S0.m--; const sd = R() < 0.5 ? -1 : 1; this.tambah(x + sx * sd * o.lb, y + 0.08, z + sz * sd * o.lb, fx * v * 0.35 + sx * sd * v * 0.2, 0.5 + v * 0.07, fz * v * 0.35 + sz * sd * v * 0.2, 0.5 + R() * 0.4, 0.10 + o.lb * 0.8, 1, y, keruh); } }
      S0.r += jl; if (S0.r > (o.lb > 0.1 ? 0.9 : 0.42) || masuk) { S0.r = 0; this.riak(x, z, Math.min(1, 0.35 + kn * 0.6 + o.lb)); }
      if (masuk && U.uTime.value - (S0.e || 0) > 0.35) { S0.e = U.uTime.value; this.ev.push(['masuk', o, dalam, v]); }
    }
    // aspal basah: butir air ikut terbawa permukaan ban lalu terlempar ke atas-depan, jatuh di belakang roda
    const basah = Math.max(W * smooth(0.12, 0.5, W) * 0.55, g) * smooth(2.2, 6, v);
    if (basah > 0.03 && o.blk) {
      let n = dt * (8 + 9 * v) * basah * S * (o.spat ? 0.35 : 1) + (S0.b || 0); S0.b = n % 1; n = Math.min(14, Math.floor(n)); for (let i = 0; i < n; i++) { const a = lerp(0.4, o.spat ? 0.8 : 1.5, R()), ca = Math.cos(a), sa = Math.sin(a); this.tambah(x - fx * o.r * sa + sx * (R() - 0.5) * o.lb, y + o.r * (1 - ca) + 0.01, z - fz * o.r * sa + sz * (R() - 0.5) * o.lb, fx * v * (1 - ca) * 0.85 + (R() - 0.5) * 0.35, v * sa * 0.46 * (0.7 + 0.5 * R()), fz * v * (1 - ca) * 0.85 + (R() - 0.5) * 0.35, 0.35 + R() * 0.45, (0.0024 + 0.0038 * R() ** 2) * (0.9 + o.lb * 2.4), 0, y, keruh * 0.8); }
      if (v > 6) { S0.k = (S0.k || 0) + jl * (0.22 + o.lb * 2.4) * basah * S; while (S0.k > 1) { S0.k--; this.tambah(x - fx * o.r, y + o.r * 0.5, z - fz * o.r, fx * v * 0.42, 0.35 + v * 0.035, fz * v * 0.42, 0.55 + R() * 0.6, 0.13 + o.lb * 1.3, 1, y, keruh * 0.6); } }
    }
    S0.g = g;
  }
  // langkah kaki di air
  langkah(x, y, z, yaw, v, g, keruh) { const n = Math.ceil((g > 0.12 ? 9 : 2) * (0.6 + v * 0.3) * Math.min(1, this.N / 420)); for (let i = 0; i < n; i++) { const a = R() * 6.283, s = (0.3 + R() * 0.8) * (0.7 + v * 0.35) * (g > 0.12 ? 1 : 0.5); this.tambah(x, y + 0.015, z, Math.cos(a) * s + Math.sin(yaw) * v * 0.35, 0.6 + R() * (g > 0.12 ? 1.2 : 0.4), Math.sin(a) * s + Math.cos(yaw) * v * 0.35, 0.4, 0.003 + R() * 0.0045, 0, y, keruh); } if (g > 0.12) this.riak(x, z, 0.5); }

  jejak(x, y, z, fx, fz, k) { const J = this.J, n = this.Jn, P = this.jm.geometry.attributes.position, A = this.jm.geometry.attributes.aJ, t = U.uTime.value, l = this.Jl; if (l && Math.hypot(x - l.x, z - l.z) < 0.22) return; const putus = !l || Math.hypot(x - l.x, z - l.z) > 1.2; this.Jl = { x, z }; J.push({ x, y, z, fx, fz, k: putus ? 0 : k, t }); if (J.length > n) J.shift(); J.forEach((q, i) => { for (const s of [-1, 1]) { const o = i * 2 + (s > 0 ? 1 : 0); P.setXYZ(o, q.x + q.fz * s * 0.024, q.y, q.z - q.fx * s * 0.024); A.setXYZ(o, q.t, q.k, s); } }); this.jm.geometry.setDrawRange(0, Math.max(0, J.length - 1) * 6); P.needsUpdate = A.needsUpdate = true; this.jm.visible = true; }

  // sekali tiap langkah: kirim yang berubah ke GPU, sembunyikan kalau semua butir sudah jatuh
  selesai() { const t = U.uTime.value; if (this.kotor) { this.kotor = 0; this.P.needsUpdate = this.V.needsUpdate = this.K.needsUpdate = true; } this.m.visible = this.hidup > t; if (this.jm.visible && (!this.J.length || t - this.J[this.J.length - 1].t > 9.5)) { this.jm.visible = false; this.J.length = 0; this.Jl = null; } if (this.kunci.size > 60) for (const [k, s] of this.kunci) if (t - s.t > 4) this.kunci.delete(k); }

  // titik air di "lensa" kamera: digambar sekali ke kanvas, lalu meleleh dan memudar lewat CSS
  layar(k = 1) {
    if (this.lensa > U.uTime.value) return; this.lensa = U.uTime.value + 3; let c = this.kv; if (!c) { c = this.kv = document.createElement('canvas'); c.id = 'lensa'; const ui = document.getElementById('ui'); ui.parentNode.insertBefore(c, ui); } const W = (c.width = Math.round(innerWidth / 2)), H = (c.height = Math.round(innerHeight / 2)), x = c.getContext('2d'); x.clearRect(0, 0, W, H);
    // tiap titik membiaskan pemandangan terbalik: tepi atas gelap, sabit terang di bawah, tengahnya hampir bening
    const n = Math.round(16 + 26 * k), sk = Math.min(W, H) / 200; for (let i = 0; i < n; i++) { const r = (1.1 + 5.2 * R() ** 3) * (0.8 + 0.4 * k) * sk, px = R() * W, py = H * R(), e = 0.82 + R() * 0.3; x.save(); x.translate(px, py); x.rotate((R() - 0.5) * 0.5); x.scale(e, 1); x.beginPath(); x.arc(0, 0, r, 0, 6.3); if (r > 3 * sk && R() < 0.6) x.ellipse(0, r * 0.55, r * 0.8, r * 1.1, 0, 0, 6.3); x.clip();
      let g = x.createLinearGradient(0, -r, 0, r * 1.6); g.addColorStop(0, 'rgba(16,24,30,.42)'); g.addColorStop(0.35, 'rgba(60,74,82,.14)'); g.addColorStop(0.7, 'rgba(235,242,245,.20)'); g.addColorStop(1, 'rgba(255,255,255,.52)'); x.fillStyle = g; x.fillRect(-r * 2, -r * 2, r * 4, r * 5); g = x.createRadialGradient(-r * 0.3, -r * 0.4, 0, -r * 0.3, -r * 0.4, r * 0.32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  }
}
