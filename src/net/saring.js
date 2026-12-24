// Penyaring nama untuk tempat umum (main online, peringkat). Daftar yang sama ada di api/peringkat.js.
const KASAR = /(k[o0]nt[o0]l|m[e3]m[e3]k|ng?[e3]nt[o0]t|bangs[a4]t|j[a4]nc[o0]k|p[e3]p[e3]k|puk[i1]m[a4]k|[a4]nj[i1]ng|b[a4]jing[a4]n|l[o0]nt[e3]|p[e3]l[a4]cur|t[a4][i1]k|fuck|n[i1]gg|b[i1]tch|cunt|p[o0]rn|sh[i1]t|hitler|nazi)/i;
export const saringNama = (s) => { const t = String(s ?? '').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); return t.length < 2 || KASAR.test(t.replace(/[\s_.'-]/g, '')) ? 'Pesepeda' : t; };
