// Ruang main online lewat server sendiri (server/online): satu ruang sampai 25 orang, dan ruang baru terbuka sendiri kalau semua penuh.
// Bentuknya sama dengan Ruang di ruang.js, jadi bagian permainan tidak perlu tahu server mana yang dipakai.
// Pesan ditumpuk sebentar lalu dikirim dalam satu bungkus, karena jatah server dihitung per bungkus yang masuk.
export const ALAMAT = new URLSearchParams(location.search).get('awan') || 'wss://online.gowes-nusantara.workers.dev';
const TUNGGU = { adl: 15, npc: 260, skor: 2200, dunia: 2200, dny: 2200 };
export const MAKS_UMUM = 25;
// kabar: sama dengan Ruang, ditambah pindah() = server menyarankan pindah karena sendirian, gagal() = server tidak bisa dihubungi lagi
export class Awan {
  constructor(aku, kabar, peta) { this.aku = aku; this.kb = kabar; this.peta = peta || 'samudra'; this.umum = true; this.awan = true; this.orang = new Map(); this.nyala = false; this.host = null; this.geser = 0; this.rtt = 0; this.id = ''; this.kode = ''; this.K = []; this.sejak = Date.now(); }
  get akuHost() { return !!this.id && this.host === this.id; }
  waktu() { return Date.now() + this.geser; } // jam server
  // bukan = ruang yang tidak mau dimasuki, lagi = sambung ulang ke ruang dan tanda pengenal yang sama
  buka(bukan, lagi, batas) {
    return new Promise((ok, no) => {
      const q = new URLSearchParams({ d: this.peta }); if (bukan?.length) q.set('bukan', bukan.join(',')); if (lagi && this.kode) { q.set('ke', this.kode); q.set('id', this.id); q.set('kc', this.kc); } let ws, beres = false; const gagal = (s) => { if (beres) return; beres = true; clearTimeout(t); try { ws?.close(); } catch { /* belum terbuka */ } no(new Error(s)); }, t = setTimeout(() => gagal('Waktu habis'), batas);
      try { ws = new WebSocket(`${ALAMAT}/main?${q}`); } catch { return gagal('Tidak tersambung'); } ws.onerror = () => gagal('Tidak tersambung'); ws.onclose = () => gagal('Terputus');
      ws.onmessage = (e) => { let A; try { A = JSON.parse(e.data); } catch { return; } for (const [j, i] of A[0] === '' ? A[1] : []) { if (j === 'kamu') { this.id = i.id; this.kc = i.kc; this.kode = i.r; this.sejak = i.sj; ws.send(JSON.stringify([['hai', this.aku()]])); } else if (j === 'daftar' && !beres) { beres = true; clearTimeout(t); this.pakai(ws); this.daftar(i, lagi); ok(this); } } };
    });
  }
  async masuk(bukan) { await this.buka(bukan, false, 7000); return this; }
  pakai(ws) {
    this.ws = ws; this.nyala = true; this.K = []; this.hd = Date.now(); this.dn = Date.now(); this.jn = 0; ws.onerror = null; ws.onclose = () => { if (this.ws === ws) this.terputus(); };
    ws.onmessage = (e) => { this.hd = Date.now(); if (e.data === 'q') return; let A; try { A = JSON.parse(e.data); } catch { return; } if (!Array.isArray(A?.[1])) return; for (const [j, i] of A[1]) if (typeof j === 'string' && i && typeof i === 'object') this.terima(A[0], j, i); };
    clearInterval(this.jt); this.jt = setInterval(() => this.denyut(), 5000); this.jam();
  }
  jam() { this.jn++; this.jl = Date.now(); this.kirim('jam?', { a: Date.now() }); }
  // 'p' dijawab otomatis oleh server tanpa memakai jatah. Selama sendirian, kabar sekali semenit cukup supaya ruangnya tetap tercatat
  denyut() {
    const t = Date.now(); if (this.ws?.readyState !== 1) return; if (t - (this.pt || 0) > 19000) { if (t - this.hd > 47000 && t - (this.pt || 0) < 40000) return this.terputus(); this.pt = t; try { this.ws.send('p'); } catch { /* sedang putus */ } }
    if (t - this.dn > 55000) this.kirim('dny', {}); if (t - this.jl > (this.jn < 3 ? 4000 : 90000)) this.jam();
  }
  daftar(q, lagi) {
    const ada = new Set(q.L.map((o) => o[0])); for (const [id, o] of [...this.orang]) if (!ada.has(id)) { this.orang.delete(id); this.kb.pergi?.(id, o, 1); }
    this.host = q.h || this.id; for (const [id, d, a] of q.L) { const o = { ...d, id, t: Date.now() }; this.orang.set(id, o); this.kb.orang?.(id, o, false); if (a) this.kb.pesan?.('s', a, id, o); } if (lagi) this.kb.sambung?.();
  }
  terima(dari, j, i) {
    if (dari === '') {
      if (j === 'masuk') { const b = !this.orang.has(i.id), o = { ...i.d, id: i.id, t: Date.now() }; this.orang.set(i.id, o); this.kb.orang?.(i.id, o, b); } else if (j === 'pergi') { const o = this.orang.get(i.id), h = this.host; this.orang.delete(i.id); if (i.h) this.host = i.h; if (o) this.kb.pergi?.(i.id, o); if (h !== this.host) this.kb.hostBaru?.(this.host); }
      else if (j === 'jam') { const r = Date.now() - i.a; if (r >= 0 && r < 5000) { const g = i.b + r / 2 - Date.now(); if (!this.rtt || r < this.rtt * 1.3) this.geser = this.rtt ? this.geser * 0.5 + g * 0.5 : g; this.rtt = this.rtt ? Math.min(r, this.rtt * 1.08) : r; } } else if (j === 'pindah') this.kb.pindah?.(); return;
    }
    const o = this.orang.get(dari); if (!o) return; o.t = Date.now(); if (j === 'hai') { const n = { ...o, ...i, id: dari }; this.orang.set(dari, n); this.kb.orang?.(dari, n, false); return; } this.kb.pesan?.(j, i, dari, o);
  }
  salam() { this.kirim('hai', this.aku()); }
  kirim(j, isi, ke) { if (this.ws?.readyState !== 1) return; if ((j === 's' || j === 'npc') && this.ws.bufferedAmount > 40000) return; if (j === 'npc' || j === 'skor' || j === 'dunia') this.K = this.K.filter((q) => q[0] !== j); this.K.push(ke ? [j, isi, ke] : [j, isi]); if (j === 's') return this.lepaskan(); const t = Date.now() + (TUNGGU[j] ?? 110); if (!this.kt || t < this.ks) { clearTimeout(this.kt); this.ks = t; this.kt = setTimeout(() => this.lepaskan(), t - Date.now()); } }
  lepaskan() { clearTimeout(this.kt); this.kt = 0; if (!this.K.length || this.ws?.readyState !== 1) return; const K = this.K; this.K = []; this.dn = Date.now(); try { this.ws.send(JSON.stringify(K)); } catch { /* sedang putus */ } }
  // putus di tengah jalan: coba masuk lagi ke tempat yang sama. Kalau HP daring tapi server tetap tidak menjawab, serahkan ke server cadangan
  terputus() {
    if (!this.nyala || this.ulang) return; this.ulang = 1; clearInterval(this.jt); const w = this.ws; this.ws = null; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch { /* sudah tutup */ } } this.kb.putus?.(); let n = 0;
    const lagi = async () => { if (!this.nyala) return; if (document.hidden) return document.addEventListener('visibilitychange', () => setTimeout(lagi, 200), { once: true }); try { await this.buka(this.jauhi, true, 6000); this.ulang = 0; if (!this.nyala) this.tutup(); } catch { if (!this.nyala) return; if (navigator.onLine !== false && ++n >= 3) { this.ulang = 0; return this.kb.gagal?.(); } setTimeout(lagi, Math.min(6000, 700 * 2 ** n)); } }; setTimeout(lagi, 500);
  }
  lepas() {}
  tutup() { const w = this.ws; this.ws = null; if (w) { w.onclose = w.onmessage = null; try { w.close(1000); } catch { /* sudah tutup */ } } }
  keluar() { if (!this.nyala && !this.ws) return; this.lepaskan(); this.nyala = false; clearInterval(this.jt); clearTimeout(this.kt); this.kt = 0; const w = this.ws; this.ws = null; if (w) { w.onclose = w.onmessage = null; setTimeout(() => { try { w.close(1000); } catch { /* sudah tutup */ } }, 60); } for (const [id, o] of [...this.orang]) { this.orang.delete(id); this.kb.pergi?.(id, o, 1); } }
}
