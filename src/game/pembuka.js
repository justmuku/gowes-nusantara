// Adegan pembuka untuk permainan baru, sekitar 24 detik: pulang naik bus ke Kampung Rawa, lalu menemukan sepeda lama Bapak di halaman.
import { rgb } from '../gfx/geo.js';
import { ke } from '../world/situs.js';
import { route } from '../world/map.js';
import { menonton } from '../core/save.js';
import { clamp, lerp, smooth, wrapPi } from '../core/util.js';
const T = [0, 6.2, 11.6, 17.4, 24.4];
const TEKS = [[0.8, 5.6, 'Tujuh tahun aku kerja di kota. Kemarin tokonya tutup.'], [6.6, 11.2, 'Sisa tabungan: dua puluh ribu rupiah.'], [12.4, 16.8, 'Kampung Rawa. Tidak ada yang berubah, kecuali aku.'], [18.2, 23.6, 'Sepeda Bapak. Karatan, tapi masih berdiri.']];
const NADA = [[0, 0], [0.9, 2], [1.8, 4], [3.2, 2], [4.4, 7], [6.4, 4], [7.4, 2], [8.6, 0], [10, 2], [12, 4], [13, 7], [14.2, 9], [15.6, 7], [17.6, 4], [18.8, 7], [20, 12], [21.6, 9], [22.8, 7]];
export class Pembuka {
  constructor(G) { this.G = G; this.on = false; document.getElementById('ui').insertAdjacentHTML('beforeend', '<div id="pembuka"><u></u><p></p><button class="tbl dua kecil2">Lewati</button><i></i></div>'); this.el = document.getElementById('pembuka'); this.tx = this.el.querySelector('p'); this.el.querySelector('button').addEventListener('click', () => { G.audio.klik(); this.lewati(); }); }
  get rumah() { return this.G.world.rumahku.find((q) => q.id === 'bapak'); }
  // tempat sepeda butut disandarkan di halaman
  parkir() { const h = this.rumah, [x, z] = ke(h, -1.9, 6.1); return { x, z, yaw: wrapPi(h.yaw + Math.PI / 2 + 0.25) }; }
  mulai() {
    const G = this.G, h = this.rumah; this.on = true; this.t = 0; this.ni = 0; this.el.classList.add('on', 'gelap'); document.body.classList.add('sinema'); G.S.jam = 5.85; G.sky.cuaca.atur('cerah'); G.sky.set(G.S.jam); this.dens = G.traffic.dens; G.traffic.dens = 0;
    // jalur bus: 230 meter terakhir menuju depan rumah
    const n = { x: h.jx, z: h.jz }, C = G.cerita, far = [[700, 1100], [560, 900], [1010, 700], [640, 840]].map(([x, z]) => route({ x, z }, n)).filter(Boolean); const panjang = (R) => R.reduce((a, q, i) => a + (i ? Math.hypot(q.x - R[i - 1].x, q.z - R[i - 1].z) : 0), 0), R = far.sort((a, b) => Math.abs(panjang(a) - 330) - Math.abs(panjang(b) - 330))[0]; let s = 0; this.P = R.map((q, i) => { if (i) s += Math.hypot(q.x - R[i - 1].x, q.z - R[i - 1].z); return { x: q.x, y: q.y, z: q.z, s }; }); { const a = this.P[this.P.length - 2], b = this.P[this.P.length - 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; this.L = s; for (let i = 1; i <= 24; i++) { const x = b.x + (b.x - a.x) / l * i * 4, z = b.z + (b.z - a.z) / l * i * 4; this.P.push({ x, z, y: G.kk.tanah(x, z), s: s + i * 4 }); } }
    this.bus = { t: 'busmini', op: 0, id: 0, x: 0, y: 0, z: 0, yaw: 0, tint: rgb('#2f7f5a'), ph: 0, gr: 0, rl: 0, st: 0, sein: 0, brk: false, d: 0 };
    const [sx, sz] = ke(h, -0.6, 12.9); this.turun = { x: sx, z: sz }; const pk = this.parkir(); G.kk.muncul({ x: sx, z: sz, yaw: h.yaw + Math.PI, park: pk }); G.traffic.clear(); this.letak(0); G.traffic.film = this.bus; G.terr.update(this.bus.x, this.bus.z, 9); G.dkX = undefined; this.cut = -1; setTimeout(() => this.el.classList.remove('gelap'), 350);
  }
  di(s) { const P = this.P; let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], k = clamp((s - a.s) / (b.s - a.s || 1)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: Math.atan2(b.x - a.x, b.z - a.z), pt: Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) }; }
  sBus(t) { const L = this.L; if (t < T[1]) return Math.max(8, L - 200) + 11.5 * t; if (t < T[2]) return L - 78 + 11 * (t - T[1]); const u = t - T[2] - 1.5; return L - 0.5 + (u > 0 ? 0.8 * u * u : 0); }
  letak(t) {
    const s = this.sBus(t), q = this.di(s), w = this.di(s + 5), o = 0.35, b = this.bus, yaw = Math.atan2(w.x - q.x, w.z - q.z) || q.yaw, u = t - T[2], henti = u >= 0 && u < 1.5;
    Object.assign(b, { x: q.x + Math.cos(yaw) * o, y: q.y + 0.02 + (henti ? 0 : 0.012 * Math.sin(t * 21)), z: q.z - Math.sin(yaw) * o, yaw, ph: s, gr: Math.tan(q.pt), rl: henti ? 0.0015 * Math.sin(t * 19) : 0.006 * Math.sin(t * 13), st: clamp(wrapPi(w.yaw - yaw), -0.5, 0.5), brk: henti, sein: u < 0 ? 0 : henti ? 1 : u < 4 ? -1 : 0 }); this.q = { ...q, yaw };
  }
  step(dt) {
    const G = this.G; if (!this.on) return; const t0 = this.t, t = (this.t += dt), c = T.findIndex((x, i) => t >= x && t < (T[i + 1] ?? 1e9)); if (t >= T[4]) return this.selesai(); this.letak(t);
    for (const [x, n] of NADA) if (t0 <= x && t > x) { const f = 293.66 * 2 ** (n / 12); G.audio.blip(f, 1.5, 0.05, 'sine', f); G.audio.blip(f * 2, 0.9, 0.018, 'triangle', f * 2, 0.02); } if (t0 < T[2] + 1.2 && t >= T[2] + 1.2) G.audio.klakson('truk', { d: 9, pan: 0.2 });
    const k = TEKS.find(([a, b]) => t > a && t < b), s = k ? k[2] : ''; if (this.tl !== s) { this.tl = s; if (s) this.tx.textContent = s; this.tx.classList.toggle('on', !!s); }
    if (c !== this.cut) { this.cut = c; if (c === 3) { const h = this.rumah, pk = this.parkir(), [ax, az] = ke(h, -0.9, 9), [bx, bz] = ke(h, -1.75, 7.15); G.traffic.film = null; G.kk.dekati([{ x: ax, z: az }, { x: bx, z: bz }], Math.atan2(pk.x - bx, pk.z - bz), () => {}, null); G.kk.tj.laju = 1.35; } G.sky.set(G.S.jam); }
  }
  kamera(dt, c) {
    const G = this.G, t = this.t, i = Math.max(0, this.cut), h = this.rumah, b = this.bus, u = t - T[i], pot = G.pot; let px, py, pz, lx = b.x, ly = b.y + 1.3, lz = b.z, fov = pot ? 58 : 38;
    if (i === 0) { const q = this.di(Math.max(8, this.L - 200) + 46), a = q.yaw; px = q.x + Math.cos(a) * 5.4; pz = q.z - Math.sin(a) * 5.4; py = Math.max(q.y, G.terr.h(px, pz)) + 1.15; ly = b.y + 1.5; } else if (i === 1) { const s = this.sBus(t), q = this.di(Math.max(0, s - (pot ? 19 : 15))), w = this.di(s + 7), a = Math.atan2(w.x - q.x, w.z - q.z), o = 1.7 - u * 0.25; px = q.x - Math.cos(a) * o; pz = q.z + Math.sin(a) * o; py = q.y + 4.3 + u * 0.35; lx = w.x; ly = w.y + 0.9; lz = w.z; } // melayang di atas jalan, jadi tidak masuk pohon
    else if (i === 2) { const [x, z] = ke(h, 1.7 - u * 0.12, 5.4), p = G.p; px = x; pz = z; py = G.terr.h(x, z) + 1.5; const k = smooth(1.6, 3.6, u), [mx, mz] = ke(h, -0.4, 12); lx = lerp(mx, p.x, k); lz = lerp(mz, p.z, k); ly = lerp(py, p.y + 1.15, k); fov = pot ? lerp(64, 46, k) : lerp(44, 28, k); }
    else { const pk = this.parkir(), k = smooth(3.6, 6.6, u), [x0, z0] = ke(h, -3.7, 4.95), [x1, z1] = ke(h, -3.05, 5.0); px = lerp(x0, x1, k); pz = lerp(z0, z1, k); py = G.terr.h(px, pz) + lerp(0.62, 0.95, k); const p = G.p; lx = lerp(lerp(pk.x, p.x, 0.62), pk.x, k); lz = lerp(lerp(pk.z, p.z, 0.62), pk.z, k); ly = p.y + lerp(0.98, 0.62, k); fov = pot ? lerp(62, 58, k) : lerp(44, 40, k); }
    c.position.set(px, Math.max(py, G.terr.h(px, pz) + 0.3), pz); c.lookAt(lx, ly, lz); c.fov = fov; c.near = 0.1; c.updateProjectionMatrix();
  }
  // kalau adegannya gagal disiapkan, permainan tetap mulai seperti biasa
  batal() { this.on = false; this.G.traffic.film = null; this.el.classList.remove('on', 'gelap'); document.body.classList.remove('sinema'); this.G.traffic.dens = 1; }
  lewati() { if (!this.on || this.akh) return; this.selesai(); }
  selesai() {
    if (this.akh) return; this.akh = 1; const G = this.G; this.el.classList.add('gelap'); if (menonton.on) return void setTimeout(() => location.reload(), 450); setTimeout(() => {
      const h = this.rumah, pk = this.parkir(), [x, z] = ke(h, -0.35, 7.3); G.traffic.film = this.bus = null; this.on = false; this.akh = 0; G.kk.tj = null; G.traffic.dens = this.dens ?? 1; G.sky.cuaca.atur(G.S.set.cuaca); if (G.S.jam < 6.4) G.S.jam = 6.4; G.sky.set(G.S.jam); G.kk.muncul({ x, z, yaw: wrapPi(h.yaw + Math.PI), park: pk }); G.ck.snap = 1; document.body.classList.remove('sinema'); this.el.classList.remove('on', 'gelap'); this.tx.classList.remove('on'); this.tl = ''; G.S.tut = 1; G.tutN = 1; G.cerita.mulai(); setTimeout(() => G.toast('Geser di kiri untuk berjalan. Masuk ke rumah, ada surat di meja.', 'ok', 6500), 900); G.save();
    }, window.__uji ? 0 : 420);
  }
}
