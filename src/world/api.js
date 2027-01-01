// Api unggun yang hidup: lidah api, asap, bunga api, dan pendar di tanah. Semua dihitung kartu grafis, satu kali gambar untuk semua api di sekitar pemain.
import * as THREE from 'three';
import { U } from '../gfx/material.js';
const DERAU = `float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*0.55+n(p*2.1+3.7)*0.29+n(p*4.3+9.1)*0.16; }`;
const VS = `attribute vec4 iA,iB; uniform float t,an,ml; varying vec2 u; varying vec4 k; varying float l; ${DERAU}
void main(){ u=uv; float s=iA.w,j=iB.z; vec3 p=iA.xyz,c=cameraPosition-p; vec3 r=normalize(vec3(c.z,0.0,-c.x)+1e-5); float y=uv.y,x=uv.x-0.5; l=0.0;
 if(j<0.5){ float g=(n(vec2(t*1.7+s*31.0,s*7.0))-0.5)*2.0; float H=iB.y*(0.78+0.44*n(vec2(t*3.1+s*17.0,s*3.0))); p+=r*(x*iB.x+g*0.16*y*y*iB.y)+vec3(0.0,y*H,0.0)+vec3(an*0.22,0.0,an*0.13)*y*y*iB.y; }
 else if(j<1.5){ l=fract(t*(0.13+0.05*fract(s*5.3))+s); float z=iB.x*(0.5+2.6*l); vec3 q=vec3((n(vec2(s*9.0,l*2.2))-0.5)*0.7*l+an*1.5*l*l,iB.y*l,(n(vec2(s*5.0+4.0,l*2.4))-0.5)*0.7*l+an*0.9*l*l); vec3 up=normalize(cross(c,r)); float a=s*6.28+l*0.9; vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(x,y-0.5); p+=q+(r*d.x+up*d.y)*z; }
 else if(j<2.5){ l=fract(t*(0.55+0.5*fract(s*7.1))+s); vec3 up=normalize(cross(c,r)); p+=vec3((n(vec2(s*11.0,t*1.3))-0.5)*iB.y*0.7*l,iB.y*l,(n(vec2(s*3.0,t*1.1+5.0))-0.5)*iB.y*0.7*l)+(r*x+up*(y-0.5))*iB.x*(1.0-0.6*l); }
 else p+=vec3(x*iB.x,0.012,(uv.y-0.5)*iB.y);
 k=vec4(s,j,iB.w,0.0); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); if(j<2.5) gl_Position.z-=0.0004*gl_Position.w; }`;
const FS = `uniform float t,an,ml; varying vec2 u; varying vec4 k; varying float l; ${DERAU}
void main(){ float s=k.x,j=k.y; vec4 o=vec4(0.0); vec2 p=vec2(u.x*2.0-1.0,u.y);
 if(j<0.5){ // lidah api: derau yang mengalir ke atas melengkungkan dan menyobek ujungnya
  float a=fb(vec2(p.x*1.5+s*19.0,p.y*1.9-t*1.75-s*7.0)),b=fb(vec2(p.x*3.4-s*11.0,p.y*3.6-t*2.9+s*5.0)); float x=p.x+(a-0.5)*1.15*p.y; float w=0.86*pow(max(0.0,1.0-p.y),0.62)*(0.62+0.38*smoothstep(0.0,0.22,p.y));
  float d=1.0-abs(x)/max(w,0.02); float q=d*1.25-p.y*0.72+(b-0.5)*(0.5+1.7*p.y)+0.02; float f=smoothstep(0.02,0.42,q),i=smoothstep(0.25,1.05,q-p.y*0.18); f*=smoothstep(1.0,0.86,p.y)*smoothstep(1.0,0.8,abs(p.x));
  vec3 c=mix(vec3(0.62,0.075,0.008),vec3(1.0,0.30,0.03),smoothstep(0.0,0.45,i)); c=mix(c,vec3(1.0,0.66,0.17),smoothstep(0.35,0.8,i)); c=mix(c,vec3(1.0,0.93,0.62),smoothstep(0.78,1.0,i)); c*=1.0+1.5*i; float al=f*(0.42+0.5*i)*k.z; o=vec4(c*f*k.z*(0.85+0.15*ml),al*0.8); }
 else if(j<1.5){ vec2 q=u-0.5; float r=length(q)*2.0,a=fb(q*3.2+vec2(s*13.0,s*7.0-t*0.12)),f=smoothstep(1.0,-0.1,r+(a-0.5)*0.9)*smoothstep(0.0,0.14,l)*pow(1.0-l,1.35)*k.z; vec3 c=mix(vec3(0.40,0.38,0.36),vec3(0.66,0.66,0.67),l)*(0.8+0.4*a)*mix(1.0,0.10,ml); c+=vec3(0.5,0.17,0.04)*(1.0-l)*(1.0-l)*(0.10+0.35*ml); o=vec4(c*f,f); }
 else if(j<2.5){ float r=length(u-0.5)*2.0,f=smoothstep(1.0,0.0,r)*(1.0-l)*step(0.35,fract(s*23.7+floor(t*(0.55+0.5*fract(s*7.1))+s)*0.37)); o=vec4(vec3(1.0,0.48,0.10)*f*2.2*k.z,0.0); }
 else { float r=length(u-0.5)*2.0,g=0.72+0.4*n(vec2(t*5.0+s*40.0,2.0))+0.18*n(vec2(t*11.0,s*9.0)),f=pow(max(0.0,1.0-r),1.8)*g*k.z*mix(0.16,0.85,ml); o=vec4(vec3(1.0,0.38,0.09)*f,0.0); }
 if(max(o.a,o.r)<0.004) discard; gl_FragColor=o;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class Api {
  constructor(scene, max = 640) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.max = max; this.a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { t: U.uTime, an: U.uAngin, ml: U.uNight }, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m); this.n = 0;
  }
  mulai() { this.n = 0; }
  // jenis: 0 lidah api, 1 asap, 2 bunga api, 3 pendar di tanah
  tambah(j, x, y, z, w, h, k = 1, s = 0) { if (this.n >= this.max) return; const o = this.n++ * 4, A = this.a.array, B = this.b.array; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = s; B[o] = w; B[o + 1] = h; B[o + 2] = j; B[o + 3] = k; }
  selesai() { this.m.geometry.instanceCount = this.n; this.m.visible = this.n > 0; this.a.needsUpdate = this.b.needsUpdate = true; }
}
