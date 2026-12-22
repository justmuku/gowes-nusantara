import { BIKES, partDefault } from '../bike/catalog.js';
const K = 'gowes-nusantara-v1';
export const newBike = (id) => ({ id, kondisi: id === 'butut' ? 0.55 : 1, km: 0, part: partDefault(id), milik: {}, aks: id === 'lipat' || id === 'city' ? { spakbor: 1 } : {}, warna: { ...BIKES[id].def } });
const fresh = () => ({ v: 1, uang: 20000, xp: 0, lv: 1, energi: 1, bensin: 0, sepeda: [newBike('butut')], aktif: 0, pos: null, jam: 7.1, gaya: { kulit: '#a87450', atasan: 'kaos', baju: '#3a6ea8', celana: '#23262e', aksen: '#f0b428', kepala: 'topi', helm: '#c23a22', sepatu: '#2a2624', kacamata: 0, sarung: 0 }, punya: { polos: 1, topi: 1, kaos: 1 }, tambal: 1, nemu: {}, stat: { m: 0, naik: 0, t: 0, kcal: 0, order: 0, bintang: 0, nilai: 0, menang: 0, vmax: 0, wmax: 0, duit: 0, barang: 0, jatuh: 0 }, balap: {}, harian: null, hist: [], set: { mutu: 'auto', suara: 1, setir: 'geser', auto: 1, bantu: 1, kam: 0, putar: 'auto', fov: 1, waktu: 'jalan' }, tut: 0 });
export function load() { let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch {} const f = fresh(); if (!s || s.v !== 1) return f; return { ...f, ...s, stat: { ...f.stat, ...s.stat }, set: { ...f.set, ...s.set }, gaya: { ...f.gaya, ...s.gaya } }; }
export function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch {} }
export function wipe() { try { localStorage.removeItem(K); } catch {} }
export const xpNeed = (l) => Math.round(260 * Math.pow(l, 1.45));
export const ftpOf = (lv) => Math.round(185 + 150 * (1 - Math.exp(-(lv - 1) / 11)));
