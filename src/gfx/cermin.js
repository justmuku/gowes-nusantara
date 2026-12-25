// Cermin sungguhan di rumah: ruangan digambar sekali lagi dari balik kaca, dengan bidang pandang yang pas sebesar cerminnya, jadi tidak ada piksel terbuang.
// Hanya cermin terdekat yang terlihat kamera yang digambar, dan dunia di luar rumah disembunyikan selama itu.
import * as THREE from 'three';
const W = 0.44, H = 1.32, T = [0.322, 1.2, 0.2632], N = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), F = new THREE.Frustum(), M = new THREE.Matrix4(), Q = new THREE.Vector3();
const UKUR = { rendah: [160, 0, 3], sedang: [256, 2, 2], tinggi: [384, 4, 1], ultra: [640, 4, 1] }; // lebar, anti-gerigi, jeda bingkai
export class Cermin {
  constructor(G, induk) {
    this.G = G; const [w, s, j] = UKUR[G.mq] || UKUR.sedang, hdr = !!G.pasca; this.jeda = j; this.n = 0; this.L = [];
    this.rt = new THREE.WebGLRenderTarget(w, w * 3, { samples: s, type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    // tanpa pengolah gambar, isinya langsung warna layar: shader yang sama dengan layar ikut terpakai, jadi tidak ada jeda menyusun shader baru
    if (!hdr) { this.rt.texture.colorSpace = THREE.SRGBColorSpace; this.rt.texture.internalFormat = 'RGBA8'; this.rt.isXRRenderTarget = true; }
    this.cam = new THREE.PerspectiveCamera(); this.cam.matrixAutoUpdate = false; this.m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ uniforms: { a: { value: this.rt.texture } }, toneMapped: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D a; varying vec2 u; void main(){ vec3 c=texture2D(a,vec2(1.0-u.x,u.y)).rgb; vec2 q=min(u,1.0-u)*vec2(${W},${H}); float e=min(q.x,q.y); c*=vec3(0.93,0.955,0.945)*mix(0.72,1.0,smoothstep(0.0,0.007,e)); c+=0.03*smoothstep(0.010,0.007,e)*smoothstep(0.005,0.007,e); gl_FragColor=vec4(c,1.0); }` }));
    this.m.visible = false; induk.add(this.m); this.siap = false;
  }
  // semua lemari bercermin di rumah ini, [x, z, putaran] di ruang rumah
  pasang(brg) { this.L = brg.filter((i) => i[0] === 'lemari').map((i) => { const a = i[3] * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return { x: i[1] + c * T[0] + s * T[2], z: i[2] - s * T[0] + c * T[2], a }; }); this.siap = false; this.m.visible = false; }
  gambar() {
    const G = this.G, R = G.rumah, c = G.cam, m = this.m; if (!this.L.length || !R.g.visible || !R.di || G.tata?.on || !G.jalan) { m.visible = false; this.siap = false; return; }
    let b = null, d = 49; for (const q of this.L) { P.set(q.x, T[1] + 0.003, q.z).applyMatrix4(R.g.matrixWorld); const e = P.distanceToSquared(c.position); N.set(Math.sin(q.a + R.g.rotation.y), 0, Math.cos(q.a + R.g.rotation.y)); if (e < d && N.dot(Q.copy(c.position).sub(P)) > 0.05) { d = e; b = q; } } if (!b) { m.visible = false; this.siap = false; return; }
    m.position.set(b.x, T[1] + 0.003, b.z); m.rotation.y = b.a; m.updateMatrixWorld(true); F.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); if (!F.intersectsObject(m)) { this.siap = false; m.visible = true; return; }
    m.visible = true; if (this.siap && ++this.n % this.jeda) return; this.siap = true;
    // mata di balik cermin, menghadap ke ruangan; bidang dekatnya = permukaan cermin
    P.setFromMatrixPosition(m.matrixWorld); N.set(0, 0, 1).transformDirection(m.matrixWorld); const h = N.dot(Q.copy(c.position).sub(P)); E.copy(c.position).addScaledVector(N, -2 * h); const k = this.cam, x = new THREE.Vector3().crossVectors(N, Y), n = h + 0.002; k.matrixWorld.makeBasis(x, Y, Q.copy(N).negate()).setPosition(E); k.matrixWorldInverse.copy(k.matrixWorld).invert(); Q.copy(P).sub(E); const cx = Q.dot(x), cy = Q.y; k.projectionMatrix.makePerspective(cx - W / 2, cx + W / 2, cy + H / 2, cy - H / 2, n, 60); k.projectionMatrixInverse.copy(k.projectionMatrix).invert(); k.near = n; k.far = 60; k.position.copy(E); k.matrixWorldAutoUpdate = false;
    const r = G.r, sc = G.sc, B = G.world.B, tetap = new Set([R.g, G.sky.dome, ...[...G.terr.ch.values()].map((q) => q.m), ...['rumahku', 'rumahbesar'].flatMap((t) => [B[t]?.near?.mesh, B[t]?.far?.mesh])]), H0 = []; for (let o = G.rider.g; o; o = o.parent) tetap.add(o); const hx = R.g.position.x, hz = R.g.position.z;
    for (const o of sc.children) { if (!o.visible || o.isLight || tetap.has(o) || (!o.isMesh && !o.isPoints && !o.isLine && o.children.length && Math.hypot(o.position.x - hx, o.position.z - hz) < 9)) continue; o.visible = false; H0.push(o); }
    const kp = G.rider.kep.visible, ts = G.rider.tasS ? 3 : 0, au = r.shadowMap.autoUpdate, t0 = r.getRenderTarget(); if (!kp) G.rider.fp(false); m.visible = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(sc, k); r.setRenderTarget(t0); r.shadowMap.autoUpdate = au; m.visible = true; if (!kp) G.rider.fp(true, ts); for (const o of H0) o.visible = true;
  }
}
