// Kode pindah: simpanan permainan dititipkan sebentar supaya bisa diambil di perangkat lain dengan 6 angka, tanpa akun.
// Sekali diambil isinya langsung dihapus, dan paling lama disimpan 10 menit.
import { DurableObject } from 'cloudflare:workers';
const BERAT = 3e5, LAMA = 6e5; // ukuran titipan paling besar (bita, sudah dipadatkan) dan umurnya (md)
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => HURUF[v % HURUF.length]).join('');

// kode pindah: badan pesan berupa teks biasa, jadi browser tidak perlu bertanya dulu (CORS sederhana)
export async function titipan(req, env, jalur, asal) {
  const h = { 'Access-Control-Allow-Origin': asal || '*', 'Cache-Control': 'no-store', Vary: 'Origin' }, jawab = (o, status = 200) => Response.json(o, { status, headers: h });
  if (req.method !== 'POST') return jawab({ galat: 'cara' }, 405);
  const dari = req.headers.get('X-Asal'), ip = dari ? 'v' + dari.slice(0, 45) : req.headers.get('CF-Connecting-IP') || '', T = env.TITIP.getByName('titip');
  try {
    if (jalur === '/titip') { if (+(req.headers.get('Content-Length') || 0) > BERAT) return jawab({ galat: 'besar' }, 413); const b = new Uint8Array(await req.arrayBuffer()); if (b.length > BERAT) return jawab({ galat: 'besar' }, 413); if (b.length < 40) return jawab({ galat: 'kosong' }, 400); const r = await T.titip(ip, b); return jawab(r, r.galat ? 429 : 200); }
    if (+(req.headers.get('Content-Length') || 0) > 64) return jawab({ galat: 'besar' }, 413); const [kode, kunci] = (await req.text()).slice(0, 64).split(' '); if (!/^\d{6}$/.test(kode)) return jawab({ galat: 'salah' }, 400);
    if (jalur === '/ambil') { const r = await T.ambil(ip, kode); return r.b ? new Response(r.b, { headers: { ...h, 'Content-Type': 'application/octet-stream' } }) : jawab(r, r.galat === 'sering' ? 429 : 404); }
    return jawab({ k: await T.keadaan(kode, kunci || '', jalur === '/batal') });
  } catch (e) { console.error('titip', e?.message); return jawab({ galat: 'sibuk' }, 503); }
}

// Titipan untuk kode pindah. Kodenya hanya 6 angka, jadi tebakan yang salah dihitung per orang dan keseluruhan, dan hitungannya disimpan supaya tidak hilang saat objeknya tidur.
export class Titip extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.kirim = new Map(); }
  sapu(t) { let dekat = 0; for (const k of ['salah', 'salahv']) { const s = this.ctx.storage.kv.get(k); if (s) { if (t - s.t > LAMA) this.ctx.storage.kv.delete(k); else dekat = Math.min(dekat || Infinity, s.t + LAMA); } } for (const [k, v] of this.ctx.storage.kv.list({ prefix: 'k:' })) if (v.t <= t) { this.ctx.storage.kv.delete(k); this.ctx.storage.kv.delete('b:' + k.slice(2)); } else dekat = Math.min(dekat || Infinity, v.t); return dekat; }
  async alarm() { const d = this.sapu(Date.now()); if (d) await this.ctx.storage.setAlarm(d + 1000); }
  // ip berawalan v = lewat jalur kedua (api/pindah.js). Alamat aslinya hanya kiriman, bisa dipalsukan, jadi jalur itu punya hitungan keseluruhan sendiri
  async titip(ip, b) {
    const t = Date.now(), kv = this.ctx.storage.kv; if (ip[0] === 'v') { const v = this.lewat; if (!v || t - v[0] > LAMA) this.lewat = [t, 1]; else if (++v[1] > 80) return { galat: 'sering' }; } if (this.kirim.size > 3000) this.kirim.clear(); const q = this.kirim.get(ip); if (ip && q && t - q[0] < LAMA) { if (++q[1] > 12) return { galat: 'sering' }; } else this.kirim.set(ip, [t, 1]);
    this.sapu(t); if ([...kv.list({ prefix: 'k:' })].length >= 400) return { galat: 'sering' };
    let kode; do kode = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0'); while (kv.get('k:' + kode)); const kunci = acak(12);
    kv.put('b:' + kode, b); kv.put('k:' + kode, { t: t + LAMA, kunci, d: 0 }); if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(t + LAMA + 1000); return { kode, kunci, sisa: LAMA };
  }
  // isi titipan diserahkan sekali saja. Catatan kodenya tinggal sampai habis waktunya, supaya pengirim tahu sudah diambil
  async ambil(ip, kode) {
    const t = Date.now(), kv = this.ctx.storage.kv, jaring = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; const ks = ip[0] === 'v' ? 'salahv' : 'salah'; let s = kv.get(ks); if (!s || t - s.t > LAMA) s = { t, n: 0, ip: {} }; if (s.n >= 200 || (s.ip[jaring] || 0) >= 10) return { galat: 'sering' };
    const v = kv.get('k:' + kode), b = v && !v.d && v.t > t ? kv.get('b:' + kode) : null; if (!b) { s.n++; s.ip[jaring] = (s.ip[jaring] || 0) + 1; kv.put(ks, s); if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(s.t + LAMA + 1000); return { galat: v?.d ? 'terpakai' : 'salah' }; }
    kv.delete('b:' + kode); kv.put('k:' + kode, { ...v, d: 1 }); return { b };
  }
  // untuk pengirim: ada, diambil, atau habis; hapus = batalkan titipannya
  keadaan(kode, kunci, hapus) { const kv = this.ctx.storage.kv, v = kv.get('k:' + kode); if (!v || v.kunci !== kunci || v.t <= Date.now()) return 'habis'; if (v.d) return 'diambil'; if (hapus) { kv.delete('k:' + kode); kv.delete('b:' + kode); return 'habis'; } return 'ada'; }
}
