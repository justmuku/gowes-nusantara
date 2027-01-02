// Kegiatan pengunjung Taman Palidangan: anak bermain ayunan dan ibu yang duduk santai di bangku taman.
import { Geo } from '../gfx/geo.js';
import { poseJalan, raih } from './warga.js';
import { GIAT, BENDA2, NK, V, pasang, taruh, hilang, duduk, napas, goyang, naik } from './tambahan.js';
import * as THREE from 'three';
const PI2 = Math.PI * 2;

// ---- bermain ayunan: gerak bandul yang sebenarnya. Badan paling rebah saat kursi melaju ke depan melewati titik terendah, lengannya lurus menahan rantai dan kakinya diluruskan.
// Di ujung depan badan ditarik tegak lagi sampai tangan di samping dada dengan siku menekuk ke bawah, lalu kaki dilipat ke bawah kursi sepanjang ayunan mundur ----
const TG = 2.25, KR = 0.48, AYU = 0.5, XR = 0.205; // tinggi palang, tinggi kursi saat diam, simpangan (rad), jarak rantai dari tengah
NK.berayun = 32;
const _R = new THREE.Matrix4(), _T = new THREE.Matrix4(), RT = ['kursiayun', 'rantaiatas', 'rantaibawah'];
// putar seluruh badan beserta kursi dan rantainya mengelilingi palang, sesudah posenya selesai dihitung
const putarBadan = (b, a) => { _R.makeTranslation(0, TG, 0).multiply(_T.makeRotationX(a)).multiply(_T.clone().makeTranslation(0, -TG, 0)); for (const m of b.m4) m.premultiply(_R); b.kep.matrix.premultiply(_R); b.kep.matrixWorldNeedsUpdate = true; for (const k of RT) b.bd[k].premultiply(_R); };
const PG = KR + 0.465; // tinggi genggaman di rantai: sedikit di atas bahu anak yang duduk tegak, jadi sikunya menggantung ke bawah
function diAyunan(b, th, rb, kk, u, o = {}) { // th = simpangan (+ ke depan), rb = badan rebah 0..1, kk = kaki lurus 0..1
  const k = b.kaki, ir = (a, c, t) => a + (c - a) * t, hy = KR + 0.078 + 0.014 * k, hz = -0.015 + 0.06 * rb, jk = (b.TH + b.SH) * 0.975;
  const lurus = [hz + jk * Math.cos(0.16), hy - jk * Math.sin(0.16)], lipat = [hz + b.TH * 0.96 - b.SH * 0.5, hy - 0.05 - b.SH * 0.84], A = ir(Math.atan2(hy - 0.02 - lipat[1], lipat[0] - hz), 0.16, kk), D = ir(Math.hypot(hy - lipat[1], lipat[0] - hz), jk, kk);
  duduk(b, 0, { hip: [0, hy, hz], L: ir(0.1, -0.76, rb), lentur: ir(0.28, 0.06, rb), buka: 0.08, ft: ir(0.55, -0.7, kk), kaki: [-1, 1].map((s) => [s * ir(0.085, 0.062, kk), hy - D * Math.sin(A), hz + D * Math.cos(A)]), nap: napas(u, 2), kpl: [0.06 + 0.62 * th + (o.kx || 0), o.ky || 0, 0.03 * (o.ky || 0)], tangan: [[-XR, PG, 0], [XR, PG, 0]] });
  // rantai tertarik ke belakang di tempat tangan saat badan rebah, terdorong sedikit ke depan saat badan ditarik tegak
  const gz = ir(0.035, -0.012, rb), g = [0, 1].map((i) => V((i ? 1 : -1) * XR, PG, gz)); for (const i of [0, 1]) { const s = i ? 1 : -1; b.pegang(i, g[i], V(0, 1, -0.03), V(s * ir(0.12, 0.05, rb), -1, ir(-0.5, -0.1, rb)), 0.12, 0.0125, null, 2); } b.kulitkan(0);
  pasang(b, 'rantaiatas', V(0, TG, 0), V(0, PG, gz)); pasang(b, 'rantaibawah', V(0, PG, gz), V(0, KR, 0)); taruh(b, 'kursiayun', 0, KR, 0); putarBadan(b, -th);
}
GIAT.berayun = {
  jalan(b, f, p) { poseJalan(b, f / 16, p); hilang(b, ...RT); },
  diam(b, f) { const a = f / 8 * PI2; diAyunan(b, 0.04 * Math.sin(a), 0.12, 0.08, f / 8, { ky: 0.3 * Math.sin(a) }); },
  kerja(b, f) { // dua ayunan tiap putaran kerja; yang kedua sedikit lebih tinggi
    const u = ((f / NK.berayun) % 1 + 1) % 1, a = u * 2 * PI2, am = AYU * (1 + 0.07 * Math.sin(u * PI2)), th = am * Math.sin(a), hl = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, rb = hl(0.5 + 0.56 * Math.cos(a + 0.1)), kk = hl(0.5 + 0.68 * Math.cos(a - 0.5)), lk = naik(0.62, 0.7, u) - naik(0.86, 0.95, u); diAyunan(b, th, rb, kk, u, { ky: 0.4 * lk });
  },
};
// kursi papan (asalnya di tengah kursi) dan dua pasang potongan rantai: atas (asal di palang) dan bawah (asal di genggaman)
const rantai = (l) => { const g = new Geo().s('white', 0x8a8e92, 0.4, 0.6); for (const s of [-1, 1]) g.cyl([s * XR, 0, 0], [s * XR, -l, 0], 0.0085, 0.0085, 5, false); return g; };
BENDA2.kursiayun = () => new Geo().s('white', 0x2a6ea4, 0.5).box(0, -0.035, 0, 0.5, 0.035, 0.22); BENDA2.rantaiatas = () => rantai(TG - PG + 0.002); BENDA2.rantaibawah = () => rantai(PG - KR + 0.01);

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
