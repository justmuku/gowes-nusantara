// Wakil: teman online yang ikut bermain, dengan antarmuka yang sama seperti Tokoh (warga). Tubuh, wajah, dan bajunya milik Teman di bareng.js;
// tempat berdiri dan geraknya diatur permainannya, jadi tidak bergantung pada kiriman posisi.
export class Wakil {
  constructor(t, x, z, yaw) { this.t = t; t.tetap = { x, z, yaw }; t.tanpaNama = 1; }
  get b() { return this.t.pn?.R || null; }
  get x() { return this.t.tetap?.x ?? this.t.x; } get z() { return this.t.tetap?.z ?? this.t.z; }
  get yaw() { return this.t.tetap?.yaw ?? 0; } set yaw(v) { if (this.t.tetap) this.t.tetap.yaw = v; }
  get kerja() { return this.t.kerja; } set kerja(f) { this.t.kerja = f; }
  step() {}
  hapus() { const t = this.t; t.kerja = t.tetap = null; t.tanpaNama = 0; }
}
