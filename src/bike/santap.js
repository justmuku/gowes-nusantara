// Makan dan minum sambil bersepeda: tangan kanan lepas dari setang, mengambil bekal di saku belakang, membawanya tepat ke bibir, lalu kembali ke setang. Tangan kiri tetap memegang setang.
// Semua letak dihitung dari sendi dan wajah orangnya sendiri, jadi pas untuk semua bentuk badan dan semua jenis sepeda.
import * as THREE from 'three';
import { Geo } from '../gfx/geo.js';
import { V, Q } from '../orang/boneka.js';
import { UJUNG_BOTOL } from './rinci.js';
const M4 = () => new THREE.Matrix4(), _m = M4(), _q = Q(), _e = new THREE.Euler(), cl = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, halus = (t) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
// ---- barang di tangan ---- sumbu +y = arah ke mulut, titik nol = tengah genggaman
const botol = (badan, label, garis, tutup, k = 1) => () => {
  const g = new Geo(), p = (L, seg = 18) => g.path(L.map(([t]) => [0, (t - 0.064) * k, 0]), L.map((q) => q[1] * k), seg, false); g.s('white', badan, 0.22); p([[0, 0.0005], [0.0005, 0.021], [0.003, 0.0275], [0.01, 0.0305], [0.03, 0.031], [0.034, 0.0296], [0.038, 0.031], [0.126, 0.031], [0.140, 0.0298], [0.156, 0.0235], [0.167, 0.0155], [0.174, 0.0128], [0.180, 0.0126]]);
  g.s('white', label, 0.5); p([[0.066, 0.0308], [0.0662, 0.0314], [0.1238, 0.0314], [0.124, 0.0308]]); g.s('white', garis, 0.5); p([[0.098, 0.0313], [0.0982, 0.03165], [0.1138, 0.03165], [0.114, 0.0313]]);
  g.s('white', tutup, 0.45); p([[0.174, 0.0129], [0.1742, 0.0150], [0.1865, 0.0150], [0.1885, 0.0095], [0.1895, 0.0078], [0.1985, 0.0074], [0.2005, 0.0060], [0.2007, 0.0005]], 16); return g.build();
};
// cangkir keramik: digenggam badannya. isi = warna permukaan minuman, buih = gambar daun di atasnya
const cangkirTangan = (badan, isi, buih) => () => {
  const g = new Geo(), p = (L, seg = 22) => g.path(L.map(([t]) => [0, t, 0]), L.map((q) => q[1]), seg, false); g.s('white', badan, 0.18); p([[-0.04, 0.0005], [-0.0395, 0.022], [-0.034, 0.029], [-0.01, 0.033], [0.024, 0.0355], [0.042, 0.037], [0.045, 0.0362], [0.0448, 0.0335], [0.04, 0.0325]]);
  g.s('white', isi, 0.2); p([[0.04, 0.0325], [0.0401, 0.0005]]); if (buih) { g.s('white', buih, 0.45); for (let i = 0; i < 4; i++) g.ball(0, 0.0405, -0.016 + i * 0.01, 0.015 - i * 0.0028, 0.0008, 0.006, 12, 4); } return g.build().translate(0, 0.02, 0); /* digenggam agak di bawah, bibir cangkirnya tetap kelihatan di atas tangan */
};
const CGK = (isi, buih, badan = 0xf4f2ec) => ({ m: 1, r: 0.034, tip: [0.067], b: [cangkirTangan(badan, isi, buih)] });
// lempeng makanan: garis tepi melonjong, dipotong bekas gigitan di ujung atas. a setengah lebar, b setengah panjang, t tebal, e kebulatan, y0 titik nol di dalam lempeng, ab = batas gigitan (1 utuh)
const lempeng = (a, b, t, e, y0, ab, w1, w2, isi) => {
  const g = new Geo(), N = 30, yp = -b + 2 * b * ab, L = Array.from({ length: N }, (_, i) => { const h = i / N * 6.28318 - 1.5708, c = Math.cos(h), s = Math.sin(h); let x = Math.sign(c) * Math.abs(c) ** e * a, y = Math.sign(s) * Math.abs(s) ** e * b, gg = 0; if (ab < 1) { const q = yp - 0.0062 * Math.cos(cl(Math.abs(x) / a) * 1.5) + 0.0013 * Math.sin(x * 900); if (y > q) { y = q; gg = 1; } } return [x, y - y0, gg]; }), cy = L.reduce((s, q) => s + q[1], 0) / N;
  const cincin = (z, k) => L.map(([x, y, gg]) => [x * (gg ? 1 - (1 - k) * 0.6 : k), gg ? y : cy + (y - cy) * k, z]); g.s('white', w1, 0.7).loft([[-0.5, 0.62], [-0.46, 0.8], [-0.3, 0.95], [0, 1]].map(([z, k]) => cincin(z * t, k))); g.s('white', w2, 0.62).loft([[0, 1], [0.24, 0.965], [0.4, 0.86], [0.5, 0.64]].map(([z, k]) => cincin(z * t, k)));
  if (ab < 1) { const c = yp - y0 - 0.0045; g.s('white', isi, 0.9).ball(0, c, 0, a * 0.86, 0.0042, t * 0.4, 12, 6); } return g.build();
};
const pisang = (n) => () => { // n: gigitan 0..3. Kulitnya terbuka tiga helai di sekitar genggaman
  const g = new Geo(), H = (t) => [0, -0.062 + 0.17 * t, 0.018 * (1 - (2 * t - 1) ** 2) - 0.012], ak = [1, 0.8, 0.6, 0.44][n], P = [], R = []; for (let i = 0; i <= 14; i++) { const t = 0.36 + (ak - 0.36) * i / 14; P.push(H(t)); R.push(0.0146 * (n ? 1 : Math.sqrt(1 - cl((t - 0.72) / 0.3) ** 2.4)) + 0.0004); } g.s('white', 0xf3e6b8, 0.7).path(P, R, 12, false); if (n) { const q = H(ak); g.s('white', 0xe9d699, 0.85).ball(q[0], q[1] - 0.001, q[2], 0.0142, 0.0036, 0.0142, 12, 6); }
  g.s('white', 0xe9b926, 0.55).path([0, 0.06, 0.14, 0.25, 0.36, 0.44, 0.47].map((t) => H(t)), [0.0045, 0.0085, 0.0145, 0.0168, 0.0172, 0.0168, 0.0155], 12); g.s('white', 0x5a4420, 0.8).cyl(H(-0.045), H(0.012), 0.0036, 0.0046, 7);
  for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 0.5, c = Math.cos(a), s = Math.sin(a), W = 0.0125, T = [[0.0166, 0.45, 1], [0.0235, 0.5, 1], [0.034, 0.47, 0.92], [0.041, 0.37, 0.72], [0.043, 0.26, 0.42], [0.042, 0.19, 0.12]], cc = (r, t, w, d) => { const q = H(t); return [-1, -0.5, 0, 0.5, 1].map((u) => { const x = r + d - 0.0022 * u * u, y = u * W * w; return [q[0] + c * x - s * y, q[1], q[2] + s * x + c * y]; }); }; g.s('white', 0xe9b926, 0.55).loft(T.map(([r, t, w]) => [...cc(r, t, w, 0.0009), ...cc(r, t, w, -0.0009).reverse()])); } return g.build();
};
// jenis benda. tip: jarak titik nol ke ujung tiap tahap (m). r: jari-jari genggaman (tongkat). t: tebal jepitan
const ROTI = [0.09, 0.066, 0.04], L3 = (f) => [1, 0.76, 0.5].map((k) => () => f(k));
const BENDA = {
  espresso: CGK(0x5a2c10, 0xb8752c), cappuccino: CGK(0xc8945c, 0xf6ecd8), latte: CGK(0xb8804a, 0xf6ecd8), kopiaren: CGK(0x9a6434), kopiseduh: CGK(0x2c140a), kopi: CGK(0x241008), kawa: CGK(0x3a2008, 0, 0x6a4a2a), tehtalua: CGK(0xc8843c, 0xf8e8c0),
  croissant: { t: 0.034, tip: ROTI, b: L3((k) => lempeng(0.028, 0.06, 0.036, 0.9, -0.038, k, 0xdb9a40, 0xc8812e, 0xf4dfae)) }, rotipisang: { t: 0.024, tip: ROTI, b: L3((k) => lempeng(0.033, 0.052, 0.024, 0.55, -0.033, k, 0xe0b868, 0x8a5424, 0xf4e2b0)) },
  air: { m: 1, r: 0.031, tip: [0.1367], b: [botol(0xcfe4ee, 0x2b6fd1, 0xf2f6fa, 0x2f80e0)] }, isotonik: { m: 1, r: 0.031, tip: [0.1367], b: [botol(0xe6eef2, 0x1746a4, 0xf4f7f9, 0xf0f3f5)] }, vitamin: { m: 1, r: 0.027, tip: [0.1189], b: [botol(0xe48a1c, 0xf6cf3a, 0xd4541c, 0xf4f1e8, 0.87)] }, madu: { m: 1, r: 0.027, tip: [0.1189], b: [botol(0xc27a14, 0xf0e2b8, 0x6b3d12, 0xd9a92a, 0.87)] },
  pisang: { r: 0.0172, tip: [0.1052, 0.0752, 0.0412], b: [pisang(0), pisang(1), pisang(2)], sisa: pisang(3) },
  roti: { t: 0.034, tip: ROTI, b: L3((k) => lempeng(0.036, 0.055, 0.04, 0.62, -0.035, k, 0xf0d9a2, 0xb9722c, 0xf7ecd0)) }, cokelat: { t: 0.015, tip: [0.082, 0.0605, 0.037], b: L3((k) => lempeng(0.0165, 0.045, 0.015, 0.28, -0.037, k, 0x4a2514, 0x5a2d18, 0xd9b27a)) },
  ikanasap: { t: 0.02, tip: [0.112, 0.0835, 0.052], b: L3((k) => lempeng(0.021, 0.06, 0.02, 0.9, -0.052, k, 0x6b4020, 0x8a5526, 0xe2c08c)) }, balado: { t: 0.006, tip: [0.053, 0.0402, 0.026], b: L3((k) => lempeng(0.027, 0.0275, 0.0035, 0.96, -0.0255, k, 0xb8431c, 0xc9581f, 0xe0a050)) }, pinukuik: { t: 0.013, tip: [0.066, 0.049, 0.031], b: L3((k) => lempeng(0.034, 0.0345, 0.013, 1, -0.0315, k, 0xd9a55a, 0xb8752c, 0xf6e8c4)) },
};
Object.assign(BENDA, { dodolk: { t: 0.015, tip: [0.066, 0.049, 0.031], b: L3((k) => lempeng(0.017, 0.038, 0.016, 0.42, -0.032, k, 0x3a1c10, 0x4a2414, 0x5e3320)) }, lamangk: { t: 0.02, tip: [0.066, 0.049, 0.031], b: L3((k) => lempeng(0.024, 0.036, 0.022, 0.8, -0.032, k, 0x6f8a3c, 0xf0ead8, 0xf8f4e6)) }, apam: { t: 0.013, tip: [0.066, 0.049, 0.031], b: L3((k) => lempeng(0.034, 0.0345, 0.012, 1, -0.0315, k, 0xc8884a, 0xa86830, 0xe8c090)) }, wadai: { t: 0.022, tip: [0.066, 0.049, 0.031], b: L3((k) => lempeng(0.024, 0.037, 0.026, 0.9, -0.032, k, 0xd8a050, 0xb87430, 0xf0dca8)) } });
const geo = new Map(), ambilGeo = (f) => geo.get(f) || (geo.set(f, f()), geo.get(f));
// celah bibir tiap tokoh: tinggi dan kedalamannya (m), dari tools/karakter/kumis.py
const BIBIR = { pria: [1.5795, 0.1615], wanita: [1.5557, 0.147], bapak: [1.5802, 0.1565] };
// titik tengah celah bibir tokoh (ruang rangkanya)
export function bibirTokoh(R) {
    const C = R.C, A = (C.dasar || C).geo.kepala, B = C.geo.kepala, sk = C.skala || 1, b = BIBIR[C.id] || BIBIR.pria, D = (A.userData.bibir ??= (() => { const P = A.attributes.position; let n = 0, d = 9; for (let i = 0; i < P.count; i++) { const e = Math.hypot(P.getX(i) * 2, P.getY(i) - b[0], P.getZ(i) - b[1]); if (e < d) { d = e; n = i; } } return n; })()), P = A.attributes.position, T = B.attributes.position;
    /* titik tengah celah bibir, ikut bergeser kalau bentuk wajahnya diubah */ return V(0, b[0] + T.getY(D) - P.getY(D), b[1] + T.getZ(D) - P.getZ(D)).multiplyScalar(sk).applyMatrix4(R.m4[C.ix.head]);
  }
export const bendaSantap = (id, minum) => BENDA[id] || (minum ? BENDA.air : BENDA.roti);
// ---- naskah gerak ---- [detik, tempat]: S setang, K saku, M mulut, D dada, B botol di tempatnya, C botol baru lepas dari tempatnya
const NB = [[0, 'S'], [0.66, 'B'], [0.84, 'B'], [1.12, 'C'], [1.66, 'M'], [3.38, 'M'], [3.96, 'C'], [4.24, 'B'], [4.4, 'B'], [4.98, 'S']];
const NM = [[0, 'S'], [0.46, 'K'], [0.66, 'K'], [1.34, 'M'], [3.06, 'M'], [3.72, 'K'], [3.86, 'K'], [4.42, 'S']], NK = [[0, 'S'], [0.46, 'K'], [0.66, 'K'], [1.36, 'M'], [1.6, 'M'], [2.06, 'D'], [2.74, 'D'], [3.12, 'M'], [3.36, 'M'], [3.8, 'D'], [4.46, 'D'], [4.84, 'M'], [5.06, 'M'], [5.74, 'K'], [5.88, 'K'], [6.44, 'S']], GG = [1.44, 3.2, 4.92], TG = [1.52, 2.06, 2.6];
export const ISI = { minum: [1.5, 1.5], makan: [1.5, 3.5] }; // [tunggu, lama] pengisian tenaga dan perut
export class Santap {
  constructor(R, id, minum, jalan) {
    this.R = R; this.Y = jalan ? new THREE.Quaternion() : null; const k = !jalan && minum && /^(air|isotonik)$/.test(id) && R.key?.botol; this.bt = k || null; this.B = k ? { m: 1, r: 0.0355, tip: [UJUNG_BOTOL], b: [() => k.m.geometry], punya: 1 } : bendaSantap(id, minum); this.mn = !!this.B.m; this.N = k ? NB : this.mn ? NM : NK; this.gs = k ? 0.32 : 0; this.t = 0; this.o = new THREE.Group(); this.k = -1; this.dL = 0; this.tahap(0); this.o.visible = false; R.g.add(this.o); this.akhir = this.N.at(-1)[0]; if (k) k.m.visible = true;
  }
  tahap(n) { if (n === this.k) return; this.k = n; const f = n < this.B.b.length ? this.B.b[n] : this.B.sisa; if (!f) { this.o.clear(); this.habis = 1; return; } const gg = this.B.punya ? f() : ambilGeo(f); if (!this.ms) { this.ms = new THREE.Mesh(gg, this.R.mat); this.ms.castShadow = true; this.ms.frustumCulled = false; this.o.add(this.ms); } else this.ms.geometry = gg; }
  // arah hadap: di sepeda sumbunya ikut sepeda, saat berjalan kaki tubuhnya dihitung di sumbu dunia
  hd(v) { return this.Y ? v.applyQuaternion(this.Y) : v; }
  // selesaikan lebih awal: tangan langsung kembali ke setang
  batal(d = 0.32) { if (this.pl || this.t >= this.akhir - 0.35) return; this.pl = { u: 0, d, s: null, jk: this.jk0 || 0 }; this.o.visible = false; if (this.bt) this.bt.m.visible = true; }
  // maju waktu, hasil: k kepala mendongak, rh rahang, dk duduk
  langkah(dt) {
    this.t += dt; const t = this.t; if (this.pl) { this.pl.u += dt / this.pl.d; if (this.pl.u >= 1) this.usai = 1; } else if (t >= this.akhir + (this.mn ? 0 : 1.1)) this.usai = 1; const x = (this.x ||= {}); x.dk = this.pl ? 1 - this.pl.u : sm(0, 0.35, t) * (1 - sm(this.akhir - 0.4, this.akhir, t)); x.k = x.rh = x.ny = x.rm = 0; x.rw = 0;
    if (this.mn) { const s = this.gs, w = this.pl ? 0 : sm(0.95 + s, 1.4 + s, t) * (1 - sm(3.02 + s, 3.42 + s, t)); let z = 0; for (const g of TG) z += Math.exp(-(((t - s - g) / 0.11) ** 2)); if (this.pl) z = 0; x.k = -0.25 * w - 0.02 * z; x.rh = 0.055 * w; x.rw = w; x.rm = 0.045 * z; if (this.bt) { /* membungkuk sedikit ke kanan supaya tangan sampai ke botol */ x.jk = this.pl ? this.pl.jk * (1 - sm(0, 1, this.pl.u)) : Math.max(sm(0.08, 0.6, t) * (1 - sm(0.92, 1.4, t)), sm(3.62, 4.18, t) * (1 - sm(4.44, 4.95, t))); if (!this.pl) this.jk0 = x.jk; x.k += 0.2 * x.jk; } }
    else { let bk = 0, n = 0, ky = 0; for (const g of GG) { bk = Math.max(bk, sm(g - 0.42, g - 0.14, t) * (1 - sm(g - 0.03, g + 0.09, t))); if (t > g + 0.02) n++; ky = Math.max(ky, sm(g + 0.16, g + 0.34, t) * (1 - sm(g + 1.35, g + 1.62, t))); } if (this.pl) bk = 0; ky *= 1 - bk; const c = 0.5 - 0.5 * Math.cos(t * 12.2); x.rh = 0.27 * bk + ky * (0.012 + 0.06 * c); x.rw = Math.max(bk, ky); x.k = 0.05 * bk + 0.012 * ky * c; x.ny = -0.07 * bk; if (!this.pl) this.tahap(Math.min(n, 3)); }
    return x;
  }
  lepas() { this.o.removeFromParent(); if (this.bt) this.bt.m.visible = true; }
  // sudut engkol yang digambar: saat tangan masuk ke pipa bawah, kaki kanan berhenti di bawah supaya pahanya tidak menabrak lengan, lalu kayuhan menyambung lagi
  engkol(c) {
    if (!this.bt || this.bt.setang) return c; const T = 6.28318, t = this.t, g = t < 2 ? [0, 0.5, 1.02, 1.5] : [3.5, 4.0, 4.5, 5]; let w = this.pl ? 0 : sm(g[0], g[1], t) * (1 - sm(g[2], g[3], t)); if (this.pl) { w = (this.ew || 0) * (1 - sm(0, 1, this.pl.u)); } else this.ew = w; if (w < 0.0001) { this.eT = null; return c; }
    if (this.eT == null) this.eT = Math.PI + T * Math.ceil((c + 0.9 - Math.PI) / T); if (t > g[2] || this.pl) this.eT += T * Math.round((c - this.eT) / T); return c + (this.eT - c) * w;
  }
  // tambahan bungkuk badan [maju, miring, putar]
  bungkuk() { const j = this.x?.jk || 0; return j ? [j * this.dL, j * 0.15, j * 0.2] : null; }
  // ---- letak tujuan (ruang badan) ----
  titik() { return bibirTokoh(this.R); }
  saku() { const R = this.R, C = R.C, g = R.bag.atasan?.geometry, h = C.R['upperleg01.R'], sk = C.skala || 1; let x = g?.userData.sk; if (g && x === undefined) { x = 0; const P = g.attributes.position, y0 = h.y / sk; for (let i = 0; i < P.count; i++) { const y = P.getY(i) - y0, z = P.getZ(i); if (y > 0.03 && y < 0.14 && z > -0.11 && z < 0.01 && P.getX(i) > -0.26) x = Math.min(x, P.getX(i)); } g.userData.sk = x; } return V((x || -0.15) * sk - 0.022, h.y + 0.085 * sk, h.z - 0.075).applyMatrix4(R.m4[C.ix.spine05]); }
  sasaran(n) { // pusat genggaman c, arah ke mulut a, jepit n (jempol ke telunjuk), arah siku p
    const R = this.R, mn = this.mn, tongkat = !this.B.t, S = R.fpA; if (n === 'K') { const c = this.saku(), qd = R.torso.quaternion; return { c, a: (tongkat ? V(0.04, 0.86, 0.5) : V(0.1, -0.93, 0.28)).normalize().applyQuaternion(_q.copy(qd)), n: this.hd(V(0.25, 0.1, -0.96)), p: this.hd(V(-0.72, -0.35, -0.6)) }; }
    if (n === 'B' || n === 'C') { const k = this.bt, b = R.key, c = k.m.position.clone(), a = V(...k.a); if (k.setang) { _q.setFromAxisAngle(b.axis, (R.sr || 0) + (b.stg || 0)); c.applyQuaternion(_q).add(b.hb); a.applyQuaternion(_q); } if (n === 'C') c.addScaledVector(a, k.setang ? 0.13 : 0.115).add(k.setang ? V(-0.01, 0, -0.04) : V(-0.09, 0.03, 0.01)); return { c, a, n: V(0, 0, 1), p: k.setang ? V(-0.62, -0.78, -0.1) : V(-0.82, 0.12, -0.5) }; }
    const m = this.titik(); if (S) m.add(this.hd(this.Y ? V(-0.03, -0.015, 0.17) : V(-0.012, -0.095, 0.075))); /* orang pertama: diturunkan sedikit supaya jalan tetap terlihat dan benda tidak menembus kamera */ const tp = this.B.tip[Math.min(this.k, this.B.tip.length - 1)], a = mn ? (S ? V(0.42, 0.3, -0.86) : V(0.27, -0.33, -0.9)) : tongkat ? V(0.42, 0.36, -0.83) : V(0.6, 0.26, -0.76); a.normalize(); _e.set(R.head.rotation.x * (mn ? 0.55 : 0.8), R.head.rotation.y, 0, 'YXZ'); a.applyEuler(_e); const N = this.hd(V(0.05, 0.92, 0.38));
    if (n === 'M') return { c: m.addScaledVector(a, -tp + (mn ? 0.006 : 0.011)), a, n: N, p: this.hd(mn ? V(-0.42, -0.6, 0.62) : V(-0.45, -0.8, 0.35)) };
    return { c: m.add(V(-0.1, -0.19, 0.13).applyEuler(_e)), a: V(0.38, 0.72, -0.58).applyEuler(_e), n: this.hd(V(0.1, 0.6, 0.78)), p: this.hd(V(-0.5, -0.86, -0.1)) };
  }
  // tangan memegang benda di sasaran s
  pegang(s) { const R = this.R; if (this.B.t) R.capitkan(0, s.c, s.n, s.a.clone().negate(), this.B.t, s.p); else R.pegang(0, s.c, s.a, s.p, 0.12, this.B.r); }
  // keadaan pergelangan sekarang: putaran telapak dan titik pergelangan
  baca() { const R = this.R, m = R.tgn[0], gm = R.gp[0], h = qm(gm); return { q: m.quaternion.clone().multiply(h), w: V(-gm.w.x, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(m.position), gm }; }
  tulis(q, w, gm, p) { const R = this.R, m = R.tgn[0]; R.gp[0] = gm; m.quaternion.copy(q).multiply(qm(gm).clone().invert()); R.ik(R.bahu(0, w), w, R.UA, R.FA, p, ...R.arms[0]); m.position.copy(R.end).sub(V(-gm.w.x, gm.w.y, gm.w.z).applyQuaternion(m.quaternion)); }
  // dipanggil sesudah tangan kanan diletakkan di setang. pS: arah siku saat di setang
  tangan(pS) {
    const R = this.R, S = this.baca(), t = this.t, N = this.N; if (this.pl) { const z = this.pl; z.s ||= this.lk || { ...S, p: pS }; const u = halus(z.u), w = z.s.w.clone().lerp(S.w, u); w.add(this.hd(V(-Math.sin(u * Math.PI) * 0.05, 0, 0))); this.tulis(z.s.q.clone().slerp(S.q, u), w, jari(R.buka, S.gm, u), V().copy(z.s.p).lerp(pS, u)); return; }
    if (t >= this.akhir) return; let i = 0; while (i < N.length - 2 && t >= N[i + 1][0]) i++; const [t0, A] = N[i], [t1, B] = N[i + 1], u = halus((t - t0) / (t1 - t0));
    if (A === 'S' || B === 'S') { // antara setang dan saku: jari membuka, melintas di luar paha, lalu menutup
      const masuk = A === 'S', k = masuk ? u : 1 - u, s = this.sasaran(masuk ? B : A); this.pegang(s); if (this.bt) this.kejar(s); const K = this.baca(), q = S.q.clone().slerp(K.q, k), w = S.w.clone().lerp(K.w, k), b = Math.sin(k * Math.PI); if (this.bt) { w.x -= b * (this.bt.setang ? 0.02 : 0.05); w.z += b * 0.03; } else w.add(this.hd(V(-b * 0.085, b * 0.035, 0))); const f = k < 0.5 ? jari(S.gm, R.buka, sm(0, 0.26, k)) : jari(R.buka, K.gm, sm(0.78, 1, k)); this.tulis(q, w, f, V().copy(pS).normalize().lerp(s.p, k)); this.o.visible = false; if (this.bt) this.bt.m.visible = true; if (masuk || k < 0.9) this.simpan(q, w, pS); return;
    }
    const a = this.sasaran(A), b = A === B ? a : this.sasaran(B), s = A === B ? a : { c: a.c.clone().lerp(b.c, u), a: a.a.clone().lerp(b.a, u).normalize(), n: a.n.clone().lerp(b.n, u).normalize(), p: a.p.clone().lerp(b.p, u) }; if (A !== B) { const h = Math.sin(u * Math.PI), sk = A === 'K' || B === 'K' ? 1 : A === 'C' || B === 'C' ? 0.45 : 0; s.c.add(this.hd(V(-h * (0.02 + 0.11 * sk), 0, h * (0.03 + 0.07 * sk)))); }
    this.pegang(s); if (this.bt && (A === 'B' || B === 'B')) this.kejar(s); const L = this.baca(); this.simpan(L.q, L.w, s.p); /* benda ikut tangan yang sudah pasti letaknya */
    const m = R.tgn[0]; this.o.visible = !this.habis; if (this.bt) { const di = A === 'B' && B === 'B' && t < 2 && t < N[2][0] - 0.02 || t > N[8][0] - 0.02; this.bt.m.visible = di; this.o.visible = !di; } if (this.B.t) { const gm = R.gp[0]; this.o.position.set(-gm.c.x, gm.c.y, gm.c.z).applyQuaternion(m.quaternion).add(m.position); } else this.o.position.copy(m.position); const y = s.a, z = V().copy(this.B.t ? s.n : R.arms[0][1].position).sub(this.B.t ? V() : this.o.position); z.addScaledVector(y, -z.dot(y)).normalize(); this.o.quaternion.setFromRotationMatrix(_m.makeBasis(V().crossVectors(y, z), y, z)); const g = this.mn ? this.x.rm : 0; this.o.scale.set(1 - g, 1, 1 - g);
  }
  // botol belum terjangkau: badan dibungkukkan sedikit lagi sampai telapaknya pas di botol
  kejar(s) { const R = this.R, d = R.tgn[0].position.distanceTo(s.c), l = R.sh[0].distanceTo(R.end) / (R.UA + R.FA); this.dL = Math.min(0.75, Math.max(0, this.dL + (d > 0.002 ? d * 1.1 : l < 0.9 ? -0.012 : 0))); }
  simpan(q, w, p) { this.lk = { q: q.clone(), w: w.clone(), p: V().copy(p) }; }
}
// putaran kerangka genggaman untuk tangan kanan (cermin dari kiri)
const qm = (gm) => (gm.qk ||= (() => { const S = M4().makeScale(-1, 1, 1); return Q().setFromRotationMatrix(S.clone().multiply(gm.m).multiply(S)); })());
const jari = (a, b, u) => (u <= 0.001 ? a : u >= 0.999 ? b : { m: b.m, w: b.w, q: a.q.map((q, n) => Q().slerpQuaternions(q, b.q[n], u)) });
