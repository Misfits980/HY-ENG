"""(v762) 🐞 숨은 오류 고침
  ① 초3-4 문법 「-s 붙이기」 — 설명 줄(//)에 코드가 묻혀 만들 때마다 오류 → 이 유형이 통째로 안 나오던 것
  ② 교실 배틀(반 표시) 「1인 평균 점수」 줄이 늘 비어 있던 것 (같은 까닭)
  ③ 마을 「뽁」 소리 SND.pop 이 없어 그 뒤 할 일(간식 먹기 · 마트)이 안 세어지던 것
  ④ 다시 생기지 않게 — 설명 줄에 묻힌 코드 · 마을에서 부르는 소리 이름 대조"""
import asyncio, json, sys, os, re, glob
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")); bad=[]
def ok(c,t): print(("OK  " if c else "BAD ")+t); (c or bad.append(t))
def src(f): return open(os.path.join(ROOT,f),encoding="utf-8").read()
async def main():
    # ④ 글자로
    fs=["index.html","proto/house.html","guard.js"]+[os.path.relpath(x,ROOT) for x in sorted(glob.glob(ROOT+"/js/*.js")+glob.glob(ROOT+"/proto/*.js"))]; hid=[]
    for f in fs:
        for n,l in enumerate(src(f).split("\n"),1):
            m=re.search(r"(?<![:\"'`\\/])//(?!/)(.*)$",l)
            if not m or l[:m.start()].count('"')%2 or l[:m.start()].count("`")%2: continue
            if re.search(r"\b(const|let|var) [\w$, ]+=.*;|\)=>\{.*\}\);?\s*$",m.group(1)): hid.append(f"{f}:{n}")
    ok(not hid, f"④ 설명 줄에 묻힌 코드 없음 {hid}")
    tw=src("proto/house.html"); i=tw.index("const SND="); body=tw[i:tw.index("})();",i)]; have=set(re.findall(r"\b([a-z]+)\(\)\{",body)); use=set()
    for f in ["proto/house.html"]+[x for x in fs if x.startswith("proto/") and x.endswith(".js")]: use|=set(re.findall(r"(?<![\w$.])SND\.([a-zA-Z]+)",src(f)))
    ok("pop" in have and not (use-have), f"④ 마을 소리 이름 — 부르는 {len(use)}가지 모두 있음 {sorted(use-have)}")
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); errs=[]
        # ①
        pg=await br.new_page(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True); pg.on("pageerror",lambda e:errs.append(str(e)[:160])); await boot(pg)
        await pg.evaluate("""async ()=>{ for(const b of [1,2,3]) DexData.load(b); loadEasy(); loadTalk(); loadBex(); for(let i=0;i<100 && !(DexData.st[1]==='ok'&&DexData.st[2]==='ok'&&DexData.st[3]==='ok'&&Object.keys(EASY).length&&Object.keys(BEX).length);i++) await new Promise(r=>setTimeout(r,100)); }""")
        r=await pg.evaluate("""()=>{ const L=[], E=[]; 'run walk study play read fly go cry dance write'.split(' ').forEach(v=>{ try{ const q=Study._mk('s3',v,'g34',3); if(q) L.push([v,q.ans,q.opts,q.st.pre]); }catch(e){ E.push(v+' '+e); } }); return {L,E}; }""")
        A={a[0]:a for a in r["L"]}; exp={"run":"runs","walk":"walks","study":"studies","play":"plays","read":"reads","fly":"flies","go":"goes","cry":"cries","dance":"dances","write":"writes"}
        ok(not r["E"] and len(A)>=8, f"① 「-s 붙이기」 문제가 나옴 {len(A)}/10 오류 {r['E'][:2]}")
        ok(all(exp[k]==a[1] and a[1] in a[2] and k in a[2] and len(set(a[2]))==len(a[2])>=2 for k,a in A.items()), "① 답 · 보기 "+" ".join("/".join(a[2]) for a in list(A.values())[:4]))
        # ②
        h=await pg.evaluate("""async()=>{ try{ await HYMOD.need('cls'); }catch(e){} const B=Battle, o={T:B.T, rank:B.rank, cfg:B.cfg, st:B.st, now:B.now}; const P={a:{n:'토토',t:'t1',sc:300,at:Date.now()}, b:{n:'콩콩',t:'t1',sc:100,at:Date.now()}, c:{n:'뭉치',t:'t2',sc:500,at:Date.now()}};
          try{ B.T=()=>({p:P}); B.rank=()=>['c','a','b']; B.cfg=()=>({team:true,mode:''}); B.st=()=>({s:'run'}); B.now=()=>Date.now(); const d=document.createElement('div'); d.innerHTML=B.board(10,false); return [...d.querySelectorAll('.btTeams span')].map(x=>x.textContent.replace(/\\s+/g,' ')); }catch(e){ return ['!'+e]; } finally{ Object.assign(B,o); } }""")
        ok(len(h)==2 and "500" in h[0] and "200" in h[1] and "2명" in h[1], f"② 반마다 1인 평균 {h}")
        await pg.close()
        # ③
        from draw635 import boot as tboot
        ctx,t,e0=await tboot(br,"포포","BUG762",vp={"width":390,"height":844},isle=False)
        e=await t.evaluate("""()=>{ const c0=((store('hyeng_proto_q')||{}).dc||{}).eat|0, L=[]; const n=TFAC.SNACK[0][0]; mats[n]=(mats[n]|0)+2; TFAC.eat(n); TFAC.eat(n); try{ SND.pop(); L.push('소리'); }catch(e){ L.push(''+e); } return [n, ((store('hyeng_proto_q')||{}).dc||{}).eat-c0, L]; }""")
        ok(e[1]==2 and e[2]==["소리"], f"③ 간식 2번 먹으면 「먹기」 2번으로 셈 {e}")
        ok(not errs and not e0, f"오류 없음 {(errs+e0)[:3]}"); await br.close()
    print("\nBAD:",len(bad)); return len(bad)
if __name__=="__main__": sys.exit(1 if asyncio.run(main()) else 0)
