// Penunjuk kelancaran: rata-rata bingkai per detik, titik terendah 15 detik terakhir, dan lama hitungan JS per bingkai
// (kalau FPS rendah padahal hitungannya singkat, yang berat adalah gambarnya).
const NM = { hemat: 'Sangat rendah', rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi', ultra: 'Ultra' };
export class Fps {
  constructor(G) { this.G = G; const e = this.e = document.createElement('div'); e.id = 'fps'; e.innerHTML = '<b>0</b><span>fps</span><small></small><small></small><small></small>'; G.hud.el.append(e); [this.b, , this.lo, this.js, this.mt] = e.children; this.ulang(); this.atur(); }
  ulang() { this.n = 0; this.T = 0; this.J = 0; this.R = []; }
  atur() { const on = !!this.G.S.set.fps; this.e.classList.toggle('on', on); if (on !== this.on) this.ulang(); this.on = on; }
  // selang = waktu sejak bingkai sebelumnya (dtk), hitung = lama kerja JS bingkai ini (ms)
  catat(selang, hitung) {
    if (!this.on) return; if (selang > 0.5) return this.ulang(); this.n++; this.T += selang; this.J += hitung; if (this.T < 0.5) return; const f = this.n / this.T; this.R.push(f); if (this.R.length > 30) this.R.shift();
    const G = this.G, lo = Math.round(Math.min(...this.R)), v = Math.round(f), tulis = (q, t) => { if (q._t !== t) q.textContent = q._t = t; }; tulis(this.b, String(v)); tulis(this.lo, `terendah ${lo}`); tulis(this.js, `hitung ${(this.J / this.n).toFixed(1).replace('.', ',')} ms`); tulis(this.mt, `${NM[G.mq] || ''} ${(G.pr * G.skala).toFixed(2).replace('.', ',')}x`); this.e.dataset.k = v >= 50 ? 'a' : v >= 30 ? 'b' : 'c'; this.kini = { f, lo, js: this.J / this.n }; this.n = this.T = this.J = 0;
  }
}
