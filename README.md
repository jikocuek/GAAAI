# Game LIVE TikTok: Seleksi Pegawai Negara Pororo

Game 3D untuk LIVE TikTok. Penonton komen, lalu karakter blocky (gaya Roblox) bernama sesuai username-nya masuk antrean loket.
Petugas menjawab komennya, lalu diputuskan **LULUS** atau **DITOLAK** (ditolak = karakter pecah jadi blok, "oof").
Gift memicu **JOGET MASSAL** dan memaksa pengirimnya lulus.

## Jalankan
Butuh Node.js 20+.

```bash
npm install
npm start                       # mode demo (komen & gift palsu)
TIKTOK_USERNAME=akunmu npm start   # tersambung ke LIVE @akunmu
```
Windows PowerShell: `$env:TIKTOK_USERNAME="akunmu"; npm start`

Buka http://localhost:3000 (tambahkan `?demo` untuk memaksa mode demo). Layar game berukuran portrait 1080x1920.
Di TikTok LIVE Studio, tambahkan sumber **Window/Browser capture** yang menangkap jendela browser itu.

## Ubah isi game
- `public/brain.js`: aturan jawaban petugas (kata kunci -> balasan). Bisa diganti panggilan LLM.
- `public/main.js`: antrean, peluang lulus (`Math.random() < .6`), efek gift, teks HUD.
- `public/kit.js`: kit karakter/properti blocky dari skill `/roblox` (kid, pose, wajah, ruangan).
- `server.js`: jembatan `tiktok-live-connector` -> WebSocket.

## Catatan
- Koneksi ke LIVE memakai library tidak resmi `tiktok-live-connector`; perilakunya bisa berubah kapan saja mengikuti TikTok.
- Proyek ini tidak berafiliasi dengan Roblox Corporation maupun TikTok. Karakter hanya meniru gaya blok, bukan aset Roblox.

## Android (APK lewat GitHub Actions)
Folder `android/` berisi app Android (WebView) yang membawa game ini secara offline.
1. Push repo ke GitHub (branch `main`).
2. Buka tab **Actions** > workflow **Build APK** (jalan otomatis saat push, atau klik *Run workflow*).
3. Unduh artifact `game-live-tiktok-apk` > `app-debug.apk`, lalu pasang di HP.

Saat app dibuka, isi alamat server (`ws://IP-LAPTOP:3000`, laptop menjalankan `TIKTOK_USERNAME=akunmu npm start` di Wi-Fi yang sama), atau pilih **Demo** tanpa server.
Tombol kembali di HP membuka lagi dialog ini. Build lokal: `npm install && npm run android:assets && gradle -p android assembleDebug`.
