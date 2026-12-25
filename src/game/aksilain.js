// Kegiatan teman online yang sedang mancing, duduk main domino, menarik pukat, atau main layangan. Hanya gerak badannya yang ditiru; permainannya sendiri tidak dikirim.
// kode dikirim bersama posisinya: 1 mancing, 2 domino, 3 pukek, 4 layangan
import * as THREE from 'three';
import { BENDA2 } from '../orang/tambahan.js';
import { lerp, smooth } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.sin, TURUN = V(0, -1, 0);
const alat = (P, k, G) => { if (P.alat?.k === k) return P.alat.m; buangAlat(P); const g = { 1: BENDA2.joran, 2: BENDA2.dingklik }[k]; if (!g) return null; const m = new THREE.Mesh(g().build(), G.mat); m.castShadow = true; G.sc.add(m); P.alat = { k, m }; return m; };
export const buangAlat = (P) => { if (!P.alat) return; P.alat.m.removeFromParent(); P.alat.m.geometry.dispose(); P.alat = null; };
// q = { x, y, z, yaw }; hasilnya sikap badan untuk Langkah.isi
export function sikapTeman(k, P, q, t, G) {
  const c = Math.cos(q.yaw), s = S(q.yaw), W = (x, y, z) => V(q.x + c * x + s * z, q.y + y, q.z - s * x + c * z), A = (x, y, z) => V(c * x + s * z, y, -s * x + c * z).normalize(), m = alat(P, k, G);
  if (k === 1) { const d = A(-0.04, 0.6 + 0.03 * S(t * 0.9), 0.8), g = W(-0.15, 0.99, 0.32); m.position.copy(g).addScaledVector(d, 0.22); m.quaternion.setFromUnitVectors(TURUN, d); return { lentur: 0.16, L: 0.04, lebar: 0.04, kpl: [0.14, 0.08 * S(t * 0.4), 0], tn: [{ id: 'j', tk: { g, x: d, r: 0.0135 }, el: [-0.8, -0.7, -0.2], serong: 0.12, lama: 0.4 }, { id: 'j', tk: { g: g.clone().addScaledVector(d, 0.24), x: d, r: 0.0135 }, el: [0.7, -0.8, -0.1], serong: 0.12, lama: 0.4 }] }; }
  if (k === 2) { m.position.copy(W(0, 0, -0.05)); m.rotation.set(0, q.yaw, 0); const w = smooth(0.2, 0.8, S(t * 1.1)) * 0.12; return { dd: { hip: [0, 0.43 + 0.085 * (P.R.kaki || 1), -0.02], L: 0.08 + w, lentur: 0.32, angguk: 0.24, look: 0.3 * S(t * 0.6), kaki: [[-0.16, 0.082, 0.3], [0.16, 0.082, 0.34]], buka: 0.42, ft: 0, siku: 0.5, tangan: [[-0.2 + w * 0.6, 0.72 + 0.06 * S(t * 1.1) ** 2, 0.33 + w], [0.22, 0.72, 0.33]] }, tn: [{ id: 'r', k: 1, z: [0.25, -0.16, 0.95], y: [0, 1, 0.16], lemas: 1, lama: 0.4 }, { id: 'r', k: 1, z: [-0.3, -0.12, 0.93], y: [0.06, 1, 0.12], lemas: 1, lama: 0.4 }] }; }
  if (k === 3) { const a = 0.5 - 0.5 * S(t * 2.9), X = A(0, -0.09, 1), G2 = (z) => W(-0.15, 0.92 - 0.09 * (z - 0.14), z), H = (z, el) => ({ id: 't', tk: { g: G2(z), x: X, r: 0.0145 }, el, serong: 0.12, lama: 0.4 }); return { L: lerp(0.06, -0.31, a), lentur: lerp(0.3, 0.2, a), jongkok: lerp(0.26, 0.42, a), gx: 0.065, gz: lerp(0.05, -0.17, a), py: lerp(-0.42, -0.66, a), kpl: [0.12, 0.32, 0], tapak: [[-0.15, 0, -0.28, 0, -0.45, [-0.25, 0.1, 1]], [0.2, 0, 0.36, 0, 0.12, [0.12, 0.1, 1]]], tn: [H(lerp(0.35, 0.03, a), [-0.95, -0.35, -0.4]), H(lerp(0.53, 0.21, a), [0.55, -0.85, 0.1])] }; }
  if (k === 4) { const w = 0.5 - 0.5 * S(t * 4), y = P.R.C.R['upperarm01.L'].y; return { L: -0.08, lentur: 0.12, lebar: 0.05, kpl: [-0.42, 0.1 * S(t * 0.7), 0], tn: [{ id: 'b', tk: { g: W(lerp(-0.02, -0.12, w), y * lerp(1.05, 0.8, w), lerp(0.35, 0.16, w)), x: A(0, 0.72, 0.69), r: 0.0125 }, el: [-0.9, -0.7, -0.2], lama: 0.4 }, { id: 'k', tk: { g: W(0.14, y * 0.74, 0.2), x: A(-0.35, 0.9, 0.25), r: 0.035 }, el: [0.8, -0.8, -0.3], lama: 0.4 }] }; }
  return {};
}
