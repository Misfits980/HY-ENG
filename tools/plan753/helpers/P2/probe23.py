"""P2 계획 — 2-3 작은 것 위치 찾기 (저장소 안 고침 · 가짜 서버(harness route) · 바깥 막음)
   ① fall/fail 이 든 Stage(번호 7-4 근처)와 k2e 보기 ② 새 단어 카드 ≈ 비슷한 말 (Stage 뜻 ≠ 도감 첫 뜻) ③ 「a ___ hat」 꾸미는 말 자리 빈칸 보기"""
import asyncio, sys, json, os
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
from harness import *
from playwright.async_api import async_playwright
OUTD = os.path.dirname(os.path.abspath(__file__))
JS1 = r"""async ()=>{
  try{ DexData.load(1); DexData.load(2); DexData.load(3); loadEasy(); }catch(e){}
  for(let k=0;k<80;k++){ if(DexData.st[1]==='ok'&&DexData.st[2]==='ok'&&DexData.st[3]==='ok'&&Object.keys(BEX).length>100&&Object.keys(TALK).length>10) break; await new Promise(r=>setTimeout(r,250)); }
  const out={ff:[], sim:[], mod:[]};
  for(const set of Study.SETS){ let L=[]; try{ Study.ctx(set); L=Study.lessons(set)||[]; }catch(e){ continue; }
    L.forEach((les,i)=>{ (les.ws||[]).forEach(w=>{ if(w.en==='fall'||w.en==='fail'){
        const c={}; for(let k=0;k<60;k++){ let q=null; try{ q=Study._q('k2e', w, set, les.ws); }catch(e){} if(q&&q.opts) q.opts.forEach(o=>{ c[o.en]=(c[o.en]|0)+1; }); }
        out.ff.push({set, i, no:Study.stageNo(set, les.n), w:w.en, ko:w.ko, opts:c}); }
      // ② ≈ 비슷한 말 — cardX 와 같은 셈
      try{ const D=DexData.of(w.en), R=(D&&D[7])||{}, sy=String(R.s||'').split(/\s*[,·\/]\s*/)[0], pos=String((D&&D[1])||'');
        if(sy && Study.relSense(w, sy)){ const S=(typeof senseNos==='function')?senseNos(w.en, w.ko):null; const P=(BEX[w.en]&&BEX[w.en].P)||(D&&D[10])||[];
          if(!S || !S.length || S.indexOf(1)<0) out.sim.push({set, no:Study.stageNo(set,les.n), w:w.en, ko:w.ko, sy, S, p1:(P[0]||[])[1]||'', pos}); } }catch(e){} }); }); }
  // ③ 꾸미는 말 자리 — 문장 빈칸에서 앞 낱말이 a/an/the/my… 이고 뒤가 낱말인 것
  const DET=/\b(a|an|the|my|your|his|her|our|their|this|that)\s*$/i;
  for(const set of ['basic','elem','g56']){ let L=[]; try{ Study.ctx(set); L=Study.lessons(set)||[]; }catch(e){ continue; }
    for(const les of L.slice(0,400)){ for(const w of (les.ws||[])){ let st=null; try{ st=Study.sentOf(w); }catch(e){} if(!st||!DET.test(String(st.pre||''))||!/^\s*[a-z]/i.test(String(st.post||''))) continue;
      let q=null; try{ q=Study._q('sent', w, set, les.ws); }catch(e){} out.mod.push({set, no:Study.stageNo(set,les.n), w:w.en, ko:w.ko, pre:String(st.pre).slice(-30), post:String(st.post).slice(0,20), opts:q&&q.opts?q.opts.map(o=>o.en):null}); if(out.mod.length>400) break; } } }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await boot(pg)
        r = await pg.evaluate(JS1)
        json.dump(r, open(os.path.join(OUTD, "probe23.json"), "w"), ensure_ascii=False, indent=1)
        print("fall/fail", len(r["ff"]), "sim", len(r["sim"]), "mod", len(r["mod"]), "errs", real_errs(errs)[:3])
        await b.close()
asyncio.run(main())
