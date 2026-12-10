"""(v752) ⏳ 「모험 준비 중」에서 멈춤 — 사용자(12-09) 「아이들 중에 모험 준비 중에서 멈추는 애들이 있어」
   진짜 서버(slowsrv.py · localhost)로 느린/끊긴 와이파이를 흉내 내고 서비스 워커도 진짜로 돌린다 (가짜 3D 엔진).
   ① 처음 켬 · index.html 이 받다가 끊김 → 막대가 움직이고(wait) · 「인터넷이 느려서」 안내 · 🔄 다시 켜기 · 오류 기록 「켜기 멈춤: 게임 파일(index.html)을 다 못 받음」
   ② three.min.js 가 안 옴 → 🔄 다시 켜기 · 기록 「3D 엔진(three.min.js)을 못 받음」
   ③ 빛 번짐 스크립트 하나가 안 옴 → 기다리지 않고 시작 (예전: 계속 멈춤)
   ④ 서비스 워커가 있는 패드 · index.html 이 느림/끊김 → 저장해 둔 화면으로 몇 초 안에 시작 (예전: 서버 첫 답만 보고 계속 기다림)
   ⑤ 새 버전 설치 = 안 바뀐 파일은 다시 안 받음(지문 HASH) · index.html 은 한 번만 · 새 캐시에 「./」도
   ⑥ 저절로 계속 새로 켜지면 기록 「다시 켜기 반복」
   ②f (v753 0-9) 처음 켤 때 모양 파일(css/hy.css)이 안 옴 → 흰 화면 대신 「모양 파일을 받는 중이에요…」 + 🔄 다시 · 기록 · 느리게라도 오면 안내를 걷고 켬
   ⑦ sw.js 지문이 지금 파일과 맞음 (tools/swhash.py --check) · (v753) 미러 태그(TAG)가 VERSION 번호와 다르면 --check 가 잡음
   (v753) 시험 서버(slowsrv)가 주는 sw.js 는 MIRROR = "" (미러 안 씀 → 진짜 jsDelivr 로 나가는 일 0 · 미러 시험은 mirror753)"""
import asyncio, json, os, re, socket, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
FAKE = os.path.join(HERE, "fake_three.js")
OUTD = os.path.join(HERE, "out"); os.makedirs(OUTD, exist_ok=True)
CTL = os.path.join(OUTD, "load752_ctl.json")
LOG = CTL + ".log"
# ⑤ 새 버전에서 다시 받으면 안 되는 「안 바뀐 파일」. (v753 0-2) CORE 에 새로 넣은 js/*.js · css/*.css 는 sw.js 에서 저절로 더해짐(same_list) — 그 밖에 손으로 더할 것은 여기에
SAME = ["acct.js", "acct-sync.js", "guard.js", "chat.js", "emoji-dom.js", "data/bex.json", "data/dex1.json", "versus.html", "manifest.webmanifest"]


def same_list(swsrc):
    m = re.search(r"const CORE\s*=\s*\[(.*?)\n?\];", swsrc, re.S)
    core = re.sub(r"//[^\n]*", "", m.group(1)) if m else ""
    return SAME + [u[2:] for u in re.findall(r'"(\./(?:js|css)/[^"]+)"', core) if u[2:] not in SAME]

ST = """()=>{ const L=document.getElementById('loading'), t=document.querySelector('#loading .ldTip'), r=document.getElementById('loadRe');
  const vis=x=>!!x && getComputedStyle(x).display!=='none' && !x.classList.contains('done');
  return {ld:vis(L), wait:!!L && L.classList.contains('wait'), tip:t?t.textContent:'', re:!!r && getComputedStyle(r).display!=='none', booted:!!window.__booted,
    rep:((window.GUARD&&GUARD.sent)||[]).filter(x=>/stuck|slow|loop|words/.test(x.k)).map(x=>x.k+': '+x.m), ver:window.GAME_VER||null,
    sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller)}; }"""


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def ctl(d):
    json.dump(d, open(CTL, "w"))
    try: os.remove(LOG)
    except Exception: pass


def served():
    try: return open(LOG).read().split()
    except Exception: return []


async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    r = subprocess.run([sys.executable, os.path.join(SITE, "tools", "swhash.py"), "--check"], capture_output=True, text=True)
    ok(r.returncode == 0, "⑦ sw.js 지문(HASH) = 지금 파일 · " + (r.stdout.strip() or r.stderr.strip())[:80])
    swsrc = open(os.path.join(SITE, "sw.js"), encoding="utf-8").read()
    vt = re.search(r'const VERSION = "hyeng-(v\d+)";', swsrc); tg = re.search(r'const TAG = "([^"]*)";', swsrc)
    ok(bool(vt and tg and vt.group(1) == tg.group(1)) and re.search(r'^const MIRROR = "[^"]*";', swsrc, re.M) is not None,
       "⑦ (v753) sw.js 에 미러 태그 TAG = VERSION 번호 · MIRROR 줄 한 줄 · %s %s" % (vt and vt.group(1), tg and tg.group(1)))
    tmp = os.path.join(OUTD, "load752_sw_tag.js")
    open(tmp, "w", encoding="utf-8").write(re.sub(r'const TAG = "[^"]*";', 'const TAG = "v1";', swsrc))
    r = subprocess.run([sys.executable, os.path.join(SITE, "tools", "swhash.py"), "--check", "--sw=" + tmp], capture_output=True, text=True)
    ok(r.returncode == 1 and "TAG" in r.stdout, "⑦ (v753) TAG 가 VERSION 번호와 다르면 --check 가 잡음 · " + (r.stdout.strip() or r.stderr.strip())[:80])
    ctl({}); port = free_port()
    srv = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), SITE, str(port), CTL, FAKE])
    time.sleep(0.8)
    U = "http://127.0.0.1:%d/index.html" % port
    try: served_sw = urllib.request.build_opener(urllib.request.ProxyHandler({})).open("http://127.0.0.1:%d/sw.js" % port, timeout=20).read().decode("utf-8")
    except Exception as e: served_sw = "ERR " + str(e)[:60]
    ok('const MIRROR = "";' in served_sw and "cdn.jsdelivr.net/gh/" not in served_sw, "⑦ (v753) 시험 서버의 sw.js 는 MIRROR = \"\" (진짜 jsDelivr 로 안 나감)" + ("" if "const MIRROR" in served_sw else " · " + served_sw[:60]))
    try:
        async with async_playwright() as p:
            # 바깥(Firebase·구글 시트 등)으로는 절대 안 나가게: 없는 프록시 + localhost 만 바로 (서비스 워커 요청까지 막힘 · 이 시험은 ?qa=1 이 아님)
            br = await p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"],
                                         proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            async def fresh():
                cx = await br.new_context(viewport={"width": 820, "height": 1180})
                await cx.add_init_script("window.HY_BOOT_K=0.25")     # 안내 7·15·25초 → 1.75·3.75·6.25초
                return cx, await cx.new_page()
            async def until(pg, f, secs):
                t0 = time.time(); s = None
                while time.time() - t0 < secs:
                    try: s = await pg.evaluate(ST)
                    except Exception: s = None
                    if s and f(s): return s, time.time() - t0
                    await asyncio.sleep(0.25)
                return s, None

            # ① 처음 켬 · index.html 2MB 에서 끊김
            ctl({"index.html": {"stall": 800000}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s, _ = await until(pg, lambda s: s["ld"], 6)
            ok(bool(s) and s["ld"] and s["wait"], "① 끊김: 「모험 준비 중」 막대가 움직임(wait) · " + str(s and s["tip"]))
            s, t = await until(pg, lambda s: "인터넷이 느려서" in s["tip"], 6)
            ok(t is not None, "① 끊김: 「인터넷이 느려서 조금 걸려요」 안내 · " + str(s and s["tip"]))
            s, t = await until(pg, lambda s: s["re"], 6)
            ok(t is not None and "다시 켜기" in s["tip"], "① 끊김: 🔄 다시 켜기 단추 · " + str(s and s["tip"]))
            s, t = await until(pg, lambda s: any(x.startswith("stuck") for x in s["rep"]), 8)
            ok(t is not None and "index.html" in " ".join(s["rep"]), "① 끊김: 오류 기록 「켜기 멈춤 · 게임 파일을 다 못 받음」 · " + str(s and s["rep"])[:160])
            await cx.close()

            # ② three.min.js 가 안 옴
            ctl({"three.min.js": {"hang": 1}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["re"], 10)
            ok(t is not None and not s["booted"], "② 3D 엔진 안 옴: 🔄 다시 켜기")
            s, t = await until(pg, lambda s: any(x.startswith("stuck") for x in s["rep"]), 8)
            ok(t is not None and "three.min.js" in " ".join(s["rep"]), "② 기록 「3D 엔진(three.min.js)을 못 받음」 · " + str(s and s["rep"])[:140])
            await cx.close()

            # ②b (v753 0-2b) js/words.js(단어 자료)가 안 옴 → 🔄 다시 켜기 · 기록 「단어 파일(js/words.js)」 — 게임 파일(index.html)은 다 왔는데 단어 파일만 안 오는 경우를 따로 알아봄
            ctl({"js/words.js": {"hang": 1}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["re"], 10)
            ok(t is not None and not s["booted"], "②b 단어 파일 hang: 🔄 다시 켜기")
            s, t = await until(pg, lambda s: any(x.startswith("stuck") for x in s["rep"]), 8)
            ok(t is not None and "js/words.js" in " ".join(s["rep"]) and "index.html" not in " ".join(s["rep"]), "②b 기록 「단어 파일(js/words.js)을 다 못 받음」 (index.html 탓이 아님) · " + str(s and s["rep"])[:140])
            await cx.close()
            # ②c 단어 파일이 아예 못 옴(끊김·404) → 기다리지 않고 바로 🔄 + 기록 「단어 파일」 (onerror → HY_WORDS_BAD)
            ctl({}); cx, pg = await fresh()
            await pg.route("**/js/words.js*", lambda r: r.abort())
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["re"], 8)
            ok(t is not None and not s["booted"] and t < 3, "②c 단어 파일 실패: 바로 🔄 다시 켜기 (%.1f초)" % (t or -1))
            s, t = await until(pg, lambda s: any(x.startswith("words") for x in s["rep"]), 5)
            ok(t is not None and "js/words.js" in " ".join(s["rep"]), "②c 기록 「단어 파일(js/words.js)을 못 받음」 · " + str(s and s["rep"])[:140])
            await cx.close()

            # ②d (v753 0-2e) 모양 파일(css/hy.css)이 아예 못 옴(404·끊김) → 기다리지 않고 바로 🔄 + 기록 「켜기 멈춤: 모양 파일(css/hy.css)을 못 받음」 (onerror → HY_CSS_BAD)
            ctl({}); cx, pg = await fresh()
            await pg.route("**/css/hy.css*", lambda r: r.abort())
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["re"], 8)
            ok(t is not None and not s["booted"] and t < 3, "②d 모양 파일 실패: 바로 🔄 다시 켜기 (%.1f초)" % (t or -1))
            s, t = await until(pg, lambda s: any(x.startswith("stuck") and "css/hy.css" in x for x in s["rep"]), 5)
            ok(t is not None and "모양 파일(css/hy.css)을 못 받음" in " ".join(s["rep"]), "②d 기록 「켜기 멈춤: 모양 파일(css/hy.css)을 못 받음」 · " + str(s and s["rep"])[:140])
            await cx.close()
            # ②e css/hy.css 가 404(서버가 없다고 답함) 여도 같음 — 에러 페이지가 모양 파일로 오는 경우
            ctl({}); cx, pg = await fresh()
            await pg.route("**/css/hy.css*", lambda r: r.fulfill(status=404, body="nope", content_type="text/html"))
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["re"], 8)
            ok(t is not None and not s["booted"] and t < 3, "②e 모양 파일 404: 바로 🔄 다시 켜기 (%.1f초)" % (t or -1))
            await cx.close()

            # ②f (v753 0-9) 처음 켬(서비스 워커 없음) · 모양 파일(css/hy.css)이 안 옴(hang) → 예전: <head> 의 모양 파일을 기다리느라 화면을 하나도 안 그림(흰 화면 · 🔄 도 기록도 없음)
            #     지금: 8초(×0.25 = 2초) 뒤 안내 화면 「모양 파일을 받는 중이에요…」 + [🔄 다시](?hyr= 붙여 새로 열기) · 기록 「켜기 멈춤: 모양 파일(css/hy.css)」 · 화면이 그려짐(사진 찍힘)
            CB = """()=>{ const b=document.getElementById('hyCssBox'), r=document.getElementById('hyCssRe');
              return {box:!!b, txt:b?b.textContent:'', re:!!r && getComputedStyle(r).display!=='none', booted:!!window.__booted, url:location.href,
                css:[...document.styleSheets].some(x=>(x.href||'').indexOf('css/hy.css')>=0), med:(document.getElementById('hyCss')||{}).media||'', ld:getComputedStyle(document.getElementById('loading')||document.body).position,
                rep:((window.GUARD&&GUARD.sent)||[]).filter(x=>/stuck/.test(x.k)).map(x=>x.k+': '+x.m)}; }"""
            async def cb(pg, f, secs):
                t0 = time.time(); s = None
                while time.time() - t0 < secs:
                    try: s = await pg.evaluate(CB)
                    except Exception: s = None
                    if s and f(s): return s, time.time() - t0
                    await asyncio.sleep(0.25)
                return s, None
            ctl({"css/hy.css": {"hang": 1}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s, t = await cb(pg, lambda s: s["box"] and s["re"], 10)
            ok(t is not None and "모양 파일을 받는 중" in s["txt"] and "다시" in s["txt"] and not s["booted"],
               "②f 모양 파일 hang: %.1f초 만에 안내 「모양 파일을 받는 중이에요…」 + 🔄 다시 (예전: 흰 화면) · %s" % (t or -1, str(s and s["txt"])[:40]))
            ok(bool(s) and s["med"] == "print", "②f 바꿔 끼운 <link id=hyCss> 는 media=print (사파리도 화면·스크립트를 안 막음 — 맞는 media 면 웹킷은 스크립트가 넣은 것도 막음) · %s" % (s and s["med"]))
            try: await pg.screenshot(path=os.path.join(OUTD, "load752_2f_css.png"), timeout=6000); shot = True
            except Exception as e: shot = False; print("    사진 못 찍음:", str(e)[:80])
            ok(shot, "②f 모양 파일을 기다리는 동안에도 화면이 그려짐 (사진 찍힘 · out/load752_2f_css.png)")
            s, t = await cb(pg, lambda s: any("css/hy.css" in x for x in s["rep"]), 6)
            ok(t is not None, "②f 기록 「켜기 멈춤: 모양 파일(css/hy.css)…」 · " + str(s and s["rep"])[:150])
            print("    (참고) 모양 파일을 서버에 청한 수 %d번 (안내를 띄워도 받던 것을 이어 받음 → 1번이면 좋음)" % served().count("css/hy.css"))
            await pg.click("#hyCssRe", timeout=5000)
            s, t = await cb(pg, lambda s: "hyr=" in s["url"], 6)
            ok(t is not None, "②f 🔄 다시 → ?hyr= 붙여 새로 엶 · " + str(s and s["url"])[-40:])
            await cx.close()
            # ②f 느리지만 옴(4초 뒤 답) → 안내가 떴다가(2초) 모양이 오면 걷히고 게임이 켜짐 (저절로 다시 켜지 않음)
            ctl({"css/hy.css": {"hdr": 4}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s1, t1 = await cb(pg, lambda s: s["box"], 8)
            s, t = await cb(pg, lambda s: s["booted"] and not s["box"] and s["css"], 25)
            ok(t1 is not None and t is not None and s["ld"] == "fixed" and s["med"] == "all" and "hyr=" not in s["url"],
               "②f 모양 파일 느림(4초): 안내가 떴다가 → 모양이 오면 걷히고 켜짐 (%.1f초 · 모양 입힘 %s · media %s · %s)" % (t or -1, s and s["ld"], s and s["med"], str(s and s["rep"])[:80]))
            await cx.close()

            # ③ 빛 번짐 스크립트 하나가 안 옴 → 6초 뒤 그냥 시작
            ctl({"lib/RenderPass.js": {"hang": 1}}); cx, pg = await fresh()
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["booted"] and not s["ld"], 20)
            ok(t is not None, "③ 빛 번짐 하나 안 옴: 기다리지 않고 시작 (%.1f초)" % (t or -1))
            await cx.close()

            # ④ 서비스 워커가 있는 패드
            ctl({}); cx, pg = await fresh()
            await pg.goto(U)
            for _ in range(60):
                if await pg.evaluate("()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
                await asyncio.sleep(0.5)
            await asyncio.sleep(2)
            ok(await pg.evaluate("()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"), "④ 준비: 서비스 워커 켜짐")
            keys = await pg.evaluate("async()=>{ const c=await caches.open('hyeng-'+window.GAME_VER); return (await c.keys()).map(r=>new URL(r.url).pathname) }")
            ok(any(k.endswith("/") for k in keys) and any(k.endswith("/index.html") for k in keys) and any(k.endswith("/acct.js") for k in keys),
               "④ 준비: 캐시에 「./」·index.html·acct.js (%d칸)" % len(keys))
            for lab, c in (("끊김", {"index.html": {"stall": 800000}}), ("느림 160KB/s", {"index.html": {"bps": 160000}})):
                ctl(c); t0 = time.time()
                await pg.goto(U, wait_until="commit")
                s, t = await until(pg, lambda s: s["booted"] and not s["ld"], 14)
                ok(t is not None and t < 11, "④ 서비스 워커 + index %s → 저장해 둔 화면으로 시작 (%.1f초 · 예전엔 끝없이/25초)" % (lab, t or -1))

            # ⑤ 새 버전 설치 — 안 바뀐 파일은 다시 안 받음
            ctl({"_new": {"ver": "hyeng-v999", "mark": "<!--v999-->"}})
            await pg.goto(U)
            got = False
            for _ in range(60):
                if "hyeng-v999" in await pg.evaluate("async()=>(await caches.keys()).join(',')"):
                    got = True; break
                await asyncio.sleep(0.5)
            await asyncio.sleep(3)
            L = served()
            ok(got, "⑤ 새 버전 캐시 hyeng-v999 생김")
            ok(L.count("index.html") == 1, "⑤ index.html 은 한 번만 받음 (화면 + 설치가 같이 씀) · %d번" % L.count("index.html"))
            SL = same_list(swsrc); same = [f for f in SL if f in L]
            ok(not same, "⑤ 안 바뀐 파일 %d개(acct.js·guard.js·data/bex.json …)는 다시 안 받음 · 다시 받은 것 %s · 받은 것: " % (len(SL), same) + " ".join(sorted(set(x for x in L if not x.startswith("assets/"))))[:160])
            v999 = await pg.evaluate("""async()=>{ const c=await caches.open('hyeng-v999'); const K=(await c.keys()).map(r=>new URL(r.url).pathname);
              const ix=await c.match('./'); const t=ix?await ix.text():''; return {n:K.length, root:K.some(k=>/\\/$/.test(k)), acct:K.some(k=>/acct[.]js$/.test(k)), mark:t.slice(-12)}; }""")
            ok(v999["n"] >= len(keys) and v999["root"] and v999["acct"] and v999["mark"].endswith("<!--v999-->"),
               "⑤ 새 캐시가 다 채워짐 (「./」= 새 index · %s)" % json.dumps(v999, ensure_ascii=False))
            await cx.close()

            # ⑥ 저절로 계속 새로 켜짐
            ctl({}); cx, pg = await fresh()
            await pg.goto(U, wait_until="domcontentloaded")
            for _ in range(4):
                await pg.reload(wait_until="domcontentloaded"); await asyncio.sleep(0.4)
            s, t = await until(pg, lambda s: any(x.startswith("loop") for x in s["rep"]), 8)
            ok(t is not None, "⑥ 1분 반 안에 4번 넘게 새로 켜짐 → 기록 「다시 켜기 반복」 · " + str(s and s["rep"])[:120])
            await pg.goto("http://127.0.0.1:%d/proto/house.html" % port, wait_until="commit"); await asyncio.sleep(0.5)
            await pg.goto(U, wait_until="domcontentloaded"); await asyncio.sleep(3.5)
            s = await pg.evaluate(ST)
            ok(not any(x.startswith("loop") for x in s["rep"]), "⑥ 마을에 갔다 오기는 안 셈")
            await cx.close()
            await br.close()
    finally:
        srv.kill()
    print("\n결과:", "모두 통과" if not bad else "실패 %d개" % len(bad))
    sys.exit(1 if bad else 0)

asyncio.run(main())
