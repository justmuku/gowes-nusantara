// Menu Kegiatan: apa saja yang bisa dilakukan selain gowes, di mana tempatnya, jam berapa, dan bagaimana mengadunya dengan pemain lain.
import { SUMBAR, KDG } from '../world/daerah.js';
import { JAM, adaWarga, berikut, bulat, teksJam, tempat, terdekat } from '../game/tempat.js';
import { gambarIkon } from './ikonpeta.js';
import { I } from './icons.js';
const jr = (d) => (d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + '\u00a0km' : Math.max(5, Math.round(d / 5) * 5) + '\u00a0m'), jam = (L) => L.map(bulat).map(([a, b]) => `${teksJam(a)}–${teksJam(b)}`).join(', ');
// tanda di peta untuk tiap kegiatan
export const IKON = { mancing: 'ikan', layang: 'layang', domino: 'domino', pukek: 'pukat', rongsok: 'rongsok' };
export const NAMA = { mancing: 'Memancing', layang: 'Adu layangan', domino: 'Main domino', pukek: 'Maelo pukek', rongsok: 'Sepeda rongsok' };
const APA = {
  mancing: 'Lempar kail, tunggu pelampungnya tenggelam, lalu gulung ikannya. Tiap ikan punya jam dan umpan kesukaannya.', layang: 'Silangkan benang dengan layangan anak kampung, lalu tarik dan ulur sampai benangnya putus.',
  domino: 'Duduk di lapau dan main satu putaran bersama tiga warga. Yang kalah telinganya dijepit.', pukek: 'Pegang talinya dan tarik jaring dari laut seirama dengan warga. Hasilnya dibagi.', rongsok: 'Beli sepeda tua dari warga, betulkan, amplas, cat, lalu simpan atau jual lagi.' };
const DI = { mancing: 'Di tepi laut, danau, atau sungai mana saja, boleh sambil masuk ke air dangkal. Yang bagus ditandai gambar ikan di peta.', layang: 'Di lapangan bergambar layang-layang di peta.', domino: 'Di lapau bergambar domino di peta.', pukek: 'Di pantai bergambar jaring di peta.', rongsok: 'Di pinggir jalan, berpindah-pindah. Kalau ada penjualnya, tandanya muncul di peta.' };
const KAPAN = { mancing: 'Kapan saja.', rongsok: 'Kapan saja, mulai level 2.' }, ONLINE = { mancing: 'Lomba tiga menit, sampai 8 orang. Kapan saja.', layang: 'Satu lawan satu, dua kali menang. Pukul 06:00 sampai 18:00.', domino: 'Satu meja sampai 4 orang, kursi kosong diisi warga. Kapan saja.' };
const jauhDi = (k) => JAM[k]?.di === 'sumbar' && !SUMBAR;
function keadaan(G, k) {
  if (jauhDi(k)) return ['Di Sumatera Barat', 0]; const S = G.S, h = (G.traffic.hujan || 0) > 0.15; if (k === 'rongsok') return S.lv < 2 ? ['Mulai level 2', 0] : G.rsk.spot ? ['Ada penjualnya', 1] : ['Belum ada penjual', 0]; if (JAM[k].kering && h) return ['Tunggu hujan reda', 0]; return adaWarga(k, S.jam) ? ['Bisa sekarang', 1] : [`Mulai pukul ${teksJam(bulat(berikut(k, S.jam))[0])}`, 0];
}
function kartu(ui, k) {
  const G = ui.G, A = G.adu, B = G.bareng, [st, ok] = keadaan(G, k), jh = jauhDi(k), t = k === 'rongsok' ? G.rsk.spot && { nama: 'Penjualnya', d: Math.hypot(G.rsk.spot.x - G.p.x, G.rsk.spot.z - G.p.z) } : !jh && terdekat(k, G.p), bs = ONLINE[k], h = bs && B.on ? A.alasan(k) : '', [m, w] = bs ? A.rekor(k) : [0, 0], n = bs && B.on ? A.teman().length : 0;
  const baris = (i, a, b) => `<div><i>${I[i]}</i><p><b>${a}</b> ${b}</p></div>`;
  return `<div class="kartu gtk"><h4><span><img class="ikt" src="${gambarIkon(IKON[k], 64)}" alt="">${NAMA[k]}</span><em class="${ok ? 'bisa' : ''}">${st}</em></h4><small>${APA[k]}</small><div class="gtb">${baris('lokasi', 'Tempatnya.', jh ? (KDG ? 'Hanya ada di Sumatera Barat. Berangkat lewat Terminal Kandangan.' : 'Hanya ada di Sumatera Barat. Naik pesawat dari bandara, atau kapal dari pelabuhan.') : `${DI[k]}${t ? ` <span class="gtd">Terdekat: ${t.nama}, ${jr(t.d)}.</span>` : ''}`)}${baris('jam', 'Waktunya.', KAPAN[k] || `Warga main pukul ${jam(JAM[k].jam)}, bubar kalau hujan.`)}${bs ? baris('grup', 'Dengan pemain lain.', `${bs}${m ? ` <span class="gtd">Kamu menang ${w} dari ${m} kali.</span>` : ''}`) : ''}</div>
    <div class="bawah ${bs ? 'dua2' : ''}"><button class="tbl ${bs ? 'dua ' : ''}kecil2" data-a="gt:ke:${k}" ${G.misi || G.balap || (k === 'rongsok' && !G.rsk.spot) ? 'disabled' : ''}>${jh ? (KDG ? 'Ke terminal' : 'Ke bandara') : 'Tunjukkan jalan'}</button>${bs ? (B.on ? `<button class="tbl kecil2" data-a="gt:ajak:${k}" ${h ? 'disabled' : ''}>${n ? `Ajak ${n} pemain` : 'Ajak pemain'}</button>` : '<button class="tbl kecil2" data-a="gt:online">Main online dulu</button>') : ''}</div>${h ? `<small class="gth">${h}</small>` : ''}</div>`;
}
export function isiGiat(ui) { return ui.atas('Kegiatan') + `<p class="antar">Di luar gowes, ini yang bisa kamu lakukan. Turun dari sepeda dulu, lalu tekan tombol yang muncul di tempatnya. Kalau mengajak pemain lain, kamu dan mereka langsung dibawa ke tempat terdekat, dan kembali lagi setelah selesai.</p><div class="kisi gtk2">${['mancing', 'layang', 'domino', 'pukek', 'rongsok'].map((k) => kartu(ui, k)).join('')}</div>`; }
export function aksiGiat(ui, [a, k]) {
  const G = ui.G; if (a === 'online') return ui.act('online', [], null); if (!NAMA[k]) return; if (a === 'ajak') { const h = G.adu.alasan(k); if (h) return ui.kabar(h); if (!G.jalan) G.mulai(); ui.close(); return G.adu.ajak(k); }
  if (jauhDi(k)) { const l = G.world.LM.map((q) => ({ nama: q[1], x: q[2], z: q[3] })).find((q) => /^(Bandara|Terminal Kandangan)/.test(q.nama)); if (l) G.navigasi(l); } else if (k === 'rongsok') { const q = G.rsk.spot; if (q) G.navigasi({ nama: 'Sepeda tua dijual', x: q.x, z: q.z }); } else { const q = terdekat(k, G.p); G.navigasi({ nama: q.nama, x: q.jx, z: q.jz, ik: IKON[k] }); }
  ui.close(); if (!G.jalan) G.mulai();
}
// titik untuk peta besar dan peta kecil (mancing sudah punya penandanya sendiri)
export const titikGiat = () => ['layang', 'domino', 'pukek'].flatMap((k) => tempat()[k].map((q, i) => ({ id: 'g' + k[0] + i, nama: q.nama, x: q.x, z: q.z, jx: q.jx, jz: q.jz, t: 'giat', k, ik: IKON[k], ok: 1 })));
export const waktuGiat = (k) => `Warga main pukul ${jam(JAM[k].jam)}`;
