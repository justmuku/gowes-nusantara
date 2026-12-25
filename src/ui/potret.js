// Gambar kecil sebuah model 3D (perabot, hewan, kendaraan) untuk kartu di menu. Digambar sekali di luar layar.
import * as THREE from 'three';
import { RG } from '../gfx/ruangan.js';
let rt, sc, cam, px, N0 = 0;
export function potret(G, geo, { N = 144, az = 0.6, ti = 0.5, z = 1.02, k: kt = 1.04, mat = null } = {}) {
  const r = G.r; if (N0 !== N) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); px = new Uint8Array(N * N * 4); N0 = N; } if (!sc) { sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0xb0a090, 1.7)); const s = new THREE.DirectionalLight(0xfff4e4, 1.9); s.position.set(2.5, 5, 4); sc.add(s, s.target); cam = new THREE.PerspectiveCamera(26, 1, 0.1, 90); }
  geo.computeBoundingBox(); const m = new THREE.Mesh(geo, mat || G.mat), b = geo.boundingBox, c = b.getCenter(new THREE.Vector3()), R = b.getSize(new THREE.Vector3()).length() / 2, D = R / Math.sin(0.227) * z, l = Math.hypot(1, ti); m.frustumCulled = false; sc.add(m); cam.position.set(c.x + D * Math.sin(az) / l, c.y + D * ti / l, c.z + D * Math.cos(az) / l); cam.lookAt(c); cam.updateMatrixWorld();
  const cc = r.getClearColor(new THREE.Color()).getHex(), ca = r.getClearAlpha(), w = RG.uRa.value.w; RG.uRa.value.w = 0; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, px); r.setRenderTarget(null); r.setClearColor(cc, ca); RG.uRa.value.w = w; m.removeFromParent();
  const k = document.createElement('canvas'); k.width = k.height = N; const x = k.getContext('2d'), d = x.createImageData(N, N), f = (v) => 255 * Math.min(1, (v / 255) ** 0.45 * kt); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = ((N - 1 - j) * N + i) * 4, t = (j * N + i) * 4; d.data[t] = f(px[s]); d.data[t + 1] = f(px[s + 1]); d.data[t + 2] = f(px[s + 2]); d.data[t + 3] = px[s + 3]; } x.putImageData(d, 0, 0); return k.toDataURL();
}
