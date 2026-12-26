// Kartu pemain: dipakai di tab Karakter (milik sendiri) dan saat nama pemain lain diketuk di Main online.
import './kartu.css';
import { KARTU, namaJulukan } from '../game/julukan.js';
import { gambarBaju } from '../bike/desain.js';
import { TOKOH } from '../bike/karakter.js';
import { bahasa } from '../i18n/bahasa.js';
const angka = (n) => Math.round(n).toLocaleString(bahasa === 'en' ? 'en-US' : 'id-ID');
const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function kartuHtml({ nama, lv, g, st }) { const k = KARTU[g.kartu] || KARTU.hijau, j = namaJulukan(g); return `<div class="ktp" style="--a:${k[1]};--b:${k[2]};--c:${k[3]}"><div class="ktb"><u data-kb></u></div><div class="kti"><b data-asli>${aman(nama)}</b>${j ? `<em>${j}</em>` : ''}<small>Level ${lv | 0}</small><div class="kts">${[[angka(st?.[0] || 0) + ' km', 'Jarak'], [angka(st?.[1] || 0), 'Order'], [angka(st?.[2] || 0), 'Menang']].map(([a, b]) => `<span><b>${a}</b><small>${b}</small></span>`).join('')}</div></div></div>`; }
// gambar bajunya dilukis setelah kartunya ada di layar
export function isiKartu(el, g) { const u = el.querySelector('[data-kb]'); if (!u) return; const D = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = Math.round(104 * D); c.height = Math.round(99 * D); try { gambarBaju(c, { ...g, karakter: TOKOH[g.karakter] ? g.karakter : 'pria' }); } catch { return; } u.replaceChildren(c); }
