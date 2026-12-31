"""(v757) 🎪 오락실 첫 화면 — 사용자: 「오락실게임들은 개선이 생각보다 덜된거같구나 초기화면부터 다른오류들까지」
   ① 일곱 게임 × 화면 6가지: 무대(MST)가 켜짐 (v766: 물총 아레나만 무대 대신 진짜 맵) · 간판·판·단추가 화면 안 · 간판과 판이 안 겹침 · 휴대폰·패드에서 줄인 모양(.puTight)으로 굳지 않음(올라오는 움직임 때 재서 늘 작게 굳던 버그)
   ② 뒤에 게임 화면(점수 줄·상자)이 안 비침 · 단추 그림(3D)이 다 나옴 · ◀ 섬으로 = 나감 → 무대 비움
   ③ 4줄 팡 봇 이름 = 토리·모모·별이 (컬러팡을 안 열어도 — v753 부터 「봇·봇·봇」이던 버그)
   ④ 발판 → 물총 → 발판: 점프 단추가 발판 것 그대로
   ⑤ 친구 방 = 무대 + 종이 판 · 자리 얼굴 · 뒤로 → 첫 화면   ⑥ 줄무늬 막이 닫혔다 열림"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad=[]
def ok(c,m):
    print(("OK  " if c else "BAD ")+m, flush=True)
    if not c: bad.append(m)
OUTD=os.path.join(os.path.dirname(os.path.abspath(__file__)),"out","start757"); os.makedirs(OUTD,exist_ok=True)
GS=["fruit","c4","draw","card","grid"]   # (v776) 물총 아레나 → arena776 · (v777) 볼링 · 다트 → bowl777 · dart777 이 봄
SZ={"폰 390×743":(390,743),"폰 390×844":(390,844),"폰 360×640":(360,640),"폰 375×667":(375,667),"가로 844×390":(844,390),"패드 820×1180":(820,1180),"옛 패드 768×1024":(768,1024),"가로 패드 1180×820":(1180,820)}
LOOK="""()=>{ const M=[...document.querySelectorAll('#mgUI .puM')].find(e=>e.offsetWidth>0); if(!M) return {no:1}; const q=s=>M.querySelector(s), R=e=>e.getBoundingClientRect(), W=innerWidth, H=innerHeight, bad=[];
  const inn=(e,n)=>{ const r=R(e); if(r.width<2||r.height<2||r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1) bad.push(n+' '+[r.left,r.top,r.right,r.bottom].map(Math.round)); return r; };
  const t=inn(q('.puTtl h2'),'간판'), p=inn(q('.puPanel'),'판'), o=inn(q('.out'),'섬으로'); M.querySelectorAll('.puPanel button').forEach(b=>{ inn(b, b.innerText.slice(0,6)); { const g=document.createRange(); let ov=0; const br=R(b); b.querySelectorAll('b,small,span:not(.bd):not(.pic)').forEach(e=>{ if(e.closest('.bd')||e.closest('.pic')) return; g.selectNodeContents(e); const x=g.getBoundingClientRect(); if(x.width && (x.left<br.left-1||x.right>br.right+1)) ov=1; }); g.selectNodeContents(b); if(b.closest('.puSeg') && (g.getBoundingClientRect().width>br.width-2)) ov=1; if(ov) bad.push('글 넘침 '+b.innerText.replace(/\\n/g,' ').slice(0,14)); } if(R(b).height<36) bad.push('낮은 단추 '+Math.round(R(b).height)); });
  const hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1; if(hit(t,p)) bad.push('간판·판 겹침'); if(hit(t,o)) bad.push('간판·섬으로 겹침'); if(hit(o,R(q('.puCoin')))) bad.push('섬으로·코인 겹침');
  const pics=[...M.querySelectorAll('.puTile .pic')].filter(e=>!/url\\(/.test(e.style.backgroundImage)).length, hero=R(q('.puHero'));
  const thru=[...document.querySelectorAll('#mgUI .mgTop,#mgUI .spSc,#mgUI .c4Top,#mgUI .gTop,#mgUI .frTop,#mgUI .frBox,#mgUI .dwBar')].filter(e=>e.offsetWidth>0 && getComputedStyle(e).visibility==='visible' && getComputedStyle(e).opacity!=='0').map(e=>e.className);
  return {bad, tight:M.classList.contains('puTight'), scroll:M.classList.contains('puScroll'), st:!!(window.MST&&MST.on&&MST.cur.k), pics, hero:Math.round(hero.height), thru}; }"""
async def lob(pg,k,ms=1500):
    await pg.evaluate("()=>{ try{ if(MG.on) MG.exit(); }catch(e){} }"); await pg.wait_for_timeout(800); await pg.evaluate("(k)=>MG.lobby(k)",k)
    for _ in range(80):
        if await pg.evaluate("()=>!!(MG.on && MG.run && (MG.run.ready || MG.run.menuShow || MG.run.phase==='menu'))"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(ms)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); ctx,pg,errs=await boot(br,"포포","ST757",vp={"width":390,"height":743},isle=False); E=pg.evaluate
        for g in GS:
            await lob(pg,g)
            for n,(w,h) in SZ.items():
                await pg.set_viewport_size({"width":w,"height":h}); await pg.wait_for_timeout(650); r=await E(LOOK); small=h<700
                ok(not r.get("no") and not r["bad"] and (r["st"] if g!="arena" else not r["st"]) and r["pics"]==0 and not r["thru"] and not r["scroll"] and (small or not r["tight"]) and r["hero"]>=(60 if small else 120), "① %s · %s 무대 %s · 자리 %spx %s"%(g,n,r.get("st"),r.get("hero"),{k:v for k,v in r.items() if k in("bad","tight","scroll","thru","pics") and v}))
                if n in("폰 390×743","패드 820×1180","가로 844×390"): await pg.screenshot(path=f"{OUTD}/{g}_{w}.png")
            await pg.set_viewport_size({"width":390,"height":743})
        await E("()=>[...document.querySelectorAll('#mgUI .puM .out')].find(b=>b.offsetWidth>0).click()"); await pg.wait_for_timeout(900)
        r=await E("()=>[MG.on, !!MST.cur, document.body.classList.contains('mgOn'), document.getElementById('mgCur').classList.contains('on')]"); ok(r==[False,False,False,False], "② ◀ 섬으로 = 나감 · 무대 비움 · 막 열림 %s"%r)
        await lob(pg,"c4"); r=await E("()=>[...document.querySelectorAll('#mgUI .puTile b')].map(b=>b.textContent)"); ok(r[:3]==["토리","모모","별이"], "③ 4줄 팡 봇 이름 %s"%r); ok(await E("()=>MG.META.c4.f.includes('mg-card-art')"), "③ 4줄 팡이 봇 이름·얼굴 파일도 같이 받음")
        J="()=>{ const b=document.querySelector('#mgUI [data-b=jump]'), s=getComputedStyle(b); return [b.offsetWidth, s.fontSize, s.right]; }"
        async def grid(): await lob(pg,"grid",500); await E("()=>[...document.querySelectorAll('#mgUI .puM [data-m=solo]')].pop().click()"); await pg.wait_for_timeout(700); return await E(J)
        a=await grid(); await lob(pg,"arena",500); b=await grid(); ok(a==b and a[0]>=100, "④ 발판 점프 단추 전 %s · 물총 다녀온 뒤 %s"%(a,b))
        for g in ("c4","draw","card"):
            await lob(pg,g,600)
            if g=="bowl": await E("()=>document.querySelector('#mgUI .puM [data-sg=co]').click()"); await pg.wait_for_timeout(200)
            await E("(g)=>document.querySelector('#mgUI .puM [data-m='+(g==='bowl'?'bowl':'co')+']').click()",g); await pg.wait_for_timeout(700)
            r=await E("()=>{ const P=document.querySelector('#mgUI .mgRoomP'), r=P.getBoundingClientRect(); return [P.offsetWidth>0, P.classList.contains('rb') ? !MST.on && MG.run.phase==='room' : MST.on, r.left>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && r.top>innerHeight*.25, !!P.querySelector('[data-mk]'), getComputedStyle(P).backgroundColor]; }"); ok(r[:4]==[True]*4, "⑤ %s 친구 방 = 무대 + 종이 판 %s"%(g,r))
            await pg.screenshot(path=f"{OUTD}/room_{g}.png"); await E("()=>document.querySelector('#mgUI .mgRoomP [data-bk]').click()"); await pg.wait_for_timeout(700); r=await E(LOOK); ok(not r.get("no") and (r["st"] if g!="arena" else not r["st"]), "⑤ %s 뒤로 → 첫 화면 %s"%(g,r.get("bad")))
        await E("()=>MG.exit()"); await pg.wait_for_timeout(900); r=await E("async()=>{ const o=[]; MG.lobby('bowl'); const c=()=>document.getElementById('mgCur'); o.push(c().classList.contains('on'), getComputedStyle(c()).getPropertyValue('--aw').trim(), /볼링/.test(c().textContent)); for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,100)); if(!c().classList.contains('on')) break; } o.push(!c().classList.contains('on'), MG.on); return o; }"); ok(r[0] and r[2] and r[3] and r[4], "⑥ 줄무늬 막 닫힘 → 열림 %s"%r)
        ok(not errs, "페이지 오류 없음 %s"%errs[:3]); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())
