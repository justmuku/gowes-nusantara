// Ikon tempat di peta kecil & peta besar: lencana bulat berwarna dengan gambar tempatnya. Digambar sekali lalu disimpan.
// f = isi, s = garis (w tebalnya), x = lubang berisi warna lencana, c = garis berwarna lencana, e = bulir [x, y, rx, ry, putar]
const HJ = '#17895a', AL = '#4c8f2f', LT = '#2484c6', MK = '#e2691f', SJ = '#8b5a34', KN = '#f6c21a', MR = '#d8342a', UN = '#6d5bb8', AP = '#0f9d8c', GL = '#20190a';
const G = {
  masjid: { b: HJ, f: 'M12 3.600c.3 2.400 5.700 3.900 5.700 8.200 0 .6-.1 1.200-.3 1.700H6.600c-.2-.5-.3-1.100-.3-1.700 0-4.300 5.400-5.800 5.700-8.200zM5.200 14.600h13.600v6.600h-4.300v-2.400a2.500 2.500 0 0 0-5 0v2.400H5.200zM2 10.200h2v11H2zM20 10.200h2v11h-2zM3 6.200l1.400 3H1.600zM21 6.200l1.400 3h-2.800z' },
  sepeda: { b: KN, g: GL, w: 1.9, s: 'M9.700 15.800a3.900 3.900 0 1 1-7.800 0 3.900 3.900 0 0 1 7.800 0zM22.100 15.800a3.900 3.900 0 1 1-7.800 0 3.900 3.900 0 0 1 7.800 0zM5.800 15.800l3.500-7h6.200l2.700 7M9.300 8.800l3 7H5.800M12.300 15.800l3.200-7M15.500 8.800l-1-3h3M7.600 6.300h3.200' },
  warung: { b: MK, f: 'M4 3.800h16l1.900 5.400a2.500 2.500 0 0 1-4.900.7 2.600 2.600 0 0 1-5 0 2.600 2.600 0 0 1-5 0 2.500 2.500 0 0 1-4.900-.7zM4 13h2.200v2.600h11.600V13H20v8H4z' },
  kopi: { b: MK, f: 'M3.800 9.200h12.600v6.200a4.700 4.700 0 0 1-4.700 4.700H8.500a4.700 4.700 0 0 1-4.700-4.700z', w: 1.900, s: 'M16.400 11h1.700a2.600 2.600 0 0 1 0 5.200h-1.900M8 3.400c-1.200 1.300 1.200 2.200 0 3.600M12.200 3.400c-1.200 1.300 1.200 2.200 0 3.600' },
  sembako: { b: MK, f: 'M2.800 10h18.400l-2 9.200a2.200 2.200 0 0 1-2.200 1.800H7a2.200 2.200 0 0 1-2.200-1.800z', w: 2, s: 'M7.300 9.600l3.200-5.800M16.700 9.600l-3.200-5.800', c: 'M9 13v4.600M12 13v4.600M15 13v4.600' },
  mangkok: { b: MK, f: 'M2.600 12h18.800c0 3.700-2.200 6.700-5.500 8.100v1.100H8.100v-1.100C4.800 18.700 2.600 15.700 2.600 12z', e: [[7.700, 9.300, 2.300, 2.300, 0], [12.400, 8.200, 2.700, 2.700, 0], [17, 9.500, 2, 2, 0]] },
  piring: { b: MK, w: 2, s: 'M7.500 9.800v11M4.900 3.400v3.900a2.600 2.600 0 0 0 5.200 0V3.400M7.500 3.400v6M16.700 11v9.800', e: [[16.700, 7.300, 3, 4.100, 0]] },
  apotek: { b: AP, f: 'M9 3.200h6V9h5.800v6H15v5.800H9V15H3.200V9H9z' },
  tugu: { b: SJ, f: 'M12 1.800l2 3 1.100 11.400H8.900L10 4.800zM7.200 17.400h9.600v1.700H7.200zM5 20h14v2H5z' },
  menara: { b: UN, f: 'M5.600 5.200L12 2.200l6.400 3v1.500H5.600zM7 7.600h10v4.200H7z', w: 1.800, s: 'M8 11.800L5.700 21.600M16 11.800l2.300 9.800M7.400 14.600l9.300 4.300M16.600 14.600l-9.300 4.300' },
  mercusuar: { b: LT, f: 'M9.500 8.200h5L16.200 22H7.800zM8.800 5.200h6.400v2.200H8.800zM12 1.800l3.400 2.700H8.600z', w: 1.800, s: 'M6.300 5.500L2.500 4.200M6.300 7.200L2.500 8.700M17.700 5.500l3.800-1.300M17.700 7.200l3.800 1.500', c: 'M8.900 12.400h6.200M8.400 17h7.200' },
  daun: { b: AL, f: 'M20.800 3.200c.8 9.400-3 15.600-10.400 15.600-2 0-3.800-.7-5-1.900C2.300 10.900 8.300 3.700 20.800 3.200z', w: 2, s: 'M3 21.400l3.700-4.600', c: 'M6.700 16.800c2.300-3.200 5.200-5.900 8.900-8' },
  pinus: { b: AL, f: 'M12 1.600l4.800 6.200h-2.300l4.200 5.200h-2.600l4.100 5.200H3.800L7.900 13H5.300l4.200-5.200H7.200zM10.700 18.200h2.600V22h-2.600z' },
  gapura: { b: SJ, f: 'M10.600 21.800H2.800v-2.600h1.300v-4.100h1.200v-3.600h1.300V8.100h1.300V5h1.300V2.400h1.400zM13.400 21.800h7.800v-2.600h-1.300v-4.100h-1.200v-3.600h-1.300V8.100h-1.300V5h-1.300V2.400h-1.400z' },
  pantai: { b: LT, f: 'M2.700 11.600a9.300 9.300 0 0 1 18.600 0c-1.500-1.400-3.200-1.400-4.650 0-1.500-1.400-3.200-1.400-4.650 0-1.500-1.400-3.200-1.400-4.650 0-1.500-1.400-3.200-1.400-4.650 0z', w: 1.900, s: 'M12 11.600v6M2.600 20.400c1.600-1.400 3.100-1.400 4.700 0s3.100 1.400 4.700 0 3.100-1.400 4.700 0 3.100 1.400 4.700 0' },
  sawah: { b: AL, w: 1.900, s: 'M6 21.800C7 15 10 9 16.500 4', e: [[17.700, 3.600, 1.500, 2.700, 0.9], [12.700, 4.800, 1.500, 2.700, 0.15], [18.300, 8.300, 1.500, 2.700, 1.450], [9.700, 8.500, 1.500, 2.700, 0], [15.800, 12.300, 1.500, 2.700, 1.450], [7.200, 12.800, 1.500, 2.700, -0.1], [13.200, 16.400, 1.500, 2.700, 1.400]] },
  jangkar: { b: LT, w: 2.200, s: 'M14.200 5a2.200 2.200 0 1 1-4.400 0 2.200 2.200 0 0 1 4.400 0zM12 7.400v13.200M7.800 11h8.400M3.900 14.200c.5 4 3.800 6.500 8.100 6.500s7.600-2.500 8.100-6.500M2.300 16.600l1.600-2.400 2.500 1.500M21.700 16.600l-1.600-2.400-2.500 1.500' },
  kapal: { b: LT, f: 'M2 14.400h20L19 21H5.400zM5.400 9.200h9v4.200h-9zM15.600 10.700h3.600v2.700h-3.600zM7 4.300h2.800v4H7zM11.200 5.400h2.300v2.900h-2.300z' },
  kawah: { b: MR, f: 'M8.300 9.600l1.900 1.900 1.800-1.700 1.800 1.700 1.900-1.900L22.300 21.300H1.700z', w: 1.900, s: 'M10.600 6.800c-1.700-1.500.5-2.600.4-4.400M14 6.800c1.600-1.500-.3-2.500.5-4' },
  telaga: { b: LT, f: 'M2.200 10.600L8.400 3l3.600 4.300 2.600-2.600 7.200 5.900z', w: 1.900, s: 'M2.600 14.600c1.600-1.300 3.100-1.300 4.700 0s3.100 1.300 4.700 0 3.100-1.300 4.700 0 3.100 1.300 4.700 0M2.600 19.200c1.600-1.300 3.100-1.300 4.700 0s3.100 1.300 4.700 0 3.100-1.300 4.700 0 3.100 1.300 4.700 0' },
  candi: { b: SJ, f: 'M12 1.500l1.700 3.300h-3.400zM9.400 5.400h5.200v2.500H9.400zM7.700 8.600h8.600v2.700H7.700zM6 12h12v3H6zM4.200 15.800h15.600v6h-5.400v-3.200a2.400 2.400 0 0 0-4.800 0v3.200H4.200z' },
  sabana: { b: '#b98a22', f: 'M2 10c1.500-3.400 5.500-5.700 10-5.700S20.500 6.600 22 10c-3 1.300-6.300 1.700-10 1.700S5 11.300 2 10z', w: 2, s: 'M12 21V11.500M12 16.200l-4.200-4.700M12 14.600l4-3.600M4.500 21h15' },
  pasir: { b: '#b98a22', f: 'M1.500 20.800C5 13.400 8.200 11 10.700 13.300s5.200 2.900 7.200 1.400 3.400-.6 4.600 1.300v4.800z', e: [[16.600, 6.600, 3.100, 3.100, 0]] },
  karst: { b: '#5d7484', f: 'M1.700 21.400L5.200 9.400 8 6.400l2.400 6.800L12.900 3.700 16 2.400l2.400 9 1.700-1.600 2.300 11.600z' },
  benteng: { b: SJ, f: 'M2.800 4.600h3.300v2.600h2.500V4.600h3.300v2.600h.2V4.600h3.300v2.600h2.500V4.600h3.300v16.800h-6.600v-4.200a2.600 2.600 0 0 0-5.200 0v4.200H2.800z' },
  jam: { b: SJ, w: 2.300, s: 'M20.600 12a8.600 8.600 0 1 1-17.200 0 8.600 8.600 0 0 1 17.200 0zM12 6.800V12l3.700 2.400' },
  jembatan: { b: LT, w: 2, s: 'M1.800 16.800h20.400M6.500 4.600v16M17.500 4.600v16M1.800 13.400c2.700-1.100 4.200-4.200 4.700-7.400 1 5.300 3.400 7.700 5.500 7.700s4.500-2.400 5.500-7.700c.5 3.200 2 6.300 4.700 7.400' },
  sirkuit: { b: MR, w: 2.900, s: 'M7 19.700h9.300a4.500 4.500 0 0 0 1.500-8.700c-2-.8-2.100-2-1.100-3.500 1.200-1.800 0-4-2.500-4H8.600C5.200 3.500 3.200 6 3.200 9v6.500c0 2.700 1.500 4.200 3.800 4.200z' },
  balap: { b: MR, w: 2.200, s: 'M4.600 2.600v19', f: 'M6 3.200h15.400v11.200H6z', x: 'M6 3.200h3.850v3.730H6zM13.700 3.200h3.850v3.730H13.700zM9.850 6.930h3.850v3.730H9.850zM17.550 6.930h3.850v3.730h-3.850zM6 10.660h3.850v3.740H6zM13.700 10.660h3.850v3.740H13.700z' },
  paket: { b: KN, g: GL, f: 'M2.800 7.800L12 3l9.200 4.800v8.600L12 21.400l-9.200-5z', c: 'M2.800 7.800l9.200 4.800 9.200-4.800M12 12.600v8.800M7.200 5.500l9.300 4.900' },
  rumah: { b: KN, g: GL, f: 'M12 2.600L1.900 11.200h2.900v9.900h5v-6h4.400v6h5v-9.900h2.900z' },
  tujuan: { b: KN, g: GL, f: 'M12 2.200a7.200 7.200 0 0 1 7.200 7.200c0 4.700-7.200 12.400-7.200 12.400S4.800 14.100 4.800 9.400A7.200 7.200 0 0 1 12 2.200z', x: 'M14.700 9.400a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 0 1 5.400 0z' },
  tanya: { b: LT, f: 'M10.200 3h3.600l-.5 11h-2.600zM14 18.900a2 2 0 1 1-4 0 2 2 0 0 1 4 0z' },
};
const NAMA = [[/pantai/i, 'pantai'], [/kebun teh/i, 'daun'], [/hutan|pinus/i, 'pinus'], [/sawah/i, 'sawah'], [/pelabuhan/i, 'kapal'], [/kawah/i, 'kawah'], [/telaga/i, 'telaga'], [/sabana/i, 'sabana'], [/pasir/i, 'pasir'], [/karst/i, 'karst'], [/jembatan/i, 'jembatan'], [/sirkuit/i, 'sirkuit']], JENIS = { tokosepeda: 'sepeda', menarajam: 'jam' };
// ikon untuk tempat wisata [jenis, nama, …]: yang jenisnya khas dulu, sisanya dari namanya
export const ikonLM = (l) => (l[0] !== 'papanwisata' && l[0] !== 'menara' && l[0] !== 'tribun' && G[JENIS[l[0]] || l[0]] ? JENIS[l[0]] || l[0] : NAMA.find(([r]) => r.test(l[1]))?.[1] || (l[0] === 'menara' ? 'menara' : 'tujuan'));
export const ikonKedai = (k) => (k.obat ? 'apotek' : /kopi/i.test(k.nama) ? 'kopi' : /sembako/i.test(k.nama) ? 'sembako' : /soto|bakso/i.test(k.nama) ? 'mangkok' : /padang/i.test(k.nama) ? 'piring' : 'warung');
const simpan = new Map(), P = (d) => (P.m ||= new Map()).get(d) || (P.m.set(d, new Path2D(d)), P.m.get(d));
// px = garis tengah lencana dalam piksel kanvas; tanda: 1 = sudah dikunjungi (cincin emas + centang)
export function lencana(n, px, tanda = 0) {
  px = Math.round(px); const kk = n + px + '|' + tanda; let c = simpan.get(kk); if (c) return c; const q = G[n] || G.tujuan, pd = Math.ceil(px * 0.12) + 1, W = px + pd * 2; c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), m = W / 2, R = px / 2, g = q.g || '#fff';
  x.beginPath(); x.arc(m, m, R + pd * 0.45, 0, 7); x.fillStyle = 'rgba(8,22,16,.55)'; x.fill(); x.beginPath(); x.arc(m, m, R, 0, 7); x.fillStyle = tanda ? '#f6c21a' : '#fff'; x.fill(); const tb = Math.max(1, px * 0.075); x.beginPath(); x.arc(m, m, R - tb, 0, 7); x.fillStyle = q.b; x.fill();
  const k = (px - tb * 2) * 0.735 / 24; x.save(); x.translate(m - 12 * k, m - 12 * k); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = g; if (q.f) x.fill(P(q.f)); for (const [a, b, rx, ry, r] of q.e || []) { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); x.fill(); } if (q.s) { x.lineWidth = q.w || 2; x.stroke(P(q.s)); } if (q.x) { x.fillStyle = q.b; x.fill(P(q.x)); } if (q.c) { x.strokeStyle = q.b; x.lineWidth = 1.500; x.stroke(P(q.c)); } x.restore();
  if (tanda && px > 26) { const r = px * 0.2, X = m + R * 0.74, Y = m + R * 0.74; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = '#f6c21a'; x.fill(); x.lineWidth = px * 0.03; x.strokeStyle = '#20190a'; x.stroke(); x.beginPath(); x.moveTo(X - r * 0.5, Y); x.lineTo(X - r * 0.1, Y + r * 0.4); x.lineTo(X + r * 0.5, Y - r * 0.38); x.lineWidth = px * 0.065; x.lineCap = x.lineJoin = 'round'; x.stroke(); }
  simpan.set(kk, c); return c;
}
export function cap(c, n, X, Y, px, tanda) { const i = lencana(n, px, tanda); c.drawImage(i, Math.round(X - i.width / 2), Math.round(Y - i.height / 2)); }
export const gambarIkon = (n, px = 44) => lencana(n, px).toDataURL();
export const SEMUA = Object.keys(G);
