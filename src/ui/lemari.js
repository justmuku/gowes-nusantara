// Lemari pemain (tab Karakter): pilih tokoh, pakaian, rambut, penutup kepala, dan desain baju sendiri. Sekali ketuk langsung terlihat di badan;
// yang belum dimiliki dicoba dulu, lalu bisa dibeli lewat bilah di bawah.
import './lemari.css';
import { TOP, BAWAH, KAKI, KEPALA } from '../bike/rider.js';
import { TOKOH } from '../bike/karakter.js';
import { WARNA } from '../bike/catalog.js';
import { MOTIF, LAMBANG, HURUF, BISA, gambarBaju, bentuk, muatHuruf, warnaDesain } from '../bike/desain.js';
import { rupiah } from '../core/util.js';
import { saringSablon } from '../net/saring.js';
import { SUMBAR } from '../world/daerah.js';
import { I } from './icons.js';
const HARGA = { kemeja: 75000, flanel: 95000, batik: 150000, jersey: 180000, jaket: 165000, panjang: 85000, bib: 160000, sandal: 15000, helm: 150000, jalan: 320000, aero: 650000, kota: 120000, kacamata: 90000, sarung: 60000 };
const RMB = { short01: 'Pendek rapi', short02: 'Cepak', short03: 'Cukur tipis', short04: 'Jabrik', ponytail01: 'Kuncir kuda', bob01: 'Bob', long01: 'Panjang terurai' }, WRMB = ['#14100e', '#1f1a17', '#33241b', '#4a2f1d', '#6a4326', '#8a8a88', '#7a2f22', '#b88a4a'], WKUL = ['#d2a184', '#c39066', '#b58058', '#a87450', '#94623f', '#7e5439', '#6a4530', '#553726'], WBAJU = [...WARNA, '#e8456b', '#ff8a5c', '#c8e04a', '#19c2a0', '#46b8f0', '#8e7cf0', '#4a1c28', '#1c3a2e'];
// bagian lemari: nama, bidikan kamera
const BAG = { tokoh: ['Tokoh', 'utuh'], rambut: ['Rambut', 'kepala'], kepala: ['Kepala', 'kepala'], lain: ['Lainnya', 'atas'], atasan: ['Atasan', 'atas'], desain: ['Desain', 'atas'], bawahan: ['Bawahan', 'bawah'], kaki: ['Alas kaki', 'kaki'] }, ISI = { atasan: TOP, bawahan: BAWAH, kaki: KAKI, kepala: KEPALA }, SAKLAR = { kacamata: 1, sarung: 1, kerudung: 1 };
const kunci = (g, k, id) => (k === 'rambut' ? `rb:${g.karakter}:${id}` : k === 'motif' ? 'mt:' + id : id), harga = (k, id) => (k === 'rambut' ? (+id ? 25000 : 0) : k === 'motif' ? MOTIF[id]?.[1] || 0 : k === 'kerudung' ? 0 : HARGA[id] || 0);
const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export class Lemari {
  constructor(ui) { this.ui = ui; this.G = ui.G; this.b = 'atasan'; this.ds = 'motif'; this.w = {}; this.kc = new Map(); }
  get g() { return this.G.S.gaya; }
  get kini() { return this.ui.coba || this.g; } // yang sedang terlihat di badan
  bidik(b) { this.G.pgg.bidik(b); }
  punya(k, id) { return !harga(k, id) || !!this.G.S.punya[kunci(this.g, k, id)]; }
  // belum terbuka: teks alasannya
  terkunci(k, id) { const S = this.G.S; if (k === 'kepala' && id === 'kerucut' && !S.punya.kerucut) return 'Hadiah Tahun Baru'; if (k === 'motif' && MOTIF[id]?.[2] === 'sumbar' && !SUMBAR && !S.bebas?.sumbar) return 'Terbuka setelah kamu sampai di Sumatera Barat'; return ''; }
  // ---- halaman ----
  html() {
    const g = this.g, b = this.b; let h = this.ui.atas(b === 'desain' ? 'Desain' : 'Karakter') + (b === 'desain' ? '' : `<div class="lmkat">${Object.entries(BAG).map(([i, q]) => `<button class="${i === b ? 'on' : ''}" data-a="lm:b:${i}">${q[0]}</button>`).join('')}</div>`);
    if (b === 'tokoh') h += `<div class="lmk lebar">${Object.entries(TOKOH).map(([i, t]) => `<button class="${i === g.karakter ? 'on' : ''}" data-a="lm:tokoh:${i}"><b>${t.nama}</b><small>${t.ket}</small></button>`).join('')}</div>` + this.warna([['kulit', 'Warna kulit', WKUL]]);
    else if (b === 'desain') h += this.desain();
    else { const L = b === 'rambut' ? TOKOH[g.karakter].rambut.map((r, i) => ['rambut', i, RMB[r]]) : b === 'lain' ? [['kacamata', 'kacamata', 'Kacamata balap'], ['sarung', 'sarung', 'Sarung tangan']] : Object.entries(ISI[b]).map(([i, n]) => [b, i, n]); if (b === 'kepala' && g.karakter === 'wanita') L.push(['kerudung', 'kerudung', 'Kerudung']);
      h += `<div class="lmk">${L.map((q) => this.kartu(...q)).join('')}</div>`; const W = { atasan: [['baju', 'Warna utama'], ['aksen', 'Warna aksen']], bawahan: [['celana', 'Warna']], kaki: [['sepatu', 'Warna']], kepala: [['helm', 'Topi & helm'], ...(g.karakter === 'wanita' && g.kerudung ? [['warnaKerudung', 'Kerudung']] : [])], rambut: [['warnaRambut', 'Warna rambut', WRMB]] }[b]; if (W) h += this.warna(W); if (b === 'atasan' && BISA[g.atasan]) h += `<button class="tbl dua lmd" data-a="lm:b:desain">Desain baju sendiri</button>`; }
    return h + this.beli();
  }
  kartu(k, id, nm) { const g = this.g, c = this.kini, sk = SAKLAR[k], sama = (q) => (sk ? !!q[k] : String(q[k] ?? 0) === String(id)), on = sama(g), cb = !!this.ui.coba && sama(c) && !on, kc = this.terkunci(k, id), p = this.punya(k, id); return `<button class="${on ? 'on' : cb ? 'cb' : ''}" data-a="lm:pakai:${k}:${id}"><b>${nm}</b><small>${cb ? 'Sedang dicoba' : on ? (sk ? 'Dipakai, ketuk untuk melepas' : 'Dipakai') : kc || (p ? 'Milikmu' : rupiah(harga(k, id)))}</small></button>`; }
  // satu kelompok warna: titik-titik warna, atau racikan sendiri. L: [kunci, nama, daftar warna]
  warna(L) {
    const g = this.kini, b = this.b, k = L.some((q) => q[0] === this.w[b]) ? this.w[b] : L[0][0], q = L.find((z) => z[0] === k), D = q[2] || WBAJU, v = warnaKini(g, k), rc = !q[2] && this.rc === k, [H, S, V] = keHsv(v);
    return `<div class="lmw">${L.length > 1 ? `<div class="lmc">${L.map(([i, n]) => `<button class="${i === k ? 'on' : ''}" data-a="lm:w:${i}"><i style="background:${warnaKini(g, i)}"></i>${n}</button>`).join('')}</div>` : `<h3>${q[1]}</h3>`}${rc ? `<div class="lmr" style="--c:${v};--h:hsl(${H},100%,50%)"><label><span>Rona</span><input type="range" class="rn" min="0" max="359" value="${Math.round(H)}" data-rc="h" aria-label="Rona"></label><label><span>Pekat</span><input type="range" class="pk" min="0" max="100" value="${Math.round(S * 100)}" data-rc="s" aria-label="Pekat"></label><label><span>Terang</span><input type="range" class="tr" min="4" max="100" value="${Math.round(V * 100)}" data-rc="v" aria-label="Terang"></label><button class="tbl dua kecil2" data-a="lm:rc:${k}">Pilih dari daftar</button></div>` : `<div class="warna">${D.map((c) => `<button class="${c === v ? 'on' : ''}" style="background:${c}" data-a="lm:warna:${k}:${c}" aria-label="Warna ${c}"></button>`).join('')}</div>${q[2] ? '' : `<button class="lmx ${D.includes(v) ? '' : 'on'}" data-a="lm:rc:${k}"><i></i>Racik warna sendiri</button>`}`}</div>`;
  }
  // bilah beli: muncul saat mencoba yang belum dimiliki
  beli() { const m = this.mau; if (!m || !this.ui.coba) return ''; const kc = this.terkunci(m.k, m.id), p = harga(m.k, m.id), ada = this.G.S.uang >= p; return `<div class="lmbeli"><div><b>${m.nama}</b><small>${kc || (ada ? rupiah(p) : 'Kurang ' + rupiah(p - this.G.S.uang))}</small></div><button class="tbl dua kecil2" data-a="lm:batal">Batal</button>${kc ? '' : `<button class="tbl kecil2" data-a="lm:beli" ${ada ? '' : 'disabled'}>Beli</button>`}</div>`; }
  // ---- desain baju ----
  desain() {
    const g = this.kini, d = this.ds, kb = `<button class="lmu" data-a="lm:b:atasan" aria-label="Kembali ke Atasan">${I.kiri || '‹'}</button>`; if (!BISA[g.atasan]) return `<div class="lms">${kb}<b>Pilih baju dulu</b></div><p class="lmp">Desain sendiri bisa dipasang di kaos, jersey, dan jaket. Yang sedang kamu pakai ${TOP[g.atasan].toLowerCase()}.</p><div class="lmk">${['kaos', 'jersey', 'jaket'].map((i) => this.kartu('atasan', i, TOP[i])).join('')}</div>`;
    let h = `<div class="lms">${kb}${[['motif', 'Motif'], ['warna', 'Warna'], ['tulis', 'Tulisan'], ['lambang', 'Lambang']].map(([i, n]) => `<button class="${i === d ? 'on' : ''}" data-a="lm:ds:${i}">${n}</button>`).join('')}</div>`;
    if (d === 'motif') h += `<div class="lmm">${Object.entries(MOTIF).map(([i, q]) => { const on = (this.g.motif || 'asli') === i, cb = !on && (g.motif || 'asli') === i, kc = this.terkunci('motif', i), p = this.punya('motif', i); return `<button class="${on ? 'on' : cb ? 'cb' : ''} ${kc ? 'kc' : ''}" data-a="lm:pakai:motif:${i}"><u data-mt="${i}"></u><b>${q[0]}</b>${on || (p && !kc) ? '' : `<small>${kc ? 'Terkunci' : rupiah(q[1])}</small>`}</button>`; }).join('')}</div>`;
    else if (d === 'warna') h += this.warna([['baju', 'Utama'], ['aksen', 'Kedua'], ['warnaTiga', 'Ketiga'], ['warnaTulis', 'Tulisan']]) + `<div class="lmt2"><button class="tbl dua kecil2" data-a="lm:tukar">Tukar warna</button><button class="tbl dua kecil2" data-a="lm:acakw">Acak warna</button></div>`;
    else if (d === 'tulis') h += `<label class="lmi"><span>Nama di punggung</span><input class="isian" data-tl="tNama" maxlength="10" value="${aman(g.tNama)}" placeholder="Contoh: BAGAS" autocomplete="off" spellcheck="false"></label><div class="lmi2"><label class="lmi"><span>Nomor</span><input class="isian" data-tl="tNomor" maxlength="2" inputmode="numeric" value="${aman(g.tNomor)}" placeholder="17" autocomplete="off"></label><label class="lmi"><span>Nama tim di dada</span><input class="isian" data-tl="tTim" maxlength="12" value="${aman(g.tTim)}" placeholder="Contoh: KURIR 7" autocomplete="off" spellcheck="false"></label></div><p class="lmp" data-tk hidden>Tulisan itu tidak bisa dipasang karena mengandung kata kasar.</p><h3>Bentuk huruf</h3><div class="lmh">${Object.entries(HURUF).map(([i, q]) => `<button class="${(g.huruf || 'tegas') === i ? 'on' : ''}" data-a="lm:huruf:${i}" style="font-family:'${q[2]}','Barlow Condensed',sans-serif;font-weight:${q[1]}">${q[0]}</button>`).join('')}</div>` + this.warna([['warnaTulis', 'Warna tulisan']]);
    else h += `<div class="lmg">${Object.entries(LAMBANG).map(([i, n]) => `<button class="${(g.lambang || 'kosong') === i ? 'on' : ''}" data-a="lm:lambang:${i}" aria-label="${n}"><u data-lb="${i}"></u></button>`).join('')}</div>${g.lambang && g.lambang !== 'kosong' ? `<div class="pil">${[['kecil', 'Kecil di dada kiri'], ['besar', g.atasan === 'jaket' ? 'Besar di punggung' : 'Besar di tengah']].map(([i, n]) => `<button class="${(g.letak || 'kecil') === i ? 'on' : ''}" data-a="lm:letak:${i}">${n}</button>`).join('')}</div>` : ''}` + this.warna([['warnaTulis', 'Warna lambang & tulisan']]);
    return h;
  }
  // setelah halaman terpasang: gambar kecil motif & lambang digambar bertahap supaya HP lemah tidak tersendat
  pasang() {
    this.ui.menu.classList.toggle('beli', !!(this.mau && this.ui.coba));
    const isi = this.ui.isi, g = this.kini, n = (this.nG = (this.nG || 0) + 1); const L = [...isi.querySelectorAll('[data-mt]')], W = JSON.stringify(warnaDesain(g)), D = Math.min(2, devicePixelRatio || 1); if (W !== this.kW) { this.kW = W; this.kc.clear(); }
    const satu = (u) => { const i = u.dataset.mt; let c = this.kc.get(i); if (!c) { c = document.createElement('canvas'); c.width = Math.round(80 * D); c.height = Math.round(76 * D); gambarBaju(c, { ...g, motif: i, tNama: '', tNomor: '', tTim: '', lambang: i === 'asli' ? 'sepeda' : 'kosong', letak: 'besar', warnaTulis: i === 'asli' ? g.aksen : g.warnaTulis }); this.kc.set(i, c); } u.replaceChildren(c); };
    const jln = () => { if (n !== this.nG) return; const t = performance.now(); while (L.length && performance.now() - t < 9) satu(L.shift()); if (L.length) requestAnimationFrame(jln); }; for (let i = 0; i < L.length; i++) if (this.kc.has(L[i].dataset.mt)) { satu(L[i]); L.splice(i--, 1); } jln();
    for (const u of isi.querySelectorAll('[data-lb]')) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = Math.round(44 * D); if (u.dataset.lb === 'kosong') { x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2.4 * D; x.beginPath(); x.arc(22 * D, 22 * D, 12 * D, 0, 7); x.moveTo(13.6 * D, 30.4 * D); x.lineTo(30.4 * D, 13.6 * D); x.stroke(); } else { x.fillStyle = '#fbfaf4'; bentuk(x, u.dataset.lb, 22 * D, 22 * D, 16 * D); } u.append(c); }
    if (this.b === 'desain' && this.ds === 'tulis') Object.keys(HURUF).forEach(muatHuruf);
    if (!this.dgr) { this.dgr = 1; isi.addEventListener('input', (e) => this.ketik(e)); isi.addEventListener('focusin', (e) => { const k = e.target.dataset?.tl; if (k) this.bidik(k === 'tTim' ? 'atas' : 'punggung'); }); isi.addEventListener('change', (e) => { if (e.target.dataset?.tl || e.target.dataset?.rc) this.G.save(); }); }
  }
  // ---- isian & geseran ----
  ketik(e) {
    const el = e.target, k = el.dataset?.tl, r = el.dataset?.rc; if (this.ui.tab !== 'karakter') return;
    if (k) { const v = k === 'tNomor' ? el.value.replace(/\D/g, '').slice(0, 2) : el.value.replace(/[^\p{L}\p{N} .'&-]/gu, '').replace(/\s+/g, ' ').trimStart(); if (k === 'tNomor' && v !== el.value) el.value = v; const b = saringSablon(v, k === 'tTim' ? 12 : 10), n = this.ui.isi.querySelector('[data-tk]'); if (n) n.hidden = !!b || !v.trim(); this.ubah({ [k]: b }, 160); }
    else if (r) { const w = this.rc, q = (this.hv ||= {}); if (q.k !== w || !q.z) { const [h, s, v] = keHsv(warnaKini(this.kini, w)); Object.assign(q, { k: w, h, s, v, z: 1 }); } q[r] = r === 'h' ? +el.value : el.value / 100; const c = dariHsv(q.h, q.s, q.v), box = el.closest('.lmr'); box.style.setProperty('--c', c); box.style.setProperty('--h', `hsl(${q.h},100%,50%)`); const t = this.ui.isi.querySelector('.lmc .on i'); if (t) t.style.background = c; this.ubah({ [w]: c }, 90); }
  }
  // ganti isi gaya sekarang (dan yang sedang dicoba), terlihat di badan setelah jeda kecil
  ubah(o, jeda = 0) { Object.assign(this.g, o); if (this.ui.coba) Object.assign(this.ui.coba, o); clearTimeout(this.tu); const f = () => this.G.gantiGaya(this.kini); jeda ? (this.tu = setTimeout(f, jeda)) : f(); }
  lepasCoba() { this.mau = null; if (this.ui.coba) { this.ui.coba = null; this.G.gantiGaya(); } }
  // ---- tombol ----
  aksi([a, k, id]) {
    const G = this.G, S = G.S, g = this.g, ui = this.ui; switch (a) {
      case 'b': if (!BAG[k]) return; this.lepasCoba(); this.b = k; this.rc = null; ui.isi.scrollTop = 0; this.bidik(k === 'desain' ? this.sudutDesain() : BAG[k][1]); break;
      case 'ds': this.ds = k; this.rc = null; ui.isi.scrollTop = 0; this.bidik(this.sudutDesain()); break;
      case 'tokoh': if (!TOKOH[k] || k === g.karakter) return; g.karakter = k; g.rambut = 0; if (k !== 'wanita') g.kerudung = 0; ui.coba = null; G.gantiGaya(); G.save(); break;
      case 'pakai': { const sk = SAKLAR[k], v = sk ? (g[k] ? 0 : 1) : k === 'rambut' ? +id : id, o = { [k]: v }; if (k === 'rambut') Object.assign(o, { kerudung: 0 }, this.punya(k, id) ? {} : { kepala: 'polos' }); if (this.punya(k, id) && !this.terkunci(k, id)) { this.mau = null; ui.coba = null; if (this.b === 'kepala' && k === 'kepala') this.bidik('kepala'); Object.assign(g, o); G.gantiGaya(); G.save(); } else { const nm = k === 'motif' ? MOTIF[id][0] : k === 'rambut' ? RMB[TOKOH[g.karakter].rambut[id]] : ISI[k]?.[id] || { kacamata: 'Kacamata balap', sarung: 'Sarung tangan' }[id]; if (this.mau?.k === k && this.mau.id === id) { this.lepasCoba(); break; } this.mau = { k, id, o, nama: nm }; ui.coba = { ...g, ...o }; G.gantiGaya(ui.coba); } break; }
      case 'beli': { const m = this.mau; if (!m || this.terkunci(m.k, m.id)) return; const h = harga(m.k, m.id); if (!G.bayar(h)) { ui.kabar('Uangmu belum cukup.'); break; } G.audio.duit(); G.toast('Terbeli!', 'ok'); S.punya[kunci(g, m.k, m.id)] = 1; Object.assign(g, m.o); if (m.k === 'rambut' && g.kepala !== 'polos' && !S.gaya.kepala) g.kepala = 'polos'; this.mau = null; ui.coba = null; G.gantiGaya(); G.save(); break; }
      case 'batal': this.lepasCoba(); break; case 'w': this.w[this.b] = k; this.rc = null; this.hv = null; if (this.b === 'desain') this.bidik(k === 'warnaTulis' && (g.tNama || g.tNomor) ? 'punggung' : 'atas'); break;
      case 'rc': this.rc = this.rc === k ? null : k; this.hv = null; break; case 'warna': this.ubah({ [k]: id }); G.save(); break;
      case 'tukar': { const w = warnaDesain(g); this.ubah({ baju: w.b, aksen: w.d, warnaTiga: w.a }); G.save(); break; } case 'acakw': { const R = () => WBAJU[(Math.random() * WBAJU.length) | 0], L = []; while (L.length < 3) { const c = R(); if (L.every((q) => jarak(q, c) > 0.24)) L.push(c); } this.ubah({ baju: L[0], aksen: L[1], warnaTiga: L[2], warnaTulis: jarak('#f2f0ea', L[0]) > jarak('#14171a', L[0]) ? '#f2f0ea' : '#14171a' }); G.save(); break; }
      case 'huruf': if (HURUF[k]) { this.ubah({ huruf: k }); G.save(); this.bidik(g.tNama || g.tNomor || !g.tTim ? 'punggung' : 'atas'); } break; case 'lambang': if (LAMBANG[k]) { this.ubah({ lambang: k }); G.save(); this.bidik(g.letak === 'besar' && g.atasan === 'jaket' ? 'punggung' : 'atas'); } break; case 'letak': this.ubah({ letak: k === 'besar' ? 'besar' : 'kecil' }); G.save(); this.bidik(k === 'besar' && g.atasan === 'jaket' ? 'punggung' : 'atas'); break;
      default: return;
    } ui.draw();
  }
  sudutDesain() { return this.ds === 'tulis' ? 'punggung' : 'atas'; }
}
const warnaKini = (g, k) => g[k] || { warnaTiga: '#f2f0ea', warnaTulis: '#f2f0ea' }[k] || '#888888';
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), jarak = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot((p[0] - q[0]) * 0.55, (p[1] - q[1]) * 0.77, (p[2] - q[2]) * 0.33); };
const keHsv = (c) => { const [r, g, b] = rgb(c), v = Math.max(r, g, b), d = v - Math.min(r, g, b); return [d ? ((v === r ? (g - b) / d + 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) * 60 : 0, v ? d / v : 0, v]; }, dariHsv = (h, s, v) => '#' + [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }).join('');
