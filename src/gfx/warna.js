// Warna akhir ala film & kabut yang tertimpa cahaya matahari. Berlaku untuk semua mutu grafis: hanya hitungan ringan di shader, tanpa gambar tambahan.
import * as THREE from 'three';
const C = THREE.ShaderChunk, EV = '2.45', JENUH = '1.24', PEKAT = '1.74'; // terang, kepekatan warna, kontras
// Kurva seperti kamera sungguhan (AgX): sorotan melunak pelan ke putih tanpa berubah warna, bagian gelap tetap berisi. Sesudahnya kontras & kepekatan
// secukupnya, sorotan sedikit hangat, dan bayangan dibuat netral (kamera menyeimbangkan putihnya, jadi teduh tidak tampak biru).
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 kamera(vec3 c){
 const mat3 I=mat3(vec3(0.856627153315983,0.137318972929847,0.11189821299995),vec3(0.0951212405381588,0.761241990602591,0.0767994186031903),vec3(0.0482516061458583,0.101439036467562,0.811302368396859)), O=mat3(vec3(1.1271005818144368,-0.1413297634984383,-0.14132976349843826),vec3(-0.11060664309660323,1.157823702216272,-0.11060664309660294),vec3(-0.016493938717834573,-0.016493938717834257,1.2519364065950405));
 c.g=max(c.g-0.07*max(c.b-max(c.r,c.g),0.0),0.0); c=I*(LINEAR_SRGB_TO_LINEAR_REC2020*(c*toneMappingExposure*${EV})); c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.0,1.0); c=agxDefaultContrastApprox(c);
 float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=max(mix(vec3(l),c,${JENUH}),0.0); c=pow(c*1.012,vec3(${PEKAT})); c=O*c; c=LINEAR_REC2020_TO_LINEAR_SRGB*pow(max(c,0.0),vec3(2.2)); return clamp(c,0.0,1.0); }
vec3 gradasi(vec3 c){ float l=dot(c,vec3(0.2126,0.7152,0.0722)); c.b=mix(c.b,min(c.b,max(c.r,c.g)*1.05+0.004),0.55*(1.0-smoothstep(0.02,0.22,l))); return c*mix(vec3(1.0),vec3(1.022,1.002,0.965),smoothstep(0.05,0.55,l)); }
vec3 CustomToneMapping( vec3 color ) { return gradasi(kamera(color)); }`);
if (!C.tonemapping_pars_fragment.includes('gradasi')) console.warn('gradasi warna tidak terpasang');
// Kabut dicampur sebelum warna akhir dihitung, supaya gunung di kejauhan melebur persis ke warna langit. Ke arah matahari kabutnya ikut bercahaya.
C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogV;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\n vFogV = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogV; uniform float fogDensity;\n#endif'; C.fog_fragment = '';
C.lights_pars_begin += '\n#define ADA_SINAR\n';
C.opaque_fragment += `
#ifdef USE_FOG
{ float fd=length(vFogV), fk=1.0-exp(-fogDensity*fogDensity*fd*fd); vec3 fc=fogColor;
 #ifdef ADA_SINAR
  float fa=max(dot(vFogV/fd,directionalLights[0].direction),0.0), f2=fa*fa; fc+=directionalLights[0].color*(f2*f2*fa*0.036+pow(fa,40.0)*0.055);
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fk); }
#endif
`;
// three.js mengirim warna kabut yang sudah diubah untuk layar; di sini dibutuhkan warna aslinya
export function kabutLurus(f) { f.color.getRGB = function (t) { t.r = this.r; t.g = this.g; t.b = this.b; return t; }; return f; }
