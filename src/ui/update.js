// Pengecek versi baru: membaca rilis terbaru di GitHub. Hanya aktif di APK; versi web selalu terbaru sendiri.
const REPO = 'justmuku/gowes-nusantara', app = window.AndroidBridge;
export const versiApp = () => { try { return app?.versi?.() || ''; } catch { return ''; } };
const angka = (v) => String(v).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
export const lebihBaru = (a, b) => { const x = angka(a), y = angka(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const aman = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// -> null (tidak ada / offline / bukan APK) atau { v, catatan, mb, url }
export async function cekUpdate() {
  const kini = versiApp(); if (!kini) return null; const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try { const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { signal: c.signal, headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) return null; const j = await r.json(); if (!lebihBaru(j.tag_name, kini)) return { sama: true, v: kini }; const apk = (j.assets || []).find((a) => a.name === 'GowesNusantara.apk') || (j.assets || []).find((a) => a.name.endsWith('.apk')); if (!apk) return null; const url = String(apk.browser_download_url); if (!url.startsWith(`https://github.com/${REPO}/`)) return null; return { v: String(j.tag_name).replace(/^v/i, ''), kini, url, mb: Math.max(1, Math.round(apk.size / 1048576)), catatan: String(j.body || '').split('\n').map((l) => l.match(/^\s*[-*]\s+(.+)/)?.[1]).filter(Boolean).slice(0, 7) }; } catch { return null; } finally { clearTimeout(t); }
}
export function popUpdate(ui, u) {
  ui.dialog(`<h2>Versi ${aman(u.v)} sudah ada</h2>${u.catatan.length ? `<ul class="baru">${u.catatan.map((c) => `<li>${aman(c)}</li>`).join('')}</ul>` : ''}<p class="ukuran">Unduhan ${u.mb} MB. Versi terpasang ${aman(u.kini)}. Uang, sepeda, dan progres tetap aman.</p>`, [['ya', 'Perbarui'], ['nanti', 'Nanti saja', 'dua']], (i) => { if (i === 'ya') { try { app.buka(u.url); } catch { location.href = u.url; } } });
}
