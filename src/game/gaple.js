// Aturan domino gaple untuk empat orang: 28 batu, masing-masing tujuh, menyambung angka yang sama, dan yang buntu lewat.
// Tidak tahu apa-apa soal gambar; dipakai permainannya (domino.js) dan ujinya.
export const semuaBatu = () => { const L = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) L.push([a, b]); return L; };
export const biji = (L) => L.reduce((s, q) => s + q[0] + q[1], 0);
export class Gaple {
  constructor(r = Math.random, awal = null) {
    const L = semuaBatu(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } this.r = r; this.tg = [0, 1, 2, 3].map((i) => L.slice(i * 7, i * 7 + 7).sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0])); this.jl = []; this.uj = null; this.lw = 0; this.buntu = [new Set(), new Set(), new Set(), new Set()]; this.menang = null;
    // yang memegang balak tertinggi jalan duluan, kecuali ronde berikutnya: pemenang ronde lalu
    this.gl = awal ?? 0; if (awal === null) for (let k = 6; k >= 0; k--) { const i = this.tg.findIndex((T) => T.some((q) => q[0] === k && q[1] === k)); if (i >= 0) { this.gl = i; this.wajib = [k, k]; break; } }
  }
  // sisi yang bisa disambung batu q: 0 kiri, 1 kanan
  sisi(q) { if (!this.uj) return this.wajib && (q[0] !== this.wajib[0] || q[1] !== this.wajib[1]) ? [] : [1]; const L = []; for (const s of [0, 1]) if (q[0] === this.uj[s] || q[1] === this.uj[s]) L.push(s); return L.length === 2 && this.uj[0] === this.uj[1] ? [1] : L; }
  bisa(i = this.gl) { return this.tg[i].filter((q) => this.sisi(q).length); }
  // pasang batu ke sisi s. Hasil: { q: [angka yang menempel, angka yang terbuka], s, balak }
  pasang(q, s) { const i = this.gl, T = this.tg[i], k = T.indexOf(q); if (k < 0 || !this.sisi(q).includes(s)) return null; T.splice(k, 1); this.lw = 0; let o; if (!this.uj) { this.uj = [q[0], q[1]]; o = { q: [q[0], q[1]], s: 1, balak: q[0] === q[1], awal: 1 }; } else { const u = this.uj[s], b = q[0] === u ? q[1] : q[0]; this.uj[s] = b; o = { q: [u, b], s, balak: q[0] === q[1] }; } this.wajib = null; this.jl.push(o); if (!T.length) this.menang = { i, cara: 'habis' }; else this.gl = (i + 1) % 4; return o; }
  lewat() { if (this.uj) { this.buntu[this.gl].add(this.uj[0]); this.buntu[this.gl].add(this.uj[1]); } this.gl = (this.gl + 1) % 4; if (++this.lw >= 4) { const B = this.tg.map(biji), m = Math.min(...B); this.menang = { i: B.indexOf(m), cara: 'gaple', B }; } }
  // pilihan lawan: buang balak dan batu besar lebih dulu, sisakan sambungan untuk sendiri, dan arahkan ujung ke angka yang tidak dimiliki orang berikutnya. pt = 0..1 kepintaran
  pilih(pt = 0.8) { const i = this.gl, T = this.tg[i]; let b = null, bn = -1e9; for (const q of this.bisa()) for (const s of this.sisi(q)) { const u = this.uj ? this.uj[s] : null, lain = u === null ? null : q[0] === u ? q[1] : q[0], ln = this.uj ? this.uj[1 - s] : null, sisa = T.filter((x) => x !== q && (x.includes(lain ?? q[0]) || (ln !== null && x.includes(ln)))).length, n = this.buntu[(i + 1) % 4]; const v = (q[0] + q[1]) * 0.35 + (q[0] === q[1] ? 3 : 0) + sisa * 1.5 * pt + (lain !== null && n.has(lain) ? 2.2 * pt : 0) + this.r() * (3.4 - 2.4 * pt); if (v > bn) { bn = v; b = { q, s }; } } return b; }
}
// letak batu di meja: dua cabang dari batu pertama, berbelok sebelum keluar meja; cabang kiri cermin cabang kanan. P = panjang batu, L = lebarnya
export class Letak {
  constructor(P, L, mx, mz) { this.P = P; this.L = L; this.mx = mx; this.mz = mz; this.c = null; }
  tambah(o) {
    const { P, L } = this, g = 0.0012; if (!this.c) { const a = (o.balak ? L : P) / 2; this.c = [0, 1].map(() => ({ x: a + g, z: 0, dx: 1, bk: o.balak, tg: 0 })); return { x: 0, z: 0, r: o.balak ? Math.PI / 2 : 0 }; }
    const c = this.c[o.s], pj = o.balak ? L : P, sg = o.s ? 1 : -1, pt = o.s ? 0 : Math.PI; let cx, cz, r;
    if (c.tg) { /* sesudah batu tegak: kembali mendatar ke arah sebaliknya */ cx = c.x + c.dx * pj / 2; cz = c.z; r = Math.atan2(0, c.dx) + (o.balak ? Math.PI / 2 : 0); if (o.balak) cz += (P - L) / 2; c.x += c.dx * (pj + g); c.tg = 0; c.bk = o.balak; if (o.balak) c.z = cz; }
    else if (Math.abs(c.x + c.dx * pj) > this.mx && c.x * c.dx > 0) { /* sampai di tepi: satu batu tegak, menempel di ujung batu terakhir */ cx = c.x - c.dx * (L / 2 + g); cz = c.z + (c.bk ? P : L) / 2 + g + P / 2; r = -Math.PI / 2; c.z = cz + (P - L) / 2; c.dx = -c.dx; c.x = cx + c.dx * (L / 2 + g); c.tg = 1; c.bk = 0; }
    else { cx = c.x + c.dx * pj / 2; cz = c.z; r = Math.atan2(0, c.dx) + (o.balak ? Math.PI / 2 : 0); c.x += c.dx * (pj + g); c.bk = o.balak; }
    return { x: cx * sg, z: cz * sg, r: r + pt };
  }
}
