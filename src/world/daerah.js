// Wilayah yang sedang dimuat. Hanya satu wilayah yang ada di memori; pindah wilayah berarti dunia dimuat ulang dengan peta lain.
// Dibaca paling awal, sebelum peta dibangun: dari sesi Main online, atau dari simpanan pemain.
export const WILAYAH = {
  samudra: { no: 0, ket: 'Kota, pantai, sawah, dan gunung Telaga Sunyi', nama: 'Pulau Samudra', kota: 'Kota Samudra', bandara: 'Bandara Samudra', pelabuhan: 'Pelabuhan Samudra', lm: 'l' },
  sumbar: { no: 1, ket: 'Ngarai, Kelok 22, danau, dan rumah gadang', nama: 'Sumatera Barat', kota: 'Kota Muaro Ameh', bandara: 'Bandara Ranah Ameh', pelabuhan: 'Pelabuhan Taluak Ameh', lm: 'b' },
  hss: { no: 2, ket: 'Kota Kandangan, Tugu Ketupat, dan Sungai Amandit', nama: 'Hulu Sungai Selatan', kota: 'Kandangan', bandara: 'Terminal Kandangan', pelabuhan: 'Terminal Kandangan', lm: 'h' },
};
const KSESI = 'gowes-daerah', KOL = 'gowes-ol', baca = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const rumah = (() => { try { const d = JSON.parse(localStorage.getItem('gowes-nusantara-v1'))?.daerah; if (WILAYAH[d]) return d; } catch {} return 'samudra'; })(); // wilayah di simpanan pemain
const pilih = () => {
  try { const u = import.meta.env?.DEV && new URLSearchParams(location.search).get('daerah'); if (WILAYAH[u]) return u; } catch {}
  if (baca('gowes-tonton')) return 'samudra'; const s = baca(KSESI); return WILAYAH[s] ? s : rumah;
};
export const DAERAH = pilih(), SUMBAR = DAERAH === 'sumbar', KDG = DAERAH === 'hss', LUAR = SUMBAR || KDG, INI = WILAYAH[DAERAH];
// nomor tempat wisata di simpanan: tiap wilayah punya huruf sendiri supaya tidak tertukar
export const kunciLM = (i) => INI.lm + i;
// benda, tokoh, atau acara milik wilayah ini? Yang tidak bertanda milik wilayah pertama
export const disini = (o) => (o?.daerah || 'samudra') === DAERAH;
// ---- Main online di peta mana pun ----
// Peta untuk Main online dicatat di sesi browser saja, jadi wilayah, letak, dan cerita di simpanan offline tidak ikut pindah.
// d = peta tujuan (null kalau sama dengan simpanan). o = yang dikerjakan setelah dimuat ulang: { u: 1 } main online, { k: kode } masuk ruang teman, { m: 1 } lanjut main sendiri; j = tiba lewat bandara/pelabuhan, t = kabar singkat
export const catatSesi = (d, o) => { try { if (d) sessionStorage.setItem(KSESI, d); else sessionStorage.removeItem(KSESI); if (o) sessionStorage.setItem(KOL, JSON.stringify(o)); else sessionStorage.removeItem(KOL); return true; } catch { return false; } };
// TAMU = sedang online di peta yang bukan wilayah simpanannya. Halaman yang termuat ulang di tengah jalan kembali online di peta yang sama
export const TAMU = !baca('gowes-tonton') && !!WILAYAH[baca(KSESI)] && baca(KSESI) !== rumah && baca(KSESI) === DAERAH;
export const SESI = (() => { let o = null; try { o = JSON.parse(baca(KOL)); } catch {} if (!o || typeof o !== 'object') o = TAMU ? { u: 1 } : null; if (TAMU) catatSesi(DAERAH, o.k ? { k: o.k } : { u: 1 }); else catatSesi(null, null); return o; })();
