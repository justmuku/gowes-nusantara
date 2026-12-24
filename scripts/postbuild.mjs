// salin hasil build web (dist/) ke aset APK Android
import { cpSync, rmSync, mkdirSync } from 'fs';
const out = 'android/app/src/main/assets/www';
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true }); cpSync('dist', out, { recursive: true }); rmSync(out + '/bagikan.jpg', { force: true }); rmSync(out + '/hd', { recursive: true, force: true }); // gambar pratinjau tautan dan berkas khusus Ultra (PC) tidak perlu di APK
console.log('dist -> ' + out);
