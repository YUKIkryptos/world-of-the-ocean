# 生成独立版：python3 build_standalone.py
# 读取 game.html（游戏源码），打上独立版补丁，翻译后写出 ../index.html 和 ../steam-app/app/index.html
import subprocess,sys,os,json
H=os.path.dirname(os.path.abspath(__file__))
R=os.path.dirname(H)
s=open(os.path.join(H,'game.html'),encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:120]);s=s.replace(a,b)
# 1. online help: no Claude accounts, a shared server address instead
a=s[s.index('      <p>最多 4 人。先用分享按钮'):]
a=a[:a.index('</p>')+4]
rep(a,'      <p>最多 4 人。所有人使用同一个联机服务器（上方已经填好，一般不用改），一人创建房间，把房间号发给其他人加入。房主选择混战、2V2 组队或合作。联机对战可以使用全部舰船和导弹，升级可直接用到 3 级（仍占用点数）；房主可以分别设置每个人的预算，也可以在「房间规则」里规定手动或自动发射鱼雷、允许使用的舰船等。混战和 2V2 不发银币，合作会发。对战由房主的设备计算，房主请保持游戏在前台。</p>')
rep('      <div class="row"><claude-share></claude-share></div>\n','')
# 2. server address field
rep('''      <p id="pvpMsg">正在连接联机服务…</p>''','''      <p id="pvpMsg">正在连接联机服务…</p>
      <label class="pname" id="srvRow">服务器<input id="srv" style="letter-spacing:0;font-size:16px;font-weight:400" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="联机服务器地址" placeholder="wss://example.onrender.com"></label>
      <div class="row" id="srvWait" hidden><button class="btn" id="srvStop">取消</button></div>''')
rep("$('pvpRoom').hidden=!NET.r;","$('pvpRoom').hidden=!NET.r;$('srvRow').hidden=!!NET.r||!!NET.busy;$('srvWait').hidden=!NET.busy;")
# joining waits for a sleeping server, shows progress, can be cancelled, and the lobby reconnects by itself
a=s[s.index("async function netJoin(code,mode){"):s.index("async function netLeave(quiet){")]
rep(a,"""const SRVERR={insecure:()=>'这个网页只能连接 wss:// 开头的服务器地址',address:()=>'服务器地址写得不对',cancelled:()=>''};
function busyText(){const b=NET.busy;if(!b)return;const n=Math.round((Date.now()-b.t)/1000);$('pvpMsg').textContent=n<5||oceanNet.local()?(b.again?'连接中断，正在重新连接…':'正在连接联机服务器…'):`联机服务器正在启动，大约需要 1 分钟（已等 ${n} 秒）`}
async function netJoin(code,mode,again){
 if(!NET.cap){toast('当前无法联机');return}
 if(NET.busy)return;const my=NET.busy={t:Date.now(),again:!!again},tick=setInterval(()=>{if(NET.busy===my)busyText()},1000);
 try{await netLeave(true);lobbyUI();const r=await NET.cap.join('nutao-'+code);if(NET.busy!==my){r.leave().catch(()=>{});return}
  NET.busy=null;NET.r=r;NET.mode=mode;NET.code=code;NET.sl=[null,null,null];NET.tm=[0,1,1,0];NET.tw={};NET.myT=null;NET.pr={};NET.ch={};NET.gc=null;NET.built=false;NET.cfgId=0;const since=Date.now();
  r.onPeers(()=>{lobbyTick();lobbyUI()},()=>{const bt=G.phase==='battle'&&G.pvp,retry=!bt&&(!again||Date.now()-since>15000);toast('联机连接中断');netLeave();if(bt)endGame(false,'联机连接中断');else if(retry)netJoin(code,mode,true)});pushLobby();lobbyUI()}
 catch(e){if(NET.busy===my){NET.busy=null;const f=SRVERR[e&&e.code];toast(f?f():'连不上联机服务器，请检查服务器地址');lobbyUI()}}
 finally{clearInterval(tick)}}
""")
rep(" else{msg.textContent=NET.r?"," else if(NET.busy){busyText();$('pvpJoin').hidden=true}\n else{msg.textContent=NET.r?")
rep("$('presets').addEventListener('click',","""$('srv').value=oceanNet.norm(store.get('srv',''))||oceanNet.def();
$('srv').addEventListener('change',e=>{const v=oceanNet.norm(e.target.value);store.set('srv',v===oceanNet.def()?'':v);e.target.value=v||oceanNet.def();oceanNet.wake()});
$('srvStop').addEventListener('click',()=>{NET.busy=null;oceanNet.cancel();lobbyUI()});
$('presets').addEventListener('click',""")
# waking the server starts as soon as the online tab is opened
rep("setMode(b.dataset.mode);if(G.mode==='pvp'&&","setMode(b.dataset.mode);if(G.mode==='pvp')oceanNet.wake();if(G.mode==='pvp'&&")
# player count: what the page is doing, and a switch in the settings
rep('''    <h3 id="keyH">键盘快捷键（电脑）</h3>''','''    <div id="setStR" hidden><h3 style="margin-bottom:10px">人数统计</h3>
    <label class="tg"><input type="checkbox" id="setSt"><span><b>参与匿名人数统计</b><small>游戏打开时每分钟向服务器报到一次，只用来计算有多少人在玩。发送的是每天更换的随机编号，以及你在主界面、战斗还是联机，不包含姓名和存档。</small></span></label></div>
    <h3 id="keyH">键盘快捷键（电脑）</h3>''')
rep("$('srv').value=oceanNet.norm(","oceanNet.phase=()=>G.phase==='battle'?(G.pvp?2:1):0;$('setStR').hidden=!oceanNet.stat.avail();$('setSt').checked=oceanNet.stat.on();$('setSt').addEventListener('change',e=>oceanNet.stat.set(e.target.checked));\n$('srv').value=oceanNet.norm(")
# 3. save location text
rep("off:'进度保存在本设备的浏览器里。'","off:'进度保存在本机。'")
tmp_src=os.path.join(H,'_standalone_src.html');tmp_out=os.path.join(H,'_standalone_built.html')
open(tmp_src,'w',encoding='utf-8').write(s)
r=subprocess.run([sys.executable,'i18n/build.py',tmp_src,tmp_out],cwd=H,capture_output=True,text=True,encoding='utf-8')
print(r.stdout[-1500:],r.stderr[-800:])
if r.returncode:sys.exit(1)
o=open(tmp_out,encoding='utf-8').read()
ad=open(os.path.join(H,'platform.js'),encoding='utf-8').read()
for f in(tmp_src,tmp_out,os.path.join(H,'i18n','jskeys_b.json')):
    try:os.remove(f)
    except OSError:pass
assert o.count('<script>')==2
o=o.replace('<script>','<script>\n'+ad+'\n</script>\n<script>',1)
# default relay server for the web version; the desktop version reads its own config.json
srv=json.load(open(os.path.join(H,'server.json'),encoding='utf-8')).get('default','')
web=o.replace('<script>','<script>window.NUTAO_STATS=1;window.NUTAO_DEFAULT_SERVER='+json.dumps(srv).replace('<','\\u003c')+'</script>\n<script>',1) if srv else o
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(web)
print('standalone ok',len(web),'default server:',srv or 'ws://localhost:8787')
# desktop (Electron) copy: bundled fonts instead of Google Fonts
g='''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700&family=Saira+Condensed:wght@600&family=ZCOOL+QingKe+HuangYou&display=swap" rel="stylesheet">'''
assert o.count(g)==1
open(os.path.join(R,'steam-app','app','index.html'),'w',encoding='utf-8').write(o.replace(g,'<link href="fonts/fonts.css" rel="stylesheet">'))
print('desktop copy ok')
