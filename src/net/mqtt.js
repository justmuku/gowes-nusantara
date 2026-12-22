// Klien MQTT 3.1.1 kecil di atas WebSocket: cukup untuk kirim/terima QoS 0, pesan wasiat, dan sambung ulang.
const E = new TextEncoder(), D = new TextDecoder(), str = (s) => { const b = typeof s === 'string' ? E.encode(s) : s, o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; };
const paket = (h, ...bag) => { let n = 0; for (const b of bag) n += b.length; const L = []; let q = n; do { let d = q % 128; q = Math.floor(q / 128); if (q) d |= 128; L.push(d); } while (q); const o = new Uint8Array(1 + L.length + n); o[0] = h; o.set(L, 1); let i = 1 + L.length; for (const b of bag) { o.set(b, i); i += b.length; } return o; };
export class Mqtt {
  constructor(url, o = {}) { const m = url.match(/^(wss?:\/\/)([^:@/]+):([^@/]+)@(.+)$/); this.url = m ? m[1] + m[4] : url; this.akun = m && [m[2], m[3]]; this.o = o; this.buf = new Uint8Array(0); this.siap = false; this.tutup = false; }
  sambung(ms = 9000) {
    return new Promise((ok, no) => {
      let beres = false; const gagal = (e) => { if (!beres) { beres = true; clearTimeout(t); try { this.ws?.close(); } catch {} no(e instanceof Error ? e : new Error('Tidak tersambung')); } }, t = setTimeout(() => gagal(new Error('Waktu habis')), ms); let ws; try { ws = this.ws = new WebSocket(this.url, ['mqtt']); } catch (e) { return gagal(e); } ws.binaryType = 'arraybuffer';
      ws.onopen = () => { const { id, wasiat } = this.o, fl = 2 | (wasiat ? 4 : 0) | (this.akun ? 0xc0 : 0), bag = [str('MQTT'), new Uint8Array([4, fl, 0, 25]), str(id)]; if (wasiat) bag.push(str(wasiat[0]), str(wasiat[1])); if (this.akun) bag.push(str(this.akun[0]), str(this.akun[1])); ws.send(paket(0x10, ...bag)); };
      ws.onmessage = (e) => { const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; for (let p; (p = this.ambil()); ) { const j = p[0] >> 4; if (j === 2) { if (p[1][1]) return gagal(new Error('Ditolak server')); this.siap = true; beres = true; clearTimeout(t); this.hidup = Date.now(); this.det = setInterval(() => { if (Date.now() - this.hidup > 45000) return this.putus(); this.kirimM(new Uint8Array([0xc0, 0])); }, 15000); ok(this); } else { this.hidup = Date.now(); if (j === 3) { const d = p[1], n = d[0] << 8 | d[1], q = p[0] >> 1 & 3, i = 2 + n + (q ? 2 : 0); this.o.pesan?.(D.decode(d.subarray(2, 2 + n)), d.slice(i)); } } } };
      ws.onerror = () => gagal(new Error('Tidak tersambung')); ws.onclose = () => { gagal(new Error('Terputus')); this.putus(); };
    });
  }
  ambil() { const b = this.buf; if (b.length < 2) return null; let n = 0, m = 1, i = 1, d; do { if (i >= b.length) return null; d = b[i++]; n += (d & 127) * m; m *= 128; } while (d & 128); if (b.length < i + n) return null; const p = [b[0], b.slice(i, i + n)]; this.buf = b.slice(i + n); return p; }
  kirimM(p) { if (this.ws?.readyState === 1) this.ws.send(p); }
  langgan(...topik) { this.kirimM(paket(0x82, new Uint8Array([0, 1]), ...topik.flatMap((t) => [str(t), new Uint8Array([0])]))); }
  kirim(topik, isi) { if (this.ws?.bufferedAmount > 40000) return false; this.kirimM(paket(0x30, str(topik), isi)); return true; }
  putus() { clearInterval(this.det); const s = this.siap; this.siap = false; try { this.ws.onclose = this.ws.onmessage = null; this.ws.close(); } catch {} if (s && !this.tutup) this.o.putus?.(); }
  akhiri() { this.tutup = true; this.kirimM(new Uint8Array([0xe0, 0])); clearInterval(this.det); this.siap = false; const w = this.ws; if (w) { w.onclose = w.onmessage = null; setTimeout(() => { try { w.close(); } catch {} }, 150); } }
}
