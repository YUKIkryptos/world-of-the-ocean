import re,json,sys
src=open(sys.argv[1],encoding='utf-8').read()
i0=src.index('<script>')+len('<script>');i1=src.rindex('</script>')
head,js,tail=src[:i0],src[i0:i1],src[i1:]
CJK=re.compile(r'[\u3400-\u9fff\u3000-\u303f\uff01-\uff60\u3040-\u30ff]')
KANA_ONLY=re.compile(r'^[\u3040-\u30ff]+$')
keys=[]
def addkey(k):
    if k not in keys: keys.append(k)
def jsq(s): return "'"+s.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
def skip_string(t,i,q):
    j=i+1
    while t[j]!=q:
        if t[j]=='\\': j+=2
        else: j+=1
    return j+1
def parse_template(t,i):
    # t[i]=='`'; returns (end_index, parts[list of str], exprs[list of str])
    j=i+1;parts=[];exprs=[];cur=''
    while True:
        ch=t[j]
        if ch=='\\': cur+=t[j:j+2];j+=2;continue
        if ch=='`': parts.append(cur);return j+1,parts,exprs
        if ch=='$' and t[j+1]=='{':
            parts.append(cur);cur='';k=j+2;depth=1
            while depth:
                c=t[k]
                if c in '\'"': k=skip_string(t,k,c);continue
                if c=='`': k=parse_template(t,k)[0];continue
                if c=='{': depth+=1
                elif c=='}': depth-=1
                k+=1
            exprs.append(t[j+2:k-1]);j=k;continue
        cur+=ch;j+=1
def transform(t):
    out=[];i=0;n=len(t)
    while i<n:
        ch=t[i]
        if ch=='/' and i+1<n and t[i+1]=='/':
            j=t.find('\n',i);j=n if j<0 else j;out.append(t[i:j]);i=j;continue
        if ch=='/' and i+1<n and t[i+1]=='*':
            j=t.find('*/',i)+2;out.append(t[i:j]);i=j;continue
        if ch in '\'"':
            j=skip_string(t,i,ch);lit=t[i:j];body=lit[1:-1]
            prev=''.join(out)[-12:]
            nxt=t[j:j+4]
            if CJK.search(body) and not KANA_ONLY.match(body) and not prev.rstrip().endswith('T(') \
               and not re.search(r'(===|!==|==|nat:)\s*$',prev) and not re.match(r'\s*(===|!==)',nxt) \
               and not (re.match(r'\s*:',nxt) and re.search(r'[{,]\s*$',prev)):
                addkey(body.encode().decode('unicode_escape') if '\\u' in body else body)
                out.append((' ' if out and re.search(r'[\w$]$',out[-1]) else '')+'T('+lit+')')
            else: out.append(lit)
            i=j;continue
        if ch=='`':
            j,parts,exprs=parse_template(t,i)
            exprs=[transform(e) for e in exprs]
            if any(CJK.search(p) for p in parts):
                if any('<' in p for p in parts):
                    # piecewise: wrap CJK text runs between tags/placeholders
                    newparts=[]
                    for p in parts:
                        segs=re.split(r'(<[^>]*>)',p);o=''
                        for sg in segs:
                            if sg.startswith('<') or not CJK.search(sg): o+=sg;continue
                            m=re.match(r'^(\s*)(.*?)(\s*)$',sg,re.S);core=m.group(2)
                            if '${' in core: o+=sg;continue
                            addkey(core);o+=m.group(1)+'${T('+jsq(core)+')}'+m.group(3)
                        newparts.append(o)
                    r='`'+newparts[0]
                    for e,p in zip(exprs,newparts[1:]): r+='${'+e+'}'+p
                    out.append(r+'`')
                else:
                    key=parts[0]
                    for k,p in enumerate(parts[1:]): key+='{%d}'%k+p
                    addkey(key)
                    out.append((' ' if out and re.search(r'[\w$]$',out[-1]) else '')+'T('+jsq(key)+(''.join(','+e for e in exprs))+')')
            else:
                r='`'+parts[0]
                for e,p in zip(exprs,parts[1:]): r+='${'+e+'}'+p
                out.append(r+'`')
            i=j;continue
        out.append(ch);i+=1
    return ''.join(out)
js2=transform(js)
open(sys.argv[2],'w',encoding='utf-8').write(head+js2+tail)
json.dump(keys,open(sys.argv[3],'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('js keys',len(keys))
