// Wilayah yang sedang dimuat. Hanya satu wilayah yang ada di memori; pindah wilayah berarti dunia dimuat ulang dengan peta lain.
// Dibaca paling awal, sebelum peta dibangun: dari sesi Main online, atau dari simpanan pemain.
export const WILAYAH = {
  samudra: { nama: 'Pulau Samudra', kota: 'Kota Samudra', bandara: 'Bandara Samudra', pelabuhan: 'Pelabuhan Samudra', lm: 'l' },
  sumbar: { nama: 'Sumatera Barat', kota: 'Kota Muaro Ameh', bandara: 'Bandara Ranah Ameh', pelabuhan: 'Pelabuhan Taluak Ameh', lm: 'b' },
};
export const KSESI = 'gowes-daerah';
const pilih = () => {
  try { const u = import.meta.env?.DEV && new URLSearchParams(location.search).get('daerah'); if (WILAYAH[u]) return u; } catch {}
  try { const s = sessionStorage.getItem(KSESI); if (WILAYAH[s]) return s; if (sessionStorage.getItem('gowes-tonton')) return 'samudra'; } catch {}
  try { const d = JSON.parse(localStorage.getItem('gowes-nusantara-v1'))?.daerah; if (WILAYAH[d]) return d; } catch {}
  return 'samudra';
};
export const DAERAH = pilih(), SUMBAR = DAERAH === 'sumbar', INI = WILAYAH[DAERAH];
// nomor tempat wisata di simpanan: tiap wilayah punya huruf sendiri supaya tidak tertukar
export const kunciLM = (i) => INI.lm + i;
// benda, tokoh, atau acara milik wilayah ini? Yang tidak bertanda milik wilayah pertama
export const disini = (o) => (o?.daerah || 'samudra') === DAERAH;
// Main online di wilayah lain: hanya selama sesi ini, simpanan offline tidak ikut pindah
export const sesiDaerah = (d) => { try { if (d) sessionStorage.setItem(KSESI, d); else sessionStorage.removeItem(KSESI); return true; } catch { return false; } };
