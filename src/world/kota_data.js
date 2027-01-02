// Tapak kantor dan bangunan umum Kandangan yang dipasang setelah kota tersusun: [jenis, nama di peta, x, z, yaw, setengah lebar, setengah dalam, tinggi lantai, keras, jari-jari di peta, lebar tepi jalan di mukanya].
// Letak, lebar, dan arahnya mengikuti denah OpenStreetMap; muka (+z) menghadap jalannya. keras = halaman berlantai, rumput tidak tumbuh di situ.
export const LOT_KD = [
  ['kddprd', 'Kantor DPRD', 48.6, -10.5, 3.77, 20.5, 16, 12.17, 1, 30], ['kdrutan', 'Rutan Kandangan', 85.6, -29.4, 3.77, 18, 22.5, 12.17, 1, 30],
  ['kdpn', 'Pengadilan Negeri Kandangan', 57.8, 25.4, -0.927, 17, 15, 12.17, 1, 28], ['kdpos', 'Kantor Pos Kandangan', 73.1, -93.8, 0.644, 10.5, 17, 12.18, 1, 26],
  ['kdpendopo', 'Pendopo Kabupaten', 14, -74.3, -0.927, 36.5, 45.5, 12.18, 0, 50], ['kdtermkota', 'Terminal Kota', 117.3, -5.2, 0.607, 30, 15, 12.19, 1, 36],
  ['kdspbu', 'SPBU Sudirman', -531.6, 1386, 1.349, 17, 18, 12.42, 1, 28, 1.7], ['kdkejari', 'Kejaksaan Negeri', -351.6, 914.5, -1.82, 19, 19, 12.26, 1, 30, 1.7],
  ['kdpa', 'Pengadilan Agama Kandangan', -527.8, 1549.1, -1.876, 19, 24, 12.6, 1, 34, 1.7], ['kdrsud', 'RSUD Hasan Basry', -634.8, 1587.8, 1.266, 40, 55, 12.36, 0, 62, 1.7], ['kdceria', 'RS Ceria', -806.7, 2316.6, 1.328, 16, 17, 12.13, 1, 28, 1.7],
];
const Q = LOT_KD.map((l) => ({ t: l[0], x: l[2], z: l[3], c: Math.cos(l[4]), s: Math.sin(l[4]), a: l[5], b: l[6], keras: l[8], R: Math.hypot(l[5], l[6]) + 3 }));
// titik di dalam tapak (m = kelonggaran)? keras: hanya halaman berlantai
export const diKota = (x, z, m = 0, keras = false) => Q.some((q) => { if ((keras && !q.keras) || Math.abs(x - q.x) > q.R || Math.abs(z - q.z) > q.R) return false; const dx = x - q.x, dz = z - q.z; return Math.abs(dx * q.c - dz * q.s) < q.a + m && Math.abs(dx * q.s + dz * q.c) < q.b + m; });
// dua persegi berputar bertindihan?
export function tindih(ax, az, aw, ad, ay, bx, bz, bw, bd, by) {
  const P = (x, z, w, d, y) => { const c = Math.cos(y), s = Math.sin(y); return { x, z, u: [[c, -s, w], [s, c, d]] }; }, A = P(ax, az, aw, ad, ay), B = P(bx, bz, bw, bd, by), dx = bx - ax, dz = bz - az;
  for (const [ux, uz] of [...A.u, ...B.u]) { let r = 0; for (const q of [A, B]) for (const [vx, vz, h] of q.u) r += h * Math.abs(vx * ux + vz * uz); if (Math.abs(dx * ux + dz * uz) > r) return false; } return true;
}
// tepi jalan berpaving di muka tapak: [x, z, yaw, setengah lebar, setengah dalam, tinggi]
export const TEPI_KD = [['', '', -535, 1352, 1.25, 18, 26, 12.32, 1, 0, 4.9], ...LOT_KD].filter((l) => l[10]).map((l) => { const d = l[6] + l[10] / 2; return [l[2] + Math.sin(l[4]) * d, l[3] + Math.cos(l[4]) * d, l[4], l[5], l[10] / 2, l[7]]; });
export const diTepiKota = (x, z) => TEPI_KD.some(([X, Z, yaw, a, b]) => { const dx = x - X, dz = z - Z; if (Math.abs(dx) > a + 3 || Math.abs(dz) > a + 3) return false; const c = Math.cos(yaw), s = Math.sin(yaw); return Math.abs(dx * c - dz * s) < a && Math.abs(dx * s + dz * c) < b; });
