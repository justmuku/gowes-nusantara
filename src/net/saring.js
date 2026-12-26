// Penyaring nama untuk tempat umum (main online, peringkat). Daftar yang sama ada di api/peringkat.js.
const KASAR = /(k[o0]nt[o0]l|m[e3]m[e3]k|ng?[e3]nt[o0]t|bangs[a4]t|j[a4]nc[o0]k|p[e3]p[e3]k|puk[i1]m[a4]k|[a4]nj[i1]ng|b[a4]jing[a4]n|l[o0]nt[e3]|p[e3]l[a4]cur|t[a4][i1]k|fuck|n[i1]gg|b[i1]tch|cunt|p[o0]rn|sh[i1]t|hitler|nazi)/i;
export const saringNama = (s) => { const t = String(s ?? '').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); return t.length < 2 || KASAR.test(t.replace(/[\s_.'-]/g, '')) ? 'Pesepeda' : t; };

// ---- obrolan main online: siapa saja bisa ikut membaca, jadi kata kasar, nomor telepon, surel, dan tautan disamarkan ----
// Dipasang dua kali, di pengirim dan di penerima, supaya kiriman dari aplikasi yang diubah orang tetap tersaring.
const AKAR = 'kontol|kntl|kontl|memek|mmk|ngentot|ngentod|ngntot|entot|ngewe|bangsat|bgst|bngst|jancok|jancuk|jancik|jncok|jembut|pepek|pukimak|kimak|cukimai|pantek|kanciang|bajingan|lonte|pelacur|perek|bokep|colmek|coli|sange|sangek|toket|itil|peler|peju|anjing|anjg|anjeng|anjink|ajg|taik|hitler|nazi'.split('|'), PAS = new Set(['asu', 'dick', 'pusy', 'ashole', 'openbo', 'vcs']);
const LOKAL = new RegExp(`^(di|ke|se|nge|ng|me|meng|ber|ter|si)?(${AKAR.join('|')})(nya|lah|kah|mu|ku|lu|lo|an|in|e)?$`), ASING = /^(mother|bul)?(fuck|fuk|shit|bitch|cunt|fagot|whore|slut|porn)(s|er|ers|ing|in|ed|y|o)?$/, NEG = /^nigg+(a|as|az|ah|er|ers)?$/;
const ANGKA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i' }, huruf = (s) => { s = s.normalize('NFKD').toLowerCase(); if (/[a-z]/.test(s)) s = s.replace(/[!.,?]+$/, '').replace(/[01345789@$!]/g, (c) => ANGKA[c]); return s.replace(/[^a-z]/g, ''); }, rapat = (s) => s.replace(/(.)\1+/g, '$1');
const kotor = (s) => { const a = huruf(s), b = rapat(a); return b.length > 2 && (LOKAL.test(b) || ASING.test(b) || PAS.has(b) || NEG.test(a)); };
// pesan dirapikan dulu: tanpa huruf kendali, pembalik arah tulisan, dan tumpukan tanda baca di satu huruf
export const rapiPesan = (s, n = 120) => [...String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/(\p{M})\p{M}{2,}/gu, '$1').replace(/\s+/g, ' ').trim()].slice(0, n).join('').trim();
// hasil: [teks, 1 kalau ada yang disamarkan]
export function saringPesan(s) {
  const X = '***', asal = s; s = s.replace(/\S+@\S+\.\S+|(https?:\/\/|www\.)\S*|\b(wa\.me|t\.me|youtu\.be|bit\.ly)\S*|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|id|co|io|gg|app|xyz|site|link|info|tv|online|shop)\b(\/\S*)?/gi, X);
  s = s.replace(/\+?\d(?:[\s().\-]{0,2}\d){7,}/g, (m) => { const d = m.replace(/\D/g, ''); return /^[1-9]\d{0,2}(\.\d{3})+$/.test(m) || (d.length < 9 && !/^(\+|0|62)/.test(m)) ? m : X; });
  const K = s.split(' '), H = K.map((k) => kotor(k) || (/[^\p{L}\p{N}]/u.test(k) && k !== X && k.split(/[^\p{L}\p{N}@$!]+/u).some(kotor)));
  for (let i = 0; i < K.length - 1; i++) if (!H[i] && !H[i + 1] && huruf(K[i]).length > 1 && huruf(K[i + 1]).length > 1) { const b = rapat(huruf(K[i]) + huruf(K[i + 1])); if (AKAR.includes(b) || ASING.test(b)) H[i] = H[i + 1] = true; } // kata yang dipotong dua
  for (let i = 0; i < K.length; i++) { let j = i; while (j < K.length && huruf(K[j]).length === 1) j++; if (j - i > 2 && kotor(K.slice(i, j).join(''))) for (let k = i; k < j; k++) H[k] = true; if (j > i) i = j - 1; } // k a t a yang dieja
  s = K.map((k, i) => (H[i] ? X : k)).join(' ').replace(/(\*\*\*)(?: \*\*\*)+/g, X); return [s, s === asal ? 0 : 1];
}
// tulisan di baju: nama punggung & nama tim. Kosong kalau kata kasar, nomor telepon, atau tautan
export const saringSablon = (s, n = 10) => { const t = [...String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} .'&-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, n).join('').trim(); return !t || KASAR.test(t.replace(/[\s.'&-]/g, '')) || kotor(t.replace(/[\s.'&-]/g, '')) || saringPesan(t)[1] ? '' : t; };
