// Pantulan sekitar yang sungguhan (mutu Ultra): langit, gedung, pohon, dan jalan di sekeliling pemain digambar ke kubus kecil, satu sisi tiap bingkai.
// Cat mobil, kaca, genangan, dan air membacanya, jadi yang terpantul memang bangunan yang ada di situ.
import * as THREE from 'three';
const T = () => new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
export const KB = { uKUa: { value: null }, uKUb: { value: null }, uKUw: { value: 0 }, uKUc: { value: new THREE.Vector4(0, 0, 0, 0) } };
// arah pantulan digeser menurut letak titiknya (seolah sekelilingnya dinding berjarak 24 m), supaya pantulan bergeser saat benda lewat
export const KB_FN = `uniform samplerCube uKUa,uKUb; uniform float uKUw; uniform vec4 uKUc; vec3 kubus(vec3 p,vec3 r,float ks){ vec3 q=p-uKUc.xyz; float l=length(q); q*=min(1.0,16.0/max(l,0.01)); vec3 d=normalize(q+r*24.0); float lo=ks*ks*8.0+ks*2.0; return mix(textureLod(uKUa,d,lo).rgb,textureLod(uKUb,d,lo).rgb,uKUw); }`;
export class Kubus {
  constructor(G) {
    this.G = G; this.R = [T(), T(), T()]; this.c = new THREE.CubeCamera(0.4, 1400, this.R[0]); this.c.coordinateSystem = THREE.WebGLCoordinateSystem; this.c.updateCoordinateSystem(); this.s = 0; this.i = 2; this.p = new THREE.Vector3(); this.w = 0; KB.uKUa.value = this.R[0].texture; KB.uKUb.value = this.R[1].texture; this.penuh = 1; this.tg = 0; this.rg = [];
  }
  // yang ikut dipantulkan: hanya dunia yang diam. Rumput, kendaraan, orang, hujan, dan penanda tidak digambar di sini
  sembunyi() { const G = this.G, H = []; for (const o of G.sc.children) { if (!o.visible || o.isLight) continue; if (o.userData.pantul ||= this.boleh(o) ? 1 : 2, o.userData.pantul === 1) continue; o.visible = false; H.push(o); } return H; }
  boleh(o) { const G = this.G, B = G.world.B; if (o === G.sky.dome) return true; if (!this.dunia) { this.dunia = new Set([G.world.impMesh]); for (const [k, b] of Object.entries(B)) if (k[0] !== 'g' || !/^g(rumput|padi|pakis|semak)$/.test(k)) for (const n of ['near', 'far', 'leaf', 'rapat', 'bark', 'barkJ']) if (b[n]?.mesh) { this.dunia.add(b[n].mesh); if (b[n].pakaiTeduh) this.rg.push([b[n].mesh.geometry.drawRange, ...b[n].pakaiTeduh]); } } if (this.dunia.has(o)) return true; const m = o.material, k = m && !Array.isArray(m) && m.customProgramCacheKey?.toString() || ''; return !!(o.isMesh && !o.isInstancedMesh && m?.isMeshStandardMaterial && !o.castShadow && (o.receiveShadow || k.includes('ter'))); }
  sisi(n) { const G = this.G, r = G.r, au = r.shadowMap.autoUpdate, ac = r.autoClear, t0 = r.getRenderTarget(), H = this.sembunyi(), t = this.R[this.i]; r.shadowMap.autoUpdate = false; r.autoClear = true; t.texture.generateMipmaps = n === 5; r.setRenderTarget(t, n); for (const [D, a, b] of this.rg) { D.start = a; D.count = b; } r.render(G.sc, this.c.children[n]); for (const [D, a] of this.rg) { D.start = 0; D.count = a; } r.setRenderTarget(t0); r.autoClear = ac; r.shadowMap.autoUpdate = au; for (const o of H) o.visible = true; }
  pusat() { const G = this.G, c = G.cam.position, p = G.kk?.on || !G.jalan ? c : G.p; this.p.set(p.x, Math.max(p.y + 1.5, c.y * 0.35 + (p.y + 1.5) * 0.65), p.z); this.c.position.copy(this.p); this.c.updateMatrixWorld(true); }
  langkah(dt) {
    const G = this.G; if (G.rumah?.di) { this.penuh = 1; KB.uKUc.value.w = 0; return; } const jauh = this.p.distanceToSquared(G.cam.position) > 3600 || Math.abs(G.S.jam - this.jam) > 0.6;
    if (this.penuh || jauh) { this.penuh = 0; this.pusat(); this.jam = G.S.jam; for (let n = 0; n < 6; n++) this.sisi(n); this.tukar(); this.w = 1; this.s = 0; KB.uKUw.value = 1; KB.uKUc.value.set(this.p.x, this.p.y, this.p.z, 1); return; }
    this.w = Math.min(1, this.w + dt * 7); KB.uKUw.value = this.w; if ((this.gl = (this.gl || 0) ^ 1)) return; if (this.s === 0) { if (this.w < 1) return; this.pusat(); } this.sisi(this.s); if (++this.s === 6) { this.s = 0; this.tukar(); this.w = 0; KB.uKUw.value = 0; KB.uKUc.value.set(this.p.x, this.p.y, this.p.z, 1); this.jam = G.S.jam; }
  }
  // kubus yang baru selesai menjadi tujuan peralihan; yang paling lama ditulisi berikutnya
  tukar() { const a = KB.uKUb.value, s = this.R[this.i].texture; KB.uKUa.value = a; KB.uKUb.value = s; this.i = this.R.findIndex((t) => t.texture !== a && t.texture !== s); }
}
