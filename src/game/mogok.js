// Pesepeda yang sepedanya bermasalah di tepi jalan. Kerusakannya mengikuti jenis sepeda: gigi yang loncat, rantai lepas atau kering,
// kampas rem habis, setang miring, pelek oleng. Orangnya sama dengan yang bannya bocor (ban.js); sepedanya dirakit utuh supaya semua bagiannya bisa dikerjakan.
import * as THREE from 'three';
import { Bocor, pengendara } from './ban.js';
import { Setel, LANGKAH_SETEL, OLENG } from './setel.js';
import { Urus, langkah, MUNDUR_REM } from './urus.js';
import { MUNDUR } from './tambal.js';
import { JUDUL } from './rawat.js';
import { buildBike, disposeBike } from '../bike/build.js';
import { newBike } from '../core/save.js';
import { V } from '../vehicles/models.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)];
// model sepeda warga -> sepeda di katalog
const SEPEDA = { pj_mtb: 'mtb', pj_lipat: 'lipat', pj_fixie: 'fixie', pj_gravel: 'gravel', pj_aero: 'aero', pj_enduro: 'enduro', roadbike: 'road', citybike: 'city', ontel: 'ontel' };
// kerusakan yang masuk akal untuk tiap sepeda; yang ditulis dua kali lebih sering terjadi
export const RUSAK = { mtb: ['gir', 'gir', 'lepas', 'rem', 'ruji'], enduro: ['gir', 'gir', 'rem', 'stang'], gravel: ['gir', 'gir', 'lepas', 'ruji'], road: ['gir', 'gir', 'lepas', 'ruji'], aero: ['gir', 'gir', 'lepas', 'stang'], fixie: ['lepas', 'lepas', 'stang'], lipat: ['gir', 'lepas', 'rem', 'stang'], city: ['gir', 'rantai', 'rem', 'lepas'], ontel: ['rantai', 'rantai', 'lepas'] };
// kb: kabar dari jauh, m: tombolnya, u: yang diucapkan saat didekati, n: pengali imbalan
export const KASUS = {
  gir: { m: 'Bantu setel gigi', kb: 'Ada pesepeda berhenti di depan. Pemindah giginya bermasalah.', n: 1.3, u: ['Giginya loncat-loncat terus, Kak.', 'Pindah giginya macet di tengah.', 'Rantainya berisik, tidak mau diam di satu gigi.'] },
  lepas: { m: 'Bantu pasang rantai', kb: 'Ada pesepeda berhenti di depan. Rantainya lepas.', n: 1, u: ['Rantainya lepas waktu menanjak tadi.', 'Kayuhanku kosong, rantainya copot.', 'Aduh, rantainya lepas lagi.'] },
  rantai: { m: 'Bantu lumasi rantai', kb: 'Ada pesepeda berhenti di depan. Rantainya kering.', n: 1.1, u: ['Rantainya bunyi terus, kering sekali.', 'Berat sekali dikayuh, sudah lama tidak diberi oli.'] },
  rem: { m: 'Bantu ganti kampas rem', kb: 'Ada pesepeda berhenti di depan. Remnya blong.', n: 1.3, u: ['Remnya blong, aku tidak berani jalan.', 'Kampas remnya habis. Untung belum turunan.'] },
  stang: { m: 'Bantu luruskan setang', kb: 'Ada pesepeda berhenti di depan. Setangnya miring.', n: 1, u: ['Tadi kena lubang, setangnya jadi miring.', 'Jalan lurus, tapi setangnya menengok ke samping.'] },
  ruji: { m: 'Bantu setel ruji', kb: 'Ada pesepeda berhenti di depan. Peleknya oleng.', n: 1.3, u: ['Roda belakangnya oleng, bergesek terus.', 'Rujinya kendur, rodanya meliuk-liuk.'] },
};
const SETEL = /^(stang|ruji|gir)$/, KANAN = /^(gir|lepas|rantai)$/, SEBELAH = /^(rem|stang)$/;
// siapa yang mogok dan apa rusaknya; ri: kerusakan yang baru saja muncul
export function pilihMogok(tr, e, ri = []) { const L = []; for (const t of pengendara(tr, e)) { const id = SEPEDA[V[t].m]; for (const j of RUSAK[id] || []) if (!ri.includes(j)) L.push({ t, j, id }); } return L.length ? acak(L) : null; }
export class Mogok extends Bocor {
  // dipanggil Bocor sesudah sepeda warganya jadi: sepeda utuh menggantikan modelnya selama diperbaiki
  siapkan(q) {
    const { j, id } = this.K, c = this.n.tint, d = newBike(id); d.warna = { ...d.warna, ...(c ? { rangka: '#' + new THREE.Color(...c).getHexString() } : {}) }; this.j = j; const B = (this.B = buildBike({ ...d, polos: 1 }, this.G.mat)); this.model = q.mesh; q.mesh.visible = false; this.kg.add(B.root);
    this.satu = SEBELAH.test(j); if (this.satu) { this.zo = B.sad.z + 0.02; this.arahL = j === 'stang' ? 0.75 : 0.6; } else if (KANAN.test(j)) this.arahL = -0.35; this.miring = (R() < 0.5 ? -1 : 1) * (0.22 + R() * 0.1); this.cr = 1.15; this.gg = Math.min(B.drive.n - 1, 2); this.rL = j === 'lepas' ? 1 : 0; this.gejala(1);
  }
  // keadaan sepeda: s = 1 masih rusak, 0 sudah beres
  gejala(s) { const B = this.B, j = this.j, a = j === 'stang' ? this.miring * s : 0; B.stang.quaternion.setFromAxisAngle(B.axis, a); B.steer.quaternion.identity(); B.wr.rotation.y = j === 'ruji' ? OLENG * 0.9 * s : 0; this.turun(j === 'lepas' ? s : 0); this.gi = this.gg + (j === 'gir' ? 0.5 * s : 0); B.drive.g = this.gi; this.kayuh(0, 1); }
  turun(v) { this.rL = v; const m = this.B.drive.b?.mesh; if (m) m.position.y = -0.035 * v; }
  kayuh(d, dt) { const b = this.B, c = (this.cr += d); b.crank.rotation.x = c; b.peds.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * 0.07, b.bb.y - s * Math.cos(c) * b.cl, b.bb.z - s * Math.sin(c) * b.cl); }); b.drive.update(this.gi, c, dt); }
  // tempat berdiri penolong: [samping, depan-belakang, arah hadap terhadap sepeda, sisi sepeda], sama dengan saat mengurus sepeda sendiri
  letak() { const b = this.B, j = this.j; return j === 'stang' ? [0, b.fa.z + b.R + 0.13, Math.PI, 1] : KANAN.test(j) ? [-0.56, (b.bb.z + b.ra.z) / 2 + (j === 'gir' ? -0.05 : 0.03), Math.PI / 2, -1] : [0.6, j === 'rem' ? b.hb.z + b.remP.p[2] - MUNDUR_REM : b.ra.z - MUNDUR, -Math.PI / 2, 1]; }
  // memutari sepeda dan pemiliknya (yang berdiri di kiri) sampai ke tempat kerja
  jalur([x, z]) {
    const p = this.G.p, c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = p.x - this.x, dz = p.z - this.z, lx = dx * c - dz * s, lz = dx * s + dz * c, zb = this.B.ra.z - 0.85, zd = this.B.fa.z + 0.95, L = [], ke = (a, b) => L.push([a, b]); let sx = lx < 0 ? -1 : 1; const lb = (q) => (q < 0 ? -0.85 : 1.15);
    if (Math.abs(lx) < 0.6 && lz > zb && lz < zd) ke(lb(sx), lz); const lewat = (u, tj) => { ke(lb(sx), u); ke(lb(tj), u); sx = tj; };
    if (!x) { if (lz < zd - 0.2) ke(lb(sx), zd); ke(0, z + 0.32); } else { const tj = Math.sign(x); if (tj !== sx) lewat(Math.abs(lz - zb) + Math.abs(z - zb) < Math.abs(lz - zd) + Math.abs(z - zd) ? zb : zd, tj); if (Math.abs(lz - z) > 0.4) ke(tj > 0 ? 1.2 : -0.9, z); }
    ke(x, z); return L.map(([a, b]) => this.lokal(a, b));
  }
  bantu(selesai) {
    const G = this.G, kk = G.kk, j = this.j, l = this.letak(); this.f = 'didekati'; this.cb = selesai;
    kk.dekati(this.jalur(l), this.yaw + l[2], () => {
      this.f = 'tambal'; const p = G.p, B = this.B, o = { obj: B.root, bk: B, x: p.x, z: p.z, yaw: kk.yaw, tanah: this.tanah, k: G.srv, jenis: j, sisi: l[3], ban: 'umum', putar: (d, dt) => this.kayuh(d, dt), engkol: () => this.cr, a0: this.miring, st0: 0, oleng: 0.9, goyang: (v) => { B.wr.rotation.y = OLENG * v; }, gi0: this.gg, gigi: (i) => { this.gi = i; }, lepasRantai: (v) => this.turun(v) };
      const q = (this.al = new (SETEL.test(j) ? Setel : Urus)(G, o)), usai = () => { kk.kerja = null; kk.lebur0(0.5); this.alat(); };
      G.srv.mulai({ judul: JUDUL[j], L: LANGKAH_SETEL[j] || langkah(j, B), kam: (v) => q.kam(v), henti: () => { usai(); this.gejala(1); this.f = 'tunggu'; } }); q.mulai?.();
      kk.kerja = (dt) => { if (j === 'gir' && q.f === 'baut') this.gi = this.gg + 0.5 * (1 - (q.ds || 0)); else if (j === 'gir' && q.f === 'coba' && !q.v) this.gi = this.gg; const d = q.pose(dt); if (d) return d; const n = G.srv.hasil(), rapi = !G.srv.oto && n > 0.88; G.srv.tutup(); usai(); this.gejala(0); this.f = 'terima'; this.t0 = 0; this.cb?.(n, rapi); return {}; }; kk.lebur0(0.55);
    }, () => { this.f = 'tunggu'; });
  }
  step(dt, d) { this.bcr = Math.max(0, (this.bcr || 0) - dt); if (this.B && this.f === 'tunggu' && d < 9 && dt && !this.sapa) { this.sapa = 1; const s = acak(KASUS[this.j].u); this.G.giat.ucap(this.o, s); this.bcr = 1 + s.length * 0.05; } super.step(dt, d); }
  // sepeda utuhnya dibuang, model lalu lintas kembali dipakai
  bongkar() { if (!this.B) return; disposeBike(this.B); this.B = null; this.model.visible = true; }
  lepas() { this.bongkar(); super.lepas(); }
  berangkat() { this.bongkar(); super.berangkat(); }
}
