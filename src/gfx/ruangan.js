// Cahaya di dalam rumah. Satu ruangan aktif (rumah pemain yang terdekat, atau ruang di penata perabot): cahaya langit masuk lewat jendela & pintu,
// berkas matahari jatuh di lantai, lampu plafon & lampu berdiri di malam hari, sudut ruangan dan kaki perabot lebih gelap, permukaan licin memantulkan jendela.
import * as THREE from 'three';
const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4()), N = 96;
export const RG = { uRa: { value: new THREE.Vector4() }, uRb: { value: new THREE.Vector4(1, 0, 3, 0) }, uRc: { value: new THREE.Vector4() }, uRj: { value: v4(5) }, uRn: { value: v4(5) }, uRl: { value: v4(4) }, uRk: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) }, uRs: { value: new THREE.Vector3() }, uRo: { value: new THREE.Vector3() }, uRd: { value: new THREE.Vector3(0, 1, 0) }, uRe: { value: new THREE.Vector3() }, uRw: { value: new THREE.Vector3() }, uRf: { value: new THREE.Vector3() }, uRm: { value: null } };
export const RG_FN = `uniform vec4 uRa,uRb,uRc,uRj[5],uRn[5],uRl[4]; uniform vec3 uRk[4],uRs,uRo,uRd,uRe,uRw,uRf; uniform sampler2D uRm; float rgD=0.0;
float rgk(float d){ return 1.0/(1.0+d*d*20.0); }
// cahaya jendela + lampu di titik p dengan arah permukaan n
vec3 rgE(vec3 p,vec3 n){ vec3 s=vec3(0.0); for(int i=0;i<5;i++){ vec3 l=uRj[i].xyz-p; float d2=dot(l,l), a=uRj[i].w*uRn[i].z; l*=inversesqrt(max(d2,1e-4)); float cw=max(-(l.x*uRn[i].x+l.z*uRn[i].y),0.0); s+=uRs*(a*cw*max(dot(n,l)*0.82+0.18,0.0)/(3.14*d2+a)); }
  for(int i=0;i<4;i++){ if(uRl[i].w<=0.0) continue; vec3 l=uRl[i].xyz-p; float d2=dot(l,l); l*=inversesqrt(max(d2,1e-4)); s+=uRk[i]*(uRl[i].w*max(dot(n,l)*0.85+0.15,0.0)/(d2+0.55)); } return s; }
// berkas matahari lewat lubang, terpotong kusen dan atap teras
float rgM(vec3 p){ float m=0.0; for(int i=0;i<5;i++){ vec3 w=vec3(uRn[i].x,0.0,uRn[i].y); float sw=dot(uRd,w); if(sw>-0.02) continue; float t=dot(uRj[i].xyz-p,w)/sw; if(t<0.0) continue; vec3 q=p+uRd*t; vec2 e=0.5*vec2(uRj[i].w,uRn[i].z); float u=dot(q-uRj[i].xyz,vec3(-w.z,0.0,w.x)), v=q.y-uRj[i].y, b=0.012+0.012*t, k=smoothstep(e.x,e.x-b,abs(u))*smoothstep(e.y,e.y-b,abs(v)); if(k<=0.0) continue;
  if(uRn[i].w>0.5){ float pw=uRj[i].w/uRn[i].w, f=abs(fract(u/pw+0.5*uRn[i].w)-0.5)*pw; k*=1.0-smoothstep(pw*0.5-0.055-b,pw*0.5-0.055,f); k*=smoothstep(0.03,0.03+b,abs(v-(e.y-0.39))); }
  float te=(abs(w.z)>0.5?2.2:0.46)/max(-sw,0.05); k*=1.0-smoothstep(-0.05,0.05,q.y+uRd.y*te-(abs(w.z)>0.5?2.3:uRb.z-0.05)); m=max(m,k); } return m; }`;
// dipasang setelah semua cahaya biasa dihitung
export const RG_KODE = `if(uRa.w>0.5){ vec3 q=vCw-uRa.xyz, p=vec3(uRb.x*q.x-uRb.y*q.z,q.y,uRb.y*q.x+uRb.x*q.z); if(abs(p.x)<uRc.x+0.14&&p.z>uRc.y-0.14&&p.z<uRc.z+0.14&&p.y>-0.05&&p.y<uRb.z+0.02){
  vec3 nw=inverseTransformDirection(normal,viewMatrix), n=vec3(uRb.x*nw.x-uRb.y*nw.z,nw.y,uRb.y*nw.x+uRb.x*nw.z), lr=vec3(max(abs(p.x)-uRc.x,0.0)*-sign(p.x),0.0,max(uRc.y-p.z,0.0)-max(p.z-uRc.z,0.0)); float ll=length(lr);
  if(ll<0.012||dot(n,lr)>ll*0.5){ rgD=1.0;
  vec4 d=max(vec4(p.x+uRc.x,uRc.x-p.x,p.z-uRc.y,uRc.z-p.z),0.0); float ao=(1.0-0.30*rgk(d.x)*(1.0-max(n.x,0.0)))*(1.0-0.30*rgk(d.y)*(1.0-max(-n.x,0.0)))*(1.0-0.30*rgk(d.z)*(1.0-max(n.z,0.0)))*(1.0-0.30*rgk(d.w)*(1.0-max(-n.z,0.0)))*(1.0-0.26*rgk(max(p.y,0.0))*(1.0-max(n.y,0.0)))*(1.0-0.30*rgk(max(uRb.z-p.y,0.0))*(1.0-max(-n.y,0.0)));
  vec2 kt=texture2D(uRm,vec2(p.x/13.0+0.5,p.z/13.0+0.62)).rg; float lt=step(p.y,0.045)*step(0.6,n.y), dw=min(min(d.x,d.y),min(d.z,d.w)), wl=step(dw,0.03)*(1.0-smoothstep(kt.g*1.6,kt.g*2.5+0.25,p.y))*0.75; float kk=1.0-kt.r*max(lt,wl);
  vec3 e0=uRo*mix(mix(uRf*1.5,uRw,0.45),vec3(1.0),clamp(n.y*0.5+0.62,0.0,1.0)), E=(rgE(p,n)+e0)*ao*mix(1.0,kk,0.85); float ns=dot(n,uRd); if(uRe.r>0.001&&ns>0.0) E+=uRe*ns*rgM(p);
  reflectedLight.indirectDiffuse=diffuseColor.rgb*E; reflectedLight.directDiffuse=vec3(0.0); reflectedLight.directSpecular=vec3(0.0);
  #ifdef STANDARD
  { vec3 v0=normalize(cameraPosition-vCw), V=vec3(uRb.x*v0.x-uRb.y*v0.z,v0.y,uRb.y*v0.x+uRb.x*v0.z), R=reflect(-V,n), R1=R+vec3(lessThan(abs(R),vec3(1e-4)))*2e-4; float ro=clamp(roughnessFactor,0.04,1.0);
    vec3 tt=(mix(vec3(-uRc.x,0.0,uRc.y),vec3(uRc.x,uRb.z,uRc.z),step(vec3(0.0),R1))-p)/R1; float t=max(min(tt.x,min(tt.y,tt.z)),0.0); vec3 h=p+R1*t, hn=t>=tt.y-1e-4?vec3(0.0,-sign(R1.y),0.0):t>=tt.x-1e-4?vec3(-sign(R1.x),0.0,0.0):vec3(0.0,0.0,-sign(R1.z)); vec3 al=abs(hn.y)>0.5?(hn.y>0.0?uRf:vec3(0.86)):uRw, L=al*(uRo*1.15);
    if(ro<0.62){ L=al*(rgE(h+hn*0.05,hn)+uRo); float b=0.02+ro*ro*1.1*min(t,3.0); for(int i=0;i<5;i++){ vec3 w=vec3(uRn[i].x,0.0,uRn[i].y); if(dot(w,hn)<0.9) continue; vec2 e=0.5*vec2(uRj[i].w,uRn[i].z); vec3 g=h-uRj[i].xyz; float k=smoothstep(e.x+b,e.x-b,abs(dot(g,vec3(-w.z,0.0,w.x))))*smoothstep(e.y+b,e.y-b,abs(g.y))*min(1.0,(e.x*e.y)/(b*b)); L=mix(L,uRs*0.5,k); }
      for(int i=0;i<4;i++){ if(uRl[i].w<=0.0) continue; vec3 g=uRl[i].xyz-p; float s=max(dot(g,R),0.0), r2=dot(g-R*s,g-R*s), br=0.09+ro*ro*s*0.9; L+=uRk[i]*(uRl[i].w*0.028/(br*br))*exp(-r2/(br*br)); } }
    float nv=clamp(dot(n,V),0.0,1.0); vec4 r=ro*vec4(-1.0,-0.0275,-0.572,0.022)+vec4(1.0,0.0425,1.04,-0.04); float a4=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y; vec2 ab=vec2(-1.04,1.04)*a4+r.zw; reflectedLight.indirectSpecular=(mix(vec3(0.04),diffuseColor.rgb,metalnessFactor)*ab.x+ab.y)*L*ao; reflectedLight.indirectDiffuse*=1.0-metalnessFactor; }
  #endif
} } }`;
const px = new Uint8Array(N * N * 2); export const peta = () => { if (!RG.uRm.value) { const t = new THREE.DataTexture(px, N, N, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; RG.uRm.value = t; } return RG.uRm.value; };
// bayangan di bawah & di sekitar perabot. T = [{ x, z, hw, hd, k: kuat, h: tinggi }]
export function bayang(T) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N - 0.5) * 13, z = ((j + 0.5) / N - 0.62) * 13; let m = 0, h = 0; for (const t of T) { const a = Math.abs(x - t.x) - t.hw, b = Math.abs(z - t.z) - t.hd, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0), q = Math.min(1, Math.max(0, (0.3 - d) / 0.42)), k = t.k * q * q * (3 - 2 * q); if (k > m) { m = k; h = t.h; } } px[(j * N + i) * 2] = m * 255; px[(j * N + i) * 2 + 1] = Math.min(1, h / 2.5) * 255; } peta().needsUpdate = true; }
const LANTAI = { tegel: [0.52, 0.47, 0.38], parket: [0.34, 0.2, 0.1] }, HANGAT = [1, 0.74, 0.44], w1 = new THREE.Color();
// o: { x, y, z, yaw, tembok, lantai, sisi: [x, z0, z1, tinggi], lubang: bukaan(R), langit: warna, matahari: warna, arah: arah matahari (dunia), malam: 0-1, lampu: [[x, y, z, kuat, warna?]] }
export function cahayaRuang(o) {
  if (!o) { RG.uRa.value.w = 0; return; } const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = o.arah; RG.uRa.value.set(o.x, o.y, o.z, 1); RG.uRb.value.set(c, s, o.sisi[3], o.malam); RG.uRc.value.set(o.sisi[0], o.sisi[1], o.sisi[2], 0);
  const d = RG.uRd.value.set(c * a.x - s * a.z, a.y, s * a.x + c * a.z); let luas = 0, masuk = 0; o.lubang.forEach((q, i) => { RG.uRj.value[i].set(...q.c, q.w); RG.uRn.value[i].set(q.n[0], q.n[1], q.h, q.k); luas += q.w * q.h; masuk += q.w * q.h * Math.max(0, -(q.n[0] * d.x + q.n[1] * d.z)) * (a.y < 0.75 ? 1 : 0.3); });
  RG.uRs.value.set(o.langit.r, o.langit.g, o.langit.b); RG.uRe.value.set(o.matahari.r, o.matahari.g, o.matahari.b); w1.set(o.tembok); RG.uRw.value.set(w1.r * 0.86, w1.g * 0.86, w1.b * 0.86); RG.uRf.value.set(...(LANTAI[o.lantai] || LANTAI.parket));
  // pantulan bolak-balik di dalam ruangan: makin besar jendela & lampunya, makin terang rata
  const A = 2 * (o.sisi[0] * 2 * (o.sisi[2] - o.sisi[1]) + (o.sisi[0] * 2 + o.sisi[2] - o.sisi[1]) * o.sisi[3]), k = luas / A * 2.1, m = masuk / A * 0.95, O = RG.uRo.value.set(o.langit.r * k + o.matahari.r * m, o.langit.g * k + o.matahari.g * m, o.langit.b * k + o.matahari.b * m);
  for (let i = 0; i < 4; i++) { const l = o.lampu[i]; if (!l || l[3] <= 0.001) { RG.uRl.value[i].w = 0; continue; } RG.uRl.value[i].set(l[0], l[1], l[2], l[3]); const h = l[4] || HANGAT; RG.uRk.value[i].set(...h); const q = l[3] * 0.085 * 60 / A; O.x += h[0] * q; O.y += h[1] * q; O.z += h[2] * q; }
}
