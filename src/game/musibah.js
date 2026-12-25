// Di tengah lomba ada yang jatuh. Pemain memilih: berhenti menolong, atau terus mengejar podium. Pilihannya diingat tokoh lain.
import * as THREE from 'three';
import { Tokoh } from '../orang/tokoh.js';
import { V } from '../vehicles/models.js';
import { buatKend } from '../vehicles/korban.js';
import { nearestRoad } from '../world/map.js';
import { TOKOH } from './cerita.js';
import { clamp, damp, rupiah, smooth } from '../core/util.js';
const R = Math.random, acak = (L) => L[Math.floor(R() * L.length)];
const KATA = [['Duh, lututku. Rantainya nyangkut di tikungan.', 'Kamu berhenti? Ini kan lomba!'], ['Aku tidak apa-apa. Setangnya saja yang miring.', 'Eh, serius kamu berhenti demi aku?'], ['Ada kerikil, langsung selip. Aduh.', 'Podiummu bagaimana?']], JAWAB = ['Lomba bisa diulang. Ayo, pelan-pelan berdiri.', 'Pegang bahuku. Setangnya biar aku luruskan.', 'Podium masih ada minggu depan.'];
const TERIMA = ['Terima kasih sudah berhenti tadi. Ini ongkos bakso, jangan ditolak.', 'Dokternya bilang cuma lecet. Terima kasih, ya. Ini ada sedikit titipan.', 'Aku cerita ke semua orang soal tadi. Ini buat jajan.'];
export class Musibah {
  constructor(G) { this.G = G; this.m = null; }
  get rem() { return this.m?.f === 'rem'; }
  // dipanggil sesudah peserta lomba disiapkan
  mulai(b) { this.bersih(); const G = this.G; if (b.duel || b.trail || G.balap?.mp || !G.rivals.length) return; if (b.jatuh) { this.m = { ...b.jatuh, f: 'nanti' }; const r = G.rivals[b.jatuh.i]; if (r) r.kebal = 1; } // tokohnya jatuh menurut cerita, bukan karena lubang
    else if (!b.cerita && b.n > 4 && (G.S.stat.menang > 0 || G.S.lv > 2) && R() < 0.34) this.m = { di: 0.38 + R() * 0.24, f: 'nanti' }; }
  bersih() { const m = this.m; if (!m) return; m.tk?.hapus(); if (m.kg) { m.kg.removeFromParent(); m.kg.traverse((q) => q.geometry?.dispose()); } this.m = null; }
  // korban duduk di tepi jalan memegangi lutut
  jatuh(r) {
    const G = this.G, m = this.m, P = G.balap.P, a = P[r.j], n = nearestRoad(a.x, a.z), o = -((n.e?.t.hw || 3) - 0.75), x = a.x - a.tz * o, z = a.z + a.tx * o, yaw = Math.atan2(a.tx, a.tz); m.r = r; r.out = 1; r.korban = 1; r.v = 0; m.f = 'tunggu'; m.s = a.s; m.nama = r.nama; m.x = x; m.z = z;
    const org = m.n ? TOKOH[m.n].org : ['gowes', ['badan', 'helm', 'kaca'], { celana: '#17191d', kepala: '#f0f0f0' }, null, null, 'baju']; m.tk = new Tokoh(G, { org, x, z, yaw: yaw + 2.5, lihat: 14, tint: m.n ? null : r.tint }); let t = R() * 9; m.tk.kerja = (dt) => { t += dt; return { jongkok: 1, L: 0.34, lentur: 0.55, lebar: 0.02, angguk: 0.3 + 0.1 * Math.sin(t * 1.3), kpl: [0.3, 0, 0], tg: [{ d: 1, p: [0.03, 0.43 + 0.015 * Math.sin(t * 3), 0.34], el: [-0.8, -0.3, -0.2], f: [0.6, 0.1, 0.7] }, { d: 1, p: [0.15, 0.5, 0.28], el: [0.8, -0.3, -0.2], f: [-0.4, 0.1, 0.8] }] }; };
    const K = V.goweser, q = buatKend(K, r.tint, G.traffic.kb.mat), g = (m.kg = new THREE.Group()), bx = x + a.tx * 1.7 - a.tz * -0.1, bz = z + a.tz * 1.7 + a.tx * -0.1; g.rotation.order = 'YXZ'; g.add(q.mesh); g.position.set(bx, G.kk.tanah(bx, bz) + 0.2, bz); g.rotation.set(0, yaw + 0.5, 1.38); G.sc.add(g); G.audio.jatuh?.(); G.toast(`${r.nama} jatuh di depan! Berhenti menolong, atau terus?`, 'bad', 6200); window.AndroidBridge?.vibrate?.(120);
  }
  step(dt) {
    const G = this.G, B = G.balap, m = this.m; if (!m) return; if (!B || B.fase === 'selesai') { if (m.f !== 'nanti' && B) m.tk?.step(dt); return; } const L = B.P[B.P.length - 1].s, p = G.p;
    if (m.f === 'nanti') {
      if (B.fase !== 'jalan' || B.s < L * (m.di - 0.16)) return; let r = null; if (m.n) { r = G.rivals[m.i]; const g = r.s - B.s; if (g < 62) r.v = Math.max(r.v, p.v * 1.5 + 2.5); if (B.s < L * m.di || g < 45) return; if (g > 125) { r.s = B.s + 115; G.rivPos(r); } } else { if (B.s < L * m.di) return; if (B.s > L * 0.82) { this.m = null; return; } r = G.rivals.filter((q) => !q.fin && !q.jt && q.s - B.s > 28 && q.s - B.s < 120).sort((a, b) => a.s - b.s)[0]; if (!r) return; }
      if (!r.fin && !r.jt && r.s < L - 60) this.jatuh(r); else this.m = null; return;
    }
    m.tk.step(dt); const d = (m.d = Math.hypot(m.x - p.x, m.z - p.z)), lewat = B.s - m.s;
    if (m.f === 'tunggu' && d < 16 && !m.sp) { m.sp = 1; m.tk.sapa(1.8); } if (m.f === 'tunggu' && lewat > 15) { m.f = 'lewat'; this.catat('lewat'); G.toast(m.n ? 'Bang Togar melambai dari pinggir jalan.' : `${m.nama} tertinggal di belakang.`, '', 3600); }
    if (m.f === 'rem' && p.v < 0.9 && p.crash <= 0) { m.f = 'turun'; if (!G.kk.turun(1)) m.f = 'rem'; } if (m.f === 'turun' && G.kk.on && G.kk.fase === 'jalan') this.tolong(); if (m.f === 'turun' && !G.kk.on) m.f = 'tunggu';
    if (m.f === 'naik') { m.t += dt; if (!G.kk.on || m.t > 7) { if (G.kk.on) G.kk.langsung(); m.f = 'bangun'; m.t = 0; } } if (m.f === 'bangun' && (m.t += dt) > 1.5) { const r = m.r; m.f = 'beres'; r.out = r.korban = 0; r.s = m.s + 1; r.pw *= 0.7; r.v = 1.5; m.kg.visible = false; m.tk.hapus(); }
  }
  aksi(L) { const m = this.m, G = this.G; if (m?.f !== 'tunggu' || G.p.crash > 0) return; const a = G.balap.s - m.s; if (a > -95 && a < 13) L.push({ t: `Berhenti, tolong ${m.nama}`, f: () => { m.f = 'rem'; G.hud.kunci(false); G.hud.eff = 0; } }); }
  tolong() {
    const G = this.G, m = this.m, t = m.tk; m.f = 'bicara'; const w = m.n || '_korban'; if (!m.n) TOKOH._korban = { nama: m.nama, nada: 1.05 }; const K = m.n === 'togar' ? [['togar', 'Lututku… bunyi krek tadi. Kamu kenapa berhenti?!'], ['kamu', 'Abang jatuh.'], ['togar', 'Ini Gran Fondo! Bapakmu menunggu di garis finis!'], ['kamu', 'Bapak pasti juga berhenti. Pegang bahuku, Bang.'], ['togar', 'Keluarga aneh. Terima kasih.']] : (() => { const k = acak(KATA); return [[w, k[0]], [w, k[1]], ['kamu', acak(JAWAB)]]; })();
    const p = G.p, bicara = () => G.cerita.buka(t, w, K, () => { this.catat('ya'); m.f = 'naik'; m.t = 0; t.kerja = null; t.lebur(0.7); t.sapa(5); if (!G.kk.naik()) G.kk.langsung(); G.toast('Masih bisa dikejar. Ayo!', 'ok', 3200); }), dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || 1; if (d > 2) { G.kk.dekati([{ x: t.x + dx / d * 1.3, z: t.z + dz / d * 1.3 }], Math.atan2(-dx, -dz), bicara, () => { m.f = 'turun'; }); G.kk.tj.laju = 3.5; } else bicara();
  }
  catat(v) { const G = this.G, m = this.m, S = G.S; S.plh = { ...S.plh, [m.n ? 'tolong' : 'lomba']: v }; if (v !== 'ya') return; m.ditolong = 1; S.baik = (S.baik || 0) + 1; G.akrab.tambah('togar', m.n ? 24 : 4); G.akrab.tambah('sari', 4); G.xp(120); }
  // penghargaan sportivitas: yang menolong tidak pulang dengan tangan kosong
  hadiah(had) { const G = this.G, m = this.m, b = G.balap?.b; if (!m?.ditolong) return 0; const n = Math.max(0, Math.round(b.had[2] * (m.n ? 1 : 0.8) / 5000) * 5000 - had); if (!m.n) setTimeout(() => G.ponsel.pesan(m.nama, acak(TERIMA)), 2500); return n; }
}
