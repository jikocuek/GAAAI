// Server: menyajikan game + meneruskan komen/gift/like TikTok LIVE ke browser lewat WebSocket.
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import * as TLC from 'tiktok-live-connector';

const here = path.dirname(fileURLToPath(import.meta.url));
const three = path.join(here, 'node_modules', 'three');
const app = express();
app.use('/vendor/three/addons', express.static(path.join(three, 'examples', 'jsm')));
app.use('/vendor/three', express.static(path.join(three, 'build')));
app.use(express.static(path.join(here, 'public')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const send = (m) => { const s = JSON.stringify(m); wss.clients.forEach((c) => c.readyState === 1 && c.send(s)); };

const username = (process.env.TIKTOK_USERNAME || process.argv[2] || '').replace(/^@/, '');
wss.on('connection', (ws) => { if (!username) ws.send(JSON.stringify({ type: 'demo' })); });

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Game jalan di http://localhost:${port}`);
  if (username) connect(); else console.log('TIKTOK_USERNAME kosong: game jalan dalam mode demo (komen palsu).');
});

function connect() {
  const Conn = TLC.WebcastPushConnection ?? TLC.TikTokLiveConnection;
  const c = new Conn(username);
  c.connect()
    .then(() => console.log(`Terhubung ke LIVE @${username}`))
    .catch((err) => { console.error('Gagal terhubung, coba lagi 10 detik:', err?.message || err); setTimeout(connect, 10000); });
  c.on('chat', (d) => send({ type: 'chat', user: d.uniqueId, nick: d.nickname || d.uniqueId, text: d.comment }));
  c.on('gift', (d) => {
    if (d.giftType === 1 && !d.repeatEnd) return; // gift beruntun: hitung sekali di akhir
    send({ type: 'gift', user: d.uniqueId, nick: d.nickname || d.uniqueId, gift: d.giftName, diamonds: d.diamondCount });
  });
  c.on('like', (d) => send({ type: 'like', count: d.likeCount || 1 }));
  c.on('member', (d) => send({ type: 'join', user: d.uniqueId, nick: d.nickname || d.uniqueId }));
  c.on('error', (e) => console.error('Error TikTok:', e?.message || e));
  c.on('disconnected', () => { console.log('Putus, menyambung ulang...'); setTimeout(connect, 5000); });
}
