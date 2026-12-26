// Tampilan kode pindah: mengirim (6 angka dan QR) dan menerima (papan angka). Menyimpan dan memuatnya tetap lewat ui.pakaiKiriman().
import './kodepindah.css';
import { buatEkspor, bacaImpor } from '../core/pindah.js';
import { titipkan, ambilTitipan, keadaanTitipan, batalkanTitipan, TAUT } from '../core/titip.js';
import { I } from './icons.js';
let kirim = null, jam = 0, isi = '', kerja = 0;
const pisah = (k) => k.slice(0, 3) + ' ' + k.slice(3);
export const kartuKode = () => `<div class="kartu"><h4>Kode pindah</h4><small>Paling cepat. Perangkat lama memberi 6 angka, perangkat baru tinggal mengetiknya. Perlu internet, tanpa akun.</small><button class="tbl" data-a="kpd:kirim">Kirim simpanan ini</button><button class="tbl dua" data-a="kpd:terima">Masukkan kode</button></div>`;
async function qr(teks) { const q = (await import('qrcode-generator')).default(0, 'M'); q.addData(teks); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`; return `<svg viewBox="0 0 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="QR"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path fill="#0d1512" d="${d}"/></svg>`; }
export async function kirimKode(ui) {
  if (kerja) return; kerja = 1; const G = ui.G; ui.kabar('Menyiapkan kode…');
  try {
    if (G.jalan) G.save(); if (kirim) batalkanTitipan(kirim); kirim = null; const q = (kirim = await titipkan(await buatEkspor(G.S, false))), g = await qr(TAUT + q.kode).catch(() => '');
    ui.dialog(`<h2>Kode pindah</h2><div class="kpk" data-kpdk><div class="kpq">${g}</div><div class="kpi"><b class="kpn" data-asli>${pisah(q.kode)}</b><p>Di perangkat baru, buka Simpanan lalu ketuk Masukkan kode. Bisa juga pindai QR ini dengan kamera HP.</p><small>Sisa waktu <b data-asli data-kpw>10:00</b></small></div></div><p class="ukuran">Sekali pakai. Foto album tidak ikut. Progres di perangkat ini tetap ada.</p>`, [['tutup', 'Tutup']], () => { clearInterval(jam); }); pantau(ui, q);
  } catch (e) { ui.kabar(e.message); } kerja = 0;
}
// hitung mundur, dan tanya server tiap 4 detik apakah sudah diambil
function pantau(ui, q) {
  clearInterval(jam); let t = 0, tanya = 0; const hidup = () => ui.dlg.classList.contains('on') && ui.dlg.querySelector('[data-kpdk]'), akhir = (j, p) => { clearInterval(jam); if (kirim === q) kirim = null; if (hidup()) ui.dialog(`<h2>${j}</h2><p>${p}</p>`, [['tutup', 'Tutup']], () => {}); };
  jam = setInterval(async () => {
    const w = hidup()?.querySelector('[data-kpw]'); if (!w) return clearInterval(jam); const s = Math.max(0, Math.ceil((q.sampai - Date.now()) / 1000)); w.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) return akhir('Kodenya habis waktu', 'Buat kode baru kalau simpanannya belum sempat diambil.');
    if (++t % 4 || tanya) return; tanya = 1; const k = await keadaanTitipan(q).catch(() => 'ada'); tanya = 0; if (k === 'diambil') akhir('Simpanan sudah diambil', 'Lanjutkan di perangkat baru. Progres di perangkat ini tetap ada dan mulai sekarang berjalan sendiri.'); else if (k === 'habis') akhir('Kodenya habis waktu', 'Buat kode baru kalau simpanannya belum sempat diambil.');
  }, 1000);
}
export function terimaKode(ui, awal = '') {
  isi = String(awal).replace(/\D/g, '').slice(0, 6); const T = (n) => `<button data-a="kpd:n:${n}" data-kpd="${n}" data-asli>${n}</button>`;
  ui.dialog(`<h2>Masukkan kode</h2><p class="kpp">${awal ? 'Kodenya sudah terisi dari QR. Main lewat aplikasi? Buka aplikasinya, lalu ketik angka ini di Simpanan.' : 'Di perangkat lama, buka Simpanan lalu ketuk Kirim simpanan ini.'}</p><div class="kpo" data-kpot aria-live="polite">${'<i data-asli></i>'.repeat(6)}</div><div class="kpt">${[1, 2, 3, 4, 5].map(T).join('')}<button data-a="kpd:h" data-kpd="Backspace" aria-label="Hapus angka">${I.kiri || '←'}</button>${[6, 7, 8, 9, 0].map(T).join('')}<button data-a="kpd:h:semua" aria-label="Kosongkan">C</button></div>`, [['ya', awal ? 'Ambil di sini' : 'Ambil simpanan'], ['batal', 'Batal', 'dua']], (a) => { if (a === 'ya') ambil(ui); }); lukis(ui);
}
function lukis(ui) { ui.dlg.querySelectorAll('.kpo i').forEach((e, i) => { e.textContent = isi[i] || ''; e.classList.toggle('kini', i === isi.length); }); const b = ui.dlg.querySelector('[data-a="dlg:ya"]'); if (b) b.disabled = isi.length < 6; }
async function ambil(ui) {
  if (kerja || isi.length < 6) return; kerja = 1; const k = isi; ui.dialog('<h2>Mengambil simpanan…</h2><p>Sebentar ya.</p>', [], () => {}); let d = null, g = '';
  try { d = bacaImpor(await ambilTitipan(k)); } catch (e) { g = e.message; } kerja = 0; ui.dlg.classList.remove('on'); if (d) return ui.pakaiKiriman(d);
  ui.dialog(`<h2>Belum berhasil</h2><p>${g}</p>`, [['ulang', 'Coba lagi'], ['batal', 'Batal', 'dua']], (a) => { if (a === 'ulang') terimaKode(ui); });
}
export function aksiKode(ui, v) {
  if (v[0] === 'kirim') kirimKode(ui); else if (v[0] === 'terima') terimaKode(ui); else if (v[0] === 'n' && isi.length < 6) { isi += v[1]; lukis(ui); } else if (v[0] === 'h') { isi = v[1] ? '' : isi.slice(0, -1); lukis(ui); }
}
addEventListener('paste', (e) => { const t = (e.clipboardData?.getData('text') || '').replace(/\D/g, ''), d = document.querySelector('#dlg.on [data-kpot]'); if (!d || t.length !== 6 || !window.G) return; isi = t; lukis(window.G.ui); });
// dibuka lewat QR: kodenya ada di belakang tanda pagar, jadi tidak ikut terkirim ke server web
export function kodeDariTautan() { const m = /^#pindah=(\d{6})$/.exec(location.hash); if (!m) return ''; try { history.replaceState(null, '', location.pathname + location.search); } catch { /* biarkan */ } return m[1]; }
