// Nama toko dan warung khas Kandangan. Tiap bangunan memakai salah satu nama dari jenisnya, selalu sama untuk tempat yang sama. Nama-namanya karangan, bukan usaha sungguhan.
// Urutannya sama dengan baris di tools/papan_kd.py: [jenis bangunan, nama, menu, isi order]. Tanpa menu = bukan tempat makan
export const PAPAN_KD = [
  ['warung0', 'Ketupat Kandangan Acil Imah', ['katupat', 'haruan', 'wadai', 'esteh', 'air'], ['Ketupat Kandangan 2 porsi', 'Nasi haruan 3 porsi']],
  ['warung0', 'Haruan Babanam Julak Inah', ['haruan', 'katupat', 'itik', 'esteh', 'air'], ['Haruan babanam 3 ekor', 'Nasi haruan baubar 2']],
  ['warung0', 'Wadai Banjar Nini Galuh', ['wadai', 'apam', 'lamangk', 'kopi', 'air'], ['Wadai untuk 20 biji', 'Apam Barabai 10 lembar']],
  ['warung1', 'Lamang Kandangan Amang Sani', ['lamangk', 'kopi', 'pisgor', 'esteh', 'air'], ['Lamang dan telur asin 4', 'Lamang 6 batang']],
  ['warung1', 'Warung Kopi Julak', ['kopi', 'lamangk', 'apam', 'pisgor', 'air'], ['Kopi susu 4 gelas', 'Mi rebus telur 2']],
  ['warung1', 'Apam & Kopi Losbatu', ['apam', 'kopi', 'wadai', 'pisgor', 'air'], ['Apam Barabai 12 lembar', 'Kopi susu 3 gelas']],
  ['warung2', 'Dodol Kandangan Bidadari', ['dodolk', 'wadai', 'isotonik', 'air', 'pisang'], ['Dodol Kandangan 4 dus', 'Dodol Kandangan 2 dus']],
  ['warung2', 'Toko Sembako Berkah', ['dodolk', 'roti', 'isotonik', 'air', 'pisang'], ['Beras Banjar 5 kg', 'Gula dan kopi']],
  ['warung2', 'Oleh-oleh Banua', ['dodolk', 'wadai', 'roti', 'air', 'isotonik'], ['Dodol dan sasirangan', 'Kerupuk haruan 5 bungkus']],
  ['tenda', 'Soto Banjar Amang Udin', ['sotobjr', 'itik', 'jeruk', 'esteh', 'air'], ['Soto Banjar 3 porsi', 'Soto Banjar + es teh']],
  ['tenda', 'Nasi Itik Hulu Sungai', ['itik', 'sotobjr', 'jeruk', 'esteh', 'air'], ['Nasi itik 2 porsi', 'Nasi itik 4 porsi']],
  ['ruko1', 'Ketupat Kandangan Amandit', ['katupat', 'haruan', 'esteh', 'jeruk', 'air'], ['Ketupat Kandangan 4 porsi', 'Ketupat dan haruan 2 porsi']],
  ['ruko1', 'Soto Banjar Hulu Sungai', ['sotobjr', 'katupat', 'esteh', 'jeruk', 'air'], ['Soto Banjar 2 porsi', 'Sate dan soto Banjar']],
  ['ruko1', 'Bakso & Mie Ayam Banua', null, ['Bakso kuah 2 porsi', 'Mie ayam pangsit 2']],
  ['ruko2', 'RM Haruan Baubar Amandit', ['haruan', 'katupat', 'esteh', 'jeruk', 'air'], ['Haruan baubar 2 porsi', 'Papuyu babanam 3 porsi']],
  ['ruko2', 'RM Itik Babanam Gambah', ['itik', 'haruan', 'esteh', 'jeruk', 'air'], ['Itik babanam 2 porsi', 'Nasi itik 3 porsi']],
  ['ruko2', 'RM Ketupat & Haruan Julak', ['katupat', 'haruan', 'itik', 'esteh', 'air'], ['Ketupat Kandangan 3 porsi', 'Nasi haruan 2 porsi']],
  ['ruko0', 'Sasirangan Amandit'], ['ruko0', 'Dodol Kandangan Telaga'], ['ruko0', 'Kain & Baju Losbatu'],
  ['ruko3', 'Apotek Amandit'], ['ruko4', 'Sasirangan Galuh Banjar'], ['ruko4', 'Oleh-oleh Khas Kandangan'], ['ruko5', 'Laundry Tibung'],
];
const J = {}; PAPAN_KD.forEach((p, i) => (J[p[0]] ||= []).push(i));
export const papanKD = (o) => { const L = J[o.t]; if (!L) return -1; const a = Math.sin(o.x * 12.9898 + o.z * 78.233) * 43758.5453; return L[Math.floor((a - Math.floor(a)) * L.length)]; };
export const tokoKD = (o) => PAPAN_KD[papanKD(o)];
export function pasangPapanKD(w) { for (const c of w.cells) for (const o of [...c]) { const i = papanKD(o); if (i >= 0) w.put('kdp' + i, o.x, o.z, o.yaw, o.s, undefined, o.y); } }
