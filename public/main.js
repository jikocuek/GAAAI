// Game LIVE TikTok: penonton komen -> karakter masuk antrean loket -> petugas menjawab -> LULUS / DITOLAK.
import * as K from './kit.js';
import { answer } from './brain.js';
const { makeStage, makeRoom, makeKid, makePieces, popPieces, pose, POSES, chalkboard, chalk, block, add, onScreen, rng } = K;

const $ = (id) => document.getElementById(id);
const root = $('root'), labels = $('labels');
const fit = () => { root.style.transform = `translate(-50%,-50%) scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`; };
addEventListener('resize', fit); fit();

// ---------------------------------------------------------------- dunia 3D
const stage = makeStage({ sky: '#d6ecff', shadow: [-14, 14, 22, -26] });
const { scene, camera } = stage;
makeRoom(scene, { w: 22, d: 44, back: -20 });
chalkboard(scene, 0, 9.2, -19.8, 12, 3.6, (g, w, h) => { chalk(g, 'SELEKSI', w * .5, h * .1, h * .36); chalk(g, 'PEGAWAI', w * .5, h * .52, h * .36, '#ffe27a', 4); });
add(scene, block(15, 3.2, 3, { r: .25 }), '#a0522d', 0, 1.6, -10.5);
add(scene, block(15.4, .35, 3.4, { r: .12 }), '#d9a066', 0, 3.3, -10.5);
chalkboard(scene, 0, 1.9, -8.85, 5.2, 1.3, (g, w, h) => chalk(g, 'LOKET 1', w * .5, h * .08, h * .62));

const official = makeKid({ shirt: '#b58a4c', pants: '#3a3f55', hat: 'cap', glasses: true, hair: ['short', '#2a1d1a'] });
scene.add(official.root);

const SHIRTS = ['#e84a5f', '#2aa7a0', '#f6b73c', '#2f7be0', '#ff6f91', '#22c08b', '#8e5ce6', '#ff8a3d'];
const PANTS = ['#3a3f55', '#2d4a6b', '#4a3a2e', '#2f3b34'];
const HAIR = ['short', 'swoop', 'bob', 'long', 'pony', 'buns', 'curly', 'spiky'];
const HCOL = ['#2a1d1a', '#4a2f1d', '#111111', '#7a4a21'];
const SKIN = ['#f5c79f', '#e0a878', '#c68a5c', '#8d5a3b'];
function look(user) { // penampilan tetap untuk username yang sama
  let h = 0; for (const c of user) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = rng(h), p = (a) => a[Math.floor(r() * a.length)];
  return { skin: p(SKIN), shirt: p(SHIRTS), pants: p(PANTS), hair: [p(HAIR), p(HCOL)], hoodie: r() < .3 };
}

// ---------------------------------------------------------------- state
const MAX = 8, SLOT = (i) => -7.6 + i * 2.9;
const Q = [], OUT = [], backlog = [];
let lulus = 0, ditolak = 0, danceUntil = 0, verdictUntil = 0, toastUntil = 0;
const now = () => performance.now() / 1000;

function tag(text) { const d = document.createElement('div'); d.className = 'tag'; d.textContent = text; labels.appendChild(d); return d; }
function bubble() { const d = document.createElement('div'); d.className = 'bubble'; labels.appendChild(d); return d; }
const bKid = bubble(), bOff = bubble();
function place(el, x, y, z, show, text) {
  el.style.display = show ? 'block' : 'none'; if (!show) return;
  if (text != null) el.textContent = text;
  const [px, py] = onScreen(camera, x, y, z); el.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`;
}
function toast(text, secs = 4) { const el = $('toast'); el.textContent = text; el.style.display = 'block'; toastUntil = now() + secs; }

function admit(n) {
  n.kid = makeKid(n.spec); scene.add(n.kid.root); n.label = tag('@' + n.nick.slice(0, 12)); Q.push(n);
}
function enqueue(user, nick, text) {
  const have = Q.find((q) => q.user === user) || backlog.find((q) => q.user === user);
  if (have) { have.text = text; return; }
  const n = { user, nick, text, spec: look(user), state: 'queue', x: 0, z: SLOT(MAX) + 1.5, seed: Math.random() * 10, gifted: false };
  if (Q.length < MAX) admit(n); else if (backlog.length < 30) backlog.push(n);
}

// ---------------------------------------------------------------- event dari TikTok (atau demo)
let likes = 0;
function handle(m) {
  if (m.type === 'chat' && m.text) { enqueue(m.user, m.nick || m.user, m.text); $('ticker').textContent = `@${(m.nick || m.user).slice(0, 14)}: ${m.text.slice(0, 40)}`; }
  else if (m.type === 'gift') {
    danceUntil = now() + 5; toast(`JOGET MASSAL! dipimpin @${m.nick || m.user}${m.gift ? ' (' + m.gift + ')' : ''}`);
    const e = Q.find((q) => q.user === m.user) || backlog.find((q) => q.user === m.user);
    if (e) e.gifted = true; else enqueue(m.user, m.nick || m.user, 'Terima kasih gift-nya!'), (Q.find((q) => q.user === m.user) || backlog[backlog.length - 1] || {}).gifted = true;
  } else if (m.type === 'like') likes += m.count || 1;
  else if (m.type === 'join') toast(`Selamat datang @${(m.nick || m.user || '').slice(0, 14)}`, 2);
}

// ---------------------------------------------------------------- tiap frame
function update(t, dt) {
  const dancing = t < danceUntil;
  Q.forEach((n, i) => {
    const dz = SLOT(i) - n.z, sp = 6 * dt;
    n.z += Math.abs(dz) < sp ? dz : Math.sign(dz) * sp; n.walking = Math.abs(dz) > .02;
  });
  const head = Q[0];
  if (head && head.state === 'queue' && !head.walking) { Object.assign(head, { state: 'serving', t0: t, reply: answer(head.text), win: head.gifted || Math.random() < .6 }); }

  let kidBubble = false, offBubble = false, talking = false;
  if (head && head.state === 'serving') {
    const s = t - head.t0;
    if (s < 2) { kidBubble = true; place(bKid, head.x, 6.6, head.z, true, head.text.slice(0, 80)); }
    else if (s < 5) { offBubble = true; talking = true; place(bOff, 0, 8.4, -12.8, true, head.reply); }
    else if (!head.shown) { head.shown = true; const v = $('verdict'); v.textContent = head.win ? 'LULUS' : 'DITOLAK'; v.style.color = head.win ? '#7dffb3' : '#ff8a8a'; v.style.display = 'block'; verdictUntil = t + 1.8; }
    if (s >= 5.3) {
      Q.shift();
      if (head.win) { lulus++; Object.assign(head, { state: 'leave', t0: t }); }
      else { ditolak++; Object.assign(head, { state: 'pop', t0: t, P: makePieces(head.spec) }); scene.add(head.P.root); head.kid.root.visible = false; }
      OUT.push(head);
      $('ok').textContent = `Lulus ${lulus}`; $('no').textContent = `Ditolak ${ditolak}`;
      if (backlog.length) admit(backlog.shift());
    }
  }
  if (!kidBubble) bKid.style.display = 'none';
  if (!offBubble) bOff.style.display = 'none';
  if (t > verdictUntil) $('verdict').style.display = 'none';
  if (t > toastUntil) $('toast').style.display = 'none';

  for (const n of Q) {
    const base = { x: n.x, y: 0, z: n.z, yaw: 180 };
    pose(n.kid, { ...(n.walking ? POSES.run(t * 20 + n.seed) : dancing ? POSES.cheer(t, n.seed) : POSES.stand(t, n.seed)), ...base });
    place(n.label, n.x, 6.2, n.z, true);
  }
  for (let i = OUT.length - 1; i >= 0; i--) {
    const n = OUT[i], s = t - n.t0;
    if (n.state === 'leave') {
      if (s < 1.2) pose(n.kid, { ...POSES.cheer(t, n.seed), x: n.x, y: 0, z: n.z, yaw: 180 * (1 - Math.min(1, s / .4)) });
      else { n.x += 7 * dt; pose(n.kid, { ...POSES.run(t * 22), x: n.x, y: 0, z: n.z, yaw: 90 }); }
      place(n.label, n.x, 6.2, n.z, n.x < 10.5);
      if (n.x > 10.5) { scene.remove(n.kid.root); n.label.remove(); OUT.splice(i, 1); }
    } else {
      popPieces(n.P, s, [n.x, 0, n.z], 0);
      place(n.label, n.x, 7.2, n.z, s < 3, 'oof'); n.label.style.fontSize = '44px';
      if (s > 3.4) { scene.remove(n.P.root); n.label.remove(); OUT.splice(i, 1); }
    }
  }
  pose(official, { ...POSES.stand(t, 1), x: 0, y: 0, z: -12.8, face: talking ? (Math.sin(t * 14) > 0 ? 'yell' : 'happy') : dancing ? 'happy' : 'smile', ...(dancing ? POSES.cheer(t, 1) : {}) });
  camera.position.set(Math.sin(t * .3) * .6, 11, 25); camera.lookAt(0, 3, -5);
}
let last = now();
(function frame() { const t = now(), dt = Math.min(.05, t - last); last = t; update(t, dt); stage.render(); requestAnimationFrame(frame); })();

// ---------------------------------------------------------------- sumber event
let demoOn = false;
function startDemo() {
  if (demoOn) return; demoOn = true;
  const nicks = ['budi_santoso', 'siti.nur', 'rio.kreator', 'mimi_jualan', 'penari_live', 'tukang_pamer', 'dewi_ayu', 'joko_tingkir', 'maya_sari', 'agus.p'];
  const says = ['mau jadi guru', 'gajinya berapa pak?', 'halo pak!', 'ada formasi dokter?', 'titip anak pak', 'saya mau jadi polisi', 'kapan pengumuman?', 'semangat pak!', 'cara daftar gimana?'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  setInterval(() => { const u = pick(nicks); handle({ type: 'chat', user: u, nick: u, text: pick(says) }); }, 2200);
  setInterval(() => { const u = pick(nicks); handle({ type: 'gift', user: u, nick: u, gift: 'Finger Heart', diamonds: 5 }); }, 28000);
  toast('Mode demo: komen & gift palsu', 3);
}
if (new URLSearchParams(location.search).has('demo')) startDemo();
else {
  const wsUrl = new URLSearchParams(location.search).get('ws') || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
  const ws = new WebSocket(wsUrl);
  ws.onopen = () => { $('live').style.display = 'block'; };
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === 'demo') startDemo(); else handle(m); };
  ws.onerror = startDemo;
}
