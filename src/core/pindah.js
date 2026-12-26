// Memindahkan simpanan antar perangkat lewat satu berkas .json. Isi berkas dari luar diperiksa dan disaring dulu sebelum dipakai.
import { BIKES } from '../bike/catalog.js';
import { lengkapi } from './save.js';
import { semuaFoto, simpanFoto } from '../game/kamera.js';
const TANDA = 'gowes-nusantara', app = window.AndroidBridge;
const JPG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, sidik = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
// hanya angka, teks pendek tanpa tanda kurung siku/kutip, dan susunan yang wajar yang boleh lewat
function saring(v, d = 0) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'boolean' || v === null) return v; if (typeof v === 'string') return v.replace(/[<>"'`&\u0000-\u001f]/g, '').slice(0, 120); if (d > 7) return null;
  if (Array.isArray(v)) return v.slice(0, 400).map((q) => saring(q, d + 1)); if (typeof v === 'object') { const o = {}; for (const [k, q] of Object.entries(v).slice(0, 400)) if (/^[\w:.\- ]{1,60}$/.test(k) && k !== '__proto__' && k !== 'constructor') o[k] = saring(q, d + 1); return o; } return null;
}
const kecilkan = (src) => new Promise((ok) => { const e = new Image(); e.onload = () => { const s = Math.min(1, 1280 / Math.max(e.width, e.height)), c = document.createElement('canvas'); c.width = Math.round(e.width * s); c.height = Math.round(e.height * s); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.8)); }; e.onerror = () => ok(null); e.src = src; });
export async function buatEkspor(S, denganFoto) {
  const s = JSON.parse(JSON.stringify(S)), isi = JSON.stringify(s), o = { berkas: TANDA, format: 1, dibuat: Date.now(), versi: app?.versi?.() || 'web', sidik: sidik(isi), s }; if (denganFoto) { o.foto = []; for (const f of await semuaFoto()) { const d = await kecilkan(f.d); if (d) o.foto.push({ id: f.id, d, k: f.k, t: f.t }); } } return JSON.stringify(o);
}
export const namaBerkas = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `gowes-nusantara-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`; };
// 'ok' | 'batal' | 'gagal' | 'besar'
export function simpanBerkas(nama, isi) {
  if (app?.eksporBerkas) return new Promise((ok) => { window.__onEkspor = (h) => { window.__onEkspor = null; ok(h); }; app.eksporBerkas(nama, isi); }); if (app) return Promise.resolve('lama');
  try { const u = URL.createObjectURL(new Blob([isi], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); return Promise.resolve('ok'); } catch { return Promise.resolve('gagal'); }
}
// isi berkas, atau null kalau batal
export function pilihBerkas() {
  if (app?.imporBerkas) return new Promise((ok, no) => { window.__onImpor = (h) => { window.__onImpor = null; h === 'ok' ? ok(app.ambilImpor()) : h === 'batal' ? ok(null) : no(new Error(h === 'besar' ? 'Berkasnya terlalu besar.' : 'Berkasnya tidak bisa dibuka.')); }; app.imporBerkas(); }); if (app) return Promise.reject(new Error('Perbarui APK dulu untuk memakai fitur ini.'));
  return new Promise((ok, no) => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain'; i.style.display = 'none'; document.body.append(i); const bersih = () => i.remove(); i.addEventListener('cancel', () => { bersih(); ok(null); }); i.addEventListener('change', async () => { const f = i.files[0]; bersih(); if (!f) return ok(null); if (f.size > 24e6) return no(new Error('Berkasnya terlalu besar.')); try { ok(await f.text()); } catch { no(new Error('Berkasnya tidak bisa dibuka.')); } }); i.click(); });
}
export function bacaImpor(teks) {
  let o; try { o = JSON.parse(teks); } catch { throw new Error('Ini bukan berkas simpanan Gowes Nusantara.'); } if (o?.berkas !== TANDA || !o.s || typeof o.s !== 'object') throw new Error('Ini bukan berkas simpanan Gowes Nusantara.'); if (o.format > 1) throw new Error('Berkas ini dari versi yang lebih baru. Perbarui gamenya dulu.');
  if (o.sidik && sidik(JSON.stringify(o.s)) !== o.sidik) throw new Error('Isi berkasnya rusak atau pernah diubah.'); const m = {}; for (const k of Object.keys(o.s).slice(0, 300)) if (/^[a-z]\w{0,23}$/i.test(k) && k !== 'constructor') m[k] = saring(o.s[k]); m.v = 1; // semua data ikut, juga dari fitur baru
  if (Array.isArray(o.s.lemari)) m.lemari = o.s.lemari.slice(0, 6).map((q) => (q?.g && typeof q.g === 'object' ? { g: saring(q.g), f: JPG.test(q.f) && q.f.length < 40000 ? q.f : '' } : null)); else delete m.lemari; if (!Array.isArray(m.sepeda)) throw new Error('Isi berkasnya rusak atau pernah diubah.');
  const akt = m.sepeda[m.aktif | 0]; m.sepeda = m.sepeda.filter((b) => b && BIKES[b.id] && b.part && b.warna); if (!m.sepeda.length) throw new Error('Isi berkasnya rusak atau pernah diubah.'); m.aktif = Math.max(0, m.sepeda.indexOf(akt)); for (const b of m.sepeda) { b.milik ||= {}; b.aks ||= {}; for (const k in b.warna) if (!/^#[0-9a-f]{6}$/i.test(b.warna[k])) b.warna[k] = '#888888'; }
  for (const k of ['uang', 'xp', 'lv', 'jam', 'energi']) if (typeof m[k] !== 'number') delete m[k]; if (m.uang < 0) m.uang = 0; if (m.lv) m.lv = Math.min(99, Math.max(1, m.lv | 0)); if (m.pos && ![m.pos.x, m.pos.z].every((v) => typeof v === 'number')) m.pos = null; for (const k of ['stat', 'set', 'gaya', 'punya', 'nemu', 'balap', 'rumah']) if (m[k] && (typeof m[k] !== 'object' || Array.isArray(m[k]))) delete m[k];
  const f = Array.isArray(o.foto) ? o.foto.filter((q) => Number.isFinite(q?.id) && JPG.test(q.d) && JPG.test(q.k)).slice(0, 30).map((q) => ({ id: q.id, d: q.d, k: q.k, t: saring(String(q.t || '')) })) : []; return { s: lengkapi(m), foto: f, dibuat: Number(o.dibuat) || Date.now() };
}
export async function pasangFoto(F) { const ada = new Set((await semuaFoto()).map((f) => f.id)); for (const f of F) if (!ada.has(f.id)) await simpanFoto(f); }
