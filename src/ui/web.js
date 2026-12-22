// Pilihan saat game dibuka lewat web: pasang APK, pasang sebagai aplikasi (PWA), atau main langsung di browser. Juga mengurus berkas luring.
import { WEB, android, ios, terpasang, meja } from '../core/alat.js';
const APK = 'https://github.com/justmuku/gowes-nusantara/releases/latest/download/GowesNusantara.apk', KUNCI = 'gowes-web', HARI = 864e5;
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IK = { apk: S('<path d="M12 3.500v11M7.500 10.500 12 15l4.500-4.500M4.500 19.500h15"/>'), pwa: S('<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M12 8v7M8.500 11.500h7"/>'), main: S('<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>') };
let ajakan = null, el = null;
export const bisaWeb = () => WEB && !terpasang();
const layarPenuh = () => { if (!meja.on && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); };
const cara = () => ios ? 'Di Safari, ketuk tombol Bagikan, lalu pilih <b>Tambah ke Layar Utama</b>.' : android ? 'Buka menu titik tiga di browser, lalu pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>.' : 'Klik ikon pasang di ujung kanan bilah alamat. Tersedia di Chrome dan Edge.';
export function pilihan() {
  if (!WEB) return; el?.remove(); const urut = android ? ['apk', 'pwa', 'main'] : ios ? ['pwa', 'main', 'apk'] : ['main', 'pwa', 'apk'];
  const T = { apk: ['Unduh APK terbaru', android ? 'Paling mulus di HP Android' : 'Untuk dipasang di HP Android'], pwa: [ios ? 'Tambah ke Layar Utama' : 'Pasang sebagai aplikasi', 'Ikon sendiri, layar penuh, bisa tanpa internet'], main: ['Main di browser', 'Langsung mulai, tanpa memasang apa pun'] };
  document.body.insertAdjacentHTML('beforeend', `<div id="pilihw" role="dialog" aria-modal="true" aria-labelledby="pwJ"><div class="rambu"><h2 id="pwJ">Mau main lewat apa?</h2><div class="pilw">${urut.map((k, i) => `<button data-w="${k}" class="${i ? '' : 'utm'}">${IK[k]}<span><b>${T[k][0]}</b><small>${T[k][1]}</small></span></button>`).join('')}</div><p class="pwc" hidden></p></div></div>`);
  el = document.getElementById('pilihw'); const ket = el.querySelector('.pwc'); el.addEventListener('click', async (e) => {
    const k = e.target.closest('[data-w]')?.dataset.w; if (!k) return;
    if (k === 'main') { try { localStorage.setItem(KUNCI, Date.now()); } catch {} layarPenuh(); tutup(); }
    else if (k === 'apk') { location.href = APK; ket.hidden = false; ket.innerHTML = android ? 'Unduhan dimulai. Setelah selesai, buka berkasnya dan izinkan pemasangan dari browser ini.' : 'Unduhan dimulai. Pindahkan berkasnya ke HP Android, lalu buka untuk memasang.'; }
    else if (ajakan) { const a = ajakan; ajakan = null; a.prompt(); const r = await a.userChoice.catch(() => null); if (r?.outcome === 'accepted') { ket.hidden = false; ket.innerHTML = 'Sedang dipasang. Buka Gowes Nusantara dari ikon barunya, atau lanjut main di sini.'; } }
    else { ket.hidden = false; ket.innerHTML = cara(); }
  });
  fetch('https://api.github.com/repos/justmuku/gowes-nusantara/releases/latest').then((r) => (r.ok ? r.json() : null)).then((j) => { const a = j?.assets?.find((q) => q.name === 'GowesNusantara.apk'), s = el?.querySelector('[data-w=apk] small'); if (a && s) s.textContent = `Versi ${String(j.tag_name).replace(/^v/i, '').replace(/[^0-9.]/g, '')}, ${Math.round(a.size / 1048576)} MB. ${T.apk[1]}`; }).catch(() => {});
}
function tutup() { const e = el; el = null; if (!e) return; e.classList.add('pergi'); setTimeout(() => e.remove(), 260); }
// dipanggil paling awal, jadi pilihannya sudah tampil selagi dunia dimuat
export function awalWeb() {
  if (!WEB) return; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ajakan = e; }); addEventListener('appinstalled', () => { ajakan = null; });
  let t = 0; try { t = +localStorage.getItem(KUNCI) || 0; } catch {} if (!terpasang() && Date.now() - t > 3 * HARI && !window.__uji) pilihan();
}
// setelah dunia siap: simpan berkas supaya bisa dibuka tanpa internet, dan tawarkan versi baru bila ada
export async function siapWeb(ui) {
  if (!WEB || document.documentElement.dataset.gz === undefined || !('serviceWorker' in navigator)) return; let muat = false;
  const tanya = (w) => { if (!w || !navigator.serviceWorker.controller || ui.G.jalan || ui.isOpen || el) return; ui.dialog('<h2>Versi baru sudah siap</h2><p>Muat ulang sebentar untuk memakainya. Progresmu tetap aman.</p>', [['ya', 'Muat ulang'], ['nanti', 'Nanti saja', 'dua']], (a) => { if (a === 'ya') { muat = true; w.postMessage('ganti'); } }); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (muat) { muat = false; location.reload(); } });
  try { const r = await navigator.serviceWorker.register('./sw.js'); const pantau = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed') tanya(w); }); tanya(r.waiting); pantau(r.installing); r.addEventListener('updatefound', () => pantau(r.installing)); let tc = 0; const cek = () => { if (document.hidden || Date.now() - tc < 9e5) return; tc = Date.now(); r.update().catch(() => {}); }; cek(); document.addEventListener('visibilitychange', cek); } catch (e) { console.warn('luring', e?.message); }
}
