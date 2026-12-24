// Kembang api: tiap bintang cukup dikirim sekali ke kartu grafis (tempat lahir, arah, umur); gerak, redup, dan ekornya dihitung di shader.
import * as THREE from 'three';
const PI2 = Math.PI * 2, R = Math.random, C = new THREE.Color();
const WARNA = [0xff3b30, 0xffc531, 0x37d67a, 0x3aa0ff, 0xb45cff, 0xff5fa8, 0xffffff, 0xff8a2a, 0x3ff0e0], EMAS = 0xffb347;
const lin = (h, k) => { C.set(h); return [C.r * k, C.g * k, C.b * k]; }, acak = () => WARNA[Math.floor(R() * WARNA.length)];
// tiap bintang satu pita: kepala di tempatnya sekarang, ekor di tempatnya beberapa saat lalu. d = umur ekor, setengah lebar (m), berat, kelip (<0: bulatan cahaya)
const VS = `uniform float T,h,asp; attribute vec4 a,v,c,d; attribute vec2 s; varying vec3 w; varying vec2 q; varying float bl;
vec3 letak(float t){ float k=c.w, e=(1.0-exp(-k*t))/k; vec3 p=a.xyz+v.xyz*e; p.y-=d.z*(t-e)/k; return p; }
void main(){ float t=T-a.w; bl=d.w<0.0?1.0:0.0; q=s; if(t<=0.0||t>=v.w+d.x){ gl_Position=vec4(2.0,2.0,2.0,1.0); w=vec3(0.0); return; }
 float u=clamp(t/v.w,0.0,1.0), f=pow(1.0-min(t/(v.w+d.x),1.0),1.15); if(d.w>0.0) f*=mix(1.0,step(0.5,fract(t*d.w+fract(d.w*7.31)))*1.9,smoothstep(0.25,0.5,u));
 vec3 k=mix(vec3(max(c.r,max(c.g,c.b)))*vec3(1.0,0.93,0.8),c.rgb,smoothstep(0.02,0.3,t)); mat4 M=projectionMatrix*viewMatrix; float tt=clamp(t-s.x*d.x,0.0,v.w); vec4 p=M*vec4(letak(tt),1.0); float px=d.y*h/max(p.w,1.0), l; if(bl<0.5) px=min(px*0.72,h*0.0034);
 if(bl>0.5){ px=min(px,240.0); p.xy+=vec2(s.y*asp,1.0-2.0*s.x)*px/h*p.w*projectionMatrix[1][1]; w=k*f; }
 else { vec4 r=M*vec4(letak(max(tt-0.03,0.0)),1.0), z=M*vec4(letak(tt+0.03),1.0); vec2 g=z.xy/max(z.w,0.1)-r.xy/max(r.w,0.1); g.x/=asp; l=length(g); g=l>1e-6?g/l:vec2(0.0,1.0); float b=max(px,0.8)*(1.0-0.62*s.x); vec2 o=vec2(-g.y,g.x)*s.y*b; if(s.x<0.01) o+=g*b; o.x*=asp; p.xy+=o/h*p.w*projectionMatrix[1][1]; w=k*f*pow(1.0-0.94*s.x,1.6)*min(1.0,px*0.8+0.2); }
 gl_Position=p; }`;
const FS = `varying vec3 w; varying vec2 q; varying float bl; void main(){ float m; if(bl>0.5){ vec2 e=vec2(q.y,1.0-2.0*q.x); float r=dot(e,e); m=max(0.0,exp(-3.6*r)-0.0273); } else { m=1.0-q.y*q.y; } gl_FragColor=vec4(w*m,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class KembangApi {
  // s: bintang per letusan, e: ruas pita ekor, n: letusan yang bisa hidup bersamaan; mengikuti mutu grafis
  constructor(sc, q) {
    const [s, e, n] = q.pasca > 1 ? [230, 8, 16] : q.pasca ? [180, 7, 14] : q.shadow ? [135, 5, 13] : q.view > 500 ? [96, 4, 11] : [64, 3, 10]; this.s = s; this.terang = q.pasca ? 2.4 : 1.5; const N = (this.N = Math.round(s * n * 1.1)), g = (this.g = new THREE.InstancedBufferGeometry()), P = [], I = [];
    for (let i = 0; i <= e; i++) { P.push(i / e, -1, i / e, 1); if (i < e) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('s', new THREE.Float32BufferAttribute(P, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((e + 1) * 6), 3)); g.setIndex(I); g.instanceCount = N;
    this.A = {}; for (const k of 'avcd') { const at = (this.A[k] = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4)); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); } for (let i = 0; i < N; i++) this.A.a.array[i * 4 + 3] = -1e6;
    this.m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { T: { value: 0 }, h: { value: 600 }, asp: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); this.p = new THREE.Mesh(g, this.m); this.p.frustumCulled = false; this.p.renderOrder = 6; this.p.visible = false; sc.add(this.p);
    this.T = 0; this.i = 0; this.akhir = 0; this.Q = []; this.dor = null; this.naik = null; this.sinar = [0, 0, 0]; this.k = 0;
  }
  buang() { this.p.removeFromParent(); this.g.dispose(); this.m.dispose(); }
  // w = [r,g,b]; o: umur, besar, redam, berat, ekor (detik), kelip (kali per detik; -1 = bulatan cahaya)
  bintang(x, y, z, vx, vy, vz, w, t0, o) { const { a, v, c, d } = this.A, i = this.i * 4; this.i = (this.i + 1) % this.N; a.array.set([x, y, z, t0], i); v.array.set([vx, vy, vz, o.umur], i); c.array.set([w[0], w[1], w[2], o.redam], i); d.array.set([o.ekor || 0.001, o.besar, o.berat, o.kelip || 0], i); this.akhir = Math.max(this.akhir, t0 + o.umur + (o.ekor || 0)); this.kotor = 1; }
  // roket meluncur dari tanah lalu meletus. o: jenis, h (tinggi), r (jari-jari), w, w2
  roket(x, y, z, o = {}) {
    const h = o.h || 95 + R() * 55, t = 1.15 + h / 210, dx = (R() - 0.5) * 16, dz = (R() - 0.5) * 16; this.bintang(x, y, z, dx / t, (h + 4.5 * t * t) / t * 1.045, dz / t, lin(EMAS, 1.5 * this.terang), this.T, { umur: t + 0.12, besar: 0.2, redam: 0.05, berat: 9, ekor: 0.5 });
    this.Q.push({ t: this.T + t, x: x + dx, y: y + h, z: z + dz, o }); this.naik?.(x, y, z);
  }
  letus(q) {
    const { x, y, z, o } = q, T = this.T, k = this.terang, J = o.jenis || ['bola', 'bola', 'krisan', 'krisan', 'willow', 'cincin', 'kelip', 'palem', 'hati'][Math.floor(R() * 9)], w = lin(o.w ?? acak(), 1.7 * k), w2 = lin(o.w2 ?? acak(), 1.7 * k), rr = o.r || 42 + R() * 22, S = Math.round(this.s * (o.kuat || 1)); let sinar = w;
    const bola = (i, n) => { const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + 0.3 * R(), s = Math.sqrt(1 - u * u); return [Math.cos(a) * s, u, Math.sin(a) * s]; };
    if (J === 'bola') for (let i = 0; i < S; i++) { const dl = i % 3 === 0, d = bola(i, S), v = rr * 1.7 * (dl ? 0.52 : 0.93 + 0.1 * R()); this.bintang(x, y, z, d[0] * v, d[1] * v, d[2] * v, dl ? w2 : w, T, { umur: 1.9 + 0.7 * R(), besar: 0.46, redam: 1.7, berat: 4.2, ekor: 0.2 }); }
    else if (J === 'krisan') for (let i = 0; i < S; i++) { const d = bola(i, S), v = rr * 1.45 * (0.86 + 0.16 * R()); this.bintang(x, y, z, d[0] * v, d[1] * v, d[2] * v, i % 4 ? w : lin(0xffffff, 1.6 * k), T, { umur: 2.3 + 0.8 * R(), besar: 0.4, redam: 1.35, berat: 4.6, ekor: 0.62, kelip: i % 4 ? 0 : 7 + 3 * R() }); }
    else if (J === 'willow') { sinar = lin(EMAS, 1.6 * k); for (let i = 0; i < S; i++) { const d = bola(i, S), v = rr * 1.3 * (0.72 + 0.3 * R()); this.bintang(x, y, z, d[0] * v, d[1] * v + 6, d[2] * v, lin(i % 5 ? EMAS : 0xfff0c0, 1.5 * k), T, { umur: 3.6 + 1.2 * R(), besar: 0.34, redam: 1.15, berat: 8.2, ekor: 1.15, kelip: i % 5 ? 0 : 9 }); } }
    else if (J === 'cincin') { const n = new THREE.Vector3(R() - 0.5, R() * 1.6 + 0.2, R() - 0.5).normalize(), a = new THREE.Vector3(1, 0, 0).cross(n).normalize(), b = n.clone().cross(a), m = Math.round(S * 0.6); for (let i = 0; i < m; i++) { const u = i / m * PI2, v = rr * 1.75, c = Math.cos(u) * v, s = Math.sin(u) * v; this.bintang(x, y, z, a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s, w, T, { umur: 2.1 + 0.3 * R(), besar: 0.52, redam: 1.7, berat: 3.8, ekor: 0.2 }); } for (let i = 0; i < S - m; i++) { const d = bola(i, S - m), v = rr * 0.8; this.bintang(x, y, z, d[0] * v, d[1] * v, d[2] * v, w2, T, { umur: 1.8 + 0.5 * R(), besar: 0.44, redam: 1.7, berat: 3.8, ekor: 0.18 }); } }
    else if (J === 'kelip') { sinar = lin(0xffffff, 1.6 * k); for (let i = 0; i < S; i++) { const d = bola(i, S), v = rr * 1.35 * (0.35 + 0.7 * R()); this.bintang(x, y, z, d[0] * v, d[1] * v, d[2] * v, lin(i % 3 ? 0xffffff : 0xffd98a, 1.9 * k), T, { umur: 2.6 + 1.1 * R(), besar: 0.5, redam: 1.5, berat: 4.4, ekor: 0.05, kelip: 5 + 6 * R() }); } }
    else if (J === 'palem') { const m = 11; for (let i = 0; i < S; i++) { const j = i % m, d = bola(j, m), v = rr * 1.5 * (0.55 + 0.5 * Math.floor(i / m) / (S / m)), g = 1.6; this.bintang(x, y, z, d[0] * v + (R() - 0.5) * g, Math.abs(d[1]) * v * 0.9 + 5 + (R() - 0.5) * g, d[2] * v + (R() - 0.5) * g, lin(EMAS, 1.7 * k), T, { umur: 2.7 + 0.7 * R(), besar: 0.5, redam: 1.3, berat: 6.4, ekor: 0.75 }); } sinar = lin(EMAS, 1.6 * k); }
    else { const a = Math.atan2(x - (this.mx ?? 0), z - (this.mz ?? 0)), cx = Math.cos(a), cz = -Math.sin(a), m = lin(0xff4a6e, 1.9 * k); for (let i = 0; i < S; i++) { const u = i / S * PI2, X = 16 * Math.sin(u) ** 3 / 16, Y = (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u) + 2.5) / 16, v = rr * 1.75; this.bintang(x, y, z, cx * X * v, Y * v, cz * X * v, m, T, { umur: 2.2 + 0.3 * R(), besar: 0.56, redam: 1.7, berat: 3.4, ekor: 0.16 }); } sinar = m; }
    this.bintang(x, y, z, 0, 0, 0, sinar.map((q) => q * 0.55 + 0.25 * k), T, { umur: 0.3, besar: 24, redam: 1, berat: 0, kelip: -1 }); this.bintang(x, y, z, 0, -1, 0, sinar.map((q) => q * 0.05 + 0.01 * k), T, { umur: 2.4, besar: rr * 1.7, redam: 0.5, berat: 0, kelip: -1 }); this.k = Math.min(1.3, this.k * 0.5 + (o.kuat || 1) * 0.9); const s = Math.max(...sinar) || 1; this.sinar = sinar.map((q) => q / s); this.dor?.(x, y, z, J, o.kuat || 1);
  }
  // air mancur bunga api di tanah selama d detik
  mancur(x, y, z, d = 3, w = EMAS) { const n = Math.round(this.s * 0.9 * d / 3); for (let i = 0; i < n; i++) { const a = R() * PI2, s = 1.5 * R(); this.bintang(x, y, z, Math.cos(a) * s, 7.5 + 3.5 * R(), Math.sin(a) * s, lin(R() < 0.25 ? 0xffffff : w, 1.2 * this.terang), this.T + R() * d, { umur: 0.9 + 0.6 * R(), besar: 0.028, redam: 0.5, berat: 9, ekor: 0.11 }); } }
  get hidup() { return this.T < this.akhir + 0.2 || this.Q.length > 0; }
  step(dt) { this.T += dt; this.k *= Math.exp(-dt * 2.6); for (let i = this.Q.length - 1; i >= 0; i--) if (this.Q[i].t <= this.T) this.letus(this.Q.splice(i, 1)[0]); }
  gambar(cam, H) {
    this.p.visible = this.hidup; if (!this.p.visible) { if (this.T > 600) { this.T = 0; this.akhir = 0; this.i = 0; const a = this.A.a.array; for (let i = 3; i < a.length; i += 4) a[i] = -1e6; this.kotor = 1; } return; } this.m.uniforms.T.value = this.T; const e = cam.projectionMatrix.elements; this.m.uniforms.h.value = H * e[5] / 2; this.m.uniforms.asp.value = e[0] / e[5];
    if (this.kotor) { this.kotor = 0; for (const k of 'avcd') this.A[k].needsUpdate = true; }
  }
}
