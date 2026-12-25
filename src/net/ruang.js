// Ruang main bareng lewat server MQTT publik. Isi pesan dienkripsi dengan kunci dari kode ruang; huruf pertama kode menunjuk servernya.
import { Mqtt } from './mqtt.js';
import { INI } from '../world/daerah.js';
const uji = new URLSearchParams(location.search).get('mq');
const SERVER = uji ? { A: uji } : { A: 'wss://broker.emqx.io:8084/mqtt', B: 'wss://broker.hivemq.com:8884/mqtt', C: 'wss://test.mosquitto.org:8081/mqtt', D: 'wss://mqtt.eclipseprojects.io/mqtt', E: 'wss://public:public@public.cloud.shiftr.io/mqtt' };
export const HURUFSERVER = Object.keys(SERVER);
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => HURUF[v % HURUF.length]).join('');
const E = new TextEncoder(), D = new TextDecoder(), hex = (b) => Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, '0')).join('');
// isi satu ruang, berkode maupun umum. Lebih dari ini lalu lintas pesannya terlalu ramai untuk server gratis
export const MAKS = 10, rapikan = (k) => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, 'Q').replace(/[I1L]/g, 'J').slice(0, 6);
// ---- main online: bertemu pemain acak ----
// Tidak ada daftar ruang yang disimpan. Yang mencari bertanya di satu topik bersama; ruang umum yang masih punya tempat menjawab langsung ke penanya.
// tiap peta punya topiknya sendiri
const LOBI = 'gowesnusantara/umum1/' + (INI.no ? `w${INI.no}/` : ''), jeda = (t) => new Promise((ok) => setTimeout(ok, t));
const bacaLobi = (d, h, bukan) => { try { const q = JSON.parse(D.decode(d)); return typeof q.k === 'string' && q.k.length === 6 && rapikan(q.k) === q.k && (!h || q.k[0] === h) && q.k !== bukan && Number.isInteger(q.n) && q.n > 0 && q.n < MAKS ? { k: q.k, n: q.n, s: +q.s || 9e15 } : null; } catch { return null; } };
const urutLobi = (L) => [...new Map(L.map((q) => [q.k, q])).values()].sort((a, b) => b.n - a.n || a.s - b.s);
// semua pemain memakai server pertama yang bisa dijangkau dengan urutan yang sama, supaya bertemu di tempat yang sama
export async function cariUmum() {
  for (const h of SERVER.E ? ['E', 'A', 'B'] : ['A']) { const id = acak(8), L = []; const c = new Mqtt(SERVER[h], { id: 'gnl' + id, pesan: (t, d) => { const q = t === LOBI + 'j/' + id && bacaLobi(d, h); if (q) L.push(q); } }); try { await c.sambung(h === 'E' ? 4500 : 6000); } catch { continue; } c.langgan(LOBI + 'j/' + id); await jeda(80); c.kirim(LOBI + 'cari', E.encode(JSON.stringify({ i: id }))); await jeda(1500); c.akhiri(); return { h, L: urutLobi(L) }; }
  throw new Error('Tidak bisa menghubungi server. Cek internetmu.');
}
// kabar: { orang(id, o), pergi(id, nama), pesan(jenis, isi, id), putus(), sambung(), tutup(alasan) }
export class Ruang {
  constructor(aku, kabar) { this.aku = aku; this.kb = kabar; this.id = acak(6); this.orang = new Map(); this.nyala = false; this.host = null; this.geser = 0; this.rtt = 0; }
  get akuHost() { return this.host === this.id; }
  waktu() { return Date.now() + this.geser; } // jam host
  async kunci(kode) { const b = await crypto.subtle.importKey('raw', E.encode('gowes:' + kode), 'PBKDF2', false, ['deriveBits', 'deriveKey']), s = E.encode('gowes-nusantara-bareng-1'), o = { name: 'PBKDF2', hash: 'SHA-256', iterations: 60000 }; this.k = await crypto.subtle.deriveKey({ ...o, salt: s }, b, { name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt']); this.akar = 'gowesnusantara/' + hex(await crypto.subtle.deriveBits({ ...o, salt: E.encode('topik-1') }, b, 96)); }
  async buka(h) { const c = new Mqtt(SERVER[h], { id: 'gn' + this.id + acak(4), wasiat: this.akar ? [this.akar + '/w/' + this.id, new Uint8Array([1])] : null, pesan: (t, d) => this.terima(t, d), putus: () => this.terputus() }); await c.sambung(); return c; }
  // server di port web biasa (443) didahulukan karena bisa ditembus dari hampir semua jaringan; kalau tidak menjawab, pakai yang paling cepat
  async buat(paksa, kode) {
    const coba = async (k, ms) => { const c = new Mqtt(SERVER[k], { id: 'gnc' + acak(8) }); await c.sambung(ms); c.akhiri(); return k; }, U = SERVER.E ? 'E' : 'A';
    const h = paksa || await coba(U, 3500).catch(() => Promise.any(Object.keys(SERVER).map((k) => coba(k, 8000)))).catch(() => { throw new Error('Tidak bisa menghubungi server. Cek internetmu.'); });
    this.kode = kode || h + acak(5); this.host = this.id; await this.kunci(this.kode); await this.masuk(h); return this.kode;
  }
  async gabung(kode, batas = 8000) {
    kode = rapikan(kode); if (kode.length < 6 || !SERVER[kode[0]]) throw new Error('Kode ruang belum benar.'); this.kode = kode; await this.kunci(kode); try { await this.masuk(kode[0]); } catch { throw new Error('Tidak bisa menghubungi server. Cek internetmu.'); }
    await new Promise((ok, no) => { const t0 = Date.now(), t = setInterval(() => { if (this.penuh) { clearInterval(t); this.keluar(true); no(new Error(`Ruang sudah penuh (${MAKS} orang).`)); } else if (this.host && this.orang.size) { clearInterval(t); ok(); } else if (Date.now() - t0 > batas) { clearInterval(t); this.keluar(true); no(new Error('Ruang tidak ditemukan. Pastikan host masih membuka gamenya.')); } }, 120); }); return kode;
  }
  async masuk(h) { this.h = h; this.c = await this.buka(h); this.c.langgan(this.akar + '/#'); this.nyala = true; this.jaga(); this.salam(1); clearInterval(this.jt); this.jt = setInterval(() => this.denyut(), 1000); }
  terputus() { if (!this.nyala) return; this.kb.putus?.(); let n = 0; const lagi = async () => { if (!this.nyala) return; try { this.c = await this.buka(this.h); this.c.langgan(this.akar + '/#'); this.jaga(); this.salam(1); for (const o of this.orang.values()) o.t = Date.now(); this.kb.sambung?.(); } catch { setTimeout(lagi, Math.min(8000, 1000 * 2 ** n++)); } }; setTimeout(lagi, 600); }
  // ruang umum: host mendengarkan pertanyaan pencari dan menjawab selama masih ada tempat
  jaga() { if (this.umum) this.c?.langgan(LOBI + 'cari', LOBI + 'j/' + this.id + 'GN'); }
  lobi(topik, d) { if (topik === LOBI + 'j/' + this.id + 'GN') { const q = bacaLobi(d, this.h, this.kode); if (q) this.jwb?.push(q); return; } if (!this.akuHost || this.orang.size + 1 >= MAKS || !this.kode) return; let i; try { i = JSON.parse(D.decode(d)).i; } catch { return; } if (typeof i !== 'string' || !/^[A-Z0-9]{8}$/.test(i) || i === this.id + 'GN') return; const kini = Date.now(); if (kini - (this.lbT || 0) > 1000) { this.lbT = kini; this.lbN = 0; } if (++this.lbN > 25) return; setTimeout(() => { if (this.nyala && this.orang.size + 1 < MAKS) this.c?.kirim(LOBI + 'j/' + i, E.encode(JSON.stringify({ k: this.kode, n: this.orang.size + 1, s: this.sejak }))); }, Math.random() * 250); }
  async cariLain() { this.jwb = []; this.c?.kirim(LOBI + 'cari', E.encode(JSON.stringify({ i: this.id + 'GN' }))); await jeda(1500); const L = urutLobi(this.jwb || []); this.jwb = null; return L; }
  // tanya = minta yang lain ikut memperkenalkan diri
  salam(tanya) { this.kirim('hai', { ...this.aku(), t: tanya ? 1 : 0, h: this.akuHost ? 1 : 0, u: this.umum ? 1 : 0, sj: this.sejak ||= Date.now() }); }
  denyut() { const kini = Date.now(); if (!this.c?.siap) { if (kini - (this.dn || kini) > 5000) for (const o of this.orang.values()) o.t += 1000; return; } if (this.dn && kini - this.dn > 6000) for (const o of this.orang.values()) o.t = kini; this.dn = kini; for (const [id, o] of this.orang) if (kini - o.t > 14000) this.lepas(id); if (kini - (this.th || 0) > 5000) { this.th = kini; this.kirim('dny', {}); if (!this.akuHost && this.host) this.kirim('jam?', { a: Date.now() }, this.host); } }
  lepas(id) { const o = this.orang.get(id); if (!o) return; this.orang.delete(id); this.kb.pergi?.(id, o); if (this.host === id) { const L = [[this.sejak, this.id], ...[...this.orang].map(([i, q]) => [q.sj || 9e15, i])].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)); this.host = L[0][1]; this.geser = 0; this.kb.hostBaru?.(this.host); } }
  async kirim(j, isi, ke) { if (!this.k || !this.c?.siap) return; const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.k, E.encode(JSON.stringify([this.id, j, isi, ke || 0]))), o = new Uint8Array(12 + c.byteLength); o.set(iv); o.set(new Uint8Array(c), 12); this.c?.kirim(this.akar + '/m', o); }
  async terima(topik, d) {
    if (this.umum && topik.startsWith(LOBI)) return this.lobi(topik, d); if (topik.startsWith(this.akar + '/w/')) return this.lepas(topik.slice(-6)); if (topik !== this.akar + '/m' || d.length < 29 || d.length > 6000) return; let q; try { q = JSON.parse(D.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12) }, this.k, d.subarray(12)))); } catch { return; }
    const [id, j, isi, ke] = q; if (typeof id !== 'string' || id === this.id || typeof j !== 'string' || (ke && ke !== this.id) || !isi || typeof isi !== 'object') return; const o = this.orang.get(id); if (o) o.t = Date.now();
    if (j === 'penuh') { this.penuh = 1; return; } if (j === 'hai') { if (!o && this.orang.size >= MAKS - 1) { if (this.akuHost) this.kirim('penuh', {}, id); return; } const b = !o, n = { ...(o || {}), ...isi, t: Date.now(), id }; this.orang.set(id, n); if (isi.h) { if (this.akuHost && (isi.sj || 9e15) > this.sejak) this.salam(0); else this.host = id; if (isi.u && !this.umum) { this.umum = true; this.jaga(); } } this.kb.orang?.(id, n, b); if (isi.t) setTimeout(() => this.salam(0), 60 + Math.random() * 350); return; }
    if (!o) { if (Date.now() - (this.tk || 0) > 3000) { this.tk = Date.now(); this.kirim('kenal', {}, id); } return; } if (j === 'kenal') return this.salam(0); if (j === 'dah') return this.lepas(id); if (j === 'dny') return;
    if (j === 'jam?') return this.kirim('jam', { a: isi.a, b: Date.now() }, id); if (j === 'jam') { const r = Date.now() - isi.a; if (r >= 0 && r < 5000 && id === this.host) { const g = isi.b + r / 2 - Date.now(); if (!this.rtt || r < this.rtt * 1.3) this.geser = this.rtt ? this.geser * 0.6 + g * 0.4 : g; this.rtt = this.rtt ? Math.min(r, this.rtt * 1.08) : r; o.ping = Math.round(r); } return; }
    if (j === 'usir') { if (id === this.host && !this.umum) { this.keluar(true); this.kb.tutup?.('Kamu dikeluarkan dari ruang oleh host.'); } return; } this.kb.pesan?.(j, isi, id, o);
  }
  keluar(diam) { if (!this.nyala && !this.c) return; this.nyala = false; clearInterval(this.jt); if (!diam) this.kirim('dah', {}); const c = this.c; setTimeout(() => c?.akhiri(), 250); for (const [id, o] of [...this.orang]) { this.orang.delete(id); this.kb.pergi?.(id, o, 1); } }
}
