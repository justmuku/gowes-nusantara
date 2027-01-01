// Penjaga tempat usaha: masing-masing mengerjakan sesuatu yang cocok dengan nama tempatnya. Bu Tini mengelap meja, Pak De mengaduk kopi, penjual soto dan bakso menyendok kuah,
// pelayan rumah makan Padang membawa tumpukan piring, apoteker menulis etiket, dan seterusnya. Digambar dan dipanggang seperti kegiatan warga lain (tambahan.js), tetapi hanya klip kerjanya.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { MUTU } from '../gfx/material.js';
import { SUMBAR } from '../world/daerah.js';
import { ALAT } from '../world/jaga_data.js';
import { poseDiam } from './warga.js';
import { D2, BENDA2, GIAT, NK, V, EU, pasang, taruh, hilang, genggamAlat, jepitKe, gantungkan, kunci, hematNK, napas, goyang, naik, KL } from './tambahan.js';
const PI2 = Math.PI * 2, UP = V(0, 1, 0), G = () => new Geo(), sin = Math.sin, cos = Math.cos;
// ==================== tangan ====================
// telapak menempel di permukaan: p = titik sentuh tengah telapak, d = arah jari, atas = 1 telapak ke bawah (menekan meja), -1 telapak ke atas (menadah)
function telapak(b, i, p, d, atas, pole, gm = b.rapat) {
  const s = i ? 1 : -1, m = b.tgn[i], Z = V(...d).normalize(), Y = V(0, atas, 0).addScaledVector(Z, -Z.y * atas).normalize(), X = V().crossVectors(Y, Z), g = V(...p).addScaledVector(Y, 0.011 * b.kaki), w = V(); (b.gp ||= [])[i] = gm;
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); w.set(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(g); b.ik(b.bahu(i, w), w, b.UA, b.FA, V(...pole), ...b.arms[i]); m.position.copy(g).add(b.end).sub(w);
}
// jari menadah benda bulat (mangkuk, batok)
const tadah = (b) => (b.td1 ||= { m: b.lm.m, w: b.lm.w, q: b.lm.q.map((q, n) => new THREE.Quaternion().slerpQuaternions(b.rapat.q[n], b.gg[0].q[n], n < 3 ? 0.2 : 0.3)) });
// berdiri bekerja: bernapas, berat badannya berpindah pelan, dan kepalanya tidak pernah benar-benar diam. u = bagian putaran kerja, h = besar geraknya
const berdiri = (b, u, p, o, h = 1) => { const nf = napas(u, 2), g = goyang(u, 1) * h, k = o.kpl || [0.05, 0, 0]; poseDiam(b, 0.25, { ...p, tg: [{ p: [-0.2, 1.05, 0.3], d: 1, el: [-0.7, -0.8, -0.3], f: [0, 1, 0] }, { p: [0.2, 1.05, 0.3], d: 1, el: [0.7, -0.8, -0.3], f: [0, 1, 0] }], ...o, nap: nf, L: (o.L || 0) + 0.008 * nf + 0.01 * h * goyang(u, 4), gx: (o.gx || 0) - 0.014 + 0.018 * g, pz: 0.012 - 0.012 * g, pt: (o.pt || 0) + 0.035 * h * goyang(u, 3), kpl: [k[0] + 0.012 * nf + 0.02 * h * goyang(u, 2), k[1] + 0.05 * h * goyang(u, 5), k[2] + 0.03 * h * goyang(u, 6)] }); };
// ==================== gerak ====================
const MJ = ALAT.meja;
// ---- mengelap meja: dua putaran, lalu berdiri melihat ke jalan sebentar ----
NK.lap = 24;
GIAT.lap = { kerja(b, f, p) {
  const u = f / NK.lap, [k, L, kp, ky] = kunci([[0, 1, 0.13, 0.42, -0.12], [0.55, 1, 0.13, 0.42, -0.1], [0.68, 0.1, 0.05, 0.08, 0.1], [0.8, 0, 0.03, 0.02, -0.35], [0.9, 0.2, 0.05, 0.1, -0.2]], u), a = u * PI2 * 3; berdiri(b, u, p, { L, lentur: 0.1 + L * 0.7, kpl: [kp, ky, 0], py: 0.05 * k * sin(a) });
  const x = -0.13 + 0.11 * k * cos(a), z = 0.49 + 0.075 * k * sin(a); telapak(b, 0, [x, MJ + 0.012, z], [0.25, 0, 1], 1, [-0.9, -0.35, -0.4]); telapak(b, 1, [0.24, MJ, 0.4], [-0.35, 0, 1], 1, [0.9, -0.3, -0.4]); b.kulitkan(0); taruh(b, 'lapkain', x + 0.01, MJ, z + 0.02, 0.4 + 0.25 * k * sin(a));
} };
// ---- mengaduk kopi: tangan kiri menahan gelas, tangan kanan memutar sendok, lalu mengetukkannya di bibir gelas ----
const GL = [0.03, 0.46]; NK.seduh = 24;
GIAT.seduh = { kerja(b, f, p) {
  const u = f / NK.seduh, [k, dy, kp, ky] = kunci([[0, 1, 0, 0.42, 0.02], [0.52, 1, 0, 0.42, 0.02], [0.62, 0.2, 0.045, 0.4, 0.02], [0.7, 0, 0.03, 0.2, 0.05], [0.82, 0, 0.035, 0.0, 0.3], [0.92, 0.6, 0, 0.3, 0.1]], u), a = u * PI2 * 5; berdiri(b, u, p, { L: 0.07, lentur: 0.18, kpl: [kp, ky, 0] });
  const G0 = V(GL[0], MJ + 0.012, GL[1]), ex = G0.x + 0.012 * k * cos(a), ez = G0.z + 0.012 * k * sin(a), e = V(ex, MJ + 0.035 + dy, ez), T0 = V(G0.x - 0.03, MJ + 0.172 + dy, G0.z - 0.022); b.pegang(1, V(G0.x, MJ + 0.055, G0.z), UP.clone(), V(0.9, -0.5, -0.3), 0.1, 0.034);
  const T = jepitKe(b, 0, T0.toArray(), [-0.9, -0.45, -0.35], [-0.45, 0.75, -0.35]); b.kulitkan(0); const d = V().subVectors(T, e).normalize(); pasang(b, 'sdteh', T.clone().addScaledVector(d, 0.035), e); taruh(b, 'kopiset', G0.x, MJ, G0.z);
} };
// ---- menyendok kuah dari panci ke mangkuk di tangan kiri. p.pn = tengah bibir panci, p.lj = panjang gagang, p.mk = letak mangkuk ----
const SENDOK = [[0, 0, -0.1, 0, 0, 0.36], [0.14, 0.03, -0.1, 0.03, 0, 0.36], [0.26, 0, -0.1, 0, 0, 0.36], [0.4, 0, 0.13, 0, 0, 0.3], [0.52, 0.85, 0.13, 0.85, 0.05, 0.32], [0.6, 1, 0.075, 1, 0.75, 0.36], [0.7, 1, 0.08, 1, 0.8, 0.34], [0.8, 0.85, 0.14, 0.85, 0.1, 0.1], [0.9, 0.1, 0.13, 0.1, 0, 0.2]];
NK.sendok = 24;
GIAT.sendok = { kerja(b, f, p) {
  const u = f / NK.sendok, [kx, dy, kz, tu, kp] = kunci(SENDOK, u), P = V(...p.pn), M = V(...(p.mk || [0.13, p.pn[1] + 0.02, 0.36])), lj = p.lj || 0.36; berdiri(b, u, p, { L: p.L ?? 0.08, lentur: 0.2, kpl: [kp, -0.18 + 0.4 * kx, 0], py: -0.06 + 0.14 * kx });
  telapak(b, 1, [M.x, M.y, M.z], [-0.5, 0.05, 0.85], -1, [0.8, -0.9, -0.35], tadah(b));
  const e = V(P.x + (M.x - 0.055 - P.x) * kx, P.y + dy + (dy > 0.05 ? p.naik || 0 : 0) * (1 - kx) + (M.y - P.y + 0.03) * kx, P.z + (M.z + 0.03 - P.z) * kz), d = V(...(p.dg || [-0.24, 0.86, -0.42])).lerp(V(...(p.dg2 || p.dg || [-0.24, 0.86, -0.42])), kx).normalize(), t = V(-0.96, 0.24, -0.1).normalize(), h = d.clone().lerp(t, tu * (p.tm ?? 0.8)).normalize(), a = e.clone().addScaledVector(h, lj);
  genggamAlat(b, 0, a, e, 0.05, V(-0.95, -0.5, -0.35), 0.011, 0.25); b.kulitkan(0); pasang(b, p.irus || 'irus', a, e, V(0, 0, 1)); taruh(b, p.wadah || 'mangkuk', M.x, M.y - 0.004, M.z);
} };
// ---- menghidang ala rumah makan Padang: piring bertumpuk dari telapak sampai siku ----
NK.hidang = 16;
GIAT.hidang = { kerja(b, f, p) {
  // menimbang piring di lengan kiri, menyodorkan piring kanan ke pembeli, lalu menoleh memanggil yang lewat
  const u = f / NK.hidang, s = sin(u * PI2), so = naik(0.3, 0.45, u) - naik(0.62, 0.78, u), lk = naik(0.76, 0.86, u) - naik(0.92, 1, u), y = 0.8 * b.C.R['upperarm01.L'].y; berdiri(b, u, p, { L: -0.02 + 0.07 * so, lentur: 0.06 + 0.05 * so, kpl: [0.05 + 0.08 * so, -0.1 * so + 0.45 * lk + 0.12 * s, 0.04 * so], pt: 0.1 * so, tg: [null, null] }, 1.5);
  const g = [0.13, y + 0.01 * goyang(u, 2), 0.4 - 0.02 * so], k = [-0.2 + 0.03 * so, y - 0.02 + 0.05 * so + 0.006 * s, 0.36 + 0.1 * so]; telapak(b, 1, g, [-0.32, 0.02, 1], -1, [0.75, -0.9, -0.5], tadah(b)); telapak(b, 0, k, [0.2, 0.05, 1], -1, [-0.8, -0.9, -0.4], tadah(b)); b.kulitkan(0);
  const el = b.arms[1][1].position.clone(), w = V(...g), d = V().subVectors(w, el).setY(0).normalize(), Y = UP.clone(), X = V().crossVectors(Y, d); ((b.bd ||= {}).piring ||= new THREE.Matrix4()).makeBasis(X, Y, d).setPosition(w.x, w.y + 0.004, w.z); taruh(b, 'piring1', k[0], k[1] + 0.004, k[2] + 0.01);
} };
// ---- mengipasi sate: kipas anyaman digoyang cepat, tangan kiri membalik tusukan ----
NK.kipas = 32;
GIAT.kipas = { kerja(b, f, p) {
  const u = f / NK.kipas, [k, bl, kp, ky] = kunci([[0, 1, 0, 0.4, 0.05], [0.62, 1, 0, 0.42, 0.05], [0.7, 0.15, 0.4, 0.4, 0.15], [0.8, 0, 1, 0.38, 0.15], [0.88, 0.2, 0.5, 0.2, -0.1]], u), q = cos(u * PI2 * 8) * k, v = cos(u * PI2 * 8 + 0.7) * k, B = V(...ALAT.panggang); berdiri(b, u, p, { L: 0.1, lentur: 0.2, kpl: [kp, ky, 0], py: 0.03 * v });
  const h = V(-0.24 + 0.02 * v, B.y + 0.26 + 0.015 * v, 0.36), d = V(0.3 + 0.12 * q, -0.45 + 0.42 * q, 0.75).normalize(), n = V(0.25, 0.8, 0.4); genggamAlat(b, 0, h, h.clone().addScaledVector(d, 0.3), 0.03, V(-0.9, -0.55, -0.35), 0.011, 0.2); const T = jepitKe(b, 1, [B.x + 0.17, B.y + 0.075 + 0.04 * bl, B.z - 0.13], [0.9, -0.5, -0.35], [0.45, 0.8, -0.3]); b.kulitkan(0);
  const X = V().crossVectors(n, d).normalize(); pasang(b, 'kipas', h.clone().addScaledVector(d, -0.03), h.clone().addScaledVector(d, 0.3), X); gantungkan(b, 'tusuk', T, [0, 0, -0.1], EU(0.12 + 0.1 * bl, 0, bl * 2.6));
} };
// ---- sutil di wajan: mendorong, menyelipkan, membalik. p.wj = tengah wajan; kiri = tangan kiri di kuping wajan ('kuping') atau sutil kedua ----
const SUTIL = [[0, 0.02, 0.012, -0.08, 0, 0.42], [0.18, 0.02, 0.012, 0.09, 0, 0.42], [0.3, 0.02, 0.05, 0.06, 0.5, 0.42], [0.4, -0.02, 0.055, -0.02, 1.5, 0.42], [0.5, -0.06, 0.02, -0.06, 0.1, 0.42], [0.62, 0.08, 0.012, 0.02, 0, 0.42], [0.72, -0.07, 0.012, 0.05, 0, 0.4], [0.84, -0.04, 0.06, -0.08, 0, 0.05], [0.93, 0, 0.03, -0.1, 0, 0.25]];
NK.wajan = 24;
GIAT.wajan = { kerja(b, f, p) {
  const u = f / NK.wajan, [x, y, z, r, kp] = kunci(SUTIL, u), W = V(...p.wj), k = p.lr || 1; berdiri(b, u, p, { L: 0.1, lentur: 0.2, kpl: [kp, -0.05 + x, 0], py: x * 0.6 });
  const e = V(W.x + x * k, W.y + y, W.z + z * k), d = V(-0.42, 0.62, -0.66).normalize(), a = e.clone().addScaledVector(d, 0.38), X = V(0.84, 0, -0.54).addScaledVector(d, -(0.84 * d.x - 0.54 * d.z)).normalize().applyAxisAngle(d, r); genggamAlat(b, 0, a, e, 0.05, V(-0.95, -0.5, -0.35), 0.0115, 0.25);
  if (p.kuping) { b.pegang(1, V(...p.kuping), V(-0.35, 0, -0.94).normalize(), V(0.85, -0.7, -0.3), 0.1, 0.014); hilang(b, 'sutil2'); } else { const e2 = V(W.x + 0.1 - x * 0.4, W.y + 0.012 + Math.max(0, y - 0.02) * 0.6, W.z + 0.02 - z * 0.3), d2 = V(0.42, 0.62, -0.66).normalize(), a2 = e2.clone().addScaledVector(d2, 0.38); genggamAlat(b, 1, a2, e2, 0.05, V(0.95, -0.5, -0.35), 0.0115, 0.25); pasang(b, 'sutil2', a2, e2, V(0.84, 0, 0.54).addScaledVector(d2, -(0.84 * d2.x + 0.54 * d2.z)).normalize()); }
  b.kulitkan(0); pasang(b, 'sutil', a, e, X);
} };
// ---- menulis di buku atau etiket: pena bergerak kecil dari kiri ke kanan, lalu melihat pembeli ----
NK.tulis = 16;
GIAT.tulis = { kerja(b, f, p) {
  const u = f / NK.tulis, [x, k, dy, kp, ky] = kunci([[0, -0.035, 1, 0, 0.46, -0.06], [0.62, 0.06, 1, 0, 0.46, -0.02], [0.72, 0.04, 0, 0.03, 0.15, 0], [0.84, 0, 0, 0.03, 0.0, 0.12], [0.93, -0.03, 0, 0.015, 0.3, 0]], u), m = p.mj ?? MJ, a = u * PI2 * 5, X = -0.03 + x, Z = 0.43 + 0.004 * k * sin(a), Y = m + 0.012 + dy; berdiri(b, u, p, { L: 0.09, lentur: 0.22, kpl: [kp, ky, 0] });
  const e = V(X, Y + 0.002 * k * cos(a * 1.0), Z), d = V(-0.3, 0.8, -0.42).normalize(), T = jepitKe(b, 0, e.clone().addScaledVector(d, 0.05).toArray(), [-0.95, -0.35, -0.35], [-0.35, 0.8, -0.35]); telapak(b, 1, [0.13, m + 0.008, 0.41], [-0.6, 0, 0.8], 1, [0.9, -0.35, -0.35]); b.kulitkan(0); const c = V().subVectors(T, e).normalize(); pasang(b, 'pena', e.clone().addScaledVector(c, 0.145), e); taruh(b, 'buku', 0.02, m, 0.45, -0.06);
} };
// ---- menyetrika: setrika meluncur maju mundur, tangan kiri meratakan kain ----
NK.setrika = 16;
GIAT.setrika = { kerja(b, f, p) {
  const u = f / NK.setrika, [x, z, y, r, kp] = kunci([[0, -0.12, 0.36, 0, 0.15, 0.45], [0.2, -0.1, 0.5, 0, 0.05, 0.42], [0.36, -0.07, 0.37, 0, 0.2, 0.45], [0.52, -0.03, 0.5, 0, -0.05, 0.42], [0.66, -0.03, 0.38, 0, 0.1, 0.45], [0.78, -0.12, 0.4, 0.045, 0.2, 0.3], [0.9, -0.14, 0.38, 0.02, 0.2, 0.1]], u), m = p.mj; berdiri(b, u, p, { L: 0.1 + (z - 0.36) * 1.1, lentur: 0.2 + (z - 0.36) * 0.8, kpl: [kp, -0.05, 0], py: 0.1 * (z - 0.42) });
  const g = V(x, m + 0.105 + y, z), d = V(sin(r), 0, cos(r)); b.genggamBatang(0, g, d, V(-1, 0.05, -0.1), 0.0145); telapak(b, 1, [0.2 + 0.03 * sin(u * PI2), m + 0.012, 0.42 + 0.03 * cos(u * PI2)], [-0.3, 0, 1], 1, [0.9, -0.35, -0.35]); b.kulitkan(0); taruh(b, 'setrika', x, m + 0.012 + y, z, r);
} };
// ---- membentangkan songket di depan dada, digoyang pelan supaya benang emasnya berkilau ----
NK.kain = 16;
GIAT.kain = { kerja(b, f, p) {
  const u = f / NK.kain, s = 2.2 * goyang(u, 2), c = 1.6 * goyang(u, 0), q = b.C.R['upperarm01.L'].y, lk = naik(0.5, 0.62, u) - naik(0.82, 0.94, u); berdiri(b, u, p, { L: 0, lentur: 0.08, kpl: [0.22 - 0.2 * lk, 0.12 * s + 0.3 * lk, 0.03 * s] }, 1.4); // digoyang supaya benang emasnya berkilau, sebentar menunduk melihat kainnya, sebentar menatap pembeli
  const A = jepitKe(b, 0, [-0.25, q * 1.0 + 0.012 * s, 0.37 + 0.015 * c], [-0.85, -0.75, -0.2], [-0.35, 0.3, -0.85]), B = jepitKe(b, 1, [0.25, q * 1.0 - 0.012 * s, 0.37 - 0.015 * c], [0.85, -0.75, -0.2], [0.35, 0.3, -0.85]); b.kulitkan(0); const X = V().subVectors(B, A).normalize(), Y = UP.clone().addScaledVector(X, -X.y).normalize(); ((b.bd ||= {}).songketb ||= new THREE.Matrix4()).makeBasis(X, Y, V().crossVectors(X, Y)).setPosition((A.x + B.x) / 2, (A.y + B.y) / 2 + 0.01, (A.z + B.z) / 2);
} };
// ---- menuang kawa dari teko ke batok kelapa ----
NK.tuang = 16;
GIAT.tuang = { kerja(b, f, p) {
  const u = f / NK.tuang, [t, dy, air, kp, ky, gx] = kunci([[0, 0.05, 0.03, 0, 0.3, 0.1, -0.12], [0.14, 0.5, 0.15, 0, 0.42, 0.12, -0.02], [0.22, 0.7, 0.16, 1, 0.42, 0.12, 0.012], [0.55, 0.72, 0.23, 1, 0.42, 0.12, 0.012], [0.63, 0.45, 0.2, 0, 0.4, 0.12, -0.02], [0.75, 0.02, 0.04, 0, 0.1, 0, -0.13], [0.88, 0, 0, 0, 0.02, -0.25, -0.17]], u); berdiri(b, u, p, { L: 0.05, lentur: 0.14, kpl: [kp, ky, 0] });
  const M = V(0.112, 1.02, 0.41); telapak(b, 1, M.toArray(), [-0.5, 0.05, 0.85], -1, [0.8, -0.9, -0.35], tadah(b)); const g = V(gx, 1.2 + dy, 0.41), m = gantungkan(b, 'teko', g, [0, 0, 0], EU(0, 0, -t)); b.genggamBatang(0, g, V(1, 0, 0).transformDirection(m), V(-0.95, 0.05, -0.35), 0.0125); b.kulitkan(0); taruh(b, 'batok', M.x, M.y - 0.006, M.z);
  const c = V(0.185, -0.07, 0).applyMatrix4(m), h = c.y - (M.y + 0.03); taruh(b, 'airkawa', c.x, c.y, c.z); b.bd.airkawa.scale(V(air > 0.5 ? 1 : 1e-3, air > 0.5 ? h / 0.2 : 1e-3, air > 0.5 ? 1 : 1e-3));
} };
// ==================== benda ====================
const mangkuk = (g, r, h, c, isi, ci) => { g.s('white', c, 0.3).loft([[r * 0.42, 0], [r * 0.46, h * 0.1], [r * 0.8, h * 0.5], [r, h], [r * 0.95, h], [r * 0.74, h * 0.52]].map(([q, y]) => Array.from({ length: 16 }, (_, i) => [cos(i / 16 * PI2) * q, y, sin(i / 16 * PI2) * q])), { capB: false }); if (isi) g.s('white', ci, 0.25).cyl([0, h * 0.68, 0], [0, h * 0.72, 0], r * 0.84, r * 0.86, 16); return g; };
const irus = (l, gg, cup, c1, c2) => { const g = G(); g.s('wood', c1, 0.6).cyl([0, 0.02, 0], [0, -l * 0.42, 0], gg, gg * 0.9, 8); g.s('white', c2, 0.25, 0.75).cyl([0, -l * 0.4, 0], [0, -l + 0.02, 0], 0.0045, 0.0045, 6); const R = [[0.2, 0], [0.7, 0.12], [0.95, 0.45], [1, 0.8], [0.93, 0.8], [0.66, 0.2]].map(([q, y]) => Array.from({ length: 12 }, (_, i) => [cos(i / 12 * PI2) * q * cup, -l - 0.01 + y * cup, sin(i / 12 * PI2) * q * cup])); return g.loft(R, { capB: false }); };
Object.assign(BENDA2, {
  lapkain: () => { const g = G(), n = 6, P = (i, j) => { const x = (i / n - 0.5) * 0.2, z = (j / n - 0.5) * 0.17; return [x + 0.008 * sin(j * 2.1), 0.006 + 0.006 * Math.abs(sin(i * 1.9 + j * 1.3)), z + 0.008 * sin(i * 1.7)]; }; g.s('kain', 0xd8e4e8, 0.95); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), [i / n, j / n, (i + 1) / n, (j + 1) / n]); return g; },
  sdteh: () => G().s('white', 0xd8dde0, 0.22, 0.85).cyl([0, 0, 0], [0, -0.165, 0], 0.0026, 0.0022, 5).ball(0, -0.178, 0, 0.011, 0.018, 0.005, 8, 5),
  // gelas kopi yang sedang diaduk, dua gelas menunggu, dan ceret di sebelahnya
  kopiset: () => { const g = G(), gelas = (x, z, isi) => { g.s('white', 0xf0ede4, 0.3).cyl([x, 0, z], [x, 0.008, z], 0.04, 0.056, 16); g.s('white', 0xcfe0e4, 0.06, 0.1).cyl([x, 0.008, z], [x, 0.105, z], 0.027, 0.034, 14, false); if (isi) g.s('white', 0x2a170c, 0.25).cyl([x, 0.012, z], [x, isi, z], 0.0255, 0.031, 14); }; gelas(0, 0, 0.082); gelas(0.17, 0.09, 0.03); gelas(0.27, 0.07, 0.03);
    const x = -0.28, z = 0.1; g.s('white', 0xc8ccd0, 0.22, 0.85).loft([[0.075, 0], [0.095, 0.02], [0.098, 0.08], [0.075, 0.15], [0.045, 0.175], [0.042, 0.185]].map(([r, y]) => Array.from({ length: 16 }, (_, i) => [x + cos(i / 16 * PI2) * r, y, z + sin(i / 16 * PI2) * r]))); g.path([[x + 0.085, 0.07, z], [x + 0.14, 0.11, z], [x + 0.165, 0.165, z]], [0.016, 0.012, 0.009], 7).cyl([x, 0.185, z], [x, 0.195, z], 0.046, 0.03, 14); g.s('white', 0x2a2422, 0.5).ball(x, 0.205, z, 0.012, 0.011, 0.012, 8, 5).path([[x - 0.05, 0.165, z], [x - 0.045, 0.235, z], [x, 0.255, z], [x + 0.045, 0.235, z], [x + 0.05, 0.165, z]], 0.006, 5); return g; },
  irus: () => irus(0.36, 0.0105, 0.042, 0x8a5a34, 0xc8ccd0), irus2: () => { const g = G(); g.s('wood', 0xc8a468, 0.6).cyl([0, 0.03, 0], [0, -0.74, 0], 0.0115, 0.009, 8); return g.s('white', 0x4a2e1c, 0.55).loft([[0.2, 0], [0.7, 0.12], [0.95, 0.45], [1, 0.8], [0.93, 0.8], [0.66, 0.2]].map(([q, y]) => Array.from({ length: 14 }, (_, i) => [cos(i / 14 * PI2) * q * 0.05, -0.765 + y * 0.05, sin(i / 14 * PI2) * q * 0.05])), { capB: false }); },
  mangkuk: () => mangkuk(G(), 0.078, 0.066, 0xf4f1ea, 1, 0xd89a3a).s('white', 0x5f9a3a, 0.7).ball(0.02, 0.048, 0.01, 0.016, 0.006, 0.012, 6, 4).ball(-0.028, 0.048, -0.016, 0.014, 0.006, 0.014, 6, 4).s('white', 0xf0e6c8, 0.6).ball(-0.01, 0.047, 0.03, 0.02, 0.008, 0.016, 7, 4),
  // semangkuk tapai ketan hitam dengan irisan lamang, dan sepiring nasi kapau
  mangkukt: () => { const g = mangkuk(G(), 0.078, 0.066, 0xf4f1ea, 1, 0x2a1420).s('white', 0xf6f0dc, 0.7); for (const [x, z] of [[-0.026, 0.012], [0.024, -0.016]]) g.push(x, 0.052, z, 0.6).cyl([-0.012, 0, 0], [0.012, 0, 0], 0.021, 0.021, 9).pop(); return g; },
  piringn: () => { const g = G(); g.s('white', 0xf4f2ea, 0.28).cyl([0, 0, 0], [0, 0.026, 0], 0.055, 0.112, 18, false).cyl([0, 0.003, 0], [0, 0.005, 0], 0.056, 0.058, 16); g.s('white', 0xf8f6ee, 0.8).ball(-0.01, 0.012, 0.004, 0.072, 0.052, 0.068, 12, 5, 0, 0.5); return g.s('white', 0x7a2412, 0.45).ball(0.048, 0.03, 0.028, 0.032, 0.02, 0.028, 8, 4).s('white', 0x4f7f2c, 0.7).ball(0.03, 0.03, -0.048, 0.034, 0.018, 0.026, 8, 4).s('white', 0xc85a1c, 0.4).ball(-0.052, 0.034, -0.03, 0.026, 0.016, 0.026, 7, 4); },
  // empat piring kecil bersusun naik sepanjang lengan bawah, satu lagi di telapak kanan
  piring: () => { const g = G(), W = [0x8a2a14, 0xe0a030, 0x4a7a2c, 0xc85a1c, 0x6a2a18]; for (let i = 0; i < 4; i++) { const z = 0.03 - i * 0.088, y = 0.01 + i * 0.027; g.push(0, y, z, 0, 0.12); g.s('white', 0xf4f2ea, 0.28).cyl([0, 0, 0], [0, 0.022, 0], 0.045, 0.085, 16, false).cyl([0, 0, 0], [0, 0.004, 0], 0.045, 0.05, 16); g.s('white', W[i], 0.5).ball(0, 0.016, 0, 0.058, 0.026, 0.058, 10, 6); g.pop(); } return g; },
  piring1: () => { const g = G(); g.s('white', 0xf4f2ea, 0.28).cyl([0, 0, 0], [0, 0.022, 0], 0.045, 0.09, 16, false).cyl([0, 0, 0], [0, 0.004, 0], 0.045, 0.05, 16); return g.s('white', 0x7a2412, 0.45).ball(0.015, 0.018, 0, 0.034, 0.02, 0.045, 9, 5).ball(-0.03, 0.018, 0.012, 0.028, 0.018, 0.034, 9, 5); },
  // kipas anyaman: gagang di y = 0 sampai -0,12, daun persegi di ujungnya (tegak lurus z)
  kipas: () => { const g = G(); g.s('wood', 0xb08850, 0.75).cyl([0, 0.03, 0], [0, -0.3, 0], 0.0095, 0.006, 7); g.s('gedek', 0xe8cc94, 0.9).box(0, -0.35, 0, 0.23, 0.21, 0.006, 0.25); g.s('kain', 0xb8342c, 0.9); for (const y of [-0.355, -0.145]) g.box(0, y, 0, 0.236, 0.014, 0.01); for (const x of [-0.115, 0.115]) g.box(x, -0.35, 0, 0.012, 0.21, 0.01); return g; },
  tusuk: () => { const g = G(); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.017; g.s('wood', 0xd8b880, 0.8).cyl([x * 0.5, 0, -0.12], [x, 0, 0.14], 0.0018, 0.0018, 4); for (let k = 0; k < 4; k++) g.s('white', [0x8a4a20, 0x6a3214][(i + k) % 2], 0.5).ball(x, 0, 0.03 + k * 0.026, 0.0085, 0.0075, 0.013, 6, 4); } return g; },
  sutil: () => sutil(), sutil2: () => sutil(),
  pena: () => G().s('white', 0x1c3a8a, 0.35).cyl([0, 0, 0], [0, -0.13, 0], 0.0042, 0.0042, 7).s('white', 0xd8dde0, 0.3, 0.6).cyl([0, -0.13, 0], [0, -0.145, 0], 0.0038, 0.0008, 6),
  buku: () => { const g = G().s('white', 0x2a5a8a, 0.6).box(0, 0, 0, 0.3, 0.004, 0.2); g.s('white', 0xf6f3e8, 0.85).box(-0.073, 0.004, 0, 0.142, 0.004, 0.19).box(0.073, 0.004, 0, 0.142, 0.004, 0.19); g.s('white', 0x6a7a9a, 0.9); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.box(s * 0.073 - (i % 3) * 0.008, 0.0081, -0.07 + i * 0.022, 0.11 - (i % 3) * 0.016, 0.0006, 0.0022, 0, 't'); return g; },
  setrika: () => { const g = G(), S = (k, y) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI2, z = cos(a), x = sin(a); return [x * 0.055 * k * (z > 0 ? Math.sqrt(1 - z * 0.92) : 1), y, z * 0.112 * k + (z > 0 ? 0.02 : 0)]; }); g.s('white', 0xc8ccd0, 0.2, 0.9).loft([S(1, 0), S(1, 0.012)]); g.s('white', 0x2f6ab0, 0.4).loft([S(0.96, 0.012), S(0.9, 0.04), S(0.62, 0.062)]); g.s('white', 0x23272d, 0.5).path([[0, 0.05, -0.075], [0, 0.092, -0.07], [0, 0.093, 0.0], [0, 0.092, 0.05], [0, 0.055, 0.068]], [0.012, 0.0135, 0.0145, 0.0135, 0.012], 8); g.path([[0, 0.07, -0.078], [-0.03, 0.09, -0.16], [-0.1, 0.05, -0.22], [-0.16, 0.0, -0.2]], 0.004, 5); return g; },
  songketb: () => { const g = G(), n = 8, m = 5, P = (i, j) => [(i / n - 0.5) * 0.52, -j / m * 0.4 - 0.012 * sin(i / n * 3.14), 0.014 * sin(i * 1.25 + j * 0.4) * (0.35 + j * 0.16)]; g.s(SUMBAR ? 'songket' : 'batik', 0xffffff, 0.6, 0.15); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = P(i, j + 1), B = P(i + 1, j + 1), C = P(i + 1, j), D = P(i, j), u = [i / n * 1.6, 1 - (j + 1) / m, (i + 1) / n * 1.6, 1 - j / m], z = (q) => [q[0], q[1], q[2] - 0.004]; g.quad(A, B, C, D, u).quad(z(B), z(A), z(D), z(C), u); } return g; },
  // teko kawa: pegangan melengkung di atas (titik genggam di asal, arahnya ke corot = +x)
  teko: () => { const g = G().s('white', 0x8a5230, 0.55); g.loft([[0.05, -0.2], [0.085, -0.17], [0.092, -0.12], [0.07, -0.075], [0.045, -0.06]].map(([r, y]) => Array.from({ length: 16 }, (_, i) => [cos(i / 16 * PI2) * r, y, sin(i / 16 * PI2) * r]))); g.path([[0.075, -0.15, 0], [0.13, -0.125, 0], [0.165, -0.085, 0], [0.185, -0.07, 0]], [0.016, 0.013, 0.0095, 0.009], 7).cyl([0, -0.062, 0], [0, -0.05, 0], 0.048, 0.03, 14).ball(0, -0.043, 0, 0.011, 0.01, 0.011, 7, 5); return g.s('rotan', 0xb08850, 0.7).path([[-0.075, -0.09, 0], [-0.082, -0.03, 0], [-0.045, -0.001, 0], [0, 0, 0], [0.045, -0.001, 0], [0.078, -0.03, 0], [0.068, -0.085, 0]], [0.006, 0.0075, 0.0115, 0.0125, 0.0115, 0.0075, 0.006], 7); },
  batok: () => { const g = G(); g.s('white', 0x5a3a22, 0.5).loft([[0.02, 0], [0.05, 0.012], [0.07, 0.04], [0.068, 0.062], [0.064, 0.062], [0.062, 0.04]].map(([r, y]) => Array.from({ length: 16 }, (_, i) => [cos(i / 16 * PI2) * r, y, sin(i / 16 * PI2) * r])), { capB: false }); return g.s('white', 0x9a5a22, 0.2).cyl([0, 0.03, 0], [0, 0.044, 0], 0.056, 0.0625, 16); },
  airkawa: () => G().s('white', 0xa0602a, 0.15).cyl([0, 0, 0], [0.006, -0.2, 0], 0.0062, 0.0042, 7, false),
});
function sutil() { const g = G().s('wood', 0x8a5a34, 0.6).cyl([0, 0.02, 0], [0, -0.13, 0], 0.0115, 0.0105, 8); g.s('white', 0xc4c8cc, 0.25, 0.85).cyl([0, -0.12, 0], [0, -0.31, 0], 0.0042, 0.0042, 6); return g.box(0, -0.385, 0, 0.08, 0.08, 0.0025); }
// ==================== siapa orangnya ====================
const RMB = ['badan', 'rambut'], HIJ = ['badan', 'hijab'], TEGAK = { kaki: 0.14, lebar: 0.01, siku: 0 }, WB = { baju: 1, kulit: 5 }, WH = { baju: 1, kepala: 4, kulit: 5 };
const j = (giat, laju, benda, asal, n, grup, warna, p = {}, tint = KL) => ({ v: 1, jaga: 1, giat, laju, benda, asal, opsi: [[[n, grup, warna, { ...TEGAK, ...p }, null, tint]]] }), CLM = 'celemek';
export const JAGA = {
  j_tini: SUMBAR ? j('lap', 0.17, ['lapkain'], 'orang3', 'uni', [...HIJ, CLM], { baju: '#8a2f4a', kepala: '#f0d8a0', celana: '#4a2a34', celemek: '#e8dcc0' }) : j('lap', 0.17, ['lapkain'], 'orang3', 'ibu', [...HIJ, CLM], { baju: '#4a7a5a', kepala: '#e8d8a8', celemek: '#c8553a' }),
  j_kopi: SUMBAR ? j('seduh', 0.17, ['kopiset', 'sdteh'], 'orang2', 'uda', [...RMB, 'peci'], { baju: '#7a5a3a', celana: '#3a3634', kepala: '#15161a', kulit: 'gelap' }) : j('seduh', 0.17, ['kopiset', 'sdteh'], 'orang2', 'bapak', RMB, { baju: '#6a4a34', celana: '#3a3634', rambut: '#8a8680', kulit: 'gelap' }),
  j_barista: j('lap', 0.17, ['lapkain'], 'orang2', 'pria', RMB, { baju: '#1f2a28', celana: '#2a2c30', celemek: '#8a5a34' }),
  j_sembako: j('tulis', 0.15, ['buku', 'pena'], 'orang1', SUMBAR ? 'uni' : 'mbak', HIJ, { celana: '#3a4458' }, {}, WH),
  j_soto: j('sendok', 0.2, ['irus', 'mangkuk'], 'orang2', 'pria', [...RMB, CLM], { celana: '#2f3542', celemek: '#1f6a44' }, { pn: ALAT.panciSoto }, WB),
  j_bakso: j('sendok', 0.2, ['irus', 'mangkuk'], 'orang2', 'gemuk', [...RMB, CLM], { celana: '#2f3542', celemek: '#1c6a4a' }, { pn: ALAT.panciBakso }, WB),
  j_padang: j('hidang', 0.16, ['piring', 'piring1'], 'orang2', SUMBAR ? 'uda' : 'pria', SUMBAR ? [...RMB, 'peci'] : RMB, { baju: '#a82a20', celana: '#1f2126', kepala: '#15161a' }),
  j_apotek: j('tulis', 0.15, ['buku', 'pena'], 'orang12', 'kantorw', RMB, { baju: '#f4f6f4', celana: '#eceeec' }, { mj: 1.01 }),
  j_laundry: j('setrika', 0.17, ['setrika'], 'orang1', SUMBAR ? 'uni' : 'mbak', HIJ, { celana: '#3a4458' }, { mj: 0.88 }, WH),
};
if (SUMBAR) Object.assign(JAGA, {
  j_sate: j('kipas', 0.22, ['kipas', 'tusuk'], 'orang3', 'bundo', [...HIJ, CLM], { baju: '#a8482c', kepala: '#f0dcb0', celana: '#ffffff', aksen: '#ffffff', celemek: '#26282c' }),
  j_balado: j('wajan', 0.2, ['sutil', 'sutil2'], 'orang1', 'uni', [...HIJ, CLM], { baju: '#c83a2c', kepala: '#f4e6d0', celana: '#3a3a40', celemek: '#e8dcc0' }, { wj: ALAT.kuali, lr: 1.25, kuping: [0.2, ALAT.kuali[1] + 0.02, 0.5] }),
  j_songket: j('kain', 0.16, ['songketb'], 'orang3', 'maktuo', [...HIJ, 'sandang'], { baju: '#5a2a5a', kepala: '#e8c878', celana: '#ffffff', aksen: '#ffffff' }),
  j_kawa: j('tuang', 0.16, ['teko', 'batok', 'airkawa'], 'orang2', 'uda', [...RMB, 'peci'], { baju: '#5a6a4a', celana: '#3a3634', kepala: '#15161a' }),
  j_lamang: j('sendok', 0.18, ['irus', 'mangkukt'], 'orang3', 'bundo', [...HIJ, CLM], { baju: '#2f7a4a', kepala: '#f4ecd8', celana: '#ffffff', aksen: '#ffffff', celemek: '#e8dcc0' }, { pn: ALAT.tapai, wadah: 'mangkukt' }),
  j_martabak: j('wajan', 0.24, ['sutil', 'sutil2'], 'orang2', 'uda', [...RMB, 'peci', CLM], { baju: '#d08a1c', celana: '#2a2c32', kepala: '#15161a', celemek: '#26282c' }, { wj: ALAT.wajan }),
  j_kapau: j('sendok', 0.17, ['irus2', 'piringn'], 'orang3', 'bundo', [...HIJ, 'tanduak', CLM], { baju: '#8a1c1c', kepala: '#e8c878', celana: '#ffffff', aksen: '#ffffff', celemek: '#e8dcc0' }, { irus: 'irus2', wadah: 'piringn', pn: [-0.34, 0.67, 0.92], mk: [0.13, 1.0, 0.44], lj: 0.72, naik: 0.09, L: 0.1, dg: [-0.02, 0.62, -0.72], dg2: [-0.62, 0.55, -0.5], tm: 0.3 }),
});
for (const [n, d] of Object.entries(JAGA)) D2[n] = { ...d, ped: 1, n, tambahan: 1 };
// mutu Hemat: bingkainya lebih sedikit. Hasilnya: perkiraan tempat di tekstur gerak untuk semua penjaga
export function siapJaga(isi) { if (MUTU.hemat) { hematNK(); for (const d of Object.values(JAGA)) NK[d.giat] = Math.min(16, NK[d.giat]); } return Object.values(JAGA).reduce((s, d) => s + ((MUTU.hd ? 8300 : 4800) + 2 * d.benda.reduce((q, n) => q + isi(n), 0)) * NK[d.giat], 0); }
