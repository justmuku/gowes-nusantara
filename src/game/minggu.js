// Target mingguan: tiga target tiap minggu, tidak hangus. Tiap target beres memberi satu bintang, dan bintang membuka hadiah satu per satu.
import { rng, clamp, rupiah } from '../core/util.js';
import { MAKAN } from './kedai.js';
// kunci stat, teks, [jumlah dasar, tambahan per level, bulatkan ke], level minimal
const T = {
  m: ['Gowes {n} km', [10, 0.5, 1], 1, (s) => s.m / 1000], naik: ['Kumpulkan elevasi {n} m', [250, 14, 10], 1, (s) => s.naik], order: ['Selesaikan {n} order', [5, 0.12, 1], 1, (s) => s.order], barang: ['Pungut {n} barang bekas', [14, 0.2, 1], 1, (s) => s.barang], foto: ['Ambil {n} foto', [4, 0, 1], 1, (s) => s.foto || 0], jajan: ['Jajan {n} kali', [5, 0.05, 1], 1, (s) => s.jajan || 0],
  bantu: ['Tolong warga {n} kali', [2, 0, 1], 2, (s) => s.bantu || 0], menang: ['Naik podium {n} kali', [2, 0.03, 1], 4, (s) => s.menang], wheelieT: ['Wheelie total {n} meter', [120, 6, 10], 3, (s) => s.wheelieT || 0], kcal: ['Bakar {n} kkal', [350, 14, 10], 1, (s) => s.kcal],
};
export const HADIAH = [[2, { uang: 50000 }], [4, { poin: 1 }], [6, { bekal: 'isotonik', n: 2 }], [8, { uang: 120000 }], [11, { poin: 1 }], [14, { uang: 200000, kit: 1 }], [17, { poin: 2 }], [21, { uang: 350000 }], [25, { poin: 2 }], [30, { uang: 600000, poin: 3, gelar: 'Setia Gowes' }]];
// setelah jalur pertama habis, tiap lima bintang ada hadiah lagi
export const hadiahKe = (i) => HADIAH[i] || [30 + (i - HADIAH.length + 1) * 5, i % 2 ? { uang: 250000 } : { uang: 150000, poin: 1 }];
export const teksHadiah = (H) => [H.uang && rupiah(H.uang), H.poin && `${H.poin} poin keahlian`, H.bekal && `${H.n} ${MAKAN[H.bekal][0].toLowerCase()}`, H.kit && 'Kit tambal ban', H.gelar && `Gelar ${H.gelar}`].filter(Boolean);
// nomor minggu sejak Senin, 5 Januari 1970 menurut waktu setempat
export const mingguKe = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - 4) / 7);
const BUKA = 3;
export function target(S, kini = mingguKe()) {
  const M = (S.minggu ||= { w: 0, L: [], b: 0, h: 0 }); if (M.w < kini) M.L = M.L.filter((q) => q.t.some((x) => !x.ok)); if (M.w < kini && M.L.length < BUKA) { M.w = kini; const r = rng(kini * 7919 + 13), K = Object.keys(T).filter((k) => S.lv >= T[k][2]); for (let i = K.length - 1; i > 0; i--) { const j = r.int(0, i); [K[i], K[j]] = [K[j], K[i]]; } M.L.push({ w: kini, t: K.slice(0, 3).map((k) => { const [a, b, c] = T[k][1]; return { k, n: Math.round((a + b * Math.min(40, S.lv)) / c) * c, m0: T[k][3](S.stat), ok: 0 }; }) }); }
  return M.L.map((q) => ({ w: q.w, lama: q.w < kini, t: q.t.map((x) => ({ x, teks: T[x.k][0].replace('{n}', x.n.toLocaleString('id-ID')), n: x.n, now: x.ok ? x.n : clamp(T[x.k][3](S.stat) - x.m0, 0, x.n) })) }));
}
export function periksa(G) {
  const S = G.S, M = S.minggu; for (const q of target(S)) for (const t of q.t) if (!t.x.ok && t.now >= t.n - 1e-6) { t.x.ok = 1; M.b++; const n = 30000 + 3000 * S.lv; G.uang(n); G.xp(120); G.toast(`Target minggu beres: ${t.teks}. +1 bintang, +${rupiah(n)}`, 'ok', 4800); } if (!M) return; M.L = M.L.filter((q) => q.t.some((x) => !x.ok) || q.w === M.w);
}
export const siapKlaim = (S) => !!S.minggu && S.minggu.b >= hadiahKe(S.minggu.h)[0];
export function klaim(G) { const S = G.S, M = S.minggu; if (!siapKlaim(S)) return null; const H = hadiahKe(M.h)[1]; M.h++; if (H.uang) G.uang(H.uang); if (H.poin) S.poin = (S.poin || 0) + H.poin; if (H.bekal) S.bekal = { ...S.bekal, [H.bekal]: (S.bekal?.[H.bekal] || 0) + H.n }; if (H.kit) S.tambal = (S.tambal || 0) + 1; if (H.gelar) S.buku = { ...S.buku, gelar: H.gelar }; G.audio.menang(); G.save(); return H; }
