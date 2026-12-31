// Boneka: rangka manusia umum (pemain, pengendara, warga, ragdoll). Bingkai maya per ruas -> matriks tulang utk kulit.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4();
const X1 = V(1, 0, 0), ONE = V(1, 1, 1), ID = Q(), PUNG = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'], LEHER = ['neck01', 'neck02', 'neck03'];
const HPC = V(0.026, 0.007, 0.0026), HPQ = Q().set(0.6412, 0.4513, -0.3259, 0.5282); // letak HP di bingkai tangan kanan: x lebar, y panjang, z layar
const _q = Q(), _q2 = Q(), _v = V(), _v2 = V(), _m = M4(), _m2 = M4();
// data tubuh dari berkas json: sendi, urutan tulang, pose jari
export const siapkan = (j, tulang) => ({ tulang, genggam: j.genggam, rem: j.rem || j.genggam, lemas: j.lemas, R: Object.fromEntries(Object.entries(j.sendi).map(([k, v]) => [k, V(...v)])), ix: Object.fromEntries(tulang.map((t, i) => [t, i])) });
const CAPIT = [[0.381, -0.127, 0.481, 0.341, 0.35, 0.953, 0.215, 0.35, 0.709, 0.675, 0.4, 0.85, 0.7, 0.45, 0.95, 0.8, 0.5], [0.373, -0.103, 0.507, 0.387, 0.35, 0.776, 0.114, 0.35, 0.538, 0.501, 0.4, 0.85, 0.7, 0.45, 0.95, 0.8, 0.5], [0.409, -0.112, 0.564, 0.723, 0.35, 0.707, 0.039, 0.261, 0.5, 0.224, 0.311, 0.85, 0.7, 0.45, 0.95, 0.8, 0.5]]; // sudut jari (rad) untuk benda setebal 0,85 / 2,8 / 5,6 cm
export class Boneka {
  constructor(C) {
    this.C = C; this.g = new THREE.Group(); this.t1 = V(); this.t2 = V(); const R = C.R, L = (n, s) => R[n + (s > 0 ? '.L' : '.R')], O3 = () => { const o = new THREE.Object3D(); this.kr.add(o); return o; }; this.kr = new THREE.Group(); this.g.add(this.kr); this.kul = new THREE.Group(); this.g.add(this.kul); this.m4 = Array.from({ length: C.tulang.length }, M4);
    // bingkai maya: asal di pangkal ruas, -y ke ujung ruas, z = arah tekukan
    this.torso = O3(); this.head = O3(); this.arms = [0, 1].map(() => [O3(), O3()]); this.legs = [0, 1].map(() => [O3(), O3(), O3()]); this.tgn = [0, 1].map(O3); this.kep = new THREE.Group(); this.kep.matrixAutoUpdate = false; this.kul.add(this.kep);
    const hp = L('upperleg01', 1); this.O = V(0, hp.y + 0.02, hp.z - 0.01); this.Hc = V(0, R.head.y + 0.05, R.head.z + 0.005); this.TH = hp.distanceTo(L('lowerleg01', 1)); this.SH = L('lowerleg01', 1).distanceTo(L('foot', 1)); this.UA = L('upperarm01', 1).distanceTo(L('lowerarm01', 1)); this.FA = L('lowerarm01', 1).distanceTo(L('wrist', 1));
    // kebalikan matriks istirahat tiap ruas
    const inv = (f) => { const o = new THREE.Object3D(); f(o); o.updateMatrix(); return o.matrix.clone().invert(); }; this.rs = [-1, 1].map((s) => { const sh = L('upperarm01', s), el = L('lowerarm01', s), wr = L('wrist', s), kn = L('lowerleg01', s), an = L('foot', s), h = L('upperleg01', s), pa = V().addVectors(sh, wr).multiplyScalar(0.5).sub(el).negate(), pk = V(0, 0, 1), pole = (a, b, p) => { const d = V().subVectors(b, a).normalize(); return p.clone().addScaledVector(d, -p.dot(d)).normalize(); }; return { s, sh, el, wr, h, kn, an, cl: L('clavicle', s), a: [inv((o) => this.aim(o, sh, el, pole(sh, wr, pa))), inv((o) => this.aim(o, el, wr, pole(sh, wr, pa)))], k: [inv((o) => this.aim(o, h, kn, pole(h, an, pk))), inv((o) => this.aim(o, kn, an, pole(h, an, pk)))], f: M4().makeTranslation(-an.x, -an.y, -an.z), da: V().subVectors(el, sh).normalize(), df: V().subVectors(wr, el).normalize(), dp: V().subVectors(kn, h).normalize() }; });
    // pose jari (kiri), dicerminkan utk kanan
    const P = (p) => { const F = p.f, c = V(...p.c), m = M4().set(F[0][0], F[0][1], F[0][2], 0, F[1][0], F[1][1], F[1][2], 0, F[2][0], F[2][1], F[2][2], 0, 0, 0, 0, 1).multiply(M4().makeTranslation(-c.x, -c.y, -c.z)); return { q: p.q.map((v) => Q().set(...v)), m, w: this.rs[1].wr.clone().applyMatrix4(m) }; }; this.gg = C.genggam.map(P); this.gr = C.rem.map(P); this.lm = P(C.lemas);
    this.jari = [0, 1].map(() => ({ a: null, b: null, t: -1, M: Array.from({ length: 15 }, M4) })); this.S = M4().makeScale(-1, 1, 1); this.mt = 0; this.nap = 0; this.rah = 0; this.lentur = 0.2; this.puntir = this.samping = 0; this.kaki = L('foot', 1).y / 0.073;
  }
  // tulang dua ruas; pole = arah tekukan
  ik(a, b, l1, l2, pole, m1, m2) { const d = this.t1.subVectors(b, a); let L = d.length(); L = Math.min(L, (l1 + l2) * 0.999); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = this.t2.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); const k = V().copy(a).addScaledVector(d, x).addScaledVector(p, h), e = V().copy(a).addScaledVector(d, L); this.aim(m1, a, k, p); this.aim(m2, k, e, p); this.end = e; return k; }
  aim(m, a, b, f) { m.position.copy(a); const y = V().subVectors(a, b).normalize(), x = V().crossVectors(y, f).normalize(), z = V().crossVectors(x, y); m.quaternion.setFromRotationMatrix(_m2.makeBasis(x, y, z)); }
  // punggung & leher: tiap ruas berputar bertahap dari panggul ke dada ke kepala
  batang() {
    const R = this.C.R, ix = this.C.ix, rk = this.m4, q0 = this.torso.quaternion, b = this.lentur, pu = this.puntir || 0, sp = this.samping || 0; let pp = this.torso.position.clone(), pr = this.O, pq = Q(); const rot = (f) => Q().copy(q0).multiply(_q.setFromAxisAngle(X1, b * f)).multiply(_q2.setFromAxisAngle(_v.set(0, 1, 0), pu * (f + 0.5))).multiply(_q2.setFromAxisAngle(_v.set(0, 0, 1), sp * (f + 0.5))), taruh = (n, rest, q, sc) => { const p = V().subVectors(rest, pr).applyQuaternion(pq).add(pp); rk[ix[n]].compose(p, q, sc || ONE).multiply(_m.makeTranslation(-rest.x, -rest.y, -rest.z)); pp = p; pr = rest; pq = q; return p; };
    pq = rot(-0.5); rk[ix.root].compose(pp, pq, ONE).multiply(_m.makeTranslation(-this.O.x, -this.O.y, -this.O.z)); PUNG.forEach((n, i) => taruh(n, R[n], rot([-0.4, -0.2, 0.05, 0.3, 0.5][i]), i > 2 ? _v2.set(1 + this.nap * 0.008, 1, 1 + this.nap * 0.022).clone() : null)); this.dada = pq.clone(); this.Md = rk[ix.spine01]; const qh = Q().setFromEuler(this.head.rotation); if (this.headQ) qh.copy(this.head.quaternion);
    LEHER.forEach((n, i) => taruh(n, R[n], Q().slerpQuaternions(this.dada, qh, [0.22, 0.5, 0.78][i]))); taruh('head', R.head, qh); const Mh = rk[ix.head]; this.head.position.copy(this.Hc).applyMatrix4(Mh); this.kep.matrix.copy(Mh); if (this.C.skala) this.kep.matrix.scale(_v2.setScalar(this.C.skala)); this.kep.matrixWorldNeedsUpdate = true;
  }
  bahu(i, g) { const r = this.rs[i], p = r.sh.clone().applyMatrix4(this.Md); if (g) { const d = V().subVectors(g, p).normalize(), c = r.cl.clone().applyMatrix4(this.Md), l = c.distanceTo(p); p.addScaledVector(d, 0.022).sub(c).setLength(l).add(c); } return (this.sh ||= [])[i] = p; }
  paha(i) { return this.rs[i].h.clone().applyMatrix4(this.m4[this.C.ix.root]); }
  // sebar puntiran sepanjang ruas supaya kulit tidak terpelintir di sendi. a: poros (istirahat)
  puntirkan(rel, a, k, out) { const d = rel.x * a.x + rel.y * a.y + rel.z * a.z; _q.set(a.x * d, a.y * d, a.z * d, rel.w); if (_q.lengthSq() < 1e-6) return out.copy(rel); _q.normalize(); if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w); _q2.copy(_q).invert(); out.copy(rel).multiply(_q2); return out.multiply(_q2.slerpQuaternions(ID, _q, k)); }
  // hitung semua matriks tulang dari bingkai maya
  kulitkan(rem = 0) {
    if (this.bayang) return; // boneka bayangan hanya dipakai menghitung pose
    const ix = this.C.ix, rk = this.m4, R = this.C.R, D = Q(), F = Q(), H = Q(), rel = Q(), out = Q(), P0 = V(), dari = (o, inv, n) => { o.updateMatrix(); return rk[n].multiplyMatrices(o.matrix, inv); }, putar = (n, q, rest, now) => rk[n].compose(now, q, ONE).multiply(_m.makeTranslation(-rest.x, -rest.y, -rest.z)); const qr = this.pq0 ||= Q(); qr.setFromRotationMatrix(rk[ix.root]);
    for (const i of [0, 1]) { const r = this.rs[i], e = i ? '.L' : '.R', [a1, a2] = this.arms[i], [l1, l2, l3] = this.legs[i];
      // tulang selangka mengikuti bahu
      const c = r.cl.clone().applyMatrix4(this.Md), v0 = V().subVectors(r.sh, r.cl).normalize().applyQuaternion(this.dada), v1 = V().subVectors(a1.position, c); D.setFromUnitVectors(v0, v1.normalize()).multiply(this.dada); putar(ix['clavicle' + e], D, r.cl, c);
      const m1 = dari(a1, r.a[0], ix['upperarm02' + e]); F.setFromRotationMatrix(m1); rel.copy(D).invert().multiply(F); this.puntirkan(rel, r.da, 0.45, out); putar(ix['upperarm01' + e], out.premultiply(D), r.sh, a1.position);
      const m2 = dari(a2, r.a[1], ix['lowerarm01' + e]); F.setFromRotationMatrix(m2); const t = this.tgn[i]; t.updateMatrix(); const hm = rk[ix['wrist' + e]].copy(t.matrix), gm = this.gp?.[i] || this.gg[0]; if (i) hm.multiply(gm.m); else hm.multiply(this.S).multiply(gm.m).multiply(this.S); H.setFromRotationMatrix(hm); rel.copy(F).invert().multiply(H); this.puntirkan(rel, r.df, 0.25, out); const ayun = (k) => { const d = rel.x * r.df.x + rel.y * r.df.y + rel.z * r.df.z; _q.set(r.df.x * d, r.df.y * d, r.df.z * d, rel.w).normalize(); if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w); return Q().slerpQuaternions(ID, _q, k).premultiply(F); }; putar(ix['lowerarm01' + e], ayun(0.22), r.el, a2.position); const mid = R['lowerarm02' + e]; putar(ix['lowerarm02' + e], ayun(0.72), mid, P0.copy(mid).applyMatrix4(m2));
      this.gerakJari(i, gm, rem, hm, e);
      const k1 = dari(l1, r.k[0], ix['upperleg02' + e]); F.setFromRotationMatrix(k1); rel.copy(qr).invert().multiply(F); this.puntirkan(rel, r.dp, 0.5, out); putar(ix['upperleg01' + e], out.premultiply(qr), r.h, l1.position); const k2 = dari(l2, r.k[1], ix['lowerleg01' + e]); rk[ix['lowerleg02' + e]].copy(k2); dari(l3, r.f, ix['foot' + e]); }
    // rahang & kelopak
    const h = rk[ix.head], sendi = (n, p, a) => rk[ix[n]].copy(h).multiply(_m.makeTranslation(p.x, p.y, p.z)).multiply(_m2.makeRotationX(a)).multiply(_m.makeTranslation(-p.x, -p.y, -p.z)); sendi('jaw', R.jaw, this.rah); for (const s of ['.L', '.R']) sendi('orbicularis03' + s, R['orbicularis03' + s], this.mt * 0.62); if (this.rk) this.rk.kotor = true;
  }
  gerakJari(i, gm, rem, hm, e) {
    const J = this.jari[i], k = this.gg.indexOf(gm), t = k < 0 ? 0 : Math.round(rem * 24) / 24, N = J.N ||= this.C.tulang.filter((n) => n.startsWith('finger') && n.endsWith(e)); if (J.a !== gm || J.t !== t) { J.a = gm; J.t = t; const B = k < 0 ? null : this.gr[k], R = this.C.R; for (let f = 0; f < 5; f++) { const M = M4(); for (let j = 0; j < 3; j++) { const n = f * 3 + j, p = R[`finger${f + 1}-${j + 1}.L`]; _q.copy(gm.q[n]); if (B && t) _q.slerp(B.q[n], t); M.multiply(_m.makeTranslation(p.x, p.y, p.z)).multiply(_m2.makeRotationFromQuaternion(_q)).multiply(_m.makeTranslation(-p.x, -p.y, -p.z)); J.M[n].copy(M); if (!i) J.M[n].premultiply(this.S).multiply(this.S); } } }
    N.forEach((n, j) => this.m4[this.C.ix[n]].multiplyMatrices(hm, J.M[j]));
  }
  // letakkan tangan tepat di batang, lalu cari titik pergelangan utk IK
  genggam(i, s, g, G, sq, sh) { const gm = this.gg[G.t] || this.gg[1] || this.gg[0], m = this.tgn[i], A = V(G.a.x * s, G.a.y, G.a.z).applyQuaternion(sq), d = V().subVectors(sh, g).normalize(); (this.gp ||= [])[i] = gm; let X, Y, Z; const f = Math.atan2(d.y, Math.hypot(d.x, d.z)); if (G.t) { Z = A; X = V(1, 0, 0).applyQuaternion(sq); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y = V().crossVectors(Z, X); const w = Math.max(0, Math.min(0.2, (f - 0.35) * 0.3)); Z.applyAxisAngle(X, w); Y.crossVectors(Z, X); } else { X = A.multiplyScalar(s); Z = V(0, 0, 1).applyQuaternion(sq); Z.addScaledVector(X, -Z.dot(X)).normalize(); if (G.d) { // pegangan bawah dropbar: tangan searah lengan bawah, diputar pada sumbu setang
        const e = V(-d.x * 0.6, -d.y, -d.z); e.addScaledVector(X, -e.dot(X)).normalize(); const a = Math.atan2(V().crossVectors(Z, e).dot(X), Z.dot(e)); Z.applyAxisAngle(X, Math.max(-0.9, Math.min(0.9, a))); } else Z.applyAxisAngle(X, Math.max(0.05, Math.min(0.75, f * 0.72))); Y = V().crossVectors(Z, X); } m.position.copy(g); m.quaternion.setFromRotationMatrix(_m2.makeBasis(X, Y, Z)); this.wr = V(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(g); }
  // menggenggam tongkat: X = arah tongkat di sisi jempol, telapak melingkar penuh; pergelangan dan siku menyesuaikan. serong = tongkat menyilang telapak (rad)
  // turun: arah telapak yang diminta (menjinjing: ke bawah), selain itu telapak searah lengan bawah
  pegang(i, g, X, pole, serong = 0.15, r = 0, turun = null) {
    const gm = r ? this.longgar(r) : this.gg[0], s = i ? 1 : -1, m = this.tgn[i], el = this.arms[i][1].position.clone(), Z = V(), Y = V(), H = V(), w = V(); (this.gp ||= [])[i] = gm; let sh = this.bahu(i, g);
    for (let n = 0; n < 4; n++) { Z.subVectors(g, el).normalize(); if (turun) Z.multiplyScalar(0.8).add(turun).normalize(); H.copy(X).addScaledVector(Z, -Math.tan(serong) * 0.98).normalize(); if (i) H.negate(); Z.addScaledVector(H, -Z.dot(H)).normalize(); Y.crossVectors(Z, H); m.quaternion.setFromRotationMatrix(_m2.makeBasis(H, Y, Z)); w.set(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(g); sh = this.bahu(i, w); el.copy(this.ik(sh, w, this.UA, this.FA, pole, ...this.arms[i])); }
    m.position.copy(g).add(this.end).sub(w); // kalau lengan kurang panjang, tangan ikut pergelangan
  }
  // tangan di hood dari samping sepeda: telapak tetap di hood, berputar secukupnya mengikuti lengan bawah
  pegangHood(i, g, G, sq, pole) {
    const s = i ? 1 : -1, m = this.tgn[i], X = V(), Y = V(), Z = V(), F = V(); let sh = this.bahu(i, g), a = 0, b = 0;
    for (let n = 0; n < 4; n++) {
      this.genggam(i, s, g, G, sq, sh); const gm = this.gp[i]; X.set(1, 0, 0).applyQuaternion(m.quaternion); Y.set(0, 1, 0).applyQuaternion(m.quaternion); m.quaternion.premultiply(_q.setFromAxisAngle(X, b)).premultiply(_q.setFromAxisAngle(Y, a)); this.wr = V(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(g); sh = this.bahu(i, this.wr); const el = this.ik(sh, this.wr, this.UA, this.FA, pole, ...this.arms[i]); if (n > 2) break;
      F.subVectors(this.end, el).normalize(); X.set(1, 0, 0).applyQuaternion(m.quaternion); Y.set(0, 1, 0).applyQuaternion(m.quaternion); Z.set(0, 0, 1).applyQuaternion(m.quaternion); const c = Math.max(0.35, F.dot(Z)), k = (v, x) => Math.max(-x, Math.min(x, v)); a = k(a + Math.atan2(F.dot(X), c) * 0.7, 0.42); b = k(b + Math.max(0, Math.atan2(-F.dot(Y), c) - 0.55) * 0.7, 0.5);
    } m.position.add(this.end).sub(this.wr);
  }
  // genggaman setang untuk batang yang lebih gemuk (sadel, stem): poros menjauh dari telapak, jari sedikit lebih terbuka
  longgar(r) { const g = this.gg[0], C = (this.lg ||= new Map()); let p = C.get(r); if (!p) { const d = r - 0.0168, k = Math.pow(0.0168 / r, 0.55); p = { m: M4().makeTranslation(0, d, 0).multiply(g.m), w: V(g.w.x, g.w.y + d, g.w.z), q: g.q.map((q, n) => Q().slerpQuaternions(ID, q, n < 3 ? Math.sqrt(k) : k)) }; C.set(r, p); } return p; }
  // memegang HP: badan HP rebah di telapak, empat jari melingkari satu tepinya, jempol di tepi layar. Sudut jari dan letak HP dicocokkan dengan bentuk tangan yang sebenarnya
  get pegHP() { if (this.ph1) return this.ph1; const g = this.gg[0], J = [-0.828, 0.299, -0.137, 1.2, 1.2, -0.087, 0.601, 0.652, 0.004, 0.968, 0.961, 0.415, 0.723, 0.978, 0.223, 0.593, 0.773], t = V(J[0], J[1], J[2]), l = t.length(), s = (n) => { const u = this.lm.q[n]; return Q().setFromAxisAngle(V(u.x, u.y, u.z).normalize(), J[n + 2]); }; return (this.ph1 = { m: g.m, w: g.w, q: g.q.map((_, n) => (n ? s(n) : Q().setFromAxisAngle(t.divideScalar(l), l))) }); }
  // P = tengah HP, mata = titik yang ditatap layarnya, pole = arah siku. HP boleh miring sedikit di bidang layarnya supaya pergelangan tidak menekuk tajam
  pegangHP(i, P, mata, pole) {
    const gm = this.pegHP, m = this.tgn[i], N = V().subVectors(mata, P).normalize(), U = V(0, 1, 0).addScaledVector(N, -N.y).normalize(), s = i ? 1 : -1, w = V(), h = Q(), F = V(), Z = V(), ql = HPQ.clone(), cl = HPC.clone(); let best = 1e9, bq = Q(), bw = V(); if (i) { ql.set(ql.x, -ql.y, -ql.z, ql.w); cl.x *= -1; } (this.gp ||= [])[i] = gm;
    for (let n = -8; n <= 8; n++) { const u = U.clone().applyAxisAngle(N, n * 0.055); h.setFromRotationMatrix(_m2.makeBasis(V().crossVectors(u, N), u, N)).multiply(_q.copy(ql).invert()); w.set(gm.w.x * s, gm.w.y, gm.w.z).sub(cl).applyQuaternion(h).add(P); const el = this.ik(this.bahu(i, w), w, this.UA, this.FA, pole, ...this.arms[i]); F.subVectors(this.end, el).normalize(); const k = 1 - F.dot(Z.set(0, 0, 1).applyQuaternion(h)) + this.end.distanceTo(w) * 8 + n * n * 0.0016; if (k < best) { best = k; bq.copy(h); bw.copy(w); } }
    this.ik(this.bahu(i, bw), bw, this.UA, this.FA, pole, ...this.arms[i]); m.quaternion.copy(bq); m.position.copy(this.end).sub(_v.set(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(bq)); return 1 - best;
  }
  // letak HP di tangan sekarang
  letakHP(i, M) { const m = this.tgn[i], ql = HPQ.clone(), cl = HPC.clone(); if (i) { ql.set(ql.x, -ql.y, -ql.z, ql.w); cl.x *= -1; } return M.compose(cl.applyQuaternion(m.quaternion).add(m.position), ql.premultiply(m.quaternion), ONE); }
  // telapak terbuka menghadap ke depan (melambai): jari lurus sedikit renggang
  get buka() { return (this.bk1 ||= { m: this.lm.m, w: this.lm.w, q: this.lm.q.map((q, n) => Q().slerpQuaternions(q, ID, n < 3 ? 0.4 : 0.85)) }); }
  // menjepit benda tipis dengan jempol dan ujung jari
  get cubit() { const G = this.gg[0]; return (this.cb1 ||= { m: this.lm.m, w: this.lm.w, q: this.lm.q.map((q, n) => Q().slerpQuaternions(q, G.q[n], n < 3 ? 0.55 : n < 6 ? 0.5 : 0.62)) }); }
  // titik jepit: di antara ujung jempol dan ujung telunjuk (sesudah kulitkan)
  titikJepit(i) { const e = i ? '.L' : '.R', u = (f) => { const [a, c] = [2, 3].map((k) => { const n = `finger${f}-${k}${e}`; return this.C.R[n].clone().applyMatrix4(this.m4[this.C.ix[n]]); }); return c.addScaledVector(V().subVectors(c, a).normalize(), 0.02); }; return u(1).add(u(2)).multiplyScalar(0.5); }
  // menjepit benda pipih (batu domino): jempol di satu sisi, ujung telunjuk dan jari tengah berdampingan di sisi seberang, telapak di atasnya. t = tebal benda (m), 0,008 sampai 0,07.
  // gm.c = tengah jepitan, gm.g = arah jempol ke telunjuk (ruang tangan kiri), dihitung dari sendi orangnya sendiri
  capit(t = 0.028) {
    const n = Math.round(Math.max(0.004, Math.min(0.07, t)) * 660), L = (this.cp ||= []); if (L[n]) return L[n]; const a = n / 660, A = CAPIT[a < 0.028 ? 0 : 1], B = CAPIT[a < 0.028 ? 1 : 2], u = a < 0.028 ? (a - 0.0085) / 0.0195 : (a - 0.028) / 0.028, J = A.map((v, k) => v + (B[k] - v) * u), b = V(J[0], J[1], J[2]), l = b.length(), R = this.C.R, q = this.lm.q.map((v, f) => (f ? Q().setFromAxisAngle(V(v.x, v.y, v.z).normalize(), J[f + 2]) : Q().setFromAxisAngle(b.divideScalar(l), l))), gm = { m: this.lm.m, w: this.lm.w, q };
    const uj = (f) => { const M = M4(), a = V(), c = V(); for (let j = 0; j < 3; j++) { const p = R[`finger${f}-${j + 1}.L`]; M.multiply(M4().makeTranslation(p.x, p.y, p.z)).multiply(M4().makeRotationFromQuaternion(q[(f - 1) * 3 + j])).multiply(M4().makeTranslation(-p.x, -p.y, -p.z)); if (j === 1) a.copy(p).applyMatrix4(M); if (j === 2) c.copy(p).applyMatrix4(M); } return c.addScaledVector(V().subVectors(c, a).normalize(), 0.02).applyMatrix4(gm.m); }, T = uj(1), U = uj(2).add(uj(3)).multiplyScalar(0.5); gm.c = T.clone().add(U).multiplyScalar(0.5); gm.g = U.sub(T).normalize(); return (L[n] = gm);
  }
  // letakkan tengah jepitan di c, arah jempol ke telunjuk = g, punggung tangan menghadap y (ruang badan yang sama dengan c)
  capitkan(i, c, g, y, t, pole) {
    const gm = this.capit(t), s = i ? 1 : -1, m = this.tgn[i], bs = (a, b, o) => { const X = a.clone().normalize(), Y = b.clone().addScaledVector(X, -b.dot(X)).normalize(); return o.makeBasis(X, Y, V().crossVectors(X, Y)); }; (this.gp ||= [])[i] = gm; m.quaternion.setFromRotationMatrix(bs(g, y, _m)).multiply(_q.setFromRotationMatrix(bs(V(gm.g.x * s, gm.g.y, gm.g.z), V(0, 1, 0), _m2)).invert());
    const p0 = V(gm.c.x * s, gm.c.y, gm.c.z).applyQuaternion(m.quaternion).negate().add(c), w = V(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(p0); this.ik(this.bahu(i, w), w, this.UA, this.FA, pole, ...this.arms[i]); m.position.copy(p0).add(this.end).sub(w);
  }
  // memegang gagang kecil seperti pena (sendok, kocokan): jempol dan telunjuk menjepit di titik c, pergelangan lurus mengikuti lengan bawah.
  // turun = ujung jari menunduk (rad), guling = punggung tangan miring ke luar (rad), masuk = jari menyerong ke arah tengah badan (rad)
  pena(i, c, t, pole, { turun = 0.45, guling = 0.6, masuk = 0.15, atas = V(0, 1, 0) } = {}) {
    const gm = this.capit(t), s = i ? 1 : -1, m = this.tgn[i], el = this.ik(this.bahu(i, c), c, this.UA, this.FA, pole, ...this.arms[i]).clone(), X = V(), Y = V(), Z = V(), w = V(), p0 = V(); (this.gp ||= [])[i] = gm;
    for (let n = 0; n < 5; n++) { Z.subVectors(c, el).normalize(); X.crossVectors(atas, Z).normalize(); Z.applyAxisAngle(X, turun).applyAxisAngle(atas, -s * masuk); X.crossVectors(atas, Z).normalize(); Y.crossVectors(Z, X); Y.applyAxisAngle(Z, -s * guling); X.crossVectors(Y, Z); m.quaternion.setFromRotationMatrix(_m2.makeBasis(X, Y, Z)); p0.set(gm.c.x * s, gm.c.y, gm.c.z).applyQuaternion(m.quaternion).negate().add(c); w.set(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion).add(p0); el.copy(this.ik(this.bahu(i, w), w, this.UA, this.FA, pole, ...this.arms[i])); }
    m.position.copy(p0).add(this.end).sub(w);
  }
  // telapak rapat: jari lurus sejajar jari tengah (hormat, terima kasih)
  get rapat() { if (this.rp1) return this.rp1; const R = this.C.R, a = (f) => V().copy(R[`finger${f}-3.L`]).sub(R[`finger${f}-1.L`]).normalize(), m = a(3); return (this.rp1 = { m: this.lm.m, w: this.lm.w, q: this.lm.q.map((q, n) => (n % 3 ? Q() : Q().slerpQuaternions(ID, Q().setFromUnitVectors(a(n / 3 + 1), m), n ? 0.88 : 0.62))) }); }
  // kepalan tinju: genggaman setang yang ditutup lebih rapat
  get tinju() { const g = this.gg[0]; return (this.tj1 ||= { m: g.m, w: g.w, q: g.q.map((q, n) => Q().slerpQuaternions(ID, q, n < 3 ? 1.12 : 1.42)) }); }
  // ambil bingkai sekarang (dlm ruang induk M) utk dilebur halus ke pose berikutnya
  bingkai() { return [this.torso, this.head, ...this.arms.flat(), ...this.tgn, ...this.legs.flat()]; }
  rekam(Minv) { const q = Q().setFromRotationMatrix(Minv); this.sisa = 1; this.head.quaternion.setFromEuler(this.head.rotation); this.bk0 = this.bingkai().map((o) => ({ p: o.position.clone().applyMatrix4(Minv), q: o.quaternion.clone().premultiply(q) })); this.le0 = this.lentur; }
  lebur(dt) { this.sisa = Math.max(0, this.sisa - dt / 0.45); const w = this.sisa * this.sisa * (3 - 2 * this.sisa); if (!w) return; this.head.quaternion.setFromEuler(this.head.rotation); this.bingkai().forEach((o, i) => { o.position.lerp(this.bk0[i].p, w); o.quaternion.slerp(this.bk0[i].q, w); }); this.lentur += (this.le0 - this.lentur) * w; this.headQ = 1; this.batang(); this.headQ = 0; }
  // tangan lepas (ragdoll): ikut arah lengan bawah
  lepas(i, el, wr, f, gm = this.lm) { const m = this.tgn[i], s = i ? 1 : -1, Z = V().subVectors(wr, el).normalize(), X = V().crossVectors(f, Z).normalize(), Y = V().crossVectors(Z, X); (this.gp ||= [])[i] = gm; m.quaternion.setFromRotationMatrix(_m2.makeBasis(X, Y, Z)); m.position.copy(wr).sub(_v.set(gm.w.x * s, gm.w.y, gm.w.z).applyQuaternion(m.quaternion)); }
}
