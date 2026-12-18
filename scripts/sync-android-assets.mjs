// Menyalin game + three.js ke aset Android (jalankan setelah `npm install`).
import fs from 'node:fs';
const out = 'android/app/src/main/assets/www';
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync('public', out, { recursive: true });
fs.mkdirSync(`${out}/vendor/three/addons/environments`, { recursive: true });
fs.copyFileSync('node_modules/three/build/three.module.js', `${out}/vendor/three/three.module.js`);
fs.copyFileSync('node_modules/three/examples/jsm/environments/RoomEnvironment.js', `${out}/vendor/three/addons/environments/RoomEnvironment.js`);
console.log('Aset Android siap di', out);
