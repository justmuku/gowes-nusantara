// Ucapan warga saat pemain lewat: menyesuaikan pekerjaannya, jam, cuaca, acara, dan keadaan pemain.
import { V } from '../vehicles/models.js';
import { PAKET } from './ranah.js';
import { KDG } from '../world/daerah.js';
import { SAPA_KD } from '../game/banjar_data.js';
const S = {
  pagi: ['Pagi, Kak! Semangat gowesnya!', 'Wah, pagi-pagi sudah gowes.', 'Udaranya segar ya, Kak.'],
  siang: ['Panas begini masih gowes? Jangan lupa minum.', 'Mampir dulu, Kak, ngadem.', 'Hati-hati di jalan ya!'],
  sore: ['Sore, Kak! Mau ke mana?', 'Gowes sore memang paling enak.', 'Mampir, Kak, ngeteh dulu.'],
  malam: ['Malam-malam masih gowes? Hati-hati, Kak.', 'Lampunya jangan lupa dinyalakan ya.', 'Pelan-pelan saja, Kak. Jalannya gelap.'],
  hujan: ['Neduh dulu, Kak, hujannya deras!', 'Awas licin, Kak!', 'Aduh, kehujanan juga ya?'],
  jatuh: ['Waduh! Tidak apa-apa, Kak?', 'Pelan-pelan bangunnya, Kak.', 'Ada yang sakit? Duduk dulu.'],
  anak: ['Kak, sepedanya keren!', 'Kak, bunyikan belnya dong!', 'Balapan yuk, Kak!', 'Aku juga punya sepeda di rumah!'],
  tua: ['Dulu Kakek kuat gowes sampai kota, lho.', 'Hati-hati ya, Nak.', 'Sehat terus ya, Nak.'],
  nenek: ['Hati-hati ya, Nak.', 'Sudah makan belum, Nak?', 'Sehat terus ya, Nak.'],
  sapu: ['Baru disapu, eh, daunnya jatuh lagi.', 'Awas debunya, Kak.', 'Permisi, Kak, lagi bersih-bersih halaman.'],
  jemur: ['Mumpung panas, jemur dulu.', 'Semoga tidak hujan hari ini.', 'Cucian menumpuk dari kemarin, Kak.'],
  siram: ['Tanamannya haus, Kak.', 'Awas kena air ya!', 'Bunga di depan ini baru mekar.'],
  sawah: ['Doakan panennya bagus ya, Kak!', 'Habis tanam, tinggal menunggu hujan.', 'Awas jalannya licin, banyak lumpur.'],
  ngopi: ['Ngopi dulu, Kak!', 'Kopi panas, udara segar. Mantap.', 'Santai dulu, Kak. Jangan ngebut.'],
  aduk: ['Sebentar lagi temboknya jadi, Kak.', 'Awas kena semen, Kak!', 'Kerja dulu, Kak. Semangat!'],
  awasi: ['Rumah ini rencananya selesai bulan depan, Kak.', 'Hati-hati, Kak, banyak bahan bangunan.', 'Pasirnya baru datang tadi pagi.'],
  mancing: ['Sst, ikannya nanti kabur.', 'Dari tadi baru dapat satu, Kak.', 'Sabar itu kuncinya.'],
  main: ['Kak, ikut main bola yuk!', 'Oper, oper!', 'Awas bolanya, Kak!'],
  layang: ['Kak, lihat layang-layangku, tinggi banget!', 'Anginnya lagi bagus!', 'Jangan sampai putus!'],
  senam: ['Ayo ikut senam, Kak!', 'Satu, dua, tiga, empat!', 'Badan sehat, hati senang!'],
  jaga: ['Selamat jalan, Kak. Hati-hati menyeberang.', 'Sepedanya parkir di sini aman, Kak.', 'Silakan lewat, Kak.'],
  ronda: ['Aman, Kak. Kampung kami jaga.', 'Pulang malam ya, Kak? Hati-hati.', 'Kalau lelah, istirahat di pos saja, Kak.'],
  warung: ['Gorengannya baru diangkat, Kak!', 'Es tehnya segar, Kak. Mampir!', 'Beli apa, Kak?'],
  berangkat: ['Duluan ya, Kak!', 'Aduh, hampir terlambat!', 'Berangkat dulu, Kak.'],
  pulang: ['Akhirnya pulang juga.', 'Capek, tapi senang.', 'Pulang dulu, Kak.'],
  tahunbaru: ['Selamat Tahun Baru, Kak!', 'Nanti malam lihat kembang api, yuk!'], agustusan: ['Merdeka, Kak!', 'Ikut lomba tujuh belasan, yuk!'], ramadan: ['Selamat berpuasa, Kak.', 'Sudah beli takjil belum, Kak?'], lebaran: ['Mohon maaf lahir dan batin, Kak!', 'Mampir, Kak, ada ketupat.'],
};
if (KDG) Object.assign(S, SAPA_KD); if (PAKET) Object.assign(S, PAKET.SAPA); // logat setempat
let lalu = '';
export const SEMUA_SAPAAN = Object.values(S).flat();
export function sapaan(G, p, k) {
  if (k === 'tanam') k = 'sawah'; const m = V[p.t], j = G.S.jam, w = G.traffic.hujan || 0, a = G.acara.j, L = []; const tb = (n, b = 1) => { if (S[n]) L.push([S[n], b]); };
  if (G.p.crash > 0) tb('jatuh', 9); else if (w > 0.25) tb('hujan', 5); else {
    if (k === 'kopipos') tb('ronda', 5); else if (k && k !== 'jalan' && k !== 'ngobrol') tb(k, k === 'jaga' ? 3 : 5); if (a && S[a]) tb(a, 1.6); if (m.anak) tb('anak', 3); else { if (m.tua) tb(p.t === 'orang7' || p.t === 'orang14' ? 'nenek' : 'tua', 3); tb(j < 4.5 || j >= 19 ? 'malam' : j < 10 ? 'pagi' : j < 15 ? 'siang' : 'sore', 2); }
  }
  let n = L.reduce((s, q) => s + q[1], 0) * Math.random(); for (const [D, b] of L) { n -= b; if (n <= 0) { let s; for (let i = 0; i < 5; i++) { s = D[Math.floor(Math.random() * D.length)]; if (s !== lalu) break; } return (lalu = s); } } return null;
}
