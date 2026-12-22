// Langit, matahari, awan, siang-malam, pencahayaan & pantulan.
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/util.js';
import { U, SUNV, SUNC } from '../gfx/material.js';
const K = [ // jam, zenit, horizon, warna matahari, kuat matahari, ambient, exposure
  [0, 0x050a18, 0x101a2c, 0x8fa8d8, 0.35, 0.3, 1.25], [4.6, 0x0a1430, 0x2c3048, 0x8fa8d8, 0.3, 0.32, 1.2], [5.7, 0x2f4f86, 0xe8a070, 0xff9a5a, 1.1, 0.5, 1.05], [6.8, 0x3f78bd, 0xf0d2a8, 0xffcf98, 2.6, 0.75, 1.0],
  [9, 0x2c6fc2, 0xc4dcec, 0xfff0d6, 3.6, 1.0, 0.95], [13, 0x2466bd, 0xbcd8ee, 0xfff6e6, 3.9, 1.05, 0.92], [16, 0x2f6cb8, 0xdcdccb, 0xffe2b0, 3.4, 0.95, 0.96], [17.4, 0x36588f, 0xf2b070, 0xffa650, 2.4, 0.7, 1.02], [18.2, 0x24345f, 0xd06a4a, 0xff7038, 0.9, 0.45, 1.12], [19, 0x0a1228, 0x24263c, 0x8fa8d8, 0.35, 0.32, 1.2], [24, 0x050a18, 0x101a2c, 0x8fa8d8, 0.35, 0.3, 1.25]];
export class Sky {
  constructor(scene, renderer, q) {
    this.scene = scene; this.renderer = renderer; this.hour = 7.2; this.c1 = new THREE.Color(); this.c2 = new THREE.Color(); this.cs = new THREE.Color(); this.tmp = new THREE.Color(); this.dir = new THREE.Vector3(0.4, 0.7, 0.3); this.fogD = q.fog;
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { z: { value: this.c1 }, h: { value: this.c2 }, s: { value: this.cs }, d: { value: this.dir }, n: U.uNoise, t: U.uTime, nt: U.uNight, env: { value: 0 } },
      vertexShader: 'varying vec3 p; void main(){ p=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=q.xyww; }',
      fragmentShader: `varying vec3 p; uniform vec3 z,h,s,d; uniform sampler2D n; uniform float t,nt,env;
      void main(){ vec3 v=normalize(p); float y=max(v.y,0.0); vec3 c=mix(h,z,pow(smoothstep(0.0,0.75,y),0.62)); float a=max(dot(v,d),0.0);
       c+=s*(pow(a,6.0)*0.16+pow(a,60.0)*0.35)*(1.0-0.7*nt); if(env<0.5) c+=s*smoothstep(0.99955,0.9998,a)*mix(9.0,1.6,nt);
       if(v.y>0.02){ vec2 q=v.xz/(v.y+0.16); vec2 w=vec2(t*0.0016,t*0.0007); float k=texture2D(n,q*0.075+w).r*0.62+texture2D(n,q*0.21-w*1.4).g*0.27+texture2D(n,q*0.6+w).b*0.11; float m=smoothstep(0.51,0.74,k)*smoothstep(0.02,0.22,v.y);
        float k2=texture2D(n,(q+d.xz*0.35)*0.075+w).r*0.62+texture2D(n,(q+d.xz*0.35)*0.21-w*1.4).g*0.38; float sh=clamp(0.62+(k-k2)*2.6,0.25,1.1); vec3 cc=mix(h*0.82+0.06,vec3(1.0)*0.55+s*0.55,sh)*mix(1.0,0.09,nt); c=mix(c,cc,m*0.88);
        if(nt>0.4&&env<0.5){ vec3 g=floor(v*210.0); float r=fract(sin(dot(g,vec3(12.98,78.23,37.7)))*43758.5); c+=vec3(step(0.9985,r))*(1.0-m)*(nt-0.4)*1.1*r; } }
       if(v.y<0.0) c=mix(h,h*vec3(0.42,0.45,0.36),smoothstep(0.0,0.25,-v.y));
       gl_FragColor=vec4(c,1.0);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.hemi = new THREE.HemisphereLight(0xffffff, 0x5a6040, 0.6); scene.add(this.sun, this.sun.target, this.hemi);
    this.sun.castShadow = q.shadow > 0; if (q.shadow) { this.sun.shadow.mapSize.set(q.shadow, q.shadow); const c = this.sun.shadow.camera, R = q.shadowR; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 260; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; this.R = R; }
    this.pm = new THREE.PMREMGenerator(renderer); this.envScene = new THREE.Scene(); this.envDome = new THREE.Mesh(this.dome.geometry, this.mat); this.envScene.add(this.envDome); this.lastEnv = -99; scene.fog = new THREE.FogExp2(0xffffff, q.fog); this.set(this.hour);
  }
  set(hour) {
    this.hour = hour = ((hour % 24) + 24) % 24; let i = 0; while (K[i + 1][0] < hour) i++; const a = K[i], b = K[i + 1], t = (hour - a[0]) / (b[0] - a[0]), mx = (c, k) => c.setHex(a[k]).lerp(this.tmp.setHex(b[k]), t);
    mx(this.c1, 1); mx(this.c2, 2); mx(this.cs, 3); this.sun.color.copy(this.cs); this.sun.intensity = lerp(a[4], b[4], t); const amb = lerp(a[5], b[5], t); this.renderer.toneMappingExposure = lerp(a[6], b[6], t);
    const day = hour > 5.4 && hour < 18.5, ph = day ? (hour - 5.4) / 13.1 : ((hour + 24 - 18.5) % 24) / 10.9, el = Math.sin(ph * Math.PI) * (day ? 1.18 : 0.9) + 0.045, az = lerp(-1.2, 1.35, ph) + (day ? 0 : 0.4);
    this.dir.set(-Math.sin(az) * Math.cos(el), Math.sin(el), -0.55 * Math.cos(az) * Math.cos(el)).normalize(); U.uNight.value = 1 - smooth(5.2, 6.3, hour) * (1 - smooth(17.7, 18.7, hour));
    this.hemi.color.copy(this.c1).lerp(this.c2, 0.45).lerp(this.tmp.setHex(0x7088b8), U.uNight.value * 0.75); this.hemi.groundColor.setHex(0x6b6a4a).multiplyScalar(0.3 + 0.7 * amb); this.hemi.intensity = 0.8 * amb + 0.25 + U.uNight.value * 1.5; this.scene.environmentIntensity = 0.7 * amb + 0.12;
    this.scene.fog.color.copy(this.c2).lerp(this.c1, 0.12); SUNC.value.copy(this.cs).multiplyScalar(this.sun.intensity);
    if (Math.abs(hour - this.lastEnv) > 0.35) { this.lastEnv = hour; this.mat.uniforms.env.value = 1; const tm = this.renderer.toneMapping; this.renderer.toneMapping = THREE.NoToneMapping; const rt = this.pm.fromScene(this.envScene, 0, 0.1, 100); this.renderer.toneMapping = tm; this.mat.uniforms.env.value = 0; this.rt?.dispose(); this.rt = rt; this.scene.environment = rt.texture; }
  }
  follow(p, cam) { // kunci bayangan ke texel supaya tidak berkedip
    const s = this.sun; if (this.R) { const tx = (this.R * 2) / s.shadow.mapSize.x, r = (v) => Math.round(v / tx) * tx; s.target.position.set(r(p.x), p.y, r(p.z)); } else s.target.position.copy(p); s.position.copy(s.target.position).addScaledVector(this.dir, 130); s.target.updateMatrixWorld(); SUNV.value.copy(this.dir).negate().transformDirection(cam.matrixWorldInverse).negate();
  }
  get night() { return U.uNight.value; }
}
