// Siapa yang menjaga tiap tempat usaha dan di mana ia berdiri (ruang bangunan: x, tinggi lantai, z, arah). Dipakai bangunan (letak meja dan alat) dan orang/tetap.js (penjaganya),
// jadi tangan penjaga selalu pas di meja, panci, atau wajan yang digambar bersama bangunannya.
import { SUMBAR, KDG } from './daerah.js';
export const DI = {
  cafe: ['j_barista', -2.02, 0.18, -2.53, 0],
  warung0: ['j_tini', -0.05, 0.2, 0.5, 0], warung1: ['j_kopi', -0.05, 0.2, 0.5, 0], warung2: ['j_sembako', -0.05, 0.2, 0.5, 0],
  tenda: ['j_soto', 0.52, 0, -0.02, Math.PI / 2], ruko1: ['j_bakso', -0.49, 0.24, 4.14, 0], ruko2: ['j_padang', 0.1, 0.24, 4.45, 0], ruko3: ['j_apotek', -0.95, 0.24, 4.2, 0], ruko5: ['j_laundry', -0.95, 0.24, 4.1, 0],
  ...(KDG ? { kdwarkop: ['j_sembako', -0.6, 0.05, -0.4, 0], kdkios: ['j_sembako', -2.4, 0.05, 2.74, 0] } : {}),
  ...(SUMBAR ? { mgruko0: ['j_padang', 1.0, 0.21, 4.75, 0], mgruko1: ['j_sate', -0.2, 0.21, 4.5, 0], mgruko2: ['j_balado', -0.2, 0.21, 4.4, 0], mgruko3: ['j_songket', -0.2, 0.21, 4.45, 0], mgruko4: ['j_kawa', -0.2, 0.21, 4.45, 0], mgruko5: ['j_lamang', -0.2, 0.21, 4.45, 0], mgruko6: ['j_martabak', -0.2, 0.21, 4.4, 0], mgruko7: ['j_kapau', -0.3, 0.21, 4.3, 0] } : {}),
};
// letak alat terhadap kaki penjaganya: [x, tinggi, z] (x negatif = sisi tangan kanannya)
export const ALAT = { panciSoto: [-0.14, 1.08, 0.62], panciBakso: [-0.14, 1.0, 0.56], tapai: [-0.13, 1.0, 0.5], wajan: [-0.04, 0.98, 0.56], kuali: [-0.05, 0.96, 0.58], panggang: [0.02, 0.92, 0.55], meja: 0.975 };
