// Jam yang bisa dipercaya: selama daring diambil dari server, jadi acara tetap tepat walau jam HP salah. Luring: memakai jam HP.
// Pergantian harinya tetap mengikuti zona waktu pemain (WIB, WITA, WIT, atau di mana pun).
const RUMAH = 'gowes-nusantara.vercel.app';
export const SERVER = window.__api || (location.hostname === RUMAH ? '' : 'https://' + RUMAH), JARINGAN = !!window.__api || !window.__uji && !/^(localhost|127\.)/.test(location.hostname) || !!window.AndroidBridge;
let beda = 0, sah = false, tS = -1e9, jalan = null;
export const kini = () => Date.now() + beda, hariIni = () => new Date(kini()), jamServer = () => sah;
// setelan untuk uji: menganggap sekarang adalah waktu tertentu
export const andai = (t) => { beda = +new Date(t) - Date.now(); sah = true; };
export async function ambil(jalur, o = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), o.batas || 9000); try { return await fetch(SERVER + jalur, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', ...o, signal: c.signal }); } finally { clearTimeout(t); } }
export function setelWaktu() {
  if (!JARINGAN || jalan || performance.now() - tS < 6e4) return jalan; tS = performance.now();
  return (jalan = (async () => { try { const a = Date.now(), r = await ambil('/api/waktu'), b = Date.now(), t = r.ok ? +(await r.json()).t : 0; if (t > 1.7e12 && b - a < 6000) { beda = Math.abs(t - (a + b) / 2) < 1500 ? 0 : t - (a + b) / 2; sah = true; } } catch { /* luring: tetap memakai jam HP */ } jalan = null; })());
}
if (JARINGAN) { setInterval(setelWaktu, 9e5); addEventListener('online', () => { tS = -1e9; setelWaktu(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) setelWaktu(); }); }
