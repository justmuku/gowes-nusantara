// Rambut yang bergerak: tertinggal saat kepala menoleh atau sepeda melompat, tersapu angin laju dan angin cuaca, lalu berayun kembali.
// Per pemain hanya dua pegas kecil yang dihitung (helai pendek cepat, helai panjang lambat); pembelokan tiap helai dikerjakan di shader, jadi hampir tidak membebani HP.
// Atribut gr tiap titik: x dan w = jarak dari pangkal atau ikatannya (0..0,8 m, w pecahannya), y = fase, z = seberapa bebas (0 kaku .. 1 lepas).
import * as THREE from 'three';
import { ARAH_ANGIN, U } from '../gfx/material.js';
import { clamp, damp } from '../core/util.js';
export const GR = { nyala: 1 }, PANJANG = 0.8, tulisJarak = (A, i, s) => { const v = clamp(s / PANJANG, 0, 0.9999) * 255, a = Math.floor(v); A[i] = a; A[i + 3] = Math.floor((v - a) * 255); }; // GR.nyala: pilihan pemain di Setelan
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sin = Math.sin, cos = Math.cos;
export const seragam = () => ({ uGa: { value: V() }, uGb: { value: V() }, uGh: { value: V() }, uGk: { value: new THREE.Vector4() }, uGm: { value: new THREE.Vector4(1.668, 0.045, 0, 0) } });
// uGa, uGb: miring helai pendek dan panjang; uGh: letak kepala sekarang; uGk: kuat riak, fase, puntir; uGm: pusat kepala (y, z) saat istirahat, nyala
const TIUP = `
  attribute vec4 gr; uniform vec3 uGa,uGb,uGh; uniform vec4 uGk,uGm;
  void tiup(inout vec3 p,mat3 R){ float s=(gr.x+gr.w/255.0)*${PANJANG.toFixed(2)}; if(uGm.w<0.5||s<0.002||gr.z<0.01) return;
    float y=position.y-uGm.x, hd=smoothstep(-0.11,-0.03,y); vec3 o=R*vec3(position.x,max(0.0,y)*hd,position.z-mix(0.0,uGm.y,hd)); o/=max(length(o),1e-4);
    float f=s*s/(s+0.05)*gr.z, a=uGk.y-s*11.0+gr.y*6.2832; vec3 c=p-uGh, T=mix(uGa,uGb,smoothstep(0.05,0.24,s));
    T+=vec3(c.z,0.0,-c.x)*10.0*uGk.z+uGk.x*vec3(sin(a)+0.4*sin(a*2.3+1.0),0.6*sin(a*1.31+2.0),sin(a*0.87+4.0)+0.4*sin(a*1.9));
    vec3 d=T*f; float i=min(dot(d,o),0.0); d-=o*i*0.96; d*=1.0+0.5*i/max(length(T*f),1e-4); d.y-=i*0.16; /* tidak masuk ke kepala, leher, atau badan: sisa dorongannya mengangkat dan menggeser helainya ke samping */
    float h=dot(d.xz,d.xz); d.y+=0.5*h/max(s,0.03)*smoothstep(-0.01,-0.07,y); p+=d; }`;
export const sisipTiup = (s, u) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + TIUP).replace('#include <skinning_vertex>', '#include <skinning_vertex>\n tiup(transformed,mat3(skinMatrix));'); };
// ---- simulasi, sekali per bingkai saat rambutnya digambar ----
const _p = V(), _w = V(), _a = V(), _t = V(), _q = V(), _m = new THREE.Matrix3(), _h = V();
const pegas = (x, v, tj, w, z, dt) => { for (const k of ['x', 'y', 'z']) { v[k] += ((tj[k] - x[k]) * w * w - 2 * z * w * v[k]) * dt; x[k] += v[k] * dt; } };
// m: jala rambutnya, u: seragam(), tulang(): matriks kepala (sekarang x kebalikan istirahat), pusat: pusat kepala saat istirahat
export function pasangGerak(m, u, tulang, pusat) {
  const S = { t: 0, p: null, v: V(), a: V(), A: V(), va: V(), B: V(), vb: V(), pt: 0, vp: 0, yw: 0, ry: 0, ph: Math.random() * 9 }; u.uGm.value.set(pusat[1], pusat[2], 0, 0); m.userData.gerak = S;
  m.onBeforeRender = () => {
    if (!GR.nyala) { u.uGm.value.w = 0; S.p = null; return; } const t = performance.now(), dl = (t - S.t) / 1000; if (dl < 0.004) return; const dt = Math.min(0.05, dl), putus = dl > 0.4; S.t = t; const H = tulang(), e = H.elements; u.uGm.value.w = 1;
    _h.set(pusat[0], pusat[1], pusat[2]).applyMatrix4(H); u.uGh.value.copy(_h); _p.set(pusat[0], pusat[1] - 0.09, pusat[2] - 0.05).applyMatrix4(H).applyMatrix4(m.matrixWorld); _m.setFromMatrix4(m.matrixWorld).transpose(); const W = m.matrixWorld.elements, yw = Math.atan2(e[8] * W[0] + e[9] * W[4] + e[10] * W[8], e[8] * W[2] + e[9] * W[6] + e[10] * W[10]);
    if (S.p && !putus) {
      _w.subVectors(_p, S.p).multiplyScalar(1 / dt); if (_w.length() < 45) { _q.copy(S.v); S.v.lerp(_w, 1 - Math.exp(-dt * 22)); _a.subVectors(S.v, _q).multiplyScalar(1 / dt); _a.y *= 0.6; if (_a.length() > 18) _a.setLength(18); S.a.lerp(_a, 1 - Math.exp(-dt * 20)); } else S.a.set(0, 0, 0); /* berpindah tempat, bukan bergerak */
      let d = yw - S.yw; d -= Math.round(d / 6.28319) * 6.28319; S.ry = damp(S.ry, clamp(d / dt, -14, 14), 20, dt);
    } else { S.v.set(0, 0, 0); S.a.set(0, 0, 0); S.ry = 0; }
    (S.p ||= V()).copy(_p); S.yw = yw;
    // angin yang terasa di kepala: angin cuaca dengan hembusannya, dikurangi laju sendiri
    const x = U.uFs.value, ar = ARAH_ANGIN + 0.35 * sin(x * 0.31), hb = 0.55 + 0.3 * sin(x * 0.47 + S.ph) + 0.25 * sin(x * 1.13 + S.ph * 2), k = 0.7 + U.uAngin.value * 7 * Math.max(0.15, hb); _w.set(sin(ar) * k, 0, cos(ar) * k).sub(S.v); const v = _w.length(), dr = 1.05 * (1 - Math.exp(-0.0105 * v * v / 1.05));
    _t.copy(_w).multiplyScalar(dr / (v || 1)).addScaledVector(S.a, -0.066); _q.set(e[4], e[5], e[6]).transformDirection(m.matrixWorld); _t.x += _q.x * 0.45; _t.z += _q.z * 0.45; _t.y += (_q.y - 1) * 0.45; const l = _t.length(); if (l > 0.75) _t.multiplyScalar((0.75 + (l - 0.75) / (1 + (l - 0.75) * 2)) / l); _t.applyMatrix3(_m);
    const n = Math.ceil(dt / 0.012), h = dt / n; for (let i = 0; i < n; i++) { pegas(S.A, S.va, _t, 13 + v * 0.3, 0.34 + Math.min(0.25, v * 0.02), h); pegas(S.B, S.vb, _t, 6.4 + v * 0.22, 0.3 + Math.min(0.3, v * 0.025), h); S.vp += ((-S.ry * 0.06 - S.pt) * 90 - 7 * S.vp) * h; S.pt = clamp(S.pt + S.vp * h, -0.6, 0.6); }
    u.uGa.value.copy(S.A).clampLength(0, 1.05); u.uGb.value.copy(S.B).clampLength(0, 1.1); S.f = (S.f || 0) + dt * Math.min(34, 5 + v * 2.6); u.uGk.value.set(0.022 + 0.1 * (1 - Math.exp(-v * v / 60)), S.f, S.pt, 0);
  }; return S;
}
