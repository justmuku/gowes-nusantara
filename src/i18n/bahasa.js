// Bahasa tampilan. Semua teks ditulis dalam bahasa Indonesia; bahasa lain diterjemahkan tepat sebelum tampil lewat kamus di ./en.js,
// jadi kode permainan tidak perlu tahu bahasa apa yang sedang dipakai. Teks dari pemain lain (nama, obrolan) ditandai data-asli dan tidak disentuh.
const K = 'gowes-bahasa', AT = ['placeholder', 'aria-label', 'alt'];
let kamus = null, kecil = null, pola = [], simpan = new Map(), pantau = null; const asal = new WeakMap(), hasil = new WeakMap(), asalA = new WeakMap();
export const tak = window.__uji ? new Set() : null; // teks yang belum ada di kamus, dipakai saat menguji
export const BAHASA = [['id', 'Indonesia'], ['en', 'English']];
export let bahasa = 'id';
const awal = () => { try { const v = localStorage.getItem(K); if (v) return v; if (localStorage.getItem('gowes-nusantara-v1')) return 'id'; } catch {} return /^(id|ms|jv|su|in)\b/i.test(navigator.language || 'id') ? 'id' : 'en'; };
const lari = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// angka: 1,5 km -> 1.5 km; Rp 20.000 -> Rp 20,000; pukul 7.06 -> 7:06
const angka = (s) => s.replace(/(Rp\s?-?)(\d[\d.]*)|(\d),(?=\d)/g, (m, r, n, d) => (r ? r + n.replace(/\./g, ',') : d + '.')).replace(/^\d{1,2}\.\d\d$/, (m) => m.replace('.', ':'));
function terjemah(s) {
  const k = kamus.get(s); if (k !== undefined) return k; const kt = kamus.get(s + '.'); if (kt) return kt.replace(/\.$/, ''); if (s.endsWith('.')) { const ks = kamus.get(s.slice(0, -1)); if (ks) return ks + '.'; } if (!/[a-z]{2}/i.test(s)) return angka(s); if (s === s.toLowerCase()) { const q = kecil.get(s); if (q) return q.toLowerCase(); }
  for (const [r, t] of pola) { const m = r.exec(s); if (m) return t.replace(/\{(\d)\}|\$(\d)|%(\d)/g, (_, a, b, c) => (a ? T(m[+a]) : c ? m[+c] : angka(m[+b] ?? ''))); }
  tak?.add(s); return angka(s);
}
export function T(s) { if (!kamus || typeof s !== 'string' || !s) return s; let v = simpan.get(s); if (v !== undefined) return v; const a = s.match(/^\s*/)[0], i = s.trim(); v = i ? a + terjemah(i) + s.slice(a.length + i.length) : s; if (simpan.size > 4000) simpan.clear(); simpan.set(s, v); return v; }
const lewat = (e) => e?.closest?.('[data-asli],script,style,canvas,textarea');
function teks(n) { const s = n.nodeValue; if (hasil.get(n) === s) return; if (lewat(n.parentElement)) return; const v = T(s); asal.set(n, s); hasil.set(n, v); if (v !== s) n.nodeValue = v; }
function atribut(e) { for (const a of AT) { const s = e.getAttribute(a); if (!s) continue; let o = asalA.get(e); if (!o) asalA.set(e, (o = {})); if (o[a]?.[1] === s) continue; const v = T(s); o[a] = [s, v]; if (v !== s) e.setAttribute(a, v); } }
function telusur(n) { if (n.nodeType === 3) return teks(n); if (n.nodeType !== 1 || lewat(n)) return; atribut(n); for (const e of n.querySelectorAll('[placeholder],[aria-label],[alt]')) if (!lewat(e)) atribut(e); const w = document.createTreeWalker(n, 4); for (let t; (t = w.nextNode()); ) teks(t); }
function balik(n) { const w = document.createTreeWalker(n, 4); for (let t; (t = w.nextNode()); ) if (hasil.get(t) === t.nodeValue && asal.has(t)) { t.nodeValue = asal.get(t); hasil.delete(t); } for (const e of n.querySelectorAll('[placeholder],[aria-label],[alt]')) { const o = asalA.get(e); if (o) for (const a in o) if (e.getAttribute(a) === o[a][1]) e.setAttribute(a, o[a][0]); asalA.delete(e); } }
export async function pakaiBahasa(b, catat = true) {
  if (!BAHASA.some(([i]) => i === b)) b = 'id'; if (catat) try { localStorage.setItem(K, b); } catch {} pantau?.disconnect(); pantau = null; if (kamus) { balik(document.body); kamus = null; simpan.clear(); } bahasa = b; document.documentElement.lang = b; if (b === 'id') return;
  const m = await import('./en.js'); kamus = new Map(); kecil = new Map(); pola = []; for (const L of m.default.split('\n')) { const i = L.indexOf('|'); if (i < 1) continue; const a = L.slice(0, i).trim(), t = L.slice(i + 1).trim(); if (a.includes('*')) pola.push([new RegExp('^' + a.split('*').map(lari).join('(.+?)') + '$'), t, a.replace(/\*/g, '').length]); else { kamus.set(a, t); kecil.set(a.toLowerCase(), t); } } pola.sort((x, y) => y[2] - x[2]); simpan.clear(); telusur(document.body);
  pantau = new MutationObserver((L) => { for (const m of L) { if (m.type === 'characterData') teks(m.target); else if (m.type === 'attributes') { if (!lewat(m.target)) atribut(m.target); } else for (const n of m.addedNodes) telusur(n); } }); pantau.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
}
export const mulaiBahasa = () => pakaiBahasa(awal(), false);
