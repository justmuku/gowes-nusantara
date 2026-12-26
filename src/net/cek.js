// Pemeriksaan sambungan main bareng (buka dengan ?cekserver): 25 pemain bayangan berkumpul di server utama, lalu dua pemain bertukar pesan lewat tiap server cadangan.
import { Ruang, HURUFSERVER } from './ruang.js';
import { ALAMAT, MAKS_UMUM } from './awan.js';
import { titipkan, ambilTitipan, keadaanTitipan, lewatMana } from '../core/titip.js';
const tunggu = (f, ms) => new Promise((ok, no) => { const t0 = Date.now(), t = setInterval(() => { if (f()) { clearInterval(t); ok(Date.now() - t0); } else if (Date.now() - t0 > ms) { clearInterval(t); no(new Error('waktu habis')); } }, 20); });
export async function cek() {
  document.body.innerHTML = '<div class="plang" style="margin:auto;margin-top:10vh;background:var(--hijau)"><b>Cek server</b><ol id="cekL" style="padding-left:22px;font-size:20px;display:grid;gap:8px"></ol></div>'; const L = document.getElementById('cekL'), tulis = (n, t) => { const e = document.createElement('li'); e.textContent = `Server ${n}: ${t}`; L.append(e); return e; };
  { const e = tulis('umum 443', 'menyambung…'); await new Promise((ok) => { const w = new WebSocket('wss://ws.postman-echo.com/raw'), t = setTimeout(() => { e.textContent = 'WebSocket umum: waktu habis'; ok(); }, 7000); w.onopen = () => { e.textContent = 'WebSocket umum: baik'; clearTimeout(t); w.close(); ok(); }; w.onclose = (q) => { if (!/baik/.test(e.textContent)) e.textContent = 'WebSocket umum: gagal, kode ' + q.code; clearTimeout(t); ok(); }; }); }
  await kode(tulis('kode pindah', 'menguji…'));
  await utama(tulis('utama', 'menyambung…')).catch(() => {});
  for (const h of HURUFSERVER) {
    const e = tulis(h, 'menyambung…'); let a, b; try {
      const dapat = [], t0 = Date.now(); a = new Ruang(() => ({ n: 'Uji A' }), { pesan: (j, d) => dapat.push(['a', j, d]) }); await a.buat(h); const t1 = Date.now(); b = new Ruang(() => ({ n: 'Uji B' }), { pesan: (j, d) => dapat.push(['b', j, d]) }); await b.gabung(a.kode); const t2 = Date.now(); await tunggu(() => a.orang.size && b.orang.size, 5000);
      const p = []; for (let i = 0; i < 12; i++) { const s = performance.now(); b.kirim('uji', { i, isi: 'x'.repeat(150) }); await tunggu(() => dapat.some((q) => q[0] === 'a' && q[1] === 'uji' && q[2].i === i), 4000); p.push(performance.now() - s); } p.sort((x, y) => x - y); await tunggu(() => b.rtt, 9000); e.textContent = `Server ${h}: menguji laju gerak…`; const N = 50, jd = []; let nt = 0; a.kb.pesan = b.kb.pesan = (j, d) => { if (j === 'laju') { nt++; jd.push(Date.now() - d.w); } }; for (let i = 0; i < N; i++) { const m = { w: Date.now(), isi: '1'.repeat(110) }; a.kirim('laju', m); b.kirim('laju', m); await new Promise((ok) => setTimeout(ok, 120)); } await new Promise((ok) => setTimeout(ok, 1500)); jd.sort((x, y) => x - y);
      e.textContent = `Server ${h}: baik. Buat ruang ${t1 - t0} ms, gabung ${t2 - t1} ms, pesan ${Math.round(p[6])} ms (paling lama ${Math.round(p[11])} ms), selisih jam ${Math.round(b.geser)} ms. Gerak: ${nt} dari ${N * 2} sampai, tengah ${jd[jd.length >> 1]} ms, terburuk ${jd[jd.length - 1]} ms.`;
    } catch (x) { e.textContent = `Server ${h}: gagal (${x.message})`; } a?.keluar(true); b?.keluar(true);
  }
  tulis('semua', 'selesai dicek.');
}
// kode pindah: titip isi acak, ambil lagi, bandingkan, lalu pastikan kodenya tidak bisa dipakai dua kali
async function kode(e) {
  try {
    const isi = JSON.stringify({ uji: Array.from(crypto.getRandomValues(new Uint8Array(20000))) }), t0 = Date.now(), q = await titipkan(isi), t1 = Date.now(), k1 = await keadaanTitipan(q), sama = (await ambilTitipan(q.kode)) === isi, t2 = Date.now(), k2 = await keadaanTitipan(q); let dua = 'bisa dipakai lagi'; try { await ambilTitipan(q.kode); } catch (x) { dua = x.message; }
    e.textContent = `Kode pindah: ${sama && k1 === 'ada' && k2 === 'diambil' && /sudah dipakai/.test(dua) ? 'baik' : 'SALAH'}, ${lewatMana()}. Titip ${t1 - t0} ms, ambil ${t2 - t1} ms, isi ${sama ? 'sama' : 'beda'}, keadaan ${k1} lalu ${k2}. Dipakai lagi: ${dua}`;
  } catch (x) { e.textContent = 'Kode pindah: gagal (' + x.message + ')'; }
}
// server utama: semua pemain bayangan mengirim posisi tiga kali sedetik di tempat yang sama, keadaan paling berat yang bisa terjadi
async function utama(e) {
  const k = 'RUJI' + Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join(''), B = [], J = []; let terima = 0, byt = 0; const t0 = Date.now();
  for (let i = 0; i < MAKS_UMUM; i++) { const b = { d: 0 }, ws = (b.ws = new WebSocket(`${ALAMAT}/main?ke=${k}`)); B.push(b); ws.onmessage = (m) => { if (m.data === 'q') return; terima++; byt += m.data.length; const [, L] = JSON.parse(m.data); for (const [j, q] of L) { if (j === 'kamu') { b.r = q.r; ws.send(JSON.stringify([['hai', { n: 'Uji ' + i, lv: 1, isi: 'x'.repeat(900) }]])); } else if (j === 'daftar') b.siap = 1; else if (j === 's') { b.d++; J.push(Date.now() - q.a[0]); } } }; ws.onclose = () => { b.tutup = 1; }; }
  try { await tunggu(() => B.every((b) => b.siap || b.tutup), 15000); } catch { /* ditulis di bawah */ } const n = B.filter((b) => b.siap && b.r === k).length, t1 = Date.now(); if (!n) { e.textContent = 'Server utama: gagal tersambung'; return; }
  e.textContent = `Server utama: ${n} dari ${MAKS_UMUM} pemain masuk, menguji laju gerak…`; terima = byt = 0; J.length = 0; for (const b of B) b.d = 0; const N = 36; for (let s = 0; s < N; s++) { B.forEach((b, i) => setTimeout(() => { if (b.ws.readyState === 1) b.ws.send(JSON.stringify([['s', { a: [Date.now(), i, 0, s, 0.123, 5.21, 0.02, 0.01, 0, 82, 0.1, 0.02, 0.55, 1, 0, -1], w: 0 }]])); }, i * 13)); await new Promise((ok) => setTimeout(ok, 333)); }
  await new Promise((ok) => setTimeout(ok, 2000)); J.sort((x, y) => x - y); const harap = n * (n - 1) * N; e.textContent = `Server utama: baik. ${n} dari ${MAKS_UMUM} pemain masuk dalam ${t1 - t0} ms. Gerak: ${J.length} dari ${harap} sampai, tengah ${J[J.length >> 1]} ms, 99% di bawah ${J[Math.floor(J.length * 0.99)]} ms, terburuk ${J[J.length - 1]} ms. Tiap pemain menerima ${(byt / n / (N / 3) / 1024).toFixed(1)} KB per detik.`; for (const b of B) b.ws.close();
}
