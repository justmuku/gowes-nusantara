// Tapak kantor dan bangunan umum Kandangan yang dipasang setelah kota tersusun: [jenis, nama di peta, x, z, yaw, setengah lebar, setengah dalam, tinggi lantai, keras, jari-jari di peta].
// Letak, lebar, dan arahnya mengikuti denah OpenStreetMap; muka (+z) menghadap jalannya. keras = halaman berlantai, rumput tidak tumbuh di situ.
export const LOT_KD = [
  ['kddprd', 'Kantor DPRD', 48.6, -10.5, 3.77, 20.5, 16, 12.17, 1, 30], ['kdrutan', 'Rutan Kandangan', 85.6, -29.4, 3.77, 18, 22.5, 12.17, 1, 30],
  ['kdpn', 'Pengadilan Negeri Kandangan', 57.8, 25.4, -0.927, 17, 15, 12.17, 1, 28], ['kdpos', 'Kantor Pos Kandangan', 73.1, -93.8, 0.644, 10.5, 17, 12.18, 1, 26],
  ['kdpendopo', 'Pendopo Kabupaten', 14, -74.3, -0.927, 36.5, 45.5, 12.18, 0, 50], ['kdtermkota', 'Terminal Kota', 117.3, -5.2, 0.607, 30, 15, 12.19, 1, 36],
];
const Q = LOT_KD.map((l) => ({ t: l[0], x: l[2], z: l[3], c: Math.cos(l[4]), s: Math.sin(l[4]), a: l[5], b: l[6], keras: l[8], R: Math.hypot(l[5], l[6]) + 3 }));
// titik di dalam tapak (m = kelonggaran)? keras: hanya halaman berlantai
export const diKota = (x, z, m = 0, keras = false) => Q.some((q) => { if ((keras && !q.keras) || Math.abs(x - q.x) > q.R || Math.abs(z - q.z) > q.R) return false; const dx = x - q.x, dz = z - q.z; return Math.abs(dx * q.c - dz * q.s) < q.a + m && Math.abs(dx * q.s + dz * q.c) < q.b + m; });
// dua persegi berputar bertindihan?
export function tindih(ax, az, aw, ad, ay, bx, bz, bw, bd, by) {
  const P = (x, z, w, d, y) => { const c = Math.cos(y), s = Math.sin(y); return { x, z, u: [[c, -s, w], [s, c, d]] }; }, A = P(ax, az, aw, ad, ay), B = P(bx, bz, bw, bd, by), dx = bx - ax, dz = bz - az;
  for (const [ux, uz] of [...A.u, ...B.u]) { let r = 0; for (const q of [A, B]) for (const [vx, vz, h] of q.u) r += h * Math.abs(vx * ux + vz * uz); if (Math.abs(dx * ux + dz * uz) > r) return false; } return true;
}
