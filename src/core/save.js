import { BIKES, partDefault } from '../bike/catalog.js';
const K = 'gowes-nusantara-v1';
export const newBike = (id) => ({ id, kondisi: id === 'butut' ? 0.55 : 1, rwt: id === 'butut' ? { ban: 0.62, rantai: 0.36, rem: 0.52 } : { ban: 1, rantai: 1, rem: 1 }, km: 0, part: partDefault(id), milik: {}, aks: id === 'lipat' || id === 'city' ? { spakbor: 1 } : {}, warna: { ...BIKES[id].def } });
let beku = false; // true saat akan memuat simpanan lain: simpan otomatis tidak boleh menimpa
const fresh = () => ({ v: 1, daerah: 'samudra', bebas: { samudra: 1 }, tiba: null, uang: 20000, xp: 0, lv: 1, energi: 1, bensin: 0, sepeda: [newBike('butut')], aktif: 0, pos: null, jam: 7.1, gaya: { karakter: 'pria', bawahan: 'pendek', kaki: 'sepatu', rambut: 0, warnaRambut: '#1f1a17', kerudung: 0, warnaKerudung: '#e8dcc8', kulit: '#a87450', atasan: 'kaos', baju: '#3a6ea8', celana: '#23262e', aksen: '#f0b428', kepala: 'topi', helm: '#c23a22', sepatu: '#2a2624', kacamata: 0, warnaBingkai: '', warnaLensa: '', sarung: 0, warnaSarung: '', warnaSarung2: '', manset: 0, warnaManset: '#f2f0ea', warnaManset2: '#c23a22', kkaki: 'sedang', warnaKkaki: '#f0f0ea', warnaKkaki2: '', warnaJam: '', motif: 'asli', warnaTiga: '#f2f0ea', warnaTulis: '#f2f0ea', tNama: '', tNomor: '', tTim: '', huruf: 'tegas', lambang: 'kosong', letak: 'kecil', muka: 'asli', wjh: 'kkkkkkkkkkkkkkkkkkkk', bdn: 'kkk', kumis: 'polos', janggut: 'polos', warnaJanggut: '', warnaMata: '', bibir: '', pipi: '', kelopak: '', tahi: 'kosong', tahiS: 0, coret: 'kosong', warnaCoret: '#14171a' }, punya: { polos: 1, topi: 1, kaos: 1 }, rumah: { bapak: 1 }, pajang: null, tambal: 1, oli: 1, kampas: 0, nemu: {}, stat: { m: 0, naik: 0, t: 0, kcal: 0, order: 0, bintang: 0, nilai: 0, menang: 0, vmax: 0, wmax: 0, duit: 0, barang: 0, jatuh: 0 }, balap: {}, harian: null, ahli: {}, poin: 0, buku: {}, minggu: null, hist: [], set: { mutu: 'auto', suara: 1, vol: { utama: 1, alam: 1, sepeda: 1, jalan: 1, menu: 1 }, setir: 'tombol', auto: 1, bantu: 1, kam: 0, putar: 'auto', fov: 1, waktu: 'jalan', cuaca: 'ubah', acara: 'ikut', panel: 0, belok: 0, rgrk: 1 }, tut: 0 });
export const KUNCI = Object.keys(fresh());
export function load() { let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch {} s = lengkapi(s); let t = 0; try { t = sessionStorage.getItem(NT); sessionStorage.removeItem(NT); } catch {} if (!t) return s; menonton.on = beku = true; const f = fresh(), g = s.gaya; return { ...f, set: { ...s.set, cuaca: 'ubah' }, gaya: { ...f.gaya, karakter: g.karakter, rambut: g.rambut, warnaRambut: g.warnaRambut, kerudung: g.kerudung, warnaKerudung: g.warnaKerudung, kulit: g.kulit } }; }
// menonton ulang adegan pembuka: dunia dimuat ulang dengan permainan kosong yang tidak pernah disimpan, jadi progres asli tidak tersentuh
const NT = 'gowes-tonton'; export const menonton = { on: false }; export function tontonUlang() { try { sessionStorage.setItem(NT, '1'); beku = true; return true; } catch { return false; } }
// permainan baru: semua mulai dari awal, Setelan tetap
export function mulaiBaru(set) { try { localStorage.setItem(K, JSON.stringify({ ...fresh(), set })); beku = true; return true; } catch { return false; } }
export function lengkapi(s) { const f = fresh(); if (!s || s.v !== 1) return f; return { ...f, ...s, stat: { ...f.stat, ...s.stat }, set: { ...f.set, ...s.set, vol: { ...f.set.vol, ...(s.set?.vol || (s.set?.suara !== undefined && s.set.suara < 1 ? { utama: +s.set.suara } : {})) } }, gaya: { ...f.gaya, ...s.gaya } }; }
export function save(s) { if (beku) return; try { localStorage.setItem(K, JSON.stringify(s)); } catch {} }
export function wipe() { beku = true; try { localStorage.removeItem(K); } catch {} }
// ---- tempat simpan manual (3 slot) ----
export const SLOT_N = 3; const KS = (i) => `${K}-slot${i}`;
export const baca = (i) => { try { return JSON.parse(localStorage.getItem(KS(i))); } catch { return null; } };
export function simpanKe(i, s, foto, tempat) { try { localStorage.setItem(KS(i), JSON.stringify({ tgl: Date.now(), foto, tempat, s })); return true; } catch { return false; } }
export function muatDari(i) { const d = baca(i); if (!d?.s) return false; const set = (() => { try { return JSON.parse(localStorage.getItem(K))?.set; } catch { return null; } })(); try { localStorage.setItem(K, JSON.stringify({ ...d.s, set: set || d.s.set })); beku = true; return true; } catch { return false; } }
// memakai simpanan dari berkas; Setelan di perangkat ini dipertahankan
export function pakaiImpor(s) { const set = (() => { try { return JSON.parse(localStorage.getItem(K))?.set; } catch { return null; } })(); try { localStorage.setItem(K, JSON.stringify({ ...s, set: set || s.set })); beku = true; return true; } catch { return false; } }
export function imporKe(i, s, tgl, foto) { try { localStorage.setItem(KS(i), JSON.stringify({ tgl, foto, tempat: '', s })); return true; } catch { return false; } }
export function hapusSlot(i) { try { localStorage.removeItem(KS(i)); } catch {} }
export const xpNeed = (l) => Math.round(260 * Math.pow(l, 1.45));
export const ftpOf = (lv) => Math.round(185 + 150 * (1 - Math.exp(-(lv - 1) / 11)));
export const gayaAwal = () => fresh().gaya;
