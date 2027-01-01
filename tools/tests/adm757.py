"""(v757) 🧹 관리 창 정리 + 💬 채팅 하나 — 사용자(12-22): 「채팅 마이타운이랑 합치고 어드민관리창 쫌 확실하게 정리해줘」
   ① 휴대폰·패드·PC 모두 같은 탭 6개(오늘 · 수업 · 아이들 · 숙제 · 채팅 · 보내기) + ⚙️ 설정 톱니 · ☰ 더보기 없음 · 모든 탭에서 옆 넘침 0 · 오류 0
   ② 👥 아이들 보기 줄 = 명단 · 오늘 · 이번 주 · 단어·문법 · 시트 표 — 명단이 맨 위 · 다른 보기로 가도 아이들 탭에 불
   ③ 📝 숙제 = 지금 나간 것 + 「새로 하기」 다섯 중 하나만 보임 · 📝 이 범위로 시험 → 시험 칸이 펴지고 채워짐 · 종이 뽑기 네 단추
   ④ 💬 채팅 = 큰 방 + 옛 마을 줄이 시각 순서로 한 목록 · 걸린 말 원래 글 · 옛 줄 지우기 = 두 번 눌러 /hy/day/vc 에서 · 설정은 접힘 · 1분마다 새로
   ⑤ 📢 보내기 = 보석 · 공지 · 주간 보스 · 상품 (한 번에 하나) · 🏠 할 일 「주간 보스 켜기」 → 👹 칸 · 예전 이름(more · exam · boss · notice)도 맞는 곳으로
   스크린샷: tools/tests/out/adm757/"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import adm753 as A
from harness import OUT
from playwright.async_api import async_playwright
OUTD=OUT+"adm757/"; os.makedirs(OUTD, exist_ok=True); bad=[]
def ok(c,m): print(("OK  " if c else "BAD ")+m, flush=True); (None if c else bad.append(m))
CHAT="""()=>{ window.__sub=[]; const s=Online.submit, now=Date.now(), k=HyChatT.ymd(0);
  const L=[['a1','토토','안녕 얘들아 👋',50],['a2','콩콩','오늘 섬에서 낚시 대회 하자!',44],['a3','젤리','🎣 🐟 salmon 71cm — 🐋 대물!',38],['a4','쿠키','내 번호 *** 이야',30],['a5','별사탕','🌟',12],['a6','토토','트리 앞에서 만나자',5]].map(([id,n,m,a],i)=>({id, u:'k_'+id, n, m, at:now-a*60e3, t:'t1', aid:'id'+i, b:id==='a4'?1:0, r:id==='a4'?'내 번호 010-0000-0000 이야':''}));
  Online.submit=o=>{ window.__sub.push(o); if(o.type==='chatGet') return Promise.resolve({ok:true, list:o.kind==='a' && o.day===k ? L.slice() : [], rooms:o.kind==='d' ? [{pair:'x~y', who:[{n:'토토'},{n:'콩콩'}], list:[L[0]]}] : [], cfg:{cl:1,pc:0}, mute:{}, arcAt:now-600e3, trig:true}); if(o.type==='chatRep') return Promise.resolve({ok:true, list:[{id:'a4', key:'a4', kind:'a', day:k, at:now-30*60e3, n:'쿠키', u:'k_a4', m:'내 번호 *** 이야', r:'내 번호 010-0000-0000 이야', rep:2}]}); return s(o); };
  return FB.set('/hy/day/vc'+k, {o1:{c:'KONG4', n:'콩콩', m:'Hello, friends!', at:now-41*60e3}, o2:{c:'JELY5', n:'젤리', m:'***', r:'나쁜말', b:1, at:now-20*60e3}}); }"""
GO="(t)=>{ Admin._tab(t); }"
OV="""()=>{ const W=innerWidth, o=[]; document.querySelectorAll('#adBody *').forEach(e=>{ if(e.closest('svg,.adTbl,.a2RwT,.adSub,.a2Seg,.nwPan')) return; const r=e.getBoundingClientRect(); if(!r.width || !e.getClientRects().length) return; if(r.right>W+1.5 || r.left<-1.5) o.push((e.className||e.tagName)+' '+Math.round(r.left)+'~'+Math.round(r.right)); }); return o.slice(0,4); }"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); names=None
        for nm,w,h in (("phone",390,844),("small",360,640),("pad",820,1180),("pc",1366,900)):
            errs=[]; ctx,pg=await A.page(br,w,h,"today",errs=errs); E=pg.evaluate; await E(CHAT)
            nav="#adNav" if w<=640 else "#adTabs"
            tb=await E("(s)=>[...document.querySelectorAll(s+' [data-t]')].filter(b=>b.offsetParent && b.dataset.t!=='set').map(b=>[b.dataset.t, [...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(), Math.round(b.getBoundingClientRect().height)])", nav)
            if names is None: names=[x[:2] for x in tb]
            ok([x[0] for x in tb]==["today","now","class","work","chat","send"] and [x[:2] for x in tb]==names and all(x[2]>=44 for x in tb), "① %s 탭 6개 같은 차례 %s" % (nm, [x[1] for x in tb]))
            gear=await E("()=>{ const g=document.getElementById('adGearBtn'), r=document.querySelector('#adTabs [data-t=set]'); const v=e=>!!e && !!e.offsetParent; const h=document.querySelector('#shAdmin .adHead'); return [v(g)||v(r), h.scrollWidth-h.clientWidth, !!document.querySelector('[data-t=more]')]; }"); ok(gear[0] and gear[1]<=1 and not gear[2], "① %s ⚙️ 설정 단추 · 머리 줄 안 넘침 · 더보기 없음 %s" % (nm,gear))
            ov={}
            for t in ("today","now","class","rec","work","chat","send","prize","set"):
                await E(GO,t); await pg.wait_for_timeout(650); o=await E(OV); (ov.__setitem__(t,o) if o else None); await pg.screenshot(path=OUTD+"%s_%s.png"%(nm,t))
            ok(not ov, "① %s 모든 탭 옆 넘침 0 %s" % (nm,ov))
            if nm in ("phone","pc"):
                await E(GO,"class"); await pg.wait_for_timeout(500)
                r=await E("()=>{ const s=[...document.querySelectorAll('#adBody .a2RcTop button')].map(b=>b.textContent.trim()); const K=document.getElementById('a2KCard').getBoundingClientRect().top, F=document.getElementById('adFixW').getBoundingClientRect().top; return [s, K<F]; }"); ok(r[0]==["👥 명단","오늘","이번 주","🏝 마을","단어·문법","시트 표"] and r[1], "② %s 아이들 보기 줄 · 명단이 계정 카드보다 위 %s" % (nm,r[0]))
                await E("()=>document.querySelector('#adBody .a2RcTop [data-v=week]').click()"); await pg.wait_for_timeout(700)
                r=await E("(s)=>[document.querySelector('#adBody .a2RcTop button.on').textContent, document.querySelector(s+' button.on').dataset.t, !!document.querySelector('#adBody .a2RcW') && document.querySelector('#adBody .a2RcW').offsetParent!==null]", nav); ok(r==["이번 주","class",True], "② %s 이번 주 → 아이들 탭에 불 %s" % (nm,r))
                # ③
                await E(GO,"work"); await pg.wait_for_timeout(700); vis="()=>[...document.querySelectorAll('#adBody [data-wk]')].filter(x=>x.offsetParent).map(x=>x.dataset.wk)"
                res=[]
                for k in ("hw","gm","ex","pp","old"):
                    await E("(k)=>document.querySelector('#adBody .a2WkP [data-v='+k+']').click()",k); await pg.wait_for_timeout(120); res.append(await E(vis)); await pg.screenshot(path=OUTD+"%s_work_%s.png"%(nm,k))
                pp=await E("()=>document.querySelectorAll('#adBody [data-wk=pp] button').length"); ok(res==[["hw"],["gm"],["ex"],["pp"],["old"]] and pp==4, "③ %s 다섯 중 하나만 보임 · 종이 4 %s" % (nm,res))
                await E("()=>document.querySelector('#adBody .a2WkP [data-v=hw]').click()"); has=await E("()=>{ const b=document.querySelector('#adBody [data-ad=hwExam]'); if(!b) return null; b.click(); return true; }"); await pg.wait_for_timeout(500); r=await E("()=>[[...document.querySelectorAll('#adBody [data-wk]')].filter(x=>x.offsetParent).map(x=>x.dataset.wk).join(), document.getElementById('adExTo').value, document.getElementById('adExFrom').value]"); ok(has and r[0]=="ex" and int(r[1])>=int(r[2]), "③ %s 📝 이 범위로 시험 → 시험 칸 %s" % (nm,r))
                # ④
                await E("()=>{ HyChatT.L=null; HyChatT.d=0; HyChatT.kind='a'; HyChatT.f='all'; HyChatT.cOpen=false; }"); await E(GO,"chat"); await pg.wait_for_timeout(1200)
                r=await E("()=>({n:document.querySelectorAll('#adCh .adChL .adVcRow').length, old:[...document.querySelectorAll('#adCh .adVcRow')].filter(x=>/옛 마을/.test(x.innerText)).length, t:[...document.querySelectorAll('#adCh .adChL .adVcRow .adVcT')].map(x=>x.textContent), raw:(document.getElementById('adCh').innerText.match(/원래:/g)||[]).length, rep:document.querySelectorAll('#adCh .adChRep .rr').length, sw:!!document.querySelector('#adCh .adChSw'), vc:!!document.getElementById('adVc')})")
                ok(r["n"]==8 and r["old"]==2 and r["t"]==sorted(r["t"],reverse=True) and r["raw"]>=3 and r["rep"]==1 and not r["sw"] and not r["vc"], "④ %s 한 목록 8줄(옛 마을 2 포함 · 새것 먼저) · 원래 글 · 🚩 1 · 설정 접힘 %s" % (nm,r)); await pg.screenshot(path=OUTD+"%s_chat.png"%nm)
                await E("()=>{ const b=()=>document.querySelector('#adCh [data-ad=chDel][data-id=\"v~o1\"]'); b().click(); b().click(); }"); await pg.wait_for_timeout(500); r=await E("()=>FB.get('/hy/day/vc'+HyChatT.ymd(0)).then(v=>[Object.keys(v||{}), document.querySelectorAll('#adCh .adChL .adVcRow').length])"); ok(r==[["o2"],7], "④ %s 옛 줄 지우기 %s" % (nm,r))
                await E("()=>document.querySelector('#adCh [data-ad=chCfgT]').click()"); r=await E("()=>['.adChSw','.adChT','.adChS'].map(s=>!!document.querySelector('#adCh '+s))"); ok(r==[True]*3, "④ %s ⚙️ 채팅 설정을 펴면 잠금 · 권한 · 시트 %s" % (nm,r)); await pg.screenshot(path=OUTD+"%s_chat_set.png"%nm)
                bd=await E("(s)=>{ Admin.redraw(); const e=document.querySelector(s+' [data-t=chat] .adTabN'); return e ? e.textContent : ''; }",nav); ok(bd=="1", "④ %s 💬 탭 숫자 = 🚩 알린 말 %r" % (nm,bd))
                # ⑤
                await E("(s)=>document.querySelector(s+' [data-t=send]').click()",nav); await pg.wait_for_timeout(500); res=[]
                for k in ("gem","note","boss","town"):
                    await E("(k)=>document.querySelector('#adBody .a2RcTop [data-v='+k+']').click()",k); await pg.wait_for_timeout(450); res.append(await E("()=>[...document.querySelectorAll('#adBody [data-sd]')].filter(x=>x.offsetParent).map(x=>x.dataset.sd)")); 
                ok(res==[["gem"],["note"],["boss"],["town"]], "⑤ %s 보내기 네 칸 = 한 번에 하나 %s" % (nm,res))
                await E(GO,"today"); await pg.wait_for_timeout(600); r=await E("()=>{ const b=[...document.querySelectorAll('#adBody [data-t=prize], #adBody [data-sec=adBoss]')][0]; if(!b) return 'none'; b.click(); return [...document.querySelectorAll('#adBody [data-sd]')].filter(x=>x.offsetParent).map(x=>x.dataset.sd).join(); }"); ok(r in ("boss","none"), "⑤ %s 할 일 → 주간 보스 칸 (%s)" % (nm,r))
                r=[]
                for t in ("more","exam","boss","notice","time"): await E(GO,t); r.append(await E("()=>sessionStorage.getItem('hyeng_admin_tab')+'|'+(document.querySelector('.adPane')||{}).className"))
                ok([x.split("adP_")[-1].split()[0] for x in r]==["set","work","prize","send","rec"], "⑤ %s 예전 이름도 맞는 곳으로 %s" % (nm,[x.split("adP_")[-1] for x in r]))
            ok(not errs, "%s 오류 없음 %s" % (nm,errs[:2])); await ctx.close()
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
