// Pesepeda warga dengan jenis sepeda lain: gunung, gravel, fixie, lipat, balap aero, enduro, dan sepeda keranjang. Dipanggang sedikit demi sedikit sesudah game berjalan (muatSepeda di models.js).
// asal: penggantinya selama belum dimuat. aspal: tidak lewat jalan tanah dan kerikil. tanah: lebih sering muncul di jalan tanah. Sepedanya memakai model pajangan toko (pj_*)
import { MUTU } from '../gfx/material.js';
const B = { L: 1.75, W: 0.6, H: 1.6, motor: true, eng: null, kayuh: 1, sepeda: 1, asal: 'goweser' }, KACA = ['badan', 'helm', 'kaca'], RMB = ['badan', 'rambut'];
export const SPD = {
  spd_mtb: { ...B, m: 'pj_mtb', w: 3, sp: 0.56, tanah: 5, cat: ['#c8281e', '#1f8a4c', '#e8a81c', '#2a6ab0', '#22262c'], opsi: [[['gowes', KACA, { baju: '#e8641c', celana: '#3a4250', kepala: '#22262c' }, { L: 0.36, lentur: 0.5, angguk: 0.05 }]]] },
  spd_lipat: { ...B, m: 'pj_lipat', w: 3.5, sp: 0.46, aspal: 1, cat: ['#e8661c', '#e8e8e2', '#2a7ac0', '#c83a5a', '#2f9a78'], opsi: [[['mbak', ['badan', 'hijab'], { baju: '#4f7a8a', kepala: '#e8dcc8', celana: '#3a4458' }, { L: 0.14, lentur: 0.3 }]]] },
  spd_fixie: { ...B, m: 'pj_fixie', w: 2.2, sp: 0.6, aspal: 1, cat: ['#f0f0ec', '#e8c020', '#d83a2a', '#18a0a0', '#8a5ac0'], opsi: [[['pria', RMB, { baju: '#2b2f36', celana: '#6a7a58' }, { L: 0.44, lentur: 0.5, angguk: 0.06 }]]] },
  spd_gravel: { ...B, m: 'pj_gravel', w: 2, sp: 0.62, tanah: 3, cat: ['#5f7a4a', '#b08a58', '#3a4a5c', '#c86a3a'], opsi: [[['gowes', KACA, { baju: '#c8b48a', celana: '#2a3028', kepala: '#e8e4d8' }, { L: 0.58, lentur: 0.55, angguk: 0.1 }]]] },
  spd_aero: { ...B, m: 'pj_aero', w: 2, sp: 0.72, aspal: 1, cat: ['#17191d', '#c81e28', '#f0f0f0', '#1c4ac0'], opsi: [[['gowes', KACA, { baju: '#f0f0ee', celana: '#17191d', kepala: '#17191d' }, { L: 0.78, lentur: 0.62, angguk: 0.14 }]]] },
  spd_ibu: { ...B, m: 'citybike', w: 2.2, sp: 0.38, aspal: 1, cat: ['#7ab8b0', '#d88aa0', '#e8d8a8', '#6a8ac0'], opsi: [[['ibu', ['badan', 'hijab'], { baju: '#9a5a7a', kepala: '#e8d0d8' }, { L: 0.06, lentur: 0.25 }]]] },
  spd_enduro: { ...B, m: 'pj_enduro', w: 1.2, sp: 0.6, tanah: 8, cat: ['#2f5a78', '#e8641c', '#3a3f46', '#8ac02a'], opsi: [[['gowes', KACA, { baju: '#3a6a8a', celana: '#2c3038', kepala: '#e8641c' }, { L: 0.3, lentur: 0.45 }]]] },
};
export const daftarSpd = () => (MUTU.hemat ? ['spd_mtb', 'spd_lipat', 'spd_ibu'] : Object.keys(SPD));
