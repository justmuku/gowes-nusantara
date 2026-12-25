// salin hasil build web (dist/) ke aset APK Android
import { cpSync, rmSync, mkdirSync, readFileSync } from 'fs';
const out = 'android/app/src/main/assets/www';
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true }); cpSync('dist', out, { recursive: true }); rmSync(out + '/bagikan.jpg', { force: true }); rmSync(out + '/hd', { recursive: true, force: true }); // gambar pratinjau tautan dan berkas khusus Ultra (PC) tidak perlu di APK
console.log('dist -> ' + out);
// penjaga: alamat unduhan pembaruan di game harus sama dengan yang diterima pengunduh Android. Kalau berbeda, pembaruan di dalam aplikasi selalu gagal
{ const js = readFileSync('src/ui/update.js', 'utf8'), jv = readFileSync('android/app/src/main/java/com/muku/gowesnusantara/Pembaru.java', 'utf8'), a = /const SITUS = '([^']+)', UNDUH = SITUS \+ '([^']+)'/.exec(js), b = /String UNDUH = "([^"]+)"/.exec(jv); if (!a || !b || a[1] + a[2] !== b[1] || !js.includes('url: `${UNDUH}?v=')) throw new Error('alamat unduhan di update.js dan Pembaru.java tidak sama'); console.log('alamat pembaruan cocok: ' + b[1]); }
