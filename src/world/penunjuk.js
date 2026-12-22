// Penunjuk arah di jalan: pita bercahaya dengan panah besar yang mengalir di lajur pemain, dan rambu belok melayang di persimpangan.
import * as THREE from 'three';
import { nearestRoad } from './map.js';
import { U } from '../gfx/material.js';
import { clamp, smooth, wrapPi } from '../core/util.js';
const N = 150; // meter pita di depan pemain
export class Penunjuk {
  constructor(sc) {
    const g = this.g = new THREE.BufferGeometry(), P = this.P = new Float32Array(N * 6), V = this.V = new Float32Array(N * 6), I = new Uint16Array((N - 1) * 6);
    for (let i = 0; i < N - 1; i++) I.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3], i * 6);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aV', new THREE.BufferAttribute(V, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
    // aV: x = -1..1 melintang, y = meter sepanjang rute, z = setengah lebar pita
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -14, uniforms: { t: U.uTime, s0: { value: 0 }, uj: { value: 1e9 }, nt: U.uLampu }, vertexShader: 'attribute vec3 aV; varying vec3 v; void main(){ v=aV; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `varying vec3 v; uniform float t,s0,uj,nt; void main(){
        float a=abs(v.x), d=v.y-s0, w=v.z, q=(v.y+a*w*0.95-t*2.6)/3.4, f=fract(q)*3.4, fw=fwidth(v.y+a*w*0.95)+0.004, fx=fwidth(v.x)+0.004;
        float isi=smoothstep(0.55-fw,0.55+fw,f)*(1.0-smoothstep(1.75-fw,1.75+fw,f))*(1.0-smoothstep(0.80-fx,0.80+fx,a)), tepi=smoothstep(0.32-fw,0.32+fw,f)*(1.0-smoothstep(1.98-fw,1.98+fw,f))*(1.0-smoothstep(0.93-fx,0.93+fx,a));
        float jauh=smoothstep(26.0,70.0,d); isi=mix(isi,0.62*(1.0-smoothstep(0.80,0.9,a)),smoothstep(1.2,3.0,fw)); // sangat jauh: panah melebur jadi garis menyala
        float pita=(1.0-smoothstep(0.35,0.95,a))*mix(0.26,0.55,jauh);
        vec3 k=vec3(1.0,0.80,0.06), c=mix(vec3(0.05,0.045,0.02),mix(k,vec3(1.0,0.90,0.38),nt*0.35),isi/max(max(isi,tepi),0.001)); float al=max(isi,tepi*0.72); c=mix(k,c,al/max(al+pita*(1.0-al),0.001)); al=al+pita*(1.0-al);
        al*=smoothstep(1.5,5.0,d)*(1.0-smoothstep(95.0,138.0,d))*(1.0-smoothstep(uj-3.0,uj-0.5,v.y)); if(al<0.01) discard; gl_FragColor=vec4(c,al*0.96); \n#ifndef TONE_MAPPING\n gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.0),vec3(2.2));\n#endif\n}` });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 2; sc.add(this.o);
    // rambu belok
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.fillStyle = '#0d5a38'; c.strokeStyle = '#fff'; c.lineWidth = 11; c.beginPath(); c.roundRect(12, 12, 232, 232, 44); c.fill(); c.stroke();
    c.strokeStyle = c.fillStyle = '#ffd21c'; c.lineWidth = 34; c.beginPath(); c.moveTo(168, 212); c.lineTo(168, 132); c.quadraticCurveTo(168, 100, 136, 100); c.lineTo(112, 100); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(114, 46); c.lineTo(44, 100); c.lineTo(114, 154); c.closePath(); c.fill(); c.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; this.r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, toneMapped: false, fog: false, depthWrite: false })); this.r.visible = false; this.r.renderOrder = 3; sc.add(this.r);
  }
  // R: titik rute; tengah = tetap di tengah jalan (balapan)
  pasang(R, tengah) {
    this.R = R; this.i = 0; this.k = -1; this.D = null; this.o.visible = this.r.visible = false; if (!R || R.length < 2) return; const X = [], Z = [], Y = [], H = [], O = []; let sisa = 0, hw = null; const o = {};
    for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz); if (L < 1e-3) continue; const e = b.e || a.e || nearestRoad((a.x + b.x) / 2, (a.z + b.z) / 2, o).e, h = e ? e.t.hw : 2; hw = hw === null ? h : hw; const of = tengah || h < 1.5 ? 0 : h < 3 ? h * 0.32 : h > 6 ? h * 0.7 : h * 0.5; for (; sisa < L; sisa += 1) { const t = sisa / L; hw += clamp(h - hw, -0.35, 0.35); X.push(a.x + dx * t); Z.push(a.z + dz * t); O.push(of); Y.push(a.y + (b.y - a.y) * t); H.push(Math.min(1.05, hw * 0.42)); } sisa -= L; }
    const n = X.length; if (n < 4) return; const halus = (A, w) => { let q = A; for (let u = 0; u < 2; u++) { const B = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; const m = Math.min(w, i, n - 1 - i); for (let j = -m; j <= m; j++) { s += q[i + j]; c++; } B[i] = s / c; } q = B; } return q; };
    // tikungan dibulatkan dulu baru digeser ke lajur kiri, supaya garis di sisi dalam tidak melipat balik
    const cx = halus(X, 5), cz = halus(Z, 5), of = halus(O, 6), gx = new Float32Array(n), gz = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = cx[b] - cx[a], dz = cz[b] - cz[a], L = Math.hypot(dx, dz) || 1; gx[i] = cx[i] + dz / L * of[i]; gz[i] = cz[i] - dx / L * of[i]; }
    const D = this.D = { n, X: halus(gx, 2), Z: halus(gz, 2), Y: halus(Y, 2), H }; D.y = (i) => Math.atan2(D.X[Math.min(n - 1, i + 1)] - D.X[Math.max(0, i - 1)], D.Z[Math.min(n - 1, i + 1)] - D.Z[Math.max(0, i - 1)]);
    // belokan: perubahan arah besar dalam jarak pendek
    this.B = []; for (let i = 12; i < n - 12; i++) { const a = wrapPi(D.y(i + 11) - D.y(i - 11)); if (Math.abs(a) < 0.72) continue; let m = i, j = i; for (; j < n - 12; j++) { const q = Math.abs(wrapPi(D.y(j + 11) - D.y(j - 11))); if (q < 0.72) break; if (q > Math.abs(wrapPi(D.y(m + 11) - D.y(m - 11)))) m = j; } const w = i === m ? a : wrapPi(D.y(m + 11) - D.y(m - 11)), msk = D.y(Math.max(0, m - 14)); if (!tengah) this.B.push({ i: m, a: w, y: msk }); i = j + 6; }
  }
  langkah(p, cam, tampak) {
    const D = this.D; if (!D || !tampak) { this.o.visible = this.r.visible = false; return; } let b = this.i, bd = 1e9; for (let i = Math.max(0, b - 25); i < Math.min(D.n, b + 60); i++) { const d = (D.X[i] - p.x) ** 2 + (D.Z[i] - p.z) ** 2; if (d < bd) { bd = d; b = i; } } this.i = b; this.o.visible = true;
    if (b !== this.k) { this.k = b; const { P, V } = this; for (let q = 0; q < N; q++) { const i = Math.min(D.n - 1, b + q), j = Math.min(D.n - 1, i + 1), h = Math.max(0, j - 1), dx = D.X[j] - D.X[h] || 0, dz = D.Z[j] - D.Z[h] || 0, L = Math.hypot(dx, dz) || 1, w = D.H[i], y = D.Y[i] + 0.095; P.set([D.X[i] + dz / L * w, y, D.Z[i] - dx / L * w, D.X[i] - dz / L * w, y, D.Z[i] + dx / L * w], q * 6); V.set([-1, b + q, w, 1, b + q, w], q * 6); } this.g.attributes.position.needsUpdate = this.g.attributes.aV.needsUpdate = true; this.m.uniforms.uj.value = D.n; }
    { const i = Math.min(b + 1, D.n - 1), ux = D.X[i] - D.X[Math.max(0, i - 1)], uz = D.Z[i] - D.Z[Math.max(0, i - 1)], s = clamp((p.x - D.X[b]) * ux + (p.z - D.Z[b]) * uz, -1, 1); this.m.uniforms.s0.value = b + s; }
    const t = this.B.find((q) => q.i > b - 2 && q.i - b < 130), r = this.r; r.visible = !!t; if (!t) return; const d = Math.hypot(D.X[t.i] - cam.x, D.Z[t.i] - cam.z), s = clamp(d * 0.034, 1.5, 3.2) * smooth(3, 8, d) * smooth(130, 112, t.i - b); if (s < 0.05) { r.visible = false; return; } r.position.set(D.X[t.i] + Math.sin(t.y) * 2.5, D.Y[t.i] + 2.5 + s * 0.5 + 0.12 * Math.sin(U.uTime.value * 2.6), D.Z[t.i] + Math.cos(t.y) * 2.5); r.rotation.y = Math.atan2(cam.x - r.position.x, cam.z - r.position.z); r.scale.set(t.a > 0 ? s : -s, s, 1);
  }
}
