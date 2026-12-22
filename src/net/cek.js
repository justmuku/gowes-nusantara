// Pemeriksaan sambungan main bareng (buka dengan ?cekserver): dua pemain bayangan bertukar pesan lewat tiap server publik.
import { Ruang, HURUFSERVER } from './ruang.js';
const tunggu = (f, ms) => new Promise((ok, no) => { const t0 = Date.now(), t = setInterval(() => { if (f()) { clearInterval(t); ok(Date.now() - t0); } else if (Date.now() - t0 > ms) { clearInterval(t); no(new Error('waktu habis')); } }, 20); });
export async function cek() {
  document.body.innerHTML = '<div class="plang" style="margin:auto;margin-top:10vh;background:var(--hijau)"><b>Cek server</b><ol id="cekL" style="padding-left:22px;font-size:20px;display:grid;gap:8px"></ol></div>'; const L = document.getElementById('cekL'), tulis = (n, t) => { const e = document.createElement('li'); e.textContent = `Server ${n}: ${t}`; L.append(e); return e; };
  { const e = tulis('umum 443', 'menyambung…'); await new Promise((ok) => { const w = new WebSocket('wss://ws.postman-echo.com/raw'), t = setTimeout(() => { e.textContent = 'WebSocket umum: waktu habis'; ok(); }, 7000); w.onopen = () => { e.textContent = 'WebSocket umum: baik'; clearTimeout(t); w.close(); ok(); }; w.onclose = (q) => { if (!/baik/.test(e.textContent)) e.textContent = 'WebSocket umum: gagal, kode ' + q.code; clearTimeout(t); ok(); }; }); }
  for (const h of HURUFSERVER) {
    const e = tulis(h, 'menyambung…'); let a, b; try {
      const dapat = [], t0 = Date.now(); a = new Ruang(() => ({ n: 'Uji A' }), { pesan: (j, d) => dapat.push(['a', j, d]) }); await a.buat(h); const t1 = Date.now(); b = new Ruang(() => ({ n: 'Uji B' }), { pesan: (j, d) => dapat.push(['b', j, d]) }); await b.gabung(a.kode); const t2 = Date.now(); await tunggu(() => a.orang.size && b.orang.size, 5000);
      const p = []; for (let i = 0; i < 12; i++) { const s = performance.now(); b.kirim('uji', { i, isi: 'x'.repeat(150) }); await tunggu(() => dapat.some((q) => q[0] === 'a' && q[1] === 'uji' && q[2].i === i), 4000); p.push(performance.now() - s); } p.sort((x, y) => x - y); await tunggu(() => b.rtt, 9000); e.textContent = `Server ${h}: menguji laju gerak…`; const N = 50, jd = []; let nt = 0; a.kb.pesan = b.kb.pesan = (j, d) => { if (j === 'laju') { nt++; jd.push(Date.now() - d.w); } }; for (let i = 0; i < N; i++) { const m = { w: Date.now(), isi: '1'.repeat(110) }; a.kirim('laju', m); b.kirim('laju', m); await new Promise((ok) => setTimeout(ok, 120)); } await new Promise((ok) => setTimeout(ok, 1500)); jd.sort((x, y) => x - y);
      e.textContent = `Server ${h}: baik. Buat ruang ${t1 - t0} ms, gabung ${t2 - t1} ms, pesan ${Math.round(p[6])} ms (paling lama ${Math.round(p[11])} ms), selisih jam ${Math.round(b.geser)} ms. Gerak: ${nt} dari ${N * 2} sampai, tengah ${jd[jd.length >> 1]} ms, terburuk ${jd[jd.length - 1]} ms.`;
    } catch (x) { e.textContent = `Server ${h}: gagal (${x.message})`; } a?.keluar(true); b?.keluar(true);
  }
  tulis('semua', 'selesai dicek.');
}
