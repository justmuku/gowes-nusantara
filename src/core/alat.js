// Mengenali tempat bermain: APK, web di HP, web di komputer, atau PWA yang sudah terpasang.
export const app = window.AndroidBridge;
export const WEB = !app && /^https?:$/.test(location.protocol);
const UA = navigator.userAgent, sp = new URLSearchParams(location.search), mm = (q) => matchMedia(q).matches;
export const android = /Android/i.test(UA), ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
export const terpasang = () => sp.has('pwa') || mm('(display-mode: standalone)') || navigator.standalone === true;
// mode komputer: tetikus & papan ketik. Berpindah sendiri begitu layar disentuh atau tombol ditekan
export const meja = { on: sp.has('meja') || (!app && mm('(hover: hover) and (pointer: fine)')), ubah: null, z: 1 };
// kalimat petunjuk menurut alatnya: layar sentuh, papan ketik, atau joystick
export const cara = (sentuh, tombol, stik) => (meja.pad ? stik : meja.on ? tombol : sentuh);
const TUTS = /^(Key[WASDQEFGHJLXBCMPTK]|Arrow|Space|Shift)/;
export function ganti(on) { if (on === meja.on) return; meja.on = on; pasang(); meja.ubah?.(); }
export function pasang() { const e = document.documentElement; e.classList.toggle('desk', meja.on); meja.z = meja.on ? Math.max(1, Math.min(1.9, innerHeight / 760, innerWidth / 1180)) : 1; e.style.setProperty('--uz', meja.z.toFixed(3)); }
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') ganti(false); else if (e.pointerType === 'mouse' && !android && !ios) ganti(true); }, true);
addEventListener('keydown', (e) => { if (TUTS.test(e.code) && e.target?.tagName !== 'INPUT') ganti(true); }, true);
addEventListener('resize', pasang); pasang();
