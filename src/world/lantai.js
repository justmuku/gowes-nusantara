// Lantai yang bisa diinjak di atas tanah: rumah, bengkel pinggir jalan. Dipakai fisika sepeda & kaki.
const K = 24, M = new Map(), id = (a, b) => a * 100003 + b;
// q: { x, z, yaw, hw, hd, y, landai } ; landai = panjang tanjakan kecil di sisi depan (+z)
export function pasangLantai(q) {
  q.c = Math.cos(q.yaw); q.s = Math.sin(q.yaw); q.landai ||= 0; const r = Math.hypot(q.hw, q.hd + q.landai);
  for (let a = Math.floor((q.x - r) / K); a <= Math.floor((q.x + r) / K); a++) for (let b = Math.floor((q.z - r) / K); b <= Math.floor((q.z + r) / K); b++) { const k = id(a, b); if (!M.has(k)) M.set(k, []); M.get(k).push(q); }
  return q;
}
// tinggi lantai di titik ini (t = tinggi tanahnya), atau null
export function lantai(x, z, t) {
  const L = M.get(id(Math.floor(x / K), Math.floor(z / K))); if (!L) return null; let m = null; // lantai yang bertumpang tindih: yang tertinggi yang diinjak
  for (const q of L) { const dx = x - q.x, dz = z - q.z, a = Math.abs(dx * q.c - dz * q.s), b = dx * q.s + dz * q.c; if (a > q.hw || b < -q.hd || b > q.hd + q.landai) continue; const y = b <= q.hd ? q.y : q.y + (t - q.y) * (b - q.hd) / q.landai; if (y > t && (m === null || y > m)) m = y; }
  return m;
}
export const diLantai = (x, z, m = 0) => !!M.get(id(Math.floor(x / K), Math.floor(z / K)))?.some((q) => { const dx = x - q.x, dz = z - q.z, b = dx * q.s + dz * q.c; return Math.abs(dx * q.c - dz * q.s) < q.hw + m && b > -q.hd - m && b < q.hd + (q.landai > 1 ? q.landai + 0.15 : 0) + m; });
