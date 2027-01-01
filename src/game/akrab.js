// Kedekatan dengan tokoh: menyapa, memberi bekal, membantu, dan pilihan saat bicara menambah hati (0 sampai 5). Tiap tokoh punya balasannya sendiri.
import { TOKOH } from './cerita.js';
import { BALASAN3, HARIAN3, SUKA3 } from './babak3.js';
import { BALASAN4, HARIAN4, SUKA4 } from './babak4.js';
import { DAERAH, WILAYAH } from '../world/daerah.js';
import { MAKAN, BEKAL_MAKS, jumlahBekal } from './kedai.js';
import { clamp } from '../core/util.js';
// [hati yang dibutuhkan, keterangan]
export const BALASAN = {
  karyo: [[1, 'Jasa di tambal ban Mbah Karyo lebih murah 15%'], [3, 'Potongan jadi 35%, dan oli gratis sekali sehari']],
  tini: [[1, 'Nasi bungkus gratis sekali sehari'], [3, 'Ditambah pisang dan air mineral']],
  sari: [[1, 'Upah semua order naik 10%'], [3, 'Upah semua order naik 20%']],
  togar: [[2, 'Mau diajak gowes bareng'], [4, 'XP gowes bareng jadi dua kali lipat']],
  bapak: [[2, 'Sepedamu dibersihkan dan diminyaki tiap kamu tidur di Rumah Bapak']],
  ningsih: [[1, 'Kopi hangat gratis sekali sehari, tenaga langsung penuh']],
  dirman: [[2, 'Barang bekas yang kamu pungut dibayar 50% lebih mahal']],
  jaya: [[2, 'Mau diajak gowes bareng'], [3, 'Kampas rem cadangan gratis sekali sehari']],
  sri: [[1, 'Ikan asap untuk bekal sekali sehari']],
  umbu: [[1, 'Madu sabana untuk bekal sekali sehari']],
  melati: [[2, 'Naik pickup dari peta jadi gratis']],
  salim: [[2, 'Order yang selesai malam hari dibayar 20% lebih']],
  ...BALASAN3, ...BALASAN4,
};
const SUKA = { karyo: 'roti', tini: 'cokelat', sari: 'cokelat', togar: 'isotonik', bapak: 'pisang', ningsih: 'cokelat', dirman: 'roti', jaya: 'isotonik', sri: 'vitamin', umbu: 'pisang', melati: 'isotonik', salim: 'vitamin', ...SUKA3, ...SUKA4 };
const HARIAN = { karyo: [3, { oli: 1 }, 'Ini oli, masih baru. Jangan dipakai menggoreng.'], tini: [1, { nasibungkus: 1 }, 'Bawa nasi bungkus ini. Jangan ditolak, nanti Ibu tersinggung.'], ningsih: [1, 'kopi', 'Duduk sebentar, kopinya baru diseduh.'], jaya: [3, { kampas: 1 }, 'Kampas rem cadangan. Turunan itu tidak bisa ditawar.'], sri: [1, { ikanasap: 1 }, 'Ikan asap, pagi tadi masih berenang.'], umbu: [1, { madu: 1 }, 'Madu sabana. Lebahnya galak, madunya manis.'], ...HARIAN3, ...HARIAN4 };
const asal = (n) => (BALASAN4[n] ? 'hss' : BALASAN3[n] ? 'sumbar' : 'samudra');
export class Akrab {
  constructor(G) { this.G = G; }
  get s() { return this.G.S.akrab || this.awal(); }
  // simpanan lama: tokoh yang sudah dikenal langsung punya sedikit kedekatan
  awal() { const S = this.G.S, c = S.crt, n = {}; if (c) { const b = c.b + (c.usai ? 1 : 0); for (const [t, k, v] of [['karyo', 2, 24], ['tini', 3, 12], ['sari', 4, 20], ['togar', 5, 8], ['bapak', 8, 22]]) if (b >= k) n[t] = v; } return (S.akrab = { n, h: {}, g: {} }); }
  get hari() { return Math.floor(this.G.S.hr || 0); }
  kenal(n) { return this.s.n[n] !== undefined; }
  nilai(n) { return this.s.n[n] || 0; }
  hati(n) { return Math.floor(this.nilai(n) / 20); }
  tambah(n, v) {
    const G = this.G; if (!TOKOH[n] || !BALASAN[n]) return; const s = this.s, h0 = this.hati(n), baru = s.n[n] === undefined; s.n[n] = clamp((s.n[n] || 0) + v, 0, 100); const h = this.hati(n); if (h <= h0 || baru && !h) return; const B = BALASAN[n].find((q) => q[0] > h0 && q[0] <= h); setTimeout(() => { G.audio.blip(660, 0.12, 0.08, 'sine', 990); G.toast(`Makin akrab dengan ${TOKOH[n].nama}: ${h} hati.`, 'ok', 4200); if (B) G.toast(B[1], 'ok', 5600); }, 700);
  }
  // ---- balasan yang dibaca bagian lain ----
  potongan(b) { return b?.karyo ? (this.hati('karyo') >= 3 ? 0.65 : this.hati('karyo') >= 1 ? 0.85 : 1) : 1; }
  upah() { const h = this.hati('sari'), J = this.G.S.jam; return (h >= 3 ? 1.2 : h >= 1 ? 1.1 : 1) * (this.hati('salim') >= 2 && (J >= 18 || J < 5) ? 1.2 : 1); }
  barang() { return this.hati('dirman') >= 2 ? 1.5 : 1; }
  pickup() { return this.hati('melati') >= 2 ? 0 : 10000; }
  tidur(id) { const G = this.G; if (id !== 'bapak' || this.hati('bapak') < 2 || !['bapakR', 'bapakA'].includes(G.cerita.hadir().bapak)) return; const B = G.B; B.rwt = { ...B.rwt, rantai: 1 }; B.kondisi = Math.max(B.kondisi, 0.9); G.rawat.segar(); G.toast('Bapak membersihkan dan meminyaki sepedamu.', 'ok', 4600); }
  // ---- menyapa ----
  sapa(n, t) {
    const G = this.G, S = G.S, s = this.s, C = G.cerita, d = this.hari, K = [[n, C.santai(n)]]; let f = null; if (s.h[n] !== d) { s.h[n] = d; this.tambah(n, 5); }
    const H = HARIAN[n]; if (H && this.hati(n) >= H[0] && s.g[n + '*'] !== d) { const isi = n === 'tini' && this.hati(n) >= 3 ? { nasibungkus: 1, pisang: 1, air: 1 } : H[1], muat = typeof isi === 'string' || 'oli' in isi || 'kampas' in isi || jumlahBekal(S) < BEKAL_MAKS; if (muat) { K.push([n, H[2]]); f = () => { s.g[n + '*'] = d; if (isi === 'kopi') { G.p.wb = 1; G.toast('Kopi hangat. Tenaga penuh lagi.', 'ok', 3600); } else for (const k in isi) if (k === 'oli' || k === 'kampas') { S[k] = (S[k] || 0) + isi[k]; G.toast(k === 'oli' ? 'Dapat oli rantai.' : 'Dapat kampas rem cadangan.', 'ok', 3600); } else if (jumlahBekal(S) < BEKAL_MAKS) { S.bekal = { ...S.bekal, [k]: (S.bekal?.[k] || 0) + isi[k] }; G.toast(`${MAKAN[k][0]} masuk tas.`, 'ok', 3600); } G.save(); }; } }
    const o = []; if (s.g[n] !== d && jumlahBekal(S)) { const b = S.bekal[SUKA[n]] ? SUKA[n] : Object.keys(S.bekal).sort((a, c) => MAKAN[a][1] - MAKAN[c][1])[0], su = b === SUKA[n]; if (b) o.push([`Beri ${MAKAN[b][0].toLowerCase()}`, 'beri', [[n, su ? 'Wah, ini kesukaanku! Kok tahu?' : 'Terima kasih, ya. Nanti kumakan.']], { [n]: su ? 14 : 7 }, null, () => { s.g[n] = d; S.bekal = { ...S.bekal }; if (!--S.bekal[b]) delete S.bekal[b]; G.save(); }]); }
    for (const q of G.sapaan?.(n) || []) o.push(q); if (o.length) K.push({ o: [...o, ['Sampai nanti', 'pamit', []]] }); t.sapa?.(1.6); C.buka(t, n, K, () => { f?.(); G.save(); });
  }
  // ---- aplikasi Kenalan ----
  layar() {
    const C = this.G.cerita, L = Object.keys(BALASAN).filter((n) => this.kenal(n)); if (!L.length) return '<p class="ksg">Belum ada kenalan. Ikuti ceritanya, lalu sapa orang-orang yang kamu temui.</p>';
    return `<p class="ksg kiri">Sapa tiap hari, beri bekal, dan bantu mereka supaya makin akrab.</p>` + L.map((n) => { const h = this.hati(n), v = this.nilai(n); return `<div class="hpk"><h4>${TOKOH[n].nama}<em class="hti" aria-label="${h} dari 5 hati">${[0, 1, 2, 3, 4].map((i) => `<i style="--k:${Math.round(clamp((v - i * 20) / 20) * 100)}%"></i>`).join('')}</em></h4><ul class="bls">${BALASAN[n].map(([k, t]) => `<li class="${h >= k ? 'ok' : ''}">${h >= k ? '' : `<b>${k} hati</b> `}<span>${t}</span></li>`).join('')}</ul>${C.letak(n) ? `<button class="tbl dua kecil2" data-h="kenal:${n}">Tunjukkan jalan</button>` : asal(n) !== DAERAH ? `<small>Ada di ${WILAYAH[asal(n)].nama}.</small>` : ''}</div>`; }).join('');
  }
  tunjuk(n) { const G = this.G, q = G.cerita.letak(n); if (!q || G.balap) return; if (G.misi) return G.toast('Selesaikan ordermu dulu.'); G.navigasi({ nama: TOKOH[n].nama, x: q.jx, z: q.jz, ik: 'orang' }); }
}
