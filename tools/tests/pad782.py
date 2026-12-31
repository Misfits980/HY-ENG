"""(v782) 공용 패드 「한양패드1」 에서 아이를 바꾸면 — 단어 숙제 · 문법 별 · 몬스터 도감이 아이마다 따로인가 (예전엔 한 칸을 같이 써서 앞 아이가 한 것이 다음 아이 것으로 보이고 선생님께도 그렇게 갔음)
   · 내 기기(아이 이름 기기)는 예전 칸 그대로 (기록이 안 사라짐) · 이름을 안 고른 패드 · 주인 패드도 예전 칸"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)
R = {"t": {"t1": {"n": "3반", "e": "🐬"}}, "k": {"k1": {"n": "토토", "t": "t1"}, "k2": {"n": "별사탕", "t": "t1"}}}
SET = "(id)=>{ Kid.set({id, n:id==='k1'?'토토':'별사탕', t:'t1', pk:Date.now(), ok:1, okAt:Date.now()}); return (Kid.guest()||{}).id; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={"width": 820, "height": 1180}, is_mobile=True, has_touch=True); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); await boot(pg); E = pg.evaluate
        await E("(r)=>FB.set('/hy/roster', r)", R)
        await E("()=>{ localStorage.setItem('hyeng_nick','한양패드1'); localStorage.removeItem('hyeng_me'); }")
        ws = await E("()=>Study.lessons('elem')[0].ws.slice(0,4).map(w=>w.en)")
        await E("(ws)=>FB.set('/hy/hw/cur/w1', {kind:'words', on:1, set:'@words', id:'w1', ws, goal:2, team:'t1', title:'틀린 단어 4개', at:Date.now(), due:Date.now()+3*864e5})", ws)
        await E("()=>Promise.all([HyBoss.refresh(true), Gram.load()])"); await E("()=>HyHW.check(true)"); await pg.wait_for_timeout(500)
        ok(await E(SET, "k1") == "k1", "공용 패드 · 토토 고름")
        r = await E("(ws)=>{ const c=HyHW.mineW()[0]; if(!c) return null; const a=HyHW.progW(c); HyHW.wOk(c.id, ws); HyHW.reportW(); Gram.put('g34-1',{s:2}); Wallet.pay('gr-g34-1-1'); Wallet.pay('gr-g34-1-2'); StudyUI.monDex('sk'); return [a, HyHW.progW(c), Gram.stars('g34-1'), StudyUI.monDexN()]; }", ws)
        ok(r and r[0] == [0, 4] and r[1] == [4, 4] and r[2] == 2 and r[3].startswith("1 "), f"토토: 단어 숙제 0/4 → 4/4 · 문법 ★2 · 도감 1 {r}")
        await E(SET, "k2")
        r = await E("()=>{ const c=HyHW.mineW()[0]; HyHW.reportW(); return [HyHW.progW(c), Gram.stars('g34-1'), StudyUI.monDexN()]; }"); await pg.wait_for_timeout(200)
        ok(r[0] == [0, 4], f"별사탕: 단어 숙제가 0/4 부터 (토토 것이 안 섞임) {r[0]}"); ok(r[1] == 0, f"별사탕: 문법 별 0 {r[1]}"); ok(r[2].startswith("0 "), f"별사탕: 몬스터 도감 0 {r[2]}")
        s = await E("()=>FB.get('/hy/hw/res/w1')"); ok(s and s.get("k1", {}).get("done") == 4 and s.get("k2", {}).get("done", 0) == 0, f"선생님께 간 결과: 토토 4 · 별사탕 0 {({k: v.get('done') for k, v in (s or {}).items()})}")
        await E("(w)=>HyHW.wOk('w1', [w])", ws[0]); await E(SET, "k1")
        r = await E("()=>[HyHW.progW(HyHW.mineW()[0]), Gram.stars('g34-1')]"); ok(r == [[4, 4], 2], f"토토로 돌아오면 그대로 {r}")
        # 업데이트 전에 하던 숙제: 이미 보고한 아이는 이어짐 · 안 한 아이는 0
        r = await E("()=>{ ['k1','k2'].forEach(k=>localStorage.removeItem('hyeng_hww_w1@'+k)); localStorage.removeItem('hyeng_hwrep_w1_k2'); localStorage.setItem('hyeng_hww_w1', localStorage.getItem('hyeng_hww_w1')||JSON.stringify(Object.fromEntries(HyHW.mineW()[0].ws.map(w=>[w,1])))); return HyHW.progW(HyHW.mineW()[0]); }")
        await E(SET, "k2"); r2 = await E("()=>{ const a=HyHW.progW(HyHW.mineW()[0]); HyHW.reportW(); return [a, HyHW.progW(HyHW.mineW()[0])]; }"); await E(SET, "k1")
        ok(r == [4, 4] and r2 == [[0, 4], [0, 4]], f"업데이트 전부터 하던 아이는 이어짐 4/4 · 아직 안 한 아이는 0/4 {r} {r2}")
        # 1:1 대결 하루 보석 한도도 아이마다
        r = await E("()=>{ let n=0; while(Duel.gem(0)>0 && n<50) n++; return n; }"); await E(SET, "k2"); r2 = await E("()=>Duel.gem(0)"); await E(SET, "k1")
        ok(r > 0 and r2 > 0, f"대결 💎 하루 한도: 토토가 다 받아도 별사탕은 받음 {r} {r2}")
        # 보던 시험도 아이마다: 토토가 보던 시험을 별사탕이 시험을 열어도 안 지움
        SV = "([kid,n])=>{ StudyUI.set='elem'; StudyUI.ex={id:'x1', kid:{id:kid}, n:1}; const w=Study.lessons('elem')[0].ws; StudyUI.qs=[0,1,2,3].map(i=>({t:'mc', w:w[i], opts:w.slice(0,4)})); StudyUI.i=n; StudyUI._ai=-1; StudyUI.saveCur(); StudyUI.ex=null; }"
        await E(SV, ["k1", 2]); await E(SET, "k2"); await E(SV, ["k2", 1]); no = await E("()=>{ const c=StudyUI.exGet(StudyUI.EXCUR); return [c.kid, c.i]; }")
        await E(SET, "k1"); r = await E("()=>{ const c=StudyUI.exGet(StudyUI.EXCUR); return c ? [c.kid, c.i] : null; }")
        ok(no == ["k2", 1] and r == ["k1", 2], f"보던 시험 자리도 아이마다 (별사탕 {no} · 토토 {r})")
        # 판 도중 25분 쉼: 이름은 그대로 · 길로 나오면 「토토 맞아요?」 · 판이 아닐 때 25분이면 예전처럼 지움
        old = "(m)=>{ const v=JSON.parse(sessionStorage.getItem('hyeng_kid')); v.at=Date.now()-m*60000; v.pk=v.at; v.okAt=v.at; sessionStorage.setItem('hyeng_kid', JSON.stringify(v)); }"
        await E("()=>{ document.querySelectorAll('.rdJoin').forEach(x=>x.remove()); StudyUI.open(); StudyUI.start(0,false); }"); await pg.wait_for_timeout(700)
        await E(old, 25); r = await E("()=>{ const v=Kid.get(); Kid.touch(); return [v && v.id, Kid.midPlay()]; }")
        await E("()=>StudyUI.path()"); await pg.wait_for_timeout(600); r2 = await E("()=>(document.querySelector('#kidAsk b')||{}).textContent||''")
        ok(r == ["k1", True] and "토토" in r2, f"판 도중 25분 쉬어도 토토 판 그대로 → 길로 나오면 「{r2}」 {r}")
        if r2: await pg.locator("#kidAsk [data-ka=y]").tap(); await pg.wait_for_timeout(500)
        r = await E("()=>{ StudyUI.path(); return [Kid.get().hold|0, !!document.getElementById('kidAsk')]; }"); await pg.wait_for_timeout(500); r2 = await E("()=>!!document.getElementById('kidAsk')"); ok(r == [0, False] and not r2, f"「네」 하면 다시 안 물음 {r} {r2}")
        await E("()=>show('scStart')"); await E(old, 25); r = await E("()=>Kid.get()"); ok(r is None, f"판이 아닐 때 25분 지나면 이름을 지움 {r}"); await E(SET, "k1")
        await E("()=>{ StudyUI.start(0,false); }"); await pg.wait_for_timeout(500); await E(old, 70); r = await E("()=>Kid.get()"); ok(r is None, f"판 도중이라도 60분 넘으면 지움 {r}"); await E(SET, "k1"); await E("()=>show('scStart')")
        # 예전에 섞여 있던 칸: 이 아이가 받은 💎 표시만큼 별을 살려 줌 (남의 별은 안 옴)
        await E("()=>{ localStorage.removeItem('hyeng_gram_v1@k1'); localStorage.setItem('hyeng_gram_v1', JSON.stringify({'g34-1':{s:5},'g34-2':{s:3}})); }")
        r = await E("()=>[Gram.stars('g34-1'), Gram.stars('g34-2')]"); ok(r == [2, 0], f"예전에 섞인 칸 → 내가 보석을 받은 별(★2)만 이어짐 {r}")
        # 내 기기 · 이름 안 고른 패드 = 예전 칸 그대로
        await E("()=>{ Kid.clear(); }"); r = await E("()=>Gram.stars('g34-1')"); ok(r == 5, f"이름을 안 고른 패드는 예전 칸 {r}")
        await E("()=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_hww_w1', JSON.stringify({x:1})); }")
        r = await E("()=>[Kid.shared(), Gram.stars('g34-1'), Object.keys(HyHW.wGet('w1')).length]"); ok(r == [False, 5, 1], f"내 기기는 예전 기록 그대로 {r}")
        ok(not errs, f"페이지 오류 {errs[:2]}"); await b.close()
    print("=> 모두 통과" if not bad else f"=> 실패 {len(bad)}"); sys.exit(1 if bad else 0)
asyncio.run(main())
