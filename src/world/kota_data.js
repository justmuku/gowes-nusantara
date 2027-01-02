// Tapak kantor dan bangunan umum Kandangan yang dipasang setelah kota tersusun: [jenis, nama di peta, x, z, yaw, setengah lebar, setengah dalam, tinggi lantai, keras, jari-jari di peta, lebar tepi jalan di mukanya].
// Letak, lebar, dan arahnya mengikuti denah OpenStreetMap; muka (+z) menghadap jalannya. keras = halaman berlantai, rumput tidak tumbuh di situ.
export const LOT_KD = [
  ['kddprd', 'Kantor DPRD', 48.6, -10.5, 3.77, 20.5, 16, 12.17, 1, 30], ['kdrutan', 'Rutan Kandangan', 85.6, -29.4, 3.77, 18, 22.5, 12.17, 1, 30],
  ['kdpn', 'Pengadilan Negeri Kandangan', 57.8, 25.4, -0.927, 17, 15, 12.17, 1, 28], ['kdpos', 'Kantor Pos Kandangan', 73.1, -93.8, 0.644, 10.5, 17, 12.18, 1, 26],
  ['kdpendopo', 'Pendopo Kabupaten', 14, -74.3, -0.927, 36.5, 45.5, 12.18, 0, 50], ['kdtermkota', 'Terminal Kota', 117.3, -5.2, 0.607, 30, 15, 12.19, 1, 36],
  ['kdspbu', 'SPBU Sudirman', -531.6, 1386, 1.349, 17, 18, 12.42, 1, 28, 1.7], ['kdkejari', 'Kejaksaan Negeri', -351.6, 914.5, -1.82, 19, 19, 12.26, 1, 30, 1.7],
  ['kdpa', 'Pengadilan Agama Kandangan', -527.8, 1549.1, -1.876, 19, 24, 12.6, 1, 34, 1.7], ['kdrsud', 'RSUD Hasan Basry', -634.8, 1587.8, 1.266, 40, 55, 12.36, 0, 62, 1.7], ['kdceria', 'RS Ceria', -806.7, 2316.6, 1.328, 16, 17, 12.13, 1, 28, 1.7],
  ['kdkodim', 'Kodim 1003', -162.7, -209.0, -0.567, 24, 20, 12.19, 1, 34],
  ['kdbkd', '', 116.3, -309.6, -0.982, 17, 16, 12.28, 1, 27],
  ['kdbank', 'Bank Banua', -206.1, -240.8, 0.806, 11, 11, 12.21, 1, 21],
  ['kddinkes', '', -166.2, 181.7, -0.254, 15, 14, 12.11, 1, 25, 1.7],
  ['kdputr', '', -281.7, -74.7, 2.432, 16, 14, 12.19, 1, 26],
  ['kdkelkota', '', -133.8, -374.2, -2.16, 12, 12, 12.18, 1, 22, 1.7],
  ['kdsmp1', '', -12.7, -508.0, -0.671, 20, 20, 12.3, 1, 30],
  ['kdsmp2', '', 221.1, -540.8, 0.518, 27, 24, 12.23, 1, 37, 1.7],
  ['kdpolsek', '', 222.5, -684.6, 0.661, 14, 13, 12.28, 1, 24],
  ['kddisdik', '', 529.9, -420.0, 0.617, 16, 14, 12.33, 1, 26],
  ['kdpuskes', 'Puskesmas Kandangan', -113.7, -1117.7, -1.086, 16, 16, 12.28, 1, 26, 2.8],
  ['kdpdam', '', -76.8, -1067.4, -2.501, 13, 13, 12.02, 1, 23, 1.7],
  ['kdbpn', '', -62.2, -1120.0, 0.5, 14, 13, 11.95, 1, 24, 1.7],
  ['kdsma3', '', 11.1, -1187.1, 0.635, 27, 24, 11.94, 1, 37, 1.7],
  ['kdcamat', 'Kantor Kecamatan', 739.7, -1042.6, -1.639, 16, 15, 12.85, 1, 26, 2.8],
  ['kdpustaka', 'Perpustakaan Daerah', 9.4, -1940.7, -0.107, 14, 13, 12.8, 1, 24, 1.7],
  ['kdsma2', '', 34.1, -2446.2, -0.977, 27, 24, 12.1, 1, 37, 1.7],
  ['kdsma1', 'SMA Negeri 1 Kandangan', -484.9, 1042.7, 2.859, 27, 24, 12.27, 1, 37, 1.7],
  ['kdsmk1', '', -669.9, 952.2, 2.454, 27, 24, 11.99, 1, 37, 1.7],
  // kiri-kanan Jembatan Antaludin
  ['kdbnn', 'BNN Kabupaten', -150.8, 122.2, -2.356, 11, 9.8, 12.72, 1, 20, 1.7], ['kdpmi', 'Palang Merah', -166.3, 145.2, -1.95, 11, 10.5, 12.3, 1, 20, 1.7], ['kdzibang', 'Subdenzibang', -177.7, 89.3, 0.785, 15, 17, 12.45, 0, 28],
  ['kdsejiwa', 'Taman Sejiwa', -124, 104, -2.58, 8.5, 6.5, 12.35, 0, 14], ['kdtamanlap', '', -45.6, 10.2, 0.571, 22, 6.8, 12.3, 0, 26], ['kdmukabup', '', -9.2, 18.6, 2.7, 7.6, 4.2, 12.15, 0, 12],
  // Taman Palidangan Sehati di Jl. Pemuda; kebunnya NAIK_PL meter lebih tinggi daripada plaza di tepi jalan
  ['kdpalid', 'Taman Palidangan Sehati', -19, -301.1, 0.93, 42, 52.5, 12.02, 1, 62, 4.4],
  // sekitar Tugu Ketupat kecil dan besar
  ['kdtaman2', '', 655.7, -519, 1.186, 16.5, 9.5, 11.99, 1, 20], ['kdsudut', '', 707, -521.5, 0, 15.5, 17.5, 11.86, 0, 24], ['kdwarkop', '', 712.6, -491.3, -0.67, 8.5, 6, 11.9, 1, 14], ['kdkios', '', 661, -475.7, -2.5, 9.5, 5, 12.11, 1, 14],
  ['kdrumahpink', '', 644.8, -499.3, 0.62, 8.5, 6.2, 12.11, 1, 14], ['kdrumahkrem', '', 664.8, -545.6, 1.52, 8.5, 7, 11.96, 1, 14], ['kdrumahputih', '', -927.5, 2742, 1.263, 8, 7, 12.24, 1, 14], ['kdpagarjg', '', -914, 2874, -2.8, 12, 8, 12.26, 0, 20],
  // dua rumah di seberang Tugu Adipura
  ['kdrumahmerah', '', -241.5, -195.6, 2.093, 8.5, 8.5, 12.08, 1, 16, 1.7], ['kdrumahkuning', '', -227.4, -174.6, 2.185, 7, 8.5, 12.08, 1, 16, 1.7],
];
export const NAIK_PL = 0.39;
// letak rangka huruf di taman "I love Kandangan": [a, b]
export const HURUF = [0, 1.15];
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

// Tapak bersegi banyak di antara jalan: Tugu Adipura dan Taman Darmansyah Zauhidhie. Titiknya [a, b] dalam sumbu setempat: a searah Jl. A. Yani ke tenggara, b ke arah Jl. Rahmah Bahran.
// S = [x, z, yaw] pangkal sumbunya; y = tinggi lantainya, yt = tanah di bawahnya (lebih rendah daripada aspal supaya tidak menyembul di tepi jalan); V = jalur hijau di luar pagar yang bebas bangunan
export const POLI_KD = [
  { t: 'kdadipura', nama: 'Tugu Adipura', S: [-260.3, -255.8, -0.7648], y: 12.13, yt: 12.0, m: 0.3, rapat: 1, pusat: [74.5, 12.3], rj: 20, P: [[45.3, 7.85], [66, 7.85], [72, 8.05], [80, 8.25], [87.2, 8.42], [88.15, 9.3], [88.6, 18.2], [87.7, 19.15], [84, 18.7], [76, 17.5], [70, 16.35], [45.3, 9.55]] },
  { t: 'kdzauhidie', nama: 'Taman Darmansyah Zauhidhie', S: [-194.3, -191, -0.555], y: 12.27, yt: 12.02, m: 0.3, rapat: 1, pusat: [38, 24], rj: 46, P: [[7.6, 10.3], [46, 10.3], [70.5, 15.2], [70.5, 52.1], [38, 36.6], [3.2, 19.2], [4.3, 13]], V: [[3.2, 19.2], [38, 36.6], [70.5, 52.1], [70.5, 55.9], [38, 40.4], [1.9, 21.6]] },
  // halaman Rumah Adat Banjar: a = ke selatan, b = ke Jl. A. Yani, berpusat di bawah bubungan; V = trotoar di luar pagarnya
  { t: 'kdadat', nama: 'Rumah Adat Banjar', S: [-369, 1066.3, -1.827], y: 12.3, yt: 12.05, m: 0.3, rapat: 1, pusat: [0, 3], rj: 42, P: [[-24.8, 42.5], [-25.9, 31.6], [-27.9, 19.8], [-30, 10.5], [-32.8, 2.5], [-36.6, -6], [-31, -25], [20, -25], [20, 42.5]], V: [[-24.8, 42.5], [20, 42.5], [20, 46.2], [-24.8, 46.2]] },
].map((q) => { const [x, z, w] = q.S, c = Math.cos(w), s = Math.sin(w), D = ([a, b]) => [x + c * a + s * b, z - s * a + c * b], W = q.P.map(D), X = W.map((p) => p[0]), Z = W.map((p) => p[1]); return { ...q, D, W, VW: q.V?.map(D), kt: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)] }; });
// jarak ke tepi tapak; negatif di dalamnya
export const jarakPoli = (W, x, z) => { let d = 1e9, dalam = false; for (let i = 0, j = W.length - 1; i < W.length; j = i++) { const [ax, az] = W[j], [bx, bz] = W[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) dalam = !dalam; } return dalam ? -d : d; };
export const diPoliKD = (x, z, m = 0) => POLI_KD.some((q) => x > q.kt[0] - m && x < q.kt[2] + m && z > q.kt[1] - m && z < q.kt[3] + m && jarakPoli(q.W, x, z) < m);
