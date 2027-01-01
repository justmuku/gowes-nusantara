// Kegiatan warga Sumatera Barat: menenun songket, main domino di lapau, membajak dengan kerbau, menjemur kopi, silek, maelo pukek, dan menumbuk padi.
// Isinya: gerak tiap pekerjaan (klip), alat yang dipegang, benda di tempatnya, letaknya di dunia, dan jadwal orangnya. Dipakai kegiatan.js lewat PAKET.giat.
import { Batch, Geo } from '../gfx/geo.js';
import { U } from '../gfx/material.js';
import { poseJalan, poseDiam } from './warga.js';
import { D2, GIAT, BENDA2, NK, V, EU, pasang, taruh, hilang, pegang, genggamTegak, jepitKe, gantungkan, kunci, duduk, napas, goyang, naik, ciut, sikap, campurTangan } from './tambahan.js';
import { nearestRoad, terrainH } from '../world/map.js';
import { mukaAir } from '../world/wilayah.js';
import { pasangLantai } from '../world/lantai.js';
import { clamp } from '../core/util.js';
const PI2 = Math.PI * 2, saat = (f, k) => ((f / NK[k]) % 1 + 1) % 1, JRK = 3.15; // jarak kerbau di depan pembajak

// ==================== gerak ====================
// ---- menenun: teropong (turak) meluncur di sela benang, ditangkap tangan sebelah, lalu suri dirapatkan dua kali. Setengah putaran ke kiri, setengah ke kanan ----
const KAIN_Y = 0.7, SURI = [[0, 0.6], [0.34, 0.6], [0.5, 0.57], [0.6, 0.415], [0.64, 0.42], [0.72, 0.53], [0.81, 0.41], [0.84, 0.415], [0.93, 0.59]]; // letak suri (z) tiap setengah putaran
const TRPG = [[0, 0.27, 0.49], [0.03, 0.25, 0.49], [0.1, 0.15, 0.49], [0.26, -0.24, 0.49], [0.38, -0.28, 0.42], [0.92, -0.28, 0.42], [0.97, -0.275, 0.47]]; // teropong: letak x (ke arah pelempar) dan z
NK.tenun = 32;
GIAT.tenun = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'turak', 'suri'); },
  diam(b, f) { duduk(b, f / 8, { L: 0.1, angguk: 0.2, look: 0.16 * Math.sin(f / 8 * PI2), tangan: [[-0.2, KAIN_Y + 0.055, 0.36], [0.2, KAIN_Y + 0.055, 0.36]] }); taruh(b, 'turak', 0.05, KAIN_Y + 0.018, 0.5); taruh(b, 'suri', 0, KAIN_Y, 0.6); },
  kerja(b, f) {
    const u = saat(f, 'tenun'), h = (u * 2) % 1, s = u < 0.5 ? -1 : 1, T = s < 0 ? 0 : 1, C = 1 - T, z = kunci(SURI, h)[0], [x0, tz] = kunci(TRPG, h), X = (h > 0.9 ? -0.28 + 0.01 * naik(0.92, 1, h) : x0) * s, nf = napas(u, 2); // T = tangan yang melempar, C = yang menangkap
    const lp = (0.6 - z) * 0.25, lk = clamp(X * 0.9, -0.22, 0.22) * (1 - naik(0.4, 0.5, h)) + clamp(X * 0.9, -0.22, 0.22) * naik(0.9, 1, h); duduk(b, 0, { L: 0.17 + lp + 0.008 * nf, lentur: 0.3, gx: 0.008 * goyang(u, 1), pz: -0.05 * lk, pt: -0.1 * lk, nap: nf, kpl: [0.24 + 0.3 * lp + 0.015 * nf, lk, 0.04 * goyang(u, 3)], kaki: [[-0.13, 0.115 - 0.015 * s * (naik(0.38, 0.48, h) * 2 - 1), 0.4], [0.13, 0.115 + 0.015 * s * (naik(0.38, 0.48, h) * 2 - 1), 0.42]] });
    // tiap tangan berpindah halus antara teropong di tepi kain dan pegangan suri
    const suriG = (i) => { b.genggamBatang(i, V(i ? 0.17 : -0.17, KAIN_Y + 0.15, z), V(i ? -1 : 1, 0, 0), V(i ? 0.8 : -0.8, -0.7, -0.35), 0.0145); return sikap(b, i); }, sisi = (i, x, zz) => { jepitKe(b, i, [x, KAIN_Y + 0.045, zz], [i ? 0.85 : -0.85, -0.6, -0.4], [i ? 0.2 : -0.2, 0.75, -0.5]); return sikap(b, i); };
    for (const i of [T, C]) { const w = (i === T ? naik(0.16, 0.38, h) : naik(0.41, 0.54, h)) - naik(0.89, 0.985, h), A = w < 1 ? i === T ? sisi(i, s * (h < 0.1 ? Math.abs(X) : h > 0.5 ? 0.27 : 0.15 + 0.03 * naik(0.1, 0.2, h)), 0.49 - 0.02 * naik(0.1, 0.2, h)) : sisi(i, h > 0.26 ? X : -s * (0.27 - 0.03 * naik(0.1, 0.26, h)), h > 0.26 ? tz : 0.47 + 0.02 * naik(0.1, 0.26, h)) : null, B = w > 0 ? suriG(i) : null; if (A && B) campurTangan(b, i, A, B, w, V(0, 0.05, 0)); }
    b.kulitkan(0); taruh(b, 'turak', X, KAIN_Y + 0.018, tz); taruh(b, 'suri', 0, KAIN_Y, z);
  },
};
// ---- domino di lapau: kartu di tangan kiri; tangan kanan mengambil satu, mengangkatnya, lalu membantingnya ke meja ----
export const MEJA_Y = 0.68;
// [saat, jepitan kanan x y z, condong, angguk, toleh, miring kepala, putar badan, tangan di tepi meja 0 .. memegang batu 1]
const DOM = [[0, -0.17, 0.725, 0.4, 0.12, 0.14, 0.0, 0, 0, 0], [0.08, -0.17, 0.725, 0.4, 0.13, 0.12, -0.38, 0.03, -0.02, 0], [0.16, -0.17, 0.727, 0.4, 0.13, 0.12, -0.34, 0.02, -0.02, 0], [0.24, -0.17, 0.725, 0.4, 0.15, 0.3, 0.1, 0.05, 0, 0], [0.33, -0.1, 0.78, 0.38, 0.14, 0.31, 0.13, 0.06, 0.02, 0.5], [0.4, 0.035, 0.872, 0.335, 0.13, 0.31, 0.14, 0.04, 0.04, 1], [0.44, 0.03, 0.885, 0.335, 0.13, 0.3, 0.14, -0.02, 0.04, 1], [0.48, 0.05, 0.874, 0.335, 0.13, 0.31, 0.14, -0.04, 0.04, 1], [0.52, 0.045, 0.885, 0.335, 0.12, 0.28, 0.12, 0, 0.03, 1],
  [0.6, -0.16, 1.18, 0.26, -0.02, 0.14, 0.02, 0, -0.1, 1], [0.625, -0.17, 1.2, 0.25, -0.03, 0.14, 0, 0, -0.12, 1], [0.66, -0.1, 0.98, 0.42, 0.14, 0.24, 0, 0, 0.0, 1], [0.685, -0.04, MEJA_Y + 0.02, 0.6, 0.27, 0.34, 0, 0, 0.06, 1], [0.75, -0.04, MEJA_Y + 0.02, 0.6, 0.25, 0.26, 0.05, 0, 0.05, 1], [0.84, -0.15, 0.74, 0.44, 0.1, 0.06, 0.34, -0.05, 0, 0.1], [0.9, -0.17, 0.725, 0.4, 0.07, 0.03, 0.4, -0.08, 0, 0], [0.96, -0.17, 0.725, 0.4, 0.1, 0.1, 0.2, -0.03, 0, 0]];
NK.domino = 32;
GIAT.domino = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'dingklik', 'batu3', 'batu1'); },
  diam(b, f) { GIAT.domino.kerja(b, NK.domino * (0.04 + 0.02 * Math.sin(f / 8 * PI2)), null); },
  // melihat lawan, menimbang kartu di tangan kiri, mengambil satu, membantingnya ke meja, lalu bersandar sambil menoleh ke kawan mainnya
  kerja(b, f, p) {
    const u = saat(f, 'domino'), [x, y, z, L, ag, tl, mr, py, pg] = kunci(DOM, u), nf = napas(u, 3), kg = 0.012 * goyang(u, 4); duduk(b, 0, { L: L + 0.01 * nf, lentur: 0.34, gx: 0.008 * goyang(u, 1), pz: 0.015 * goyang(u, 2), pt: py, nap: nf, kpl: [ag + 0.01 * nf, tl, mr], kaki: [[-0.16, 0.082, 0.3], [0.16, 0.082, 0.34]], tangan: [[-0.17, 0.775 - 0.05 * (1 - Math.min(1, pg * 3)), 0.37], [0.12, 0.83, 0.31]] });
    const A = sikap(b, 0), K = jepitKe(b, 1, [0.11, 0.835 + kg, 0.33], [0.9, -0.75, -0.2], [-0.25, 0.35, -0.9]); gantungkan(b, 'batu3', K, [0, 0.012, 0], EU(-0.35, Math.PI + 0.18, 0));
    const by = naik(0.58, 0.7, u); jepitKe(b, 0, [x, y, z], [-0.9, -0.55, -0.35], [-0.35 + 0.25 * by, 0.5 + 0.4 * by, -0.75 + 0.35 * by]); if (pg < 1) campurTangan(b, 0, A, sikap(b, 0), Math.max(0, pg)); b.kulitkan(0); taruh(b, 'dingklik', 0, 0, -0.05);
    if (u > 0.4 && u < 0.69) { gantungkan(b, 'batu1', b.titikJepit(0), [0, 0.012, 0], EU(-0.35 - 0.85 * by, Math.PI, 0)); ciut(b, 'batu1', naik(0.4, 0.44, u)); } else { taruh(b, 'batu1', -0.04, MEJA_Y + 0.008, 0.6, 0.3, -Math.PI / 2); if (u < 0.5) ciut(b, 'batu1', 1 - naik(0.28, 0.33, u)); }
  },
};
// ---- membajak: tangan kanan menekan gagang bajak, tangan kiri memegang tali kerbau. Berjalan = membajak ----
const GAGANG = [V(-0.17, 0.98, 0.3), V(-0.13, 0.62, 0.56)], TALI_K = [V(0.2, 1.02, 0.34), V(0.27, 1.0, 1.1)];
const PALANG = V(-0.172, 1.035, 0.278), bajak = (b) => { b.genggamBatang(0, PALANG, V(1, 0, 0), V(-0.8, -0.6, -0.55), 0.0155); genggamTegak(b, 1, TALI_K[1], TALI_K[0], TALI_K[0].distanceTo(TALI_K[1]) - 0.03, V(0.9, -0.6, -0.3), 0.008); b.kulitkan(0); taruh(b, 'luku', 0, 0, 0); };
GIAT.bajak = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, L: 0.16, lentur: 0.2, ay: [0, 0], tg: [{ p: [-0.17, 0.95, 0.3], d: 1, el: [-0.85, -0.55, -0.4] }, { p: [0.2, 1.02, 0.32], d: 1, el: [0.8, -0.85, -0.2] }] }); bajak(b); },
  diam(b, f, p) { poseDiam(b, f / 8, { ...p, L: 0.17, lentur: 0.2, gz: 0.05, kpl: [0.12 + 0.05 * Math.sin(f / 8 * PI2), 0.25 * Math.sin(f / 8 * PI2 + 0.9), 0] }); bajak(b); },
  kerja(b, f, p) { GIAT.bajak.diam(b, f, p); },
};
// ---- membolak-balik kopi di tikar dengan tulak (penggaruk kayu): didorong menjauh sedikit terangkat, lalu ditarik pelan ----
const TULAK = [[0, 0.8, 0.03, 0.2, 0.18, 0], [0.1, 0.82, 0.075, 0.19, 0.18, 0], [0.36, 1.33, 0.085, 0.4, 0.3, 0.06], [0.43, 1.36, 0.03, 0.43, 0.33, 0.07], [0.5, 1.35, 0.022, 0.42, 0.33, 0.065], [0.76, 1.03, 0.022, 0.3, 0.25, 0.03], [0.93, 0.805, 0.025, 0.21, 0.19, 0]];
NK.kopi = 32;
GIAT.kopi = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 0.9, 0.12], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.26, 1.42, -0.3), e = V(-0.27, 0.22, 0.62); pegang(b, 0, a, e, 0.66, V(-0.6, -0.5, -0.6), 0.0135); b.kulitkan(0); pasang(b, 'tulak', a, e); },
  diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.34, 0.01, 0.34), a = V(-0.27, 1.55, 0.2); pegang(b, 0, a, e, 0.5, V(-0.7, -0.7, -0.3), 0.0135); b.kulitkan(0); pasang(b, 'tulak', a, e); },
  kerja(b, f, p) {
    // dua garukan tiap putaran, letaknya bergeser; badan maju dengan lutut depan menekuk, lalu menarik dengan berat badan ke belakang
    const U = saat(f, 'kopi'), u = (U * 2) % 1, [z, y, L, len, gz] = kunci(TULAK, u), x = -0.05 - 0.06 * Math.cos(U * PI2) + 0.02 * Math.sin(u * PI2), nf = napas(U, 2), tr = naik(0.45, 0.6, u) - naik(0.75, 0.95, u); poseDiam(b, 0.25, { ...p, L: L - 0.03 * tr, lentur: len, gz: gz - 0.02 * tr, gx: 0.12 * (x + 0.05), pt: 0.1 - 0.35 * (z - 0.95), nap: nf, tekuk: 0.2 + 0.4 * tr, kpl: [0.3 - 0.25 * (z - 0.95), 0.04 + 0.6 * (x + 0.05), 0.03 * goyang(U, 2)], py: -0.18, tapak: [[-0.16, 0, -0.2, 0, -0.35, [-0.25, 0.1, 1]], [0.14, 0, 0.2, 0, 0.12, [0.12, 0.1, 1]]] });
    const e = V(x, y, z), mr = 1.16 - 0.3 * clamp((z - 0.8) / 0.56), a = e.clone().addScaledVector(V(-0.1, Math.sin(mr), -Math.cos(mr)).normalize(), 1.53), l0 = 0.22; /* makin dekat, gagangnya makin tegak */ genggamTegak(b, 0, a, e, l0, V(-0.85, -0.65, -0.35), 0.0135); for (let l = l0 + 0.42; l > l0 + 0.13; l -= 0.01) { genggamTegak(b, 1, a, e, l, V(0.85, -0.7, -0.2), 0.0135); if (b.arms[1][0].position.distanceTo(b.end) < (b.UA + b.FA) * 0.965) break; } b.kulitkan(0); pasang(b, 'tulak', a, e, V(1, 0, 0));
  },
};
// ---- silek: [saat, geser x, geser z, kuda-kuda, condong, putar badan, kaki kanan x y z putar, kaki kiri x y z putar, tangan kanan x y z, tangan kiri x y z, kepala] ----
const SILEK = [
  [0, 0, 0.02, 0.36, 0.04, -0.5, -0.2, 0, -0.32, -0.75, 0.15, 0, 0.32, 0.1, -0.12, 1.02, 0.3, 0.14, 1.2, 0.56, 0.45],
  [0.08, 0, 0.04, 0.38, 0.05, -0.5, -0.2, 0, -0.32, -0.75, 0.15, 0, 0.32, 0.1, -0.14, 1.04, 0.3, 0.12, 1.24, 0.55, 0.45],
  [0.17, 0.05, 0.16, 0.3, 0.08, 0, -0.17, 0.11, 0.12, -0.3, 0.17, 0, 0.32, 0.4, -0.24, 1.0, 0.36, 0.16, 1.2, 0.42, 0],
  [0.26, -0.02, 0.36, 0.42, 0.1, 0.5, -0.15, 0, 0.62, -0.1, 0.19, 0, 0.32, 0.75, -0.13, 1.2, 0.96, 0.12, 1.02, 0.58, -0.45],
  [0.33, -0.02, 0.36, 0.44, 0.08, 0.55, -0.15, 0, 0.62, -0.1, 0.19, 0, 0.32, 0.75, 0.05, 1.38, 0.86, 0.16, 1.0, 0.6, -0.45],
  [0.42, 0.02, 0.3, 0.6, 0.14, 0.2, -0.17, 0, 0.62, -0.25, 0.21, 0, 0.28, 0.75, -0.5, 0.92, 0.62, 0.5, 1.02, 0.42, -0.15],
  [0.5, 0.14, 0.22, 0.26, -0.06, 0.25, -0.16, 0.12, 0.56, -0.1, 0.18, 0, 0.26, 0.6, -0.26, 1.04, 0.5, 0.2, 1.14, 0.52, -0.2],
  [0.56, 0.17, 0.18, 0.12, -0.2, 0.3, -0.06, 0.72, 0.98, 0, 0.17, 0, 0.24, 0.55, -0.3, 1.0, 0.36, 0.2, 1.18, 0.46, -0.25],
  [0.61, 0.17, 0.17, 0.12, -0.2, 0.3, -0.05, 0.76, 1.02, 0, 0.17, 0, 0.24, 0.55, -0.3, 1.0, 0.35, 0.2, 1.18, 0.46, -0.25],
  [0.68, 0.14, 0.12, 0.24, -0.04, 0.1, -0.15, 0.24, 0.42, -0.2, 0.18, 0, 0.24, 0.5, -0.22, 1.04, 0.36, 0.18, 1.14, 0.46, -0.1],
  [0.76, 0.03, -0.02, 0.4, 0.06, -0.3, -0.2, 0, -0.3, -0.7, 0.18, 0, 0.24, 0.3, -0.16, 1.0, 0.24, 0.16, 1.2, 0.48, 0.25],
  [0.84, -0.03, 0, 0.42, 0.06, -0.5, -0.2, 0, -0.32, -0.75, 0.17, 0.05, 0.3, 0.2, -0.34, 0.98, 0.22, 0.24, 1.34, 0.42, 0.45],
  [0.92, 0, 0.02, 0.38, 0.04, -0.5, -0.2, 0, -0.32, -0.75, 0.15, 0, 0.32, 0.1, -0.16, 1.0, 0.28, 0.15, 1.24, 0.54, 0.45],
];
NK.silek = 32;
GIAT.silek = {
  jalan: (b, f, p) => poseJalan(b, f / 16, p), diam: (b, f, p) => poseDiam(b, f / 8, p),
  kerja(b, f, p) {
    const [gx, gz, jk, L, py, ax, ay, az, aw, cx, cy, cz, cw, hx, hy, hz, kx, ky, kz, kp] = kunci(SILEK, saat(f, 'silek')), sz = b.kaki, angkat = Math.max(0, ay - 0.1) * 0.9;
    poseDiam(b, 0.25, { ...p, gx, gz, jongkok: jk, L, py, lentur: 0.12 + Math.max(0, L), nap: napas(saat(f, 'silek'), 4), kpl: [0.02 + L * -0.4, kp, 0], tapak: [[ax, ay * sz, az * sz, -angkat, aw, [-0.35 + 0.2 * Math.min(1, ay * 3), 0.2 + ay, 1]], [cx, cy * sz, cz * sz, 0, cw, [0.35, 0.2, 1]]], tg: [{ p: [hx, hy * sz, hz * sz], d: 1, el: [-0.75, -0.75, -0.1], f: [0.25, -0.35, -0.9] }, { p: [kx, ky * sz, kz * sz], d: 1, el: [0.75, -0.75, -0.1], f: [-0.25, -0.35, -0.9] }] });
  },
};
// ---- maelo pukek: menghadap laut, badan condong ke belakang, kedua tangan bergantian menarik tali yang lewat di sisi kanan badan ----
export const TALI_P = [-0.15, 0.92, 0.14], TURUN = -0.09; // letak tali di tengah kedua tangan, dan kemiringan pantai
NK.pukek = 24;
GIAT.pukek = {
  jalan: (b, f, p) => poseJalan(b, f / 16, p), diam: (b, f, p) => GIAT.pukek.kerja(b, f * 0.35, p),
  kerja(b, f, p) {
    // tiga tarikan tiap putaran, tangan kanan dan kiri bergantian. Tenaganya dari kaki dan punggung: merebah saat menarik, sedikit tegak saat tangan berpindah
    const u = saat(f, 'pukek'), w = u * PI2 * 3, c = Math.cos(w + 0.3 * Math.sin(w)), t = 0.5 - 0.5 * Math.cos(w * 2 + 0.5), kt = 1 + 0.25 * goyang(u, 2), nf = napas(u, 3), lk = naik(0.5, 0.58, u) - naik(0.72, 0.8, u); poseDiam(b, 0.25, { ...p, L: -0.12 - 0.09 * t * kt, lentur: 0.22 + 0.06 * t, jongkok: 0.33 + 0.08 * t * kt, gz: -0.05 - 0.07 * t * kt, gx: -0.015 * c, py: -0.5 + 0.06 * c, pt: 0.1 * c, nap: nf, kpl: [0.12 - 0.05 * t, 0.42 - 0.5 * lk, 0.03 * c], tapak: [[-0.2, 0, -0.26, 0, -0.45, [-0.25, 0.1, 1]], [0.17, 0.0, 0.34, 0, 0.12, [0.12, 0.1, 1]]] });
    const q = (z) => V(TALI_P[0], TALI_P[1] + (z - TALI_P[2]) * TURUN, z), a = q(-0.6), e = q(1.2), l = (z) => (1.2 - z) * Math.hypot(1, TURUN); genggamTegak(b, 0, e, a, l(0.07 + 0.13 * c), V(-1, 0.05, -0.15), 0.0145); genggamTegak(b, 1, e, a, l(0.25 - 0.11 * c), V(0.8, -0.35, 0.1), 0.0145); b.kulitkan(0);
  },
};
// ---- menumbuk padi: alu diangkat tegak lalu dijatuhkan ke lesung; kedua tangan tetap menggenggam di tempat yang sama ----
const TUMBUK = [[0, 0.325, 0.19, 0.14, 0.1], [0.05, 0.3, 0.2, 0.14, 0.1], [0.14, 0.33, 0.18, 0.12, 0.08], [0.46, 0.64, 0.05, 0.04, -0.06], [0.6, 0.665, 0.03, 0.03, -0.08], [0.78, 0.37, 0.17, 0.12, 0.06], [0.84, 0.295, 0.22, 0.16, 0.11], [0.9, 0.335, 0.2, 0.15, 0.1]], LSG = 0.47;
NK.tumbuak = 24;
GIAT.tumbuak = {
  jalan(b, f, p) { poseJalan(b, f / 16, { ...p, tg: [{ p: [-0.26, 1.0, 0.16], d: 1, el: [-0.5, -0.6, -0.6], f: [-0.9, 0.2, 0.2] }, null] }); const a = V(-0.27, 1.86, 0.02), e = V(-0.27, 0.3, 0.32); pegang(b, 0, a, e, 0.86, V(-0.6, -0.5, -0.6), 0.021); b.kulitkan(0); pasang(b, 'alu', a, e); },
  diam(b, f, p) { poseDiam(b, f / 8, p); const e = V(-0.34, 0.0, 0.32), a = V(-0.28, 1.58, 0.22); pegang(b, 0, a, e, 0.42, V(-0.7, -0.7, -0.3), 0.021); b.kulitkan(0); pasang(b, 'alu', a, e); },
  kerja(b, f, p) {
    // dua tumbukan tiap putaran, yang kedua diangkat sedikit lebih tinggi; lutut dan punggung ikut menjatuhkan alunya
    const U = saat(f, 'tumbuak'), u = (U * 2) % 1, am = 1 + 0.1 * Math.sin(U * PI2 - 1), [y0, L, len, ag] = kunci(TUMBUK, u), y = 0.3 + (y0 - 0.3) * am, nf = napas(U, 2); poseDiam(b, 0.25, { ...p, L: L + 0.02, lentur: len, gx: 0.01 * goyang(U, 1), pt: 0.04 * goyang(U, 3), nap: nf, kpl: [0.2 + ag, 0.06 * goyang(U, 2), 0.02 * goyang(U, 4)], lebar: 0.05, jongkok: 0.04 + L * 0.65 }); const m = (y - 0.3) * 0.12, e = V(0.01 * goyang(U, 2), y, LSG - m * 0.4), a = V(0, y + 1.58, LSG - 0.04 - m); genggamTegak(b, 0, a, e, 0.79, V(-0.85, -0.6, -0.2), 0.0215); genggamTegak(b, 1, a, e, 0.96, V(0.85, -0.7, -0.2), 0.0215); b.kulitkan(0); pasang(b, 'alu', a, e);
  },
};

// ==================== alat yang dipegang ====================
Object.assign(BENDA2, {
  // teropong berisi gulungan benang emas, sejajar sumbu x
  turak: () => { const g = new Geo().s('wood', 0x8a5a34, 0.45), R = [[-0.13, 0.002], [-0.1, 0.011], [-0.04, 0.0165], [0.04, 0.0165], [0.1, 0.011], [0.13, 0.002]].map(([x, r]) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI2; return [x, Math.sin(a) * r * 0.8, Math.cos(a) * r]; })); g.loft(R); return g.s('white', 0xe0b040, 0.35, 0.5).cyl([-0.045, 0.006, 0], [0.045, 0.006, 0], 0.0125, 0.0125, 8); },
  // suri: bingkai kayu bergigi rapat yang merapatkan benang. y = 0 di bidang kain, pegangannya di atas
  suri: () => { const g = new Geo().s('wood', 0x7a4a2a, 0.55); g.cyl([-0.42, 0.15, 0], [0.42, 0.15, 0], 0.0145, 0.0145, 9).cyl([-0.42, -0.07, 0], [0.42, -0.07, 0], 0.013, 0.013, 7); for (const x of [-0.4, 0.4]) g.box(x, -0.08, 0, 0.022, 0.24, 0.02); g.s('white', 0xd8b878, 0.6); for (let i = 0; i < 33; i++) g.box(-0.36 + i * 0.0225, -0.062, 0, 0.0045, 0.205, 0.008, 0, 'fblr'); return g; },
  batu1: () => batu(1), batu3: () => batu(3),
  // bajak kayu (luku) dengan mata besi, batang tarik, dan dua tali ke pasangan di leher kerbau
  luku: () => { const g = new Geo().s('wood', 0x7a5432, 0.8), a = GAGANG[0], e = GAGANG[1]; g.cyl([PALANG.x - 0.062, PALANG.y, PALANG.z], [PALANG.x + 0.062, PALANG.y, PALANG.z], 0.0155, 0.0155, 8).path([[PALANG.x, PALANG.y, PALANG.z], [a.x, a.y, a.z], [(a.x + e.x) / 2, (a.y + e.y) / 2, (a.z + e.z) / 2], [e.x, e.y, e.z], [-0.07, 0.32, 0.78], [-0.02, 0.1, 0.98]], [0.0165, 0.0175, 0.019, 0.022, 0.03, 0.036], 8); g.path([[-0.02, 0.05, 0.86], [0, 0.0, 1.12], [0, -0.06, 1.34]], [0.045, 0.05, 0.03], 7); g.s('karat', 0x9a9ca0, 0.5, 0.5); g.tri3([-0.12, -0.02, 1.06], [0.12, -0.02, 1.06], [0, -0.1, 1.44]).tri3([0.12, -0.02, 1.06], [-0.12, -0.02, 1.06], [0, 0.07, 1.12]).tri3([-0.12, -0.02, 1.06], [0, -0.1, 1.44], [0, 0.07, 1.12]).tri3([0.12, -0.02, 1.06], [0, 0.07, 1.12], [0, -0.1, 1.44]); g.s('wood', 0x8a6238, 0.8).path([[-0.035, 0.3, 0.8], [-0.01, 0.42, 1.2], [0, 0.52, 1.75]], [0.026, 0.026, 0.02], 7); g.box(0, 0.5, 1.75, 0.5, 0.04, 0.04); g.s('wood', 0xb89a68, 0.95); for (const s of [-1, 1]) g.path([[s * 0.23, 0.52, 1.75], [s * 0.44, 0.74, 2.7], [s * 0.42, 1.0, 3.74]], 0.011, 5); g.s('wood', 0x7a5432, 0.8).path([[-0.42, 0.96, 3.76], [-0.36, 1.2, 3.84], [-0.18, 1.33, 3.87], [0, 1.37, 3.87], [0.18, 1.33, 3.87], [0.36, 1.2, 3.84], [0.42, 0.96, 3.76]], 0.028, 7).s('wood', 0xb89a68, 0.95); const t = TALI_K; g.path([[t[0].x - 0.004, t[0].y - 0.14, t[0].z - 0.02], [t[0].x, t[0].y, t[0].z], [t[1].x, t[1].y, t[1].z], [0.46, 1.0, 2.4], [0.4, 1.12, 3.8], [0.16, 1.0, 4.5]], 0.007, 4); return g; },
  tulak: () => { const g = new Geo().s('wood', 0xb08a5a, 0.8).cyl([0, 0, 0], [0, -1.53, 0], 0.0135, 0.0135, 7); return g.s('wood', 0x8a6238, 0.85).push(0, -1.5, 0, 0, 0.9).box(0, -0.05, 0, 0.44, 0.1, 0.02, 0.6).pop(); },
  alu: () => { const g = new Geo().s('wood', 0x8a6840, 0.7), R = [[0.02, 0.03], [0, 0.034], [-0.3, 0.032], [-0.5, 0.0215], [-0.98, 0.0215], [-1.15, 0.032], [-1.56, 0.036], [-1.58, 0.03]].map(([y, r]) => Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * PI2; return [Math.cos(a) * r, y, Math.sin(a) * r]; })); return g.loft(R); },
});
// batu domino: putih gading, garis tengah, titik hitam di sisi +z
function batu(n) { const g = new Geo(), T = [[2, 5], [3, 1], [6, 4]], P = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]] }; for (let k = 0; k < n; k++) { g.push((k - (n - 1) / 2) * 0.026, 0, 0, 0, 0, -(k - (n - 1) / 2) * 0.16).s('white', 0xf4eedc, 0.35).box(0, 0, 0, 0.025, 0.05, 0.0075).s('white', 0xb03028, 0.4).box(0, 0, -0.0002, 0.0252, 0.05, 0.0062, 0, 'b').s('white', 0x16161a, 0.5).box(0, 0.0244, 0.0008, 0.02, 0.0012, 0.0066, 0, 'f'); T[k].forEach((t, j) => { for (const [x, y] of P[t]) g.box(x * 0.0065, 0.0125 + j * 0.025 + y * 0.0065 - 0.0018, 0.0008, 0.0036, 0.0036, 0.0066, 0, 'f'); }); g.pop(); } return g; }

// ==================== benda di tempatnya ====================
const lingkar = (r, n, y) => Array.from({ length: n }, (_, i) => { const a = -i / n * PI2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
// panta: alat tenun songket. Asalnya di tempat duduk penenun, benangnya memanjang ke +z
function geoPanta() {
  const g = new Geo(), K = 0x6a4026, K2 = 0x84543a, Y = KAIN_Y; g.s('wood', K, 0.7);
  for (const s of [-1, 1]) { const x = s * 0.53; g.box(x, 0.1, 0.62, 0.06, 0.08, 1.9, 1).box(x, 0, 0.3, 0.07, 0.76, 0.07, 1).box(x, 0, 0.98, 0.07, 1.52, 0.07, 1).box(x, 0, 1.52, 0.07, 0.84, 0.07, 1).box(x, 0, -0.28, 0.07, 0.42, 0.07, 1); g.box(x * 0.98, Y - 0.11, 0.92, 0.045, 0.045, 1.22, 1); g.s('ukir', 0xffffff, 0.7).box(x + s * 0.034, 1.3, 0.98, 0.01, 0.16, 0.09, 1.2, 'lr').s('wood', K, 0.7); g.path([[x, 1.5, 0.98], [x, 1.6, 0.98], [x + s * 0.05, 1.7, 0.98]], [0.035, 0.024, 0.005], 6); }
  g.box(0, 1.44, 0.98, 1.2, 0.07, 0.06, 1).box(0, 0.12, 1.52, 1.0, 0.06, 0.05, 1).box(0, 0.12, 0.3, 1.0, 0.06, 0.05, 1);
  g.s('wood', K2, 0.6).box(0, 0.4, -0.08, 1.12, 0.035, 0.32, 1).box(0, 0.05, 0.42, 0.14, 0.02, 0.4, 1, 'fblrt'); g.box(-0.13, 0.055, 0.42, 0.1, 0.02, 0.36, 1).box(0.13, 0.055, 0.42, 0.1, 0.02, 0.36, 1);
  // gulungan kain jadi di depan penenun, lalu bidang tenunan dan benang lungsin
  g.s('wood', K2, 0.55).cyl([-0.56, Y - 0.045, 0.3], [0.56, Y - 0.045, 0.3], 0.028, 0.028, 9); g.s('songket', 0xffffff, 0.6); const L = [-0.34, 0.34], bid = (z0, y0, z1, y1, u0, u1) => g.quad([L[0], y0, z0], [L[0], y1, z1], [L[1], y1, z1], [L[1], y0, z0], [u0, 0, u1, 1]); for (let i = 0; i < 12; i++) { const a = i / 12 * PI2, b = (i + 1) / 12 * PI2, r = 0.05, p = (t) => [Y - 0.045 + Math.cos(t) * r, 0.3 + Math.sin(t) * r]; const [y0, z0] = p(a), [y1, z1] = p(b); g.quad([L[0], y0, z0], [L[0], y1, z1], [L[1], y1, z1], [L[1], y0, z0], [i * 0.06, 0, (i + 1) * 0.06, 1]); }
  bid(0.3, Y + 0.004, 0.43, Y + 0.004, 0.2, 0.42); g.s('kain', 0x8a1c26, 0.7); bid(0.43, Y + 0.002, 0.98, Y + 0.014, 0, 3); bid(0.98, Y + 0.014, 1.52, Y + 0.03, 0, 3); g.s('white', 0xe0ac3c, 0.4, 0.4); for (let i = 0; i < 15; i++) { const x = -0.322 + i * 0.046; g.quad([x - 0.004, Y + 0.0045, 0.43], [x - 0.004, Y + 0.0325, 1.52], [x + 0.004, Y + 0.0325, 1.52], [x + 0.004, Y + 0.0045, 0.43], [0, 0, 1, 1]); }
  // karok (pengangkat benang) tergantung dari palang atas, dan lidi pembentuk motif
  g.s('wood', K2, 0.6); for (const z of [0.86, 0.94]) { g.cyl([-0.38, Y + 0.14, z], [0.38, Y + 0.14, z], 0.011, 0.011, 6).cyl([-0.38, Y - 0.1, z], [0.38, Y - 0.1, z], 0.011, 0.011, 6); g.s('white', 0xe8dcc4, 0.9); for (let i = 0; i < 24; i++) g.box(-0.334 + i * 0.029, Y - 0.1, z, 0.0035, 0.24, 0.003, 0, 'fb'); for (const x of [-0.3, 0.3]) g.cyl([x, Y + 0.14, z], [x, 1.45, 0.98], 0.0035, 0.0035, 4, false); g.s('wood', K2, 0.6); }
  g.s('wood', 0xd0a868, 0.7); for (let i = 0; i < 9; i++) g.cyl([-0.4, Y + 0.03 + (i % 2) * 0.004, 1.1 + i * 0.032], [0.4, Y + 0.03 + ((i + 1) % 2) * 0.004, 1.1 + i * 0.032], 0.0045, 0.0045, 5); g.s('kain', 0x8a1c26, 0.75).cyl([-0.36, Y + 0.0, 1.52], [0.36, Y + 0.0, 1.52], 0.052, 0.052, 12); g.s('wood', K2, 0.55).cyl([-0.58, Y + 0.0, 1.52], [0.58, Y + 0.0, 1.52], 0.024, 0.024, 8);
  // songket yang sudah jadi disampirkan di palang atas; keranjang gulungan benang di samping
  g.s('songket2', 0xffffff, 0.65); for (const [z, n] of [[1.018, 0], [0.942, 1]]) { const A = [-0.5, 1.02, z], B = [-0.16, 1.02, z], C = [-0.16, 1.512, z], D = [-0.5, 1.512, z], z2 = (q) => [q[0], q[1], q[2] + (n ? 0.004 : -0.004)]; g.quad(A, B, C, D, [0, 0, 1, 1]).quad(z2(B), z2(A), z2(D), z2(C), [1, 0, 0, 1]); } g.quad([-0.5, 1.512, 1.018], [-0.16, 1.512, 1.018], [-0.16, 1.512, 0.942], [-0.5, 1.512, 0.942], [0, 0.9, 1, 1]);
  g.push(0.78, 0, 0.16).s('gedek', 0xd8b47c, 0.9).cyl([0, 0, 0], [0, 0.13, 0], 0.11, 0.155, 12, true, 4, 1); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.025 + 0.03 * (i % 3); g.s('white', [0xe0ac3c, 0x9a1c28, 0xe0ac3c, 0x1c1a24, 0x2a6a4a][i % 5], 0.55, i % 2 ? 0 : 0.3).push(Math.cos(a) * r, 0.13 + 0.02 * (i % 2), Math.sin(a) * r, a, 0, 1.2).cyl([-0.04, 0, 0], [0.04, 0, 0], 0.022, 0.022, 8).pop(); } g.pop();
  return g.build();
}
// meja domino: papan tebal yang sudah mengilap, deretan batu yang sudah dimainkan, dan kopi pemainnya
// main = 1: meja yang sedang dipakai pemain. Batunya dimainkan sungguhan (domino.js), jadi tengahnya kosong dan isinya di sudut
export function geoMeja(main = 0) {
  const g = new Geo().s('wood', 0x7a5236, 0.5), H = MEJA_Y; g.box(0, H - 0.03, 0, 0.84, 0.03, 0.84, 1.6); g.s('wood', 0x5e3c26, 0.7); for (const s of [-1, 1]) { g.box(s * 0.36, H - 0.1, 0, 0.035, 0.07, 0.72, 1).box(0, H - 0.1, s * 0.36, 0.72, 0.07, 0.035, 1); for (const t of [-1, 1]) g.box(s * 0.365, 0, t * 0.365, 0.055, H - 0.03, 0.055, 1); }
  if (!main) { const B = [[-0.2, -0.05, 0], [-0.145, -0.05, 0], [-0.09, -0.05, 1.571], [-0.035, -0.05, 0], [0.02, -0.05, 0], [0.075, -0.05, 0], [0.1, 0.0, 1.571], [0.1, 0.055, 1.571], [-0.215, 0.0, 1.571], [-0.215, 0.055, 1.571]]; for (const [x, z, r] of B) { g.push(x, H, z, r).s('white', 0xf4eedc, 0.35).box(0, 0, 0, 0.05, 0.008, 0.025, 0, 'fblrt').s('white', 0x16161a, 0.5).box(0, 0.0081, 0, 0.0012, 0.0004, 0.02, 0, 't'); for (const s of [-1, 1]) for (const [a, b] of [[-1, 1], [1, -1], [0, 0]]) g.box(s * 0.0125 + a * 0.006, 0.0081, b * 0.006, 0.0036, 0.0004, 0.0036, 0, 't'); g.pop(); } }
  for (const [x, z] of main ? [[-0.3, 0.345], [0.345, 0.3], [0.3, -0.345], [-0.345, -0.3]] : [[0.31, 0.27], [-0.31, 0.3], [0.29, -0.3], [-0.3, -0.28]]) { g.push(x, H, z).s('white', 0xf2f0e8, 0.25).cyl([0, 0, 0], [0, 0.006, 0], 0.03, main ? 0.045 : 0.058, 14).cyl([0, 0.006, 0], [0, 0.062, 0], 0.025, 0.034, 12, false).s('white', 0x24140a, 0.25).cyl([0, 0.05, 0], [0, 0.052, 0], 0.031, 0.032, 12).pop(); }
  g.push(main ? 0.345 : 0, 0, main ? 0.055 : 0); g.s('white', 0x2f80c0, 0.4).cyl([0.0, H, -0.27], [0.0, H + 0.02, -0.27], 0.06, 0.065, 14); g.s('white', 0xc88a3c, 0.75); for (let i = 0; i < 5; i++) g.ball(Math.cos(i * 1.26) * 0.028, H + 0.032, -0.27 + Math.sin(i * 1.26) * 0.028, 0.026, 0.017, 0.019, 7, 5); g.pop();
  // lampu petromaks kuningan untuk main malam
  g.push(main ? -0.25 : 0.25, H, main ? -0.36 : 0.05).s('white', 0xc89a3c, 0.25, 0.85).cyl([0, 0, 0], [0, 0.012, 0], 0.052, 0.055, 14).cyl([0, 0.012, 0], [0, 0.075, 0], 0.055, 0.042, 14).cyl([0, 0.075, 0], [0, 0.1, 0], 0.03, 0.044, 14).cyl([0, 0.205, 0], [0, 0.225, 0], 0.056, 0.05, 14).cyl([0, 0.225, 0], [0, 0.255, 0], 0.045, 0.02, 12).s('white', 0xfff0c4, 0.2, 2).cyl([0, 0.1, 0], [0, 0.205, 0], 0.041, 0.041, 14).s('white', 0x9a9ca0, 0.3, 0.8); g.path([[-0.055, 0.21, 0], [-0.06, 0.3, 0], [0, 0.335, 0], [0.06, 0.3, 0], [0.055, 0.21, 0]], 0.0028, 4); g.pop(); return g.build();
}
// tikar pandan berisi biji kopi yang diratakan; sebagian lebih merah karena baru dipetik
const TKW = 3.3, TKD = 2.0;
function geoKopi() {
  const g = new Geo().s('gedek', 0xd8c490, 0.9).box(0, 0.004, 0, TKW, 0.008, TKD, 1.4, 'fblrt'); g.s('white', 0x2a5a8a, 0.8); for (const s of [-1, 1]) g.box(s * (TKW / 2 - 0.02), 0.005, 0, 0.045, 0.01, TKD, 0, 'fblrt').box(0, 0.005, s * (TKD / 2 - 0.02), TKW, 0.01, 0.045, 0, 'fblrt');
  const n = 22, m = 13, tg = (i, j) => { const x = (i / n - 0.5) * (TKW - 0.34), z = (j / m - 0.5) * (TKD - 0.34), tp = Math.min(1, Math.min(i, n - i, j, m - j) / 1.2); return [x + 0.03 * Math.sin(j * 2.1) * tp, 0.012 + tp * (0.018 + 0.012 * Math.sin(x * 21) + 0.005 * Math.sin(i * 5.1 + j * 3.7)), z + 0.03 * Math.sin(i * 1.7) * tp]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t = (Math.sin(i * 0.7) + Math.sin(j * 1.1 + 1) + Math.sin(i * 1.9 + j * 2.3)) / 3; g.s('kerikil', t > 0.32 ? 0xb8543c : t > -0.1 ? 0x9a6444 : 0x7a5238, 0.8); g.quad(tg(i, j + 1), tg(i + 1, j + 1), tg(i + 1, j), tg(i, j), [i * 0.3, j * 0.3, (i + 1) * 0.3, (j + 1) * 0.3]); }
  let a = 1; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; for (let i = 0; i < 120; i++) { g.s('white', [0x8a3a24, 0x6a3c22, 0xa8482c, 0x5a3420][i % 4], 0.45).push((r() - 0.5) * (TKW - 0.2), 0.034 + r() * 0.01, (r() - 0.5) * (TKD - 0.2), r() * 6.28).ball(0, 0, 0, 0.0125, 0.0085, 0.0095, 5, 3).pop(); }
  g.push(TKW / 2 + 0.34, 0, -0.5).s('gedek', 0xd0ac74, 0.9).cyl([0, 0, 0], [0, 0.3, 0], 0.17, 0.24, 14, true, 4, 1.4).s('kerikil', 0xa8482c, 0.7).cyl([0, 0.25, 0], [0, 0.29, 0], 0.225, 0.13, 12).pop(); return g.build();
}
// lesung panjang dari sebatang kayu dengan dua lubang, dan nyiru berisi beras di sampingnya
function geoLesung() {
  const g = new Geo().s('woodold', 0xb89878, 0.85), P = [[-0.86, 0.13, 0.3], [-0.8, 0.2, 0.36], [-0.66, 0.235, 0.4], [0, 0.25, 0.41], [0.66, 0.235, 0.4], [0.8, 0.2, 0.36], [0.86, 0.13, 0.3]], n = 12, R = P.map(([x, w, h]) => Array.from({ length: n }, (_, i) => { const a = -i / n * PI2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(s)) ** 0.7; return [x, 0.02 + (h - 0.02) * (0.5 + 0.5 * clamp(s * q, -1, 1)), c * w * Math.min(1.12, q) * (0.78 + 0.22 * (0.5 + 0.5 * s))]; })); g.loft(R);
  for (const x of [-0.4, 0.4]) { g.s('white', 0x2c1c10, 0.95).cyl([x, 0.408, 0], [x, 0.4125, 0], 0.135, 0.135, 16); g.s('wood', 0x8a6444, 0.8); g.path(lingkar(0.138, 16, 0.412).map(([a, y, b]) => [x + a, y, b]).concat([[x + 0.138, 0.412, 0]]), 0.012, 5); g.s('kerikil', 0xe0c070, 0.8).cyl([x, 0.411, 0], [x, 0.4165, 0], 0.112, 0.06, 14); }
  g.push(0.2, 0, 1.55, 0.4).s('gedek', 0xd8b878, 0.9).cyl([0, 0, 0], [0, 0.05, 0], 0.27, 0.33, 18, true, 5, 1).s('kerikil', 0xf0e4c0, 0.75).cyl([0, 0.03, 0], [0, 0.07, 0], 0.27, 0.08, 14).pop(); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.45 + 0.5 * ((i * 7) % 10) / 10; g.s('white', 0xd8bc74, 0.9).push(Math.cos(a) * r * 1.5, 0.004, Math.sin(a) * r, a).box(0, 0, 0, 0.05, 0.004, 0.012, 0, 't').pop(); } return g.build();
}
export const benda = (b) => ({ panta: b(geoPanta, 5), meja: b(geoMeja, 6), kopi: b(geoKopi, 5), lesung: b(geoLesung, 4) });

// ==================== tempat dan penghuninya ====================
// bidang kosong seluas 2 hw x 2 hd di sekitar rumah: [a, c, putar] dalam ruang rumahnya
export function halaman(K, q, b, L, hw, hd, jln = 1) {
  const W = K.G.world; for (const [a, c, yw] of L) { const [x, z] = K.ke(b, a, c), yaw = b.yaw + yw, s = Math.sin(yaw), k = Math.cos(yaw); let ok = K.rata(x, z, Math.max(hw, hd), 0.28) && !q.R.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + Math.max(hw, hd)) && !(b.jm && Math.hypot(b.jm.x - x, b.jm.z - z) < 1.9 + Math.max(hw, hd)) && !(b.tm && Math.hypot(b.tm.x - x, b.tm.z - z) < 1.1 + Math.max(hw, hd)); for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { if (!ok) break; const X = x + k * u * hw + s * v * hd, Z = z - s * u * hw + k * v * hd; if (!K.bebas(X, Z, 0.3) || nearestRoad(X, Z).edge < jln) ok = false; } if (!ok) continue; const [i, j] = W.petakDi(x, z); for (let m = -1; m < 2 && ok; m++) for (let n = -1; n < 2 && ok; n++) for (const o of W.isiPetak(i + m, j + n)) if (Math.abs(o.x - x) < 4 && Math.abs(o.z - z) < 4 && !/^(rumput|bunga|mg|rumah|warung|ruko)/.test(o.t)) { const dx = o.x - x, dz = o.z - z; if (Math.abs(dx * k - dz * s) < hw + 0.45 && Math.abs(dx * s + dz * k) < hd + 0.45) { ok = false; break; } } if (ok) return { x, z, yaw }; } return null;
}
// hl: setengah lebar dan dalam bidang yang tidak ditumbuhi rumput
export const pasangTempat = (K, q, k, o, r, hl = null) => { const id = k + Math.round(o.x * 10) + ',' + Math.round(o.z * 10); if (!(K.tmA ||= new Set()).has(id)) { K.tmA.add(id); if (hl) pasangLantai({ x: o.x, z: o.z, yaw: o.yaw, hw: hl[0], hd: hl[1], y: -1e9 }); K.G.world.babat?.(o.x, o.z, r); } const t = { k, x: o.x, z: o.z, y: terrainH(o.x, o.z), yaw: o.yaw, r }; q.R.push(t); return t; };
// warna yang membuat beberapa orang bergerak seirama: fase geraknya dihitung kartu grafis dari warna bajunya (lihat WG di material.js)
const BJ = new Map(); // semua jalur bajak yang sudah dihitung, supaya petani lain tidak berdiri di jalur kerbaunya
export const jauhBajak = (o, d = 3.2) => { for (const b of BJ.values()) if (Math.hypot(o.x - b.x, o.z - b.z) < b.R + d) return false; return true; };
export const seirama = (r, g, fase, u = 0.5) => { const a = (r * 13.7) % 1, n = Math.ceil(7.3 * 0.1 + a - fase) + Math.floor(u * 6); return [r, g, clamp((fase + n - a) / 7.3, 0.02, 0.98)]; };
export const fase = (t) => (t[0] * 13.7 + t[2] * 7.3) % 1;
// benar sekali tiap kali gerak orang ini melewati salah satu saat W (bagian putaran kerjanya): untuk bunyi yang pas dengan hantamannya
export const kena = (a, p, W) => { const q = U.uTime.value * D2[p.t].laju + fase(p.tint), n = W.reduce((s, t) => s + Math.floor(q - t), 0), r = a.bn !== undefined && n > a.bn; a.bn = n; return r; };
// tambahan isi satu petak. K = Kegiatan, q = petaknya, r = acak bibit petak, g = sifat wilayah
export function petak(K, q, r, g, kota) {
  // jalan terdekat; di pantai yang lebar jalannya jauh di belakang orangnya
  const jln = (o) => { let n = nearestRoad(o.x, o.z); for (let l = 25; l < 200 && !n.e; l += 25) n = nearestRoad(o.x - Math.sin(o.yaw) * l, o.z - Math.cos(o.yaw) * l); return n; };
  const di = (pr, t, o, tint, n = jln(o)) => n.e && pas(K.warga(q, r, pr, t, null, { x: o.x, z: o.z, yaw: o.yaw, y: o.y, e: n.e, s: n.s, sd: n.side || 1, lo: n.d, rapat: 1 }, tint)), pas = (w) => { w.tw = 0.5; return w; }; // tinggi badan rata-rata, supaya tangannya pas di alatnya
  for (const b of q.W) {
    if (b.j === 'rumah') {
      const w = b.w / 2, d = b.d / 2, gd = b.gd, u = r(), S1 = r() < 0.5 ? 1 : -1, tepi = [[S1 * (w - 1.2), d + 1.7, 0], [-S1 * (w - 1.2), d + 1.7, 0], [S1 * (w + 1.6), 0.6, 0], [-S1 * (w + 1.6), 0.6, 0]];
      // penenun menghadap jalan di depan rumahnya; tikar kopi dan lesung di halaman
      if (u < (gd ? 0.42 : 0.1)) { const o = halaman(K, q, b, tepi, 0.75, 1.15); if (o) { b.tn = pasangTempat(K, q, 'panta', o, 1.7, [0.65, 1.1]); pas(K.warga(q, r, 'tenun', 'orang1', b)); } }
      if (!kota && r() < (gd ? 0.26 : 0.16)) { const o = halaman(K, q, b, [[S1 * w * 0.5, d + 3.0, 0], [-S1 * w * 0.5, d + 3.0, 0], [S1 * (w + 2.4), 0.5, Math.PI / 2], [-S1 * (w + 2.4), 0.5, Math.PI / 2]], 1.75, 1.3, 0.8); if (o) { b.kp = pasangTempat(K, q, 'kopi', o, 2.3, [1.8, 1.15]); K.warga(q, r, 'kopi', 'orang3', b); } }
      if (!kota && gd && r() < 0.45) { const o = halaman(K, q, b, [[-S1 * w * 0.55, d + 2.9, 0], [S1 * w * 0.55, d + 2.9, 0], [-S1 * (w + 1.9), 1, 0], [S1 * (w + 1.9), 1, 0]], 1.1, 1.0, 0.8); if (o) { b.ls = pasangTempat(K, q, 'lesung', o, 1.4, [1.2, 0.9]); for (const n of [0, 1]) pas(K.warga(q, r, 'tumbuak', 'orang3', b, null, seirama(0.25 + r() * 0.6, 0.15 + r() * 0.6, n * 0.5, r()))).nl = n; } }
    } else if (b.j === 'warung' && r() < 0.8) {
      const w = b.w / 2, d = b.d / 2, o = halaman(K, q, b, [[w + 1.7, d - 0.6, 0], [-w - 1.7, d - 0.6, 0], [w + 1.7, 0.2, 0], [-w - 1.7, 0.2, 0], [w * 0.3, d + 1.7, 0]], 1.15, 1.15, 0.7); if (o) { const t = pasangTempat(K, q, 'meja', o, 1.5, [1.0, 1.0]), n = r() < 0.6 ? 4 : 3; for (let i = 0; i < n; i++) { const y = o.yaw + i * Math.PI / 2; di('domino', 'orang2', { x: t.x + Math.sin(y) * 0.72, z: t.z + Math.cos(y) * 0.72, yaw: y + Math.PI }); } }
    }
  }
  // silek sore hari di tanah lapang: berpasangan, saling berhadapan
  if (!kota && q.L.length && r() < 0.6) { const l = q.L[0], y0 = r() * PI2, n = r() < 0.5 ? 2 : 1, cr = r(); q.slk = 1; for (let i = 0; i < n; i++) for (const s of [0, 1]) { const y = y0 + s * Math.PI, a = (i - (n - 1) / 2) * 3.0, x = l.x + Math.cos(y0) * a + Math.sin(y) * 1.12, z = l.z - Math.sin(y0) * a + Math.cos(y) * 1.12; di('silek', 'orang0', { x, z, yaw: y + Math.PI }, seirama(0.2 + 0.5 * r(), 0.3 + 0.4 * r(), (cr + s * 0.5) % 1, r())); } }
  // membajak: jalur melingkar di petak sawah yang berlumpur
  BJ.delete(q.i + ':' + q.j); for (const s of q.S) { if (q.bj) break; const R = [7.5, 6.4, 5.4, 4.6, 3.9].find((R) => { for (let a = 0; a < 12; a++) { const y = a * PI2 / 12; if (!K.lumpur(s.x + Math.sin(y) * (R + 0.7), s.z + Math.cos(y) * (R + 0.7), 0.5) || !K.bebas(s.x + Math.sin(y) * R, s.z + Math.cos(y) * R, 1)) return false; } return true; }); if (R && r() < 0.75 && jauhBajak(s, R + 4)) { BJ.set(q.i + ':' + q.j, (q.bj = { x: s.x, z: s.z, R })); const y = r() * PI2; const w = di('bajak', 'orang5', { x: s.x + Math.sin(y) * R, z: s.z + Math.cos(y) * R, yaw: y + Math.PI / 2 }); if (w) w.bj = q.bj; } }
  // maelo pukek: sebaris orang menarik tali dari laut
  if (g.pantai > 0.4 && r() < 0.7) for (let a = 0; a < 70; a++) {
    const x = q.x[0] + (r() - 0.5) * 78, z = q.x[1] + (r() - 0.5) * 78, m = mukaAir(x, z); if (m < -1e8) continue; const h = terrainH(x, z) - m; if (h < 0.35 || h > 0.8) continue; let bt = null, bh = 0; for (let d = 0; d < 16; d++) { const y = d * PI2 / 16, k = terrainH(x + Math.sin(y) * 9, z + Math.cos(y) * 9) - m; if (k < bh) { bh = k; bt = y; } } if (bt === null || bh > -0.25) continue;
    const s = Math.sin(bt), c = Math.cos(bt), N = 5 + Math.floor(r() * 2); let ok = terrainH(x + s * 22, z + c * 22) - m < -0.5 && !!jln({ x, z, yaw: bt }).e; for (let i = 0; i < N + 1 && ok; i++) { const X = x - s * i * 1.2, Z = z - c * i * 1.2, y = terrainH(X, Z) - m; if (!K.bebas(X, Z, 0.7) || y < 0.25 || y > 2.6 || nearestRoad(X, Z).edge < 1.5) ok = false; } if (!ok) continue;
    const T = []; for (let i = 0; i < N; i++) { const X = x - s * i * 1.2, Z = z - c * i * 1.2; di('pukek', 'orang0', { x: X, z: Z, yaw: bt }, seirama(0.12 + 0.75 * r(), 0.12 + 0.7 * r(), 0, r())); T.push([X, terrainH(X, Z), Z]); } q.pk = { x, z, yaw: bt, m, T }; break;
  }
}
// letak satu kegiatan bagi orang yang tinggal di rumah b
export function cari(K, w, k, isi) {
  const b = w.b; if (!b) return undefined; const t = (o, a, c, yw) => { const s = Math.sin(o.yaw), n = Math.cos(o.yaw); return isi(o.x + n * a + s * c, o.z - s * a + n * c, o.yaw + yw, { rapat: 1 }); };
  if (k === 'tenun') return b.tn ? t(b.tn, 0, -0.5, 0) : null; if (k === 'kopi') return b.kp ? t(b.kp, 0.4, 1.5, Math.PI) : null; if (k === 'tumbuak') return b.ls ? t(b.ls, w.nl ? 0.4 : -0.4, w.nl ? 0.47 : -0.47, w.nl ? Math.PI : 0) : null; return undefined;
}
// gerak di tempatnya: membajak berputar mengikuti jalurnya, yang lain diam di tempat sambil bekerja
export function kerja(K, a, dt, kl) {
  const p = a.p, w = a.w, T = a.T;
  // bunyi alu menghantam lesung dan batu domino dibanting, tepat saat geraknya sampai di bawah
  if ((a.k === 'tumbuak' || a.k === 'domino') && p.cl === 1 && a.jp < 24) { const tb = a.k === 'tumbuak'; if (kena(a, p, tb ? [0.42, 0.92] : [0.682])) K.G.audio.titik(tb ? 'gedebuk' : 'kentongan', { d: a.jp, pan: K.pan(p) }, tb ? { v: 0.17, R: 9, r: 1.3 } : { v: 0.09, R: 5, r: 2.1 }); }
  if (a.k === 'bajak' && w.bj) { const { x, z, R } = w.bj, y0 = Math.atan2(p.x - x, p.z - z), y = y0 + 0.9 / R; a.yt = y0 + Math.PI / 2 + Math.asin(JRK / 2 / R); if ((T % 64) > 57) return [0, null, 0, 0, 0]; const e = 1.6 * (R - Math.hypot(p.x - x, p.z - z)); return [p.v, null, 0, x + Math.sin(y) * (R + e * 0.2), z + Math.cos(y) * (R + e * 0.2)]; }
  if (a.k === 'kopi') { const o = w.b.kp; if ((a.gt = (a.gt ?? 9) - dt) <= 0) { a.gt = 9 + Math.random() * 6; a.gs = (Math.random() - 0.5) * 2.1; } const g = a.gs ?? 0.4, s = Math.sin(o.yaw), c = Math.cos(o.yaw), X = o.x + c * g + s * 1.5, Z = o.z - s * g + c * 1.5, d = Math.hypot(X - p.x, Z - p.z); if (d > 0.12) return [Math.min(0.6, 0.15 + d * 1.5), null, 0, X, Z]; return [0, a.q.yaw, kl, 0, 0]; }
  return null;
}

// ==================== menggambar ====================
export function gambar(K, B, isi, dt) {
  const G = K.G, p = G.p, nd = K.tr.nd; for (const o of K.dr || []) { if (o.main || (o.k === 'kopi' && !isi)) continue; const g = o.k === 'panta' ? -0.5 : 0; B[o.k].add(o.x + Math.sin(o.yaw) * g, o.y, o.z + Math.cos(o.yaw) * g, o.yaw); }
  // kerbau pembajak: berjalan di jalur yang sama, sedikit membelok lebih dulu daripada pembajaknya
  const L = (K.tr.tarik ||= []); L.length = 0; for (const q of K.tr.pj.list) {
    if (q.t !== 'g_bajak' || q.korban || Math.abs(q.x - p.x) > 170 || Math.abs(q.z - p.z) > 170) continue; const k = (q.kb ||= { yw: q.yaw, w: 0, ph: q.tw || 0, cw: 1, x: q.x, z: q.z, v: 0 }), lj = dt > 0 ? Math.min(3, Math.hypot(q.x - k.x, q.z - k.z) / dt) : k.v, v = (k.v += (lj - k.v) * Math.min(1, dt * 4)), d = Math.atan2(Math.sin(q.yaw - k.yw), Math.cos(q.yaw - k.yw)); k.yw = q.yaw; k.x = q.x; k.z = q.z; if (v > 0.25 && dt > 0) k.w += (clamp(Math.asin(clamp(d / dt * JRK / 2 / v, -0.7, 0.7)), -0.6, 0.6) - k.w) * Math.min(1, dt * 0.8);
    const x = q.x + Math.sin(q.yaw) * JRK, z = q.z + Math.cos(q.yaw) * JRK; k.ph = (k.ph + v * dt / 0.97) % 1; k.cw += ((v > 0.12 ? 0 : 0.97) - k.cw) * Math.min(1, dt * 4); L.push({ t: 'kerbau', x, y: G.kk.tanah(x, z), z, yaw: q.yaw + k.w, s: 1, tint: null, ph: k.ph, cl: 0, cw: k.cw });
  }
}
// tali pukek: dari tangan orang-orangnya turun ke laut, lalu deretan pelampung jaringnya
export function tali(K, PK) {
  const M = (K.tl ||= new Map()), G = K.G, ada = (o) => K.tr.pj.list.some((q) => q.t === 'g_pukek' && Math.abs(q.x - o.x) < 12 && Math.abs(q.z - o.z) < 12); for (const [o, b] of M) if (!PK.includes(o) || !ada(o)) { G.sc.remove(b.mesh); b.mesh.geometry.dispose(); M.delete(o); }
  for (const o of PK) {
    if (M.has(o) || !ada(o)) continue; const s = Math.sin(o.yaw), c = Math.cos(o.yaw), y0 = o.T[0][1], P = [], di = (a, l) => [c * a + s * l, -s * a + c * l], N = o.T.length; { const [x, , z] = o.T[N - 1], q = (a, l, h) => { const [i, j] = di(a, l), X = x - o.x + i, Z = z - o.z + j; P.push([X, terrainH(X + o.x, Z + o.z) + h - y0, Z]); }; for (let k = 0; k < 40; k++) { const a = k * 0.42, R = 0.2 + 0.3 * (k / 40) + 0.03 * Math.sin(k * 1.7); q(-0.1 + Math.sin(a) * R, -2.35 + Math.cos(a) * R, 0.015 + 0.012 * Math.floor(k / 15) + 0.008 * Math.sin(k * 2.3)); } q(-0.25, -1.7, 0.03); q(-0.2, -1.0, 0.3); q(TALI_P[0], -0.35, 0.9); }
    for (let i = N - 1; i >= 0; i--) for (const l of [-0.05, 0.4]) { const [x, y, z] = o.T[i], [a, b] = di(TALI_P[0], l); P.push([x - o.x + a, y - y0 + TALI_P[1] + (l - TALI_P[2]) * TURUN, z - o.z + b]); } const m = o.m - y0 + 0.02, [, ya] = P[P.length - 1], J = 15; for (let i = 1; i <= 8; i++) { const u = i / 8, l = 0.4 + (J - 0.4) * u, [a, b] = di(TALI_P[0], l), h = terrainH(o.x + a, o.z + b) - y0 + 0.03; P.push([a, Math.max(m, h, ya + (m - ya) * Math.min(1, u * 1.12) - 0.35 * Math.sin(u * Math.PI)), b]); }
    const g = new Geo().s('white', 0xc8b88a, 0.9).path(P, 0.0145, 6, false), F = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (i / 26), [x, z] = di(TALI_P[0] + 13 - Math.cos(a) * 13, J + Math.sin(a) * 15); F.push([x, m, z]); if (i && i < 26) g.s('white', [0xe8641c, 0xf0ece0][i % 2], 0.5).ball(x, m + 0.02, z, 0.13, 0.085, 0.13, 8, 5); } g.s('white', 0xc8b88a, 0.9).path(F, 0.016, 4, false); const b = new Batch(g.build(), G.world.mat, 1, true); G.sc.add(b.mesh); b.begin(); b.add(o.x, y0, o.z, 0); b.end(); b.mesh.frustumCulled = false; M.set(o, b);
  }
}
