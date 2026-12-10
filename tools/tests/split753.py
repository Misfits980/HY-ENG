"""(v753) 📦 0-2 index.html 나누기 시험 — 뼈대(0-2a): 필요할 때 받기(HYMOD) 자체를 가짜 묶음으로 본다. 진짜 묶음(words·admin·paper·gramui·cls) 길은 0-2f 에서 채움.

  ① 파일: index.html 크기·gzip · swhash --check(MODH 포함) · modcheck · HY_MODS 파일이 다 있음
  ② 자동 시험(webdriver) = 미리 넣기: HY_MODS 에 가짜 묶음을 넣은 index 를 주면 document.write 로 deps 차례대로 · acct-sync.js 앞에서 돎 · done 표시
  ③ HY_LAZY=1 = 진짜 나중 받기: 같은 index 인데 처음엔 없음 → HYMOD.need 로 받고 CSS 도 들어감
  ④ need: 받기 · 두 번째는 안 받음 · 대역(HYMOD.stub)이 받은 뒤 진짜를 부름 · 0.4초 넘으면 「📦 준비 중」
  ⑤ 3번 못 받으면 「못 받았어요」 카드(0.7초·1.4초 쉬고) → 「다시 해 보기」로 이어서 받음
  ⑥ 지문이 다르면 저장본 건너뛰고(cache reload · ?hyr=) 한 번 더 → 맞으면 그대로 · 그래도 다르면 「새 버전」 카드(코드는 안 돎)
  (0-2b) ① 에 js/words.js 확인 · 「words.js 가 안 오면 🔄 · 기록」 은 load752 ②b·②c
  ⑦ 돌다가 오류 → 「여는 중에 문제」 카드 · 다시 받지 않음 · 오류 기록(GUARD)에 묶음 · 파일 이름(sourceURL)
진짜 서버·바깥 주소는 안 씀(harness 죽은 프록시 · HY_FB_LOCAL)."""
import asyncio, sys, os, re, json, gzip, hashlib, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

ROOT = SITE
bad = []


def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)


def h16(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]


# 가짜 묶음 (저장소에는 없음 — 시험 route 가 줌)
MOD = {
    "js/_t759.js": '"use strict";\nvar T759 = {n: 1};\nwindow.ORD = (window.ORD || []).concat("t759");\ntry{ HYMOD.ran("t759"); }catch(e){}\n',
    "js/_t758.js": '"use strict";\nvar T758 = {v: 1, dep: typeof T759, acct: typeof window.HYSYNC};\nwindow.ORD = (window.ORD || []).concat("t758");\ntry{ HYMOD.ran("t758"); }catch(e){}\n',
    "css/_t758.css": ".t758x{color:rgb(1, 2, 3)}\n",
    "js/_t1.js": '"use strict";\nvar T1 = {v: 7, go(a){ return a * 2; }};\ntry{ HYMOD.ran("t1"); }catch(e){}\n',
    "css/_t1.css": ".t1x{color:rgb(4, 5, 6)}\n",
    "js/_t2.js": '"use strict";\nvar T2 = {v: 2};\ntry{ HYMOD.ran("t2"); }catch(e){}\n',
    "js/_t3.js": '"use strict";\nvar T3 = {v: 3};\ntry{ HYMOD.ran("t3"); }catch(e){}\n',
    "js/_t4.js": '"use strict";\nvar T4 = {v: 4};\ntry{ HYMOD.ran("t4"); }catch(e){}\n',
    "js/_t5.js": '"use strict";\nvar T5 = {v: 5};\ntry{ HYMOD.ran("t5"); }catch(e){}\n',
    "js/_t6.js": '"use strict";\nconst T6a = 1;\nnull.boom;\nvar T6 = {v: 6};\ntry{ HYMOD.ran("t6"); }catch(e){}\n',
}
OLD5 = '"use strict";\nvar T5 = {v: -5};\ntry{ HYMOD.ran("t5"); }catch(e){}\n'   # 옛 저장본 흉내 (지문 다름)
HITS = {}
MODE = {}   # 파일 → "fail"(못 받음) · "slow"(0.9초) · "old1"(처음 한 번 옛것) · "old"(늘 옛것)


async def myroute(r):
    url = r.request.url
    p = url[len(ORIGIN):].split("?")[0] if url.startswith(ORIGIN) else ""
    if p in MOD:
        HITS.setdefault(p, []).append(url)
        m = MODE.get(p)
        if m == "fail":
            return await r.fulfill(status=503, body="busy")
        if m == "slow":
            await asyncio.sleep(0.9)
        body = MOD[p]
        if m == "old" or (m == "old1" and len(HITS[p]) == 1):
            body = OLD5 if p == "js/_t5.js" else "/*old*/" + MOD[p]
        return await r.fulfill(status=200, body=body, content_type="text/css" if p.endswith(".css") else "application/javascript")
    if p == "index.html" and MODE.get("index"):
        h = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        mods = {"t758": {"js": "js/_t758.js", "css": "css/_t758.css", "deps": ["t759"]}, "t759": {"js": "js/_t759.js"}}
        h2 = re.sub(r"const HY_MODS = \{.*?\};", lambda m: "const HY_MODS = " + json.dumps(mods) + ";", h, count=1)
        # 지문 칸이 다른 버전 것(HY_MODH_FOR ≠ GAME_VER · swhash 깜빡)이면 지문을 안 봄 → 틀린 지문이 있어도 받음
        h2 = re.sub(r'const HY_MODH_FOR = "[^"]*";\nconst HY_MODH = \{.*?\};', 'const HY_MODH_FOR = "v0";\nconst HY_MODH = {"js/_t758.js":"0000000000000000"};', h2, count=1)
        return await r.fulfill(status=200, body=h2, content_type="text/html")
    return await route(r)


async def page(ctx, lazy=False, rewrite=False, errs=None):
    MODE["index"] = rewrite
    pg = await ctx.new_page()
    if errs is not None: pg.on("pageerror", lambda e: errs.append(str(e)))
    if lazy: await pg.add_init_script("window.HY_LAZY=1;")
    await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    return pg


def files_part():
    ix = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    raw, gzz = len(ix.encode()), len(gzip.compress(ix.encode(), 9))
    print("   index.html %.1fKB · gzip %.1fKB (목표 1.5MB · 500KB · 지금 나눈 묶음은 아직 없음 — 0-2b~0-2e)" % (raw / 1024, gzz / 1024))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "swhash.py"), "--check"], capture_output=True, text=True)
    ok(r.returncode == 0 and "MODH OK" in r.stdout, "① swhash --check (MODH · HASH): " + r.stdout.strip().replace("\n", " · "))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "modcheck.py")], capture_output=True, text=True)
    ok(r.returncode == 0, "① modcheck: " + r.stdout.strip().split("\n")[-1])
    m = re.search(r"const HY_MODS = (\{.*?\});", ix)
    mods = json.loads(m.group(1)) if m else None
    ok(mods is not None, "① index.html 에 HY_MODS 칸")
    miss = [f for v in (mods or {}).values() for f in (v.get("js"), v.get("css")) if f and not os.path.isfile(os.path.join(ROOT, f))]
    ok(not miss, "① HY_MODS 파일이 다 있음 %s" % (miss or ""))
    gv = re.search(r'const GAME_VER = "([^"]+)"', ix).group(1)
    ok(re.search(r'const HY_MODH_FOR = "%s";' % re.escape(gv), ix) is not None, "① HY_MODH_FOR = GAME_VER(%s)" % gv)
    # (v753 0-2b) 단어 자료 = js/words.js (같이 받음: preload + <script src> 가 메인 앞 · sw CORE · 끝에 mark('words') · 첫 줄 "use strict" · 단어가 index.html 에 안 남음)
    wj = os.path.join(ROOT, "js", "words.js")
    wt = open(wj, encoding="utf-8").read() if os.path.isfile(wj) else ""
    sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
    ok(wt.startswith('"use strict";') and wt.rstrip().endswith("try{ HY_BOOT.mark('words'); }catch(e){}") and "const WORD_BANK = [" in wt and "const COURSE_KO = " in wt and "const DEX_ADD" in wt, "① js/words.js: 맨 위 use strict · 끝 mark('words') · WORD_BANK · COURSE_KO(맨 위) · DEX_ADD · %.0fKB" % (len(wt.encode()) / 1024))
    ok("const WORD_BANK = [" not in ix and "const COURSE = {" not in ix and "const COURSE_KO" not in ix, "① index.html 에는 단어 자료가 안 남음")
    ok('<link rel="preload" as="script" href="js/words.js">' in ix and ix.count('<script src="js/words.js" onerror="window.HY_WORDS_BAD=1">') == 1
       and ix.index('<script src="js/words.js"') < ix.index('HY_BOOT.mark("main")'), "① index.html: <link preload> + <script src=js/words.js onerror> 가 메인 스크립트 앞")
    ok(re.search(r'const CORE\s*=\s*\[.*?"\./js/words\.js"', sw, re.S) is not None, "① sw.js CORE 에 ./js/words.js")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "words", "sync.py"), "--check"], capture_output=True, text=True)
    ok(r.returncode == 0, "① sync.py --check (js/words.js 를 봄): " + r.stdout.strip())
    ok(ix.count("HYMOD.preload(); document.write(HYMOD.tags())") == 1 and ix.index("document.write(HYMOD.tags())") < ix.index('<script src="acct-sync.js">'), "① 미리 넣기 줄은 메인 스크립트 끝 · acct-sync.js 앞")


async def main():
    files_part()
    async with async_playwright() as p:
        br = await p.chromium.launch(); ctx = await br.new_context(service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        # ② 미리 넣기
        errs = []
        pg = await page(ctx, rewrite=True, errs=errs)
        r = await pg.evaluate("()=>({wd:navigator.webdriver, ord:window.ORD||[], v:window.T758 && T758.v, dep:window.T758 && T758.dep, acct:window.T758 && T758.acct, d:Object.assign({}, HYMOD.done), pre:HYMOD.pre, tags:document.querySelectorAll('script[data-mod],link[data-mod]').length, col:(()=>{ const d=document.createElement('div'); d.className='t758x'; document.body.appendChild(d); const c=getComputedStyle(d).color; d.remove(); return c; })()})")
        ok(r["wd"] and r["pre"] and r["ord"] == ["t759", "t758"], "② 자동 시험: 미리 넣기 · deps 먼저 %s" % r["ord"])
        ok(r["v"] == 1 and r["dep"] == "object" and r["acct"] == "undefined", "② 묶음이 acct-sync.js 앞에서 돎 (HYSYNC 전) %s" % r)
        ok(r["d"].get("t758") == 1 and r["d"].get("t759") == 1 and r["tags"] == 3 and r["col"] == "rgb(1, 2, 3)", "② done 표시 · <script>/<link> 3개 · CSS 들어감")
        n0 = len(HITS.get("js/_t758.js", []))
        r = await pg.evaluate("async()=>{ await HYMOD.need('t758'); return document.querySelectorAll('[data-mod=t758]').length; }")
        ok(len(HITS.get("js/_t758.js", [])) == n0 and r == 2, "② 미리 넣은 묶음을 need 해도 다시 안 받음 · 안 넣음")
        ok(not real_errs(errs), "② 오류 없음 %s" % errs[:3])
        await pg.close()
        # ③ HY_LAZY = 진짜 나중 받기
        errs = []; HITS.clear(); MODE.clear()
        pg = await page(ctx, lazy=True, rewrite=True, errs=errs)
        r = await pg.evaluate("()=>({t:typeof T758, pre:HYMOD.pre, n:document.querySelectorAll('[data-mod]').length})")
        ok(r == {"t": "undefined", "pre": False, "n": 0} and not HITS, "③ HY_LAZY: 처음엔 안 받음 %s" % r)
        r = await pg.evaluate("async()=>{ await HYMOD.need('t758'); return {v:T758.v, ord:window.ORD, st:document.querySelectorAll('style[data-mod=t758]').length, sc:document.querySelectorAll('script[data-mod]').length}; }")
        ok(r["v"] == 1 and r["ord"] == ["t759", "t758"] and r["st"] == 1 and r["sc"] == 2, "③ need → deps 먼저 받고 넣음 %s" % r)
        ok(len(HITS.get("js/_t758.js", [])) == 1, "③ HY_MODH_FOR 가 GAME_VER 와 다르면 지문을 안 봄 (틀린 지문인데 한 번에 받음)")
        ok(not real_errs(errs), "③ 오류 없음 %s" % errs[:3])
        await pg.close()
        # ④~⑦ 가짜 묶음을 런타임에 등록
        errs = []; HITS.clear(); MODE.clear()
        pg = await page(ctx, lazy=True, errs=errs)
        await pg.evaluate("""()=>{ Object.assign(HY_MODS, {t1:{js:'js/_t1.js', css:'css/_t1.css'}, t2:{js:'js/_t2.js'}, t3:{js:'js/_t3.js'}, t4:{js:'js/_t4.js'}, t5:{js:'js/_t5.js'}, t6:{js:'js/_t6.js'}});
            window.T1 = HYMOD.stub('t1', 'T1', {v:0, now(){ return 'stub'; }}, ['go']); }""")
        r = await pg.evaluate("()=>({v:T1.v, now:T1.now(), st:T1.__hyStub})")
        ok(r == {"v": 0, "now": "stub", "st": "t1"}, "④ 대역: 바로 읽는 값 · 빈 함수 %s" % r)
        MODE["js/_t1.js"] = "slow"
        r = await pg.evaluate("""async()=>{ const seen=[]; const t=setInterval(()=>{ if(document.getElementById('hyModWait')) seen.push(1); }, 50);
            const v=await T1.go(21); clearInterval(t); return {v, real:T1.v, stub:T1.__hyStub===undefined, wait:seen.length>0, gone:!document.getElementById('hyModWait'),
              col:(()=>{ const d=document.createElement('div'); d.className='t1x'; document.body.appendChild(d); const c=getComputedStyle(d).color; d.remove(); return c; })()}; }""")
        ok(r["v"] == 42 and r["real"] == 7 and r["stub"], "④ 대역 메서드 → 받은 뒤 진짜를 부름 (21×2=%s)" % r["v"])
        ok(r["wait"] and r["gone"], "④ 0.4초 넘으면 「📦 준비 중」 → 끝나면 사라짐")
        ok(r["col"] == "rgb(4, 5, 6)", "④ CSS 묶음도 들어감")
        n = len(HITS.get("js/_t1.js", []))
        await pg.evaluate("async()=>{ await HYMOD.need('t1'); await T1.go(1); }")
        ok(n == 1 and len(HITS.get("js/_t1.js", [])) == 1, "④ 두 번째는 다시 안 받음")
        # ⑤ 못 받음 3번 → 카드 → 다시 해 보기
        MODE["js/_t2.js"] = "fail"
        await pg.evaluate("()=>{ window._t2=null; HYMOD.need('t2').then(()=>{ window._t2='ok'; }, e=>{ window._t2='no:'+e.message; }); }")
        await pg.wait_for_timeout(1500)
        ok(await pg.evaluate("()=>!document.getElementById('hyModCard')") and len(HITS.get("js/_t2.js", [])) == 2, "⑤ 0.7초 쉬고 두 번째 (아직 카드 없음) %d" % len(HITS.get("js/_t2.js", [])))
        await pg.wait_for_timeout(1500)
        r = await pg.evaluate("()=>{ const c=document.getElementById('hyModCard'); return c ? {why:c.dataset.why, t:c.innerText, again:!!c.querySelector('#hyModAgain'), re:!!c.querySelector('#hyModRe')} : null; }")
        ok(r and r["why"] == "net" and "못 받았어요" in r["t"] and r["again"] and r["re"] and len(HITS["js/_t2.js"]) == 3, "⑤ 3번 못 받음 → 「못 받았어요」 카드(다시 해 보기 · 🔄) %s" % (r and r["t"].replace("\n", " ")))
        rec = await pg.evaluate("()=>(GUARD.sent||[]).filter(x=>x.k==='mod').map(x=>x.m)")
        ok(any("못 받음 t2" in m for m in rec), "⑤ 오류 기록 'mod' %s" % rec[:2])
        MODE.pop("js/_t2.js")
        await pg.click("#hyModAgain"); await pg.wait_for_timeout(600)
        r = await pg.evaluate("()=>({p:window._t2, v:window.T2 && T2.v, card:!!document.getElementById('hyModCard')})")
        ok(r == {"p": "ok", "v": 2, "card": False}, "⑤ 다시 해 보기 → 받고 처음 약속이 이어짐 %s" % r)
        # 닫기 → 조용한 실패(AbortError — 오류 기록 안 함)
        MODE["js/_t3.js"] = "fail"
        await pg.evaluate("()=>{ window._t3=null; HYMOD.need('t3').then(()=>{ window._t3='ok'; }, e=>{ window._t3=e.name; }); }")
        await pg.wait_for_timeout(2600); await pg.click("#hyModX"); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("()=>window._t3") == "AbortError", "⑤ 닫기 → AbortError (오류 기록 안 함)")
        MODE.pop("js/_t3.js")
        # ⑥ 지문: 처음 옛것 → reload 로 새것
        await pg.evaluate("(h)=>{ HY_MODH['js/_t4.js']=h[0]; HY_MODH['js/_t5.js']=h[1]; }", [h16(MOD["js/_t4.js"]), h16(MOD["js/_t5.js"])])
        MODE["js/_t4.js"] = "old1"
        r = await pg.evaluate("async()=>{ await HYMOD.need('t4'); return T4.v; }")
        u = HITS.get("js/_t4.js", [])
        ok(r == 4 and len(u) == 2 and "hyr=" in u[1] and "hyr=" not in u[0], "⑥ 지문 다름 → 저장본 건너뛰고(?hyr=) 한 번 더 → 새것 %s" % [x[len(ORIGIN):] for x in u])
        MODE["js/_t5.js"] = "old"
        await pg.evaluate("()=>{ window._t5=null; HYMOD.need('t5').then(()=>{ window._t5='ok'; }, e=>{ window._t5=e.name; }); }")
        await pg.wait_for_timeout(800)
        r = await pg.evaluate("()=>{ const c=document.getElementById('hyModCard'); return {why:c && c.dataset.why, t:c && c.innerText, t5:typeof T5, again:!!(c && c.querySelector('#hyModAgain'))}; }")
        ok(r["why"] == "new" and "새 버전" in (r["t"] or "") and r["t5"] == "undefined" and not r["again"], "⑥ 그래도 다르면 「새 버전」 카드 · 코드는 안 돎 %s" % (r["t"] or "").replace("\n", " "))
        await pg.click("#hyModX"); await pg.wait_for_timeout(200)
        # ⑦ 돌다가 오류
        await pg.evaluate("()=>{ window._t6=null; HYMOD.need('t6').then(()=>{ window._t6='ok'; }, e=>{ window._t6=e.name; }); }")
        await pg.wait_for_timeout(500)
        r = await pg.evaluate("()=>{ const c=document.getElementById('hyModCard'); return {why:c && c.dataset.why, t:c && c.innerText}; }")
        ok(r["why"] == "run" and "문제" in (r["t"] or ""), "⑦ 돌다가 오류 → 「여는 중에 문제」 카드")
        await pg.click("#hyModX"); await pg.wait_for_timeout(200)
        n = len(HITS.get("js/_t6.js", []))
        r = await pg.evaluate("async()=>{ try{ await HYMOD.load('t6'); return 'ok'; }catch(e){ return e.message; } }")
        ok(n == 1 and len(HITS.get("js/_t6.js", [])) == 1 and "오류" in r, "⑦ 다시 넣지 않음(const 가 반쯤 만들어짐) — 받기도 안 함")
        rec = await pg.evaluate("()=>(GUARD.sent||[]).map(x=>({k:x.k, m:x.m, s:x.s||'', st:x.st||''}))")
        er = [x for x in rec if x["k"] == "err" and "boom" in x["m"]]
        ok(any(x["k"] == "mod" and "묶음 오류 t6" in x["m"] for x in rec), "⑦ 오류 기록 'mod' 묶음 오류 t6")
        ok(er and ("_t6.js" in er[0]["s"] or "_t6.js" in er[0]["st"]), "⑦ 오류 기록에 파일 이름(sourceURL) %s" % (er[:1]))
        errs2 = [e for e in errs if "boom" not in e]
        ok(not real_errs(errs2), "④~⑦ 그 밖 오류 없음 %s" % errs2[:3])
        await br.close()
    print("ALL OK" if not bad else "BAD %d" % len(bad))


asyncio.run(main())
