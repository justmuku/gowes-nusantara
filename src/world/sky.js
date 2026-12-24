// Langit, matahari, awan, siang-malam, pencahayaan & pantulan.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth } from '../core/util.js';
import { U, SUNV, SUNC } from '../gfx/material.js';
import { Cuaca } from './cuaca.js';
import { kabutLurus } from '../gfx/warna.js';
const K = [ // jam, zenit, horizon, warna matahari, kuat matahari, ambient, exposure
  [0, 0x050a18, 0x101a2c, 0x8fa8d8, 0.35, 0.3, 1.25], [4.6, 0x0a1430, 0x2c3048, 0x8fa8d8, 0.3, 0.32, 1.2], [5.7, 0x2f4f86, 0xe8a070, 0xff9a5a, 1.1, 0.5, 1.05], [6.8, 0x3f78bd, 0xf0d2a8, 0xffcf98, 2.6, 0.75, 1.0],
  [9, 0x2c6fc2, 0xc4dcec, 0xfff0d6, 3.6, 1.0, 0.95], [13, 0x2466bd, 0xbcd8ee, 0xfff6e6, 3.9, 1.05, 0.92], [16, 0x2f6cb8, 0xdcdccb, 0xffe2b0, 3.4, 0.95, 0.96], [17.4, 0x36588f, 0xf2b070, 0xffa650, 2.4, 0.7, 1.02], [18.2, 0x24345f, 0xd06a4a, 0xff7038, 0.9, 0.45, 1.12], [19, 0x0a1228, 0x24263c, 0x8fa8d8, 0.35, 0.32, 1.2], [24, 0x050a18, 0x101a2c, 0x8fa8d8, 0.35, 0.3, 1.25]];
export class Sky {
  constructor(scene, renderer, q) {
    this.scene = scene; this.renderer = renderer; this.hour = 7.2; this.c1 = new THREE.Color(); this.c2 = new THREE.Color(); this.cs = new THREE.Color(); this.tmp = new THREE.Color(); this.dir = new THREE.Vector3(0.4, 0.7, 0.3); this.fogD = q.fog;
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { z: { value: this.c1 }, h: { value: this.c2 }, s: { value: this.cs }, d: { value: this.dir }, n: U.uNoise, t: U.uTime, nt: U.uNight, env: { value: 0 }, aw: { value: 0.34 }, gl: { value: 0 }, kl: { value: 0 }, pl: { value: 0 }, kb: { value: 0 } },
      vertexShader: 'varying vec3 p; void main(){ p=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=q.xyww; }',
      fragmentShader: `varying vec3 p; uniform vec3 z,h,s,d; uniform sampler2D n; uniform float t,nt,env,aw,gl,kl,pl,kb;
      float fb(vec2 q,vec2 w){ return texture2D(n,q*0.052+w).r*0.50+texture2D(n,q*0.131-w*0.6).g*0.27+texture2D(n,q*0.37+w*1.7).b*0.15+texture2D(n,q*0.95+w*2.3).r*0.08; }
      vec3 hue(float x){ return clamp(vec3(abs(x*6.0-3.0)-1.0,2.0-abs(x*6.0-2.0),2.0-abs(x*6.0-4.0)),0.0,1.0); }
      void main(){ vec3 v=normalize(p); float y=max(v.y,0.0); vec3 c=mix(h,z,pow(smoothstep(0.0,0.75,y),0.62)); float a=max(dot(v,d),0.0), br=1.0-gl;
       c+=s*(pow(a,5.0)*0.14+pow(a,40.0)*0.22+pow(a,420.0)*0.5)*(1.0-0.75*nt)*(br*br);
       if(env<0.5){ if(nt>0.35){ vec3 g=v*95.0, ig=floor(g), fg=fract(g)-0.5; float r=fract(sin(dot(ig,vec3(12.98,78.23,37.7)))*43758.5), r2=fract(r*91.7); vec3 o=(vec3(r2,fract(r*37.1),fract(r*17.9))-0.5)*0.55; float st=smoothstep(0.16+0.10*r2,0.0,length(fg-o))*step(0.976,r)*(0.35+0.65*r2)*(0.75+0.25*sin(t*(2.0+4.0*r2)+r*90.0)); float bm=exp(-pow(dot(v,vec3(0.62,0.28,-0.73))*3.2,2.0))*texture2D(n,v.xz/(v.y+0.6)*0.5).r; c+=(vec3(0.95,0.97,1.1)*st*1.25+vec3(0.10,0.12,0.17)*bm*bm*1.1)*(nt-0.35)*1.4*smoothstep(0.0,0.2,v.y)*br*br; 
          float md=smoothstep(0.99962,0.99972,a); if(md>0.0){ vec3 e=v-d*a; float tx=texture2D(n,e.xy*7.0+0.3).r; c=mix(c,vec3(1.9,1.85,1.65)*(0.55+0.7*tx),md); } c+=vec3(0.35,0.40,0.52)*(pow(a,900.0)*0.5+pow(a,60.0)*0.10); }
         else c+=s*smoothstep(0.99955,0.9998,a)*9.0*br; }
       if(v.y>0.015){ vec2 w=vec2(t*0.0013,t*0.0006); float hz=smoothstep(0.015,0.20,v.y);
        // awan tipis tinggi
        vec2 q2=v.xz/(v.y+0.10); float ci=texture2D(n,q2*vec2(0.022,0.075)+w*0.5).g*0.6+texture2D(n,q2*vec2(0.06,0.24)+w).r*0.4; c=mix(c,mix(h,vec3(1.0),0.55)*mix(1.0,0.10,nt)+s*0.10*(1.0-nt),smoothstep(0.50,0.85,ci)*0.42*hz*(1.0-gl)*(1.0-nt*0.6));
        // awan kumulus: tepi terang menghadap matahari, perut abu-abu
        vec2 q=v.xz/(v.y+0.17); float k=fb(q,w), lo=mix(0.60,0.24,aw), hi=lo+mix(0.085,0.30,aw*aw), m=smoothstep(lo,hi,k)*hz; vec2 l=normalize(d.xz+0.001)*(1.0-0.55*d.y); float k2=fb(q+l*0.42,w), k3=fb(q+l*1.05,w); float lit=clamp(0.62+(k-k2)*4.4+(k-k3)*2.0,0.0,1.25), th=smoothstep(lo+0.05,lo+0.32,k);
        vec3 wb=mix(z,h,0.55)*0.62+0.05, wt=vec3(0.60)+s*0.55; vec3 cc=mix(wb,wt,lit*(1.0-0.45*th*(0.35+0.65*aw))); cc=mix(cc,h*(0.62+0.42*k)*(1.0-0.22*th),gl*0.93); cc*=mix(1.0,0.085,nt); cc+=s*pow(a,10.0)*(1.0-th)*0.55*br*(1.0-nt)+vec3(0.20,0.23,0.30)*pow(a,14.0)*(1.0-th)*nt*br; cc=mix(cc,h,(1.0-smoothstep(0.02,0.34,v.y))*0.62); cc+=vec3(0.75,0.8,1.0)*kl*(0.25+0.75*k); c=mix(c,cc,m*0.96); }
       if(pl>0.01&&env<0.5){ float g=acos(clamp(dot(v,-d),-1.0,1.0)), x=(g-0.698)/0.045, x2=(0.925-g)/0.06; float f=smoothstep(0.0,0.12,v.y)*pl; if(x>0.0&&x<1.0) c+=hue(0.78-0.78*x)*sin(x*3.14159)*0.22*f; if(x2>0.0&&x2<1.0) c+=hue(0.78-0.78*x2)*sin(x2*3.14159)*0.06*f; c+=0.028*f*(1.0-smoothstep(0.66,0.70,g)); }
       c=mix(c,h,kb*(1.0-0.55*smoothstep(0.0,0.8,y)));
       if(v.y<0.0) c=mix(h,h*vec3(0.42,0.45,0.36),smoothstep(0.0,0.25,-v.y));
       if(env>0.5) c=mix(vec3(dot(c,vec3(0.25,0.6,0.15))),c,0.36); // cahaya langit untuk benda lebih netral, supaya bayangan di aspal tidak biru
       gl_FragColor=vec4(c,1.0);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = 9; // digambar paling akhir: hanya bagian langit yang benar-benar terlihat yang dihitung
     scene.add(this.dome);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.hemi = new THREE.HemisphereLight(0xffffff, 0x5a6040, 0.6); scene.add(this.sun, this.sun.target, this.hemi);
    this.sun.castShadow = q.shadow > 0; if (q.shadow) { this.sun.shadow.mapSize.set(q.shadow, q.shadow); const c = this.sun.shadow.camera, R = q.shadowR; c.left = c.bottom = -R; c.right = c.top = R; this.Dj = Math.max(130, R * 1.9); c.near = 1; c.far = this.Dj * 2; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; this.R = R; }
    this.kecil = (q.relief || 0) >= 1024 ? 128 : 64; this.pm = new THREE.PMREMGenerator(renderer); this.envScene = new THREE.Scene(); this.envDome = new THREE.Mesh(this.dome.geometry, this.mat); this.envScene.add(this.envDome); this.lastEnv = -99; scene.fog = kabutLurus(new THREE.FogExp2(0xffffff, q.fog)); this.cuaca = new Cuaca(scene, q); this.cahaya = new THREE.Color(); this.set(this.hour);
  }
  set(hour) {
    this.hour = hour = ((hour % 24) + 24) % 24; let i = 0; while (K[i + 1][0] < hour) i++; const a = K[i], b = K[i + 1], t = (hour - a[0]) / (b[0] - a[0]), mx = (c, k) => c.setHex(a[k]).lerp(this.tmp.setHex(b[k]), t);
    mx(this.c1, 1); mx(this.c2, 2); mx(this.cs, 3); const w = this.cuaca, gl = w.gelap, u = this.mat.uniforms, terang = 1 - smooth(17.2, 18.6, hour) * 0.87 - (1 - smooth(5, 6.4, hour)) * 0.87, gw = 1 - 0.42 * smooth(0.6, 0.95, gl); // langit menjadi kelabu saat mendung
    this.c1.lerp(this.tmp.setRGB(0.20, 0.235, 0.28).multiplyScalar(terang * gw), gl * 0.95); this.c2.lerp(this.tmp.setRGB(0.36, 0.40, 0.435).multiplyScalar(terang * gw), gl * 0.93); u.aw.value = w.awan; u.gl.value = gl; u.pl.value = w.pelangi; u.kb.value = clamp((w.kabut - 3.6) / 5); this.sun.color.copy(this.cs); this.sun.intensity = lerp(a[4], b[4], t) * (1 - 0.95 * gl) * (1 - 0.18 * smooth(0.4, 0.7, w.awan)); const amb = lerp(a[5], b[5], t); this.renderer.toneMappingExposure = lerp(a[6], b[6], t) * (1.13 + 0.04 * gl); U.uLampu.value = 0;
    const day = hour > 5.4 && hour < 18.5, ph = day ? (hour - 5.4) / 13.1 : ((hour + 24 - 18.5) % 24) / 10.9, el = Math.sin(ph * Math.PI) * (day ? 1.18 : 0.9) + 0.045, az = lerp(-1.2, 1.35, ph) + (day ? 0 : 0.4);
    this.dir.set(-Math.sin(az) * Math.cos(el), Math.sin(el), -0.55 * Math.cos(az) * Math.cos(el)).normalize(); U.uNight.value = 1 - smooth(5.2, 6.3, hour) * (1 - smooth(17.7, 18.7, hour)); U.uLampu.value = Math.max(U.uNight.value, smooth(0.5, 0.85, gl) * 0.55);
    this.hemi.color.copy(this.c1).lerp(this.c2, 0.45).lerp(this.tmp.setHex(0x7088b8), U.uNight.value * 0.75).lerp(this.tmp.setHex(0xfff4e4), 0.6 * (1 - U.uNight.value)); (this.hemiW ||= new THREE.Color()).copy(this.hemi.color); this.hemi.groundColor.setHex(0x6b6a4a).multiplyScalar(0.3 + 0.7 * amb); this.hemi.intensity = (1.02 * amb + 0.3) * (1 + 0.42 * gl * (1 - U.uNight.value)) + U.uNight.value * 2.5; this.hemiD = this.hemi.intensity; this.scene.fog.density = this.fogD * 0.84 * w.kabut * (1 + 0.5 * (this.gunung || 0)) + (this.lembap || 0) * (0.00055 + 0.0011 * Math.max(1 - smooth(1.2, 3.6, Math.abs(hour - 7)), 0.8 * (1 - smooth(0.8, 2.4, Math.abs(hour - 17))))) * (1 - gl * 0.5); this.cahaya.copy(this.c2).lerp(this.tmp.setRGB(1, 1, 1), 0.25).multiplyScalar(0.8); this.scene.environmentIntensity = 0.78 * amb + 0.14;
    this.scene.fog.color.copy(this.c2).lerp(this.c1, 0.05); SUNC.value.copy(this.cs).multiplyScalar(this.sun.intensity);
    if (Math.abs(hour - this.lastEnv) > 0.35 || Math.abs(gl - this.envG) > 0.14) { this.lastEnv = hour; this.envG = gl; this.mat.uniforms.env.value = 1; const tm = this.renderer.toneMapping; this.renderer.toneMapping = THREE.NoToneMapping; const rt = this.pm.fromScene(this.envScene, 0, 0.1, 100, { size: this.kecil }); this.renderer.toneMapping = tm; this.mat.uniforms.env.value = 0; this.rt?.dispose(); this.rt = rt; this.scene.environment = rt.texture; }
  }
  // cuaca berjalan tiap langkah; warna langit diperbarui beberapa kali per detik
  // lembap 0..1: udara di kebun dan hutan lebih berkabut, paling terasa pagi dan sore, jadi barisan pohon tampak bertingkat
  langkah(dt, gunung, lembap = 0) { const w = this.cuaca; this.gunung = gunung; this.lembap = damp(this.lembap ?? lembap, lembap, 0.5, dt); w.step(dt, this.hour, gunung); { const a = U.uAwan.value, v = 5 + 16 * (w.angin ?? 0.25); a.x = (a.x + v * dt) % 47619; a.y = (a.y + v * 0.35 * dt) % 47619; a.z = clamp(w.awan); a.w = 0.62 * (1 - w.gelap) * (1 - U.uNight.value) * smooth(0.05, 0.3, w.awan); } this.tS = (this.tS || 0) - dt; const k = w.kilat; this.mat.uniforms.kl.value = k; if (this.hemiD) { const q = this.kembang; this.hemi.intensity = this.hemiD + k * 3.2 + (q ? q.k * 1.15 : 0); if (q || this.kbL) { this.hemi.color.copy(this.hemiW); if (q) this.hemi.color.lerp(this.tmp.setRGB(...q.w), Math.min(0.42, q.k * 0.5)); this.kbL = !!q; } } if (this.tS <= 0) { this.tS = 0.12; const q = w.gelap + w.awan + w.kabut + w.pelangi + this.lembap; if (Math.abs(q - (this.lq ?? 9)) > 0.002) { this.lq = q; this.set(this.hour); } } }
  follow(p, cam) { // kunci bayangan ke texel supaya tidak berkedip
    const s = this.sun; if (this.R) { const tx = (this.R * 2) / s.shadow.mapSize.x, r = (v) => Math.round(v / tx) * tx; s.target.position.set(r(p.x), p.y, r(p.z)); } else s.target.position.copy(p); s.position.copy(s.target.position).addScaledVector(this.dir, this.Dj || 130); s.target.updateMatrixWorld(); SUNV.value.copy(this.dir).negate().transformDirection(cam.matrixWorldInverse).negate();
  }
  get night() { return U.uNight.value; }
}
