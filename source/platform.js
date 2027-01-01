/* 海战世界 standalone platform adapter.
   Replaces the Claude page services the game expects (window.claude.use):
   - 'db' / 'user': not available -> the game keeps its save on this device.
   - 'room': rooms with presence, carried over a WebSocket relay server (see online-server). */
(()=>{
 if(window.claude&&window.claude.use)return;
 // Accept what people paste: https://x.onrender.com, x.onrender.com, wss://x..., localhost:8787
 const LOCAL=/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|[^.:/]+(:|$))/i;
 function norm(v){v=String(v||'').trim().replace(/\s+/g,'');if(!v)return'';
  if(/^https?:\/\//i.test(v))v=v.replace(/^http/i,'ws');else if(!/^wss?:\/\//i.test(v))v=(LOCAL.test(v)||/^\d+(\.\d+){3}(:|\/|$)/.test(v)?'ws://':'wss://')+v;
  if(/^ws:\/\/[^/]+\.(onrender\.com|trycloudflare\.com)(\/|$)/i.test(v))v='wss'+v.slice(2); // these hosts are encrypted only
  return v.replace(/\/+$/,'')}
 const isLocal=u=>LOCAL.test(u.replace(/^wss?:\/\//i,''));
 const DEF=()=>norm(window.NUTAO_DEFAULT_SERVER)||'ws://localhost:8787';
 const SRV=()=>{try{const v=JSON.parse(localStorage.getItem('nutao3-srv')||'null');if(typeof v==='string'&&v.trim())return norm(v)}catch(e){}return DEF()};
 const sleep=t=>new Promise(r=>setTimeout(r,t)),fail=c=>Object.assign(new Error(c),{code:c});
 // Free hosting puts an idle server to sleep. A plain web request wakes it; the answer itself does not matter.
 const WAIT=window.NUTAO_WAIT_MS||120000;let wokeAt=0,wokeUrl='';
 async function ping(url){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);
  try{await fetch(url.replace(/^ws/i,'http')+'/?wake='+Date.now(),{mode:'no-cors',cache:'no-store',credentials:'omit',signal:ac.signal});return true}catch(e){return ac.signal.aborted}finally{clearTimeout(to)}}
 function wake(){const u=SRV();if(isLocal(u)||(u===wokeUrl&&Date.now()-wokeAt<60000))return;wokeAt=Date.now();wokeUrl=u;ping(u)}
 const me='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
 const MAXB=4096,rooms=new Map();let ws=null,wsUrl='',opening=null;
 const send=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
 const fz=o=>Object.freeze(o);
 // one attempt
 function open1(url,ms){return new Promise((res,rej)=>{let s;try{s=new WebSocket(url)}catch(e){rej(fail(e&&e.name==='SecurityError'?'insecure':'address'));return}ws=s;let up=false;
   const to=setTimeout(()=>{rej(fail('timeout'));try{s.close()}catch(e){}},ms);
   s.onopen=()=>{clearTimeout(to);if(ws!==s){try{s.close()}catch(e){}rej(fail('cancelled'));return}up=true;s.send(JSON.stringify({t:'hello',peer:me,v:1}));res(s)};
   s.onerror=()=>{clearTimeout(to);rej(fail('refused'))};
   s.onclose=()=>{clearTimeout(to);rej(fail('refused'));if(ws===s){ws=null;if(up){opening=null;for(const r of[...rooms.values()])r._lost()}}};
   s.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.t==='ping'){send({t:'pong'});return}const r=rooms.get(d.room);if(r)r._msg(d)}})}
 let turn=0;
 // A public server may be asleep: keep trying while something answers at that address. A local one answers at once or not at all.
 async function dial(url,my){const end=Date.now()+WAIT;let dead=0;
  for(;;){
   const seen=isLocal(url)?null:ping(url);
   try{return await open1(url,seen?20000:7000)}catch(e){if(my!==turn)throw fail('cancelled');if(!seen||e.code==='insecure'||e.code==='address')throw e}
   if(await seen)dead=0;else if(++dead>=3)throw fail('unreachable');
   if(my!==turn)throw fail('cancelled');if(Date.now()>end)throw fail('timeout');
   await sleep(2500);if(my!==turn)throw fail('cancelled')}}
 function connect(){const url=SRV();
  if(wsUrl===url&&opening)return opening;
  if(ws){const old=ws;ws=null;try{old.close()}catch(e){}for(const r of[...rooms.values()])r._lost()}
  wsUrl=url;const my=++turn,p=opening=dial(url,my);
  p.catch(()=>{if(opening===p){opening=null;if(ws&&ws.readyState!==1)ws=null}});
  return p}
 function cancel(){if(ws&&ws.readyState===1)return;turn++;opening=null;const old=ws;ws=null;if(old)try{old.close()}catch(e){}}
 // while sitting in a room, say something now and then so the server is not put to sleep under the players
 setInterval(()=>{if(rooms.size)send({t:'pong'})},60000);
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
 // ---- anonymous player count (web version only) ----
 // Once a minute while the page is visible: a random number that is thrown away every day, and menu / battle / online battle.
 const stat=(()=>{const DAY=()=>Math.floor((Date.now()+324e5)/864e5),get=k=>{try{return JSON.parse(localStorage.getItem('nutao3-'+k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem('nutao3-'+k,JSON.stringify(v))}catch(e){}};
  let id=null,last=0;const avail=()=>!!window.NUTAO_STATS&&!isLocal(DEF()),on=()=>{if(!avail())return false;const v=get('stat');return v==null?!navigator.globalPrivacyControl:!!v};
  const url=()=>DEF().replace(/^ws/i,'http')+'/beat';
  const post=(i,m)=>{try{fetch(url(),{method:'POST',mode:'no-cors',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:i+' '+m}).catch(()=>{})}catch(e){}};
  function me_(){const d=DAY();if(!id)id=get('day');if(!id||id.d!==d||!/^[a-z0-9]{8,24}$/.test(id.i)){if(id&&last&&id.i)post(id.i,9);id={d,i:Math.random().toString(36).slice(2,10).padEnd(8,'0')+Math.random().toString(36).slice(2,8)};put('day',id)}return id.i}
  function beat(){if(!on()||document.hidden)return;let m=0;try{m=window.oceanNet.phase()}catch(e){}const i=me_();last=Date.now();post(i,m)}
  function bye(){if(!last||!id)return;last=0;const b=id.i+' 9';try{if(navigator.sendBeacon&&navigator.sendBeacon(url(),b))return}catch(e){}post(id.i,9)}
  setTimeout(beat,3000);setInterval(beat,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>20000)beat()});addEventListener('pagehide',bye);addEventListener('pageshow',e=>{if(e.persisted)beat()});
  return{avail,on,set(v){put('stat',v?1:0);if(v)beat();else bye()}}})();
 window.oceanNet={norm,wake,cancel,def:DEF,local:()=>isLocal(SRV()),stat,phase:()=>0};
 window.claude={use:async n=>n==='room'?room:null};
})();
