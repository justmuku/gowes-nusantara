// Bayangan matahari mutu Ultra: dua lapis (sangat tajam di sekitar pemain, luas di belakangnya) dan makin jauh benda dari tanah makin lembut tepinya,
// seperti bayangan sungguhan: tajam di kaki tiang, kabur di ujung atap.
import * as THREE from 'three';
import { TEDUH } from './geo.js';
const C = THREE.ShaderChunk, DN = 26, PT = 2560; // setengah lebar lapis dekat (m), titik peta bayangan
let ada = false;
export function pasangBayang(sky, q) {
  if (ada) return; ada = true; const J = (sky.Dj || 130) * 2, blok = /#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, asli = C.lights_fragment_begin.match(blok)?.[0]; if (!asli) { console.warn('bayangan Ultra tidak terpasang'); return; }
  C.shadowmap_pars_fragment += `
#if defined( SHADOWMAP_TYPE_PCF ) && NUM_DIR_LIGHT_SHADOWS > 1
 // Lima contoh pertama menentukan: seluruhnya terang atau seluruhnya teduh (sebagian besar layar) langsung selesai. Hanya di tepi bayangan jarak rata-rata
 // penghalangnya ditaksir, lalu lebar kaburnya mengikuti jarak itu. L = lebar peta (m)
 float bayangLembut(sampler2DShadow m,vec3 c,float L,float phi,float rc){ float n=0.0,d=0.0; vec2 h=vec2(cos(phi),sin(phi))*rc/L*0.92, g=vec2(-h.y,h.x); vec4 q=vec4(texture(m,vec3(c.xy+h,c.z)),texture(m,vec3(c.xy-h,c.z)),texture(m,vec3(c.xy+g,c.z)),texture(m,vec3(c.xy-g,c.z))); float t0=texture(m,c), j=q.x+q.y+q.z+q.w+t0; if(j>4.999) return 1.0;
  if(j<0.001){ vec2 e=h*0.5+g*0.5; if(texture(m,vec3(c.xy+e,c.z))+texture(m,vec3(c.xy-e,c.z))<0.001) return 0.0; }
  for(int i=0;i<4;i++){ vec2 o=c.xy+(i<2?h:g)*(i==0||i==2?1.0:-1.0); float a=1.0-(i==0?q.x:i==1?q.y:i==2?q.z:q.w); if(a<=0.0) continue; n+=a; d+=(1.0-texture(m,vec3(o,c.z-${(4 / J).toFixed(6)})))*4.0+(1.0-texture(m,vec3(o,c.z-${(20 / J).toFixed(6)})))*27.0; } if(t0<1.0){ n+=1.0-t0; d+=(1.0-texture(m,vec3(c.xy,c.z-${(4 / J).toFixed(6)})))*4.0+(1.0-texture(m,vec3(c.xy,c.z-${(20 / J).toFixed(6)})))*27.0; }
  float r=clamp((0.35+d/max(n,0.02))*0.021,1.35*L/${PT.toFixed(1)},rc*1.5)/L, s=0.0; for(int i=0;i<12;i++) s+=texture(m,vec3(c.xy+vogelDiskSample(i,12,phi)*r,c.z)); return s/12.0; }
 float bayangMatahari(){ float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2; vec3 a=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w, b=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w; vec2 e=abs(a.xy-0.5); float w=smoothstep(0.49,0.43,max(e.x,e.y)), s=1.0;
  if(w>0.0&&a.z<=1.0) s=bayangLembut(directionalShadowMap[1],vec3(a.xy,a.z+directionalLightShadows[1].shadowBias),${(DN * 2).toFixed(1)},phi,0.34); if(w<1.0){ vec2 g=abs(b.xy-0.5); float v=smoothstep(0.495,0.44,max(g.x,g.y)), t=1.0; if(v>0.0&&b.z<=1.0) t=mix(1.0,bayangLembut(directionalShadowMap[0],vec3(b.xy,b.z+directionalLightShadows[0].shadowBias),${((q.shadowR || 105) * 2).toFixed(1)},phi,0.62),v); s=mix(t,s,w); } return s; }
#endif`;
  C.lights_fragment_begin = C.lights_fragment_begin.replace(blok, `#if defined( RE_Direct ) && defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF ) && NUM_DIR_LIGHT_SHADOWS > 1
 { DirectionalLight dl=directionalLights[0]; getDirectionalLightInfo(dl,directLight); directLight.color*=(directLight.visible&&receiveShadow)?bayangMatahari():1.0; RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
#else
${asli}
#endif`);
  const s = sky.sunN = new THREE.DirectionalLight(0x000000, 0), k = s.shadow; s.castShadow = true; k.mapSize.set(PT, PT); Object.assign(k.camera, { left: -DN, right: DN, bottom: -DN, top: DN, near: 1, far: J }); k.camera.updateProjectionMatrix(); k.bias = -0.00005; k.normalBias = 0.05; sky.scene.add(s, s.target); sky.sun.shadow.bias = -0.00022; sky.sun.shadow.normalBias = 0.06; sky.sun.shadow.autoUpdate = false; sky.sun.shadow.needsUpdate = true; sky.bk = 0; TEDUH.jauh = sky.sun.shadow.camera;
}
// tiap bingkai: lapis dekat mengikuti kamera; lapis luas cukup digambar ulang dua bingkai sekali
const _p = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3();
export function langkahBayang(sky, p, cam) {
  const s = sky.sunN; if (!s) return; const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, c = _p.set(cam.position.x - e[8] / l * 15, p.y, cam.position.z - e[10] / l * 15); if (Math.hypot(c.x - p.x, c.z - p.z) > 20 && Math.hypot(cam.position.x - p.x, cam.position.z - p.z) < 14) c.set(p.x, p.y, p.z);
  // kunci ke piksel peta pada bidang tegak lurus matahari, supaya tepi bayangan tidak bergetar saat bergerak
  const d = sky.dir, t = DN * 2 / PT; _x.set(0, 1, 0).cross(d).normalize(); _y.crossVectors(d, _x); const a = c.dot(_x), b = c.dot(_y); c.addScaledVector(_x, Math.round(a / t) * t - a).addScaledVector(_y, Math.round(b / t) * t - b);
  s.target.position.copy(c); s.position.copy(c).addScaledVector(d, sky.Dj || 130); s.target.updateMatrixWorld(); s.updateMatrixWorld(); s.visible = sky.sun.visible;
  if (++sky.bk % 2 === 0) sky.sun.shadow.needsUpdate = true;
}
