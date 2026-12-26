// Gerakan singkat saat berdiri: dipakai pemain sendiri dan teman main bareng. f(u) -> pilihan pose diam (u = detik sejak mulai).
import { smooth } from '../core/util.js';
const S = Math.sin, C = Math.cos, A = Math.abs, naik = (u, d) => smooth(0, 0.3, u) * smooth(d, d - 0.35, u), ku = (k, a, b) => a.map((q, i) => q + (b[i] - q) * k), T0 = [-0.24, 0.86, 0.06], T1 = [0.24, 0.86, 0.06];
// tangan kanan dan kiri: dari posisi tergantung ke titik gerakan. tn = arah jari (z) & punggung tangan (y) di ruang badan
const kanan = (k, p, el) => ({ p: ku(k, T0, p), el: el || [-0.7, -0.6, -0.2] }), kiri = (k, p, el) => ({ p: ku(k, T1, p), el: el || [0.7, -0.6, -0.2] }), cermin = (t) => ({ ...t, z: [-t.z[0], t.z[1], t.z[2]], y: [-t.y[0], t.y[1], t.y[2]] });
// melambai: lengan atas terangkat ke samping-depan dan diam, lengan bawah berayun dari siku, telapak terbuka menghadap ke depan dan sedikit tertinggal di pergelangan.
// s = sisi tangan (+1 kiri), u = detik, k = besar ayunan. Hasil p dihitung dari bahu
export function melambai(s, u, k, UA, FA) {
  const w = u * 10.4, n = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, a = n(0.66 + 0.03 * k * S(w), -0.36, 0.52), f = n(0.1 + 0.33 * k * S(w), 1, 0.2), z = n(0.06 + 0.5 * k * S(w - 0.55), 1, 0.1), e = a.map((q) => q * UA), p = e.map((q, i) => q + f[i] * FA), m = (q) => [q[0] * s, q[1], q[2]];
  return { p: m(p), el: m(n(e[0] - p[0] / 2, e[1] - p[1] / 2, e[2] - p[2] / 2)), z: m(z), y: m([-0.22, 0.12, -1]) };
}
// kepalan tangan terangkat sambil dihentak pelan, untuk menyapa di atas sepeda. Hasilnya sama bentuknya dengan melambai()
export function kepalan(s, u, k, UA, FA) {
  const n = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, h = k * (0.5 + 0.5 * S(u * 7.2)), a = n(0.78 - 0.1 * h, -0.06 + 0.42 * h, 0.34), f = n(-0.06 + 0.02 * h, 1, 0.1), e = a.map((q) => q * UA), p = e.map((q, i) => q + f[i] * FA), m = (q) => [q[0] * s, q[1], q[2]];
  return { p: m(p), el: m(n(e[0] - p[0] / 2, e[1] - p[1] / 2, e[2] - p[2] / 2)), z: m(n(f[0] - 0.04, f[1], f[2] + 0.02)), y: m([0.3, 0.12, -1]) };
}
export const GERAK = {
  lambai: { n: 'Lambai', d: 2.8, f: (u) => { const k = naik(u, 2.8), q = melambai(-1, u, smooth(0.25, 0.6, u) * smooth(2.7, 2.2, u), 0.27, 0.25); return { tg: [kanan(k, [q.p[0] - 0.19, q.p[1] + 1.4, q.p[2] + 0.02], q.el), null], tn: [{ k, z: q.z, y: q.y, buka: 1 }, null], sp: 0.05 * k, kpl: [-0.03 * k, 0.04 * S(u * 3), 0.06 * k] }; } },
  tepuk: { n: 'Tepuk tangan', d: 3, f: (u) => { const k = naik(u, 3), g = 0.026 + 0.11 * A(S(u * 8.5)), t = { k, z: [0.12, 0.62, 0.78], y: [-1, 0.12, 0.1], buka: 1 }; return { tg: [kanan(k, [-g, 1.23, 0.28], [-0.35, -1, -0.2]), kiri(k, [g, 1.23, 0.28], [0.35, -1, -0.2])], tn: [t, cermin(t)], kpl: [0.05 + 0.03 * S(u * 8.5), 0, 0] }; } },
  semangat: { n: 'Semangat', d: 2.6, f: (u) => { const k = naik(u, 2.6), g = A(S(u * 5.2)); return { tg: [kanan(k, [-0.25, 1.45 + 0.32 * g, 0.2], [-0.8, -0.5, 0.1]), null], tn: [{ k, z: [0.05, 1, 0.1], y: [-0.25, 0.1, -1], kepal: 1 }, null], tekuk: 0.18 * k * (1 - g), kpl: [-0.06 * k, 0, 0] }; } },
  hormat: { n: 'Hormat', d: 2.6, f: (u) => { const k = naik(u, 2.6); return { tg: [kanan(k, [-0.235, 1.6, 0.13], [-1, -0.05, 0.05]), null], tn: [{ k, z: [0.86, 0.5, 0.02], y: [-0.4, 0.75, -0.5] }, null], L: -0.02 * k, lentur: 0.02, kpl: [0, 0, 0] }; } },
  makasih: { n: 'Terima kasih', d: 2.6, f: (u) => { const k = naik(u, 2.6), b = smooth(0.35, 0.9, u) * smooth(2.3, 1.7, u), t = { k, z: [0.04, 0.93, 0.36], y: [-1, 0.04, 0] }; return { tg: [kanan(k, [-0.022, 1.23, 0.24], [-0.4, -1, -0.1]), kiri(k, [0.022, 1.23, 0.24], [0.4, -1, -0.1])], tn: [t, cermin(t)], L: 0.26 * b, lentur: 0.1 + 0.25 * b, kpl: [0.12 * b, 0, 0] }; } },
  joget: { n: 'Joget', d: 6, f: (u) => { const k = naik(u, 6), w = u * 6.6, t = { k, z: [0.35, 0.5, 0.75], y: [-0.6, 0.75, 0], kepal: 1 }; return { tg: [kanan(k, [-0.3 - 0.05 * S(w), 1.22 + 0.26 * S(w), 0.26], [-0.9, -0.5, -0.1]), kiri(k, [0.3 - 0.05 * S(w), 1.22 - 0.26 * S(w), 0.26], [0.9, -0.5, -0.1])], tn: [t, cermin(t)], tekuk: k * (0.32 + 0.24 * C(w * 2)), L: 0.05 * k * S(w), lebar: 0.07 * k, kpl: [0.05 * S(w * 2), 0.28 * k * S(w), 0.09 * k * S(w)], geser: 0.055 * k * S(w), putar: 0.3 * k * S(w * 0.5) }; } },
};
export const gerakOk = (g) => (typeof g === 'string' && Object.hasOwn(GERAK, g) ? g : null);
