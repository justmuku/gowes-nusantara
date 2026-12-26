// Joystick (gamepad) untuk bermain, dan panah + Enter / D-pad + A untuk semua menu & dialog.
// Di browser dibaca lewat Gamepad API; di APK dikirim MainActivity lewat window.__pad supaya tombol B tidak dianggap tombol Kembali.
import { meja, ganti } from '../core/alat.js';
import { clamp } from '../core/util.js';
import { T } from '../i18n/bahasa.js';

// nama tombol menurut jenis joysticknya; kunci = nama Xbox
const NAMA = { ps: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', Start: 'Options', Select: 'Share' }, nin: { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', LT: 'ZL', RT: 'ZR', Start: '+', Select: '−' } };
let jenis = ''; export const tb = (k) => NAMA[jenis]?.[k] || k;
// petunjuk tombol: papan ketik (kb) atau joystick (pd), berganti sendiri. pd kosong = tidak ditampilkan saat memakai joystick
export const kbd = (kb, pd = '') => `<kbd data-kb="${kb}" data-pd="${pd}">${meja.pad ? tb(pd) : kb}</kbd>`;
// tombol di sisi kanan HUD: huruf papan ketik -> joystick
const SISI = { P: 'Start', M: 'Select', C: 'R3', H: 'Tahan ←', V: 'Tahan →' };
// lapisan yang bisa dinavigasi, dari yang paling atas. waktu = permainan tetap berjalan di belakangnya
const LAPIS = [['#pilihw'], ['#dlg.on'], ['#tentang'], ['#menu.on'], ['#tata.on'], ['#bengkel.on', 1], ['#jajan.on', 1], ['#ponsel.on', 1], ['#gerak.on', 1], ['#obrol.on', 1], ['#bicara.tny', 1], ['#judul']];
const BISA = 'button,a[href],input,select,[data-a],[data-h]', mati = (v) => (Math.abs(v) < 0.14 ? 0 : (v - Math.sign(v) * 0.14) / 0.86);
export const PETA_PAD = [['Stik kiri', 'Belok, atau jalan kaki'], ['Stik kanan', 'Melihat sekitar'], ['RT', 'Gowes, makin dalam makin kuat'], ['LT', 'Rem, tahan untuk mundur'], ['A', 'Sprint, atau lari'], ['X', 'Aksi'], ['Y', 'Naik/turun sepeda'], ['B', 'Bel'], ['RB', 'Lompat'], ['LB', 'Wheelie'], ['L3', 'Auto gowes'], ['R3', 'Ganti kamera'], ['D-pad ↑↓', 'Pindah gigi'], ['D-pad ←', 'Makan. Tahan untuk HP'], ['D-pad →', 'Minum. Tahan untuk aksi kedua atau gerakan'], ['Start', 'Jeda'], ['Select', 'Peta']];

export class Kendali {
  constructor(G) {
    this.G = G; G.S.set.padG ??= 1; G.S.set.padY ??= 0; this.in = { steer: 0, effort: 0, brake: 0, sprint: false, wheelie: false, lari: false, jx: 0, jy: 0 }; this.b0 = []; this.ul = {}; this.asli = null; this.nama = '';
    window.__pad = (s) => { this.asli = s; if (!s) this.lepas(); };
    addEventListener('gamepadconnected', (e) => this.sambung(e.gamepad.id)); addEventListener('gamepaddisconnected', () => { if (![...(navigator.getGamepads?.() || [])].some(Boolean)) this.lepas(); });
    addEventListener('keydown', (e) => this.kunci(e), true); addEventListener('keydown', () => this.pakai(false), true);
    addEventListener('pointerdown', (e) => { if (e.isTrusted) { this.pakai(false); this.sembunyi(); } }, true); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.sembunyi(); }, true);
  }
  // ---- sambungan ----
  sambung(id) { if (this.nama === id) return; this.nama = id; jenis = /045e|xbox|microsoft|xinput/i.test(id) ? '' : /054c|sony|dualshock|dualsense|playstation|wireless controller/i.test(id) ? 'ps' : /057e|nintendo|joy-con|pro controller/i.test(id) ? 'nin' : ''; if (meja.pad) this.segar(); if (this.G.jalan) this.G.toast('Joystick tersambung. Daftar tombolnya ada di Setelan.', 'ok', 4200); this.G.ui?.isOpen && this.G.ui.tab === 'atur' && this.G.ui.draw(); }
  lepas() { const G = this.G, main = meja.pad; this.nama = ''; this.nol(); this.pakai(false); if (main && G.jalan && !G.paused) { G.ui.open('jeda'); G.toast('Joystick terputus.', 'bad'); } }
  nol() { Object.assign(this.in, { steer: 0, effort: 0, brake: 0, sprint: false, wheelie: false, lari: false, jx: 0, jy: 0 }); }
  // petunjuk di layar mengikuti alat yang terakhir dipakai
  pakai(on) { if (!!meja.pad === on) return; meja.pad = on; document.documentElement.classList.toggle('pad', on); if (on) ganti(true); this.segar(); this.tp = 16; }
  segar() { for (const e of document.querySelectorAll('kbd[data-kb]')) e.textContent = meja.pad ? tb(e.dataset.pd) : e.dataset.kb; for (const e of document.querySelectorAll('.sisi [data-k]')) { e.dataset.k0 ||= e.dataset.k; e.dataset.k = meja.pad ? T(tb(SISI[e.dataset.k0] || '')) : e.dataset.k0; } this.G.hud?.tuts(true); }
  getar(ms) { const g = [...(navigator.getGamepads?.() || [])].find(Boolean); if (meja.pad && this.G.S.set.padG !== 0) g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: Math.min(400, ms * 1.6), strongMagnitude: clamp(ms / 160, 0.15, 0.9), weakMagnitude: clamp(ms / 90, 0.2, 1) })?.catch?.(() => {}); }
  // keadaan joystick yang seragam: b = 17 tombol (0..1), a = [kiri x, y, kanan x, y]
  baca() {
    const n = this.asli; if (n) { if (this.nama !== n.n) this.sambung(n.n || 'Joystick'); const b = Array.from({ length: 17 }, (_, i) => (n.b >> i) & 1); b[6] = Math.max(b[6], n.a[4]); b[7] = Math.max(b[7], n.a[5]); return { b, a: n.a }; }
    let g = null; for (const q of navigator.getGamepads?.() || []) if (q?.connected && (!g || q.timestamp > g.timestamp)) g = q; if (!g) return null; if (this.nama !== g.id) this.sambung(g.id);
    const b = Array.from({ length: 17 }, (_, i) => g.buttons[i]?.value || 0), x = g.axes, a = [x[0] || 0, x[1] || 0, x[2] || 0, x[3] || 0];
    if (g.mapping !== 'standard') { if (x.length > 5) { a[2] = x[2]; a[3] = x[5]; if (Math.abs(x[2]) > 0.95 && Math.abs(x[5]) > 0.95) a[2] = a[3] = 0; } const h = x[9]; if (h !== undefined && h <= 1.01 && !b[12] && !b[13] && !b[14] && !b[15]) { const k = Math.round((h + 1) * 3.5); if (h >= -1.01) { b[12] = +(k === 7 || k < 2); b[15] = +(k > 0 && k < 4); b[13] = +(k > 2 && k < 6); b[14] = +(k > 4 && k < 8); } } }
    return { b, a };
  }
  // ---- tiap gambar ----
  tick(dt) {
    const G = this.G; this.jaga(); if (this.tp > 0 && meja.pad && (this.tp -= dt) <= 0) G.hud?.tuts(true); const P = this.baca(); if (!P) return; const { b, a } = P, ad = b.some((v) => v > 0.4) || a.slice(0, 4).some((v) => Math.abs(v) > 0.45); if (ad) this.pakai(true); if (!meja.pad) { this.b0 = b; return this.nol(); }
    G.audio?.c?.state === 'running' || (b.some((v) => v > 0.5) && G.audio?.init());
    const tekan = (i) => b[i] > 0.5 && !(this.b0[i] > 0.5), lx = mati(a[0]), ly = mati(a[1]), rx = mati(a[2]), ry = mati(a[3]), I = this.in, R = this.akar(), waktu = R && this.wkt, bc = G.cerita?.bc;
    // arah untuk memilih: D-pad selalu, stik kiri hanya saat permainan berhenti
    const ar = R ? (b[12] > 0.5 || (!waktu && ly < -0.6) ? 'u' : b[13] > 0.5 || (!waktu && ly > 0.6) ? 'd' : b[14] > 0.5 || (!waktu && lx < -0.6) ? 'l' : b[15] > 0.5 || (!waktu && lx > 0.6) ? 'r' : '') : ''; if (ar !== this.ar) { this.ar = ar; this.arT = 0.38; if (ar) this.geser(ar); } else if (ar && (this.arT -= dt) <= 0) { this.arT = 0.11; this.geser(ar); }
    if (R) {
      if (tekan(0)) this.tekan(); if (tekan(1)) G.back(); if (R.id === 'menu') { if (tekan(4)) this.tab(-1); if (tekan(5)) this.tab(1); if (tekan(9)) G.ui.close(); if (G.ui.tab === 'peta') { const M = G.ui.mp, z = 1 + (b[7] - b[6]) * dt * 1.8; if (rx || ry || z !== 1) { M.x += rx * dt * 420 / M.s; M.z += ry * dt * 420 / M.s; M.s = clamp(M.s * z, 0.03, 1.2); G.ui.pdr?.(); } } }
      if (ry && G.ui.tab !== 'peta') this.gulung(ry * dt * 1100);
    }
    this.nol(); const main = G.jalan && !G.paused && (!R || waktu); if (!main) this.th = null; else {
      Object.assign(I, { steer: Math.sign(lx) * Math.abs(lx) ** 1.35, effort: b[7] > 0.06 ? 0.2 + 0.8 * b[7] : 0, brake: b[6] > 0.08 ? b[6] : 0, jx: lx, jy: -ly }); if (Math.hypot(lx, ly) > 1) { const l = Math.hypot(lx, ly); I.jx /= l; I.jy /= l; } if (I.brake > 0.3 && G.hud.lock) G.hud.kunci(false);
      if ((rx || ry) && !R) { const k = (v) => Math.sign(v) * Math.abs(v) ** 1.6 * (G.kk.on ? 420 : 620) * (G.S.set.pekaP || 1) * dt; G.look(k(rx), k(ry) * (G.S.set.padY ? -0.7 : 0.7)); }
      if (!R) this.main(b, tekan, lx, dt, bc);
    }
    this.lx = lx; this.b0 = b;
  }
  // tombol saat bermain
  main(b, tekan, lx, dt, bc) {
    const G = this.G, I = this.in, kk = G.kk.on;
    if (G.pembuka.on) { if (tekan(1) || tekan(9)) G.pembuka.lewati(); return; } if (bc) { if (tekan(0) || tekan(2)) G.action(); if (tekan(1)) G.cerita.lewati(); return; }
    if (G.srv.on) { const s = G.srv; if (s.oto) { if (tekan(1)) s.henti(); return; } if (b[0] > 0.5 !== this.b0[0] > 0.5) s.tekan(b[0] > 0.5 ? 1 : 0); const d = lx - (this.lx || 0); if (s.j === 'gosok') { if (Math.abs(d) > 0.02) s.gosok(d * 0.9); } else { s.kunci[-1] = lx < -0.35 || b[14] > 0.5 ? 1 : 0; s.kunci[1] = lx > 0.35 || b[15] > 0.5 ? 1 : 0; } if (tekan(3) && !s.q.usai.disabled) s.sl = 1; if (tekan(2)) s.otomatis(); if (tekan(1)) s.henti(); return; }
    if (G.akt) { const a = G.akt; if (b[0] > 0.5 !== this.b0[0] > 0.5) a.pad ? a.pad(b[0] > 0.5 ? 1 : 0) : a.tekan(b[0] > 0.5 ? 1 : 0); a.sx = lx; a.tombol?.(tekan, b); if (tekan(1)) a.henti(); return; }
    if (G.kamera.on) { const e = G.kamera.el, k = (n) => e.querySelector(`[data-k="${n}"]`)?.click(); if (tekan(0) || tekan(7)) k('jepret'); if (tekan(1)) k('tutup'); if (tekan(2)) k('gaya'); if (tekan(3)) k('balik'); if (b[12] > 0.5 || b[13] > 0.5) { const z = G.kamera.zm; z.value = +z.value + (b[12] > 0.5 ? 70 : -70) * dt; z.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    I.sprint = !kk && b[0] > 0.5; if (I.sprint) I.effort = 1; I.lari = b[0] > 0.5 || b[7] > 0.5; I.wheelie = b[4] > 0.5; const tw = G.ponsel.tw;
    if (tekan(2)) { if (tw) { G.ponsel.tutupTawaran(); tw.cb(); } else G.action(); } if (tekan(1)) { if (tw) G.ponsel.tolak(); else if (!kk) G.bell(); } if (tekan(3)) kk ? G.naikSepeda() : G.turunSepeda(); if (tekan(5)) G.hud.in.hop = true; if (tekan(10) && !kk) G.hud.kunci(!G.hud.lock); if (tekan(11)) G.nextCam();
    if (tekan(12)) G.gear(1); if (tekan(13)) G.gear(-1); this.tahan(14, dt, b, 'l', () => G.bekalCepat('makan'), () => G.bukaHP()); this.tahan(15, dt, b, 'r', () => G.bekalCepat('minum'), () => (G.ak?.length > 1 ? G.action(1) : G.lbr.buka())); if (tekan(8)) G.ui.open('peta'); if (tekan(9)) G.ui.open('jeda');
  }
  // satu tombol untuk dua hal: diketuk, atau ditahan sebentar. Menu yang terbuka karena tahanan tidak ikut membaca arah tombol yang masih ditekan
  tahan(i, dt, b, ar, ketuk, lama) { const H = (this.th ||= {}); if (b[i] > 0.5) { if (H[i] === undefined) { if (this.b0[i] > 0.5) return; H[i] = 0; } if (H[i] >= 0 && (H[i] += dt) > 0.36) { H[i] = -1; this.ar = ar; this.arT = 9; lama(); } } else { if (H[i] >= 0) ketuk(); H[i] = undefined; } }
  // ---- menu & dialog ----
  akar() { for (const [s, w] of LAPIS) { const e = document.querySelector(s); if (e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden') { this.wkt = !!w; return e; } } return null; }
  daftar(R) { return [...R.querySelectorAll(BISA)].filter((e) => !e.disabled && e.offsetWidth > 2 && e.type !== 'file' && e.type !== 'hidden' && getComputedStyle(e).visibility !== 'hidden'); }
  cap(e) { return e ? ['a', 'h', 'g', 'p', 't', 'pil', 'vol', 'peka', 'f'].map((k) => e.dataset?.[k] || '').join('|') + (e.id || '') : ''; }
  awal(R) { const L = this.daftar(R); if (R.id === 'obrol') return L.find((e) => e.dataset.o === 'c') || L[0]; return R.id === 'menu' ? (this.G.ui.tab === 'jeda' && L.find((e) => e.dataset.a === 'tutup')) || L.find((e) => e.closest('.isi2') && !e.classList.contains('keluarm')) || L[0] : L.find((e) => e.matches('.tbl:not(.dua):not(.merah)')) || L.find((e) => e.classList.contains('on')) || L[0]; }
  // sorotan tetap di tempatnya walau isi menu digambar ulang
  jaga() {
    if (!this.nv && !this.s) return; const R = this.akar(); if (R !== this.R) { this.R = R; this.taruh(null); if (R && this.nv && (!this.wkt || meja.pad)) this.taruh(this.awal(R), 1); return; }
    if (this.s && (!this.s.isConnected || !this.s.offsetWidth)) { const k = this.kn, L = R ? this.daftar(R) : [], q = this.kr; this.s = null; let e = L.find((x) => this.cap(x) === k); if (!e && q && L.length) e = L.map((x) => { const r = x.getBoundingClientRect(); return [Math.hypot(r.left - q.left, r.top - q.top), x]; }).sort((a, b) => a[0] - b[0])[0][1]; this.taruh(e, 1); }
  }
  taruh(e, diam) { this.s?.classList.remove('sorot'); this.s = e; if (!e) return; this.kn = this.cap(e); if (this.nv) e.classList.add('sorot'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); this.kr = e.getBoundingClientRect(); if (!diam) this.G.audio?.blip?.(560, 0.03, 0.022, 'triangle', 620); }
  tampil() { if (this.nv) return; this.nv = true; document.documentElement.classList.add('nav'); this.s?.isConnected && this.s.classList.add('sorot'); }
  sembunyi() { if (!this.nv) return; this.nv = false; document.documentElement.classList.remove('nav'); this.s?.classList.remove('sorot'); }
  geser(d) {
    const R = this.akar(); if (!R) return; const baru = !this.nv || this.R !== R || !this.s?.isConnected; this.tampil(); if (baru) { const lama = this.R === R && this.s?.isConnected ? this.s : null; this.R = R; return this.taruh(lama || this.awal(R)); }
    const s = this.s; if (s.type === 'range' && (d === 'l' || d === 'r')) { s.value = +s.value + (d === 'r' ? 1 : -1) * (+s.step || 1) * (+s.step ? 1 : 5); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const c = s.getBoundingClientRect(), v = d === 'u' || d === 'd', m = d === 'l' || d === 'u' ? -1 : 1, mid = (r) => (v ? (r.top + r.bottom) / 2 : (r.left + r.right) / 2); let n = null, best = 1e9;
    for (const e of this.daftar(R)) { if (e === s || e.contains(s) && v) continue; const r = e.getBoundingClientRect(), jauh = (mid(r) - mid(c)) * m; if (jauh < 3) continue; const maju = Math.max(0, v ? (m > 0 ? r.top - c.bottom : c.top - r.bottom) : m > 0 ? r.left - c.right : c.left - r.right), sil = v ? Math.max(0, r.left - c.right, c.left - r.right) : Math.max(0, r.top - c.bottom, c.top - r.bottom), tgh = Math.abs(v ? r.left - c.left : (r.top + r.bottom - c.top - c.bottom) / 2); if (!v && sil > c.height * 0.6) continue; const q = maju + sil * 2.6 + tgh * 0.12 + jauh * 0.08; if (q < best) { best = q; n = e; } }
    if (v && s.type === 'range') { const L = this.daftar(R), t = L[L.indexOf(s) + m]; if (t?.type === 'range') n = t; } // kiri/kanan mengubah nilainya, jadi atas/bawah harus melewati semua penggeser
    if (n) this.taruh(n); else if (v) this.gulung(m * 130);
  }
  gulung(y) { let e = this.s?.isConnected ? this.s : this.akar()?.querySelector('.isi2,.rambu,.lembar'); for (; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { e.scrollTop += y; return; } const t = document.querySelector('html.baca'); if (t) scrollBy(0, y); }
  tekan() { const R = this.akar(); if (!R) return; if (this.R !== R || !this.s?.isConnected) { this.R = R; this.taruh(this.awal(R), 1); } const e = this.s; if (!e) return; if (/^(INPUT|SELECT)$/.test(e.tagName) && e.type !== 'checkbox') { if (e.type !== 'range') e.focus(); return; } this.tampil(); e.click(); }
  tab(n) { const T = [...document.querySelectorAll('#menu .rel button')].filter((e) => e.offsetWidth), i = T.findIndex((e) => e.classList.contains('on')); if (!T.length) return; T[(i + n + T.length) % T.length].click(); this.taruh(null); this.R = this.akar(); if (this.R) this.taruh(this.awal(this.R), 1); }
  // panah, Enter, dan angka di papan ketik
  kunci(e) {
    const G = this.G, t = e.target; if (e.ctrlKey || e.altKey || e.metaKey || (t?.tagName === 'INPUT' && t.type !== 'range') || t?.tagName === 'TEXTAREA') return; const R = this.akar(); if (!R || (G.srv?.on && !R.matches('#dlg,#menu'))) return; const k = e.code, w = this.wkt, habis = () => { e.preventDefault(); e.stopImmediatePropagation(); this.pakai(false); ganti(true); };
    const d = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[k] || (!w && R.id !== 'tentang' && { KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' }[k]); if (d && !(R.id === 'tentang' && !this.nv && (d === 'u' || d === 'd'))) { habis(); return this.geser(d); }
    if (k === 'Enter' || k === 'NumpadEnter' || (k === 'KeyF' && R.id === 'dlg')) { if (w && !this.nv) return; habis(); if (!e.repeat) { const kp = !this.nv && R.id === 'dlg' && R.querySelector('[data-kpot]'); if (kp) R.querySelector('[data-a="dlg:ya"]:not(:disabled)')?.click(); else this.tekan(); } return; }
    if (R.id === 'dlg' && R.querySelector('[data-kpot]') && /^((Digit|Numpad)[0-9]|Backspace)$/.test(k)) { habis(); R.querySelector(`[data-kpd="${k === 'Backspace' ? k : k.slice(-1)}"]`)?.click(); return; }
    if (R.id === 'dlg' && /^(Digit|Numpad)[1-9]$/.test(k)) { habis(); R.querySelectorAll('.deret [data-a]')[+k.slice(-1) - 1]?.click(); return; } if (R.id === 'menu' && !e.repeat && G.jalan && (k === 'KeyP' || (k === 'KeyM' && G.ui.tab === 'peta'))) { habis(); G.ui.close(); return; } // tombol yang membuka juga menutup
    if (R.id === 'menu' && (k === 'KeyQ' || k === 'KeyE') && !e.repeat) { habis(); this.tampil(); this.tab(k === 'KeyE' ? 1 : -1); }
  }
}
