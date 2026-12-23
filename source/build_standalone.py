# 生成独立版：python3 build_standalone.py
# 读取 game.html（游戏源码），打上独立版补丁，翻译后写出 ../index.html 和 ../steam-app/app/index.html
import subprocess,sys,os
H=os.path.dirname(os.path.abspath(__file__))
R=os.path.dirname(H)
s=open(os.path.join(H,'game.html'),encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:120]);s=s.replace(a,b)
# 1. online help: no Claude accounts, a shared server address instead
a=s[s.index('      <p>最多 4 人。先用分享按钮'):]
a=a[:a.index('</p>')+4]
rep(a,'      <p>最多 4 人。所有人在下面填写同一个联机服务器地址，一人创建房间，把房间号发给其他人加入。联机对战可以使用全部舰船和导弹，升级可直接用到 3 级（仍占用点数）；房主可以分别设置每个人的预算。3–4 人时使用大型地图，各自从一个角出发，混战到只剩一方。联机对战不发银币。对战由房主的设备计算，房主请保持游戏在前台。</p>')
# 2. server address field
rep('''      <p id="pvpMsg">正在连接联机服务…</p>''','''      <p id="pvpMsg">正在连接联机服务…</p>
      <label class="pname" id="srvRow">服务器<input id="srv" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="联机服务器地址" placeholder="ws://example.com:8787"></label>''')
rep("$('pvpRoom').hidden=!NET.r;","$('pvpRoom').hidden=!NET.r;$('srvRow').hidden=!!NET.r;")
rep("catch(e){toast('加入房间失败，请稍后再试');lobbyUI()}}","catch(e){toast('连不上联机服务器，请检查服务器地址');lobbyUI()}}")
rep("$('presets').addEventListener('click',","""$('srv').value=store.get('srv','')||window.NUTAO_DEFAULT_SERVER||'ws://localhost:8787';
$('srv').addEventListener('change',e=>{const v=e.target.value.trim();store.set('srv',v);e.target.value=v||window.NUTAO_DEFAULT_SERVER||'ws://localhost:8787'});
$('presets').addEventListener('click',""")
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
assert o.count('<script>')==1
o=o.replace('<script>','<script>\n'+ad+'\n</script>\n<script>',1)
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(o)
print('standalone ok',len(o))
# desktop (Electron) copy: bundled fonts instead of Google Fonts
g='''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700&family=Saira+Condensed:wght@600&family=ZCOOL+QingKe+HuangYou&display=swap" rel="stylesheet">'''
assert o.count(g)==1
open(os.path.join(R,'steam-app','app','index.html'),'w',encoding='utf-8').write(o.replace(g,'<link href="fonts/fonts.css" rel="stylesheet">'))
print('desktop copy ok')
