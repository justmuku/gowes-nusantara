// Warna akhir ala film & kabut yang tertimpa cahaya matahari. Berlaku untuk semua mutu grafis: hanya hitungan ringan di shader, tanpa gambar tambahan.
import * as THREE from 'three';
const C = THREE.ShaderChunk;
// bayangan condong biru, sorotan condong hangat, kontras lembut, warna sedikit lebih pekat
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 gradasi(vec3 c){ float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=max(mix(vec3(l),c,1.06),0.0); c*=mix(vec3(0.985,1.0,1.02),vec3(1.03,1.0,0.955),smoothstep(0.02,0.6,l)); c=sqrt(min(c,1.0)); c=mix(c,c*c*(3.0-2.0*c),0.17); return c*c; }
vec3 CustomToneMapping( vec3 color ) { return gradasi(ACESFilmicToneMapping(color)); }`);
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
