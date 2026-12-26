// Pakaian tambahan (tools/karakter/busana2.py): kaos lengan panjang, kemeja, dan sepatu kulit. Berkasnya baru diunduh saat ada yang memakainya.
import { bin } from '../core/unduh.js';
// baju pemain -> nama jalanya
export const JALA = { kaosp: 'kaospj', kemeja: 'kemejapd', batik: 'kemejapd', flanel: 'kemejapd', kemejap: 'kemejapj' };
export const PANJANG_T = { jaket: 1, kaosp: 1, kemejap: 1 }; // berlengan panjang
export const butuhBusana = (s) => !!JALA[s.atasan] || s.kaki === 'kulit' || s.bawahan === 'tigaper';
export const BSN = {}, jb = {}; // BSN[karakter] = { b: geseran bentuk badan tiap bagian, bb: berkasnya }
export function muatBusana(id, C, bacaGeo, tambah) {
  return (jb[id] ||= Promise.all([fetch(`./char/busana_${id}.json`).then((r) => r.json()), bin(`./char/busana_${id}.bin`), bin(`./char/busana_${id}_badan.bin`)]).then(([j, b, bb]) => { for (const [n, m] of Object.entries(j.bagian)) C.geo[n] = bacaGeo(b, m); BSN[id] = { b: j.b, bb }; tambah(id, Object.keys(j.bagian)); }).catch((e) => { delete jb[id]; throw e; }));
}
