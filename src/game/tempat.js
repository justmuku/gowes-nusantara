// Di mana dan kapan tiap kegiatan bisa dimainkan. Dipakai penanda di peta, menu Kegiatan, dan ajakan adu online.
// Letaknya dibaca dari dunia yang selalu sama, lalu dipilih yang lapang, dekat jalan, dan berjauhan. Meja domino dan tali pukatnya sendiri dibuat oleh orang/ranah_giat.js.
import { SUMBAR } from '../world/daerah.js';
import { edges, nearestRoad, pointAt } from '../world/map.js';
import { clamp } from '../core/util.js';
import { SPOT } from './spot.js';
// titik jalan terdekat; pantai kadang lebih jauh dari jangkauan nearestRoad, jadi semua ruas dicari
const jalan = (x, z) => { const n = nearestRoad(x, z); if (n.e) { const q = pointAt(n.e, clamp(n.s, 1, n.e.len - 1), 0, {}); return [q.x, q.z]; } let b = 1e9, X = x, Z = z; for (const e of edges) if (e.t.id < 6) for (let i = 0; i <= e.n; i++) { const d = Math.hypot(e.x[i] - x, e.z[i] - z); if (d < b) { b = d; X = e.x[i]; Z = e.z[i]; } } return [X, Z]; };
const isi = (L) => L.map(([nama, x, z, yaw = 0]) => { const [jx, jz] = jalan(x, z); return { nama, x, z, yaw, jx, jz }; });
const MEJA = SUMBAR ? [['Lapau Pasie', -2160.88, 14.05, 0.593], ['Lapau Pantai Muaro Ameh', -2305.89, 1486.47, -1.473], ['Lapau Muaro Ameh', -1258.78, 1172.95, 2.431], ['Lapau Taluak Ameh', -2049.8, 2217.72, 1.202], ['Lapau Koto Bandara', -1545.42, -715.72, -1.474], ['Lapau Muaro Talago', -2192.05, -2402.88, 1.756], ['Lapau Danau Talago', -851.65, -2389.22, -2.839], ['Lapau Batu Limo', 429.3, 911.87, 2.331], ['Lapau Bukik Ambun', 868.82, -116.07, 1.35], ['Lapau Gonjong', 1456.87, 302.07, 2.562], ['Lapau Istano Ambun', 1907.89, 977.93, 0.584], ['Lapau Lembah Ngalau', 2527.18, -980.63, 1.241], ['Lapau Koto Marawa', 873.46, -1118.25, -2.527]] : [], PUKAT = SUMBAR ? [['Pantai Muaro Ameh', -2382.5, 997.2], ['Pantai Muaro Ameh Selatan', -2410.5, 1483.6], ['Pantai Nagari Pasie', -2419.1, 353.7], ['Pantai Taluak Ameh', -2425.9, 2217.7], ['Pantai Muaro Talago', -2440.8, -1864.3]] : [];
const LAPANG = SUMBAR ? [['Lapangan Batu Limo', 619.4, 1068.8], ['Lapangan Pasie', -2158.8, 80.3], ['Lapangan Danau Talago', -1128, -2204], ['Lapangan Gonjong', 1675, 273.6], ['Lapangan Koto Bandara', -1521.7, -672.5], ['Lapangan Teluk', -1975, 2558.9], ['Lapangan Tapian Danau', -291.9, -2291.1], ['Lapangan Koto Marawa', 1064.8, -1153.4], ['Lapangan Muaro Ameh', -1368, 1156], ['Lapangan Muaro Ameh Barat', -2118.9, 1441.7], ['Lapangan Sawah Laweh', 1276.9, 1021.7], ['Lapangan Lembah Ngalau', 2510.4, -767.4]] : [['Lapangan Pantai Lawas', -3269.1, 1444.2], ['Lapangan Sukamaju', 1229.3, 266.6], ['Lapangan Punggung Bukit', 2187.7, -2250.8], ['Lapangan Lintas Barat', -2533.6, 60.6], ['Lapangan Lereng Candra', 3900, -1039.2], ['Lapangan Telaga', 1280, -3361], ['Lapangan Karanganyar', 1829.4, -241.5], ['Lapangan Kampung Nelayan', 513, 1681.6], ['Lapangan Kampung Nelayan Timur', 2973.2, 1597.8], ['Lapangan Candi Arga Sunyi', -292.9, -3358.5], ['Lapangan Kaki Gunung', 75.5, -815.4]];
let TP = null;
export const tempat = () => (TP ||= { mancing: SPOT, layang: isi(LAPANG), domino: isi(MEJA), pukek: isi(PUKAT) });
export const terdekat = (k, p) => { let b = null, bd = 1e9; for (const q of tempat()[k] || []) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b && { ...b, d: bd }; };
// jam = kapan warganya ada, adu = jam boleh diadu dengan pemain lain (tanpa isian = kapan saja), di = peta tempatnya, kering = bubar saat hujan
export const JAM = { mancing: {}, layang: { jam: [[14.6, 17.4]], adu: [6, 18], kering: 1 }, domino: { jam: [[9.8, 12.2], [13.4, 17.9], [19.2, 22.8]], di: 'sumbar', kering: 1 }, pukek: { jam: [[6, 9.6], [15.2, 18.1]], di: 'sumbar', kering: 1 } };
// jam yang ditulis ke pemain dibulatkan ke seperempat jam, ke arah yang pasti sudah ada orangnya
export const bulat = ([a, b]) => [Math.ceil(a * 4 - 0.01) / 4, Math.floor(b * 4 + 0.01) / 4];
export const teksJam = (j) => `${String(Math.floor(j)).padStart(2, '0')}.${String(Math.round((j % 1) * 60)).padStart(2, '0')}`;
export const adaWarga = (k, j) => !JAM[k].jam || JAM[k].jam.some(([a, b]) => j >= a && j < b);
export const berikut = (k, j) => { const L = JAM[k].jam; return L && (L.find(([a]) => a > j) || L[0]).slice(); };
