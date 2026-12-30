"""(v753) 📦 0-2 index.html 나누기 시험 — 뼈대(0-2a): 필요할 때 받기(HYMOD) 자체를 가짜 묶음으로 본다. 진짜 묶음(words·admin·paper·gramui·cls) 길은 0-2f 에서 채움.

  ① 파일: index.html 크기·gzip · swhash --check(MODH 포함) · modcheck · HY_MODS 파일이 다 있음
  ② 자동 시험(webdriver) = 미리 넣기: HY_MODS 에 가짜 묶음을 넣은 index 를 주면 document.write 로 deps 차례대로 · acct-sync.js 앞에서 돎 · done 표시
  ③ HY_LAZY=1 = 진짜 나중 받기: 같은 index 인데 처음엔 없음 → HYMOD.need 로 받고 CSS 도 들어감
  ④ need: 받기 · 두 번째는 안 받음 · 대역(HYMOD.stub)이 받은 뒤 진짜를 부름 · 0.4초 넘으면 「📦 준비 중」
  ⑤ 3번 못 받으면 「못 받았어요」 카드(0.7초·1.4초 쉬고) → 「다시 해 보기」로 이어서 받음
  ⑥ 지문이 다르면 저장본 건너뛰고(cache reload · ?hyr=) 한 번 더 → 맞으면 그대로 · 그래도 다르면 「새 버전」 카드(코드는 안 돎)
  (0-2b) ① 에 js/words.js 확인 · 「words.js 가 안 오면 🔄 · 기록」 은 load752 ②b·②c
  ⑦ 돌다가 오류 → 「여는 중에 문제」 카드 · 다시 받지 않음 · 오류 기록(GUARD)에 묶음 · 파일 이름(sourceURL)
  (0-2c 진짜 묶음 admin · paper · gramui — HY_LAZY 길은 페이지에 window.HY_LAZY=1)
  ⑧ HY_LAZY: 처음엔 Admin·Paper·GramUI·LifeUI·RosterMiss 가 대역 · 아무것도 안 받음 · 문법 카드(GramCard)·생활영어 문제·키 누르기는 받기 없이 됨
     → 버전 글씨 2초 누르기 → js/paper.js 다음 js/admin.js(+css)를 받고 관리 화면이 뜸 · 대역이 진짜로 바뀜 · 모양(css) 들어감
  ⑨ js/admin.js 길이 한 번 끊김 → 다시 받아 열림 · 3번 다 끊김 → 「못 받았어요」 카드(다시 해 보기 · 🔄) → 다시 해 보기로 열림
     (v753 P1-A) ⑨ ⑩ 은 이 탭에서 10분 안에 비밀번호를 넣은 길(Admin.isOn — 받고 바로 엶 · 카드). 비밀번호를 아직 안 넣었으면 받기 전에 비밀번호 칸부터(adm753 G)
  ⑩ js/admin.js 내용이 지문과 다름(옛 저장본 흉내) → 「새 버전」 카드 · 코드는 안 돎(Admin 은 대역 그대로 · 관리 화면 안 뜸)
  ⑪ 문법(GramUI.start) · 생활영어(LifeUI.start) · 시험지(Paper.open) · 숙제 쪽지(HyHW.slip) 가 각각 자기 묶음만 받고 뜸 · ?admin 주소 · 선생님 기기 8초 뒤 미리 받기
  ⑫ 자동 시험(미리 넣기): 켤 때 세 묶음이 진짜 · 넣는 차례 gramui → paper → admin · 오류 없음
  (0-2d 수업 게임 묶음 cls = js/class.js + css/class.css)
  ⑬ HY_LAZY: 처음엔 수업 게임 대역 15개(Raid · Battle · Board … ) · 아무것도 안 받음 · 대역 값(수업 게임 중 아님 · Raid.esc · HY_NETTAG 빈 값 · 그림은 아무것도 안 함)
  ⑭ 메뉴 「🎮 수업 게임」을 받는 동안 세 번 톡톡(느린 길) → (P1-B2) 입장 창이 받기 전에 바로 하나만(「⚔️ 수업 게임 준비 중」 표시 없음 · 「들어가기」 안 막대) → class.js·class.css 를 한 번씩 받음 · 모양 들어감
  ⑮ 주간 보스 배지 누르기 → 수업 게임 묶음을 받은 뒤 보스 화면(무대 그림 RaidStage) · 두 번째는 다시 안 받음
  ⑯ 게스트 잠금(acct.js Lock.wrap): 받기 전 대역도 · 받은 뒤 진짜 RaidJoin.open 도 잠김(로그인 화면) · 풀리면 입장 창
  ⑰ 첫 화면 30초 동안 ReferenceError · TypeError 0 · class.js 안 받음 · 미리 넣기 길에선 켤 때 수업 게임이 진짜 · 차례 paper → cls → admin
  (0-2g 달리기 묶음 run = js/run.js — 함정 Hazards · 바위 Rocks · 문지기 Boss · 장 넘김 Chapter)
  ⑲ 파일: js/run.js · index.html 에는 대역 4개만(그림 도구 TrapArt · zoneHeal · TrapTip · BOSS 등은 남음) · startGame · VS.start · RunRace.start 가 먼저 받음 · sw OPTIONAL 맨 앞
     HY_LAZY: 처음엔 대역 4개 · 아무것도 안 받음 · 대역 값(함정·바위 없음 · 보스전·장 넘김 아님 · 빈 함수) · 첫 화면 30초 run.js 안 받음(⑰)
  ⑳ HY_LAZY 로 달리기 시작(받는 동안 세 번) → 「📦 준비 중」 → js/run.js 한 번 · startGame 한 번 · 판이 돎(문 · 함정 진짜) · ?stage=50 이면 받은 뒤 바로 문지기
     · ?perf=1 이면 진짜 함정에도 시간 재기(Perf.wrapHaz) · 2인용(VS.start)도 받은 뒤 두 사람
  (0-9) ⑰ 첫 화면 4초 뒤 js/run.js 를 조용히 미리 받음(서비스 워커 저장본에 없을 때) · ⑲ sw CORE 에 js/run.js · ⑱ 모양 파일 지킴이(인라인 스크립트가 <link> 앞) · ?h= 지문 쪽지
  ㉒ 「이어서 하기」 — 나중 받기 길에서 run.js 를 받은 뒤 startGame 이 오류 → 설정 화면 「설정을 다시 골라주세요」(예전엔 처리 안 된 약속 오류로 첫 화면에 그대로)
  ㉑ 교실 달리기 레이스: 나중 받기 아이 기기 — 선생님이 출발하면 js/run.js 를 받고 달림(G.race) · 미리 넣기 길은 켤 때 run 이 진짜 · 차례 cls → run → admin
진짜 서버·바깥 주소는 안 씀(harness 죽은 프록시 · HY_FB_LOCAL)."""
import time, asyncio, sys, os, re, json, gzip, hashlib, subprocess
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
RH = {}   # (0-2c) 진짜 묶음 파일(js/ · css/) 받은 주소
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
    if p.startswith("js/") or p.startswith("css/"):   # (0-2c) 진짜 묶음 파일 — 세기 · 끊기(fail 늘 · fail1 처음 한 번) · 옛것(old = 내용 끝에 한 줄 더함 → 지문 다름) · (0-2d) slow = 1.2초 늦게
        RH.setdefault(p, []).append(url)
        m = MODE.get(p)
        if m == "slow":
            await asyncio.sleep(1.2)
        if m == "fail" or (m == "fail1" and len(RH[p]) == 1):
            return await r.fulfill(status=503, body="busy")
        if m == "old" and os.path.isfile(os.path.join(ROOT, p)):
            body = open(os.path.join(ROOT, p), encoding="utf-8").read() + "\n/* old */\n"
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
    print("   index.html %.1fKB · gzip %.1fKB (목표 1.5MB · 500KB — 0-2g 달리기 묶음까지 옮긴 뒤 1.47MB 안팎)" % (raw / 1024, gzz / 1024))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "swhash.py"), "--check"], capture_output=True, text=True)
    ok(r.returncode == 0 and "MODH OK" in r.stdout, "① swhash --check (MODH · HASH): " + r.stdout.strip().replace("\n", " · "))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "modcheck.py")], capture_output=True, text=True)
    ok(r.returncode == 0, "① modcheck: " + r.stdout.strip().split("\n")[-1])
    m = re.search(r"const HY_MODS = (\{.*?\});", ix)
    mods = json.loads(m.group(1)) if m else None
    ok(mods is not None, "① index.html 에 HY_MODS 칸")
    miss = [f for v in (mods or {}).values() for f in (v.get("js"), v.get("css")) if f and not os.path.isfile(os.path.join(ROOT, f))]
    ok(not miss, "① HY_MODS 파일이 다 있음 %s" % (miss or ""))
    # (v753 0-2f) js/ · css/ 에 있는 파일이 모두 sw.js 목록(CORE · OPTIONAL · LAZY)에 있고, HY_MODS 파일은 MODH 지문도 있음
    sw0 = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
    inlist = set()
    for nm in ("CORE", "OPTIONAL", "LAZY"):
        mm = re.search(r"const " + nm + r"\s*=\s*\[(.*?)\n?\];", sw0, re.S)
        if mm: inlist |= set(re.findall(r'"\./([^"]+)"', mm.group(1)))
    allf = sorted("%s/%s" % (d, f) for d in ("js", "css") for f in os.listdir(os.path.join(ROOT, d)) if f.endswith((".js", ".css")))
    ok(all(f in inlist for f in allf), "① js/ · css/ 파일 %d개가 모두 sw.js 목록에 있음 %s" % (len(allf), [f for f in allf if f not in inlist] or ""))
    mh = re.search(r"const HY_MODH = (\{.*?\});", ix, re.S)
    mhk = set(json.loads(mh.group(1))) if mh else set()
    need_h = {f for v in (mods or {}).values() for f in (v.get("js"), v.get("css")) if f}
    ok(need_h and need_h <= mhk, "① HY_MODS 파일 %d개가 모두 HY_MODH 지문에 있음 %s" % (len(need_h), sorted(need_h - mhk) or ""))
    gv = re.search(r'const GAME_VER = "([^"]+)"', ix).group(1)
    ok(re.search(r'const HY_MODH_FOR = "%s";' % re.escape(gv), ix) is not None, "① HY_MODH_FOR = GAME_VER(%s)" % gv)
    # (v753 0-2b) 단어 자료 = js/words.js (같이 받음: preload + <script src> 가 메인 앞 · sw CORE · 끝에 mark('words') · 첫 줄 "use strict" · 단어가 index.html 에 안 남음)
    wj = os.path.join(ROOT, "js", "words.js")
    wt = open(wj, encoding="utf-8").read() if os.path.isfile(wj) else ""
    sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
    ok(wt.startswith('"use strict";') and wt.rstrip().endswith("try{ HY_BOOT.mark('words'); }catch(e){}") and "const WORD_BANK = [" in wt and "const COURSE_KO = " in wt and "const DEX_ADD" in wt, "① js/words.js: 맨 위 use strict · 끝 mark('words') · WORD_BANK · COURSE_KO(맨 위) · DEX_ADD · %.0fKB" % (len(wt.encode()) / 1024))
    ok("const WORD_BANK = [" not in ix and "const COURSE = {" not in ix and "const COURSE_KO" not in ix, "① index.html 에는 단어 자료가 안 남음")
    wq = re.search(r'<link rel="preload" as="script" href="js/words\.js(\?h=[0-9a-f]{8})">', ix)   # (0-9) ?h= 지문 쪽지 (swhash)
    ok(wq is not None and ix.count('<script src="js/words.js%s" onerror="window.HY_WORDS_BAD=1">' % (wq.group(1) if wq else "")) == 1
       and ix.index('<script src="js/words.js') < ix.index('HY_BOOT.mark("main")'), "① index.html: <link preload> + <script src=js/words.js onerror> 가 메인 스크립트 앞 · 같은 ?h= 쪽지 %s" % (wq and wq.group(1)))
    ok(re.search(r'const CORE\s*=\s*\[.*?"\./js/words\.js"', sw, re.S) is not None, "① sw.js CORE 에 ./js/words.js")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "words", "sync.py"), "--check"], capture_output=True, text=True)
    ok(r.returncode == 0, "① sync.py --check (js/words.js 를 봄): " + r.stdout.strip())
    # (v753 0-2e) 핵심 모양 = css/hy.css (index.html 에는 <style> 가 안 남음 · <link> 는 guard.js·emoji-dom.js 바로 뒤 · onerror → HY_CSS_BAD · sw CORE · url() 은 ../ 로 · 모양 못 받으면 켜기 지킴이가 🔄 = load752 ②d)
    hc = os.path.join(ROOT, "css", "hy.css")
    ht = open(hc, encoding="utf-8").read() if os.path.isfile(hc) else ""
    head = ix[:ix.index("</head>")]
    lk = re.search(r'(?m)^<link rel="stylesheet" id="hyCss" href="css/hy\.css\?h=[0-9a-f]{8}" onload="window\.HY_CSSW&&HY_CSSW\.ok\(\)" onerror="window\.HY_CSS_BAD=1;window\.HY_CSSW&&HY_CSSW\.bad\(\)">', head)
    ok(lk is not None and re.search(r"^<style", head, re.M) is None
       and head.index('<script src="emoji-dom.js') < head.index("window.HY_CSSW={") < lk.start() < head.index("<title>"),
       "⑱ index.html: <head> 에 <link id=hyCss css/hy.css?h= onload onerror> (emoji-dom.js · 모양 파일 지킴이 스크립트 뒤) · <head> 에 <style> 없음")
    ok(len(ht) > 300000 and ht.startswith(":root{") and not re.search(r"url\(\s*['\"]?assets/", ht) and "../assets/" in ht, "⑱ css/hy.css: %.0fKB · :root 로 시작 · url() 은 ../assets/ (assets/ 그대로인 것 0)" % (len(ht.encode()) / 1024))
    ok(re.search(r'const CORE\s*=\s*\[.*?"\./css/hy\.css"', sw, re.S) is not None, "⑱ sw.js CORE 에 ./css/hy.css")
    ok("HY_CSS_BAD" in ix and "모양 파일(css/hy.css)을 못 받음" in ix, "⑱ HY_BOOT: HY_CSS_BAD · 「모양 파일(css/hy.css)을 못 받음」")
    # (v753 검토) CSS 변수 속 그림 주소 — 변수 속 url(상대 주소)는 그 변수를 쓰는 규칙의 파일(css/hy.css <link>) 기준으로 풀려 css/assets/… 로 감 → JS 가 넣는 값은 cssU() 로 절대 주소
    src = ix + "".join(open(os.path.join(ROOT, "js", f), encoding="utf-8").read() for f in sorted(os.listdir(os.path.join(ROOT, "js"))) if f.endswith(".js"))
    rel_set = re.findall(r"setProperty\(\s*[\"']--[\w-]+[\"'](?:\+\w+)?\s*,[^;]{0,40}?\"url\(\"\+(?!cssU\()[^;]{0,40}", src)
    rel_in = re.findall(r"--[\w-]+:url\((?!'\+cssU\()[^)]{0,40}\)", src)
    ok("function cssU(u)" in ix and not rel_set and not rel_in, "⑱ CSS 변수에 넣는 그림 주소는 cssU() 절대 주소(상대 주소 0) %s" % ((rel_set + rel_in)[:3] or ""))
    ok(ix.count("HYMOD.preload(); document.write(HYMOD.tags())") == 1 and ix.index("document.write(HYMOD.tags())") < ix.index('<script src="acct-sync.js'), "① 미리 넣기 줄은 메인 스크립트 끝 · acct-sync.js 앞")
    # (v753 0-2c) 관리 · 시험지 · 문법 = 나중 받기 묶음
    M = mods or {}
    ok(M.get("gramui", {}).get("js") == "js/gramui.js" and M.get("paper", {}).get("js") == "js/paper.js" and M.get("admin", {}).get("js") == "js/admin.js"
       and "paper" in M.get("admin", {}).get("deps", []) and all(M.get(k, {}).get("css") == "css/%s.css" % k for k in ("gramui", "paper", "admin")),
       "① HY_MODS: gramui · paper · admin(deps %s) · css 3개" % M.get("admin", {}).get("deps"))
    for k, names in (("gramui", ["GramUI", "LifeUI"]), ("paper", ["Paper"]), ("admin", ["Admin", "RosterMiss", "HyChatT", "StgPick"])):
        t = open(os.path.join(ROOT, "js", k + ".js"), encoding="utf-8").read()
        ok(t.startswith('"use strict";') and t.rstrip().endswith('try{ HYMOD.ran("%s"); }catch(e){}' % k) and all(re.search(r"(?m)^(var|const) %s = " % n, t) for n in names),
           "① js/%s.js: use strict · 끝 HYMOD.ran · %s · %.0fKB" % (k, " ".join(names), len(t.encode()) / 1024))
        ok(not any(re.search(r"(?m)^(const|var) %s = (\{|\(function)" % n, ix) for n in names) and all(("var %s = HYMOD.stub(" % n) in ix for n in names if n in ("GramUI", "LifeUI", "Paper", "Admin", "RosterMiss")),
           "① index.html 에는 %s 대역만" % k)
    ok("const GramCard = {" in ix and "Gram.mis(" in ix and 'if(!HYMOD.done.paper) return HYMOD.need("paper")' in ix and ix.count('setTimeout(()=>Admin.open(), 2000)') == 1 and 'HYMOD.warm("admin")' in ix,
       "① 첫 화면: GramCard · Gram.mis · 숙제 쪽지는 paper 먼저 · 버전 글씨 2초 · 선생님 기기 미리 받기")
    lz = re.search(r"const LAZY\s*=\s*\[(.*?)\];", sw, re.S).group(1); op = re.search(r"const OPTIONAL\s*=\s*\[(.*?)\];", sw, re.S).group(1)
    ok(all('"./%s"' % f in lz for f in ("js/admin.js", "css/admin.css", "js/paper.js", "css/paper.css")) and all('"./%s"' % f in op for f in ("js/gramui.js", "css/gramui.css")),
       "① sw.js: 관리·시험지 = LAZY(설치 때 안 받음) · 문법 = OPTIONAL(미리)")
    ok('url.searchParams.has("hyr")' in sw, "① sw.js: ?hyr= 다시 받기는 맨 주소 자리에 넣음(옛 저장본을 바꿈)")
    # (0-2c) CSS 순서 지킴 — 옮기면 원래 뒤에 있던 같은 세기 규칙을 이기게 되는 규칙은 index.html 에 남음(전후 계산된 모양 비교로 찾은 7곳)
    cs = "".join(open(os.path.join(ROOT, "css", k + ".css"), encoding="utf-8").read() for k in ("gramui", "paper", "admin"))
    keep = [".a2KCard{", ".a2Mgr{", "#adBody .a3T{position:relative", ".adFavSave{", ".tdyGo{", ".a2KTop input{", "\n.ppRm{"]   # (v753 P1 합치기) .a3T 는 남긴 규칙 첫 칸까지 봄 — P1-E 가 css/admin.css 에 따로 더한 #adBody .a3T{isolation:isolate} 는 다른 규칙
    hy = open(os.path.join(ROOT, "css", "hy.css"), encoding="utf-8").read()   # (0-2e) 남긴 규칙은 이제 css/hy.css 로 같이 감
    ok(all(k in hy and k not in cs for k in keep), "① 순서 지킴: " + " · ".join(k.strip() for k in keep) + " 는 핵심 모양(css/hy.css)에 남음")
    ok("url(assets/" not in cs and "url(../assets/" in cs, "① css/ 파일의 그림 주소는 ../assets/ (파일 자리 기준)")
    # (v753 0-2d) 수업 게임 = 나중 받기 묶음 cls (js/class.js + css/class.css) · 관리 화면 deps · sw OPTIONAL(아이 기기도 설치 때 미리)
    ok(M.get("cls", {}) == {"js": "js/class.js", "css": "css/class.css"} and M.get("admin", {}).get("deps", [])[:1] == ["cls"], "① HY_MODS: cls(js/class.js · css/class.css) · admin deps 에 cls %s" % M.get("cls"))
    ct = open(os.path.join(ROOT, "js", "class.js"), encoding="utf-8").read()
    cn = ["Raid", "Battle", "Board", "BoardTV", "BoardPad", "B3", "RunRace", "RaidJoin", "BossLive", "RaidStage", "Cls", "Lob4", "TvCast", "TvRoom", "LiveRoom"]
    ok(ct.startswith('"use strict";') and ct.rstrip().endswith('try{ HYMOD.ran("cls"); }catch(e){}') and all(re.search(r"(?m)^var %s = " % n, ct) for n in cn)
       and all(re.search(r"(?m)^const %s = " % n, ct) for n in ("Arena", "BtRace", "RaidTut", "MiniG", "MG", "FlagRun")) and "try{ if(window.AcctLock) AcctLock.wrap(); }catch(e){}" in ct,
       "① js/class.js: use strict · 끝 HYMOD.ran · 대역 이름 15개는 var · Arena … FlagRun · 진짜가 들어오면 게스트 잠금 다시 감쌈 · %.0fKB" % (len(ct.encode()) / 1024))
    ok(all(("var %s = HYMOD.stub(\"cls\", \"%s\"" % (n, n)) in ix for n in cn) and not any(re.search(r"(?m)^(const|var) %s = \{" % n, ix) for n in cn + ["Arena", "MiniG", "FlagRun"])
       and "function hyEsc(t)" in ix and 'if(!HYMOD.done.cls) return HYMOD.need("cls").then(()=>this.open(host, sure));' in ix and "[data-wbrk]" in ix,
       "① index.html 에는 수업 게임 대역 15개 · hyEsc · 주간 보스 open() 은 cls 먼저 · 순위 펼치기(data-wbrk)는 남음")
    ok(all('"./%s"' % f in op for f in ("js/class.js", "css/class.css")), "① sw.js OPTIONAL 에 js/class.js · css/class.css (아이 기기도 설치 때 미리)")
    # (v753 0-2g) 달리기 함정·바위·문지기 = 나중 받기 묶음 run (js/run.js) · 달리기를 시작할 때 받음 · sw OPTIONAL 맨 앞(설치 때 미리)
    rt = open(os.path.join(ROOT, "js", "run.js"), encoding="utf-8").read()
    ok(M.get("run", {}) == {"js": "js/run.js"} and rt.startswith('"use strict";') and rt.rstrip().endswith('try{ HYMOD.ran("run"); }catch(e){}')
       and all(re.search(r"(?m)^var %s = \{" % n, rt) for n in RUNN) and all(re.search(r"(?m)^(const|function) %s\b" % n, rt) for n in ("BOSS_DEF", "BOSS_TELL", "makeBlock", "makeHoleRim", "newRock", "trapHit", "crushed", "BLOCK_CELL"))
       and "Perf.wrapHaz()" in rt, "⑲ js/run.js: use strict · 끝 HYMOD.ran · Hazards · Rocks · Boss · Chapter(var) · 함정 그림 · 바위 · 보스 정의 · 진짜가 오면 Perf.wrapHaz · %.0fKB" % (len(rt.encode()) / 1024))
    ok(all(('var %s = HYMOD.stub("run", "%s"' % (n, n)) in ix for n in RUNN) and not any(re.search(r"(?m)^(const|var|function) %s\b(?! = HYMOD)" % n, ix) for n in RUNN + ["BOSS_DEF", "makeBlock", "newRock", "trapHit"])
       and all(re.search(r"(?m)^(const|function) %s\b" % n, ix) for n in ("TrapArt", "PropArt", "zoneHeal", "TrapTip", "BOSS", "CURSE_SLOW", "FINISH_STAGE", "finishRun", "titleZone", "applyFloorArt", "cloudSprite"))
       and 'if(!HYMOD.done.run) return startGame._w || (startGame._w = HYMOD.need("run")' in ix and ix.count('if(!HYMOD.done.run) return this._w || (this._w = HYMOD.need("run")') == 1
       and 'if(!HYMOD.done.run) return this._w || (this._w = HYMOD.need("run")' in ct,
       "⑲ index.html 에는 달리기 대역 4개만 · 그림 도구(TrapArt …) · zoneHeal · TrapTip · BOSS 는 남음 · startGame · VS.start · RunRace.start(class.js) 가 먼저 받음")
    co = re.search(r"const CORE\s*=\s*\[(.*?)\];", sw, re.S).group(1)
    ok('"./js/run.js"' in co and '"./js/run.js"' not in op, "⑲ (0-9) sw.js CORE 에 js/run.js (기본 놀이 = 달리기 · 설치 때 꼭) · OPTIONAL 에는 없음")
    ok("(function warmRun(n){" in ix and 'HYMOD.warm("run")' in ix, "⑲ (0-9) 첫 화면 뒤 js/run.js 미리 받기(warmRun · 서비스 워커 저장본에 없을 때)")
    ok(raw < 1572864, "⑲ index.html %s B < 1.5MB(1,572,864) · gzip -6 %d B (목표 500KB = 512,000)" % (format(raw, ","), len(gzip.compress(ix.encode(), 6))))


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
        # ⑱ (v753 검토) CSS 변수 속 그림(책 표지 --art · Daily 30 문지기 --mon)이 assets/ 로 풀림 — css/assets/ 로 가면 그림이 안 보임(0-2e 뒤 크롬)
        errs = []; HITS.clear(); MODE.clear()
        pg = await page(ctx, lazy=True, errs=errs)
        r = await pg.evaluate("""()=>{ const a=document.createElement('button'); a.className='mb art'; a.setAttribute('style', bookStyle('elem')); document.getElementById('scSetup').appendChild(a);
            const s=document.createElement('div'); s.className='stBt'; const m=document.createElement('i'); m.className='bM'; s.appendChild(m); document.getElementById('scStudy').appendChild(s);
            m.style.setProperty('--mon', 'url('+cssU('assets/boss/hb1.webp')+')');
            const o={art:getComputedStyle(a).backgroundImage, mon:getComputedStyle(m).backgroundImage}; a.remove(); s.remove(); return o; }""")
        ok(all("/HY-ENG/assets/" in v and "/css/" not in v for v in r.values()), "⑱ CSS 변수 속 그림(책 표지 --art · 문지기 --mon)이 assets/ 로 풀림(css/assets/ 아님) %s" % r)
        ok(not real_errs(errs), "⑱ 오류 없음 %s" % errs[:3])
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
        try: await pg.wait_for_selector("#hyModCard", timeout=20000)
        except Exception: pass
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
        await pg.close()
        await real_mods(ctx)
        await cls_mods(ctx)
        await run_mods(ctx)
        await br.close()
    print("ALL OK" if not bad else "BAD %d" % len(bad))


STUBS = "()=>({A:Admin.__hyStub||'', P:Paper.__hyStub||'', G:GramUI.__hyStub||'', L:LifeUI.__hyStub||'', R:RosterMiss.__hyStub||'', d:Object.keys(HYMOD.done).sort().join(',')})"
SHOWN = "()=>{ const s=document.getElementById('shAdmin'); return !!s && s.classList.contains('on') && !!document.querySelector('#adBody') && document.querySelector('#adBody').innerHTML.length>50; }"


def jsf(prefix):
    """받은 묶음 파일(같이 받는 js/words.js · css/hy.css 는 빼고)"""
    return sorted(k for k in RH if k.startswith(prefix) and k not in ("js/words.js", "css/hy.css"))


async def lazy_page(ctx, errs, pre="localStorage.removeItem('hyeng_teacher_dev');", warm=False):
    """(0-9) warm=False 면 첫 화면 4초 뒤 js/run.js 미리 받기(warmRun)를 끔(HY_NOWARM) — 「받기 전 대역 · 받는 동안」을 보는 시험이 흔들리지 않게 · ⑰ 은 켜고 봄"""
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script("window.HY_LAZY=1; window.confirm=()=>false;" + ("" if warm else "window.HY_NOWARM=1;") + pre)
    await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ Voice.speak=()=>{}; }catch(e){} }")
    return pg


async def press_ver(pg, ms=4500):
    """버전 글씨를 2초 넘게 누름(마우스) — 진짜 사람처럼 누르고 있다가 뗌"""
    b = await pg.evaluate("()=>{ const v=document.querySelector('#scStart .verTag'); const r=v.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }")
    await pg.mouse.move(b[0], b[1]); await pg.mouse.down(); await pg.wait_for_timeout(ms); await pg.mouse.up()


async def real_mods(ctx):
    """(0-2c) 진짜 묶음: 관리 화면 · 시험지 · 문법 — 필요할 때 받기 길(HY_LAZY)과 미리 넣기 길"""
    # ⑧ 처음엔 대역 → 버전 글씨 2초 → 받고 관리 화면
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    r = await pg.evaluate(STUBS)
    ok(r == {"A": "admin", "P": "paper", "G": "gramui", "L": "gramui", "R": "admin", "d": ""} and not jsf("js/admin") and not jsf("js/paper") and not jsf("js/gramui"),
       "⑧ HY_LAZY: 처음엔 대역 5개 · 아무것도 안 받음 %s" % r)
    r = await pg.evaluate("""()=>({isOn:Admin.isOn(), open:typeof Admin.open, x:(Admin.close(), Admin.redraw(), Admin.paintRaid(), 'ok'), rm:RosterMiss.html('all', []),
        card:GramCard.ruleCard({h:'Be 동사', p:'am · are · is', ex:[['🙂','','I {am} happy.','나는 행복해']]}, false, false),
        gn:(()=>{ try{ return GNote.card('x', {h:'H', p:'P', ex:[['a','','b {c}','d']]}); }catch(e){ return 'ERR '+e.message; } })(),
        sh:GramUI.shuf([1,2,3]).length, op:Life.opts('Hi', ['Bye','Yes','No','Ok']).length, mis:typeof Paper.gmMis, mode:GramUI.mode})""")
    ok(r["isOn"] is False and r["open"] == "function" and r["x"] == "ok" and r["rm"] == "", "⑧ 대역 값: isOn=false(PIN 안 넣음) · close/redraw/paintRaid 빈 함수 · RosterMiss 빈 글 %s" % {k: r[k] for k in ("isOn", "open", "rm")})
    ok('class="grCard' in r["card"] and '<b class="grHl">am</b>' in r["card"] and 'class="grCard' in r["gn"] and r["sh"] == 3 and r["op"] == 3 and r["mode"] is None,
       "⑧ 문법 카드(GramCard · GNote.card) · 섞기 · 생활영어 보기 만들기는 받기 없이 됨")
    await pg.keyboard.press("a"); await pg.wait_for_timeout(300)
    ok(not jsf("js/") and not jsf("css/"), "⑧ 첫 화면에서 키를 눌러도(GramUI.key 대역) 아무것도 안 받음 %s" % jsf(""))
    await pg.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); }")
    ok(await pg.evaluate("()=>Admin.isOn()") is True, "⑧ 대역 isOn = 이 탭에서 10분 안에 PIN(sessionStorage) → true (지금과 같게)")
    await pg.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now()-11*60*1000)); }")
    ok(await pg.evaluate("()=>Admin.isOn()") is False, "⑧ 10분이 지났으면 false")
    await pg.evaluate("()=>{ sessionStorage.removeItem('hyeng_admin_ok'); }")
    await press_ver(pg, 900)
    await pg.wait_for_timeout(600)
    ok(not jsf("js/admin") and not await pg.evaluate("()=>document.getElementById('shAdmin').classList.contains('on')"), "⑧ 버전 글씨를 1초만 누르면 아무것도 안 함")
    await press_ver(pg)
    for _ in range(30):
        if await pg.evaluate(SHOWN) and await pg.evaluate("()=>!!HYMOD.done.admin"): break   # (v753 P1-A) 비밀번호 칸은 받기 전에 바로 뜸 → 받기 끝까지
        await pg.wait_for_timeout(200)
    order = await pg.evaluate("()=>[...document.querySelectorAll('[data-mod]')].map(e=>e.getAttribute('data-mod')+':'+(e.tagName))")
    want_cls = "cls" in json.loads(re.search(r"const HY_MODS = (\{.*?\});", open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()).group(1)).get("admin", {}).get("deps", [])
    js_want = ["js/admin.js", "js/paper.js"] + (["js/class.js"] if want_cls else [])
    r = await pg.evaluate(STUBS)
    ok(await pg.evaluate(SHOWN) and all(len(RH.get(f, [])) == 1 for f in js_want) and not jsf("js/gramui"),
       "⑧ 버전 글씨 2초 → %s 를 한 번씩 받고 관리 화면이 뜸 (문법 파일은 안 받음) %s" % (" · ".join(js_want), jsf("")))
    ok(r["A"] == "" and r["P"] == "" and r["R"] == "" and r["G"] == "gramui" and r["d"] == ("admin,cls,paper" if want_cls else "admin,paper"), "⑧ 대역 → 진짜(Admin · Paper · RosterMiss) · 문법은 대역 그대로 %s" % r)
    ok(order.index("paper:STYLE") < order.index("admin:STYLE") and order.index("paper:SCRIPT") < order.index("admin:SCRIPT"), "⑧ deps 먼저 넣음 %s" % order)
    r = await pg.evaluate("""()=>{ const d=document.createElement('div'); d.className='adSeg'; document.getElementById('shAdmin').appendChild(d); const c=getComputedStyle(d).display; d.remove();
        const st=document.querySelector('style[data-mod=admin]'); return {seg:c, st:!!st && st.textContent.indexOf('.adSeg{')>=0, logo:!!st && st.textContent.indexOf('url("'+location.href.replace(/[^/]*$/,'')+'assets/ui/logo.webp")')>=0 || !!st && st.textContent.indexOf('url('+location.href.replace(/[^/]*$/,'')+'assets/ui/logo.webp)')>=0, rm:typeof RosterMiss.names}; }""")
    ok(r["seg"] == "flex" and r["st"] and r["rm"] == "function", "⑧ 관리 화면 모양(css/admin.css → <style data-mod>) 들어감 %s" % r)
    ok(r["logo"], "⑧ css 안 url(../assets/…) 은 넣을 때 그 파일 기준 절대 주소로 (그림이 css/assets 로 가지 않음)")
    await pg.evaluate("()=>{ Admin.close(); }")
    n = len(RH.get("js/admin.js", []))
    await press_ver(pg); await pg.wait_for_timeout(500)
    ok(await pg.evaluate(SHOWN) and len(RH.get("js/admin.js", [])) == n, "⑧ 두 번째 열기는 다시 안 받음")
    ok(not real_errs(errs), "⑧ 오류 없음 %s" % errs[:3])
    await pg.close()

    # ⑨ 한 번 끊김 → 다시 받아 열림 · 3번 끊김 → 카드 → 다시 해 보기
    errs = []; RH.clear(); MODE.clear(); MODE["js/admin.js"] = "fail1"
    pg = await lazy_page(ctx, errs, "localStorage.removeItem('hyeng_teacher_dev'); sessionStorage.setItem('hyeng_admin_ok', String(Date.now()));")   # (v753 P1-A) 비밀번호를 넣은 탭
    await pg.evaluate("()=>{ window._ao=null; Admin.open().then(()=>{ window._ao='ok'; }, e=>{ window._ao='no:'+e.name; }); }")
    for _ in range(25):
        if await pg.evaluate("()=>window._ao"): break
        await pg.wait_for_timeout(200)
    ok(await pg.evaluate("()=>window._ao") == "ok" and await pg.evaluate(SHOWN) and len(RH.get("js/admin.js", [])) == 2 and not await pg.evaluate("()=>!!document.getElementById('hyModCard')"),
       "⑨ js/admin.js 길이 한 번 끊김 → 0.7초 뒤 다시 받아 열림 (카드 없음) %d번" % len(RH.get("js/admin.js", [])))
    await pg.close()
    errs = []; RH.clear(); MODE.clear(); MODE["js/admin.js"] = "fail"
    pg = await lazy_page(ctx, errs, "localStorage.removeItem('hyeng_teacher_dev'); sessionStorage.setItem('hyeng_admin_ok', String(Date.now()));")   # (v753 P1-A) 비밀번호를 넣은 탭
    await press_ver(pg)
    try: await pg.wait_for_selector("#hyModCard", timeout=30000)
    except Exception: pass
    await pg.wait_for_timeout(300)
    r = await pg.evaluate("()=>{ const c=document.getElementById('hyModCard'); return c ? {why:c.dataset.why, k:c.dataset.k, t:c.innerText.replace(/\\s+/g,' '), again:!!c.querySelector('#hyModAgain'), re:!!c.querySelector('#hyModRe')} : null; }")
    ok(r and r["why"] == "net" and r["k"] == "admin" and r["again"] and r["re"] and len(RH.get("js/admin.js", [])) == 3 and not await pg.evaluate(SHOWN),
       "⑨ 3번 다 끊김 → 「못 받았어요」 카드(다시 해 보기 · 🔄 다시 켜기) · 관리 화면 안 뜸 %s" % (r and r["t"]))
    rec = await pg.evaluate("()=>(GUARD.sent||[]).filter(x=>x.k==='mod').map(x=>x.m)")
    ok(any("못 받음 admin" in m for m in rec), "⑨ 오류 기록 'mod' 못 받음 admin %s" % rec[:1])
    MODE.pop("js/admin.js")
    await pg.click("#hyModAgain")
    for _ in range(20):
        if await pg.evaluate(SHOWN): break
        await pg.wait_for_timeout(200)
    ok(await pg.evaluate(SHOWN) and await pg.evaluate("()=>!document.getElementById('hyModCard')"), "⑨ 다시 해 보기 → 받고 관리 화면이 이어서 뜸")
    ok(not real_errs(errs), "⑨ 오류 없음 %s" % errs[:3])
    await pg.close()

    # ⑩ 내용이 지문과 다름 → 「새 버전」 카드 · 코드는 안 돎
    errs = []; RH.clear(); MODE.clear(); MODE["js/admin.js"] = "old"
    pg = await lazy_page(ctx, errs, "localStorage.removeItem('hyeng_teacher_dev'); sessionStorage.setItem('hyeng_admin_ok', String(Date.now()));")   # (v753 P1-A) 비밀번호를 넣은 탭
    await pg.evaluate("()=>{ window._ao=null; Admin.open().then(()=>{ window._ao='ok'; }, e=>{ window._ao='no:'+e.name; }); }")
    t0 = time.time()
    try: await pg.wait_for_selector("#hyModCard", timeout=20000)   # (v777) 정해진 1.5초 대신 카드가 뜰 때까지 — 느린 기계에서 헛실패
    except Exception: pass
    print("   카드까지 %.1f초" % (time.time()-t0)); u = RH.get("js/admin.js", [])
    r = await pg.evaluate("()=>{ const c=document.getElementById('hyModCard'); return {why:c && c.dataset.why, t:c && c.innerText.replace(/\\s+/g,' '), stub:Admin.__hyStub||'', done:!!HYMOD.done.admin, sh:document.getElementById('shAdmin').classList.contains('on'), sc:document.querySelectorAll('script[data-mod=admin]').length}; }")
    ok(r["why"] == "new" and "새 버전" in (r["t"] or "") and r["stub"] == "admin" and not r["done"] and not r["sh"] and r["sc"] == 0 and len(u) == 2 and "hyr=" in u[1],
       "⑩ 지문 다름 → ?hyr= 로 한 번 더 → 그래도 다름 → 「새 버전」 카드 · 코드 안 돎(대역 그대로 · 관리 화면 안 뜸) %s" % (r["t"]))
    await pg.click("#hyModX"); await pg.wait_for_timeout(200)
    ok(await pg.evaluate("()=>window._ao") == "no:AbortError", "⑩ 닫기 → AbortError")
    ok(not real_errs(errs), "⑩ 오류 없음 %s" % errs[:3])
    await pg.close()

    # ⑪ 문법 · 생활영어 · 시험지 · 숙제 쪽지 · ?admin · 선생님 기기 미리 받기
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    await pg.evaluate("()=>{ Online.on=()=>false; localStorage.removeItem('hyeng_gram_v1'); return Gram.load(); }")
    await pg.evaluate("()=>{ StudyUI.open(); GramUI.start('mid-3'); }")
    for _ in range(20):
        if await pg.evaluate("()=>{ const g=document.getElementById('stGram'); return !!g && g.style.display!=='none' && g.innerHTML.length>100 && !g.querySelector('.gwF'); }"): break   # (P1-B2) 받는 동안 틀(.gwF) 말고 진짜
        await pg.wait_for_timeout(200)
    r = await pg.evaluate("()=>({g:(()=>{ const g=document.getElementById('stGram'); return !!g && g.style.display!=='none' && g.innerHTML.length>100 && !g.querySelector('.gwF'); })(), stub:GramUI.__hyStub||'', L:LifeUI.__hyStub||'', mode:GramUI.mode, css:!!document.querySelector('style[data-mod=gramui]')})")
    ok(r["g"] and r["stub"] == "" and r["L"] == "" and r["mode"] and r["css"] and jsf("js/") == ["js/gramui.js"],
       "⑪ 문법(GramUI.start 대역) → js/gramui.js 만 받고 문법 화면 · 생활영어도 진짜 %s %s" % (r, jsf("js/")))
    await pg.evaluate("()=>{ try{ StudyUI.close(); }catch(e){} localStorage.removeItem(Life.sk()); const s=Study.load(); s.book='g12'; Study.save(); StudyUI.open(); }"); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{ const b=document.querySelector('#stTabs [data-life]'); if(b) b.click(); }"); await pg.wait_for_timeout(800)
    ok(await pg.evaluate("()=>document.querySelectorAll('#stLife .lfSit').length") > 0, "⑪ 생활영어 길(📒 탭 → LifeUI.start)")
    await pg.evaluate("()=>{ try{ StudyUI.close(); }catch(e){} show('scStart'); }")
    await pg.evaluate("()=>{ window.print=()=>{}; window._po=null; Paper.open({}).then(()=>{ window._po='ok'; }); }")
    for _ in range(20):
        if await pg.evaluate("()=>window._po"): break
        await pg.wait_for_timeout(200)
    r = await pg.evaluate("()=>({p:!!document.getElementById('paper') && document.body.classList.contains('ppOn'), stub:Paper.__hyStub||'', n:document.querySelectorAll('#paper .pp').length, adm:!!HYMOD.done.admin})")
    ok(r["p"] and r["stub"] == "" and r["n"] > 0 and "js/paper.js" in jsf("js/") and "js/admin.js" not in jsf("js/"), "⑪ 시험지(Paper.open 대역) → js/paper.js 만 받고 미리 보기 %s" % r)
    await pg.evaluate("()=>{ Paper.close(); }")
    await pg.close()
    errs2 = []; RH.clear()
    pg = await lazy_page(ctx, errs2)
    await pg.evaluate("()=>{ HyHW.L=[{id:'t1', on:1, set:Study.load().set||'el1', from:0, to:1, goal:1, due:Date.now()+3*864e5, title:'토토 반 숙제', at:Date.now()}]; const K=HyHW.L; Object.defineProperty(HyHW,'L',{get:()=>K,set(){},configurable:true}); window._sl=HyHW.slip('t1'); }")   # (v777) 가짜 서버의 빈 숙제 목록이 도중에 덮어써 헛실패
    for _ in range(75):
        if await pg.evaluate("()=>!!document.querySelector('#paper.ppSlip')"): break
        await pg.wait_for_timeout(200)
    r = await pg.evaluate("()=>({s:document.querySelectorAll('#paper.ppSlip .slip').length, done:!!HYMOD.done.paper, pb:!!document.querySelector('#paper [data-pp=print]')})")
    ok(r["s"] >= 8 and r["done"] and r["pb"] and jsf("js/") == ["js/paper.js"], "⑪ 숙제 쪽지(HyHW.slip) → 시험지 파일을 먼저 받고 8칸 쪽지 %s %s" % (r, jsf("js/")))
    await pg.evaluate("()=>{ try{ Paper.close(); }catch(e){} }")
    ok(not real_errs(errs2), "⑪ 오류 없음(쪽지) %s" % errs2[:3])
    await pg.close()
    # ?admin 주소
    RH.clear()
    pg = await ctx.new_page(); errs3 = []; pg.on("pageerror", lambda e: errs3.append(str(e)))
    await pg.add_init_script("window.HY_LAZY=1;"); await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html?admin"); await pg.wait_for_timeout(2500)
    ok(await pg.evaluate("()=>document.getElementById('shAdmin').classList.contains('on')") and len(RH.get("js/admin.js", [])) == 1, "⑪ ?admin 주소 → 받고 관리 화면(PIN 칸)")
    ok(not real_errs(errs3), "⑪ 오류 없음(?admin) %s" % errs3[:3])
    await pg.close()
    # 선생님 기기: 첫 화면 8초 뒤 조용히 미리 받기 (아이 기기는 안 받음)
    RH.clear(); errs4 = []
    pg = await lazy_page(ctx, errs4, "localStorage.setItem('hyeng_teacher_dev','1');")
    await pg.evaluate("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); show('scStart'); }")
    await pg.wait_for_timeout(4000)
    a = list(jsf("js/"))
    await pg.wait_for_timeout(6000)
    r = await pg.evaluate("()=>({t:Kid.teacher(), d:Object.keys(HYMOD.done).sort().join(','), sh:document.getElementById('shAdmin').classList.contains('on'), w:!!document.getElementById('hyModWait')})")
    ok(not a and r["t"] and "admin" in r["d"] and "paper" in r["d"] and not r["sh"] and not r["w"], "⑪ 선생님 기기: 8초 뒤 관리·시험지 파일을 조용히 받아 둠(화면·표시 없음) %s · 4초엔 %s" % (r, a))
    await pg.close()
    RH.clear(); errs5 = []
    pg = await lazy_page(ctx, errs5)
    await pg.wait_for_timeout(9500)
    ok(not jsf("js/") and await pg.evaluate("()=>!Kid.teacher()"), "⑪ 아이 기기는 10초가 지나도 안 받음 %s" % jsf("js/"))
    ok(not real_errs(errs + errs4 + errs5), "⑪ 오류 없음 %s" % (errs + errs4 + errs5)[:3])
    await pg.close()

    # ⑫ 자동 시험 = 미리 넣기
    errs = []; RH.clear(); MODE.clear()
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    r = await pg.evaluate(STUBS)
    order = await pg.evaluate("()=>[...document.querySelectorAll('script[data-mod]')].map(e=>e.getAttribute('data-mod'))")
    ok(r["A"] == r["P"] == r["G"] == r["L"] == r["R"] == "" and all(k in r["d"].split(",") for k in ("admin", "gramui", "paper")), "⑫ 미리 넣기: 켤 때 세 묶음이 진짜 %s" % r)
    ok([k for k in order if k in ("gramui", "paper", "admin")] == ["gramui", "paper", "admin"], "⑫ 넣는 차례 gramui → paper → admin %s" % order)
    await pg.evaluate("()=>{ Admin.open(); }"); await pg.wait_for_timeout(500)
    ok(await pg.evaluate("()=>document.getElementById('shAdmin').classList.contains('on')"), "⑫ Admin.open() 을 바로 부를 수 있음(예전 시험 그대로)")
    ok(not real_errs(errs), "⑫ 오류 없음 %s" % errs[:3])
    await pg.close()


CLS = ["Raid", "Battle", "Board", "BoardTV", "BoardPad", "B3", "RunRace", "RaidJoin", "BossLive", "RaidStage", "Cls", "Lob4", "TvCast", "TvRoom", "LiveRoom"]
CSTUB = "()=>({s:[" + ",".join("%s.__hyStub||''" % n for n in CLS) + "], d:Object.keys(HYMOD.done).sort().join(',')})"
BOSS = """()=>{ HyBoss.live(); return FB.set('/hy/roster', {t:{}, k:{k1:{n:'토토'},k2:{n:'별사탕'}}}).then(()=>HyBoss.setup({on:true, team:false, split:'eq', restart:true})).then(()=>{
    Kid.set({id:'k1',n:'토토',t:'all'}); try{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); }catch(e){} document.getElementById('btnGo').click(); WeekBoss.banner(); }); }"""   # 배지 = 「게임 시작 → 무엇을 할까요?」 화면 왼쪽 위


async def cls_mods(ctx):
    """(0-2d) 수업 게임 묶음(cls) — 필요할 때 받기 길(HY_LAZY)과 미리 넣기 길"""
    # ⑬ 처음엔 대역 · 대역 값  +  ⑰ 첫 화면 30초 동안 ReferenceError 0
    errs = []; cons = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs, warm=True)
    pg.on("console", lambda m: cons.append(m.text) if m.type == "error" else None)
    r = await pg.evaluate(CSTUB)
    ok(r["s"] == ["cls"] * len(CLS) and r["d"] == "" and not jsf("js/") and not jsf("css/"), "⑬ HY_LAZY: 처음엔 수업 게임 대역 %d개 · 아무것도 안 받음 %s" % (len(CLS), r))
    r = await pg.evaluate("""()=>({esc:Raid.esc('<a&"b>'), same:Raid.esc===hyEsc, role:[Raid.role, Raid.room, Battle.role, Board.o, BoardTV.cfg, BoardTV.room, BoardPad.room, B3.R], on:BossLive.on(), tag:HY_NETTAG(),
        x:(RunRace.frame(), RunRace.done(), RaidStage.ensure('wk', {}), RaidStage.num('1'), RaidStage.state({}), BossLive.stop(), Raid.drawHost(), Raid.drawKid(), 'ok'), al:Object.keys(RaidStage.al).length, me:RaidStage.me,
        ch:Battle.chRow(), now:Math.abs(Raid.now()-Date.now())<50, safe:typeof safeNow==='function' ? safeNow() : 'none'})""")
    ok(r["esc"] == "&lt;a&amp;&quot;b&gt;" and r["same"] and r["role"] == [None] * 8 and r["on"] is False and r["tag"] == "" and r["x"] == "ok" and r["al"] == 0 and r["me"] is None and r["ch"] == "" and r["now"],
       "⑬ 대역 값: 수업 게임 중 아님(role · room · o · cfg · R = null) · Raid.esc = hyEsc · HY_NETTAG 빈 값 · 그림·싸움은 아무것도 안 함 %s" % {k: r[k] for k in ("esc", "tag", "safe")})
    ok(not jsf("js/") and not jsf("css/"), "⑬ 대역 값을 읽어도 아무것도 안 받음 %s" % jsf(""))
    await pg.evaluate("()=>{ try{ document.getElementById('btnGo').click(); }catch(e){} }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ try{ show('scStart'); }catch(e){} }"); await pg.wait_for_timeout(28500)
    bad_e = [e for e in errs + cons if "ReferenceError" in e or "is not defined" in e or "TypeError" in e]
    ok(not bad_e and not jsf("js/class") and not real_errs(errs), "⑰ 첫 화면(+ 게임 시작 화면) 30초: ReferenceError·TypeError 0 · js/class.js 안 받음 %s" % (bad_e[:2] or real_errs(errs)[:2]))
    wr = await pg.evaluate("()=>({done:!!HYMOD.done.run, stub:Hazards.__hyStub||'', run:G.running, card:!!document.getElementById('hyModCard'), wait:!!document.getElementById('hyModWait')})")
    ok(len(RH.get("js/run.js", [])) == 1 and wr == {"done": True, "stub": "", "run": False, "card": False, "wait": False},
       "⑰ (0-9) 첫 화면 4초 뒤 js/run.js 를 조용히 한 번 미리 받음(서비스 워커 없는 기기) · 대역 → 진짜 · 판은 안 열림 · 카드·표시 없음 %s" % wr)
    # ⑭ 메뉴 「🎮 수업 게임」 — 받는 동안 세 번 톡톡 (같은 쪽 · ⑰ 에서 run 은 이미 미리 받음 → 받은 묶음 = cls,run)
    MODE["js/class.js"] = "slow"
    await pg.evaluate("()=>{ document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(800)
    vis = await pg.evaluate("()=>{ const c=document.querySelector('#selRule [data-v=join]'); return !!c && c.getBoundingClientRect().height>0; }")
    r = await pg.evaluate("""async()=>{ const c=document.querySelector('#selRule [data-v=join]'), seen=[]; const t=setInterval(()=>{ const w=document.getElementById('hyModWait'); if(w) seen.push(w.textContent); }, 60);
        c.click(); await new Promise(z=>setTimeout(z,150)); c.click(); await new Promise(z=>setTimeout(z,150)); c.click();
        for(let i=0;i<60 && !document.getElementById('rdJoin');i++) await new Promise(z=>setTimeout(z,100));
        const early={n:document.querySelectorAll('#rdJoin').length, stub:RaidJoin.__hyStub||'', ld:!!document.querySelector('#rdJoin [data-rj=go].ld')};   /* (P1-B2) 받기 전에 창 */
        for(let i=0;i<60 && RaidJoin.__hyStub;i++) await new Promise(z=>setTimeout(z,100)); await new Promise(z=>setTimeout(z,500)); clearInterval(t);
        return {early, n:document.querySelectorAll('#rdJoin').length, seen:[...new Set(seen)], stub:RaidJoin.__hyStub||'', raid:Raid.__hyStub||'', done:Object.keys(HYMOD.done).sort().join(','), gone:!document.getElementById('hyModWait'),
          pos:(()=>{ const j=document.getElementById('rdJoin'); return j ? getComputedStyle(j).position : ''; })(), css:!!document.querySelector('style[data-mod=cls]')}; }""")
    ok(vis and r["n"] == 1 and r["stub"] == "" and r["raid"] == "" and r["done"] == "cls,run" and len(RH.get("js/class.js", [])) == 1 and len(RH.get("css/class.css", [])) == 1 and not jsf("js/admin"),
       "⑭ 메뉴 「🎮 수업 게임」 세 번 톡톡(받는 중) → class.js·class.css 한 번씩 · 입장 창 하나 · 대역 → 진짜 %s" % {k: r[k] for k in ("n", "done", "stub")})
    ok(r["early"] == {"n": 1, "stub": "cls", "ld": True} and r["seen"] == [] and r["gone"], "⑭ (P1-B2) 받는 동안: 입장 창이 바로 하나 · 「들어가기」 단추 안 막대 · 「⚔️ 수업 게임 준비 중」 표시 없음 %s %s" % (r["early"], r["seen"]))
    ok(r["pos"] == "fixed" and r["css"], "⑭ 수업 게임 모양(css/class.css → <style data-mod=cls>) 들어감 · 입장 창 %s" % r["pos"])
    ok(not real_errs(errs), "⑭ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑮ 주간 보스 배지 → 받은 뒤 보스 화면
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    await pg.evaluate(BOSS); await pg.wait_for_timeout(700)
    hid = await pg.evaluate("()=>document.getElementById('hbBan').hidden")
    ok(hid is False and not jsf("js/"), "⑮ 주간 보스 배지는 받기 없이 보임 %s" % jsf(""))
    await pg.click("#hbBan")
    for _ in range(30):
        if await pg.evaluate("()=>!!document.querySelector('#wbView #wbStage .rsHero')"): break
        await pg.wait_for_timeout(200)
    r = await pg.evaluate("()=>({v:!!document.getElementById('wbView'), stage:document.querySelectorAll('#wbView #wbStage .rsHero').length, st:RaidStage.__hyStub||'', done:Object.keys(HYMOD.done).sort().join(','), t:(document.getElementById('wbView')||{}).innerText||''})")
    ok(r["v"] and r["stage"] > 0 and r["st"] == "" and r["done"] == "cls" and "이번 주 보스" in r["t"] and len(RH.get("js/class.js", [])) == 1,
       "⑮ 주간 보스 배지 → js/class.js 를 받은 뒤 보스 화면 · 무대 그림(RaidStage) %s" % {k: r[k] for k in ("stage", "done")})
    await pg.evaluate("()=>{ WeekBoss.close(); }"); await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(500)
    await pg.click("#hbBan"); await pg.wait_for_timeout(900)
    ok(await pg.evaluate("()=>!!document.getElementById('wbView')") and len(RH.get("js/class.js", [])) == 1, "⑮ 두 번째는 다시 안 받고 바로 열림")
    ok(not real_errs(errs), "⑮ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑯ 게스트 잠금 — 받기 전 대역 · 받은 뒤 진짜 모두 잠김
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    r1 = await pg.evaluate("async()=>{ Acct.locked=()=>true; const w=!!RaidJoin.open._acLk; RaidJoin.open(); await new Promise(z=>setTimeout(z,700)); return {w, j:!!document.getElementById('rdJoin'), ui:(document.getElementById('acctUI')||{classList:{contains:()=>false}}).classList.contains('on')}; }")
    ok(r1["w"] and not r1["j"] and r1["ui"] and not jsf("js/class"), "⑯ 게스트 잠금: 받기 전(대역 RaidJoin.open 감쌈) → 로그인 화면 · 안 받음 %s" % r1)
    r2 = await pg.evaluate("""async()=>{ try{ document.getElementById('acctUI').classList.remove('on'); }catch(e){} await HYMOD.need('cls'); const w=!!RaidJoin.open._acLk, st=RaidJoin.__hyStub||'';
        RaidJoin.open(); await new Promise(z=>setTimeout(z,500)); const j1=!!document.getElementById('rdJoin'), ui=document.getElementById('acctUI').classList.contains('on');
        try{ document.getElementById('acctUI').classList.remove('on'); }catch(e){} Acct.locked=()=>false; RaidJoin.open(); await new Promise(z=>setTimeout(z,500));
        return {w, st, j1, ui, j2:document.querySelectorAll('#rdJoin').length}; }""")
    ok(r2["w"] and r2["st"] == "" and not r2["j1"] and r2["ui"] and r2["j2"] == 1, "⑯ 받은 뒤 진짜 RaidJoin.open 도 다시 감쌈 → 잠김 · 풀리면 입장 창 %s" % r2)
    ok(not real_errs(errs), "⑯ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑰ 미리 넣기 길: 켤 때 수업 게임이 진짜 · 차례
    errs = []; RH.clear(); MODE.clear()
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    r = await pg.evaluate(CSTUB)
    order = await pg.evaluate("()=>[...document.querySelectorAll('script[data-mod]')].map(e=>e.getAttribute('data-mod'))")
    lk = await pg.evaluate("()=>!!RaidJoin.open._acLk")
    ok(r["s"] == [""] * len(CLS) and "cls" in r["d"].split(",") and order.index("paper") < order.index("cls") < order.index("admin") and lk,
       "⑰ 미리 넣기: 켤 때 수업 게임 15개가 진짜 · 차례 %s · 게스트 잠금이 진짜를 감쌈" % order)
    ok(not real_errs(errs), "⑰ 오류 없음(미리 넣기) %s" % errs[:3])
    await pg.close()


RUNN = ["Hazards", "Rocks", "Boss", "Chapter"]
RSTUB = "()=>({s:[" + ",".join("%s.__hyStub||''" % n for n in RUNN) + "], d:Object.keys(HYMOD.done).sort().join(',')})"
CNT = "()=>{ window._sg=0; const a=Attract.clear; Attract.clear=function(){ window._sg++; return a.apply(this, arguments); }; }"   # startGame 한 번 = Attract.clear 한 번


async def run_mods(ctx):
    """(0-2g) 달리기 묶음(run = js/run.js) — 필요할 때 받기 길(HY_LAZY)과 미리 넣기 길"""
    # ⑲ 처음엔 대역 · 대역 값
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    r = await pg.evaluate(RSTUB)
    ok(r["s"] == ["run"] * 4 and r["d"] == "" and not jsf("js/") and not jsf("css/"), "⑲ HY_LAZY: 처음엔 달리기 대역 4개(Hazards · Rocks · Boss · Chapter) · 아무것도 안 받음 %s" % r)
    r = await pg.evaluate("""()=>({hz:Hazards.list.length, rk:Rocks.list.length, act:Boss.active, root:Boss.root, done:Object.keys(Boss.doneAt).length, w:Boss.word(), on:Chapter.on, nx:Chapter.next(51), lp:Hazards.laneHasPending(1), hit:Boss.hit(),
        x:(Hazards.clear(), Hazards.update(0.016, 10), Rocks.stop(), Rocks.update(0.016), Boss.reset(), Boss.check(), Boss.update(0.016), Boss.refreshArt(), Chapter.reset(), Chapter.update(0.016), 'ok'), run:G.running})""")
    ok(r == {"hz": 0, "rk": 0, "act": False, "root": None, "done": 0, "w": None, "on": False, "nx": None, "lp": False, "hit": False, "x": "ok", "run": False},
       "⑲ 대역 값: 함정·바위 없음 · 보스전·장 넘김 아님 · 이번 판 쓰러뜨린 문지기 없음(doneAt {}) · 빈 함수는 아무것도 안 함 %s" % r)
    ok(not jsf("js/") and not jsf("css/"), "⑲ 대역 값을 읽어도 아무것도 안 받음 %s" % jsf(""))
    # ⑳ 달리기 시작 — 받는 동안 세 번
    MODE["js/run.js"] = "slow"
    await pg.evaluate(CNT)
    r = await pg.evaluate("""async()=>{ const seen=[]; const t=setInterval(()=>{ const w=document.getElementById('hyModWait'); if(w) seen.push(w.textContent); }, 60);
        G.set='elem'; G.rule='normal'; G.diff='normal'; const p=startGame(); startGame(); startGame(); const run0=G.running;
        for(let i=0;i<60 && !G.running;i++) await new Promise(z=>setTimeout(z,100)); await new Promise(z=>setTimeout(z,3000)); clearInterval(t);
        return {run0, prom:!!(p && p.then), n:window._sg, run:G.running, s:[Hazards.__hyStub||'', Rocks.__hyStub||'', Boss.__hyStub||'', Chapter.__hyStub||''], sets:G.sets.length, seen:[...new Set(seen)],
          gone:!document.getElementById('hyModWait'), done:Object.keys(HYMOD.done).sort().join(','), hud:document.getElementById('hud').classList.contains('on'), sp:typeof Hazards.spawnFor, ens:typeof Hazards.ensurePath}; }""")
    ok(r["run0"] is False and r["prom"] and r["n"] == 1 and r["run"] and r["s"] == [""] * 4 and r["sets"] > 0 and r["hud"] and r["done"] == "run" and len(RH.get("js/run.js", [])) == 1 and not jsf("js/class"),
       "⑳ HY_LAZY 달리기 시작(받는 동안 세 번) → js/run.js 한 번 · startGame 한 번 · 판이 돎(문 %d개 · 대역 → 진짜) %s" % (r["sets"], {k: r[k] for k in ("n", "run", "done")}))
    ok(r["seen"] == ["📦 준비 중…"] and r["gone"], "⑳ 받는 동안 「📦 준비 중」 → 다 받으면 사라짐 %s" % r["seen"])
    await pg.wait_for_timeout(4000)
    r = await pg.evaluate("()=>({run:G.running, z:G.sets.length ? Math.round(G.sets[0].group.position.z) : null, st:G.stage})")
    ok(r["run"] and not real_errs(errs), "⑳ 몇 초 더 달려도 오류 없음 %s %s" % (r, errs[:3]))
    r = await pg.evaluate("async()=>{ G.running=false; gameOver(); await new Promise(z=>setTimeout(z,1500)); show('scStart'); const n=window._sg; startGame(); const now=G.running; return {n0:n, n1:window._sg, now}; }")
    ok(r["now"] and r["n1"] == r["n0"] + 1 and len(RH.get("js/run.js", [])) == 1, "⑳ 두 번째 판은 받기 없이 바로 시작 %s" % r)
    ok(not real_errs(errs), "⑳ 오류 없음 %s" % errs[:3])
    await pg.close()
    # ⑳ ?stage=50 (시험 주소) — 받은 뒤 바로 문지기
    errs = []; RH.clear(); MODE.clear()
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script("window.HY_LAZY=1; window.HY_NOWARM=1; window.confirm=()=>false;"); await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html?stage=50"); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ Voice.speak=()=>{}; }catch(e){} }")
    r = await pg.evaluate("""async()=>{ G.set='elem'; G.rule='normal'; G.diff='normal'; G.versus=false; startGame(); for(let i=0;i<60 && !G.running;i++) await new Promise(z=>setTimeout(z,100));
        await new Promise(z=>setTimeout(z,1500)); return {run:G.running, st:G.stage, act:Boss.active, stub:Boss.__hyStub||'', root:!!Boss.root}; }""")
    ok(r["run"] and r["st"] == 50 and r["act"] and r["stub"] == "" and r["root"], "⑳ ?stage=50 → js/run.js 를 받은 뒤 바로 문지기(보스전) %s" % r)
    ok(not real_errs(errs), "⑳ 오류 없음(?stage=50) %s" % errs[:3])
    await pg.close()
    # ⑳ ?perf=1 — 진짜 함정이 들어오면 시간 재기를 다시 붙임
    errs = []; RH.clear(); MODE.clear()
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script("window.HY_LAZY=1; window.HY_NOWARM=1; window.confirm=()=>false;"); await pg.route("**/*", myroute)
    await pg.goto(ORIGIN + "index.html?perf=1"); await pg.wait_for_timeout(1800)
    r = await pg.evaluate("""async()=>{ const a={on:Perf.on, h:!!Perf._wrH}; G.set='elem'; G.rule='normal'; G.diff='normal'; startGame(); for(let i=0;i<60 && !G.running;i++) await new Promise(z=>setTimeout(z,100));
        await new Promise(z=>setTimeout(z,1500)); return Object.assign(a, {w:!!Perf._W, h2:!!Perf._wrH, sp:/Perf[.]ms/.test(String(Hazards.spawnFor)), en:/Perf[.]ms/.test(String(Hazards.ensurePath)), stub:Hazards.__hyStub||''}); }""")
    await pg.evaluate("()=>{ try{ localStorage.removeItem('hyeng_perf'); }catch(e){} }")
    ok(r["on"] and not r["h"] and r["w"] and r["h2"] and r["sp"] and r["en"] and r["stub"] == "", "⑳ ?perf=1: 받은 뒤 첫 판에서 진짜 함정에 시간 재기(Perf.wrapHaz) %s" % r)
    ok(not real_errs(errs), "⑳ 오류 없음(?perf=1) %s" % errs[:3])
    await pg.close()
    # ⑳ 2인용(VS.start) — 받은 뒤 두 사람
    errs = []; RH.clear(); MODE.clear()
    pg = await lazy_page(ctx, errs)
    r = await pg.evaluate("""async()=>{ VS.start(); VS.start(); const v0=!!G.versus; for(let i=0;i<60 && !G.running;i++) await new Promise(z=>setTimeout(z,100)); await new Promise(z=>setTimeout(z,1200));
        const o={v0, v:G.versus, run:G.running, pl:VS.pl.length, stub:Hazards.__hyStub||''}; try{ G.running=false; VS.clear(); show('scStart'); }catch(e){ o.e=String(e); } return o; }""")
    ok(r["v0"] is False and r["v"] and r["run"] and r["pl"] == 2 and r["stub"] == "" and len(RH.get("js/run.js", [])) == 1 and "e" not in r, "⑳ 2인용(VS.start 두 번) → js/run.js 한 번 받고 두 사람으로 시작 %s" % r)
    ok(not real_errs(errs), "⑳ 오류 없음(2인용) %s" % errs[:3])
    await pg.close()
    # ㉒ (0-9) 「이어서 하기」 — 나중 받기 길: js/run.js 를 받은 뒤 startGame 이 오류 → 설정 화면 「설정을 다시 골라주세요」 (예전엔 .then 안의 오류가 처리 안 된 약속 오류 → 첫 화면에 그대로)
    errs = []; RH.clear(); MODE.clear(); MODE["js/run.js"] = "slow"
    pg = await lazy_page(ctx, errs)
    r = await pg.evaluate("""async()=>{ const un=[]; addEventListener('unhandledrejection', e=>un.push(String(e.reason && e.reason.message || e.reason)));
        LastSetup.save({rule:'normal', diff:'normal', mode:'mix', set:'elem', char:'hero', voice:false, picture:true}); try{ localStorage.setItem('hyeng_last_kind','run'); }catch(e){} refreshResume();
        const b=document.getElementById('btnResume'); b.dataset.kind='run'; const vis=getComputedStyle(b).display!=='none';
        const o=Later.reset; Later.reset=function(){ Later.reset=o; throw new Error('boom0-9'); };   // 받은 뒤 다시 부른 startGame 이 맨 앞에서 오류
        b.click(); const d0=!!HYMOD.done.run;
        for(let i=0;i<60 && !document.getElementById('scSetup').classList.contains('on');i++) await new Promise(z=>setTimeout(z,100)); await new Promise(z=>setTimeout(z,300));
        return {vis, d0, done:!!HYMOD.done.run, setup:document.getElementById('scSetup').classList.contains('on'), start:document.getElementById('scStart').classList.contains('on'),
          title:(document.getElementById('stepTitle')||{}).textContent||'', run:G.running, un, prom:((window.GUARD&&GUARD.sent)||[]).filter(x=>x.k==='promise').map(x=>x.m)}; }""")
    ok(r["vis"] and r["d0"] is False and r["done"] and r["setup"] and not r["start"] and r["title"] == "설정을 다시 골라주세요" and not r["run"] and len(RH.get("js/run.js", [])) == 1,
       "㉒ 「이어서 하기」 · run.js 를 받은 뒤 startGame 오류 → 설정 화면 「설정을 다시 골라주세요」 %s" % {k: r[k] for k in ("d0", "done", "setup", "start", "title", "run")})
    ok(r["un"] == [] and not any("boom0-9" in m for m in r["prom"]), "㉒ 처리 안 된 약속 오류 없음(같은 길로 처리) %s %s" % (r["un"], r["prom"]))
    await pg.close()
    # ㉑ 교실 달리기 레이스 — 선생님(미리 넣기) · 아이(나중 받기)
    errs = []; RH.clear(); MODE.clear()
    T = await ctx.new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e))); await T.route("**/*", myroute)
    await T.goto(ORIGIN + "index.html"); await T.wait_for_timeout(1500)
    await T.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    r = await T.evaluate(RSTUB)
    order = await T.evaluate("()=>[...document.querySelectorAll('script[data-mod]')].map(e=>e.getAttribute('data-mod'))")
    ok(r["s"] == [""] * 4 and "run" in r["d"].split(",") and order.index("cls") < order.index("run") < order.index("admin"), "㉑ 미리 넣기: 켤 때 달리기 4개가 진짜 · 차례 %s" % order)
    room = await T.evaluate("()=>Battle.host({kind:'run', rset:'elem', diff:'normal', dur:120, mode:'score', set:'elem', words:[], lbl:'달리기'})"); await T.wait_for_timeout(600)
    RH.clear()
    K = await lazy_page(ctx, errs)
    await K.evaluate("async()=>{ await HYMOD.need('cls'); }")
    await K.evaluate("(r)=>Battle.join(r, {id:'k7', n:'콩콩', t:'all'})", room); await K.wait_for_timeout(1500)
    r0 = await K.evaluate("()=>({run:G.running, race:!!G.race, stub:Hazards.__hyStub||''})"); r0["got"] = jsf("js/run")
    await T.evaluate("()=>Battle.hostAct('start')")
    for _ in range(40):
        if await K.evaluate("()=>G.running && !!G.race"): break
        await K.wait_for_timeout(250)
    await K.wait_for_timeout(1500)
    r = await K.evaluate("()=>({run:G.running, race:!!G.race, stub:Hazards.__hyStub||'', sets:G.sets.length})")
    ok(r0["run"] is False and r0["stub"] == "run" and not r0["got"] and r["run"] and r["race"] and r["stub"] == "" and r["sets"] > 0 and len(RH.get("js/run.js", [])) == 1,
       "㉑ 아이 기기(나중 받기): 대기 땐 안 받음 → 선생님이 출발하면 js/run.js 를 받고 레이스 달리기 %s → %s" % (r0, r))
    ok(not real_errs(errs), "㉑ 오류 없음 %s" % errs[:3])
    await K.close(); await T.close()


asyncio.run(main())
