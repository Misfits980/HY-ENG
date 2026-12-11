"""(v753 P1-B2) 📦 받는 동안 화면 안에서 — 문법 처음 열 때 화면 틀(시안 P0a-m1 3차) · 수업 게임 입장 창 · 로그인한 아이 한 단추 들어가기(시안 P0a-m3 3차)
나중 받기 길(HY_LAZY=1 — 진짜 기기처럼 js/gramui.js · js/class.js 를 열 때 받음) · 가짜 서버(HY_FB_LOCAL · 죽은 프록시) · 아이 이름은 지어낸 별명만.

  ① 문법 처음 열 때(js/gramui.js 가 1.2초 늦게 옴): 「📦 준비 중」 작은 표시 · 카드 없이 바로 문법 화면 틀(위 띠 ✕ · 진행 막대 · 📒 규칙 · 제목 · 문제 카드 자리 · 아래 단추)
     + 작은 「불러오는 중」 칩 · 제목은 진짜 단원 제목 · 다 받으면 그 자리에 진짜 문법 화면(틀 · 칩 사라짐) · js/gramui.js 한 번
  ② 못 받음(3번 다 끊김): 같은 칩이 「📡 못 받았어요 · 🔄 다시」 단추(44px 넘음)로 · 「못 받았어요」 카드 없음 · 오류 기록(GUARD)에 「못 받음 gramui」 · 다시 → 받고 진짜 화면
  ③ 받는 동안 ✕ → 길로 · 그 뒤 다 받아도 문법 화면을 안 엶 · 다시 누르면 받은 것으로 바로 진짜(틀 없이)
  ④ 잠긴 단원은 틀 없이(길 그대로) · 받은 뒤 진짜가 「🔒」 알림
  ⑤ 로그인한 아이(내 기기 · 명단 반 🐬 3반)가 수업 게임을 누름(js/class.js 1.2초 늦게): 창이 바로 · 이름 칸 · 방 번호 칸 · 숫자판 없음 · 「토토 · 🐬 3반」 칩
     · 큰 단추 안에서 막대(받는 중) → 다 받으면 「▶ 토토로 들어가기 · 🐬 3반 · 선생님이 연 방」 → 누르면 우리 반 방(다른 반 방 · 끝난 방 · 3시간 지난 방은 안 봄)으로 들어감
  ⑥ 우리 반 방이 둘이면 작은 목록에서 고름 · 하나도 없으면 「아직 열린 방이 없어요」 → 선생님이 방을 연 뒤 누르면 다시 찾아서 들어감 · 반을 안 정한 방(전체)은 우리 반 방이 없을 때만
  ⑦ 못 받으면 큰 단추가 주황 「🔄 다시」(카드 없음) → 다시 → 받고 「▶ 토토로 들어가기」 · 「🔢 방 번호로 들어가기」 → 예전 칸(내 기기 이름 · 번호 · 숫자판)
  ⑧ 공용 패드(손님 이름 칸)는 예전 칸 그대로 · 받는 동안 「들어가기」 단추 안 막대 · 숫자판 4자리 → 다 받은 뒤 이어서 들어감 · 받는 동안 세 번 눌러도 창 하나
  ⑨ 미리 넣기 길(자동 시험 기본): 처음부터 진짜 — 로그인한 아이는 바로 「▶ 토토로 들어가기」 · 공용 패드는 막대 없이 「들어가기 ▶」
  ⑩ 화면 크기 390 · 820 · 1366 — 창 · 큰 단추 · 칩이 화면 안 · 큰 단추 높이 ≥ 60 · 문법 틀이 가로로 넘치지 않음 (사진: HY_SHOTS=폴더)
진짜 서버·바깥 주소는 안 씀(harness 죽은 프록시 · HY_FB_LOCAL)."""
import asyncio, sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

bad = []
SHOTS = os.environ.get("HY_SHOTS", "")


def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)


RH = {}     # 받은 묶음 파일 주소
MODE = {}   # 파일 → "slow"(1.2초) · "fail"(늘 끊김) · "hold"(풀어 줄 때까지 기다림)
HOLD = {}


async def myroute(r):
    url = r.request.url
    p = url[len(ORIGIN):].split("?")[0] if url.startswith(ORIGIN) else ""
    if p.startswith("js/") or p.startswith("css/"):
        RH.setdefault(p, []).append(url)
        m = MODE.get(p)
        if m == "slow":
            await asyncio.sleep(1.2)
        if m == "hold":
            ev = HOLD.setdefault(p, asyncio.Event()); await ev.wait()
        if m == "fail":
            return await r.fulfill(status=503, body="busy")
    return await route(r)


def got(prefix):
    return [k for k in RH if k.startswith(prefix)]


async def shot(pg, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True); await pg.screenshot(path=os.path.join(SHOTS, name + ".png"))


async def lazy_page(ctx, errs, pre="", w=390, h=844):
    pg = await ctx.new_page()
    await pg.set_viewport_size({"width": w, "height": h})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script("window.HY_LAZY=1; window.HY_NOWARM=1; window.confirm=()=>false; localStorage.removeItem('hyeng_teacher_dev');" + pre)
    await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ Voice.speak=()=>{}; }catch(e){} window._toasts=[]; const t=hyToast; window.hyToast=function(m){ window._toasts.push(String(m)); return t.apply(this, arguments); }; }")
    return pg


FRAME = """()=>{ const g=document.getElementById('stGram'), f=g && g.querySelector('.gwF'), c=f && f.querySelector('.gwChip'), b=c && c.querySelector('button');
  return {vis:!!g && g.style.display!=='none' && document.getElementById('scStudy').classList.contains('on'), frame:!!f, chip:c ? c.innerText.replace(/\\s+/g,' ').trim() : '', bad:!!(c && c.classList.contains('bad')), bh:b ? Math.round(b.getBoundingClientRect().height) : 0,
    title:f ? (f.querySelector('.gwHead b')||{}).textContent : '', x:!!(f && f.querySelector('[data-gw=x]')), sk:f ? f.querySelectorAll('.gwRow').length : 0, foot:f ? (f.querySelector('.gwFoot')||{}).textContent : '',
    wait:!!document.getElementById('hyModWait'), card:!!document.getElementById('hyModCard'), stub:GramUI.__hyStub||'', real:!!g && !f && g.innerHTML.length>200, path:document.getElementById('stPath').style.display!=='none'}; }"""
GID = "()=>Gram.load().then(()=>{ const L=Gram.list('g34'); const g=L[0]; return [g.id, g.t, (L.find((x,i)=>i>0 && !Gram.open(x.id))||{}).id||null]; })"


async def gram_part(ctx):
    # ① 늦게 옴 → 틀 + 칩 → 진짜
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    await pg.evaluate("()=>{ StudyUI.open(); }"); await pg.wait_for_timeout(600)
    gid, gt, locked = await pg.evaluate(GID)
    MODE["js/gramui.js"] = "slow"
    await pg.evaluate("(id)=>{ GramUI.start(id); }", gid); await pg.wait_for_timeout(250)
    r = await pg.evaluate(FRAME)
    ok(r["vis"] and r["frame"] and r["x"] and r["sk"] == 3 and r["title"] == gt and "불러오는 중" in r["chip"] and not r["bad"] and r["stub"] == "gramui",
       "① 문법 처음(받는 중): 바로 문법 화면 틀(✕ · 문제 카드 자리 3줄) · 진짜 제목 「%s」 · 작은 「불러오는 중」 칩 %s" % (gt, {k: r[k] for k in ("chip", "foot")}))
    ok(not r["wait"] and not r["card"], "① 「📦 준비 중」 작은 표시 · 카드 없음")
    await shot(pg, "m1_load_390")
    for _ in range(30):
        if await pg.evaluate("()=>!GramUI.__hyStub && !document.querySelector('#stGram .gwF')"): break
        await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(300)
    r = await pg.evaluate(FRAME)
    ok(r["vis"] and not r["frame"] and r["real"] and r["stub"] == "" and len(RH.get("js/gramui.js", [])) == 1 and not r["wait"],
       "① 다 받으면 그 자리에 진짜 문법 화면(틀 · 칩 사라짐) · js/gramui.js 한 번 %s" % len(RH.get("js/gramui.js", [])))
    await shot(pg, "m1_real_390")
    ok(not real_errs(errs), "① 오류 없음 %s" % errs[:3])
    await pg.close()
    # ② 못 받음 → 칩이 「다시」 단추 → 다시 → 진짜
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    await pg.evaluate("()=>{ StudyUI.open(); window._gr=[]; try{ const r=GUARD.report; GUARD.report=function(k, m){ window._gr.push(k+' '+m); return r.apply(this, arguments); }; }catch(e){} }"); await pg.wait_for_timeout(600)
    MODE["js/gramui.js"] = "fail"
    await pg.evaluate("(id)=>{ GramUI.start(id); }", gid)
    for _ in range(40):
        if (await pg.evaluate(FRAME))["bad"]: break
        await pg.wait_for_timeout(150)
    r = await pg.evaluate(FRAME)
    gr = await pg.evaluate("()=>window._gr")
    ok(r["frame"] and r["bad"] and "못 받았어요" in r["chip"] and "다시" in r["chip"] and r["bh"] >= 44 and not r["card"] and not r["wait"],
       "② 못 받음(3번): 같은 칩이 「📡 못 받았어요 · 🔄 다시」 단추(%dpx) · 카드 없음 %s" % (r["bh"], r["chip"]))
    ok(len(RH.get("js/gramui.js", [])) == 3 and any("못 받음 gramui" in g for g in gr), "② 3번 받아 봄 · 오류 기록에 「못 받음 gramui」 %s %s" % (len(RH.get("js/gramui.js", [])), gr[:2]))
    await shot(pg, "m1_fail_390")
    MODE.clear()
    await pg.click("#stGram [data-gw=again]"); await pg.wait_for_timeout(150)
    r1 = await pg.evaluate(FRAME)
    for _ in range(30):
        if await pg.evaluate("()=>!GramUI.__hyStub"): break
        await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(300)
    r = await pg.evaluate(FRAME)
    ok(not r1["bad"] and r["real"] and r["stub"] == "", "② 다시 → 칩이 「불러오는 중」 → 받고 진짜 문법 화면 %s" % r1["chip"])
    ok(not real_errs(errs), "② 오류 없음 %s" % errs[:3])
    await pg.close()
    # ③ ✕ (받는 동안) → 길 · 다 받아도 안 엶 · ④ 잠긴 단원
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    await pg.evaluate("()=>{ StudyUI.open(); }"); await pg.wait_for_timeout(600)
    MODE["js/gramui.js"] = "slow"
    await pg.evaluate("(id)=>{ GramUI.start(id); }", gid); await pg.wait_for_timeout(250)
    await pg.click("#stGram [data-gw=x]"); await pg.wait_for_timeout(1800)
    r = await pg.evaluate(FRAME)
    ok(r["path"] and not r["vis"] and r["stub"] == "", "③ 받는 동안 ✕ → 길로 · 그 뒤 다 받아도 문법 화면을 안 엶 %s" % {k: r[k] for k in ("path", "vis", "stub")})
    await pg.evaluate("(id)=>{ GramUI.start(id); }", gid); await pg.wait_for_timeout(600)
    r = await pg.evaluate(FRAME)
    ok(r["vis"] and r["real"] and len(RH.get("js/gramui.js", [])) == 1, "③ 다시 누르면 받은 것으로 바로 진짜(다시 안 받음)")
    await pg.close()
    errs2 = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs2)
    await pg.evaluate("()=>{ StudyUI.open(); }"); await pg.wait_for_timeout(600)
    if locked:
        MODE["js/gramui.js"] = "slow"
        await pg.evaluate("(id)=>{ GramUI.start(id); }", locked); await pg.wait_for_timeout(250)
        r = await pg.evaluate(FRAME)
        await pg.wait_for_timeout(1800)
        t = await pg.evaluate("()=>window._toasts")
        ok(not r["frame"] and r["path"] and any("🔒" in x for x in t), "④ 잠긴 단원은 틀 없이 · 받은 뒤 「🔒」 알림 %s" % t[-1:])
    else:
        ok(False, "④ 잠긴 단원을 못 찾음(g34)")
    ok(not real_errs(errs + errs2), "③④ 오류 없음 %s" % (errs + errs2)[:3])
    await pg.close()


# 로그인한 아이 = 내 기기 · 명단 k1(토토 · 🐬 3반)
ME = "localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'k1', at:Date.now()}));"
PAD = "localStorage.setItem('hyeng_nick','한양패드');"
ROSTER = """(live)=>{ const now=Date.now(); const L={}; (live||[]).forEach(x=>{ L[x.r]=Object.assign({k:'raid', s:'wait'}, x, {at:now-(x.ago||1)*60000}); delete L[x.r].ago; });
  return FB.set('/hy/roster', {t:{t3:{n:'3반', e:'🐬'}, t2:{n:'2반', e:'🦊'}}, k:{k1:{n:'토토', t:'t3'}, k2:{n:'별사탕', t:'t2'}}, live:L}); }"""
ROOM = """(o)=>{ const now=Date.now(); return Promise.all([FB.set('/'+(o.b?'battle':'raids')+'/'+o.r+'/cfg', {made:now-60000, k:o.b?'battle':undefined}), o.b ? null : FB.set('/raids/'+o.r+'/st', {s:'wait', made:now-60000})]); }"""
JOIN = """()=>{ const j=document.getElementById('rdJoin'), g=j && j.querySelector('.rjGo'), go=j && j.querySelector('[data-rj=go]'), me=j && j.querySelector('.rjMe');
  const R=b=>{ if(!b) return null; const r=b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  return {n:document.querySelectorAll('#rdJoin').length, one:!!(j && j.querySelector('.rjOne')), name:!!document.getElementById('rdNameIn'), room:!!document.getElementById('rdRoomIn'), pad:!!(j && j.querySelector('.rjPad')),
    me:me ? me.innerText.replace(/\\s+/g,' ').trim() : '', g:g ? g.className : '', gt:g ? g.innerText.replace(/\\s+/g,' ').trim() : '', bar:!!(g && g.querySelector('.rjBar')), gr:R(g), box:R(j && j.querySelector('.rdJoinIn')),
    go:go ? go.className : '', got:go ? go.innerText.trim() : '', num:!!(j && j.querySelector('[data-rj=num]')), list:j ? [...j.querySelectorAll('[data-rjr]')].map(b=>b.dataset.rjr) : [], msg:(document.getElementById('rdJoinMsg')||{}).textContent||'',
    bd:!!(j && j.querySelector('[data-rj=bdhost]')), wait:!!document.getElementById('hyModWait'), card:!!document.getElementById('hyModCard'), stub:RaidJoin.__hyStub||'', vw:innerWidth, vh:innerHeight}; }"""
SPY = "()=>{ window._jn=[]; Raid.join=(r, w)=>{ window._jn.push(['raid', r, typeof w==='object' ? w.id : w]); try{ RaidJoin.close(); }catch(e){} }; Battle.join=(r, w)=>{ window._jn.push(['battle', r, w && w.id]); }; }"


async def until(pg, expr, n=40, ms=150):
    for _ in range(n):
        if await pg.evaluate(expr): return True
        await pg.wait_for_timeout(ms)
    return False


async def join_part(ctx):
    # ⑤ 로그인한 아이 — 우리 반 방 하나
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs, ME)
    await pg.evaluate(ROSTER, [{"r": "4321", "cls": "t3", "lbl": "G3-4 · 슬라임"}, {"r": "5555", "cls": "t2"}, {"r": "6666", "cls": "t3", "s": "end"}, {"r": "7777", "cls": "t3", "ago": 200}])
    await pg.evaluate(ROOM, {"r": "4321"})
    await pg.evaluate("()=>HyBoss.refresh(true)"); await pg.wait_for_timeout(300)
    who = await pg.evaluate("()=>{ const k=Kid.get(); return [Kid.personal(), k && k.id, k && k.t, RaidJoin.meCls() ? 1 : 0]; }")
    ok(who == [True, "k1", "t3", 1], "⑤ 시험 준비: 내 기기 · 명단 k1 · 반 t3 %s" % who)
    MODE["js/class.js"] = "slow"
    await pg.evaluate("()=>{ RaidJoin.open(); }"); await pg.wait_for_timeout(200)
    r = await pg.evaluate(JOIN)
    ok(r["n"] == 1 and r["one"] and not r["name"] and not r["room"] and not r["pad"] and r["stub"] == "cls",
       "⑤ 로그인한 아이: 받기 전에 창이 바로 · 이름 칸 · 방 번호 칸 · 숫자판 없음 %s" % {k: r[k] for k in ("one", "name", "room", "pad")})
    ok("토토" in r["me"] and "🐬 3반" in r["me"] and "ld" in r["g"] and r["bar"] and "토토로 들어가기" in r["gt"] and r["num"] and r["bd"] and not r["wait"] and not r["card"],
       "⑤ 「토토 · 🐬 3반」 칩 · 큰 단추 안 막대(받는 중) · 🔢 방 번호로 · 보드게임 · 작은 표시·카드 없음 %s" % {k: r[k] for k in ("me", "g", "gt")})
    await shot(pg, "m3_load_390")
    await until(pg, "()=>!RaidJoin.__hyStub && /\\bok\\b/.test((document.querySelector('.rjGo')||{}).className||'')")
    r = await pg.evaluate(JOIN)
    ok(r["g"] == "rjGo ok" and not r["bar"] and "토토로 들어가기" in r["gt"] and "🐬 3반 · 선생님이 연 방" in r["gt"] and r["stub"] == "" and len(RH.get("js/class.js", [])) == 1,
       "⑤ 다 받음 → 「▶ 토토로 들어가기 · 🐬 3반 · 선생님이 연 방」 · js/class.js 한 번 %s" % r["gt"])
    await shot(pg, "m3_ok_390")
    await pg.evaluate(SPY)
    await pg.click("#rdJoin .rjGo"); await pg.wait_for_timeout(700)
    jn = await pg.evaluate("()=>window._jn")
    ok(jn == [["raid", "4321", "k1"]] and not await pg.evaluate("()=>!!document.getElementById('rdJoin')"),
       "⑤ 누르면 우리 반 방(4321 · 다른 반 · 끝난 방 · 3시간 지난 방 빼고)으로 · 나(k1)로 들어감 %s" % jn)
    ok(not real_errs(errs), "⑤ 오류 없음 %s" % errs[:3])
    # ⑥ 둘이면 목록 · 없으면 「아직 열린 방이 없어요」 → 연 뒤 다시 찾기 · 전체 방
    await pg.evaluate(ROSTER, [{"r": "4321", "cls": "t3", "lbl": "G3-4 · 슬라임"}, {"r": "4444", "cls": "t3", "k": "battle", "lbl": "단어 배틀", "ago": 3}, {"r": "8888", "cls": "all"}])
    await pg.evaluate(ROOM, {"r": "4444", "b": 1})
    await pg.evaluate("()=>{ window._jn=[]; RaidJoin.open(); }"); await pg.wait_for_timeout(600)
    r = await pg.evaluate(JOIN)
    ok(sorted(r["list"]) == ["4321", "4444"] and not r["g"], "⑥ 우리 반 방이 둘 → 작은 목록에서 고름(반을 안 정한 방 8888 은 빼고) %s" % r["list"])
    await shot(pg, "m3_list_390")
    await pg.click("#rdJoin [data-rjr='4444']"); await pg.wait_for_timeout(700)
    jn = await pg.evaluate("()=>window._jn")
    ok(jn == [["battle", "4444", "k1"]], "⑥ 목록에서 고른 방(교실 배틀)으로 들어감 %s" % jn)
    await pg.evaluate("()=>{ RaidJoin.close(); }")
    await pg.evaluate(ROSTER, [{"r": "5555", "cls": "t2"}])
    await pg.evaluate("()=>{ window._jn=[]; RaidJoin.open(); }"); await pg.wait_for_timeout(600)
    r = await pg.evaluate(JOIN)
    ok("none" in r["g"] and "아직 열린 방이 없어요" in r["gt"], "⑥ 우리 반 방이 없음 → 「아직 열린 방이 없어요」 %s" % r["gt"])
    await shot(pg, "m3_none_390")
    await pg.evaluate(ROSTER, [{"r": "5555", "cls": "t2"}, {"r": "8888", "cls": "all"}])
    await pg.evaluate(ROOM, {"r": "8888"})
    await pg.click("#rdJoin .rjGo"); await pg.wait_for_timeout(600)
    r = await pg.evaluate(JOIN)
    ok(r["g"] == "rjGo ok", "⑥ 선생님이 방을 연 뒤 누르면 다시 찾음 → 반을 안 정한 방(전체)이 우리 반 방이 없을 때 잡힘 %s" % r["g"])
    await pg.click("#rdJoin .rjGo"); await pg.wait_for_timeout(700)
    ok(await pg.evaluate("()=>window._jn") == [["raid", "8888", "k1"]], "⑥ 그 방으로 들어감")
    ok(not real_errs(errs), "⑥ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑦ 못 받음 → 주황 「🔄 다시」 → 다시 · 🔢 방 번호로
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs, ME)
    await pg.evaluate(ROSTER, [{"r": "4321", "cls": "t3"}]); await pg.evaluate(ROOM, {"r": "4321"})
    await pg.evaluate("()=>HyBoss.refresh(true)"); await pg.wait_for_timeout(300)
    MODE["js/class.js"] = "fail"
    await pg.evaluate("()=>{ RaidJoin.open(); }")
    await until(pg, "()=>/\\bbad\\b/.test((document.querySelector('.rjGo')||{}).className||'')")
    r = await pg.evaluate(JOIN)
    ok("bad" in r["g"] and "다시" in r["gt"] and "못 받았어요" in r["gt"] and not r["card"] and not r["wait"] and len(RH.get("js/class.js", [])) == 3,
       "⑦ 못 받음(3번) → 큰 단추가 주황 「🔄 다시 · 못 받았어요」 · 카드 없음 %s" % r["gt"])
    await shot(pg, "m3_bad_390")
    MODE.clear(); MODE["js/class.js"] = "slow"
    await pg.click("#rdJoin .rjGo"); await pg.wait_for_timeout(200)
    r1 = await pg.evaluate(JOIN)
    await until(pg, "()=>/\\bok\\b/.test((document.querySelector('.rjGo')||{}).className||'')")
    r = await pg.evaluate(JOIN)
    ok("ld" in r1["g"] and r["g"] == "rjGo ok" and r["stub"] == "", "⑦ 다시 → 막대 → 받고 「▶ 토토로 들어가기」 %s → %s" % (r1["g"], r["g"]))
    await pg.click("#rdJoin [data-rj=num]"); await pg.wait_for_timeout(300)
    r = await pg.evaluate(JOIN)
    nm = await pg.evaluate("()=>(document.querySelector('#rdJoin p')||{}).innerText||''")
    ok(not r["one"] and r["room"] and r["pad"] and not r["name"] and "토토" in nm and r["n"] == 1, "⑦ 🔢 방 번호로 → 예전 칸(내 기기 이름 「%s」 · 번호 · 숫자판)" % nm.strip())
    await pg.evaluate(SPY)
    for d in "4321":
        await pg.click('#rdJoin [data-rjk="%s"]' % d)
    await pg.wait_for_timeout(800)
    ok(await pg.evaluate("()=>window._jn") == [["raid", "4321", "k1"]], "⑦ 번호 4자리 → 들어감(나로)")
    ok(not real_errs(errs), "⑦ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑧ 공용 패드 — 예전 칸 · 받는 동안 「들어가기」 안 막대 · 4자리 → 받은 뒤 이어서
    errs = []; RH.clear(); MODE.clear(); HOLD.clear()
    pg = await lazy_page(ctx, errs, PAD)
    await pg.evaluate("()=>FB.set('/hy/roster', {t:{}, k:{}})"); await pg.evaluate(ROOM, {"r": "4321"})
    MODE["js/class.js"] = "hold"
    c = await pg.evaluate("()=>{ RaidJoin.open(); RaidJoin.open(); RaidJoin.open(); return 1; }"); await pg.wait_for_timeout(300)
    r = await pg.evaluate(JOIN)
    ok(r["n"] == 1 and not r["one"] and r["name"] and r["room"] and r["pad"] and "ld" in r["go"] and r["stub"] == "cls" and not r["wait"],
       "⑧ 공용 패드: 받기 전에 예전 칸(이름 · 번호 · 숫자판) 창 하나(세 번 눌러도) · 「들어가기」 단추 안 막대 %s" % r["go"])
    await shot(pg, "m3_pad_load_390")
    await pg.fill("#rdNameIn", "몽글")
    for d in "4321":
        await pg.click('#rdJoin [data-rjk="%s"]' % d)
    await pg.wait_for_timeout(400)
    ok(await pg.evaluate("()=>!!document.getElementById('rdJoin') && !Raid.room"), "⑧ 받는 중에 4자리 → 기다림(창 그대로)")
    HOLD["js/class.js"].set(); MODE.clear()
    await until(pg, "()=>Raid.role==='kid'", 30, 200)
    r = await pg.evaluate("()=>({role:Raid.role, room:Raid.room, j:!!document.getElementById('rdJoin'), nm:Raid.name})")
    ok(r["role"] == "kid" and r["room"] == "4321" and not r["j"], "⑧ 다 받은 뒤 이어서 그 번호로 들어감(레이드 · 「몽글」) %s" % r)
    ok(not real_errs(errs), "⑧ 오류 없음 %s" % errs[:3])
    await pg.close()


async def pre_part(br):
    # ⑨ 미리 넣기 길 (자동 시험 기본)
    errs = []
    ctx = await br.new_context(service_workers="block", viewport={"width": 820, "height": 1180}); await ctx.add_init_script("window.HY_FB_LOCAL=true; localStorage.removeItem('hyeng_teacher_dev');" + ME)
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.route("**/*", route); await boot(pg)
    await pg.evaluate(ROSTER, [{"r": "4321", "cls": "t3"}]); await pg.evaluate("()=>HyBoss.refresh(true)"); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{ RaidJoin.open(); }"); await pg.wait_for_timeout(500)
    r = await pg.evaluate(JOIN)
    ok(r["stub"] == "" and r["one"] and r["g"] == "rjGo ok" and "토토로 들어가기" in r["gt"], "⑨ 미리 넣기: 로그인한 아이는 바로 「▶ 토토로 들어가기」 %s" % r["gt"])
    await pg.evaluate("()=>{ RaidJoin.close(); localStorage.setItem('hyeng_nick','한양패드'); RaidJoin.open(); }"); await pg.wait_for_timeout(400)
    r = await pg.evaluate(JOIN)
    ok(not r["one"] and r["room"] and r["got"] == "들어가기 ▶" and "ld" not in r["go"], "⑨ 미리 넣기: 공용 패드는 막대 없이 「들어가기 ▶」 %s" % r["go"])
    ok(not real_errs(errs), "⑨ 오류 없음 %s" % errs[:3])
    await ctx.close()


async def size_part(br):
    # ⑩ 화면 크기
    for w, h in ((390, 844), (820, 1180), (1366, 900)):
        errs = []; RH.clear(); MODE.clear(); HOLD.clear()
        ctx = await br.new_context(service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg = await lazy_page(ctx, errs, ME, w, h)
        await pg.evaluate(ROSTER, [{"r": "4321", "cls": "t3"}]); await pg.evaluate(ROOM, {"r": "4321"})
        await pg.evaluate("()=>HyBoss.refresh(true)"); await pg.wait_for_timeout(300)
        MODE["js/class.js"] = "hold"
        await pg.evaluate("()=>{ RaidJoin.open(); }"); await pg.wait_for_timeout(400)
        a = await pg.evaluate(JOIN)
        await shot(pg, "m3_load_%d" % w)
        HOLD["js/class.js"].set(); HOLD.clear(); MODE.clear()
        await until(pg, "()=>/\\bok\\b/.test((document.querySelector('.rjGo')||{}).className||'')")
        b = await pg.evaluate(JOIN)
        await shot(pg, "m3_ok_%d" % w)
        inb = lambda r: r["box"] and r["gr"] and r["box"][0] >= 0 and r["box"][0] + r["box"][2] <= r["vw"] and r["gr"][1] + r["gr"][3] <= r["vh"] and r["gr"][3] >= 60
        ok(inb(a) and inb(b), "⑩ %d: 입장 창 · 큰 단추가 화면 안 · 큰 단추 높이 %s (받는 중 · 다 받음)" % (w, [a["gr"], b["gr"]]))
        await pg.evaluate("()=>{ RaidJoin.close(); StudyUI.open(); }"); await pg.wait_for_timeout(600)
        gid = (await pg.evaluate(GID))[0]
        MODE["js/gramui.js"] = "hold"
        await pg.evaluate("(id)=>{ GramUI.start(id); }", gid); await pg.wait_for_timeout(400)
        f = await pg.evaluate("()=>{ const f=document.querySelector('#stGram .gwF'), c=f && f.querySelector('.gwChip'); const r=x=>{ const b=x.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.width)]; }; return {f:!!f, sw:document.documentElement.scrollWidth, vw:innerWidth, card:f ? r(f.querySelector('.gwSk')) : null, chip:c ? r(c.firstElementChild) : null}; }")
        await shot(pg, "m1_load_%d" % w)
        await pg.evaluate("()=>{ GramWait.bad=1; GramWait.draw(); }"); await shot(pg, "m1_fail_%d" % w)
        HOLD["js/gramui.js"].set(); HOLD.clear(); MODE.clear()
        await until(pg, "()=>!GramUI.__hyStub"); await pg.wait_for_timeout(500)
        await shot(pg, "m1_real_%d" % w)
        ok(f["f"] and f["sw"] <= f["vw"] and f["card"] and f["card"][0] >= 0 and f["card"][0] + f["card"][1] <= f["vw"], "⑩ %d: 문법 틀이 가로로 넘치지 않음 %s" % (w, f))
        ok(not real_errs(errs), "⑩ %d 오류 없음 %s" % (w, errs[:3]))
        await ctx.close()


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx = await br.new_context(service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        await gram_part(ctx)
        await join_part(ctx)
        await ctx.close()
        await pre_part(br)
        await size_part(br)
        await br.close()
    print("ALL OK" if not bad else "BAD %d" % len(bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())
