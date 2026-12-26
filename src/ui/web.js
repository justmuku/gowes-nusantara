// Pilihan saat game dibuka lewat web: pasang APK, pasang sebagai aplikasi (PWA), atau main langsung di browser. Juga mengurus berkas luring.
import { WEB, android, ios, terpasang, meja } from '../core/alat.js';
import { T } from '../i18n/bahasa.js';
import { butir, aman } from './update.js';
import { kodeDariTautan, terimaKode } from './kodepindah.js';
const APK = '/api/unduh', KUNCI = 'gowes-web', HARI = 864e5;
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IK = { apk: S('<path d="M12 3.500v11M7.500 10.500 12 15l4.500-4.500M4.500 19.500h15"/>'), pwa: S('<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M12 8v7M8.500 11.500h7"/>'), main: S('<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>') };
let ajakan = null, el = null;
export const bisaWeb = () => WEB && !terpasang();
const layarPenuh = () => { if (!meja.on && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); };
const cara = () => ios ? 'Di Safari, ketuk tombol Bagikan, lalu pilih <b>Tambah ke Layar Utama</b>.' : android ? 'Buka menu titik tiga di browser, lalu pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>.' : 'Klik ikon pasang di ujung kanan bilah alamat. Tersedia di Chrome dan Edge.';
// tiga pilihan main; urutannya menyesuaikan perangkat
const URUT = android ? ['apk', 'pwa', 'main'] : ios ? ['pwa', 'main', 'apk'] : ['main', 'pwa', 'apk'];
const TK = { apk: ['Unduh APK terbaru', android ? 'Paling mulus di HP Android' : 'Untuk dipasang di HP Android'], pwa: [ios ? 'Tambah ke Layar Utama' : 'Pasang sebagai aplikasi', 'Layar penuh, bisa tanpa internet'], main: ['Main di browser', 'Langsung mulai tanpa memasang'] };
const tombol = (k, utama) => `<button data-w="${k}" class="${utama ? 'utm' : ''}">${IK[k]}<span><b>${T(TK[k][0])}</b><small>${T(TK[k][1])}</small></span></button>`;
async function klik(k, ket) {
  const tulis = (t) => { ket.hidden = false; ket.innerHTML = t.split(/(<b>.*?<\/b>)/).map((q) => (q.startsWith('<b>') ? `<b>${T(q.slice(3, -4))}</b>` : T(q))).join(''); };
  if (k === 'main') { try { localStorage.setItem(KUNCI, Date.now()); } catch {} layarPenuh(); tutup(); }
  else if (k === 'apk') { location.href = APK; tulis(android ? 'Unduhan dimulai. Setelah selesai, buka berkasnya dan izinkan pemasangan dari browser ini.' : 'Unduhan dimulai. Pindahkan berkasnya ke HP Android, lalu buka untuk memasang.'); }
  else if (ajakan) { const a = ajakan; ajakan = null; a.prompt(); const r = await a.userChoice.catch(() => null); if (r?.outcome === 'accepted') tulis('Sedang dipasang. Buka Gowes Nusantara dari ikon barunya, atau lanjut main di sini.'); }
  else tulis(cara());
}
let rilis = null; // versi & ukuran APK terbaru
const versi = (e) => { rilis ||= fetch('/api/rilis').then((r) => (r.ok ? r.json() : null)).catch(() => null); rilis.then((j) => { if (j?.v && j.besar) for (const s of e.querySelectorAll('[data-w=apk] small')) s.textContent = `${T('Versi')} ${String(j.v).replace(/[^0-9.]/g, '')}, ${Math.round(j.besar / 1048576)} MB. ${T(TK.apk[1])}`; }); };
export function pilihan() {
  if (!WEB) return; el?.remove(); document.body.insertAdjacentHTML('beforeend', `<div id="pilihw" data-asli role="dialog" aria-modal="true" aria-labelledby="pwJ"><div class="rambu"><h2 id="pwJ">${T('Mau main lewat apa?')}</h2><div class="pilw">${URUT.map((k, i) => tombol(k, !i)).join('')}</div><p class="pwc" hidden></p></div></div>`);
  el = document.getElementById('pilihw'); el.addEventListener('click', (e) => { const k = e.target.closest('[data-w]')?.dataset.w; if (k) klik(k, el.querySelector('.pwc')); }); versi(el);
}
// halaman pembuka: penjelasan game beserta tiga pilihan yang sama
let ttg = null;
// di APK dan PWA yang sudah terpasang pilihannya diganti satu tombol kembali ke menu
export async function tentang(ui) { const m = (ttg = await import('./tentang.js')), bahasa = () => (ui || window.G?.ui)?.segarBahasa?.(); m.bukaTentang(!WEB || terpasang() ? { app: 1, bahasa } : { urut: URUT, tombol, klik, versi, bahasa }); }
export function tutupHalaman() { if (!ttg?.terbuka()) return false; ttg.tutupTentang(); return true; }
function tutup() { ttg?.tutupTentang(); const e = el; el = null; if (!e) return; e.classList.add('pergi'); setTimeout(() => e.remove(), 260); }
// dipanggil paling awal, jadi pilihannya sudah tampil selagi dunia dimuat
let kodeQR = '';
export function bukaKodeQR(ui) { if (!kodeQR || !ui) return false; const k = kodeQR; kodeQR = ''; if (ui.G.jalan && !ui.isOpen) ui.open('simpan'); terimaKode(ui, k); return true; }
export function awalWeb() {
  if (!WEB) return; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ajakan = e; }); addEventListener('appinstalled', () => { ajakan = null; });
  // dimuat ulang di tengah permainan (pindah peta, ganti mutu): langsung lanjut tanpa halaman pembuka, dan layar penuh kembali di sentuhan pertama
  let t = 0, lagi = null; try { t = +localStorage.getItem(KUNCI) || 0; lagi = sessionStorage.getItem('gowes-lanjut'); sessionStorage.removeItem('gowes-lanjut'); } catch {}
  addEventListener('pagehide', () => { try { if (window.G?.jalan || window.G?.bareng?.plg) sessionStorage.setItem('gowes-lanjut', document.fullscreenElement ? '2' : '1'); } catch {} });
  if (lagi === '2') { const f = () => { removeEventListener('pointerup', f, true); layarPenuh(); }; addEventListener('pointerup', f, true); }
  // datang dari QR kode pindah: langsung ke game, papan angkanya dibuka setelah game siap
  kodeQR = kodeDariTautan(); addEventListener('hashchange', () => { kodeQR = kodeDariTautan(); bukaKodeQR(window.G?.ui); });
  if (!lagi && !kodeQR && !terpasang() && Date.now() - t > 3 * HARI && !window.__uji) tentang();
}
// Yang baru di versi yang menunggu, diambil langsung dari situs. Isinya sama dengan yang tampil di aplikasi
async function yangBaru() { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000); try { const r = await fetch('./catatan.md', { cache: 'no-store', signal: c.signal }); return r.ok ? butir(await r.text()).slice(0, 7) : []; } catch { return []; } finally { clearTimeout(t); } }
let tawar = null; // dipasang siapWeb; dipanggil lagi saat kembali ke menu utama
export const tawarkanVersi = () => tawar?.();
// setelah dunia siap: simpan berkas supaya bisa dibuka tanpa internet, dan tawarkan versi baru bila ada
export async function siapWeb(ui) {
  if (!WEB || document.documentElement.dataset.gz === undefined || !('serviceWorker' in navigator)) return; let muat = false, w = null, tampil = false;
  const sibuk = () => ui.G.jalan || ui.isOpen || el || ui.dlg.classList.contains('on') || document.documentElement.classList.contains('baca');
  tawar = async () => {
    if (!w || tampil || w.state !== 'installed' || !navigator.serviceWorker.controller || sibuk()) return; tampil = true; const baru = w, L = await yangBaru(); if (sibuk() || baru !== w) { tampil = false; return; }
    ui.dialog(`<h2>Versi baru sudah siap</h2>${L.length ? `<ul class="baru">${L.map((q) => `<li>${aman(q)}</li>`).join('')}</ul>` : ''}<p class="ukuran">Sudah terunduh, tinggal mulai ulang sebentar. Uang, sepeda, dan progres tetap aman.</p>`, [['ya', 'Mulai ulang'], ['nanti', 'Nanti saja', 'dua']], (a) => { if (a !== 'ya') { w = null; tampil = false; return; } muat = true; ui.G.save?.(); baru.postMessage('ganti'); setTimeout(() => { if (muat) location.reload(); }, 6000); });
  };
  // sedang gowes: cukup diberi tahu, pop-upnya menunggu sampai kembali ke menu utama
  const tanya = (q) => { if (!q || !navigator.serviceWorker.controller) return; w = q; tampil = false; if (ui.G.jalan) ui.G.toast('Versi baru sudah siap. Buka menu utama untuk memakainya.', 'ok', 6000); else tawar(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (muat) { muat = false; location.reload(); } });
  try { const r = await navigator.serviceWorker.register('./sw.js'); const pantau = (q) => q?.addEventListener('statechange', () => { if (q.state === 'installed') tanya(q); }); tanya(r.waiting); pantau(r.installing); r.addEventListener('updatefound', () => pantau(r.installing)); let tc = 0; const cek = () => { if (document.hidden || Date.now() - tc < 9e5) return; tc = Date.now(); r.update().catch(() => {}); }; cek(); document.addEventListener('visibilitychange', cek); setInterval(cek, 6e4); } catch (e) { console.warn('luring', e?.message); }
}
