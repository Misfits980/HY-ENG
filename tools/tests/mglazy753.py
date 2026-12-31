"""(v753) 0-4 ④ 🕹 오락실 게임 파일 나중에 받기 — mglazy753 (진짜 3D · 죽은 프록시 · ?isle=1&v5=1&mglazy=1)
   ① 섬까지 받은 js 에 오락실 파일 10개(mg-ui·arena·grid·card-art·card·draw·fruit·c4·sport) 없음 · 게임 집 7채·문 빛 7·이름표 7개는 있음
   ⑤ 섬이 뜨고 15초 뒤 미리 받기가 10개를 fetch 만 (실행 안 함 = window.PUI 없음 · MG.GM 비어 있음) · 15초 전에는 0개
   ④ 🍉 mg-fruit.js 를 503 → (v754 4차) 섬 단추 줄 알약 「🎮 받는 중」 → 「🎮 다시 받기 ↻」(한국어만 · 섬 안 가림) → 503 을 풀고 알약 누르기 → 메뉴
   ② 7게임 각각: 문 앞 → 상황 단추 → 「준비 중」 카드 → 메뉴 → 한 판 시작 → 나가기 → 섬
   ③ META[k].nm·ic === GM[k].nm·ic (섬 이름표 = 게임 이름 그대로)
   ⑦ 데이터 절약(saveData) = 15초가 지나도 미리 받기 0개 · 휴대폰 390 「다시」 카드 사진
   ⑥ ?lite=0 = 예전처럼 처음부터 10개(<script>) · 옛 아이패드 768 사진
   (시험 36개는 자동 시험 기본 = 예전처럼 다 받음 · 나중에 받는 길은 이 시험이 봄)"""
import asyncio, sys, os, re, time, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
OUTD = OUT + "mglazy753/"; os.makedirs(OUTD, exist_ok=True)
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAAR1')); localStorage.setItem('hyeng_nick', '콩콩'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"""
MGF = ["mg-ui", "mg-stage", "mg-arena-fun", "mg-arena-team", "mg-arena-ui", "mg-arena", "mg-grid", "mg-card-art", "mg-card", "mg-draw", "mg-fruit", "mg-c4", "mg-dart", "mg-bowl", "mg-sport"]
GAMES = [("arena", "아레나"), ("grid", "발판"), ("card", "컬러팡"), ("draw", "그림"), ("c4", "4줄"), ("bowl", "볼링")]   # 🍉 과일은 ④ 에서
START = {   # 메뉴 → 한 판 시작 (메뉴 단추 · 시험 손잡이)
    "arena": "()=>MG.run.beginSolo()",
    "grid": "()=>document.querySelector('#mgUI .puM [data-m=solo]').click()",
    "card": "()=>MG.run.menuGo('solo')",
    "draw": "()=>MG.run.menuGo('solo')",
    "fruit": "()=>document.querySelector('#mgUI .puM [data-m=go]').click()",
    "c4": "()=>MG.run.menuGo('easy')",
    "bowl": "()=>{ MG.run.SET.vs='0'; MG.run.menuGo('bowl'); }",
}
PLAYING = """()=>{ const M=document.querySelector('#mgUI .puM'), R=MG.run||{}; let ph=''; try{ ph=String(R.phase||''); }catch(e){}
  return {on:MG.on, k:MG.k, puM:M?getComputedStyle(M).display:'none', ph}; }"""
# (v754 · 4차 시안 P0b-m1) 「준비 중」 카드 → 섬 단추 줄 작은 알약 #mgPill (받는 중 · 받았어요 · 다시 받기)
CARD = """()=>{ const el=document.getElementById('mgPill'); if(!el || !el.classList.contains('on')) return null; const r=el.getBoundingClientRect(), R=document.getElementById('ihRes'), rr=R?R.getBoundingClientRect():null;
  return {st:el.dataset.st||'', k:el.dataset.k||'', t:el.innerText.replace(/\\s+/g,' ').trim(), aria:el.getAttribute('aria-label')||'', h:Math.round(r.height), bars:el.querySelectorAll('.bars i').length,
    gap:rr ? Math.round(rr.left-r.right) : null, dy:rr ? Math.round((r.top+r.height/2)-(rr.top+rr.height/2)) : null}; }"""

class Net:
    """오락실 파일 요청 기록 · 503 · 받는 데 0.6초 (「준비 중」 카드가 보이게)"""
    def __init__(s): s.req = []; s.fail = set(); s.js = []; s.delay = 0.6
    async def route(s, r):
        u = r.request.url; m = re.search(r"/proto/(mg-[a-z0-9-]+)\.js", u)
        if u.startswith(ORIGIN) and u.split("?")[0].endswith(".js"):
            p = u[len(ORIGIN):].split("?")[0]; f = os.path.join(SITE, p)
            s.js.append((time.time(), p, os.path.getsize(f) if os.path.isfile(f) else 0, r.request.resource_type))
        if m and m.group(1) != "mg-core":
            n = m.group(1); s.req.append((time.time(), n, r.request.resource_type))
            if n in s.fail: return await r.fulfill(status=503, body="busy")
            if s.delay: await asyncio.sleep(s.delay)
        return await fake(r)
    def names(s, kind=None): return [n for (_, n, k) in s.req if kind is None or k == kind]
    def reset(s): s.req.clear(); s.js.clear()

async def open_isle(br, W, H, q, net, init=None):
    ctx = await br.new_context(viewport={"width": W, "height": H}, has_touch=True, is_mobile=W < 700, service_workers="block")
    if init: await ctx.add_init_script(init)
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.route("**/*", net.route); await pg.goto(ORIGIN + "proto/house.html?" + q); await pg.wait_for_timeout(400)
    await pg.evaluate(SETUP); net.reset(); await pg.reload(); await pg.wait_for_timeout(2600)
    await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(280):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && document.body.classList.contains('isleOn')"): break
        await pg.wait_for_timeout(250)
    await pg.evaluate("()=>{ HOUSE.setWx(false); tShift=0; }")
    return ctx, pg

async def act_btn(pg):
    return await pg.evaluate("()=>{ const b=document.getElementById('ihAct'); if(!b) return null; return {on:b.classList.contains('on'), t:b.innerText.replace(/\\s+/g,' ')}; }")
async def wait_btn(pg, sub, n=40):
    b = None
    for _ in range(n):
        b = await act_btn(pg)
        if b and b["on"] and sub in b["t"]: return b
        await pg.wait_for_timeout(250)
    return b
async def door(pg, k, sub):
    """문 앞으로 순간 이동 → 상황 단추(ihAct)가 그 게임이면 그것을 누름 · 아니면 그 게임 이름표(.tl)를 누름 (둘 다 같은 d.act → walkNear → MG.lobby)
       (문 바로 앞에서 카메라 방향에 따라 지붕 높이 이름표가 화면 밖이면 단추가 안 뜸 — v749 부터 그대로인 모습이라 시험은 이름표로)"""
    x, z = await pg.evaluate("(k)=>MG.DOOR[k]", k)
    await pg.evaluate("([x,z])=>TFAC.warp(x, z)", [x, z]); await pg.wait_for_timeout(700)
    b = await wait_btn(pg, sub, 8)
    return {"btn": bool(b and b["on"] and sub in b["t"]), "t": b and b["t"]}
async def press(pg, k, d):
    if d["btn"]: await pg.evaluate("()=>document.getElementById('ihAct').click()")
    else: await pg.evaluate("(k)=>document.querySelector('#tls .tl[data-k=mg_'+k+']').click()", k)
async def wait_card(pg, st, n=60):
    c = None
    for _ in range(n):
        c = await pg.evaluate(CARD)
        if c and c["st"] == st: return c
        await pg.wait_for_timeout(50)
    return c
async def wait_on(pg, k, n=60):
    for _ in range(n):
        if await pg.evaluate("(k)=>MG.on && MG.k===k && !document.querySelector('#mgLob.on')", k): return True
        await pg.wait_for_timeout(100)
    return False
async def play_exit(pg, k, tag):
    await pg.evaluate(START[k]); await pg.wait_for_timeout(1200)
    p = await pg.evaluate(PLAYING)
    ok(p["on"] and p["k"] == k and p["puM"] == "none" and p["ph"] != "menu", "② %s 한 판 시작 %s" % (tag, p))
    await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1600)
    st = await pg.evaluate("()=>({on:MG.on, place:HOUSE.place()})")
    ok(not st["on"] and st["place"] == "isle", "② %s 나가기 → 섬 %s" % (tag, st))

def kb(rows): return round(sum(r[2] for r in rows) / 1024)

async def main():
    nums = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        # ── A: 나중에 받기 (패드 820) ──
        net = Net()
        ctx, pg = await open_isle(br, 820, 1180, "isle=1&v5=1&mglazy=1", net)
        pf = await pg.evaluate("()=>({lazy:MG.lazy, at:MG.PF.at, go:MG.PF.go, now:Date.now()})")
        # ① 섬까지
        got = net.names(); js0 = list(net.js)
        nums["lazy_js_kb"] = kb(js0); nums["lazy_js_n"] = len(js0)
        ok(pf["lazy"] and not got, "① ?mglazy=1 = 나중에 받기 · 섬까지 오락실 파일 0개 (받은 것 %s) · 섬까지 JS %dKB" % (got, nums["lazy_js_kb"]))
        r = await pg.evaluate("""()=>({spot:Object.keys(MG.SPOT).sort().join(','), dg:Object.keys(MG.DG).length, gm:Object.keys(MG.GM).length, pui:!!window.PUI,
            lbl:LBL.filter(l=>/^mg_/.test(l.d.k)).map(l=>l.d.ic+' '+l.d.t), tl:document.querySelectorAll('#tls .tl[data-k^=mg_]').length,
            tag:(()=>{ try{ return HY_NETTAG(); }catch(e){ return 'x'; } })()})""")
        ok(r["spot"] == "arena,bowl,c4,card,draw,fruit,grid" and r["dg"] == 7 and r["gm"] == 0 and not r["pui"], "① 게임 집 7채 · 문 빛 7 · 게임 코드는 아직 없음 %s" % r)
        ok(len(r["lbl"]) == 7 and r["tl"] == 7, "① 이름표 7개 (META) %s" % r["lbl"])
        # ⑤ 미리 받기 = 섬이 뜨고 15초 뒤 · 하나씩 · fetch 만
        for _ in range(100):
            if await pg.evaluate("()=>MG.PF.at>0"): break
            await pg.wait_for_timeout(200)
        at = await pg.evaluate("()=>MG.PF.at")
        await pg.wait_for_timeout(max(0, int(at + 13500 - time.time() * 1000)))
        early = net.names()
        ok(not early, "⑤ 섬 뜬 뒤 13.5초까지 미리 받기 0개 (%s)" % early)
        for _ in range(120):
            if await pg.evaluate("()=>MG.PF.end>0"): break
            await pg.wait_for_timeout(250)
        pr = await pg.evaluate("()=>({go:MG.PF.go-MG.PF.at, end:MG.PF.end-MG.PF.go, done:MG.PF.done.slice(), pui:!!window.PUI, cpa:!!window.CPA, gm:Object.keys(MG.GM).length, sc:[...document.scripts].filter(s=>/mg-(?!core)/.test(s.src)).length})")
        kinds = sorted(set(k for (_, n, k) in net.req)); t1 = [t for (t, n, k) in net.req]
        seq = all(t1[i + 1] - t1[i] >= 0.5 for i in range(len(t1) - 1))   # 하나씩 (한 파일 0.6초 · 끝나야 다음)
        nums["prefetch_start_ms"] = pr["go"]; nums["prefetch_ms"] = pr["end"]
        ok(14900 <= pr["go"] <= 17500, "⑤ 미리 받기 시작 = 섬 뜬 뒤 %.1f초" % (pr["go"] / 1000))
        ok(sorted(pr["done"]) == sorted(MGF) and sorted(net.names()) == sorted(MGF) and kinds == ["fetch"] and seq, "⑤ 10개를 하나씩 fetch (종류 %s · %s)" % (kinds, pr["done"]))
        ok(not pr["pui"] and not pr["cpa"] and pr["gm"] == 0 and pr["sc"] == 0, "⑤ 실행은 안 함 (window.PUI 없음 · MG.GM 0 · <script> 0) %s" % pr)
        net.reset()
        # ④ 🍉 503 → 「다시」 카드 → 풀고 「🔄 다시」 → 메뉴
        net.fail.add("mg-fruit"); net.delay = 2.0   # 공통 화면(mg-ui)을 2초 동안 받음 → 「준비 중」 사진
        b = await door(pg, "fruit", "과일"); ok(b["btn"], "④ 🍉 문 앞 상황 단추 %s" % b)
        await press(pg, "fruit", b)
        c = await wait_card(pg, "load")
        ok(bool(c) and c["k"] == "fruit" and "받는 중" in c["t"] and "과일 합치기" in c["aria"] and c["bars"] == 3, "④ 「🎮 받는 중」 알약 %s" % c)
        ok(bool(c) and c["gap"] is not None and 0 <= c["gap"] <= 12 and abs(c["dy"]) <= 2 and c["h"] >= 30, "④ 알약 = 돈 칸 바로 왼쪽 · 같은 줄(가운데 높이 차 ≤2) · 높이 ≥30 %s" % c)
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUTD + "load_820.png"); net.delay = 0.6
        c = await wait_card(pg, "fail", 100)
        ok(bool(c) and "다시 받기" in c["t"], "④ 503 → 「🎮 다시 받기 ↻」 알약 (주황) %s" % c)
        ok(bool(c) and not re.search(r"[A-Za-z]", c["t"]) and await pg.evaluate("()=>{ const p=document.getElementById('mgPill'), r=p.getBoundingClientRect(); return document.elementFromPoint(r.left+r.width/2, r.top-6)===p; }"), "④ 한국어만 · 누르는 자리는 알약보다 위아래로 넓음 %s" % c)
        await pg.screenshot(path=OUTD + "fail_820.png")
        ok(await pg.evaluate("()=>!MG.GM.fruit && !MG.on"), "④ 실패 = 게임 안 들어감")
        net.fail.discard("mg-fruit")
        await pg.evaluate("()=>document.getElementById('mgPill').click()")
        c = await wait_card(pg, "load", 20); ok(bool(c), "④ 알약 누르면 다시 「받는 중」")
        ok(await wait_on(pg, "fruit"), "④ 503 을 풀고 다시 받기 → 🍉 과일 합치기 메뉴")
        await play_exit(pg, "fruit", "🍉")
        # 못 받아도 섬은 그대로 (가리는 카드 없음 · 알약만)
        net.fail.add("mg-c4"); b = await door(pg, "c4", "4줄")
        await press(pg, "c4", b); c = await wait_card(pg, "fail", 100)
        ok(bool(c), "④ 🔴 503 → 「다시 받기」 알약 (단추 %s · 알약 %s)" % (b, c))
        st = await pg.evaluate("()=>({card:!!document.querySelector('#mgLob.on'), on:MG.on, place:HOUSE.place()})")
        ok(bool(c) and not st["card"] and not st["on"] and st["place"] == "isle", "④ 못 받아도 섬 그대로 · 가리는 카드 없음 %s" % st)
        net.fail.discard("mg-c4")
        # ② 나머지 6게임
        for k, sub in GAMES:
            net.reset()
            b = await door(pg, k, sub); print("    %s 문 앞: %s" % (k, "상황 단추" if b["btn"] else "이름표 (%s)" % b["t"]), flush=True)
            await press(pg, k, b)
            c = await wait_card(pg, "load")
            ok(bool(c) and "받는 중" in c["t"], "② %s 「받는 중」 알약" % k)
            ok(await wait_on(pg, k), "② %s 메뉴" % k)
            want = [f for f in (["mg-card"] if k == "card" else ["mg-c4"] if k == "c4" else ["mg-arena-fun", "mg-arena-team", "mg-arena-ui", "mg-arena"] if k == "arena" else ["mg-dart", "mg-bowl", "mg-sport"] if k == "bowl" else ["mg-" + k])]
            sc = net.names("script")
            ok(sc == want, "② %s 받은 것 = %s (공통 화면 mg-ui 는 처음 한 번만)" % (k, sc))
            await play_exit(pg, k, k)
        # ③ 이름·아이콘 같음
        r = await pg.evaluate("()=>Object.keys(MG.META).map(k=>[k, !!MG.GM[k] && MG.GM[k].nm===MG.META[k].nm && MG.GM[k].ic===MG.META[k].ic, MG.META[k].ic+' '+MG.META[k].nm])")
        ok(len(r) == 7 and all(x[1] for x in r), "③ META = 게임 이름·아이콘 %s" % [x[2] for x in r])
        sc = await pg.evaluate("()=>[...document.scripts].map(s=>(s.src.match(/mg-[a-z0-9-]+/)||[''])[0]).filter(n=>n && n!=='mg-core')")
        ok(sorted(sc) == sorted(MGF), "③ 다 들어간 뒤 오락실 파일 <script> = 10개 하나씩 %s" % sc)
        # 다시 들어가면 바로 (카드 없음)
        b = await door(pg, "arena", "아레나"); await press(pg, "arena", b); await pg.wait_for_timeout(80)
        c = await pg.evaluate(CARD); ok(c is None or c["st"] != "load", "② 한 번 받은 게임은 「받는 중」 없이 바로 (%s)" % c)
        ok(await wait_on(pg, "arena"), "② 두 번째 아레나 = 바로 메뉴")
        await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1600)
        await ctx.close()
        # ── B: 데이터 절약 (휴대폰 390) · 「다시」 카드 사진 ──
        net = Net()
        ctx, pg = await open_isle(br, 390, 844, "isle=1&v5=1&mglazy=1", net, init="Object.defineProperty(Navigator.prototype, 'connection', {configurable:true, get(){ return {saveData:true, effectiveType:'4g'}; }});")
        await pg.wait_for_timeout(17500)
        r = await pg.evaluate("()=>({stop:MG.PF.stop, go:MG.PF.go, gm:Object.keys(MG.GM).length})")
        ok(not net.names() and r["stop"] == "saveData" and not r["go"], "⑦ 데이터 절약 = 17초 지나도 미리 받기 0개 %s" % r)
        net.fail.add("mg-ui"); b = await door(pg, "fruit", "과일")
        await press(pg, "fruit", b); c = await wait_card(pg, "fail", 100)
        ok(bool(c) and c["gap"] is not None and 0 <= c["gap"] <= 12 and abs(c["dy"]) <= 2 and c["h"] >= 30, "⑦ 휴대폰 390 「다시 받기」 알약 = 돈 칸 바로 왼쪽 · 같은 줄 %s" % c)
        await pg.screenshot(path=OUTD + "fail_390.png")
        await ctx.close()
        # ── C: ?lite=0 = 예전처럼 처음부터 다 (옛 아이패드 768) ──
        net = Net(); net.delay = 0
        ctx, pg = await open_isle(br, 768, 1024, "isle=1&v5=1&mglazy=1&lite=0", net)
        r = await pg.evaluate("()=>({lazy:MG.lazy, gm:Object.keys(MG.GM).sort().join(','), pui:!!window.PUI})")
        sc = net.names("script"); nums["eager_js_kb"] = kb(net.js); nums["eager_js_n"] = len(net.js)
        ok(not r["lazy"] and r["gm"] == "arena,bowl,c4,card,draw,fruit,grid" and r["pui"] and sorted(sc) == sorted(MGF), "⑥ ?lite=0 = 처음부터 10개 %s · %s" % (r, sc))
        b = await door(pg, "card", "컬러팡"); await press(pg, "card", b); await pg.wait_for_timeout(80)
        ok(await pg.evaluate(CARD) is None and await wait_on(pg, "card"), "⑥ 「준비 중」 없이 바로 메뉴")
        await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1600)
        await ctx.close()
        ok(not real_errs(errs), "화면 오류 없음 %s" % errs[:3])
        await br.close()
    nums["saved_kb"] = nums.get("eager_js_kb", 0) - nums.get("lazy_js_kb", 0)
    print("NUMS " + json.dumps(nums, ensure_ascii=False))
    print("BAD %d" % len(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)
asyncio.run(main())
