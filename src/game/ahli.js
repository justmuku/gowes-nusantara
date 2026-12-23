// Keahlian pesepeda: tiap naik level dapat satu poin, ditambah poin dari Buku Nusantara dan target mingguan.
// Enam cabang, lima tingkat. Tingkat terakhir membuka kemampuan khusus. Poin boleh diatur ulang kapan saja.
import { tarif } from './rawat.js';
import { ftpOf } from '../core/save.js';
export const HARGA_T = [1, 1, 2, 2, 3];
export const CABANG = {
  kaki: { nama: 'Kaki', ikon: 'petir', tiap: 'Watt +2% dan sprint tahan 5% lebih lama', puncak: ['Betis baja', 'Sprint tahan 20% lebih lama lagi'] },
  napas: { nama: 'Napas', ikon: 'hati', tiap: 'Tenaga pulih 8% lebih cepat, perut 6% lebih awet', puncak: ['Napas kedua', 'Saat tenaga habis, sepertiganya langsung kembali. Sekali tiap tiga menit'] },
  tanjak: { nama: 'Tanjakan', ikon: 'gunung', tiap: 'Watt di tanjakan +3%', puncak: ['Kambing gunung', 'Tambahan watt 6% di tanjakan curam'] },
  kendali: { nama: 'Keseimbangan', ikon: 'sepeda', tiap: 'Cengkeram ban +2,5%, lebih tahan guncangan', puncak: ['Kucing aspal', 'Separuh lubang yang mestinya menjatuhkanmu cuma bikin oleng'] },
  angkut: { nama: 'Angkut', ikon: 'kerja', tiap: 'Upah order +4%, bawaan terasa 9% lebih ringan', puncak: ['Kurir andalan', 'Kargo semua sepeda bertambah 1'] },
  mekanik: { nama: 'Mekanik', ikon: 'atur', tiap: 'Sepeda 8% lebih awet, jasa bengkel 5% lebih murah', puncak: ['Tangan dingin', 'Kit tambal kadang bisa dipakai lagi'] },
};
export const MAKS = 5, poinTotal = (S) => S.lv - 1 + (S.poin || 0), terpakai = (S) => Object.keys(CABANG).reduce((a, k) => a + HARGA_T.slice(0, S.ahli?.[k] || 0).reduce((x, y) => x + y, 0), 0), poinSisa = (S) => Math.max(0, poinTotal(S) - terpakai(S));
export const bisaNaik = (S, k) => (S.ahli?.[k] || 0) < MAKS && poinSisa(S) >= HARGA_T[S.ahli?.[k] || 0];
export function efek(S) { const n = (k) => Math.min(MAKS, S.ahli?.[k] || 0), a = n('kaki'), b = n('napas'), c = n('tanjak'), d = n('kendali'), e = n('angkut'), f = n('mekanik'); return { ftp: 1 + 0.02 * a, wmax: (1 + 0.05 * a) * (a === 5 ? 1.2 : 1), napas: 1 + 0.08 * b, hemat: 1 - 0.06 * b, kedua: b === 5, nanjak: 0.03 * c, curam: c === 5 ? 0.06 : 0, grip: 1 + 0.025 * d, tahan: 0.05 * d, kucing: d === 5, upah: 1 + 0.04 * e, ringan: 1 - 0.09 * e, kargo: e === 5 ? 1 : 0, awet: 1 - 0.08 * f, jasa: 1 - 0.05 * f, kit: f === 5 }; }
// pasang ke badan pesepeda; dipanggil saat memuat, naik level, dan mengubah keahlian
export function terap(G) { const S = G.S, e = (G.ahl = efek(S)), f = G.p.fit; f.ftp0 = ftpOf(S.lv); f.ftp = Math.round(f.ftp0 * e.ftp); f.wmax = (16000 + S.lv * 700) * e.wmax; for (const k of ['napas', 'hemat', 'kedua', 'nanjak', 'curam', 'grip', 'tahan', 'kucing', 'ringan']) f[k] = e[k]; tarif.k = e.jasa; return e; }
export function naik(G, k) { const S = G.S; if (!bisaNaik(S, k)) return false; S.ahli = { ...S.ahli, [k]: (S.ahli?.[k] || 0) + 1 }; terap(G); G.save(); return true; }
export function ulang(G) { G.S.ahli = {}; terap(G); G.save(); }
