#!/usr/bin/env python3
"""(v777) 👋 「다 했어요」를 자동 저장이 도는 중에 눌러도 「저장이 안 돼서 아직 안 나갔어요」가 안 뜸
   ① 앞 저장이 1.2초 걸리는 중 → saveOut 이 기다렸다가 저장하고 true  ② 끝나지 않으면 12초 안에 false (멈추지 않음)
   ③ 인터넷이 정말 끊기면 바로 false  ④ padOut 이 그 결과를 씀 (저장됨 → 나감 · 안 됨 → 안 나감)"""
import asyncio
from harness import *
from playwright.async_api import async_playwright
BAD=[]
def ok(c,m): print(("OK  " if c else "BAD ")+m,flush=True); (None if c else BAD.append(m))
SET="""(o)=>{ window.__n=0; window.__keep=window.__keep||{on:Acct.on, get:Acct.get, call:Acct.call, fb:Acct.fb, base:Acct.base};
  Acct.on=()=>true; Acct.get=()=>({uid:'u1', id:'toto', n:'토토', dk:'d', ds:'s'}); Acct.call=async()=>({ok:1}); localStorage.setItem('hyeng_acct_sync', JSON.stringify({uid:'u1', rev:1, h:'x', sm:{}}));
  let rev=1; Acct.fb=async(p,m,v)=>{ window.__n++; await new Promise(r=>setTimeout(r,o.ms)); if(o.net) return {ok:false, err:'net'}; if(/rev$/.test(p)) return {ok:true, v:rev}; if(m==='PUT'){ rev++; return {ok:true, v:1}; } return {ok:true, v:null}; }; Acct.busy=false; return typeof Acct.saveOut; }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); ctx=await br.new_context(viewport={"width":820,"height":1180},has_touch=True); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200])); await pg.route("**/*",route); await pg.goto(ORIGIN+"index.html"); await pg.wait_for_function("()=>window.Acct && document.readyState==='complete'"); await pg.wait_for_timeout(1500)
        ok(await pg.evaluate(SET,{"ms":600})=="function","saveOut 있음")
        r=await pg.evaluate("async()=>{ const a=Acct.save(true); const now=await Acct.save(true); const t=performance.now(), b=await Acct.saveOut(); return [now, await a, b, Math.round(performance.now()-t)]; }")
        ok(r[0] is False and r[1] is True and r[2] is True and r[3]>=900, f"① 저장 중에 또 저장 = false 지만 saveOut 은 기다려서 true {r}")
        r=await pg.evaluate("async()=>{ Acct.busy=true; const t=performance.now(), b=await Acct.saveOut(); Acct.busy=false; return [b, Math.round(performance.now()-t)]; }"); ok(r[0] is False and 11500<=r[1]<=14000, f"② 앞 저장이 안 끝나면 12초에 그만 {r}")
        await pg.evaluate(SET,{"ms":50,"net":1}); r=await pg.evaluate("async()=>{ const t=performance.now(), b=await Acct.saveOut(); return [b, Math.round(performance.now()-t), Acct.bad]; }"); ok(r[0] is False and r[1]<3000 and r[2]==1, f"③ 인터넷이 끊기면 바로 false {r}")
        r=await pg.evaluate("async()=>JSON.stringify(await Acct.padOut())"); ok(r=='{"err":"save"}', f"④ 저장이 안 되면 안 나감 {r}")
        await pg.evaluate(SET,{"ms":500}); r=await pg.evaluate("async()=>{ Acct.save(true); const o=await Acct.padOut(); return [o.ok, o.err||'']; }"); ok(r==[1,""], f"④ 자동 저장 중에 눌러도 저장하고 나감 {r}")
        ok(not errs, f"오류 없음 {errs[:2]}"); await br.close()
asyncio.run(main()); print("결과:", "모두 통과" if not BAD else f"BAD {len(BAD)}"); raise SystemExit(1 if BAD else 0)
