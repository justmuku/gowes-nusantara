// Pencahayaan hemat untuk mutu Rendah dan Sangat rendah: rumus permukaan yang lengkap diganti versi singkat yang hasilnya mirip.
// Permukaan kasar (tanah, tembok, kain) tidak lagi membaca peta pantulan; kaca, air, dan cat tetap memantulkan langit.
import * as THREE from 'three';
let ada = false;
export function pasangMurah() {
  if (ada) return; ada = true; const C = THREE.ShaderChunk, i = C.lights_physical_pars_fragment.indexOf('void RE_Direct_Physical('), j = C.lights_physical_pars_fragment.indexOf('#define RE_Direct\t'); if (i < 0 || j < 0) { console.warn('pencahayaan hemat tidak terpasang'); return; }
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.slice(0, i) + `
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  float nl=saturate(dot(geometryNormal,directLight.direction)); vec3 irr=nl*directLight.color; reflectedLight.directDiffuse+=irr*RECIPROCAL_PI*0.955*material.diffuseContribution;
  if(material.roughness<0.62&&nl>0.0){ vec3 h=normalize(directLight.direction+geometryViewDir); float nh=saturate(dot(geometryNormal,h)), vh=saturate(dot(geometryViewDir,h)), a=material.roughness*material.roughness, a2=a*a, d=nh*nh*(a2-1.0)+1.0; reflectedLight.directSpecular+=irr*material.specularColorBlended*(a2*RECIPROCAL_PI/(d*d))*0.25/max(vh*vh*(material.roughness+0.5),0.05); } }
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) { reflectedLight.indirectDiffuse+=irradiance*RECIPROCAL_PI*0.95*material.diffuseContribution; }
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  vec3 e=irradiance*RECIPROCAL_PI; reflectedLight.indirectDiffuse+=e*0.95*material.diffuseContribution; float q=1.0-saturate(dot(geometryNormal,geometryViewDir)), g=q*q; vec3 F=material.specularColorBlended+(1.0-material.roughness)*g*g*q*0.9; reflectedLight.indirectSpecular+=(material.roughness<0.62?radiance:e)*F; }
` + C.lights_physical_pars_fragment.slice(j);
  C.lights_fragment_begin = C.lights_fragment_begin.replace(/material\.dfg\s*=\s*texture2D\([^;]*;/, 'material.dfg=vec2(1.0,0.0);');
  C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replace(/(vec3 getIBLRadiance\([^{]*\{)/, '$1 if(roughness>=0.62) return vec3(0.0);');
}
