"""(v753 0-2f) 📥 받는 양 재기 — 서비스 워커를 진짜로 돌려서 slowsrv 로그로 센다 (진짜 3D 엔진 · 가짜 서버 localhost · 바깥 주소 0)
   ① 처음 켠 아이 기기: 설치가 끝날 때까지 받은 파일 · 크기(그대로/gzip -6 — 깃허브 페이지는 글자 파일을 gzip 으로 줌)
      묶음(core = index.html · words · css · 핵심 js) · 설치 때 미리 받는 나중 묶음(OPTIONAL) · 그림 · 안 받은 것(LAZY = 관리 · 시험지)
   ② 새 버전(index.html 만 바뀐 흉내 `_new`): 다시 받은 파일 — 안 바뀐 js/ · css/ 는 안 받음
   (0-9) ① index 가 ?h= 지문 쪽지로 부르는 파일(sw.js HQ)을 다 받음 · 처음 켤 때 서버가 통째로 보낸 수(참고) · js/run.js 는 CORE
   ③ 「이 파일만 바뀌면 다시 받는 양」 표 (index.html · sw.js 는 늘 다시 받음)
   표는 out/dl753.txt 에도 씀 · 「python3 dl753.py」 → 통과하면 ALL OK"""
import asyncio, gzip, json, os, re, socket, subprocess, sys, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
OUTD = os.path.join(HERE, "out"); os.makedirs(OUTD, exist_ok=True)
CTL = os.path.join(OUTD, "dl753_ctl.json"); LOG = CTL + ".log"
bad = []; TXT = []


def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)


def say(s=""):
    print(s, flush=True); TXT.append(s)


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def ctl(d):
    json.dump(d, open(CTL, "w"))
    try: os.remove(LOG)
    except Exception: pass


def served():
    try: return open(LOG).read().split()
    except Exception: return []


TEXT = (".html", ".js", ".css", ".json", ".webmanifest", ".svg")


def sizes(f):
    p = os.path.join(SITE, f)
    if not os.path.isfile(p): return (0, 0)
    b = open(p, "rb").read()
    return (len(b), len(gzip.compress(b, 6)) if f.endswith(TEXT) else len(b))


def kb(n): return "%.0f" % (n / 1024)


def lists():
    sw = open(os.path.join(SITE, "sw.js"), encoding="utf-8").read()
    out = {}
    for nm in ("CORE", "OPTIONAL", "LAZY"):
        m = re.search(r"const " + nm + r"\s*=\s*\[(.*?)\n?\];", sw, re.S)
        out[nm] = [u[2:] for u in re.findall(r'"(\./[^"]*)"', re.sub(r"//[^\n]*", "", m.group(1)))] if m else []
    return out


def hq_list():
    """(0-9) sw.js HASH 칸의 HQ = index.html 이 ?h= 지문 쪽지를 붙여 부르는 우리 파일"""
    sw = open(os.path.join(SITE, "sw.js"), encoding="utf-8").read()
    m = re.search(r"const HQ = \[(.*?)\];", sw)
    return re.findall(r'"([^"]+)"', m.group(1)) if m else []


def full(L, f):
    """서버가 통째로 보낸 횟수 (slowsrv 로그: 청할 때마다 「경로」 · 304 로 「그대로 써」 답하면 「304:경로」도)"""
    return L.count(f) - L.count("304:" + f)


def table(title, files):
    tr = tg = 0; rows = []
    for f in files:
        a, b = sizes(f); tr += a; tg += b; rows.append((f, a, b))
    say("  %s — %d개 · 그대로 %s KB · gzip %s KB" % (title, len(files), kb(tr), kb(tg)))
    for f, a, b in sorted(rows, key=lambda x: -x[1])[:8]:
        say("      %-26s %7s KB  (gzip %s)" % (f, kb(a), kb(b)))
    return tr, tg


async def main():
    L = lists()
    ctl({}); port = free_port()
    srv = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), SITE, str(port), CTL])
    time.sleep(0.8)
    U = "http://127.0.0.1:%d/index.html" % port
    try:
        async with async_playwright() as p:
            br = await p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            cx = await br.new_context(viewport={"width": 820, "height": 1180}); await cx.add_init_script("window.HY_LAZY=1;")   # 자동 시험 브라우저는 묶음을 미리 넣으므로(webdriver) 진짜 아이 기기 길(HY_LAZY)로
            pg = await cx.new_page()
            await pg.goto(U, wait_until="commit", timeout=120000)
            for _ in range(90):
                if await pg.evaluate("()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
                await asyncio.sleep(0.5)
            for _ in range(90):   # 설치가 끝날 때까지(캐시에 CORE 가 다 들어옴)
                n = await pg.evaluate("async()=>{ const k=await caches.keys(); if(!k.length) return 0; return (await (await caches.open(k[0])).keys()).length; }")
                if n >= len(L["CORE"]) - 1: break
                await asyncio.sleep(0.5)
            await asyncio.sleep(6)
            first = sorted(set(served()))
            ver = await pg.evaluate("()=>window.GAME_VER")
            say("== 받는 양 (%s · 서비스 워커 켠 아이 기기 · 처음 켬)" % ver)
            core_got = [f for f in first if f in L["CORE"] or f == "index.html" or f == "sw.js"]
            opt_got = [f for f in first if f in L["OPTIONAL"] and f not in core_got]
            other = [f for f in first if f not in core_got and f not in opt_got]
            lazy_got = [f for f in first if f in L["LAZY"]]
            code = lambda fs: [f for f in fs if f.endswith((".html", ".js", ".css", ".json", ".webmanifest")) or f == "sw.js"]
            a = table("① 첫 화면 몫(CORE) 글자 파일", code(core_got))
            b = table("   설치 때 미리 받는 나중 묶음·글자(OPTIONAL)", code(opt_got))
            im = [f for f in first if not f.endswith((".html", ".js", ".css", ".json", ".webmanifest"))]
            ri = sum(sizes(f)[0] for f in im)
            say("  그림·소리 등 %d개 · %s KB" % (len(im), kb(ri)))
            ix, wd, hc = sizes("index.html"), sizes("js/words.js"), sizes("css/hy.css")
            say("  ▶ 첫 방문에 꼭 받는 3개 = index.html %s + js/words.js %s + css/hy.css %s = %s KB (gzip %s KB)" % (kb(ix[0]), kb(wd[0]), kb(hc[0]), kb(ix[0] + wd[0] + hc[0]), kb(ix[1] + wd[1] + hc[1])))
            say("  ▶ 글자 파일 모두(CORE + 미리) = %s KB (gzip %s KB)" % (kb(a[0] + b[0]), kb(a[1] + b[1])))
            lazy_code = [f for f in lazy_got if f.startswith(("js/", "css/"))]   # data/gcard.json 은 첫 화면의 문법 카드가 씀
            ok(not lazy_code, "① 나중 묶음(LAZY: 관리 · 시험지 js/css)은 설치 때 안 받음 %s" % lazy_code)
            ok("index.html" in first and "js/words.js" in first and "css/hy.css" in first, "① index.html · js/words.js · css/hy.css 를 받음")
            ok(all(f in first for f in code(L["CORE"]) if f != "./"), "① CORE 글자 파일을 다 받음 %s" % [f for f in code(L["CORE"]) if f not in first][:3])
            raw = served(); HQ = hq_list()
            ok(len(HQ) >= 5 and all(f in first for f in HQ), "① (0-9) index 가 ?h= 지문 쪽지로 부르는 우리 파일 %d개(sw.js HQ)를 다 받음 %s" % (len(HQ), [f for f in HQ if f not in first]))
            say("  (참고) 처음 켤 때 서버가 통째로 보낸 수 — " + " · ".join("%s %d" % (f, full(raw, f)) for f in ["index.html", "three.min.js"] + HQ[:4]))
            say("         설치는 화면과 같은 ?h= 주소로 「바뀌었나」 물음(sw360 이 봄) → 브라우저 HTTP 저장본을 쓰면 짧은 답(304). 이 시험 브라우저는 index.html · three.min.js 도 늘 두 번(예전과 같음) → 세지 않음")
            ok("js/run.js" in L["CORE"] and "js/run.js" not in L["OPTIONAL"] and "js/run.js" in first,
               "① (0-9) 놀이 파일 js/run.js 는 CORE(설치가 꼭 받음) · 통째로 받은 수 %d번 (첫 화면 뒤 미리 받기와 겹치면 2번일 수 있음)" % full(raw, "js/run.js"))
            # ② 새 버전 (index.html 만 바뀜)
            ctl({"_new": {"ver": "hyeng-v999", "mark": "<!--v999-->"}})
            await pg.goto(U, wait_until="commit", timeout=120000)
            got = False
            for _ in range(90):
                if "hyeng-v999" in await pg.evaluate("async()=>(await caches.keys()).join(',')"): got = True; break
                await asyncio.sleep(0.5)
            await asyncio.sleep(4)
            second = sorted(set(served()))
            ok(got, "② 새 버전 캐시 생김")
            again = [f for f in second if f.endswith((".js", ".css", ".json", ".html", ".webmanifest")) and f != "index.html" and f != "sw.js"]
            same_js = [f for f in again if f.startswith(("js/", "css/"))]
            say("== 새 버전(index.html 만 바뀜): 다시 받은 글자 파일 = index.html %s KB · sw.js %s KB · 그 밖 %s" % (kb(sizes("index.html")[0]), kb(sizes("sw.js")[0]), again or "없음"))
            ok(not same_js, "② 안 바뀐 js/ · css/ 는 다시 안 받음 %s" % same_js)
            await br.close()
        # ③ 파일 하나만 바뀌었을 때 다시 받는 양
        say("== 파일 하나만 바뀌면 다시 받는 양 (index.html · sw.js 는 늘 같이 다시 받음 = %s KB · gzip %s KB)" % (kb(sizes("index.html")[0] + sizes("sw.js")[0]), kb(sizes("index.html")[1] + sizes("sw.js")[1])))
        base = (sizes("index.html")[0] + sizes("sw.js")[0], sizes("index.html")[1] + sizes("sw.js")[1])
        for f in ("js/words.js", "css/hy.css", "js/run.js", "js/class.js", "css/class.css", "js/admin.js", "js/paper.js", "js/gramui.js", "acct.js"):   # (0-2g) js/run.js
            s = sizes(f); where = "CORE" if f in L["CORE"] else "OPTIONAL" if f in L["OPTIONAL"] else "LAZY" if f in L["LAZY"] else "?"
            say("      %-14s (%s) → %s KB · gzip %s KB  (+ index · sw 합쳐 %s KB · gzip %s KB)" % (f, where, kb(s[0]), kb(s[1]), kb(s[0] + base[0]), kb(s[1] + base[1])))
    finally:
        srv.terminate()
    open(os.path.join(OUTD, "dl753.txt"), "w", encoding="utf-8").write("\n".join(TXT) + "\n")
    print("ALL OK" if not bad else "BAD %d" % len(bad))

asyncio.run(main())
