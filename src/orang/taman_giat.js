// Kegiatan pengunjung Taman Palidangan: anak bermain ayunan dan ibu yang duduk santai di bangku taman.
import { Geo } from '../gfx/geo.js';
import { poseJalan, raih } from './warga.js';
import { GIAT, BENDA2, NK, V, taruh, hilang, genggamTegak, duduk, napas, goyang, naik } from './tambahan.js';
import * as THREE from 'three';
const PI2 = Math.PI * 2;

// ---- bermain ayunan: gerak bandul yang sebenarnya. Saat melaju ke depan badan rebah ke belakang dan kaki diluruskan; saat kembali badan tegak dan kaki dilipat ke bawah kursi ----
const TG = 2.25, KR = 0.48, AYU = 0.5; // tinggi palang, tinggi kursi saat diam, simpangan (rad)
NK.berayun = 32;
const _R = new THREE.Matrix4(), _T = new THREE.Matrix4();
// putar seluruh badan mengelilingi palang, sesudah posenya selesai dihitung
const putarBadan = (b, a) => { _R.makeTranslation(0, TG, 0).multiply(_T.makeRotationX(a)).multiply(_T.clone().makeTranslation(0, -TG, 0)); for (const m of b.m4) m.premultiply(_R); b.kep.matrix.premultiply(_R); b.kep.matrixWorldNeedsUpdate = true; };
function diAyunan(b, th, e, u, o = {}) { // th = simpangan (+ ke depan), e = 0 kaki terlipat .. 1 kaki lurus dan badan rebah
  const k = b.kaki, L = 0.1 - 0.42 * e, ir = (a, c) => a + (c - a) * e; duduk(b, 0, { hip: [0, KR + 0.07 * k, -0.01 + 0.03 * e], L, lentur: 0.26 - 0.14 * e, buka: 0.1, ft: ir(0.5, 0.2), kaki: [-1, 1].map((s) => [s * ir(0.085, 0.07), KR + ir(-0.31, -0.035) * k, ir(0.1, 0.62) * k]), siku: 0.55, nap: napas(u, 2), kpl: [ir(0.1, 0.3) + (o.kx || 0), o.ky || 0, 0], tangan: [[-0.19, 0.9, 0.05], [0.19, 0.9, 0.05]] });
  for (const i of [0, 1]) { const s = i ? 1 : -1; genggamTegak(b, i, V(s * 0.2, TG - 0.05, 0), V(s * 0.2, KR, 0), TG - 0.05 - KR - 0.56 * k, V(s * 0.9, -0.75, -0.35 - 0.2 * e), 0.012); } b.kulitkan(0); putarBadan(b, -th); taruh(b, 'kursiayun', 0, TG, 0, 0, -th);
}
GIAT.berayun = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, 'kursiayun'); },
  diam(b, f) { const a = f / 8 * PI2; diAyunan(b, 0.05 * Math.sin(a), 0.05, f / 8, { ky: 0.3 * Math.sin(a) }); },
  kerja(b, f) { // dua ayunan tiap putaran kerja; yang kedua sedikit lebih tinggi
    const u = ((f / NK.berayun) % 1 + 1) % 1, a = u * 2 * PI2, am = AYU * (1 + 0.07 * Math.sin(u * PI2)), th = am * Math.sin(a), x = Math.min(1, Math.max(0, 0.5 + 0.66 * Math.cos(a - 0.55))), e = x * x * (3 - 2 * x), lk = naik(0.62, 0.7, u) - naik(0.86, 0.95, u); diAyunan(b, th, e, u, { kx: 0.1 * Math.cos(a), ky: 0.45 * lk });
  },
};
// kursi kayu dan dua rantai; asalnya di palang
BENDA2.kursiayun = () => { const g = new Geo(); for (const s of [-1, 1]) g.s('white', 0x8a8e92, 0.4, 0.6).cyl([s * 0.2, 0, 0], [s * 0.2, KR - TG + 0.02, 0], 0.0085, 0.0085, 5, false); return g.s('white', 0x2a6ea4, 0.5).box(0, KR - TG - 0.035, 0, 0.48, 0.035, 0.22).s('white', 0xd8dadc, 0.4, 0.5).cyl([-0.2, KR - TG - 0.02, 0], [0.2, KR - TG - 0.02, 0], 0.014, 0.014, 6); };

// ---- duduk santai di bangku: kaki menapak, tangan di pangkuan, sesekali menoleh ke tempat anak bermain dan membetulkan letak tangan ----
NK.santai = 24;
GIAT.santai = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); },
  diam(b, f) { GIAT.santai.kerja(b, f / 8 * NK.santai * 0.25, 0); },
  kerja(b, f) {
    const u = ((f / NK.santai) % 1 + 1) % 1, kn = naik(0.1, 0.2, u) - naik(0.38, 0.5, u), kr = naik(0.56, 0.66, u) - naik(0.8, 0.9, u), g = goyang(u, 1), k = b.kaki, h = 0.49 + 0.085 * k, t = naik(0.24, 0.34, u) - naik(0.46, 0.56, u);
    duduk(b, 0, { hip: [0.006 * g, h, -0.06], L: 0.03 + 0.05 * kn, lentur: 0.3 - 0.06 * kn, buka: 0.12, kaki: [[-0.1, 0.082, 0.34], [0.1, 0.082, 0.39]], pt: 0.12 * kr - 0.1 * kn, sp: 0.02 * g, nap: napas(u, 3), kpl: [0.1 - 0.06 * kn + 0.02 * g, -0.55 * kn + 0.5 * kr, 0.05 * kr - 0.04 * kn], tangan: [[-0.1, h + 0.13, 0.25], [0.1, h + 0.13, 0.26]] });
    // telapak rebah di atas paha; tangan kanan sekali terangkat menunjuk pelan
    raih(b, 0, { d: 1, p: [-0.1 - 0.06 * t, h + 0.095 + 0.23 * t, 0.25 + 0.13 * t], el: [-0.8, -0.7, -0.3], f: [0.35, -0.25 + 0.35 * t, 1] }); raih(b, 1, { d: 1, p: [0.095, h + 0.092, 0.27], el: [0.8, -0.7, -0.3], f: [-0.45, -0.25, 1] }); b.kulitkan(0);
  },
};
