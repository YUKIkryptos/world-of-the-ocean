/* 海战世界 standalone platform adapter.
   Replaces the Claude page services the game expects (window.claude.use):
   - 'db' / 'user': not available -> the game keeps its save on this device.
   - 'room': rooms with presence, carried over a WebSocket relay server (see online-server). */
(()=>{
 if(window.claude&&window.claude.use)return;
 const SRV=()=>{try{const v=JSON.parse(localStorage.getItem('nutao3-srv')||'null');if(typeof v==='string'&&v.trim())return v.trim()}catch(e){}return window.NUTAO_DEFAULT_SERVER||'ws://localhost:8787'};
 const me='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
 const MAXB=4096,rooms=new Map();let ws=null,wsUrl='',opening=null;
 const send=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
 const fz=o=>Object.freeze(o);
 function connect(){const url=SRV();
  if(ws&&ws.readyState<=1&&wsUrl===url)return opening;
  if(ws){const old=ws;ws=null;try{old.close()}catch(e){}for(const r of[...rooms.values()])r._lost()}
  wsUrl=url;
  opening=new Promise((res,rej)=>{let s;try{s=new WebSocket(url)}catch(e){rej(e);return}ws=s;
   const to=setTimeout(()=>{rej(new Error('timeout'));try{s.close()}catch(e){}},7000);
   s.onopen=()=>{clearTimeout(to);s.send(JSON.stringify({t:'hello',peer:me,v:1}));res(s)};
   s.onerror=()=>{clearTimeout(to);rej(new Error('connect failed'))};
   s.onclose=()=>{clearTimeout(to);if(ws===s){ws=null;opening=null;for(const r of[...rooms.values()])r._lost()}};
   s.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.t==='ping'){send({t:'pong'});return}const r=rooms.get(d.room);if(r)r._msg(d)}});
  opening.catch(()=>{if(ws&&ws.readyState!==1)ws=null;opening=null});
  return opening}
 function mkRoom(name){
  const peers=new Map(),subs=new Set(),conn=new Set();let my={},snap=fz([]),alive=true,ready=null;
  const self=()=>fz({peer:me,isMe:true,sameTab:true,presence:fz(my),updatedAt:Date.now()});
  const other=(peer,p)=>fz({peer,isMe:false,sameTab:false,presence:fz(p||{}),updatedAt:Date.now()});
  const notify=()=>{snap=fz([...peers.values()]);for(const x of subs)setTimeout(()=>{if(subs.has(x))x.f({peers:snap})},0)};
  peers.set(me,self());snap=fz([...peers.values()]);
  const r={name,
   peers:()=>snap,
   onPeers(f,err){const x={f,err};subs.add(x);setTimeout(()=>{if(subs.has(x))f({peers:snap})},0);return()=>subs.delete(x)},
   async presence(patch){if(!alive)throw new Error('not in room');const n={...my};for(const k in patch){if(patch[k]===null)delete n[k];else n[k]=patch[k]}
    const js=JSON.stringify(n);if(new TextEncoder().encode(js).length>MAXB)throw{code:'invalid_argument'};
    my=JSON.parse(js);peers.set(me,self());send({t:'p',room:name,p:my});notify()},
   async leave(){if(!alive)return;alive=false;rooms.delete(name);send({t:'leave',room:name});subs.clear();conn.clear()},
   connected:()=>alive&&!!ws&&ws.readyState===1,
   onConnection(f){conn.add(f);setTimeout(()=>f(r.connected()),0);return()=>conn.delete(f)},
   emit:async()=>{},on:()=>()=>{},
   _wait:new Promise((res,rej)=>{ready={res,rej}}),
   _msg(d){
    if(d.t==='state'){peers.clear();peers.set(me,self());for(const p of d.peers||[])if(p.peer!==me)peers.set(p.peer,other(p.peer,p.p));if(ready){ready.res();ready=null}notify()}
    else if(d.t==='p'){if(d.peer!==me){peers.set(d.peer,other(d.peer,d.p));notify()}}
    else if(d.t==='bye'){if(peers.delete(d.peer))notify()}
    else if(d.t==='err'){if(ready){ready.rej(new Error(d.code||'error'));ready=null;alive=false;rooms.delete(name)}}},
   _lost(){if(!alive)return;alive=false;rooms.delete(name);if(ready){ready.rej(new Error('disconnected'));ready=null}
    for(const f of conn)setTimeout(()=>f(false),0);for(const x of subs)if(x.err)setTimeout(()=>x.err(new Error('disconnected')),0)}};
  return r}
 const room={
  async join(name){name=String(name);await connect();
   const old=rooms.get(name);if(old)await old.leave();
   const r=mkRoom(name);rooms.set(name,r);send({t:'join',room:name});
   await Promise.race([r._wait,new Promise((_,rej)=>setTimeout(()=>rej(new Error('join timeout')),7000))]).catch(e=>{rooms.delete(name);throw e});
   return r},
  peers:()=>[],presence:async()=>{},onPeers:()=>()=>{},emit:async()=>{},on:()=>()=>{},connected:()=>!!ws&&ws.readyState===1,onConnection:()=>()=>{}};
 window.claude={use:async n=>n==='room'?room:null};
})();
