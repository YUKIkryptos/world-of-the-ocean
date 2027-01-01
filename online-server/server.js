// 海战世界 联机转发服务器 (relay server)
// Rooms with presence: each client sets a small JSON "presence" per room and every
// other client in that room receives it. Game logic runs on the host's device;
// this server only relays and counts players (/stats). Run: npm install && npm start   (PORT defaults to 8787)
'use strict';
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8787;
const MAX_PRESENCE = 4096;        // bytes per presence, same limit the game uses
const MAX_ROOMS_PER_CLIENT = 8;
const MAX_PEERS_PER_ROOM = 8;
const MAX_CLIENTS = +process.env.MAX_CLIENTS || 500;
const MSG_RATE = 120;             // messages per second per client (burst allowance)
const ROOM_RE = /^[\w-]{1,64}$/;

const rooms = new Map();          // room name -> Map(peerId -> {ws, p})

// ---- anonymous player count ----
// Open games report once a minute: "<random number of the day> <what they are doing>".
// Nothing is written to disk, and the numbers start again when the server restarts.
const LIVE_MS = +process.env.LIVE_MS || 150000;  // a player who has been silent for this long has left
const MAX_LIVE = 20000, MAX_TODAY = 200000;
const ZONE = 9 * 3600e3;                         // days change at midnight in Tokyo
const dayOf = t => Math.floor((t + ZONE) / 864e5);
const stamp = t => new Date(t + ZONE).toISOString().slice(0, 16).replace('T', ' ');
const live = new Map();                          // id of the day -> {t, m}   m: 0 menu, 1 battle, 2 online battle
let today = new Set(), day = dayOf(Date.now()), peak = 0, logged = '';
const since = Date.now();

function sweep(now = Date.now()) {
  if (dayOf(now) !== day) {
    if (today.size) console.log(`stats day ${stamp(day * 864e5 - ZONE).slice(0, 10)} players=${today.size} peak=${peak}`);
    day = dayOf(now); today = new Set(); peak = 0;
  }
  for (const [id, x] of live) if (now - x.t > LIVE_MS) live.delete(id);
  if (live.size > peak) peak = live.size;
}
function beat(text) {
  const q = /^([a-z0-9]{8,24}) ([0129])$/.exec(text); if (!q) return;
  const now = Date.now(), id = q[1], m = +q[2];
  if (dayOf(now) !== day) sweep(now);
  if (m === 9) { live.delete(id); return; }      // the page was closed
  if (live.has(id) || live.size < MAX_LIVE) live.set(id, { t: now, m });
  if (today.size < MAX_TODAY) today.add(id);
  if (live.size > peak) sweep(now);
}
function numbers() {
  sweep();
  let battle = 0, online = 0, games = 0;
  for (const x of live.values()) if (x.m) battle++;
  for (const ws of wss.clients) if (ws.rooms && ws.rooms.size) online++;
  for (const name of rooms.keys()) if (!/-[^-]+-\d$/.test(name)) games++;   // leave out the side channels of a game room
  return { now: live.size, battle, online, rooms: games, today: today.size, peak, since: stamp(since), time: stamp(Date.now()) };
}
function logNumbers() {
  const n = numbers(), line = `now=${n.now} battle=${n.battle} online=${n.online} today=${n.today} peak=${n.peak}`;
  if (line !== logged && (n.today || n.online)) console.log(`stats ${n.time} ${line}`);
  logged = line;
}
setInterval(sweep, 20000);
setInterval(logNumbers, 600000);
// Hosts stop a server with SIGTERM before they restart it or put it to sleep.
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { logNumbers(); process.exit(0); });

const PAGE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>海战世界 · 在线人数</title><style>
*{box-sizing:border-box;margin:0}body{min-height:100vh;background:#06233a;color:#eaf3fa;font:16px/1.5 system-ui,"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif;padding:28px 20px 40px}
main{max-width:440px;margin:0 auto}h1{font-size:20px;color:#b9cddb;font-weight:600}
.big{margin:18px 0 22px}.big b{display:block;font-size:104px;line-height:1;color:#ffd27a;font-variant-numeric:tabular-nums}.big span{font-size:20px}
dl{display:grid;grid-template-columns:1fr auto;row-gap:0}dt,dd{padding:13px 0;border-top:1px solid rgba(185,205,219,.22)}dd{font-size:24px;line-height:1.1;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}dt small{display:block;color:#9db6c7;font-size:13px}
p{margin-top:20px;color:#9db6c7;font-size:14px}#st{color:#ffb4a6}</style></head><body><main>
<h1>海战世界</h1><div class="big" aria-live="polite"><b id="now">–</b><span>人正在玩</span></div>
<dl><dt>其中在战斗<small>单机和联机都算</small></dt><dd id="battle">–</dd><dt>联机房间里的人<small id="rm"></small></dt><dd id="online">–</dd><dt>今天来过<small>东京时间 0 点重新计算</small></dt><dd id="today">–</dd><dt>今天最多同时在玩</dt><dd id="peak">–</dd></dl>
<p>更新时间 <span id="time">–</span>（东京时间），每 15 秒刷新。人数从 <span id="since">–</span> 服务器启动时开始计算。</p><p>只统计网页版。关掉统计的玩家和连不上服务器的玩家不在里面。</p><p id="st" role="status"></p></main>
<script>const $=i=>document.getElementById(i);async function up(){if(document.hidden)return;try{const r=await fetch('/stats.json',{cache:'no-store'}),n=await r.json();for(const k of['now','battle','online','today','peak','time','since'])$(k).textContent=n[k];$('rm').textContent=n.rooms+' 个房间';$('st').textContent=''}catch(e){$('st').textContent='暂时连不上服务器，稍后会自动重试。'}}up();setInterval(up,15000);document.addEventListener('visibilitychange',up)</script></body></html>`;

const server = http.createServer((req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (path === '/beat') {
    res.setHeader('access-control-allow-origin', '*'); res.setHeader('cache-control', 'no-store');
    if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
    let b = ''; req.setEncoding('utf8');
    req.on('data', d => { b += d; if (b.length > 64) { b = ''; req.destroy(); } });
    req.on('end', () => { beat(b); res.writeHead(204); res.end(); });
    req.on('error', () => {});
    return;
  }
  if (path === '/stats.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(numbers())); return; }
  if (path === '/stats') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(PAGE); return; }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end(`ocean relay ok · rooms ${rooms.size} · clients ${wss.clients.size}\n`);
});
const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });

function send(ws, o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }
function broadcast(room, o, except) {
  const m = rooms.get(room); if (!m) return;
  const s = JSON.stringify(o);
  for (const [id, x] of m) if (id !== except && x.ws.readyState === 1) x.ws.send(s);
}
function leave(ws, room) {
  const m = rooms.get(room); if (!m || !ws.peer || m.get(ws.peer)?.ws !== ws) return;
  m.delete(ws.peer); ws.rooms.delete(room);
  if (!m.size) rooms.delete(room); else broadcast(room, { t: 'bye', room, peer: ws.peer });
}

wss.on('connection', ws => {
  if (wss.clients.size > MAX_CLIENTS) { ws.close(1013, 'server full'); return; }
  ws.peer = null; ws.rooms = new Set(); ws.alive = true;
  ws.tokens = MSG_RATE; ws.last = Date.now();
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', buf => {
    const now = Date.now();
    ws.tokens = Math.min(MSG_RATE, ws.tokens + (now - ws.last) * MSG_RATE / 1000); ws.last = now;
    if (ws.tokens < 1) return;      // over the rate limit: drop
    ws.tokens--;
    let d; try { d = JSON.parse(buf); } catch { return; }
    if (!d || typeof d.t !== 'string') return;
    if (d.t === 'hello') {
      if (!ws.peer && typeof d.peer === 'string' && /^[\w-]{4,40}$/.test(d.peer)) ws.peer = d.peer;
      return;
    }
    if (d.t === 'pong') { ws.alive = true; return; }
    if (!ws.peer || typeof d.room !== 'string' || !ROOM_RE.test(d.room)) return;
    const room = d.room;
    if (d.t === 'join') {
      if (ws.rooms.size >= MAX_ROOMS_PER_CLIENT && !ws.rooms.has(room)) return send(ws, { t: 'err', room, code: 'too_many_rooms' });
      let m = rooms.get(room);
      if (!m) { m = new Map(); rooms.set(room, m); }
      if (!m.has(ws.peer) && m.size >= MAX_PEERS_PER_ROOM) return send(ws, { t: 'err', room, code: 'room_full' });
      const old = m.get(ws.peer); if (old && old.ws !== ws) old.ws.rooms.delete(room);
      m.set(ws.peer, { ws, p: {} }); ws.rooms.add(room);
      send(ws, { t: 'state', room, peers: [...m].map(([peer, x]) => ({ peer, p: x.p })) });
      broadcast(room, { t: 'p', room, peer: ws.peer, p: {} }, ws.peer);
    } else if (d.t === 'p') {
      const m = rooms.get(room), me = m && m.get(ws.peer);
      if (!me || me.ws !== ws || !d.p || typeof d.p !== 'object') return;
      if (Buffer.byteLength(JSON.stringify(d.p)) > MAX_PRESENCE) return send(ws, { t: 'err', room, code: 'presence_too_big' });
      me.p = d.p;
      broadcast(room, { t: 'p', room, peer: ws.peer, p: d.p }, ws.peer);
    } else if (d.t === 'leave') {
      leave(ws, room);
    }
  });
  ws.on('close', () => { for (const r of [...ws.rooms]) leave(ws, r); });
  ws.on('error', () => {});
});

// Drop connections that stop answering (closed laptops, lost Wi-Fi).
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false; try { ws.ping(); } catch {}
  }
}, 15000);

server.listen(PORT, () => console.log(`ocean relay listening on :${PORT}`));
