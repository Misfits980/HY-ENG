# CSS 규칙을 「그 덩어리 JS 에만 나오는 class/id」로 나눔 — 덩어리와 같이 옮길 수 있는 CSS 크기
import re, gzip, json, collections
L=open('/home/user/HY-ENG/index.html',encoding='utf-8').read().split('\n')
css="\n".join(L[43:7146])          # 44..7146 (43 = <style>)
def rules(s):
    out=[]; i=0; n=len(s); depth=0; start=0; stack=[]
    # very small parser: returns list of (selector, text, media)
    def parse(block, media):
        j=0; m=len(block)
        while j<m:
            # skip ws/comments
            if block.startswith("/*", j):
                k=block.find("*/", j+2); j=(k+2) if k>=0 else m; continue
            if block[j].isspace(): j+=1; continue
            k=block.find("{", j)
            if k<0: break
            sel=re.sub(r"/\*.*?\*/","",block[j:k],flags=re.S).strip()
            d=1; p=k+1
            while p<m and d:
                if block.startswith("/*",p):
                    q=block.find("*/",p+2); p=(q+2) if q>=0 else m; continue
                c=block[p]
                if c=="{": d+=1
                elif c=="}": d-=1
                p+=1
            body=block[k+1:p-1]
            if sel.startswith("@media") or sel.startswith("@supports"):
                parse(body, sel)
            else:
                out.append((sel, block[j:p], media))
            j=p
    parse(s, None)
    return out
R=rules(css)
tok=lambda sel: set(re.findall(r'[.#]([A-Za-z_][\w-]*)', sel))
def toks_in(a,b):
    t="\n".join(L[a-1:b]); return set(re.findall(r'[A-Za-z_][\w-]*', t))
MODS=json.load(open('/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P0a/cssgroups.json'))
modtok={k:set().union(*[toks_in(a,b) for a,b in v]) for k,v in MODS.items()}
inmod=lambda i: any(a<=i<=b for v in MODS.values() for a,b in v)
coretok=set()
for i in range(7148, 32036):
    if inmod(i): continue
    coretok|=set(re.findall(r'[A-Za-z_][\w-]*', L[i-1]))
size=collections.Counter(); cnt=collections.Counter(); txt=collections.defaultdict(list)
for sel,t,media in R:
    sels=[x.strip() for x in sel.split(",") if x.strip()]
    owner=None
    for s in sels:
        T=tok(s); own=set()
        for k,mt in modtok.items():
            if any((x in mt and x not in coretok and all(x not in modtok[o] for o in modtok if o!=k)) for x in T): own.add(k)
        if len(own)!=1: owner=None; break
        o=own.pop()
        if owner is None: owner=o
        elif owner!=o: owner=None; break
    k=owner or "core"
    b=len(t.encode()); size[k]+=b; cnt[k]+=1; txt[k].append(t)
for k in size:
    g=len(gzip.compress("\n".join(txt[k]).encode(),9))
    print("%-10s rules %5d  %7.1fKB  gz %6.1fKB"%(k,cnt[k],size[k]/1024,g/1024))
print("total parsed", sum(size.values())/1024, "css raw", len(css.encode())/1024)
