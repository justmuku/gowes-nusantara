// Tapak bangunan penting yang diratakan: tanah di bawahnya dibuat datar supaya rumput tidak menembus lantai dan kaki bangunannya tidak melayang.
// [x, z, yaw, setengah lebar, setengah dalam, tinggi, lebar lereng ke tanah sekitarnya]. Jalan dan trotoarnya tidak ikut berubah.
import { SUMBAR, KDG } from './daerah.js';
import { smooth, lerp } from '../core/util.js';
import { LOT_KD, TEPI_KD, POLI_KD, jarakPoli } from './kota_data.js';
const DAFTAR = KDG ? [
  [339, -469.2, -2.45, 11, 9.5, 12.13, 6], [175.4, -417.5, 2.23, 8, 8, 12, 5]] // toko sepeda, warung kopi
  : SUMBAR ? [
    [-2360, 2010, 0, 11, 11, 67.45, 18], [1969, 745, 0, 36, 37, 233.2, 22], [-2038, 1159.3, 0, 27, 25, 6.08, 8], [540, -162.5, 0, 21, 19, 237.44, 8], [1690.5, 267.9, -3.05, 10, 8, 231.76, 8], [-1800, 1100.5, 0, 11, 9, 6.35, 5], // mercusuar, istano dan kedua tamannya, masjid, bengkel, toko sepeda
    [765, -180.5, 0, 31, 37, 237.74, 7]] // jam besar dan keempat tamannya
  : [[-470, -3356, 0, 26, 21, 181, 30], [-70, 160.3, 0, 19, 18, 13.02, 6], [1389.8, -1301.8, -0.42, 8, 8, 70.86, 8]]; // candi, Masjid Agung, rumah di kebun teh
const jadi = ([x, z, yaw, a, b, y, m]) => ({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), a, b, y, m, R: Math.hypot(a, b) + m }), RATA = DAFTAR.map(jadi);
// tapak kantor Kandangan baru diratakan setelah kota tersusun, supaya letak rumah dan toko di peta tidak bergeser
export const ratakanKota = () => { if (RATA.kota) return; RATA.kota = 1; RATA.push(...LOT_KD.map((l) => jadi([l[2], l[3], l[4], l[5], l[6], l[7], 3])), ...TEPI_KD.map((l) => ({ ...jadi([...l, 0.3]), rapat: 1 })), ...POLI_KD.map(({ W, yt: y, m, rapat, kt }) => { const x = (kt[0] + kt[2]) / 2, z = (kt[1] + kt[3]) / 2; return { W, x, z, y, m, rapat, R: Math.max(kt[2] - kt[0], kt[3] - kt[1]) / 2 + m }; })); };
const luar = (q, x, z) => { if (q.W) return Math.max(0, jarakPoli(q.W, x, z)); const dx = x - q.x, dz = z - q.z; return Math.hypot(Math.max(0, Math.abs(dx * q.c - dz * q.s) - q.a), Math.max(0, Math.abs(dx * q.s + dz * q.c) - q.b)); };
// tepi = jarak ke tepi jalan terdekat
export function ratakan(x, z, h, tepi) {
  for (const q of RATA) { if (Math.abs(x - q.x) > q.R || Math.abs(z - q.z) > q.R) continue; const d = luar(q, x, z); if (d < q.m) h = lerp(h, q.y, (1 - smooth(0, q.m, d)) * (q.rapat ? smooth(0, 0.3, tepi) : smooth(0.6, 3, tepi))); } return h;
}
export const tinggiTapak = (x, z) => RATA.find((q) => luar(q, x, z) <= 0)?.y;
// rumah dan warung acak yang separuhnya tertimbun tebing, menggantung di lereng, berdiri di badan jalan, atau menembus pagar bangunan penting: dicabut
export const TERTIMBUN = KDG ? [[-2340.6, -3556.7], [-2331.8, -3547.1], [-2039.4, -3303.1], [-1896, -2680.6], [-1549.3, -1200.4], [807.6, 90.1], [-2231.9, -3453.5], [-1526.9, -2953.1], [-1991.9, -2482.4], [-1508.9, -1156.5], [-1037.1, -1129.6], [-1014, -1117.3], [742.9, 64.2], [993.4, 173.8], [-2015.1, -2393.6], [-1521.9, -2836.2], [-1154.6, 2989.8], [235.6, 25.8], [262.1, 37.4], [-531.6, 1375.5]]
  : SUMBAR ? [[-2188.1, -2021.9], [-2182, -2036.6], [-1727, -1070.1], [2473.3, -686.4], [-2097.4, -1338.9], [-1708.8, -1054.9], [-1780, -1101.9], [-2148.5, -2111.6], [-2096.8, -2254.6], [-2022.2, -2224.6], [-694.2, 1145.7]]
  : [[-3585.9, -1072.6], [-3575.7, -922], [-3576.9, -900.3], [-3578.1, -874.7], [-3398.3, -950.9], [-3594.8, -1080], [-3576, -933], [-3409, -956.8], [-3378.4, -941.7], [-3387.2, -946.8], [-1068.6, 69.2], [-1624.8, 1474]];
