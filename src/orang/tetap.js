// Orang yang punya tempat: penjaga warung, pelayan toko sepeda, pengunjung alun-alun, jamaah di halaman masjid. Digambar lewat kelompok warga yang sama.
import { rng } from '../core/util.js';
import { ground } from '../bike/physics.js';
import { nearestRoad } from '../world/map.js';
import { DI } from '../world/jaga_data.js';
import { TAMU, F } from '../world/cafe.js';
const BJ = [[0.75, 0.2, 0.16], [0.16, 0.35, 0.6], [0.9, 0.88, 0.82], [0.2, 0.42, 0.3], [0.85, 0.6, 0.15], [0.45, 0.3, 0.5], [0.32, 0.34, 0.38]];
export class Tetap {
  constructor(world, terr, kedai) {
    const r = rng(4242), L = this.L = []; this.T = 0; this.near = []; this.terr = terr; const o = {};
    let atap = 1; // yang berdiri di bawah atap (penjaga warung, isi koperasi, toko sepeda) tidak perlu payung
    let jm = [0, 24]; // jam hadirnya
    const add = (t, x, z, yaw, cl = 0, y = null) => L.push({ t, jm, atap, x, z, y: y ?? ground(terr, x, z, o).y, yaw, cl, cw: 1, ph: r() * 9, k: 0.8 + r() * 0.4, tint: BJ[Math.floor(r() * BJ.length)], tw: r() });
    const ke = (q, a, b) => [q.x + Math.cos(q.yaw) * a + Math.sin(q.yaw) * b, q.z - Math.sin(q.yaw) * a + Math.cos(q.yaw) * b];
    // dua atau tiga orang mengobrol berhadapan
    const obrol = (x, z, n = 2) => { const a0 = r() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; add('orang' + Math.floor(r() * 4), x + Math.sin(a) * 0.52, z + Math.cos(a) * 0.52, a + Math.PI, i % 2 ? 0 : 1); } };
    // penjaga berdiri di balik mejanya, siang malam: tiap tempat yang buka selalu ada yang melayani
    this.J = []; world.lampuToko = []; /* lampu di dalam tiap tempat usaha: ikut peta terang malam hari, tanpa kilau seperti lampu jalan */ for (const c of world.cells) for (const o of c) { const d = DI[o.t]; if (!d) continue; const [x, z] = ke(o, d[1], d[3]); this.J.push({ t: d[0], jaga: 1, atap: 1, x, z, y: o.y + d[2], yaw: o.yaw + d[4], cl: 1, cw: 1, ph: 0, k: 0, tint: BJ[Math.floor(r() * BJ.length)], tw: 0.5, tini: d[0] === 'j_tini' }); world.lampuToko.push({ x: x + Math.sin(o.yaw) * 0.5, z: z + Math.cos(o.yaw) * 0.5, y: o.y + 5.3, tr: o.t[0] === 'w' || o.t === 'tenda' ? 0.42 : 0.36 }); }
    world.lampuToko.push(...(world.lampuTaman || []));
    const jaga = (t, x, z, yaw, y, tint) => this.J.push({ t, jaga: 1, atap: 1, x, z, y, yaw, cl: 1, cw: 1, ph: 0, k: 0, tint, tw: 0.5 });
    jm = [5.5, 22.5]; for (const k of kedai.L) { if (!k.cafe && r() < 0.5) { const [a, b] = ke(k, (r() - 0.5) * 2.4, 0.75); add('orang' + Math.floor(r() * 2), a, b, k.yaw + Math.PI + (r() - 0.5) * 0.6, r() < 0.6 ? 1 : 0); } }
    // koperasi desa: kasir, pembeli di antara rak, orang gudang, dan yang mengobrol di halaman
    jm = [7, 21]; for (const q of world.kopdes || []) { const y = q.y + 0.16; let p = ke(q, 3.72, 6.62); jaga('j_sembako', p[0], p[1], q.yaw, y + 0.036, [0.72, 0.1, 0.1]); p = ke(q, -7.6, 8.3); add('orang2', p[0], p[1], q.yaw + 2.6, 1, y); p = ke(q, -0.6, 8.4); add('orang0', p[0], p[1], q.yaw + 3.3, 1, y); p = ke(q, 12.9, 6.2); add('orang3', p[0], p[1], q.yaw + 0.5, 0, y); p = ke(q, -3.5, 13.6); atap = 0; obrol(p[0], p[1], 2); atap = 1; }
    // cafe: tamu yang duduk ngopi, satu yang memesan di bar, dan pesepeda di dekat rak
    { const q = world.cafe; if (q) { jm = [6.5, 23]; const y = q.y + F; for (const t of TAMU) { const p = ke(q, t.x, t.z); add('g_ngopi', p[0], p[1], q.yaw + t.arah, 1, y); } let p = ke(q, -0.75, -1.12); add('orang1', p[0], p[1], q.yaw + Math.PI + 0.15, 0, y); atap = 0; p = ke(q, -1.55, 6.6); add('orang8', p[0], p[1], q.yaw - 1.9, 0); atap = 1; } }
    // yang duduk ngopi di warung Jl. Al Falah Kandangan
    jm = [6, 22.5]; atap = 1; for (const [t, x, z, y, yaw] of world.duduk || []) add(t, x, z, yaw, 1, y); atap = 0;
    for (const [t, x, z, y, yaw, j, cl] of world.taman || []) { jm = j; add(t, x, z, yaw, cl, y); if (t[0] === 'g') L[L.length - 1].luar = 1; } // pengunjung Taman Palidangan; yang bermain dan duduk di bangku pulang saat hujan
    // loket kedua di pelabuhan
    { const q = world.angkutan?.pelabuhan; if (q) { const [x, z] = ke(q, 12.6, 5.74); jaga('j_apotek', x, z, q.yaw, q.y + 0.31, [0.9, 0.9, 0.9]); } }
    for (const q of world.lahan) {
      atap = 1; jm = [8, 20.5];
      if (q.t === 'tokosepeda') { const T = { x: q.l[2], z: q.l[3], yaw: q.l[4] }, y = q.y + 0.07; let p = ke(T, 5.3, -4.4); add('orang0', p[0], p[1], T.yaw, 0, y); p = ke(T, 5.0, 1.2); add('orang8', p[0], p[1], T.yaw + 1.2, 0, y); p = ke(T, 0.4, 0.9); add('orang2', p[0], p[1], T.yaw + 0.3, 1, y); p = ke(T, 1.2, 1.5); add('orang1', p[0], p[1], T.yaw + 3.6, 0, y); }
      atap = 0; jm = [4.3, 20.8]; if (q.t === 'masjid') { for (const [a, b] of [[-3, 8], [5, 11], [-9, 13]]) { const p = ke(q, a, b); obrol(p[0], p[1], 2 + Math.floor(r() * 2)); } }
      jm = [6.2, 23]; if (q.t === 'alun') { for (const [a, b] of [[-3, 30], [2.6, 22], [-2, 10], [3, -12], [-3.4, -26], [12, 3], [-13, -2], [21, 1], [-22, 2]]) { const p = ke(q, a, b); obrol(p[0], p[1], r() < 0.3 ? 3 : 2); } for (const [a, b] of [[1, 34], [-1.5, 17], [4.2, 8.4], [-8.4, 4]]) { const p = ke(q, a, b); add('orang8', p[0], p[1], r() * 6.28); } }
    }
  }
  langkah(dt, p, tr) { this.T -= dt; if (this.T <= 0) { this.T = 0.4; const R = 95, j = this.jam?.() ?? 12, n = this.L.filter((q) => { if (Math.abs(q.x - p.x) > R || Math.abs(q.z - p.z) > R || Math.hypot(q.x - p.x, q.z - p.z) > R) return false; const g = (q.tw - 0.5) * 0.8, ada = (q.jm ? j > q.jm[0] + g && j < q.jm[1] + g : true) && !(q.luar && (tr.hujan || 0) > 0.25); if (q.ada === undefined || (q.ada !== ada && tr.luarPandang(q, 60))) q.ada = ada; return q.ada; }); n.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); this.near = n.slice(0, this.pesta && Math.hypot(this.pesta.x - p.x, this.pesta.z - p.z) < 120 ? 60 : tr.malam ? 9 : 18); const m = this.maksJaga ?? 24, J = this.J.filter((q) => Math.abs(q.x - p.x) < 80 && Math.abs(q.z - p.z) < 80 ); if (this.tiniKeluar) for (const q of J) if (q.tini) q.t = this.tiniKeluar(q) ? 'j_sembako' : 'j_tini'; /* saat Bu Tini berdiri di depan warungnya, keponakannya yang menjaga meja */ if (J.length > m) { J.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); J.length = m; } this.near.push(...J); tr.tetap = this.near; } for (const q of this.near) q.ph = (q.ph + dt * 0.25 * q.k) % 1; this.senggol(p, tr); }
  // didekati sepeda yang melaju: orang di tepi jalan jadi warga biasa (bisa menghindar, jatuh, bangun); yang jauh dari jalan cukup menahan
  senggol(p, tr) {
    for (const q of this.near) { if (q.jaga) continue; const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1e-3; if (d > 3) continue; if (p.kaki) { if (d < 0.46) { p.x += dx / d * (0.46 - d); p.z += dz / d * (0.46 - d); } continue; }
      if (p.v > 2 && p.crash <= 0) { const n = nearestRoad(q.x, q.z); if (n.e && n.edge < 4.6 && n.edge > -0.5) { const i = this.L.indexOf(q); this.L.splice(i, 1); this.near = this.near.filter((k) => k !== q); tr.tetap = this.near; const o = n.side * n.d, v = 1.2; tr.pj.list.push({ t: q.t, e: n.e, s: n.s, sd: Math.sign(o) || 1, base: Math.abs(o), o, dir: 1, v, tint: q.tint, ph: q.ph, jd: 'diam', tm: 5, hy: q.yaw, vs: 0, vo: 0, x: q.x, z: q.z, y: q.y, yaw: q.yaw, tw: q.tw, cl: q.cl, cw: 1, menetap: 1 }); return; } }
      if (d < 0.6) { p.x += dx / d * (0.6 - d); p.z += dz / d * (0.6 - d); p.v *= Math.exp(-0.25); } }
  }
}
