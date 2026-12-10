# 나누기 흉내 — 저장소는 안 고침. 줄 범위를 빼고(또는 CSS 규칙을 빼고) 남는 index.html 크기 · gzip
import re, gzip, json, sys
sys.argv=[sys.argv[0]]
L=open('/home/user/HY-ENG/index.html',encoding='utf-8').read().split('\n')
exec(open('cssmod.py').read().split("MODS=json.load")[0])   # rules(), tok, toks_in, R
def css_split(MODS):
    modtok={k:set().union(*[toks_in(a,b) for a,b in v]) for k,v in MODS.items()}
    inmod=lambda i: any(a<=i<=b for v in MODS.values() for a,b in v)
    core=set()
    for i in range(7148,32036):
        if not inmod(i): core|=set(re.findall(r'[A-Za-z_][\w-]*', L[i-1]))
    own={}
    for sel,t,media in R:
        sels=[x.strip() for x in sel.split(",") if x.strip()]; owner=None
        for s in sels:
            T=tok(s); o=set()
            for k,mt in modtok.items():
                if any((x in mt and x not in core and all(x not in modtok[q] for q in modtok if q!=k)) for x in T): o.add(k)
            if len(o)!=1: owner=None; break
            o=o.pop()
            if owner is None: owner=o
            elif owner!=o: owner=None; break
        if owner: own.setdefault(owner,[]).append((t,media))
    return own
def sim(name, MODS, data, css_out=False):
    drop=set()
    for v in MODS.values():
        for a,b in v: drop|=set(range(a,b+1))
    for a,b in data: drop|=set(range(a,b+1))
    own=css_split(MODS)
    moved_css=sum(len(t.encode()) for k in own for t,m in own[k])
    keep="\n".join(l for i,l in enumerate(L,1) if i not in drop)
    if css_out:
        s=keep.index("<style>"); e=keep.index("</style>")
        keep=keep[:s]+"<style>/*로딩 화면만*/</style>"+keep[e+8:]
        css_moved_core=True
    raw=len(keep.encode()); gz=len(gzip.compress(keep.encode(),9))
    raw-= 0 if css_out else moved_css   # 모듈 CSS 는 빠짐 (근사: 규칙 바이트)
    print("%-34s index.html ≈ %7.1fKB  gzip ≈ %6.1fKB"%(name, raw/1024, (gz - (0 if css_out else int(moved_css*0.22)))/1024))
    return own
DATA=[(7713,9050),(9169,9503),(18483,18483),(22975,23104)]
HELP=[(25268,25327),(25409,25455)]
S1={"admin":[(29051,30542)]+HELP, "paper":[(24308,25094)], "gramui":[(21793,22034),(22081,22210)], "cls":[(26509,26628),(27168,29041)]}
S2={"admin":[(29051,30542)]+HELP, "paper":[(24308,25094)], "gramui":[(21793,22034),(22081,22210)], "cls":[(24081,24307),(26104,29041)]}
sim("S0 지금", {}, [])
sim("S1a 자료만 밖(words.js)", {}, DATA)
o=sim("S1 자료+관리+시험지+문법화면+수업판", S1, DATA)
for k in o: print("     css", k, "%.1fKB"%(sum(len(t.encode()) for t,m in o[k])/1024))
o=sim("S2 S1+레이드·주간보스", S2, DATA)
for k in o: print("     css", k, "%.1fKB"%(sum(len(t.encode()) for t,m in o[k])/1024))
sim("S3 S2+CSS 전부 밖(비동기)", S2, DATA, css_out=True)
sim("S3' S1+CSS 전부 밖", S1, DATA, css_out=True)
RUN=[(12052,14378),(16602,17536)]
S4=dict(S2); S4["run"]=RUN
sim("S4 S3+달리기 함정·바위·문지기 나중", S4, DATA, css_out=True)
S5=dict(S2); S5["d30"]=[(18423,21688)]
sim("S5 S2+Daily30 나중(CSS 안)", S5, DATA)
print("---- 주간 보스는 첫 화면에 남김(열 때 수업 묶음을 받음)")
S2b={"admin":[(29051,30542)]+HELP, "paper":[(24308,25094)], "gramui":[(21793,22034),(22081,22210)], "cls":[(26104,29041)]}
o=sim("S2' 자료+관리+시험지+문법+수업(레이드 포함)", S2b, DATA)
for k in o: print("     css", k, "%.1fKB"%(sum(len(t.encode()) for t,m in o[k])/1024))
sim("S3'' S2'+CSS 전부 밖", S2b, DATA, css_out=True)
S4b=dict(S2b); S4b["run"]=RUN
sim("S4' S3''+달리기 함정·바위·문지기", S4b, DATA, css_out=True)
