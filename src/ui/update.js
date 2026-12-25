// Pembaruan di dalam aplikasi: cek rilis terbaru di situsnya, unduh APK-nya lewat jembatan Android, periksa, lalu buka pemasang. Tanpa browser.
// Hanya aktif di APK. Versi web mengunduh pembaruannya sendiri di latar; pop-upnya ada di web.js dan memakai butir() dari sini.
import { bahasa } from '../i18n/bahasa.js';
const SITUS = 'https://gowes-nusantara.vercel.app', UNDUH = SITUS + '/api/unduh', app = window.AndroidBridge;
export const versiApp = () => { try { return app?.versi?.() || ''; } catch { return ''; } };
// catatan rilis dwibahasa: bagian Inggris ditulis setelah baris "English"
const catatan = (t) => { const [a, b] = t.split(/^#*\s*English:?\s*$/m); return bahasa === 'en' && b ? b : a; };
// isi daftarnya saja, dalam bahasa yang sedang dipakai
export const butir = (t) => catatan(String(t || '')).split('\n').map((l) => l.match(/^\s*[-*•]\s+(.+)/)?.[1].trim()).filter(Boolean);
const angka = (v) => String(v).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
export const lebihBaru = (a, b) => { const x = angka(a), y = angka(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
export const aman = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// -> null (tidak ada / offline / bukan APK), { sama } atau { v, kini, url, besar, sidik, mb, catatan }
export async function cekUpdate() {
  const kini = versiApp(); if (!kini) return null; const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try {
    const r = await fetch(SITUS + '/api/rilis', { signal: c.signal }); if (!r.ok) return null; const j = await r.json(); if (!lebihBaru(j.v, kini)) return { sama: true, v: kini };
    const besar = +j.besar || 0; if (!besar) return null;
    return { v: String(j.v), kini, url: `${UNDUH}?v=${encodeURIComponent(j.v)}`, besar, sidik: String(j.sidik || ''), mb: Math.max(1, Math.round(besar / 1048576)), catatan: butir(j.catatan).slice(0, 7) };
  } catch { return null; } finally { clearTimeout(t); }
}
export function popUpdate(ui, u) {
  ui.dialog(`<h2>Versi ${aman(u.v)} sudah ada</h2>${u.catatan.length ? `<ul class="baru">${u.catatan.map((c) => `<li>${aman(c)}</li>`).join('')}</ul>` : ''}<p class="ukuran">Unduhan ${u.mb} MB. Versi terpasang ${aman(u.kini)}. Uang, sepeda, dan progres tetap aman.</p>`, [['ya', 'Perbarui'], ['nanti', 'Nanti saja', 'dua']], (i) => { if (i === 'ya') unduh(ui, u); });
}
let jam = 0;
const mb = (n) => (n / 1048576).toFixed(1).replace('.', ',');
function unduh(ui, u) {
  clearInterval(jam); try { app.unduhMulai(u.url, u.besar || 0, u.sidik || '', u.v); } catch { return gagal(ui, u, 'versi'); }
  ui.dialog(`<h2>Mengunduh versi ${aman(u.v)}</h2><div class="unduh"><i></i></div><p class="ukuran">Menyambung…</p>`, [['batal', 'Batalkan', 'dua']], () => { clearInterval(jam); try { app.unduhBatal(); } catch {} });
  const bar = ui.dlg.querySelector('.unduh i'), tx = ui.dlg.querySelector('.ukuran');
  jam = setInterval(() => {
    let s; try { s = JSON.parse(app.unduhStatus()); } catch { return; } if (!bar.isConnected) return clearInterval(jam);
    if (s.s === 'jalan') { const T = s.t || u.besar || 1; bar.style.width = `${Math.min(100, s.n / T * 100)}%`; if (s.n) tx.textContent = `${mb(s.n)} dari ${mb(T)} MB`; } else if (s.s === 'siap') { clearInterval(jam); bar.style.width = '100%'; pasang(ui, u); } else if (s.s === 'gagal') { clearInterval(jam); gagal(ui, u, s.e); }
  }, 200);
}
function gagal(ui, u, e) {
  const T = { ruang: 'Ruang penyimpanan HP tidak cukup. Kosongkan sedikit lalu coba lagi.', rusak: 'Berkas yang diterima tidak utuh, jadi tidak dipasang. Coba unduh sekali lagi.', server: 'Server unduhannya sedang tidak bisa dihubungi. Coba lagi sebentar, atau unduh lewat browser.', alamat: 'Unduhan dari dalam game sedang bermasalah. Unduh lewat browser, lalu buka berkasnya untuk memasang.', versi: 'Unduhan dari dalam game sedang bermasalah. Unduh lewat browser, lalu buka berkasnya untuk memasang.' }, lewat = !!app?.unduhBrowser, buntu = lewat && (e === 'alamat' || e === 'versi');
  ui.dialog(`<h2>Unduhan belum berhasil</h2><p>${T[e] || 'Sambungan internet terputus. Bagian yang sudah terunduh disimpan, jadi tinggal dilanjutkan.'}</p>`, [...(buntu ? [] : [['lagi', e === 'rusak' ? 'Unduh ulang' : 'Lanjutkan']]), ...(lewat ? [['browser', 'Lewat browser', buntu ? '' : 'dua']] : []), ['nanti', 'Nanti saja', 'dua']], (i) => { if (i === 'lagi') unduh(ui, u); else if (i === 'browser') app.unduhBrowser(); });
}
// izin "pasang aplikasi" cukup diberikan sekali; begitu kembali ke game, pemasang langsung terbuka
function pasang(ui, u) {
  ui.G.save?.(); let h; try { h = app.pasang(); } catch { h = 'gagal'; }
  if (h === 'izin') return ui.dialog('<h2>Satu izin lagi</h2><p>Android perlu izin supaya game bisa memasang pembaruannya sendiri. Ketuk Buka izin, nyalakan "Izinkan dari sumber ini", lalu kembali ke game.</p>', [['izin', 'Buka izin'], ['nanti', 'Nanti saja', 'dua']], (i) => {
    if (i !== 'izin') return; const lama = window.__onAppResume; window.__onAppResume = () => { window.__onAppResume = lama; lama?.(); setTimeout(() => { let b = false; try { b = app.bolehPasang(); } catch {} b ? pasang(ui, u) : siap(ui, u); }, 300); }; try { app.mintaIzinPasang(); } catch {}
  });
  if (h === 'gagal') return gagal(ui, u, 'rusak'); siap(ui, u);
}
const siap = (ui, u) => ui.dialog(`<h2>Versi ${aman(u.v)} siap dipasang</h2><p>Ketuk Perbarui di jendela Android yang muncul, lalu Buka setelah selesai. Progres tetap aman.</p>`, [['pasang', 'Pasang'], ['nanti', 'Nanti saja', 'dua']], (i) => { if (i === 'pasang') pasang(ui, u); });
