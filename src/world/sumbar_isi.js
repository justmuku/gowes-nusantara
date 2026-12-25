// Isi peta Sumatera Barat: tempat wisata, rumah pemain, dan KOPDES. Urutan tempat jangan diubah, simpanan pemain memakai nomor urutnya.
const PI = Math.PI;
export const LM_SB = [
  ['mgjam', 'Menara Jam Gonjong', 765, -180, 0], ['mgmasjid0', 'Masjid Raya Ambun', 540, -160, 0], ['mgmasjid1', 'Masjid Raya Muaro', -2035, 1160, 0], ['mgistano', 'Istano Ranah Ambun', 1950, 745, PI / 2],
  ['papanwisata', 'Ngarai Lembayung', 330, -330, PI / 2], ['papanwisata', 'Kelok 22', 520, -1262, 0], ['papanwisata', 'Danau Talago', -610, -1272, PI], ['papanwisata', 'Air Terjun Aia Putiah', -110, 850, 0], ['papanwisata', 'Kelok Tujuah', 2040, -120, 0], ['papanwisata', 'Lembah Ngalau', 2480, -560, 0], ['papanwisata', 'Nagari Gonjong', 1540, 300, 0],
  ['mggardu', 'Puncak Ambun Pagi', 470, -1290, 0], ['papanwisata', 'Pantai Muaro Ameh', -2340, 1130, PI / 2], ['papanwisata', 'Pantai Karang Manih', -2140, 2790, 0], ['papanwisata', 'Bukik Karambia', -2262, 2040, 0], ['papanwisata', 'Kebun Teh Singgasano', 1380, 1520, 0], ['papanwisata', 'Kawah Marawa', 1650, -2200, 0], ['papanwisata', 'Sawah Laweh', 1200, 970, 0],
  ['mercusuar', 'Mercusuar Taluak Ameh', -2360, 2010, 0], ['tokosepeda', 'Toko Sepeda Ranah Gowes', 740, -560, 0], ['tokosepeda', 'Toko Sepeda Muaro Jaya', -1800, 1100, 0], ['mggapura', 'Gapura Bukik Ambun', 0, 0, 0, ['ambunS', 'b22', 0.5]], ['mggapura', 'Gapura Nagari Gonjong', 0, 0, 0, ['b21', 'gonjongB', 0.86]],
  ['mgbengkel', 'Bengkel Angku Malin', 1690, 262, 0],
];
export const HAL_SB = { 'Masjid Raya Ambun': 9, 'Masjid Raya Muaro': 9, 'Toko Sepeda Ranah Gowes': 3.2, 'Toko Sepeda Muaro Jaya': 3.2, 'Bengkel Angku Malin': 3 };
export const RUMAH_SB = [
  { id: 'sb-muaro', nama: 'Kos Uni Desi', dekat: [-1560, 1230], harga: 2200000, tint: '#cfe0d0', ket: 'Kamar kos di Kota Muaro Ameh, sepuluh menit gowes dari pantai.' },
  { id: 'sb-ambun', nama: 'Rumah Bukik Ambun', dekat: [820, -480], harga: 9500000, tint: '#efe2c4', ket: 'Udara sejuk, menara jam terdengar dari kamar.' },
  { id: 'sb-danau', nama: 'Rumah Tapian Danau', dekat: [-190, -2220], harga: 15000000, tint: '#d8e4e6', ket: 'Bangun pagi langsung melihat danau berkabut.' },
  { id: 'sb-gonjong', nama: 'Rumah Nagari Gonjong', dekat: [1780, 430], harga: 21000000, tint: '#f1e6d0', besar: 1, ket: 'Rumah besar di antara rumah gadang dan sawah.' },
];
export const KOPDES_SB = [['Kopdes Koto Bandara', -1600, -960, -1], ['Kopdes Sawah Laweh', 1450, 985, -1], ['Kopdes Koto Marawa', 900, -1130, 1], ['Kopdes Lembah Ngalau', 2490, 60, -1]];
