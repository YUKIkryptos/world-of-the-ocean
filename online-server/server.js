// 海战世界 联机转发服务器 (relay server)
// Rooms with presence: each client sets a small JSON "presence" per room and every
// other client in that room receives it. Game logic runs on the host's device;
// this server only relays. Run: npm install && npm start   (PORT defaults to 8787)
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

const server = http.createServer((req, res) => {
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
