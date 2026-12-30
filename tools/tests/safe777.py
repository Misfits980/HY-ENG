#!/usr/bin/env python3
"""(v777) 🛟 큰 사고 막기
   ① 오락실 게임 안에서도 「다시 시작」(그래픽 끊김) · 「다른 탭」 · 선생님 말 띠가 보임 (전엔 body.mgOn 이 다 숨김)
   ② 오락실 기록 · 그림 맞히기 기록 저장값이 깨져도 게임이 열림
   ③ 옛 아이패드: 캔버스 roundRect 가 없어도 채워 넣음 (「이달의 나 → 사진으로 저장」)
   ⑤ 마을 저장값(가방 · 밭 · 나무 · 광산)이 깨져도 마을이 켜짐 · 속이 있는 값은 안 지움
   ④ 볼링 범퍼: 고른 적이 있으면 그대로 · 없으면 유치부만 켬"""
import asyncio, os; os.environ["HY_REAL3D"]="1"
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
BAD=[]
def ok(c,m): print(("OK  " if c else "BAD ")+m,flush=True); (None if c else BAD.append(m))
IN="async(g)=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); await MG.need(g); let i=0; while((MG.on||!MG.enter(g,{})) && i++<60) await w(120); i=0; while(!(MG.on&&MG.run) && i++<80) await w(80); await w(300); return MG.on&&!!MG.run; }"
OUT="async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); let i=0; while(MG.on && i++<40){ MG.exit(); await w(200); } await w(250); return !MG.on; }"
SEE="(id)=>{ const e=document.getElementById(id); if(!e) return false; const c=getComputedStyle(e), r=e.getBoundingClientRect(); return c.visibility==='visible' && c.display!=='none' && r.width>40 && r.top>=0 && r.bottom<=innerHeight+1; }"
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"],proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        ctx=await br.new_context(viewport={"width":1024,"height":768},service_workers="block",has_touch=True); pg=await ctx.new_page(); pg.set_default_timeout(120000); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200])); await pg.route("**/*",fake)
        await pg.add_init_script("delete CanvasRenderingContext2D.prototype.roundRect;")
        await pg.goto(ORIGIN+"proto/house.html?isle=1&perf=off"); await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('MA')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"); await pg.reload(); await pg.wait_for_timeout(2400)
        r=await pg.evaluate("()=>{ const c=document.createElement('canvas'); c.width=c.height=40; const g=c.getContext('2d'); g.fillStyle='#f00'; g.beginPath(); g.roundRect(5,5,30,30,8); g.fill(); const a=(x,y)=>g.getImageData(x,y,1,1).data[3]; const o=[a(20,20),a(6,6),a(5,20),a(2,2)]; g.beginPath(); g.roundRect(0,0,10,10,[4]); g.roundRect(0,0,10,10,[1,2,3,4]); g.roundRect(0,0,4,4,99); g.fill(); return o; }"); ok(r[0]==255 and r[1]<60 and r[2]>200 and r[3]==0, f"③ roundRect 채움 {r}")
        for g,k,v in (("c4","hyeng_proto_mg","5"),("fruit","hyeng_proto_mg","\"x\""),("card","hyeng_proto_mg",'{"b":5,"t":[],"nd":"z"}'),("draw","hyeng_proto_dwr","true"),("draw","hyeng_proto_dwg","[null,1]"),("bowl","hyeng_proto_spr",'{"cupi":99,"cup":-1}'),("bowl","hyeng_proto_spset","[]")):
            errs.clear(); await pg.evaluate("([k,v])=>localStorage.setItem(skey(k),v)",[k,v]); r=await pg.evaluate(IN,g); await pg.wait_for_timeout(300); o=await pg.evaluate(OUT); await pg.evaluate("(k)=>localStorage.removeItem(skey(k))",k); ok(r and o and not errs, f"② {g} · {k}={v} 여도 열림 {errs[:2]}")
        # ⑤ 마을
        for k,v in (("bag","5"),("bag","{}"),("border","5"),("plots","{}"),("plotxy","5"),("res","{}"),("res",'{"t":[],"r":[null]}'),("mine","{}"),("mats","[]"),("tut","5")):
            await pg.evaluate("([k,v])=>{ window.__o=localStorage.getItem(skey('hyeng_proto_'+k)); localStorage.setItem(skey('hyeng_proto_'+k),v); sessionStorage.setItem('__o', window.__o==null?'':window.__o); }",[k,v]); errs.clear(); await pg.goto(ORIGIN+"proto/house.html?isle=1&perf=off&n="+k)
            try: await pg.wait_for_function("()=>typeof HOUSE!=='undefined' && !!HOUSE.place() && !HOUSE.trip().busy && !!renderer.info.render.frame",timeout=45000); r=True
            except Exception: r=False
            await pg.wait_for_timeout(600); e=await pg.evaluate("()=>{ try{ regen(); regenMine(); return ''; }catch(x){ return x.message; } }"); ok(r and not errs and not e, f"⑤ {k}={v} 여도 마을이 켜짐 {errs[:1]} {e}")
            await pg.evaluate("(k)=>{ const o=sessionStorage.getItem('__o'); o?localStorage.setItem(skey('hyeng_proto_'+k),o):localStorage.removeItem(skey('hyeng_proto_'+k)); }",k)
        r=await pg.evaluate("()=>{ const t=(k,v)=>{ localStorage.setItem(skey(k),JSON.stringify(v)); return JSON.stringify(store(k)); }; const o=[t('hyeng_proto_mats',{apple:3}), t('hyeng_proto_mats',[1,2]), t('hyeng_proto_mats',[]), t('hyeng_proto_coin',7), t('hyeng_proto_bait','x')]; ['mats','coin','bait'].forEach(k=>localStorage.removeItem(skey('hyeng_proto_'+k))); return o; }"); ok(r==['{"apple":3}','[1,2]','null','7','"x"'], f"⑤ 속이 있는 값은 그대로 {r}")
        B=[]
        for kid,s in ((True,None),(False,None),(True,'{"bu":0}'),(False,'{"bu":1}'),(True,'{"bump":0,"v7":1}')):
            await pg.evaluate("([kid,s])=>{ window.HYCHAT=window.HYCHAT||{}; HYCHAT.kinder=()=>kid; const k=skey('hyeng_proto_spset'); s?localStorage.setItem(k,s):localStorage.removeItem(k); }",[kid,s]); await pg.evaluate(IN,"bowl"); B.append(await pg.evaluate("()=>MG.run.SET.bump")); await pg.evaluate(OUT)
        ok(B==[1,0,0,1,1], f"④ 범퍼 [유치부 · 초등 · 유치부가 끔 · 초등이 켬 · 옛 저장] {B}"); await pg.evaluate("()=>{ HYCHAT.kinder=()=>false; }")
        await pg.evaluate(IN,"card"); await pg.evaluate("()=>{ const k=Object.keys(HYNOW.E)[0]; HYNOW.S.Q.push({e:k,g:5}); HYNOW._next(); const e=document.createElement('div'); e.id='hyTab'; e.style.cssText='position:fixed;inset:0;z-index:99998'; document.body.appendChild(e); }"); await pg.wait_for_timeout(700)
        ok(await pg.evaluate(SEE,"hyTch"), "① 게임 안에서 선생님 말 띠가 보임"); ok(await pg.evaluate(SEE,"hyTab"), "① 게임 안에서 「다른 탭」 덮개가 보임"); await pg.evaluate("()=>document.getElementById('hyTab').remove()")
        ok(not await pg.evaluate("()=>{ const e=document.getElementById('ihRes'); return !!e && getComputedStyle(e).visibility==='visible'; }"), "① 마을 돈 줄은 그대로 숨김")
        await pg.evaluate("()=>renderer.getContext().getExtension('WEBGL_lose_context').loseContext()"); await pg.wait_for_timeout(3500)
        r=await pg.evaluate("()=>{ const d=document.getElementById('gdFatal'), b=d&&d.querySelector('button'); if(!b) return 0; const q=b.getBoundingClientRect(), h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return h===b||b.contains(h) ? Math.round(q.height) : 0; }"); ok(await pg.evaluate(SEE,"gdFatal") and r>=40, f"① 그래픽이 끊기면 「다시 시작」이 보이고 눌림 {r}")
        await br.close()
asyncio.run(main()); print("결과:", "모두 통과" if not BAD else f"BAD {len(BAD)}"); raise SystemExit(1 if BAD else 0)
