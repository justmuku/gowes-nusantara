// Pindah wilayah: tempat mulai di tiap wilayah, tiket pesawat dan kapal, dan perpindahannya.
import { DAERAH, SUMBAR } from '../world/daerah.js';
import { nodes } from '../world/map.js';
// tempat pemain berdiri saat dunia selesai dimuat: posisi tersimpan di wilayah ini, atau tempat tiba
export function titikMulai(G) {
  const S = G.S, w = G.world; if (S.pos && (S.pos.d || 'samudra') === DAERAH) return S.pos;
  if (!SUMBAR) { const h = w.rumahku.find((q) => q.id === 'bapak'); return { x: h.jx, z: h.jz, yaw: h.yaw + Math.PI / 2 }; }
  const n = nodes.termB; return { x: n.x, z: n.z, yaw: Math.PI / 2 };
}
