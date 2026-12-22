// Pesepeda pemain: IK dua ruas utk tangan & kaki, tulang punggung melengkung, jari menggenggam; semuanya menggerakkan kulit di karakter.js.
import * as THREE from 'three';
import { CHR, T, Rangka, bahanKain, bahanKulit, bahanRambut } from './karakter.js';
import { Boneka, V, Q } from '../orang/boneka.js';
import { topi, warnai, bahanZona } from './topi.js';
export const TOP = { kaos: 'Kaos oblong', jersey: 'Jersey balap' }, KEPALA = { polos: 'Tanpa helm', topi: 'Topi', helm: 'Helm XC', aero: 'Helm aero' };
export class Rider extends Boneka {
  constructor(style, mat) { super(CHR); this.mat = mat; this.rk = new Rangka(CHR.tulang.length, this.m4); this.bag = {}; this.kedip = 2; this.set(style); }
  set(s) {
    for (const o of [...this.kul.children]) if (o !== this.kep) { this.kul.remove(o); if (o.userData.milik) o.geometry.dispose(); else o.material.dispose(); } for (const o of this.kep.children) o.geometry.dispose(); this.kep.clear(); this.bag = {}; const G = CHR.geo, sk = s.kulit || '#a87450', jr = s.atasan === 'jersey', add = (n, m) => { const o = this.rk.mesh(G[n], m, n); this.kul.add(o); return (this.bag[n] = o); }, r = CHR.rata;
    add('kepala', bahanKulit('kepala', sk, r)); add('lengan', bahanKulit('kulit', sk, r)); add('kaki', bahanKulit('kulit', sk, r, { r: 0.6 })); const mt = new THREE.MeshStandardMaterial({ map: T.mata, roughness: 0.08, envMapIntensity: 1.3 }); add('mata', mt); add('bulu', bahanRambut('bulu', { at: 0.3 })); this.bag.bulu.castShadow = false;
    if (jr) { add('jersey', bahanKain('jersey', 'jersey_n', s.baju, s.aksen, '#f4f4f0', { r: 0.62 })); add('bib', bahanKain('bib', 'bib_n', s.celana, s.aksen, null, { r: 0.55 })); } else { add('kaos', bahanKain('kaos', 'kaos_n', s.baju, s.aksen, null, { r: 0.9 })); add('celana', bahanKain('celana', 'celana_n', s.celana, s.aksen, null, { r: 0.92 })); }
    add('sepatu', bahanKain('sepatu', null, s.sepatu, s.aksen, '#efefe9', { r: 0.6 })); add('kauskaki', bahanKain('kauskaki', null, s.kaos || '#f0f0ea', '#fff', null, { r: 0.95 })); if (s.sarung) add('sarung', bahanKain('kauskaki', null, s.aksen, '#fff', null, { r: 0.8 }));
    if (s.kepala === 'polos') add('rambut', bahanRambut('rambut')); else add('rbawah', bahanRambut('rambut')); topi(this.kep, s, this.mz ||= bahanZona()); { const o = this.rk.mesh(warnai(G.jam, s), this.mz, 'jam'); o.userData.milik = 1; this.kul.add(o); this.bag.jam = o; } this.rk.kotor = true; this.lama = s;
  }
  // bike = hasil buildBike; st = {crank, steer, stand, tuck, eff 0..1.3, cad, lean, brake, comp, foot, look, hr, dt, t}
  pose(b, st) {
    const m = this.m ||= { foot: 0, comp: 0, hipY: 0, br: 0, brk: 0, lean: 0, look: 0, effort: 0, stand: 0, back: 0, tuck: 0 }, dt = Math.min(st.dt, 0.1), k = (n, v, r) => (m[n] += (v - m[n]) * (1 - Math.exp(-r * dt))); if (this.key !== b) { this.key = b; this.L = null; for (const q in m) m[q] = 0; m.foot = st.foot ? 1 : 0; }
    k('foot', st.foot ? 1 : 0, 7); k('brk', st.brake || 0, 8); k('lean', st.lean || 0, 7); k('look', st.look || 0, 5); k('effort', st.eff || 0, 5); k('stand', st.stand, 6); k('back', st.back ? 1 : 0, 5); k('tuck', st.tuck, 4); k('comp', st.comp || 0, st.comp > m.comp ? 30 : 7); m.br += dt * (0.22 + Math.max(0, (st.hr || 70) - 60) * 0.0052) * 6.2832;
    const up = m.stand, c = st.crank, ped = Math.min(1, (st.cad || 0) / 45), ef = m.effort * ped, S1 = Math.sin(c), C1 = Math.cos(c), C2 = Math.cos(2 * c); // kaki kanan turun saat sin naik->0..pi
    // pinggul: bergoyang ki-ka & naik-turun dua kali per putaran, makin besar saat berdiri / tenaga tinggi
    const rock = -(S1 * (0.012 + 0.018 * ef) * ped * (1 - up) + S1 * 0.055 * up * ped), bob = C2 * (0.003 + 0.006 * ef) * ped + C2 * 0.02 * up * ped; const hip = V(rock + m.lean * 0.05, b.sad.y + 0.078 + bob + up * 0.1 - m.comp * (0.03 + 0.12 * up), b.sad.z + up * (0.19 * (1 - m.back) - 0.1 * m.back) - m.brk * 0.045 - ef * 0.012 + m.tuck * 0.015); if (m.foot > 0.001) hip.lerp(V(0.045, 0.885, b.sad.z + 0.2), m.foot * m.foot * (3 - 2 * m.foot));
    const tuckG = m.tuck > 0.5, G = b.grips[tuckG ? Math.min(1, b.grips.length - 1) : 0], grip = [-1, 1].map((s) => V(G.p.x * s, G.p.y, G.p.z).applyAxisAngle(b.axis, st.steer).add(b.hb)), sq = Q().setFromAxisAngle(b.axis, st.steer);
    // cari kemiringan badan supaya jarak bahu-setang pas: siku sedikit menekuk
    const S0 = V().subVectors(this.rs[1].sh, this.O), rS = Math.hypot(S0.y, S0.z), fS = Math.atan2(S0.z, S0.y), want = 0.566 - m.tuck * 0.07 - up * 0.06 * (1 - m.back) - m.comp * 0.09, gz = (grip[0].z + grip[1].z) / 2, gy = (grip[0].y + grip[1].y) / 2; let best = 0.1, bd = 9; for (let t = 0.02; t < 1.35; t += 0.02) { const y = hip.y + rS * Math.cos(t + fS), z = hip.z + rS * Math.sin(t + fS), d = Math.abs(Math.hypot(y - gy, z - gz) - want); if (d < bd - 0.002) { bd = d; best = t; } if (d < 0.012) break; } this.L = this.L == null ? best : this.L + (best - this.L) * (1 - Math.exp(-8 * dt)); const breath = Math.sin(m.br), L = this.L + breath * 0.006 + C2 * 0.012 * ef; this.nap = breath * (0.4 + 0.6 * Math.min(1, Math.max(0, ((st.hr || 70) - 90) / 80)));
    // batang tubuh: panggul miring, bahu melawan ayunan, badan ikut menikung
    const roll = S1 * (0.02 + 0.05 * ef) * ped + S1 * 0.05 * up * ped - m.lean * 0.12, yaw = S1 * (0.015 + 0.035 * ef) * ped + st.steer * 0.12 + m.lean * 0.1;
    this.torso.position.copy(hip); this.torso.rotation.set(L, yaw, roll, 'YXZ'); this.torso.updateMatrix(); this.lentur = 0.16 + 0.42 * L + 0.1 * m.tuck; this.puntir = -yaw * 1.4;
    this.head.rotation.set(0.02 + L * 0.12 - (st.lookUp || 0) + C2 * 0.012 * ef + m.comp * 0.1, m.look, -roll * 0.5 + (st.lean || 0) * 0.32, 'YXZ'); this.batang(); this.eye = V(0, 0.0, 0.085).applyEuler(this.head.rotation).add(this.head.position);
    for (const i of [0, 1]) { const s = i ? 1 : -1, g = grip[i], sh = this.bahu(i, g), pull = -s * S1 * (0.25 * up + 0.12 * ef) * ped, el = V(s * (0.62 + 0.35 * m.tuck + pull + m.comp * 0.5), -0.8, -0.3); this.genggam(i, s, g, G, sq, sh); this.ik(sh, this.wr, this.UA, this.FA, el, ...this.arms[i]); }
    b.peds.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.07, b.bb.y - s * C1 * b.cl, b.bb.z - s * S1 * b.cl); }); b.crank.rotation.x = c;
    for (const i of [0, 1]) { const s = i ? 1 : -1, pd = b.peds[i].position, h = this.paha(i), a = c + (i ? 0 : Math.PI); // a=0: pedal di bawah; pi: di atas
      // ankling: tumit turun saat menekan, ujung kaki menunjuk saat menarik ke atas
      const tip = 0.2 + 0.2 * Math.sin(a - 0.5) * (0.55 + 0.45 * ped) - 0.1 * ef * Math.max(0, -Math.sin(a)) + 0.07 * up; b.peds[i].rotation.x = tip * 0.85; const an = V(s * 0.124, pd.y + 0.01 + Math.cos(tip) * 0.093 + Math.sin(tip) * 0.112, pd.z - 0.112 * Math.cos(tip) + 0.093 * Math.sin(tip)); let ft = tip, out = s * 0.07; if (i === 1 && m.foot > 0.001) { const g = V(0.29, 0.096, b.bb.z + 0.17), q = m.foot * m.foot * (3 - 2 * m.foot); an.lerp(g, q); an.y += Math.sin(q * Math.PI) * 0.07; an.x += Math.sin(q * Math.PI) * 0.05; ft = tip * (1 - q); out += 0.25 * q; }
      const inside = (m.lean > 0 ? -s : s) * Math.min(1, Math.abs(m.lean) * 1.6) * (1 - ped); const kn = V(s * (0.07 + 0.03 * Math.sin(a)) + (inside < 0 ? s * -inside * 0.55 : 0) + s * m.foot * (i ? 0.3 : 0), 0.15, 1); this.ik(h, an, this.TH, this.SH, kn, this.legs[i][0], this.legs[i][1]); const f = this.legs[i][2]; f.position.copy(this.end); f.rotation.set(ft, out, 0, 'YXZ'); }
    // wajah: berkedip, mulut terbuka saat ngos-ngosan
    this.kedip -= dt; if (this.kedip < 0) this.kedip = 2.2 + Math.random() * 3; this.mt = Math.max(0, 1 - Math.abs(this.kedip - 0.09) / 0.09); this.rah = Math.max(0, Math.min(1, ((st.hr || 70) - 125) / 45)) * (0.11 + 0.05 * breath); this.kulitkan(m.brk);
  }
  fp(on) { this.kep.visible = !on; for (const n of ['kepala', 'mata', 'bulu', 'rambut', 'rbawah']) if (this.bag[n]) this.bag[n].visible = !on; }
}
