// Kegiatan warga Kandangan: mengaduk dodol di kawah, menganyam ketupat, memanggang haruan, membakar lamang, balogo, menidurkan bayi di ayunan, dan berjukung di Sungai Amandit.
// Susunannya sama dengan ranah_giat.js; dipakai kegiatan.js lewat PAKET.giat.
import { Geo } from '../gfx/geo.js';
import { U } from '../gfx/material.js';
import { poseJalan, poseDiam, raih } from './warga.js';
import { GIAT, BENDA2, NK, V, EU, pasang, taruh, hilang, pegang, genggamTegak, jepitKe, gantungkan, kunci, duduk, napas, goyang, tatap, naik, ciut, sikap, campurTangan, puntirTangan } from './tambahan.js';
import { halaman, pasangTempat, kena } from './ranah_giat.js';
import { nearestRoad, terrainH } from '../world/map.js';
import { mukaAir } from '../world/wilayah.js';
import { SUNGAI_KD } from '../world/kandangan.js';
import { Api } from '../world/api.js';
import { ketupat, pita } from '../gfx/ketupat.js';
import { clamp } from '../core/util.js';
const PI2 = Math.PI * 2, cs = (u) => [Math.cos(u * PI2), Math.sin(u * PI2)];

// ==================== gerak ====================
// ---- mengaduk dodol: pengaduk kayu panjang (tusuk) digenggam dua tangan, daunnya berputar menyusuri dasar kawah; badan ikut mengayun ----
const KAWAH = { z: 0.92, r: 0.54, y: 0.66 }, TSK = 1.39; // letak kawah dari pengaduknya, jari-jari, dan tinggi bibirnya
NK.dodol = 32;
GIAT.dodol = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 0.9, 0.12], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.26, 1.3, -0.34), e = V(-0.27, 0.34, 0.58); genggamTegak(b, 0, a, e, 0.58, V(-0.6, -0.5, -0.6)); b.kulitkan(0); pasang(b, 'pengaduk', a, e); },
  diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.33, 0.01, 0.34), a = V(-0.27, 1.37, 0.24); genggamTegak(b, 0, a, e, 0.3, V(-0.7, -0.7, -0.3)); b.kulitkan(0); pasang(b, 'pengaduk', a, e); },
  kerja(b, f, p) {
    // Pengaduk panjang lewat di samping kanan badan: tangan kanan di dekat ujung gagang setinggi bahu dengan siku keluar, tangan kiri setengah meter di bawahnya di depan perut.
    // e = daun di dasar kawah, q = titik yang dilalui gagang di antara kedua tangan. Letak kedua tangan di gagang tetap, jadi tidak ada yang melorot.
    // Satu putaran kerja = tiga kali menyusuri kawah. Dodolnya liat: didorong pelan dengan berat badan, lebih ringan saat kembali, dan lingkarannya tidak pernah persis sama
    const u = ((f / NK.dodol) % 1 + 1) % 1, a0 = PI2 * 3 * u, w = a0 + 0.3 * Math.sin(a0 + 0.9) + 0.22 * Math.sin(PI2 * u), rr = 1 + 0.12 * goyang(u, 2), c = Math.cos(w), s = Math.sin(w), nf = napas(u, 3), tk = Math.max(0, Math.sin(w + 2.2)), e = V(0.035 + 0.2 * s * rr, 0.47, KAWAH.z + 0.146 * c * rr), q = V(-0.184 + 0.049 * s * rr, 1.195, 0.3 + 0.052 * c * rr), d = q.clone().sub(e).normalize(), a = e.clone().addScaledVector(d, TSK);
    const lk = naik(0.5, 0.56, u) - naik(0.68, 0.75, u); // sekali-sekali menoleh ke samping
    poseDiam(b, 0.25, { ...p, L: 0.14 + 0.06 * c + 0.02 * tk, lentur: 0.15 + 0.05 * c, gz: 0.01 + 0.035 * c, gx: 0.018 + 0.028 * s, tekuk: 0.25 + 0.3 * tk, py: -0.34 + 0.07 * s, pt: 0.07 * Math.sin(w - 0.5), pz: -0.02 * s, sp: 0.03 * s, nap: nf, kpl: [0.36 - 0.24 * lk + 0.03 * c, 0.2 + 0.07 * s + 0.55 * lk, 0.03 * Math.sin(w - 0.9)], tapak: [[-0.17, 0, -0.16, 0, -0.45, [-0.3, 0.1, 1]], [0.13, 0, 0.1, 0, 0.05, [0.1, 0.1, 1]]] });
    genggamTegak(b, 0, a, e, 0.145, V(-1, -0.55 + 0.15 * c, -0.35)); genggamTegak(b, 1, a, e, 0.53, V(0.8, -1, -0.25)); b.kulitkan(0); pasang(b, 'pengaduk', a, e, V(1, 0, 0));
  },
};
// ---- menganyam ketupat: duduk, tangan kiri menahan anyaman, tangan kanan menyusupkan helai janur, menariknya panjang, menyusupkan lagi dari bawah, lalu anyamannya dibalik,
// dikencangkan dengan dua tarikan pendek, dan diangkat sebentar untuk dilihat rapatnya ----
// [saat, jepitan kanan x y z, tangan kiri x y z, putar ketupat (rad), condong, angguk, toleh, miring kepala, putar badan]
const ANYAM = [[0, 0.03, 0.752, 0.41, 0.07, 0.735, 0.385, 0, 0.13, 0.42, 0.07, 0.02, 0], [0.045, 0.012, 0.74, 0.4, 0.068, 0.738, 0.386, 0.05, 0.135, 0.43, 0.06, 0.03, 0], [0.075, -0.005, 0.75, 0.395, 0.068, 0.737, 0.386, 0.03, 0.13, 0.42, 0.04, 0.02, -0.01], [0.14, -0.13, 0.815, 0.365, 0.075, 0.74, 0.38, -0.05, 0.11, 0.36, -0.04, 0, -0.06], [0.185, -0.185, 0.84, 0.345, 0.078, 0.742, 0.378, -0.07, 0.1, 0.34, -0.06, -0.01, -0.08], [0.215, -0.19, 0.835, 0.345, 0.076, 0.741, 0.379, -0.06, 0.1, 0.36, -0.03, 0, -0.07],
  [0.3, -0.03, 0.715, 0.405, 0.068, 0.745, 0.385, 0.12, 0.14, 0.44, 0.06, 0.05, -0.01], [0.345, 0.018, 0.712, 0.402, 0.066, 0.748, 0.386, 0.14, 0.145, 0.45, 0.08, 0.06, 0], [0.38, 0.0, 0.72, 0.41, 0.066, 0.746, 0.386, 0.1, 0.14, 0.44, 0.06, 0.05, 0], [0.45, -0.1, 0.765, 0.43, 0.072, 0.742, 0.382, 0.02, 0.12, 0.38, 0, 0.02, -0.04], [0.48, -0.115, 0.772, 0.43, 0.073, 0.742, 0.381, 0.01, 0.12, 0.38, 0, 0.02, -0.04],
  [0.55, 0.005, 0.765, 0.4, 0.07, 0.745, 0.386, 0.05, 0.12, 0.4, 0.05, 0, 0], [0.61, 0.02, 0.795, 0.395, 0.085, 0.74, 0.385, 0.85, 0.11, 0.4, 0.06, -0.04, 0.02], [0.64, 0.015, 0.79, 0.395, 0.085, 0.738, 0.385, 0.9, 0.115, 0.42, 0.07, -0.04, 0.02], [0.68, -0.045, 0.815, 0.385, 0.088, 0.738, 0.384, 0.95, 0.11, 0.4, 0.05, -0.03, 0], [0.71, -0.01, 0.795, 0.392, 0.085, 0.738, 0.385, 0.9, 0.115, 0.42, 0.06, -0.03, 0.01], [0.75, -0.06, 0.822, 0.382, 0.09, 0.738, 0.383, 0.97, 0.11, 0.4, 0.04, -0.03, 0], [0.775, -0.055, 0.818, 0.383, 0.089, 0.738, 0.384, 0.95, 0.11, 0.4, 0.04, -0.03, 0],
  [0.84, -0.04, 0.78, 0.37, 0.07, 0.79, 0.375, 0.6, 0.07, 0.28, 0.08, 0.1, 0.02], [0.895, -0.045, 0.775, 0.37, 0.068, 0.795, 0.375, 0.35, 0.07, 0.28, 0.1, 0.02, 0.03], [0.955, 0.0, 0.76, 0.4, 0.07, 0.745, 0.383, 0.08, 0.11, 0.38, 0.08, 0.01, 0.01]];
NK.anyam = 48;
GIAT.anyam = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'ktpt', 'janur'); },
  diam(b, f, p) { GIAT.anyam.kerja(b, NK.anyam * (0.86 + 0.02 * Math.sin(f / 8 * PI2)), p); },
  kerja(b, f) {
    const u = ((f / NK.anyam) % 1 + 1) % 1, [x, y, z, kx, ky, kz, rt, L, kp, kyw, kr, py] = kunci(ANYAM, u), nf = napas(u, 3); duduk(b, 0, { L: L + 0.012 * nf, lentur: 0.4, gx: 0.008 * goyang(u, 1), pz: 0.015 * goyang(u, 3), pt: py, nap: nf, kpl: [kp - 0.1, kyw + 0.03 * goyang(u, 6), kr], kaki: [[-0.14, 0.082, 0.3], [0.14, 0.082, 0.33]], tangan: [[x - 0.05, y, z - 0.05], [0.13, 0.74, 0.35]] });
    const K = jepitKe(b, 1, [kx, ky, kz], [0.9, -0.7 - 0.15 * rt, -0.3], [-0.6, 0.45 + 0.25 * rt, -0.3]), T = jepitKe(b, 0, [x, y, z], [-0.9, -0.65 + 0.5 * (y - 0.75), -0.3], [0.5, 0.45, -0.3]); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); gantungkan(b, 'ktpt', K, [0.035, 0, 0], EU(-0.5, 0.35 * rt, 0.25 + rt)); pasang(b, 'janur', T, V(K.x - 0.045, K.y - 0.004, K.z + 0.01));
  },
};
// ---- memanggang haruan: mengipasi bara dengan kipas anyaman beberapa kali, pergelangan yang mengayun dan lengannya menyusul; berhenti sebentar, condong melihat ikannya sambil
// tangan kiri membetulkan jepitan berikutnya, lalu mengipas lagi dan memalingkan muka dari asap ----
// [saat, kuat kipasan, jepitan kiri x y z, condong, angguk, toleh, miring kepala, geser pinggul x]
const PGG = [[0, 0.2, 0.281, 0.905, 0.4, 0.14, 0.32, 0.08, 0, 0.005], [0.06, 1, 0.281, 0.903, 0.4, 0.13, 0.32, 0.06, 0.01, 0.008], [0.2, 0.95, 0.281, 0.905, 0.4, 0.12, 0.3, 0.1, 0, 0.012], [0.28, 1, 0.281, 0.904, 0.4, 0.09, 0.16, -0.42, 0.03, 0.01], [0.4, 0.9, 0.281, 0.905, 0.4, 0.085, 0.14, -0.46, 0.04, 0], [0.48, 0.8, 0.281, 0.905, 0.4, 0.12, 0.28, 0.02, 0.01, -0.008], [0.55, 0.25, 0.281, 0.905, 0.4, 0.15, 0.34, 0.14, 0, -0.012], [0.58, 0, 0.28, 0.91, 0.398, 0.17, 0.36, 0.16, 0.02, -0.014],
  [0.63, 0, 0.2, 0.965, 0.385, 0.21, 0.4, 0.14, 0.04, -0.014], [0.68, 0, 0.093, 0.907, 0.4, 0.24, 0.44, 0.06, 0.05, -0.012], [0.73, 0, 0.093, 0.94, 0.392, 0.26, 0.46, 0.04, 0.07, -0.01], [0.78, 0, 0.1, 0.935, 0.39, 0.26, 0.46, 0.05, 0.03, -0.01], [0.82, 0, 0.093, 0.905, 0.4, 0.24, 0.44, 0.06, 0.02, -0.006], [0.88, 0, 0.19, 0.965, 0.385, 0.19, 0.38, 0.13, 0.01, 0], [0.935, 0, 0.281, 0.907, 0.4, 0.16, 0.35, 0.12, 0, 0.004]];
NK.panggang = 32;
GIAT.panggang = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'kipasb'); },
  diam(b, f, p) { GIAT.panggang.kerja(b, NK.panggang * 0.6, p); },
  kerja(b, f, p) {
    // enam belas ketukan kipas tiap putaran kerja, sembilan di antaranya benar-benar mengipas; puncaknya jatuh tepat di bingkai yang dipanggang. lengan bawah ke depan, punggung tangan di atas, kipasnya melintang di atas bara
    const u = ((f / NK.panggang) % 1 + 1) % 1, [kt, lx, ly, lz, L, kp, ky, kr, gx] = kunci(PGG, u), fs = u * 16 * PI2, w = kt * Math.cos(fs), v = kt * Math.cos(fs + 0.75), rh = 1 - Math.min(1, kt * 2), nf = napas(u, 3);
    poseDiam(b, 0.25, { ...p, L: L + 0.006 * v, lentur: 0.2 + 0.5 * (L - 0.1), gx, pz: 0.25 * gx, sp: -0.4 * gx, tekuk: 0.15, nap: nf, kpl: [kp - 0.03 + 0.012 * v, ky, kr], py: 0.1 + 0.012 * v, pt: 0.02 * v }); const g = V(-0.25 + 0.01 * rh, 1.165 + 0.03 * v - 0.035 * rh, 0.42 - 0.045 * rh), d = V(0.8, -0.08 + 0.29 * w + 0.12 * rh, 0.52).normalize();
    b.genggamBatang(0, g, d, V(-0.85, -0.6 - 0.08 * v, -0.35), 0.011); jepitKe(b, 1, [lx, ly, lz], [0.9, -0.6, -0.3], [-0.2, 0.9, -0.3]); b.kulitkan(0); pasang(b, 'kipasb', g, g.clone().add(d), V(0.54, 0, -0.84));
  },
};
// ---- membakar lamang: duduk di dekat api, memutar bambu sedikit demi sedikit supaya matangnya rata: genggam, putar, longgarkan, pindah genggaman, putar lagi. Sesudah itu
// bambunya diangkat untuk dilihat gosongnya, disandarkan lagi, lalu orangnya duduk tegak sebentar dan menyeka keringat dengan punggung tangan kiri ----
const LMG = { x: -0.13, y: 0.61, z: 0.53 };
// [saat, putar genggaman (rad), jari-jari genggaman, bambu terangkat, tangan kanan di lutut, tangan kiri di dahi, usapan, condong, lengkung, angguk, toleh, miring kepala, putar badan]
const LMK = [[0, -0.5, 0.031, 0, 0, 0, 0, 0.27, 0.42, 0.36, -0.1, 0, 0.02], [0.062, 0.5, 0.031, 0, 0, 0, 0, 0.25, 0.42, 0.35, -0.12, 0.02, -0.05], [0.08, 0.5, 0.043, 0, 0, 0, 0, 0.25, 0.42, 0.35, -0.12, 0.02, -0.05], [0.105, -0.5, 0.043, 0, 0, 0, 0, 0.26, 0.42, 0.36, -0.08, 0.01, 0.01], [0.122, -0.5, 0.031, 0, 0, 0, 0, 0.27, 0.43, 0.37, -0.08, 0, 0.02],
  [0.188, 0.5, 0.031, 0, 0, 0, 0, 0.25, 0.42, 0.34, -0.14, 0.03, -0.05], [0.206, 0.5, 0.043, 0, 0, 0, 0, 0.25, 0.42, 0.33, -0.15, 0.03, -0.05], [0.232, -0.5, 0.043, 0, 0, 0, 0, 0.26, 0.42, 0.35, -0.1, 0.01, 0.01], [0.25, -0.5, 0.031, 0, 0, 0, 0, 0.27, 0.43, 0.36, -0.1, 0, 0.02], [0.31, 0.5, 0.031, 0, 0, 0, 0, 0.26, 0.42, 0.36, -0.12, 0, -0.05], [0.33, 0.5, 0.043, 0, 0, 0, 0, 0.26, 0.42, 0.36, -0.12, 0, -0.05], [0.356, -0.5, 0.043, 0, 0, 0, 0, 0.27, 0.42, 0.37, -0.1, 0, 0.0], [0.374, -0.5, 0.031, 0, 0, 0, 0, 0.27, 0.43, 0.38, -0.1, 0, 0.02],
  [0.43, -0.3, 0.031, 1, 0, 0, 0, 0.33, 0.46, 0.44, -0.08, 0.08, 0.03], [0.465, -0.2, 0.031, 1, 0, 0, 0, 0.35, 0.46, 0.46, -0.06, 0.12, 0.04], [0.515, 0.5, 0.031, 0.9, 0, 0, 0, 0.33, 0.45, 0.45, -0.12, -0.08, -0.03], [0.56, 0.5, 0.031, 0, 0, 0, 0, 0.27, 0.42, 0.38, -0.12, 0, -0.03], [0.585, 0.45, 0.043, 0, 0.03, 0, 0, 0.25, 0.41, 0.33, -0.1, 0, -0.02],
  [0.64, 0.3, 0.043, 0, 1, 0.12, 0, 0.19, 0.4, 0.12, 0.0, 0, 0], [0.69, 0, 0.043, 0, 1, 1, 0, 0.175, 0.4, 0.12, 0.06, 0.05, 0.03], [0.74, 0, 0.043, 0, 1, 1, 1, 0.175, 0.4, 0.1, -0.06, -0.03, 0.02], [0.8, 0, 0.043, 0, 1, 0.1, 1, 0.18, 0.4, 0.02, 0.16, 0, 0.02], [0.85, 0, 0.043, 0, 1, 0, 0.5, 0.18, 0.4, 0.04, 0.3, 0.03, 0.05], [0.9, -0.3, 0.043, 0, 1, 0, 0, 0.2, 0.41, 0.14, 0.12, 0, 0.03], [0.965, -0.5, 0.043, 0, 0.04, 0, 0, 0.25, 0.41, 0.33, -0.08, 0, 0.02]];
const putaranLmg = (u) => { const q = (a, b) => naik(a, b, u); return Math.PI / 2 * (q(0, 0.062) + q(0.122, 0.188) + q(0.25, 0.31) + q(0.43, 0.515)); }; // sekali putaran kerja bambunya tepat berputar penuh
NK.lamang = 48;
GIAT.lamang = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'bumbung'); },
  diam(b, f) { duduk(b, f / 8, { kaki: [[-0.2, 0.082, 0.27], [0.2, 0.082, 0.27]], buka: 0.6 }); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'bumbung', V(LMG.x, LMG.y + 0.05, LMG.z - 0.02), V(LMG.x, 0.03, LMG.z + 0.16)); },
  kerja(b, f) {
    const u = ((f / NK.lamang) % 1 + 1) % 1, [th, r, nk, lp, sk, us, L, len, kp, ky, kz, py] = kunci(LMK, u), nf = napas(u, 4), g1 = goyang(u, 2), w = putaranLmg(u), a = V(LMG.x + 0.012 * nk, LMG.y + 0.05 + 0.085 * nk, LMG.z - 0.02 - 0.035 * nk), e = V(LMG.x, 0.03 + 0.085 * nk, LMG.z + 0.16 - 0.01 * nk), d = e.clone().sub(a).normalize();
    duduk(b, 0, { L: L + 0.01 * nf, lentur: len, gx: 0.01 * g1, pz: 0.018 * goyang(u, 4), py, pt: py * 0.8, nap: nf, kpl: [kp + 0.01 * nf, ky, kz + 0.02 * goyang(u, 5)], kaki: [[-0.24, 0.082, 0.25], [0.22, 0.082, 0.27]], buka: 0.75 });
    // kedua tangan istirahat di paha; letaknya ikut lutut
    const lutut = (i) => b.legs[i][1].position, paha = (i, k) => { const s = i ? 1 : -1, p = lutut(i).clone().lerp(b.legs[i][0].position, k); raih(b, i, { p: [p.x - 0.01 * s, p.y + 0.095, p.z + 0.0], d: 1, el: [s * 0.8, -0.35, -0.6], f: [-s * 0.15, 0.95, 0.25] }); return sikap(b, i); };
    const P0 = paha(0, 0.28), P1 = paha(1, 0.3);
    // tangan kanan: menggenggam bambu sedikit di bawah ujungnya, lalu berputar bersama bambunya
    const g = a.clone().addScaledVector(d, 0.1), el = V(-0.95, -0.55 - 0.25 * th, -0.35 - 0.4 * th); b.genggamBatang(0, g, d.clone().negate(), el, Math.round(r * 500) / 500); puntirTangan(b, 0, g, d, 0.8 * th, el); if (lp > 0) campurTangan(b, 0, sikap(b, 0), P0, lp, V(-0.05, 0.06, -0.02));
    // tangan kiri: punggung tangan menyeka dahi dari kiri ke kanan
    if (sk > 0) { raih(b, 1, { kpl: [0.075 - 0.085 * us, 0.052, 0.11 - 0.01 * us], el: [1, 0.1, -0.05], f: [0.1, 0.1, -1] }); campurTangan(b, 1, P1, sikap(b, 1), sk, V(0.05, 0, 0.1)); } else campurTangan(b, 1, P1, P1, 0);
    b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'bumbung', a, e, V(Math.cos(w), 0, Math.sin(w)));
  },
};
// ---- balogo: jongkok penuh sampai pantat hampir menyentuh tumit, lutut terbuka, kedua lengan di depan. Campa ditegakkan di belakang logo, ditahan jari tangan kiri; membidik sambil
// menimang-nimang, ditarik mundur, lalu disentakkan seperti menggolfkan keping. Tangan kiri terbuka, campa terangkat, mata mengikuti logo; sesudah itu logo baru dipasang dengan tangan kiri ----
export const JLG = 3.9; // jarak logo lawan dari pemain
// [saat, tangan kanan y, z, ayun campa (rad, + ujungnya ke depan), condong, angguk, toleh, pinggul naik, tangan kiri: memegang campa 1 .. terbuka 0]
const BLG = [[0, 0.335, 0.4, 0.14, 0.66, 0.5, 0.02, 0, 1], [0.13, 0.335, 0.4, 0.12, 0.66, 0.46, 0.04, 0, 1], [0.22, 0.34, 0.4, 0.13, 0.63, 0.1, -0.02, 0.004, 1], [0.28, 0.342, 0.392, 0.02, 0.63, 0.12, -0.03, 0.006, 1], [0.34, 0.338, 0.4, 0.15, 0.63, 0.13, -0.01, 0.002, 1], [0.4, 0.342, 0.392, 0.03, 0.64, 0.14, -0.02, 0.004, 1], [0.45, 0.338, 0.4, 0.15, 0.65, 0.14, 0, 0, 1],
  [0.525, 0.372, 0.35, -0.62, 0.6, 0.15, 0, 0.012, 0.9], [0.55, 0.335, 0.43, 0.28, 0.69, 0.15, 0, 0.0, 0.35], [0.575, 0.38, 0.49, 1.02, 0.7, 0.14, 0, 0.012, 0], [0.64, 0.46, 0.47, 0.2, 0.62, 0.15, 0.01, 0.03, 0], [0.71, 0.47, 0.45, -0.16, 0.5, 0.15, 0.01, 0.05, 0], [0.755, 0.52, 0.43, -0.3, 0.46, 0.12, 0.02, 0.06, 0], [0.8, 0.45, 0.42, -0.1, 0.56, 0.3, 0.16, 0.03, 0], [0.88, 0.37, 0.38, 0.05, 0.78, 0.62, 0.06, 0, 0], [0.945, 0.345, 0.395, 0.12, 0.7, 0.56, 0.02, 0, 0.4]];
// tangan kiri saat lepas dari campa: [saat, x, y, z]
const BLK = [[0.5, -0.02, 0.2, 0.44], [0.575, 0.05, 0.3, 0.5], [0.66, 0.08, 0.37, 0.45], [0.74, 0.12, 0.34, 0.4], [0.805, 0.17, 0.2, 0.18], [0.84, 0.16, 0.19, 0.2], [0.895, -0.03, 0.085, 0.49], [0.915, -0.035, 0.085, 0.49], [0.97, -0.02, 0.2, 0.44]];
NK.balogo = 56;
GIAT.balogo = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.24 * b.kaki - 0.03, 0.72 * b.kaki, 0.08], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'logo', 'logo2'); const k = b.kaki, a = V(-0.27 * k, 0.72 * k, -0.02), e = V(-0.27 * k, 0.66 * k, 0.38); pegang(b, 0, a, e, 0.1, V(-0.5, -0.6, -0.6), 0.011); b.kulitkan(0); pasang(b, 'campa', a, e); },
  diam(b, f, p) { GIAT.balogo.kerja(b, NK.balogo * (0.06 + 0.03 * Math.sin(f / 8 * PI2)), p); },
  kerja(b, f, p) {
    const u = ((f / NK.balogo) % 1 + 1) % 1, k = b.kaki / 0.701, [hy, hz, ay, L, kp, ky, nk, lp] = kunci(BLG, u), nf = napas(u, 3), g1 = goyang(u, 1), z0 = 0.5 * k;
    poseDiam(b, 0.25, { ...p, jongkok: 1.06, L: L + 0.012 * nf, lentur: 0.46 + 0.25 * (L - 0.6), gz: 0.17 * k, gy: nk * k, gx: 0.008 * g1, py: -0.06 + 0.03 * g1, pz: 0.02 * goyang(u, 3), nap: nf, kpl: [kp + 0.012 * nf, ky, 0.03 * goyang(u, 5)], tapak: [[-0.125 * k, 0, -0.03 * k, 0.1 + nk * 2, -0.38, [-0.62, 0.3, 1]], [0.125 * k, 0, 0.0, 0.04 + nk * 2, 0.34, [0.62, 0.3, 1]]] });
    const H = V(-0.07, hy, hz).multiplyScalar(k), d = V(-0.06, Math.cos(ay), -Math.sin(ay)).normalize(), a = H.clone().addScaledVector(d, 0.08 * k), e = a.clone().addScaledVector(d, -0.4); b.genggamBatang(0, H, d, V(-0.9, -0.75, -0.35), 0.0105);
    const q = kunci(BLK, u), T = V(q[0], q[1], q[2]).multiplyScalar(k).lerp(H.clone().addScaledVector(d, -0.15 * k), lp); jepitKe(b, 1, T.toArray(), [0.95, -0.55, -0.35], [-0.5, 0.5 + 0.35 * (1 - lp), 0.1]); b.kulitkan(0); pasang(b, 'campa', a, e, V(1, 0, 0));
    // logo meluncur sejak kena sentakan dan makin lambat, menghantam logo lawan, lalu logo baru dipasang tangan kiri
    const v = clamp((u - 0.55) / 0.13), s = 1 - (1 - v) ** 1.6, z = z0 + (JLG - 0.05 - z0) * s, M = b.titikJepit(1);
    if (u < 0.775) { taruh(b, 'logo', -0.07 * k + 0.07 * k * s, v > 0 ? 0.012 : 0.034, z, v * 7, v > 0 ? -1.45 * Math.min(1, v * 8) - 0.1 : -0.1); ciut(b, 'logo', 1 - naik(0.74, 0.77, u)); } else if (u < 0.905) { gantungkan(b, 'logo', M, [0, 0.028, 0], EU(-0.1, 0.1, 0)); ciut(b, 'logo', naik(0.8, 0.83, u)); } else taruh(b, 'logo', -0.07 * k, 0.034, z0, 0, -0.1);
    const r = u > 0.5 && u < 0.9 ? clamp((u - 0.672) / 0.04) : 0; taruh(b, 'logo2', 0.05 * r, 0.034 - 0.024 * r, JLG + 0.16 * r, 0.1 + 1.4 * r, -0.08 + 1.5 * r); if (u > 0.5) ciut(b, 'logo2', u < 0.9 ? 1 - naik(0.84, 0.9, u) : naik(0.9, 0.96, u));
  },
};
// ---- maayun anak: duduk di samping ayunan kain. Tangan kanan menyambut tepinya saat mendekat, mendorongnya pelan, melepas, lalu menunggu ayunan kembali; badan dan kepala ikut irama ----
const AYN = { z: 0.68, y: 1.98 };
NK.ayun = 32;
GIAT.ayun = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'ayunan'); },
  diam(b, f) { duduk(b, f / 8, { tangan: [[-0.17, 0.62, 0.27], [0.17, 0.62, 0.27]] }); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); taruh(b, 'ayunan', 0, AYN.y, AYN.z); },
  kerja(b, f) {
    // tiga ayunan tiap putaran kerja; c = 1 paling jauh, -1 paling dekat. w = tangan menempel di tepi kain
    const u = ((f / NK.ayun) % 1 + 1) % 1, a = (u * 3) % 1, c = Math.cos(a * PI2), am = 0.105 + 0.008 * Math.sin(u * PI2), th = am * c, yt = 0.98, w = naik(0.27, 0.42, a) - naik(0.7, 0.86, a), zc = AYN.z + Math.sin(th) * (AYN.y - yt) - 0.2, yc = AYN.y - Math.cos(th) * (AYN.y - yt), zh = 0.435, z = zh + (zc - zh) * w, y = yc + (1 - w) * 0.03, nf = napas(u, 2), ir = Math.cos((a - 0.12) * PI2), lk = naik(0.36, 0.44, u) - naik(0.58, 0.68, u);
    duduk(b, 0, { L: 0.1 + 0.045 * ir, lentur: 0.27 + 0.03 * ir, gx: 0.008 * goyang(u, 2), pz: 0.02 * Math.sin(u * PI2), sp: 0.02 * goyang(u, 4), pt: 0.05 + 0.05 * ir, nap: nf, kpl: [0.2 - 0.12 * lk + 0.025 * ir, -0.12 + 0.5 * lk + 0.03 * goyang(u, 1), 0.07 * Math.sin((a + 0.1) * PI2)], tangan: [[-0.1, y, z], [0.17, 0.62, 0.27]] });
    jepitKe(b, 0, [-0.1, y, z], [-0.85, -0.7, -0.3], [0.05, 0.75 + 0.12 * (1 - w), -0.65 + 0.2 * (1 - w)]); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); taruh(b, 'ayunan', 0, AYN.y, AYN.z, 0, -th);
  },
};
// ---- mendayung jukung: duduk di buritan; daun dayung masuk air di depan, ditarik ke belakang, diangkat, lalu maju lagi ----
const DUDUK_J = { hip: [0, 0.37, 0], L: 0.1, lentur: 0.28, kaki: [[-0.1, 0.14, 0.37], [0.1, 0.14, 0.39]], buka: 0.2, ft: 0, siku: 0.5 };
const DAYUNG = [[0, 0.496, -0.1, -0.87, 0.382, 0.15], [0.12, 0.359, -0.34, -0.75, 0.403, 0.13], [0.3, 0.034, -0.42, -0.71, 0.377, 0.02], [0.46, -0.291, -0.34, -0.75, 0.335, -0.07], [0.56, -0.428, -0.1, -0.97, 0.324, -0.08], [0.7, -0.163, 0.173, -1.35, 0.329, -0.02], [0.86, 0.308, 0.133, -1.21, 0.356, 0.1]], PGY = 1.412, SRG = 0.8; // daun dayung z y x, tangan atas z, condong; panjang dayung; serong gagang T terhadap daunnya
const oleng = (b, u, k = 'jukung') => taruh(b, k, 0, 0.006 * Math.sin(u * PI2), 0, 0, 0);
NK.jukung = 32;
GIAT.jukung = {
  jalan(b, f, p) { GIAT.jukung.kerja(b, f, p); }, diam(b, f, p) { GIAT.jukung.kerja(b, 0, p); },
  kerja(b, f) {
    // tiga kayuhan tiap putaran kerja. Bahu kanan maju saat daunnya masuk air lalu badan memutar balik menariknya; di kayuhan ketiga menoleh ke tepian
    const U = ((f / NK.jukung) % 1 + 1) % 1, u = (U * 3) % 1, [ez, ey, ex, az, L] = kunci(DAYUNG, u), pt = 0.13 * Math.cos((u - 0.06) * PI2), lk = naik(0.62, 0.7, U) - naik(0.88, 0.97, U); b.headQ = 0; duduk(b, 0, { ...DUDUK_J, L: 0.02 + L * 0.8, lentur: 0.24 + L * 0.5, pt, pz: 0.02 * Math.sin((u + 0.1) * PI2), sp: 0.02 * Math.sin(u * PI2), nap: napas(U, 3), kpl: [-0.03 + 0.25 * L + 0.02 * goyang(U, 1), 0.04 * goyang(U, 3) + 0.5 * lk, 0.02 * Math.sin(u * PI2)], tangan: [[-0.36, 0.6, 0.35], [-0.16, 0.9, az]] });
    // tangan kiri menekan gagang T dari atas, di depan dada dan di atas air, lalu tangan kanan menggenggam batangnya di luar lutut dengan jempol ke atas
    const a = V(-0.159, 0.858, az), e = a.clone().addScaledVector(V(ex, ey, ez).sub(a).normalize(), PGY), d = V().subVectors(a, e).normalize(), X = V(1, 0, 0).addScaledVector(d, -d.x).normalize(), x = X.clone().multiplyScalar(-Math.cos(SRG)).addScaledVector(V().crossVectors(X, d), -Math.sin(SRG));
    b.genggamBatang(1, a.clone().addScaledVector(d, 0.01), x, V(0.9, -0.5, -0.3), 0.0135); genggamTegak(b, 0, a, e, 0.38, V(-0.9, -0.5, -0.45), 0.0145); b.kulitkan(0); pasang(b, 'dayung', a, e, V(1, 0, 0)); oleng(b, u);
  },
};
// ---- malunta (menjala): berdiri di jukung, jala digendong, diayun, dilempar sampai terbuka bundar, tenggelam, lalu ditarik pelan-pelan ----
// [saat, tangan kanan x y z, tangan kiri x y z, condong, putar badan, tekuk]
const LUNTA = [[0, -0.2, 1.05, 0.28, 0.16, 1.1, 0.32, 0.06, 0, 0.05], [0.14, -0.22, 1.05, 0.26, 0.14, 1.12, 0.3, 0.05, -0.1, 0.06], [0.25, -0.36, 0.95, 0.02, -0.04, 1.02, 0.24, 0.1, -0.62, 0.16], [0.29, -0.37, 0.93, 0.0, -0.05, 1.0, 0.23, 0.1, -0.68, 0.18], [0.35, -0.12, 1.3, 0.5, 0.24, 1.28, 0.46, 0.2, 0.35, 0.05], [0.4, -0.16, 1.24, 0.52, 0.34, 1.2, 0.42, 0.17, 0.42, 0.06], [0.5, -0.12, 1.0, 0.4, 0.14, 1.0, 0.36, 0.08, 0.05, 0.08], [0.58, -0.08, 0.86, 0.5, 0.08, 0.98, 0.26, 0.24, 0, 0.1], [0.65, -0.1, 1.0, 0.24, 0.06, 0.84, 0.52, 0.26, 0, 0.12], [0.72, -0.08, 0.84, 0.52, 0.08, 1.0, 0.26, 0.26, 0, 0.1], [0.79, -0.1, 1.0, 0.24, 0.06, 0.84, 0.52, 0.24, 0, 0.12], [0.87, -0.12, 0.9, 0.48, 0.1, 0.96, 0.3, 0.2, 0, 0.08], [0.95, -0.18, 1.04, 0.3, 0.15, 1.06, 0.34, 0.08, 0, 0.06]];
NK.lunta = 56;
GIAT.lunta = {
  jalan(b, f, p) { GIAT.lunta.kerja(b, 0, p); }, diam(b, f, p) { GIAT.lunta.kerja(b, 0, p); },
  kerja(b, f, p) {
    const u = ((f / NK.lunta) % 1 + 1) % 1, [hx, hy, hz, kx, ky, kz, L, py, jk] = kunci(LUNTA, u), nf = napas(u, 3), tr = naik(0.56, 0.62, u) - naik(0.88, 0.95, u), lh = naik(0.28, 0.34, u) - naik(0.46, 0.54, u), yp = Math.sin((u - 0.58) / 0.14 * PI2); // tr: menarik tali; lh: mata mengikuti jala yang terbang; yp: irama tarikan
    poseDiam(b, 0.25, { ...p, gy: 0.06, L: L + 0.025 * tr * yp, py: py * 0.62, pt: py * 0.3 + 0.07 * tr * yp, gx: 0.02 * Math.sin(py * 2) + 0.015 * goyang(u, 2), gz: 0.03 * lh, pz: 0.02 * goyang(u, 5), nap: nf, lentur: 0.14 + L * 0.7, jongkok: jk, kpl: [0.2 + 0.18 * tr - 0.14 * lh + 0.02 * nf, -py * 0.72 * (1 - lh) - 0.2 * lh + 0.06 * goyang(u, 1), 0.03 * goyang(u, 3)], tapak: [[-0.14, 0.0, -0.14, 0, -0.35, [-0.25, 0.1, 1]], [0.14, 0.0, 0.18, 0, 0.15, [0.2, 0.1, 1]]], tg: [{ p: [hx, hy, hz], d: 1, el: [-0.85, -0.65, -0.2], f: [0.25, 0.6, -0.6] }, { p: [kx, ky, kz], d: 1, el: [0.85, -0.65, -0.2], f: [-0.25, 0.6, -0.6] }] });
    const A = jepitKe(b, 0, [hx, hy, hz], [-0.85, -0.65, -0.2], [0.25, 0.6, -0.6]), B = jepitKe(b, 1, [kx, ky, kz], [0.85, -0.65, -0.2], [-0.25, 0.6, -0.6]); b.kulitkan(0); const t = clamp((u - 0.345) / 0.11), lt = u > 0.345 && u < 0.94, J = V(0.15, 0, 3.35);
    // tergulung di tangan, terbang sambil membuka, lalu menghilang di bawah air
    if (!lt) { const c = A.clone().lerp(B, 0.5), q = u >= 0.94 ? (u - 0.9) / 0.1 : 1; taruh(b, 'gulung', c.x, c.y + 0.02, c.z + 0.02, Math.atan2(B.x - A.x, B.z - A.z) - Math.PI / 2); b.bd.gulung.scale(V(1, q, 1)); } else hilang(b, 'gulung');
    if (lt && u < 0.56) { const k = 0.14 + 0.86 * Math.min(1, t * 1.25), y = t < 1 ? 1.15 + 1.35 * t - 2.46 * t * t : 0.04 - Math.max(0, u - 0.47) * 4, x = A.x + (J.x - A.x) * t, z = A.z + (J.z - A.z) * t; taruh(b, 'jala', x, y, z, t * 1.3, 0.35 * (1 - t)); b.bd.jala.scale(V(k, 1.6 - 0.9 * t, k)); } else hilang(b, 'jala');
    if (lt) { const q = clamp((u - 0.58) / 0.34), e = t < 1 ? V(A.x + (J.x - A.x) * t, Math.max(0.1, 1.45 + 1.35 * t - 2.46 * t * t), A.z + (J.z - A.z) * t) : V(J.x, -0.05, J.z - q * 2.2), d = e.distanceTo(B); pasang(b, 'talij', B, e); b.bd.talij.scale(V(1, d, 1)); } else hilang(b, 'talij'); oleng(b, u * 2, 'jukung2');
  },
};

// ==================== alat yang dipegang ====================
const lingkar = (r, n, y) => Array.from({ length: n }, (_, i) => { const a = -i / n * PI2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
// jukung: batang kayu ramping, lancip di dua ujungnya. y = 0 di muka air
function geoJukung(z0, z1, isi) {
  const g = new Geo(), n = 9, P = []; for (let i = 0; i <= n; i++) { const t = i / n, q = t * 2 - 1, w = 0.37 * Math.sqrt(Math.max(0, 1 - q * q * q * q)) + 0.02, h = 0.2 + 0.17 * q * q * q * q, d = -0.17 + 0.25 * q * q * q * q; P.push([z0 + (z1 - z0) * t, w, h, d]); }
  const lr = P.map(([z, w, h, d]) => [[-w, h, z], [-w * 0.9, (h + d) * 0.45, z], [-w * 0.5, d, z], [w * 0.5, d, z], [w * 0.9, (h + d) * 0.45, z], [w, h, z]]), dl = P.map(([z, w, h, d], i) => { const x = Math.max(0.004, w - 0.025), u = i % n ? w * 0.84 : 0.004, y = Math.max(0.07, d + 0.02); return [[-x, h, z], [-u, y, z], [u, y, z], [x, h, z]]; }); // ujung dalamnya bertemu di satu garis
  for (let i = 0; i < n; i++) { g.s('woodold', 0x8a6a4c, 0.75); for (let j = 0; j < 5; j++) g.quad(lr[i][j], lr[i][j + 1], lr[i + 1][j + 1], lr[i + 1][j], [0, 0, 1, 0.3]); g.s('wood', 0xa07a52, 0.8); for (let j = 0; j < 3; j++) g.quad(dl[i][j + 1], dl[i][j], dl[i + 1][j], dl[i + 1][j + 1], [0, 0, 1, 0.3]); g.s('wood', 0x6a4a30, 0.7); g.quad(lr[i][0], lr[i + 1][0], dl[i + 1][0], dl[i][0]).quad(dl[i][3], dl[i + 1][3], lr[i + 1][5], lr[i][5]); }
  g.s('woodold', 0x8a6a4c, 0.75); for (const i of [0, n]) for (const j of [0, 1]) { const q = lr[i], c = [q[j], q[j + 1], q[4 - j], q[5 - j]]; g.quad(...c).quad(...c.reverse()); } // ujungnya tertutup
  g.s('wood', 0x7a5638, 0.75); for (const z of isi) g.box(0, 0.12, z, 0.62, 0.025, 0.16, 1); return g;
}
Object.assign(BENDA2, {
  // pengaduk dodol: gagang bulat, daunnya pipih seperti dayung di ujung bawah
  pengaduk: () => new Geo().s('wood', 0xa87c4e, 0.7).cyl([0, 0, 0], [0, 0.24 - TSK, 0], 0.0165, 0.0185, 8).cyl([0, 0.26 - TSK, 0], [0, 0.16 - TSK, 0], 0.02, 0.026, 8).box(0, -TSK, 0, 0.1, 0.28, 0.018, 0.6).s('white', 0x2a140a, 0.25).box(0, -TSK - 0.002, 0, 0.104, 0.16, 0.022),
  ktpt: () => { const g = ketupat(new Geo(), 0.05, 0, 4, 0); for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44, x = Math.sin(a), y = Math.cos(a); pita(g, [x * 0.035, 0.035 * y + 0.02, 0.006 * (i - 2.5)], [x * 0.1, 0.1 * y + 0.04, 0.02 * (i - 2.5)], [x * 0.2, 0.1 * y - 0.01 + 0.02 * (i % 2), 0.03 * (i - 2.5)], 0.017, i % 2 ? 0xb8c858 : 0xd0d888); } return g; },
  janur: () => new Geo().s('white', 0xc2cf68, 0.5).box(0, -0.12, 0, 0.018, 0.24, 0.0018),
  kipasb: () => { const g = new Geo().s('wood', 0xb08a5a, 0.8).cyl([0, 0.06, 0], [0, -0.13, 0], 0.0115, 0.009, 7); g.s('gedek', 0xe0c68c, 0.85).box(0, -0.32, 0, 0.23, 0.22, 0.006, 3); return g.s('kain', 0x9a2c30, 0.9).box(0, -0.325, 0, 0.24, 0.014, 0.009).box(-0.115, -0.325, 0, 0.012, 0.23, 0.009).box(0.115, -0.325, 0, 0.012, 0.23, 0.009); },
  bumbung: () => bumbung(new Geo(), 0.66, 1),
  campa: () => new Geo().s('wood', 0xc8a464, 0.6).box(0, -0.4, 0, 0.02, 0.4, 0.008, 0.5),
  logo: () => keping(0x4a2e1c), logo2: () => keping(0x6a4426),
  // ayunan kain: dua tali dari palang, kain panjang melengkung, bayi berselimut di dalamnya. Asalnya di palang
  ayunan: () => {
    const g = new Geo(), H = -AYN.y, n = 8, m = 6, P = (i, j) => { const t = i / n * 2 - 1, v = j / m * 2 - 1, tp = 1 - t * t, y = H + 0.62 + 0.66 * Math.pow(Math.abs(t), 1.7) + 0.3 * v * v * tp + 0.02; return [t * 0.44, y, v * (0.03 + 0.17 * tp)]; };
    g.s('wood', 0xc8b080, 0.9); for (const s of [-1, 1]) g.path([[s * 0.05, 0, 0], [s * 0.27, -0.42, 0], [s * 0.44, H + 1.32, 0]], 0.009, 5); g.s('songket2', 0xffffff, 0.85); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], uv = [i / n * 1.2, j / m, (i + 1) / n * 1.2, (j + 1) / m]; g.quad(q[0], q[1], q[2], q[3], uv).quad(q[3], q[2], q[1], q[0], uv); }
    return g.s('kain', 0xf2e6c8, 0.9).push(0.03, H + 0.795, 0, 0, 0, 0.12).ball(0, 0, 0, 0.145, 0.07, 0.08, 9, 6).pop().s('white', 0xc08a64, 0.6).ball(-0.165, H + 0.868, 0, 0.062, 0.062, 0.058, 9, 7).s('kain', 0xf0f0e8, 0.9).ball(-0.187, H + 0.883, 0, 0.058, 0.06, 0.06, 8, 6);
  },
  jukung: () => geoJukung(-0.85, 3.6, [0.95, 2.1]).s('wood', 0x7a5638, 0.75).box(0, 0.21, -0.05, 0.66, 0.03, 0.26, 1).push(0, 0.1, 1.55).s('gedek', 0xd0ac74, 0.9).cyl([0, 0, 0], [0, 0.2, 0], 0.16, 0.22, 12, true, 4, 1).s('sayur', 0x8ab04a, 0.8).ball(0.06, 0.2, 0.03, 0.1, 0.07, 0.1, 8, 5).ball(-0.07, 0.2, -0.04, 0.09, 0.07, 0.09, 8, 5).s('white', 0xd8b03c, 0.6).ball(0.0, 0.22, 0.1, 0.06, 0.05, 0.05, 7, 5).pop(),
  jukung2: () => geoJukung(-2.1, 2.3, [-1.1, 1.3]).push(0, 0.1, -0.75).s('gedek', 0xb8945c, 0.9).cyl([0, 0, 0], [0, 0.24, 0], 0.13, 0.17, 10, true, 4, 1).pop(),
  dayung: () => { const g = new Geo().s('wood', 0xa8804e, 0.7).cyl([0, 0.01, 0], [0, -0.92, 0], 0.0145, 0.0145, 7).cyl([-0.06 * Math.cos(SRG), 0.01, -0.06 * Math.sin(SRG)], [0.06 * Math.cos(SRG), 0.01, 0.06 * Math.sin(SRG)], 0.0135, 0.0135, 9); g.loft([[-0.88, 0.02], [-0.98, 0.065], [-1.2, 0.082], [-1.33, 0.06], [-1.38, 0.015]].map(([y, w]) => [[w, y, 0], [0, y, 0.011], [-w, y, 0], [0, y, -0.011]])); return g; },
  // jala: kerucut tipis dari benang, dengan pemberat di tepinya
  jala: () => { const g = new Geo().s('white', 0xe6e8e2, 0.7), R = 1.55, Y = (r) => 0.3 * (1 - r) ** 1.4; for (let i = 0; i < 14; i++) { const a = i / 14 * PI2; g.path([0, 0.5, 1].map((r) => [Math.cos(a) * r * R, Y(r), Math.sin(a) * r * R]), 0.0065, 3, false); } for (const r of [0.3, 0.55, 0.78, 1]) g.path([...Array(15)].map((_, i) => { const a = i / 14 * PI2; return [Math.cos(a) * r * R, Y(r), Math.sin(a) * r * R]; }), r === 1 ? 0.016 : 0.006, 3, false); return g; },
  gulung: () => { const g = new Geo().s('white', 0xd8dcd4, 0.85); for (let i = 0; i < 7; i++) { const a = i * 0.9, x = (i - 3) * 0.035; g.path([[x, 0.02, 0], [x + 0.015 * Math.sin(a), -0.28, 0.035 * Math.cos(a)], [x * 1.25, -0.56 - 0.03 * (i % 3), 0.03 * Math.sin(a * 2)]], [0.02, 0.03, 0.022], 5); } return g; },
  talij: () => new Geo().s('white', 0xe0dcc8, 0.9).cyl([0, 0, 0], [0, -1, 0], 0.006, 0.006, 4, false),
});
// seruas bambu berisi ketan; ujungnya ditutup daun pisang, bawahnya hangus. Pangkal di y = 0
function bumbung(g, L, tg = 0) { return g.s('white', tg ? 0x8a9a4a : 0x94a050, 0.5).cyl([0, 0, 0], [0, -L * 0.55, 0], 0.031, 0.031, 10).s('white', 0x5a4a2a, 0.7).cyl([0, -L * 0.55, 0], [0, -L * 0.8, 0], 0.0312, 0.0312, 10, false).s('white', 0x1e1812, 0.9).cyl([0, -L * 0.8, 0], [0, -L, 0], 0.0314, 0.031, 10).s('white', 0x6f7a36, 0.55).cyl([0, -L * 0.34, 0], [0, -L * 0.36, 0], 0.034, 0.034, 10).s('white', 0x3f6a2c, 0.6).cyl([0, 0.014, 0], [0, -0.002, 0], 0.02, 0.0285, 8).path([[0.012, 0.008, 0], [0.03, 0.03, 0.004], [0.052, 0.022, 0.006], [0.066, 0.0, 0.004]], [0.009, 0.011, 0.008, 0.002], 4, false); }
// logo: keping tempurung segi lima
function keping(w) { const g = new Geo().s('wood', w, 0.45), P = [[0, 0.034], [-0.034, 0.008], [-0.021, -0.032], [0.021, -0.032], [0.034, 0.008]]; return g.loft([-0.0065, 0.0065].map((z) => P.map(([x, y]) => [x, y, z]))); }

// ==================== benda di tempatnya ====================
const kayu = (g, x, z, yaw, n, l = 0.7) => { g.push(x, 0, z, yaw); for (let i = 0; i < n; i++) g.s('woodold', [0x9a7a5a, 0x7a5c42, 0xb0906a][i % 3], 0.9).cyl([-l / 2, 0.035 + 0.06 * Math.floor(i / 5), ((i % 5) - 2) * 0.075], [l / 2, 0.035 + 0.06 * Math.floor(i / 5), ((i % 5) - 2) * 0.075 + 0.02 * (i % 2)], 0.035, 0.031, 6); g.pop(); };
const atapS = (g, w, d, h0, h1) => { g.s('woodold', 0xe0c8a8, 0.85); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * w * 0.46, 0, z * d * 0.44, 0.08, z > 0 ? h1 : h0, 0.08, 1); for (const x of [-1, 0, 1]) g.path([[x * w * 0.46, h0, -d * 0.5], [x * w * 0.46, h1, d * 0.5]], 0.035, 4); for (const [z, h] of [[-0.44, h0], [0.44, h1]]) g.box(0, h - 0.02, z * d, w * 0.96, 0.07, 0.06, 1); g.s('seng', 0xb8b4ac, 0.6, 0.35); const y = 0.06, a = [-w / 2, h0 + y, -d * 0.54], b = [-w / 2, h1 + y, d * 0.54], c = [w / 2, h1 + y, d * 0.54], e = [w / 2, h0 + y, -d * 0.54]; g.quad(a, b, c, e, [0, 0, 2, 2]); g.quad(e, c, b, a, [0, 0, 2, 2]); };
// dapur dodol: tungku bata, kawah besi besar berisi dodol hitam mengilap, api kayu di bawahnya, dan atap seng. Asalnya di tempat berdiri pengaduk
function geoDodol() {
  const g = new Geo(), { z, r, y } = KAWAH, n = 20; g.push(0, 0, z);
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * PI2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.5) continue; for (let k = 0; k < 5; k++) { const t = a + (k % 2) * 0.1; g.push(Math.cos(t) * (r - 0.02), k * 0.108, Math.sin(t) * (r - 0.02), Math.PI / 2 - t).s('brick', k > 3 ? 0xc8a890 : 0xffffff, 0.95).box(0, 0, 0, 0.22, 0.104, 0.11, 0.4).pop(); } }
  const K = [[r + 0.045, y + 0.01], [r + 0.02, y], [r * 0.9, y - 0.12], [r * 0.66, y - 0.22], [r * 0.3, y - 0.27]]; g.s('white', 0x2c2a2a, 0.5, 0.6).loft(K.map(([a, b]) => lingkar(a, n, b - 0.01)), { capA: false }); const L = K.map(([a, b]) => lingkar(a - 0.012, n, b + 0.004)); for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n; g.quad(L[i][j], L[i][e], L[i + 1][e], L[i + 1][j]); } const KL = lingkar(r + 0.045, n, y), DL = L[0]; for (let j = 0; j < n; j++) { const e = (j + 1) % n; g.quad(KL[j], KL[e], DL[e], DL[j]); }
  const D = [[0.36, 0], [0.3, 0.014], [0.2, 0.006], [0.1, 0.02], [0.002, 0.012]].map(([a, h], k) => lingkar(a * 1.16, n, y - 0.2 + h).map(([X, Y, Z], i) => [X, Y + 0.008 * Math.sin(i / n * PI2 * 2 + k), Z])); g.s('white', 0x24100a, 0.16).loft(D); for (const s of [-1, 1]) g.s('white', 0x2c2a2a, 0.5, 0.6).path([[s * (r + 0.02), y, -0.08], [s * (r + 0.1), y + 0.03, -0.07], [s * (r + 0.1), y + 0.03, 0.07], [s * (r + 0.02), y, 0.08]], 0.011, 5);
  g.s('white', 0x1a1210, 0.95).cyl([0, 0, 0], [0, 0.02, 0], r * 0.9, r * 0.9, 14); g.s('white', 0xff5a14, 0.6, 2); for (let i = 0; i < 16; i++) g.ball(Math.cos(i * 2.4) * 0.042 * (i % 4), 0.035, 0.2 + Math.sin(i * 2.4) * 0.05 * (i % 4), 0.028, 0.02, 0.024, 6, 4); for (let i = 0; i < 4; i++) g.s('woodold', 0x8a6a4c, 0.9).cyl([(i - 1.5) * 0.08, 0.06, 0.2], [(i - 1.5) * 0.14, 0.05, 1.05], 0.036, 0.04, 6);
  g.pop(); kayu(g, 1.15, 1.35, 1.45, 13, 0.8);
  // meja kecil berisi dodol yang sudah dibungkus
  g.push(-1.2, 0, 1.2, 0.1).s('woodold', 0xe8ccaa, 0.75).box(0, 0.6, 0, 0.5, 0.035, 0.9, 1); for (const a of [-1, 1]) for (const c of [-1, 1]) g.box(a * 0.21, 0, c * 0.4, 0.045, 0.6, 0.045, 1); for (let i = 0; i < 18; i++) g.s('white', [0x3a1a10, 0xc83028, 0xe8b030][i % 3], 0.35).push(((i % 3) - 1) * 0.14, 0.635 + 0.05 * Math.floor(i / 9), (Math.floor(i / 3) % 3 - 1) * 0.24, 0.1 * (i % 4)).cyl([-0.055, 0.025, 0], [0.055, 0.025, 0], 0.025, 0.025, 8).pop(); g.pop();
  g.push(0, 0, 0.75); atapS(g, 3.5, 3.4, 2.15, 2.6); g.pop(); return g.build();
}
// lapak ketupat: meja rendah berisi ketupat, untaian ketupat di palang, dan bakul janur. Asalnya di tempat duduk penganyam
function geoKetupat() {
  const g = new Geo(); g.push(0.02, 0, 0.98).s('woodold', 0xe8ccaa, 0.75).box(0, 0.44, 0, 1.35, 0.035, 0.55, 1.2); for (const a of [-1, 1]) for (const c of [-1, 1]) g.box(a * 0.62, 0, c * 0.23, 0.05, 0.44, 0.05, 1); g.s('white', 0x3f7a34, 0.6).box(-0.3, 0.476, 0, 0.66, 0.004, 0.46).s('gedek', 0xd8b878, 0.9).cyl([0.38, 0.476, 0], [0.38, 0.53, 0], 0.2, 0.24, 16, true, 5, 1);
  for (let i = 0; i < 22; i++) { const k = i < 15; g.push(k ? -0.55 + (i % 5) * 0.125 : 0.38 + Math.cos(i * 1.05) * 0.1, k ? 0.508 : 0.55 + 0.03 * (i % 2), k ? (Math.floor(i / 5) - 1) * 0.15 : Math.sin(i * 1.05) * 0.1, i * 1.3, -Math.PI / 2); ketupat(g, k ? 0.056 : 0.05, k ? 0 : 1, 3, k ? 0.05 : 0); g.pop(); } g.pop();
  for (const x of [-0.78, 0.82]) g.s('wood', 0xb89a62, 0.75).cyl([x, 0, 1.42], [x, 1.72, 1.42], 0.022, 0.02, 7); g.cyl([-0.86, 1.68, 1.42], [0.9, 1.68, 1.42], 0.02, 0.02, 7); for (let u = 0; u < 5; u++) { const x = [-0.68, -0.46, 0.42, 0.62, 0.8][u], m = 8; g.s('wood', 0xc8b080, 0.9).cyl([x, 1.7, 1.42], [x, 1.5, 1.42], 0.006, 0.006, 5).ball(x, 1.5, 1.42, 0.017, 0.022, 0.017, 7, 5); // seikat ketupat: ekor-ekor daunnya disatukan dengan tali, ketupatnya berdesakan di bawah
    for (let k = 0; k < m; k++) { const a = k * 2.4 + u, t = Math.floor(k / 3), R = 0.052 + 0.012 * (k % 2), X = x + Math.cos(a) * R, Z = 1.42 + Math.sin(a) * R, Y = 1.33 - 0.07 * t - 0.012 * (k % 3); pita(g, [x, 1.5, 1.42], [x + Math.cos(a) * 0.02, (1.5 + Y) / 2 + 0.05, 1.42 + Math.sin(a) * 0.02], [X, Y + 0.06, Z], 0.02, k % 2 ? 0xa8bc48 : 0xc8cc78); g.push(X, Y, Z, Math.PI / 2 - a, 0.12 + 0.1 * (k % 3), 0.16 * Math.sin(k * 3 + u)); ketupat(g, 0.05 + 0.0021 * (k % 3), 0, 3, 0.055); g.pop(); } }
  g.push(-0.52, 0, 0.28).s('gedek', 0xd0ac74, 0.9).cyl([0, 0, 0], [0, 0.26, 0], 0.14, 0.19, 12, true, 4, 1.2).s('white', 0xb4c45a, 0.6); for (let i = 0; i < 12; i++) { const a = i * 2.4; g.path([[Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05], [Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12], [Math.cos(a) * 0.27, 0.5 - 0.02 * (i % 4), Math.sin(a) * 0.27]], [0.007, 0.006, 0.002], 3, false); } g.pop(); return g.build();
}
// haruan dibelah, dijepit bilah bambu
const ikan = (g, x, z, yaw) => { g.push(x, 0.865, z, yaw); g.s('sisik', 0x8a5a34, 0.5); const R = [[-0.17, 0.008], [-0.13, 0.045], [-0.03, 0.062], [0.08, 0.05], [0.15, 0.018], [0.2, 0.04]]; g.loft(R.map(([p, w]) => [[w, 0, p], [0, 0.017, p], [-w, 0, p], [0, -0.012, p]])); g.s('wood', 0xc8a870, 0.8).cyl([0, 0.02, -0.34], [0, 0.02, 0.26], 0.006, 0.006, 5).cyl([-0.055, 0.02, 0.0], [0.055, 0.02, 0.0], 0.0045, 0.0045, 5); g.pop(); };
// panggangan: separuh drum berkaki besi, bara menyala, haruan berjajar. Asalnya di tempat berdiri pemanggang
function geoPanggang() {
  const g = new Geo(), z = 0.72, n = 10; g.push(0, 0, z); const B = [], D = []; for (const x of [-0.62, 0.62]) { B.push(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [x, 0.84 - Math.sin(a) * 0.24, Math.cos(a) * 0.25]; })); D.push(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [x * 0.985, 0.845 - Math.sin(a) * 0.225, Math.cos(a) * 0.235]; })); }
  g.s('karat', 0x5a5654, 0.7, 0.4); for (let i = 0; i < n; i++) { g.quad(B[1][i], B[0][i], B[0][i + 1], B[1][i + 1]).quad(B[0][i], B[1][i], B[1][i + 1], B[0][i + 1]); } for (const q of B) for (let i = 1; i < n; i++) { g.tri3(q[0], q[i], q[i + 1]); g.tri3(q[i + 1], q[i], q[0]); } for (const x of [-0.55, 0.55]) for (const c of [-1, 1]) g.cyl([x, 0.7, c * 0.16], [x * 1.05, 0, c * 0.25], 0.014, 0.014, 6);
  g.s('white', 0x2a2220, 0.95).box(0, 0.72, 0, 1.2, 0.03, 0.38); for (let i = 0; i < 46; i++) { const a = Math.sin(i * 12.99) * 43758.5, u = a - Math.floor(a), b = Math.sin(i * 78.2) * 9631.3, v = b - Math.floor(b); g.s('white', i % 3 ? 0xff5a14 : 0x3a302c, 0.6, i % 3 ? 2 : 0).ball((u - 0.5) * 1.12, 0.757, (v - 0.5) * 0.34, 0.026, 0.018, 0.022, 5, 4); }
  g.s('white', 0x8a8c90, 0.5, 0.6); for (let i = 0; i < 15; i++) g.cyl([-0.56 + i * 0.08, 0.848, -0.25], [-0.56 + i * 0.08, 0.848, 0.25], 0.0035, 0.0035, 4, false); for (let i = 0; i < 6; i++) ikan(g, -0.47 + i * 0.188, -0.01, 0.04 * (i % 3 - 1)); g.pop();
  // meja saji: haruan matang di atas daun pisang dan sambal
  g.push(1.15, 0, 0.55, 0.15).s('woodold', 0xe8ccaa, 0.75).box(0, 0.68, 0, 0.62, 0.035, 0.5, 1); for (const a of [-1, 1]) for (const c of [-1, 1]) g.box(a * 0.27, 0, c * 0.21, 0.045, 0.68, 0.045, 1); g.s('white', 0x3f7a34, 0.55).box(0, 0.716, 0, 0.55, 0.004, 0.42); g.push(0, -0.13, 0); ikan(g, -0.06, -0.1, 1.5); ikan(g, -0.08, 0.06, 1.65); g.pop(); g.s('white', 0xf0ece0, 0.3).cyl([0.19, 0.716, 0.06], [0.19, 0.76, 0.06], 0.045, 0.07, 12).s('white', 0xb8301c, 0.4).cyl([0.19, 0.745, 0.06], [0.19, 0.752, 0.06], 0.06, 0.062, 12).pop();
  g.push(-0.95, 0, 0.5).s('karung', 0xffffff, 0.95).ball(0, 0.2, 0, 0.2, 0.26, 0.18, 9, 6).s('white', 0x1c1a1a, 0.95).ball(0, 0.43, 0, 0.11, 0.05, 0.1, 7, 4).pop(); return g.build();
}
// lamang: dua baris bambu bersandar di palang besi, apinya memanjang di tengah. Asalnya di tempat duduk pembakar
function geoLamang() {
  const g = new Geo(), z1 = LMG.z + 0.02, z2 = z1 + 0.66, zt = (z1 + z2) / 2; g.s('white', 0x4a3a30, 0.95).box(0, 0, zt, 2.1, 0.012, 0.5); for (let i = 0; i < 34; i++) { const a = Math.sin(i * 12.99) * 43758.5, u = a - Math.floor(a); g.s('white', i % 3 ? 0xff5a14 : 0x2a2422, 0.6, i % 3 ? 2 : 0).ball(-0.95 + i * 0.0575, 0.03, zt + (u - 0.5) * 0.2, 0.035, 0.022, 0.03, 5, 4); } for (let i = 0; i < 5; i++) g.s('woodold', 0x5a4232, 0.95).cyl([-0.95 + i * 0.38, 0.05, zt - 0.08], [-0.55 + i * 0.38, 0.06, zt + 0.07], 0.032, 0.028, 6);
  g.s('karat', 0x6a6460, 0.6, 0.5); for (const z of [z1, z2]) { g.cyl([-1.12, 0.47, z], [1.12, 0.47, z], 0.012, 0.012, 6); for (const x of [-1.1, 1.1]) g.cyl([x, 0, z], [x, 0.49, z], 0.014, 0.014, 6); }
  for (let i = 0; i < 24; i++) { const x = -1.0 + i * 0.087; for (const s of [-1, 1]) { if (s < 0 && Math.abs(x - LMG.x) < 0.07) continue; const zb = s < 0 ? z1 : z2, a = [x, LMG.y + 0.05 + 0.012 * ((i * 5) % 3), zb + s * 0.045], d = s < 0 ? 0.235 : -0.235; g.push(a[0], a[1], a[2], 0, -Math.atan2(d, 0.62)); bumbung(g, 0.64); g.pop(); } }
  // yang sudah matang ditumpuk di meja
  g.push(1.65, 0, 0.5, -0.2).s('woodold', 0xe8ccaa, 0.75).box(0, 0.6, 0, 0.55, 0.035, 0.8, 1); for (const a of [-1, 1]) for (const c of [-1, 1]) g.box(a * 0.23, 0, c * 0.35, 0.045, 0.6, 0.045, 1); for (let i = 0; i < 9; i++) { g.push(-0.2 + (i % 5) * 0.08 + (i > 4 ? 0.04 : 0), 0.667 + (i > 4 ? 0.055 : 0), -0.32, 0, -Math.PI / 2); bumbung(g, 0.62); g.pop(); } g.pop(); kayu(g, -1.6, 0.9, 1.3, 9); return g.build();
}
// gelanggang balogo: garis pasang dengan dua logo lain yang berdiri, dan garis pemain
function geoBalogo() { const g = new Geo().s('white', 0xe8e0cc, 0.95); g.box(0, 0.003, JLG, 1.5, 0.004, 0.035).box(0, 0.003, 0.5, 0.9, 0.004, 0.03); for (const x of [-0.5, 0.5]) g.push(x, 0.034, JLG, 0.1, -0.08).s('wood', 0x6a4426, 0.45).loft([-0.0065, 0.0065].map((z) => [[0, 0.034, z], [-0.034, 0.008, z], [-0.021, -0.032, z], [0.021, -0.032, z], [0.034, 0.008, z]])).pop(); return g.build(); }
// palang ayunan dari kayu, tiangnya bersilang
function geoPalang() { const g = new Geo().s('woodold', 0xe8d0b0, 0.8); g.cyl([-0.86, AYN.y + 0.03, AYN.z], [0.86, AYN.y + 0.03, AYN.z], 0.032, 0.032, 8); for (const x of [-0.78, 0.78]) for (const s of [-1, 1]) g.cyl([x, AYN.y + 0.12, AYN.z - s * 0.04], [x * 1.06, 0, AYN.z + s * 0.5], 0.026, 0.03, 7); for (const x of [-0.81, 0.81]) g.cyl([x, 0.35, AYN.z - 0.4], [x, 0.35, AYN.z + 0.4], 0.018, 0.018, 6); g.s('white', 0xc8b080, 0.9).cyl([-0.07, AYN.y + 0.03, AYN.z], [0.07, AYN.y + 0.03, AYN.z], 0.042, 0.042, 9); g.s('gedek', 0xd8c490, 0.9).box(0, 0.004, AYN.z, 1.25, 0.01, 1.1, 1.4, 'fblrt'); return g.build(); }
export const benda = (b) => ({ kawah: b(geoDodol, 8), lapakk: b(geoKetupat, 8), bara: b(geoPanggang, 6), lamang: b(geoLamang, 6), logo: b(geoBalogo, 4), palang: b(geoPalang, 12) });

// ==================== tempat dan penghuninya ====================
export const jauhBajak = () => true;
const DDL = [-1326, 2322, 620]; // kampung pembuat dodol: Telaga Bidadari
const pas = (w) => { w.tw = 0.5; return w; };
// sungai sebagai jalur: titik pada jarak s dan seberapa jauh ke samping
const SG = SUNGAI_KD[0].P, PJ = [0]; for (let i = 1; i < SG.length; i++) PJ.push(PJ[i - 1] + Math.hypot(SG[i][0] - SG[i - 1][0], SG[i][1] - SG[i - 1][1]));
const titikS = (s, o) => { let i = 1; while (i < SG.length - 1 && PJ[i] < s) i++; const A = SG[i - 1], B = SG[i], l = PJ[i] - PJ[i - 1], u = clamp((s - PJ[i - 1]) / l), x = (B[0] - A[0]) / l, z = (B[1] - A[1]) / l; return [A[0] + (B[0] - A[0]) * u + z * o, A[1] + (B[1] - A[1]) * u - x * o]; };
// putaran: hulu di satu sisi, membelok, lalu hilir di sisi lain
const LBR = 2.3, putar = (j, u) => { const L = j.h * 2, B = Math.PI * LBR, T = 2 * (L + B); u = ((u % T) + T) % T; if (u < L) return titikS(j.s - j.h + u, LBR); u -= L; if (u < B) { const a = u / LBR; return titikS(j.s + j.h + Math.sin(a) * LBR, Math.cos(a) * LBR); } u -= B; if (u < L) return titikS(j.s + j.h - u, -LBR); u -= L; const a = u / LBR; return titikS(j.s - j.h - Math.sin(a) * LBR, -Math.cos(a) * LBR); };
const jalanDekat = (x, z) => { let n = nearestRoad(x, z); for (let l = 20; l < 200 && !n.e; l += 20) for (let a = 0; a < 8 && !n.e; a++) n = nearestRoad(x + Math.sin(a * 0.785) * l, z + Math.cos(a * 0.785) * l); return n; };
// halaman yang juga tidak menyentuh jemuran tetangga
const lapangan = (K, q, b, L, hw, hd, jln) => halaman(K, q, b, L.filter(([a, c]) => { const [x, z] = K.ke(b, a, c); return !q.J.some((o) => Math.hypot(o.x - x, o.z - z) < 1.9 + Math.max(hw, hd)); }), hw, hd, jln);
export function petak(K, q, r, g, kota) {
  const di = (pr, t, o, tint) => { const n = jalanDekat(o.x, o.z); return n.e && pas(K.warga(q, r, pr, t, null, { x: o.x, z: o.z, yaw: o.yaw, y: o.y, e: n.e, s: n.s, sd: n.side || 1, lo: n.d, rapat: 1 }, tint)); }, dd = Math.hypot(q.x[0] - DDL[0], q.x[1] - DDL[1]) < DDL[2];
  const diT = (t, a, c, yw = 0) => { const s = Math.sin(t.yaw), k = Math.cos(t.yaw); return { x: t.x + k * a + s * c, z: t.z - s * a + k * c, yaw: t.yaw + yw }; };
  for (const b of q.W) {
    const w = b.w / 2, d = b.d / 2, S1 = r() < 0.5 ? 1 : -1;
    if (b.j === 'rumah') {
      const u = r(), sp = [[S1 * (w + 2.1), 0.2, 0], [-S1 * (w + 2.1), 0.2, 0], [S1 * (w + 2.3), -1, 0], [S1 * w * 0.4, d + 2.9, 0], [-S1 * w * 0.4, d + 2.9, 0]];
      if (u < (dd ? 0.4 : 0.03)) { const o = lapangan(K, q, b, sp, 1.6, 1.6, 0.8); if (o) { b.dl = pasangTempat(K, q, 'kawah', o, 2.2, [1.7, 1.7]); pas(K.warga(q, r, 'dodol', 'orang18', b)); } }
      else if (u < (dd ? 0.5 : kota ? 0.09 : 0.16)) { const o = lapangan(K, q, b, sp, 1.9, 1.1, 0.9); if (o) { b.lg = pasangTempat(K, q, 'lamang', o, 2.1, [1.9, 1.0]); pas(K.warga(q, r, 'lamang', 'orang2', b)); } }
      if (r() < (kota ? 0.1 : 0.2)) { const o = lapangan(K, q, b, [[S1 * (w - 1.1), d + 1.1, 0], [-S1 * (w - 1.1), d + 1.1, 0], [S1 * (w + 1.5), d - 0.8, 0], [-S1 * (w + 1.5), d - 0.8, 0]], 0.95, 0.95, 0.9); if (o) { b.ay = pasangTempat(K, q, 'palang', o, 1.3, [0.9, 0.9]); pas(K.warga(q, r, 'ayun', 'orang1', b)); } }
    } else if (b.j === 'warung' && r() < 0.8) {
      const u = r();
      const L = [[w + 1.5, d - 0.5, 0], [-w - 1.5, d - 0.5, 0], [w + 1.5, -0.2, 0], [-w - 1.5, -0.2, 0], [w * 0.3, d + 1.7, 0]], o = lapangan(K, q, b, L, 1.0, 0.95, 0.7); if (o && u < 0.7) { const t = pasangTempat(K, q, 'lapakk', o, 1.4, [0.95, 0.95]); di('anyam', 'orang3', diT(t, 0, -0.55)); } const m = u > 0.4 && lapangan(K, q, b, L, 1.25, 0.75, 0.7); if (m) { const t = pasangTempat(K, q, 'bara', m, 1.5, [1.2, 0.7]); di('panggang', 'orang3', diT(t, 0, -0.45)); }
    }
  }
  // balogo sore hari di tanah lapang: satu memasang sentakan, temannya menonton
  for (const l of q.L) { if (q.lgo || r() > 0.7) break; const y0 = r() * PI2; for (let a = 0; a < 6 && !q.lgo; a++) { const yaw = y0 + a * PI2 / 6, s = Math.sin(yaw), c = Math.cos(yaw), x = l.x - s * JLG / 2, z = l.z - c * JLG / 2, h = terrainH(x, z); let ok = true; for (let e = 0.5; e <= JLG + 0.3; e += 0.4) if (Math.abs(terrainH(x + s * e, z + c * e) - h) > 0.035) { ok = false; break; } if (!ok) continue; q.lgo = pasangTempat(K, q, 'logo', { x, z, yaw }, 1.2, null); K.G.world.babat?.(l.x, l.z, 2.6); q.lgo.y = h; di('balogo', 'orang4', { x, z, yaw }); di('tonton', 'orang4', diT(q.lgo, -1.1, 1.0, 0.9)); di('tonton', 'orang4', diT(q.lgo, 1.15, 1.9, -1.2)); if (r() < 0.5) di('tonton', 'orang17', diT(q.lgo, 1.2, 0.7, -0.6)); } }
  // jukung: di ruas sungai yang jauh dari jembatan
  for (let i = 1; i < SG.length; i++) { const s = PJ[i] - 3, [x, z] = titikS(s, 0); if (q.jk || Math.abs(x - q.x[0]) > 40 || Math.abs(z - q.x[1]) > 40 || r() > 0.62 || s < 40 || s > PJ[PJ.length - 1] - 40) continue; const lt = r() < 0.4, j = { s, h: lt ? 9 : 24 }, m = mukaAir(x, z); let ok = m > -1e8; for (let u = -j.h - 6; u <= j.h + 6 && ok; u += 3) for (const o of [-LBR, LBR]) { const [X, Z] = titikS(s + u, o); if (nearestRoad(X, Z).edge < 6 || terrainH(X, Z) > mukaAir(X, Z) - 0.3) { ok = false; break; } } if (!ok) continue; const u0 = r() * 100, [X, Z] = putar(j, u0), [X1, Z1] = putar(j, u0 + 0.5), w = di(lt ? 'lunta' : 'jukung', lt ? 'orang0' : 'orang7', { x: X, z: Z, yaw: Math.atan2(X1 - X, Z1 - Z), y: m }); if (w) { w.jl = j; w.u0 = u0; q.jk = 1; } }
}
export function cari(K, w, k, isi) {
  const b = w.b; if (!b) return undefined; const t = (o, a, c) => { if (!o) return null; const s = Math.sin(o.yaw), n = Math.cos(o.yaw); return isi(o.x + n * a + s * c, o.z - s * a + n * c, o.yaw, { rapat: 1 }); };
  if (k === 'dodol') return t(b.dl, 0, -0.75); if (k === 'lamang') return t(b.lg, 0, -0.75); if (k === 'ayun') return t(b.ay, 0, -0.7); return undefined;
}
export function kerja(K, a, dt, kl) {
  const p = a.p, w = a.w;
  if (w.jl) { const l = a.k === 'lunta' ? 0.16 : 0.82; a.ju = (a.ju ?? w.u0) + l * dt; const [x, z] = putar(w.jl, a.ju), [X, Z] = putar(w.jl, a.ju + 1.2); p.x = x; p.z = z; a.q.y = mukaAir(x, z); a.yt = Math.atan2(X - x, Z - z); return [0, null, kl, 0, 0]; }
  if (a.k === 'balogo' && p.cl === 1 && a.jp < 20 && kena(a, p, [0.55, 0.675])) K.G.audio.titik('kentongan', { d: a.jp, pan: K.pan(p) }, { v: 0.1, R: 6, r: 1.7 });
  return null;
}
const MUNDUR = { kawah: 0.75, lapakk: 0.55, bara: 0.45, lamang: 0.75, palang: 0.7, logo: 0 }; // asal benda = tempat orangnya, di belakang pusat bidangnya
// api tiap benda, di ruang bendanya: [jenis, x, y, z, lebar, tinggi, kuat]
const zL = LMG.z + 0.35, API = {
  kawah: [[3, 0, 0, KAWAH.z + 0.55, 1.5, 1.5, 1], ...[[-0.13, 0.3, 0.3], [0.12, 0.28, 0.34], [0, 0.4, 0.4], [-0.04, 0.47, 0.28], [0.1, 0.5, 0.24]].map(([x, z, h]) => [0, x, 0.03, KAWAH.z + z, h * 0.85, h, 1]), ...Array.from({ length: 9 }, (_, i) => [1, (i % 4 - 1.5) * 0.06, 0.36, KAWAH.z + 0.56, 0.3, 2.3, 0.17]), ...[0, 1, 2].map((i) => [2, (i - 1) * 0.1, 0.1, KAWAH.z + 0.5, 0.016, 0.8, 1])],
  lamang: [...[-0.55, 0.55].map((x) => [3, x, 0, zL, 1.7, 1.2, 1]), ...Array.from({ length: 15 }, (_, i) => [0, -0.95 + i * 0.136 + 0.02 * Math.sin(i * 5), 0.03, zL + 0.07 * Math.sin(i * 2.4), 0.3 + 0.06 * (i % 3), 0.34 + 0.13 * ((i * 7) % 4) / 3, 1]), ...Array.from({ length: 14 }, (_, i) => [1, -0.9 + i * 0.138, 0.5, zL, 0.36, 2.6, 0.13]), ...Array.from({ length: 6 }, (_, i) => [2, -0.8 + i * 0.32, 0.15, zL, 0.015, 1.1, 1])],
  bara: [...Array.from({ length: 6 }, (_, i) => [0, -0.45 + i * 0.18, 0.75, 0.72 + 0.06 * Math.sin(i * 2.6), 0.13, 0.13 + 0.04 * (i % 3), 0.55]), ...Array.from({ length: 13 }, (_, i) => [1, -0.48 + i * 0.08, 0.88, 0.72, 0.27, 2.1, 0.18]), ...[0, 1, 2].map((i) => [2, (i - 1) * 0.3, 0.8, 0.72, 0.011, 0.6, 1])],
}, NYALA = { kawah: [5.8, 17.9], lamang: [6, 18.1], bara: [6.6, 20.9] };
export function gambar(K, B) {
  if (K.dr && K.dr !== K.drU) {
    const p = K.G.p, j = K.jam, A = (K.api ||= new Api(K.G.sc)), hm = K.G.mq === 'hemat'; K.drU = K.dr; K.dr.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); // yang dekat didahulukan kalau tempatnya penuh
    A.mulai(); if (!(K.tr.hujan > 0.35)) for (const o of K.dr) { const L = API[o.k], [a, b] = NYALA[o.k] || [1, 0]; if (!L || j < a || j > b) continue; const s = Math.sin(o.yaw), c = Math.cos(o.yaw), d = Math.hypot(o.x - p.x, o.z - p.z); L.forEach(([t, x, y, z, w, h, k], i) => { if ((d > 55 && t > 1) || (hm && t === 1 && i % 2)) return; const Z = z - MUNDUR[o.k]; A.tambah(t, o.x + c * x + s * Z, o.y + y, o.z - s * x + c * Z, w, h, k, ((o.x * 3.7 + o.z * 1.9 + i * 0.618) % 1 + 1) % 1); }); } A.selesai();
  }
  for (const o of K.dr || []) { const g = -MUNDUR[o.k]; B[o.k]?.add(o.x + Math.sin(o.yaw) * g, o.y, o.z + Math.cos(o.yaw) * g, o.yaw); }
}
export const tali = () => {};
