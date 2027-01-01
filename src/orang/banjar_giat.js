// Kegiatan warga Kandangan: mengaduk dodol di kawah, menganyam ketupat, memanggang haruan, membakar lamang, balogo, menidurkan bayi di ayunan, dan berjukung di Sungai Amandit.
// Susunannya sama dengan ranah_giat.js; dipakai kegiatan.js lewat PAKET.giat.
import { Geo } from '../gfx/geo.js';
import { U } from '../gfx/material.js';
import { poseJalan, poseDiam } from './warga.js';
import { GIAT, BENDA2, NK, V, EU, pasang, taruh, hilang, pegang, genggamAlat, jepitKe, gantungkan, kunci, duduk } from './tambahan.js';
import { halaman, pasangTempat, fase } from './ranah_giat.js';
import { nearestRoad, terrainH } from '../world/map.js';
import { mukaAir } from '../world/wilayah.js';
import { SUNGAI_KD } from '../world/kandangan.js';
import { Api } from '../world/api.js';
import { clamp } from '../core/util.js';
const PI2 = Math.PI * 2, cs = (u) => [Math.cos(u * PI2), Math.sin(u * PI2)];

// ==================== gerak ====================
// ---- mengaduk dodol: pengaduk kayu panjang (tusuk) digenggam dua tangan, daunnya berputar menyusuri dasar kawah; badan ikut mengayun ----
const KAWAH = { z: 1.02, r: 0.54, y: 0.66 }, TSK = 1.2; // letak kawah dari pengaduknya, jari-jari, dan tinggi bibirnya
NK.dodol = 16;
GIAT.dodol = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 0.9, 0.12], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.26, 1.3, -0.34), e = V(-0.27, 0.34, 0.58); pegang(b, 0, a, e, 0.58, V(-0.6, -0.5, -0.6), 0.0165); b.kulitkan(0); pasang(b, 'tusuk', a, e); },
  diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.33, 0.01, 0.3), a = V(-0.27, 1.33, 0.2); pegang(b, 0, a, e, 0.3, V(-0.7, -0.7, -0.3), 0.0165); b.kulitkan(0); pasang(b, 'tusuk', a, e); },
  kerja(b, f, p) {
    const [c, s] = cs(f / NK.dodol), e = V(0.27 * s, 0.47, KAWAH.z + 0.2 * c), q = V(-0.02 + 0.09 * s, 1.09 + 0.015 * c, 0.47 + 0.075 * c), d = q.clone().sub(e).normalize(), a = e.clone().addScaledVector(d, TSK);
    poseDiam(b, 0.25, { ...p, L: 0.2 + 0.07 * c, lentur: 0.17 + 0.05 * c, gz: 0.03 * c, gx: 0.025 * s, py: 0.13 * s, kpl: [0.24, 0.1 * s, 0], tapak: [[-0.17, 0, -0.16, 0, -0.35, [-0.25, 0.1, 1]], [0.15, 0, 0.16, 0, 0.12, [0.12, 0.1, 1]]] });
    genggamAlat(b, 1, a, e, 0.09, V(0.9, -0.6, -0.15), 0.0165, 0.25); genggamAlat(b, 0, a, e, 0.4, V(-0.9, -0.65, -0.25), 0.0165, 0.3); b.kulitkan(0); pasang(b, 'tusuk', a, e, V(1, 0, 0));
  },
};
// ---- menganyam ketupat: duduk, tangan kiri menahan anyaman, tangan kanan menyusupkan lalu menarik helai janur ----
const ANYAM = [[0, 0.02, 0.745, 0.395, 0.1], [0.18, -0.01, 0.735, 0.385, 0.06], [0.4, -0.15, 0.79, 0.36, -0.05], [0.52, -0.17, 0.8, 0.35, -0.06], [0.72, -0.05, 0.78, 0.4, 0.02], [0.88, 0.01, 0.76, 0.405, 0.08]];
NK.anyam = 16;
GIAT.anyam = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'ktpt', 'janur'); },
  diam(b, f, p) { GIAT.anyam.kerja(b, f * 0.3, p); },
  kerja(b, f) {
    const u = f / NK.anyam, [x, y, z, g] = kunci(ANYAM, u), [, s] = cs(u); duduk(b, f / 16, { L: 0.1, lentur: 0.4, angguk: 0.3, look: 0.06 * s, kaki: [[-0.14, 0.082, 0.3], [0.14, 0.082, 0.33]], tangan: [[x - 0.05, y, z - 0.05], [0.13, 0.74, 0.35]] });
    const K = jepitKe(b, 1, [0.065 + 0.01 * s, 0.735, 0.385], [0.9, -0.7, -0.3], [-0.6, 0.45, -0.3]), T = jepitKe(b, 0, [x, y, z], [-0.9, -0.65, -0.3], [0.5, 0.45, -0.3]); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); gantungkan(b, 'ktpt', K, [0.035, 0, 0], EU(-0.5 + 0.06 * s, 0, 0.25)); pasang(b, 'janur', T, V(K.x - 0.045, K.y - 0.004, K.z + 0.01));
  },
};
// ---- memanggang haruan: mengipasi bara dengan kipas anyaman, sesekali tangan kiri membetulkan jepitan ikannya ----
GIAT.panggang = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'kipas'); },
  diam(b, f, p) { GIAT.panggang.kerja(b, 0, p); },
  kerja(b, f, p) {
    const w = Math.sin(f / 4 * PI2), [, s] = cs(f / 8); poseDiam(b, f / 8, { ...p, L: 0.13, lentur: 0.24, kpl: [0.3, 0.05 * s, 0], py: 0.1 }); const g = V(-0.2, 0.98 + 0.02 * w, 0.37), d = V(0.52, -0.42 + 0.34 * w, 0.72).normalize();
    b.pegang(0, g, d, V(-0.85, -0.6, -0.35), 0.15, 0.0115); jepitKe(b, 1, [0.27, 0.905, 0.4], [0.9, -0.6, -0.3], [-0.2, 0.9, -0.3]); b.kulitkan(0); pasang(b, 'kipas', g, g.clone().add(d), V(0.8, 0, -0.58));
  },
};
// ---- membakar lamang: duduk di dekat api, memutar bambu satu demi satu supaya matangnya rata ----
const LMG = { x: -0.13, y: 0.61, z: 0.53 };
NK.lamang = 16;
GIAT.lamang = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'bumbung'); },
  diam(b, f) { duduk(b, f / 8, { kaki: [[-0.2, 0.082, 0.27], [0.2, 0.082, 0.27]], buka: 0.6 }); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'bumbung', V(LMG.x, LMG.y + 0.05, LMG.z - 0.02), V(LMG.x, 0.03, LMG.z + 0.16)); },
  kerja(b, f) {
    const u = f / NK.lamang, [pt, lp] = kunci([[0, 0, 0], [0.42, 1, 0], [0.52, 1, 1], [0.84, 0, 1], [0.94, 0, 0]], u), [, s] = cs(u), a = V(LMG.x, LMG.y + 0.05, LMG.z - 0.02), e = V(LMG.x, 0.03, LMG.z + 0.16), d = e.clone().sub(a).normalize(), th = 0.9 * (pt - 0.5);
    duduk(b, f / 16, { L: 0.24, lentur: 0.42, angguk: 0.2, look: -0.12 + 0.05 * s, kaki: [[-0.24, 0.082, 0.25], [0.22, 0.082, 0.27]], buka: 0.75, tangan: [[-0.2, 0.6, 0.45], [0.2, 0.58, 0.2]] });
    const g = a.clone().addScaledVector(d, 0.1 - 0.02 * lp); g.x -= 0.035 * lp; g.z -= 0.03 * lp; const el = V(-0.95, -0.35 - 0.3 * th, -0.3 - 0.5 * th); b.pegang(0, g, d.clone().negate(), el, 0.15 + 0.12 * lp, 0.031); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); pasang(b, 'bumbung', a, e, V(Math.cos(0.9 * (lp > 0.5 ? 0.5 : pt - 0.5)), 0, Math.sin(0.9 * (lp > 0.5 ? 0.5 : pt - 0.5))));
  },
};
// ---- balogo: berjongkok rendah, logo berdiri di depan kaki, didorong sentakan ujung campa sampai meluncur dan merobohkan logo lawan ----
export const JLG = 3.9; // jarak logo lawan dari pemain
const LOGO = [[0, 0.0, 0.0, 0], [0.3, 0.05, -0.02, 0], [0.5, 0.2, -0.13, 0.1], [0.56, 0.21, -0.14, 0.1], [0.6, -0.06, 0.07, -0.05], [0.7, -0.02, 0.06, -0.25], [0.86, 0.0, 0.0, -0.3], [0.94, 0, 0, -0.05]]; // mundurnya campa, naiknya, dan tegaknya badan
NK.balogo = 48;
GIAT.balogo = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.24 * b.kaki - 0.03, 0.72 * b.kaki, 0.08], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); hilang(b, 'logo', 'logo2'); const k = b.kaki, a = V(-0.27 * k, 0.72 * k, -0.02), e = V(-0.27 * k, 0.66 * k, 0.38); pegang(b, 0, a, e, 0.1, V(-0.5, -0.6, -0.6), 0.011); b.kulitkan(0); pasang(b, 'campa', a, e); },
  diam(b, f, p) { GIAT.balogo.kerja(b, 2 + Math.sin(f / 8 * PI2), p); },
  kerja(b, f, p) {
    const u = f / NK.balogo, k = b.kaki, [m, n, t] = kunci(LOGO, u); poseDiam(b, 0.25, { ...p, jongkok: 0.8, L: 0.42 + t * 0.5, lentur: 0.46, gz: 0.1 * k, kpl: [-0.34 - t * 0.5, -0.05, 0], tapak: [[-0.2 * k, 0, -0.2 * k, 0.25, -0.3, [-0.6, 0.3, 1]], [0.2 * k, 0, 0.16 * k, 0, 0.25, [0.7, 0.4, 1]]], tg: [null, { p: [0.24 * k, 0.5 * k, 0.3 * k], d: 1, el: [0.9, -0.2, -0.4], f: [0.2, 0.2, 0.9] }] });
    const e = V(-0.1, 0.035 + Math.max(0, m) * 0.25, 0.46 * k + 0.1 - m), d = V(-0.06, 0.62 + n, -0.78).normalize(), a = e.clone().addScaledVector(d, 0.4); genggamAlat(b, 0, a, e, 0.05, V(-0.9, -0.1, -0.5), 0.011, 0.25); b.kulitkan(0); pasang(b, 'campa', a, e, V(1, 0, 0));
    // logo meluncur sejak kena sentakan, lalu lawannya roboh
    const z0 = 0.46 * k + 0.16, v = clamp((u - 0.595) / 0.16), z = z0 + (JLG - 0.05 - z0) * (1 - (1 - v) * (1 - v) * 0.55 - 0.45 * (1 - v)), kb = u > 0.93; taruh(b, 'logo', -0.1 + 0.1 * (v > 0 ? v : 0), v > 0 && !kb ? 0.012 : 0.034, kb ? z0 : z, v * 5, v > 0 && !kb ? -1.45 : -0.25); const r = kb ? 0 : clamp((u - 0.75) / 0.05); taruh(b, 'logo2', 0, 0.034 - 0.024 * r, JLG + 0.1 * r, 0.1 + r, -0.08 + 1.5 * r);
  },
};
// ---- maayun anak: duduk di samping ayunan kain, tangan kanan mendorong tepinya pelan-pelan ----
const AYN = { z: 0.68, y: 1.98 };
NK.ayun = 16;
GIAT.ayun = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'ayunan'); },
  diam(b, f) { duduk(b, f / 8, { tangan: [[-0.17, 0.62, 0.27], [0.17, 0.62, 0.27]] }); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); taruh(b, 'ayunan', 0, AYN.y, AYN.z); },
  kerja(b, f) {
    const [c, s] = cs(f / NK.ayun), th = 0.105 * c, yt = 0.98, z = AYN.z + Math.sin(th) * (AYN.y - yt) - 0.2, y = AYN.y - Math.cos(th) * (AYN.y - yt); duduk(b, f / 16, { L: 0.1 + 0.07 * c, lentur: 0.26, angguk: 0.16, look: -0.06 + 0.03 * s, tangan: [[-0.1, y, z], [0.17, 0.62, 0.27]] });
    jepitKe(b, 0, [-0.1, y, z], [-0.85, -0.7, -0.3], [0.05, 0.75, -0.65]); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05); taruh(b, 'ayunan', 0, AYN.y, AYN.z, 0, -th);
  },
};
// ---- mendayung jukung: duduk di buritan; daun dayung masuk air di depan, ditarik ke belakang, diangkat, lalu maju lagi ----
const DUDUK_J = { hip: [0, 0.2, 0], L: 0.1, lentur: 0.28, kaki: [[-0.13, 0.11, 0.56], [0.13, 0.11, 0.56]], buka: 0.55, ft: -0.5, siku: 0.5 };
const DAYUNG = [[0, 0.72, -0.1, -0.62, 0.26, 0.15], [0.12, 0.56, -0.34, -0.5, 0.3, 0.13], [0.3, 0.18, -0.42, -0.46, 0.25, 0.02], [0.46, -0.2, -0.34, -0.5, 0.17, -0.07], [0.56, -0.36, -0.1, -0.72, 0.15, -0.08], [0.7, -0.05, 0.14, -1.0, 0.16, -0.02], [0.86, 0.5, 0.1, -0.86, 0.21, 0.1]]; // daun dayung z y x, tangan atas, condong
const goyang = (b, u, k = 'jukung') => taruh(b, k, 0, 0.006 * Math.sin(u * PI2), 0, 0, 0);
NK.jukung = 16;
GIAT.jukung = {
  jalan(b, f, p) { GIAT.jukung.kerja(b, f, p); }, diam(b, f, p) { GIAT.jukung.kerja(b, 0, p); },
  kerja(b, f) {
    const u = f / NK.jukung, [ez, ey, ex, az, L] = kunci(DAYUNG, u); b.headQ = 0; duduk(b, 0, { ...DUDUK_J, hip: [0, 0.2, 0], L: 0.08 + L, lentur: 0.24 + L * 0.5, angguk: -0.02, look: 0.05 * Math.sin(u * PI2), tangan: [[-0.34, 0.5, 0.25], [-0.1, 0.8, az]] });
    const a = V(-0.1, 0.76, az + 0.08), e = a.clone().addScaledVector(V(ex, ey, ez).sub(a).normalize(), 1.34), l1 = 0.035; genggamAlat(b, 1, a, e, l1, V(0.7, -0.6, -0.3), 0.0145, 0.2); genggamAlat(b, 0, a, e, l1 + 0.43, V(-0.9, -0.4, -0.3), 0.0145, 0.2); b.kulitkan(0); pasang(b, 'dayung', a, e, V(1, 0, 0)); goyang(b, u);
  },
};
// ---- malunta (menjala): berdiri di jukung, jala digendong, diayun, dilempar sampai terbuka bundar, tenggelam, lalu ditarik pelan-pelan ----
// [saat, tangan kanan x y z, tangan kiri x y z, condong, putar badan, tekuk]
const LUNTA = [[0, -0.2, 1.05, 0.28, 0.16, 1.1, 0.32, 0.06, 0, 0.05], [0.14, -0.22, 1.05, 0.26, 0.14, 1.12, 0.3, 0.05, -0.1, 0.06], [0.25, -0.36, 0.95, 0.02, -0.04, 1.02, 0.24, 0.1, -0.62, 0.16], [0.29, -0.37, 0.93, 0.0, -0.05, 1.0, 0.23, 0.1, -0.68, 0.18], [0.35, -0.12, 1.3, 0.5, 0.24, 1.28, 0.46, 0.12, 0.35, 0.05], [0.4, -0.16, 1.24, 0.52, 0.34, 1.2, 0.42, 0.1, 0.42, 0.05], [0.5, -0.12, 1.0, 0.4, 0.14, 1.0, 0.36, 0.08, 0.05, 0.08], [0.58, -0.08, 0.86, 0.5, 0.08, 0.98, 0.26, 0.24, 0, 0.1], [0.65, -0.1, 1.0, 0.24, 0.06, 0.84, 0.52, 0.26, 0, 0.12], [0.72, -0.08, 0.84, 0.52, 0.08, 1.0, 0.26, 0.26, 0, 0.1], [0.79, -0.1, 1.0, 0.24, 0.06, 0.84, 0.52, 0.24, 0, 0.12], [0.87, -0.12, 0.9, 0.48, 0.1, 0.96, 0.3, 0.2, 0, 0.08], [0.95, -0.18, 1.04, 0.3, 0.15, 1.06, 0.34, 0.08, 0, 0.06]];
NK.lunta = 56;
GIAT.lunta = {
  jalan(b, f, p) { GIAT.lunta.kerja(b, 0, p); }, diam(b, f, p) { GIAT.lunta.kerja(b, 0, p); },
  kerja(b, f, p) {
    const u = f / NK.lunta, [hx, hy, hz, kx, ky, kz, L, py, jk] = kunci(LUNTA, u); poseDiam(b, 0.25, { ...p, gy: 0.06, L, py, lentur: 0.14 + L * 0.7, jongkok: jk, kpl: [0.16, -py * 0.7, 0], tapak: [[-0.14, 0.0, -0.14, 0, -0.35, [-0.25, 0.1, 1]], [0.14, 0.0, 0.18, 0, 0.15, [0.2, 0.1, 1]]], tg: [{ p: [hx, hy, hz], d: 1, el: [-0.85, -0.65, -0.2], f: [0.25, 0.6, -0.6] }, { p: [kx, ky, kz], d: 1, el: [0.85, -0.65, -0.2], f: [-0.25, 0.6, -0.6] }] });
    const A = jepitKe(b, 0, [hx, hy, hz], [-0.85, -0.65, -0.2], [0.25, 0.6, -0.6]), B = jepitKe(b, 1, [kx, ky, kz], [0.85, -0.65, -0.2], [-0.25, 0.6, -0.6]); b.kulitkan(0); const t = clamp((u - 0.345) / 0.11), lt = u > 0.345 && u < 0.94, J = V(0.15, 0, 3.35);
    // tergulung di tangan, terbang sambil membuka, lalu menghilang di bawah air
    if (!lt) { const c = A.clone().lerp(B, 0.5), q = u >= 0.94 ? (u - 0.9) / 0.1 : 1; taruh(b, 'gulung', c.x, c.y + 0.02, c.z + 0.02, Math.atan2(B.x - A.x, B.z - A.z) - Math.PI / 2); b.bd.gulung.scale(V(1, q, 1)); } else hilang(b, 'gulung');
    if (lt && u < 0.56) { const k = 0.14 + 0.86 * Math.min(1, t * 1.25), y = t < 1 ? 1.15 + 1.35 * t - 2.46 * t * t : 0.04 - Math.max(0, u - 0.47) * 4, x = A.x + (J.x - A.x) * t, z = A.z + (J.z - A.z) * t; taruh(b, 'jala', x, y, z, t * 1.3, 0.35 * (1 - t)); b.bd.jala.scale(V(k, 1.6 - 0.9 * t, k)); } else hilang(b, 'jala');
    if (lt) { const q = clamp((u - 0.58) / 0.34), e = t < 1 ? V(A.x + (J.x - A.x) * t, Math.max(0.1, 1.45 + 1.35 * t - 2.46 * t * t), A.z + (J.z - A.z) * t) : V(J.x, -0.05, J.z - q * 2.2), d = e.distanceTo(B); pasang(b, 'talij', B, e); b.bd.talij.scale(V(1, d, 1)); } else hilang(b, 'talij'); goyang(b, u * 2, 'jukung2');
  },
};

// ==================== alat yang dipegang ====================
const lingkar = (r, n, y) => Array.from({ length: n }, (_, i) => { const a = -i / n * PI2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
// ketupat: bantal tebal bersudut empat dari bilah janur lebar yang saling menimpa (empat bilah tiap sisi), dengan ekor daun di dua sudut. Tegak pada salah satu sudutnya.
// s = setengah sisi, tua = sudah direbus (kuning kecokelatan), n = kehalusan, ek = panjang ekor daunnya
const JNR = [0xe8f0b0, 0xfff8d8, 0xffffff], RBS = [0xe8c070, 0xf4d488, 0xd8b064];
function ketupat(g, s = 0.036, tua = 0, n = 4, ek = 0.05) {
  const w = (tua ? RBS : JNR)[Math.abs(Math.round(s * 1e4)) % 3], f = (v) => Math.sin(v * Math.PI / 2) * 0.5 + v * 0.5, nb = (c, e) => { const t = Math.cos(c * Math.PI / 2) * Math.cos(e * Math.PI / 2); return Math.max(0, t) ** 0.42; };
  // (a, c) di muka -1..1, lalu z; sudutnya sedikit meruncing dan sisinya sedikit cekung
  const ttk = (a, c, z) => { const q = 1 - 0.055 * (1 - a * a) * (Math.abs(c) ** 3) , r = 1 - 0.055 * (1 - c * c) * (Math.abs(a) ** 3), A = a * r * s, C = c * q * s * 0.94; return [(A - C) * 0.707, (A + C) * 0.707, z]; }, muka = (a, c, sg) => ttk(a, c, sg * s * (0.36 + 0.3 * nb(a, c)));
  const kisi = (P, nu, nv, uv) => { const N = (i, j) => { const e = 1e-3, u = i / nu, v = j / nv, a = P(Math.max(0, u - e), v), b = P(Math.min(1, u + e), v), c = P(u, Math.max(0, v - e)), d = P(u, Math.min(1, v + e)), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; return [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; }, I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) I.push(g.v(...P(i / nu, j / nv), ...N(i, j), uv[0] + (uv[2] - uv[0]) * i / nu, uv[1] + (uv[3] - uv[1]) * j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * (nu + 1) + i; g.tri(I[o], I[o + 1], I[o + nu + 2]); g.tri(I[o], I[o + nu + 2], I[o + nu + 1]); } };
  g.s('ketupat', w, 0.5); kisi((u, v) => muka(f(u * 2 - 1), f(v * 2 - 1), 1), n, n, [0, 0, 1, 1]); kisi((u, v) => muka(f(1 - u * 2), f(v * 2 - 1), -1), n, n, [0.25, 0, 1.25, 1]);
  // keempat sisi: bilahnya melipat dari muka ke belakang, perutnya sedikit menggembung
  const L = [[1, 0], [0, 1], [-1, 0], [0, -1]]; for (const [x, y] of L) kisi((u, v) => { const t = f(u * 2 - 1), b = 1 + 0.05 * Math.sin(v * Math.PI) * (1 - t * t), a = x ? x * b : -y * t, c = y ? y * b : x * t; return ttk(a, c, s * 0.36 * (v * 2 - 1)); }, n, n > 3 ? 2 : 1, [0, 0, 1, 0.25]);
  // ekor daun: pita tipis yang melengkung keluar dari dua sudut
  if (ek) for (const [x, y, q] of [[1, 1, 1], [1, 1, -0.6], [-1, -1, 0.4]].slice(0, n > 3 ? 3 : 1)) pita(g, [0, x > 0 ? s * 1.3 : -s * 1.3, 0], [q * ek * 0.25, (x > 0 ? s * 1.3 + ek * 0.6 : -s * 1.3 - ek * 0.5), ek * 0.12 * q], [q * ek * 0.75, x > 0 ? s * 1.3 + ek * 0.95 : -s * 1.3 - ek * 0.7, ek * 0.3 * q], s * 0.3, tua ? 0xb89a50 : 0xa8bc48); return g;
}
// pita daun dua sisi dari a lewat b ke c, makin lancip
function pita(g, a, b, c, w, warna) { g.s('white', warna, 0.55); const n = 4, P = (t) => [0, 1, 2].map((i) => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t); for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), w0 = w / 2 * (1 - 0.75 * i / n), w1 = w / 2 * (1 - 0.75 * (i + 1) / n), A = [p[0] - w0, p[1], p[2]], B = [p[0] + w0, p[1], p[2]], C = [q[0] + w1, q[1], q[2]], D = [q[0] - w1, q[1], q[2]]; g.quad(A, B, C, D); g.quad(B, A, D, C); } return g; }
// jukung: batang kayu ramping, lancip di dua ujungnya. y = 0 di muka air
function geoJukung(z0, z1, isi) {
  const g = new Geo(), n = 9, P = []; for (let i = 0; i <= n; i++) { const t = i / n, q = t * 2 - 1, w = 0.37 * Math.sqrt(Math.max(0, 1 - q * q * q * q)) + 0.02, h = 0.2 + 0.17 * q * q * q * q, d = -0.17 + 0.25 * q * q * q * q; P.push([z0 + (z1 - z0) * t, w, h, d]); }
  const lr = P.map(([z, w, h, d]) => [[-w, h, z], [-w * 0.9, (h + d) * 0.45, z], [-w * 0.5, d, z], [w * 0.5, d, z], [w * 0.9, (h + d) * 0.45, z], [w, h, z]]), dl = P.map(([z, w, h]) => [[-w + 0.025, h, z], [-w * 0.84, 0.07, z], [w * 0.84, 0.07, z], [w - 0.025, h, z]]);
  for (let i = 0; i < n; i++) { g.s('woodold', 0x8a6a4c, 0.75); for (let j = 0; j < 5; j++) g.quad(lr[i][j], lr[i][j + 1], lr[i + 1][j + 1], lr[i + 1][j], [0, 0, 1, 0.3]); g.s('wood', 0xa07a52, 0.8); for (let j = 0; j < 3; j++) g.quad(dl[i][j + 1], dl[i][j], dl[i + 1][j], dl[i + 1][j + 1], [0, 0, 1, 0.3]); g.s('wood', 0x6a4a30, 0.7); g.quad(lr[i][0], lr[i + 1][0], dl[i + 1][0], dl[i][0]).quad(dl[i][3], dl[i + 1][3], lr[i + 1][5], lr[i][5]); }
  g.s('wood', 0x7a5638, 0.75); for (const z of isi) g.box(0, 0.12, z, 0.62, 0.025, 0.16, 1); return g;
}
Object.assign(BENDA2, {
  // tusuk: gagang bulat, daunnya pipih seperti dayung di ujung bawah
  tusuk: () => new Geo().s('wood', 0xa87c4e, 0.7).cyl([0, 0, 0], [0, -1.0, 0], 0.0165, 0.0185, 8).cyl([0, -0.98, 0], [0, -1.08, 0], 0.02, 0.026, 8).box(0, -TSK, 0, 0.1, 0.28, 0.018, 0.6).s('white', 0x2a140a, 0.25).box(0, -TSK - 0.002, 0, 0.104, 0.16, 0.022),
  ktpt: () => { const g = ketupat(new Geo(), 0.05, 0, 4, 0); for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44, x = Math.sin(a), y = Math.cos(a); pita(g, [x * 0.035, 0.035 * y + 0.02, 0.006 * (i - 2.5)], [x * 0.1, 0.1 * y + 0.04, 0.02 * (i - 2.5)], [x * 0.2, 0.1 * y - 0.01 + 0.02 * (i % 2), 0.03 * (i - 2.5)], 0.017, i % 2 ? 0xb8c858 : 0xd0d888); } return g; },
  janur: () => new Geo().s('white', 0xc2cf68, 0.5).box(0, -0.12, 0, 0.018, 0.24, 0.0018),
  kipas: () => { const g = new Geo().s('wood', 0xb08a5a, 0.8).cyl([0, 0.06, 0], [0, -0.13, 0], 0.0115, 0.009, 7); g.s('gedek', 0xe0c68c, 0.85).box(0, -0.32, 0, 0.23, 0.22, 0.006, 3); return g.s('kain', 0x9a2c30, 0.9).box(0, -0.325, 0, 0.24, 0.014, 0.009).box(-0.115, -0.325, 0, 0.012, 0.23, 0.009).box(0.115, -0.325, 0, 0.012, 0.23, 0.009); },
  bumbung: () => bumbung(new Geo(), 0.66, 1),
  campa: () => new Geo().s('wood', 0xc8a464, 0.6).box(0, -0.4, 0, 0.02, 0.4, 0.008, 0.5),
  logo: () => keping(0x4a2e1c), logo2: () => keping(0x6a4426),
  // ayunan kain: dua tali dari palang, kain panjang melengkung, bayi berselimut di dalamnya. Asalnya di palang
  ayunan: () => {
    const g = new Geo(), H = -AYN.y, n = 8, m = 6, P = (i, j) => { const t = i / n * 2 - 1, v = j / m * 2 - 1, tp = 1 - t * t, y = H + 0.62 + 0.66 * Math.pow(Math.abs(t), 1.7) + 0.3 * v * v * tp + 0.02; return [t * 0.44, y, v * (0.03 + 0.17 * tp)]; };
    g.s('wood', 0xc8b080, 0.9); for (const s of [-1, 1]) g.path([[s * 0.05, 0, 0], [s * 0.27, -0.42, 0], [s * 0.44, H + 1.32, 0]], 0.009, 5); g.s('songket2', 0xffffff, 0.85); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], uv = [i / n * 1.2, j / m, (i + 1) / n * 1.2, (j + 1) / m]; g.quad(q[0], q[1], q[2], q[3], uv).quad(q[3], q[2], q[1], q[0], uv); }
    return g.s('kain', 0xf2e6c8, 0.9).push(0.03, H + 0.795, 0, 0, 0, 0.12).ball(0, 0, 0, 0.145, 0.07, 0.08, 9, 6).pop().s('white', 0xc08a64, 0.6).ball(-0.165, H + 0.868, 0, 0.062, 0.062, 0.058, 9, 7).s('kain', 0xf0f0e8, 0.9).ball(-0.187, H + 0.883, 0, 0.058, 0.06, 0.06, 8, 6);
  },
  jukung: () => geoJukung(-0.85, 3.6, [0.95, 2.1]).push(0, 0.1, 1.55).s('gedek', 0xd0ac74, 0.9).cyl([0, 0, 0], [0, 0.2, 0], 0.16, 0.22, 12, true, 4, 1).s('sayur', 0x8ab04a, 0.8).ball(0.06, 0.2, 0.03, 0.1, 0.07, 0.1, 8, 5).ball(-0.07, 0.2, -0.04, 0.09, 0.07, 0.09, 8, 5).s('white', 0xd8b03c, 0.6).ball(0.0, 0.22, 0.1, 0.06, 0.05, 0.05, 7, 5).pop(),
  jukung2: () => geoJukung(-2.1, 2.3, [-1.1, 1.3]).push(0, 0.1, -0.75).s('gedek', 0xb8945c, 0.9).cyl([0, 0, 0], [0, 0.24, 0], 0.13, 0.17, 10, true, 4, 1).pop(),
  dayung: () => { const g = new Geo().s('wood', 0xa8804e, 0.7).cyl([0, 0.01, 0], [0, -0.92, 0], 0.0145, 0.0145, 7).cyl([-0.055, 0.01, 0], [0.055, 0.01, 0], 0.0135, 0.0135, 7); g.loft([[-0.88, 0.02], [-0.98, 0.065], [-1.2, 0.082], [-1.33, 0.06], [-1.38, 0.015]].map(([y, w]) => [[w, y, 0], [0, y, 0.011], [-w, y, 0], [0, y, -0.011]])); return g; },
  // jala: kerucut tipis dari benang, dengan pemberat di tepinya
  jala: () => { const g = new Geo().s('white', 0xe6e8e2, 0.7), R = 1.55, Y = (r) => 0.3 * (1 - r) ** 1.4; for (let i = 0; i < 14; i++) { const a = i / 14 * PI2; g.path([0, 0.5, 1].map((r) => [Math.cos(a) * r * R, Y(r), Math.sin(a) * r * R]), 0.0065, 3, false); } for (const r of [0.3, 0.55, 0.78, 1]) g.path([...Array(15)].map((_, i) => { const a = i / 14 * PI2; return [Math.cos(a) * r * R, Y(r), Math.sin(a) * r * R]; }), r === 1 ? 0.016 : 0.006, 3, false); return g; },
  gulung: () => { const g = new Geo().s('white', 0xd8dcd4, 0.85); for (let i = 0; i < 7; i++) { const a = i * 0.9, x = (i - 3) * 0.035; g.path([[x, 0.02, 0], [x + 0.015 * Math.sin(a), -0.28, 0.035 * Math.cos(a)], [x * 1.25, -0.56 - 0.03 * (i % 3), 0.03 * Math.sin(a * 2)]], [0.02, 0.03, 0.022], 5); } return g; },
  talij: () => new Geo().s('white', 0xe0dcc8, 0.9).cyl([0, 0, 0], [0, -1, 0], 0.006, 0.006, 4, false),
});
// seruas bambu berisi ketan; ujungnya ditutup daun pisang, bawahnya hangus. Pangkal di y = 0
function bumbung(g, L, tg = 0) { return g.s('white', tg ? 0x8a9a4a : 0x94a050, 0.5).cyl([0, 0, 0], [0, -L * 0.55, 0], 0.031, 0.031, 10).s('white', 0x5a4a2a, 0.7).cyl([0, -L * 0.55, 0], [0, -L * 0.8, 0], 0.0312, 0.0312, 10, false).s('white', 0x1e1812, 0.9).cyl([0, -L * 0.8, 0], [0, -L, 0], 0.0314, 0.031, 10).s('white', 0x6f7a36, 0.55).cyl([0, -L * 0.34, 0], [0, -L * 0.36, 0], 0.034, 0.034, 10).s('white', 0x3f6a2c, 0.6).cyl([0, 0.014, 0], [0, -0.002, 0], 0.02, 0.0285, 8); }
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
  if (a.k === 'balogo' && p.cl === 1 && a.jp < 20) { const n = Math.floor(U.uTime.value * 0.17 + fase(p.tint) - 0.6); if (a.bn !== undefined && n > a.bn) K.G.audio.titik('kentongan', { d: a.jp, pan: K.pan(p) }, { v: 0.1, R: 6, r: 1.7 }); a.bn = n; }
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
