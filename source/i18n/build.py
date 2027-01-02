import json,re,subprocess,sys
src,dst=sys.argv[1],sys.argv[2]
subprocess.run([sys.executable,'i18n/transform.py',src,dst,'i18n/jskeys_b.json'],check=True)
v=re.search(r"VERSION='([\d.]+)'",open(src,encoding='utf-8').read());n=re.search(r"const NOTES=\[\s*\{v:'([\d.]+)'",open(src,encoding='utf-8').read())
if not v or not n or v[1]!=n[1]:print('PATCH NOTES missing for version',v and v[1]);sys.exit(1)
from html.parser import HTMLParser
s=open(dst,encoding='utf-8').read();body=s[:s.index('<script>')]
CJK=re.compile(r'[\u3400-\u9fff]');hk=[]
class P(HTMLParser):
    def __init__(s):super().__init__();s.stack=[]
    def handle_starttag(s,tag,at):
        d=dict(at)
        if tag in('input','meta','br','img','link'):
            for a in('aria-label','placeholder'):
                v=d.get(a)
                if v and CJK.search(v):hk.append(v)
            return
        s.stack.append((tag,'data-noi' in d or tag in('style','script')))
        for a in('aria-label','placeholder'):
            v=d.get(a)
            if v and CJK.search(v):hk.append(v)
    def handle_endtag(s,tag):
        while s.stack:
            t,_=s.stack.pop()
            if t==tag:break
    def handle_data(s,data):
        if any(n for _,n in s.stack):return
        t=data.strip()
        if t and CJK.search(t):hk.append(t)
P().feed(body)
keys=list(dict.fromkeys(json.load(open('i18n/jskeys_b.json',encoding='utf-8'))+hk+['美国','日本','德国','英国','苏联','俄罗斯','中国','法国','意大利','荷兰','波兰','瑞典','加拿大','澳大利亚','西班牙','韩国','印度']))
D=json.load(open('i18n/dict.json',encoding='utf-8'))
miss=[k for k in keys if k not in D]
if miss:print('MISSING',miss);sys.exit(1)
bad=[k for k in keys for t in D[k] if sorted(re.findall(r'\{\d\}',t))!=sorted(re.findall(r'\{\d\}',k))]
if bad:print('PLACEHOLDER',bad);sys.exit(1)
L={'en':{k:D[k][0] for k in keys},'ja':{k:D[k][1] for k in keys}}
js=json.dumps(L,ensure_ascii=False).replace('<','\\u003c')
assert s.count('/*L10N*/{}')==1
out=s.replace('/*L10N*/{}',js)
# the 3D picture: the library gets its own script, our part (gl/*.js) goes inside the scope of the game
if '/*GLCODE*/' in out:
    rd=lambda f:open('gl/'+f,encoding='utf-8').read()
    code='(()=>{'+'\n'.join(rd(f) for f in['kit.js','parts3.js','parts4.js','parts.js','yamato.js','more3.js','ships.js','build.js','build2.js','mat.js','battle.js','battle2.js','frame.js','dock.js'])+'})();';lib=rd('three.js')
    assert '</script' not in lib and '</script' not in code
    out=out.replace('/*GLCODE*/',code);i=out.index('<script>');out=out[:i]+'<script>'+lib+'</script>\n'+out[i:]
open(dst,'w',encoding='utf-8').write(out)
print('keys',len(keys),'ok')
