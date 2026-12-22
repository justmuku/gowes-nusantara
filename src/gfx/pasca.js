// Pengolahan gambar setelah dunia digambar; hanya pada grafis Tinggi. Bayangan sela (AO), cahaya berpendar, berkas sinar matahari, dan pinggir gambar yang meredup.
import * as THREE from 'three';
import { S } from './pantul.js';
const VS = 'varying vec2 u; void main(){ u=position.xy*0.5+0.5; gl_Position=vec4(position.xy,0.0,1.0); }';
export class Pasca {
  // sesudah bingkai pertama: semua sasaran gambar dan shader benar-benar diterima GPU ini? Kalau tidak, dunia digambar langsung tanpa efek
  sah() { const r = this.r, g = r.getContext(); let ok = true; for (const m of [this.mT, this.mN, this.mO, this.mB, this.mC, this.mS, this.mA]) { const p = r.properties.get(m).currentProgram?.program; if (p && !g.getProgramParameter(p, g.LINK_STATUS)) ok = false; } for (const t of [this.A, this.K[0], this.O[0], this.G, this.S]) { r.setRenderTarget(t); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) ok = false; } r.setRenderTarget(null); if (!ok) S.uSk.value = 0; return ok; }
  static bisa(r) { const g = r.getContext(); return !!g.getExtension('EXT_color_buffer_float') && g.getParameter(g.MAX_SAMPLES) >= 4; }
  constructor(r) {
    this.r = r; this.w = this.h = 0; const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
    this.A = rt({ depthBuffer: true, samples: 4 }); this.A.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.A.depthTexture.minFilter = this.A.depthTexture.magFilter = THREE.NearestFilter;
    this.K = Array.from({ length: 5 }, () => rt()); const r8 = { format: THREE.RGFormat, type: THREE.UnsignedByteType }; this.O = [rt(r8), rt(r8)]; this.G = rt(); this.S = rt({ format: THREE.RGBAFormat, type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }); S.uSs.value = this.S.texture; S.uSk.value = 0;
    this.cam = new THREE.Camera(); this.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.sc.add(this.q);
    const bh = (f, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...o }), V2 = () => ({ value: new THREE.Vector2() }), t = () => ({ value: null });
    // turun: 4 contoh menyilang; tingkat pertama menyaring bagian yang sangat terang saja
    this.mT = bh('uniform sampler2D a; uniform vec2 p; uniform float s; vec3 t(vec2 o){ return min(texture2D(a,u+o*p).rgb,vec3(24.0)); } void main(){ vec3 c=t(vec2(-1.0,-1.0))+t(vec2(1.0,-1.0))+t(vec2(-1.0,1.0))+t(vec2(1.0,1.0)); c*=0.25; if(s>0.0){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(s,s*2.2,l); } gl_FragColor=vec4(c,1.0); }', { a: t(), p: V2(), s: { value: 0 } });
    this.mN = bh('uniform sampler2D a; uniform vec2 p; void main(){ vec3 c=texture2D(a,u).rgb*2.0; c+=(texture2D(a,u+p).rgb+texture2D(a,u-p).rgb+texture2D(a,u+vec2(p.x,-p.y)).rgb+texture2D(a,u+vec2(-p.x,p.y)).rgb)*1.5; gl_FragColor=vec4(c*0.125,1.0); }', { a: t(), p: V2() }, { transparent: true, blending: THREE.AdditiveBlending });
    // AO: letak titik dibangun ulang dari kedalaman, sembilan contoh, berputar dalam pola 4x4 yang habis dirata-rata oleh perata segitiga; hasil kedua = jarak untuk perata
    this.mO = bh(`uniform highp sampler2D d; uniform mat4 iP; uniform vec2 p; uniform float f; vec3 P(vec2 q){ float z=texture2D(d,q).r; vec4 v=iP*vec4(vec3(q,z)*2.0-1.0,1.0); return v.xyz/v.w; }
     void main(){ vec3 c=P(u); float z=-c.z; if(z>70.0){ gl_FragColor=vec4(1.0,1.0,0.0,1.0); return; } vec3 x1=P(u+vec2(p.x,0.0))-c, x2=c-P(u-vec2(p.x,0.0)), y1=P(u+vec2(0.0,p.y))-c, y2=c-P(u-vec2(0.0,p.y)); vec3 n=normalize(cross(abs(x1.z)<abs(x2.z)?x1:x2,abs(y1.z)<abs(y2.z)?y1:y2));
      float R=0.75, a=(floor(mod(gl_FragCoord.x,4.0))+4.0*floor(mod(gl_FragCoord.y,4.0)))*0.3927, rp=min(R*f/z,min(0.09/p.y,60.0)), Re=rp*z/f, m=Re/R, s=0.0; // Re: jangkauan nyata; di dekat kamera mengecil bersama jari-jari di layar supaya tidak pekat for(int i=0;i<9;i++){ float k=(float(i)+0.5)/9.0, t=a+float(i)*2.4; vec3 v=P(u+vec2(cos(t),sin(t))*p*(1.5+rp*k))-c; float vv=dot(v,v), vn=dot(v,n)-0.012*m-0.0022*z; s+=m*max(vn,0.0)/(vv+0.02*m*m)*max(1.0-vv/(Re*Re),0.0); }
      gl_FragColor=vec4(mix(clamp(1.0-s*0.17,0.0,1.0),1.0,smoothstep(38.0,70.0,z)),z/70.0,0.0,1.0); }`, { d: t(), iP: { value: new THREE.Matrix4() }, p: V2(), f: { value: 1 } });
    this.mB = bh('uniform sampler2D a; uniform vec2 p; void main(){ vec2 c=texture2D(a,u).rg; float s=c.r, w=1.0; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 q=texture2D(a,u+p*float(i)).rg; float k=max(0.0,1.0-abs(q.g-c.g)*90.0)*(1.0-abs(float(i))*0.25); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.0,1.0); }', { a: t(), p: V2() });
    // salinan setengah ukuran untuk pantulan di bingkai berikutnya: warna + jarak dari kamera
    this.mC = bh('uniform sampler2D a; uniform highp sampler2D d; uniform vec2 zz; void main(){ float z=texture2D(d,u).r*2.0-1.0; gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(30.0)),min(zz.x/(z+zz.y),30000.0)); }', { a: t(), d: t(), zz: V2() });
    // berkas sinar: langit terang di sekitar matahari ditarik menjauh dari pusatnya
    this.mS = bh('uniform sampler2D a; uniform highp sampler2D d; uniform vec2 s; void main(){ vec2 g=(s-u)*(1.0/18.0)*0.85, q=u; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); q+=g*j; vec3 c=vec3(0.0); float w=1.0; for(int i=0;i<18;i++){ c+=min(texture2D(a,q).rgb,vec3(3.0))*step(0.99999,texture2D(d,q).r)*w; w*=0.93; q+=g; } gl_FragColor=vec4(c/18.0,1.0); }', { a: t(), d: t(), s: V2() });
    this.mA = bh(`uniform sampler2D a,b,o,g; uniform float kb,ks; uniform vec3 cs; uniform vec2 r;
     #include <common>
     #include <tonemapping_pars_fragment>
     void main(){ vec3 c=texture2D(a,u).rgb; float l=dot(c,vec3(0.3,0.6,0.1)); float ao=texture2D(o,u).r; c*=mix(ao,1.0,0.35*smoothstep(0.5,2.0,l)); c+=texture2D(b,u).rgb*kb; if(ks>0.001) c+=texture2D(g,u).rgb*cs*ks; vec2 q=(u-0.5)*vec2(1.0,0.86); c*=1.0-0.30*smoothstep(0.14,0.68,dot(q,q)*1.35);
      c=CustomToneMapping(c); c=sRGBTransferOETF(vec4(c,1.0)).rgb; c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`, { a: t(), b: t(), o: t(), g: t(), kb: { value: 0.5 }, ks: { value: 0 }, cs: { value: new THREE.Color() }, r: V2(), toneMappingExposure: { value: 1 } });
    this.v = new THREE.Vector3(); this.v4 = new THREE.Vector4();
  }
  ukur() { const s = this.r.getDrawingBufferSize(_s), w = s.x, h = s.y; if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.A.setSize(w, h); let a = w, b = h; for (const k of this.K) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); k.setSize(a, b); } for (const o of this.O) o.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.G.setSize(Math.ceil(w / 4), Math.ceil(h / 4)); this.S.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); S.uSk.value = 0; }
  jalankan(m, ke) { this.q.material = m; this.r.setRenderTarget(ke); this.r.render(this.sc, this.cam); }
  gambar(sc, cam, sky, ke = null, pantul = true) {
    const r = this.r, g = r.shadowMap.autoUpdate; this.ukur(); const nt = sky.night; r.setRenderTarget(this.A); r.render(sc, cam); this.info = { calls: r.info.render.calls, tri: r.info.render.triangles }; r.shadowMap.autoUpdate = false; const ac = r.autoClear; r.autoClear = false;
    const pakai = (m, o) => { for (const k in o) { const u = m.uniforms[k]; u.value?.set && Array.isArray(o[k]) ? u.value.set(...o[k]) : (u.value = o[k]); } return m; }, w2 = this.O[0].width, h2 = this.O[0].height;
    this.jalankan(pakai(this.mO, { d: this.A.depthTexture, iP: cam.projectionMatrixInverse, p: [1 / w2, 1 / h2], f: cam.projectionMatrix.elements[5] * h2 * 0.5 }), this.O[0]); this.jalankan(pakai(this.mB, { a: this.O[0].texture, p: [1 / w2, 0] }), this.O[1]); this.jalankan(pakai(this.mB, { a: this.O[1].texture, p: [0, 1 / h2] }), this.O[0]);
    // kedalaman layar -> jarak: w = P23/(z+P22) untuk proyeksi perspektif
    if (pantul) { const e = cam.projectionMatrix.elements; this.jalankan(pakai(this.mC, { a: this.A.texture, d: this.A.depthTexture, zz: [e[14], e[10]] }), this.S); S.uSp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); S.uSk.value = 1; } else S.uSk.value = 0;
    let s = this.A; this.K.forEach((k, i) => { this.jalankan(pakai(this.mT, { a: s.texture, p: [1 / s.width, 1 / s.height], s: i ? 0 : 1.1 - 0.1 * nt }), k); s = k; });
    for (let i = this.K.length - 2; i >= 0; i--) { const a = this.K[i + 1]; this.jalankan(pakai(this.mN, { a: a.texture, p: [1 / a.width, 1 / a.height] }), this.K[i]); }
    // matahari di dalam pandangan?
    const v = this.v.copy(sky.dir).multiplyScalar(1000).add(cam.position), dp = v.clone().sub(cam.position).applyQuaternion(_q.copy(cam.quaternion).invert()).z; v.project(cam); let ks = 0; if (dp < 0 && nt < 0.5) { const m = Math.max(Math.abs(v.x), Math.abs(v.y)); ks = Math.max(0, 1 - Math.max(0, m - 0.7) / 0.9) * (1 - sky.cuaca.gelap) * (1 - nt * 2) * (sky.dir.y < 0.75 ? 1 : Math.max(0, 1 - (sky.dir.y - 0.75) * 5)); }
    if (ks > 0.01) this.jalankan(pakai(this.mS, { a: this.A.texture, d: this.A.depthTexture, s: [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5] }), this.G);
    pakai(this.mA, { a: this.A.texture, b: this.K[0].texture, o: this.O[0].texture, g: this.G.texture, kb: 0.085 + 0.02 * nt, ks: ks * 0.34, toneMappingExposure: r.toneMappingExposure }); this.mA.uniforms.cs.value.copy(sky.cs).lerp(_w, 0.35); this.jalankan(this.mA, ke); r.setRenderTarget(null); r.autoClear = ac; r.shadowMap.autoUpdate = g;
  }
}
const _s = new THREE.Vector2(), _q = new THREE.Quaternion(), _w = new THREE.Color(1, 1, 1);
