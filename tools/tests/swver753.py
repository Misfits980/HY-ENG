"""(v753 0-9) 🧷 새 버전을 올린 날 「새 화면 + 옛 모양 · 옛 단어」로 켜지던 것 (P0 검토 HIGH)
  옛 서비스 워커는 index.html 은 늘 새로 받지만 css/hy.css · js/words.js · acct.js 같은 <script src>·<link> 파일은 자기 저장본을 먼저 줬다.
  그래서 새 버전 첫날 첫 번째 켤 때 「새 index + 옛 모양/옛 단어」로 돌고(GAME_VER 가 같아 다시 켜지지도 않음), 세 번째 켤 때에야 맞았다.
  → tools/swhash.py 가 index.html 의 그 파일 주소에 「?h=지문 앞 8자리」를 붙이고, sw.js 는 그 지문이 자기 것과 다르면(서비스 워커가 화면보다 옛것) 서버에서 받아 줌.

  진짜 크롬 + 진짜 서비스 워커 + slowsrv(localhost · 가짜 3D 엔진 · 미러 없음 · 바깥 주소 0 — 죽은 프록시 + 주소 막기).
  저장소를 out/ 아래에 복사해(그림·소리·마을 폴더는 링크) 「새 버전 올리기」를 진짜처럼 흉내 낸다:
    css/hy.css 끝에 :root{--hy-ver-mark:"v999"} · js/words.js 끝에 window.HY_W999=1 · GAME_VER · VERSION → v999 → python3 tools/swhash.py --root=복사본
  A) 지금 아이 기기에 깔린 v752 서비스 워커(e49a2034:sw.js — 저장본을 주소 그대로 찾음):
     새 버전 첫 번째 켤 때 이미 새 모양 · 새 단어 · 인터넷이 끊겨도 켜짐
  B) 이 가지 서비스 워커(v753 · 새 sw.js 는 아직 안 올라온 때 = 옛 서비스 워커가 화면을 줌):
     ① 첫 번째 켤 때 새 모양 · 새 단어 · v999 · 옛 캐시에 ?h= 주소가 안 쌓이고 옛 캐시의 css 는 옛것 그대로(옛 서비스 워커 캐시에 안 넣음)
     ② 인터넷 끊김(서버 꺼짐) → 옛 모양 · 옛 단어로라도 켜짐 + 오류 기록 「옛 모양/단어 파일로 켬」
     ③ 인터넷 다시 · 새 sw.js → 새 서비스 워커 켜짐 → 다음에 켤 때 css · words 를 서버에서 안 받음(지문이 맞는 저장본) · 새 모양 · 새 단어
  C) tools/swhash.py --check 가 index.html 의 ?h= 쪽지가 틀리면 잡음
  「python3 swver753.py」 → 끝에 ALL OK 또는 BAD n"""
import asyncio, json, os, re, shutil, socket, subprocess, sys, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from harness import DEAD_PROXY     # 바깥으로 못 나가는 죽은 프록시 (127.0.0.1·localhost 만 통과)

SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
FAKE = os.path.join(HERE, "fake_three.js")
OUTD = os.path.join(HERE, "out"); os.makedirs(OUTD, exist_ok=True)
CTL = os.path.join(OUTD, "swver753_ctl.json"); LOG = CTL + ".log"
V752SW = "e49a2034"          # 지금 아이 기기에 깔린 서비스 워커(v752) 커밋
bad = []

ST = """()=>{ const L=document.getElementById('loading');
  const vis=x=>!!x && getComputedStyle(x).display!=='none' && !x.classList.contains('done');
  let mk=''; try{ mk=getComputedStyle(document.documentElement).getPropertyValue('--hy-ver-mark').trim(); }catch(e){}
  return {ld:vis(L), booted:!!window.__booted, ver:window.GAME_VER||null, css:mk, words:window.HY_W999===1,
    styled:!!L && getComputedStyle(L).position==='fixed', sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),
    rep:((window.GUARD&&GUARD.sent)||[]).filter(x=>/^(old|stuck|words)$/.test(x.k)).map(x=>x.k+': '+x.m)}; }"""
CACHE = """async(name)=>{ const K=await caches.keys(); if(K.indexOf(name)<0) return {keys:K};
  const c=await caches.open(name), U=(await c.keys()).map(r=>r.url), css=await c.match('./css/hy.css'), w=await c.match('./js/words.js');
  return {keys:K, q:U.filter(u=>u.indexOf('?')>=0).map(u=>u.split('/').pop()), css:css?(await css.text()).indexOf('--hy-ver-mark')>=0:null,
    words:w?(await w.text()).indexOf('HY_W999')>=0:null}; }"""


def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def ctl(d):
    json.dump(d, open(CTL, "w"))
    try: os.remove(LOG)
    except Exception: pass


def served():
    try: return open(LOG).read().split()
    except Exception: return []


def make_copy(dst, sw_src=None):
    """저장소 → dst (글자 파일은 복사 · 큰 폴더는 링크). sw_src 가 있으면 그 글로 sw.js 를 바꿈"""
    if os.path.isdir(dst): shutil.rmtree(dst)
    os.makedirs(dst)
    for f in os.listdir(SITE):
        p = os.path.join(SITE, f)
        if os.path.isfile(p): shutil.copy2(p, os.path.join(dst, f))
    for d in ("js", "css", "data", "lib"):
        shutil.copytree(os.path.join(SITE, d), os.path.join(dst, d))
    for d in ("assets", "audio", "proto", "tools"):
        if os.path.isdir(os.path.join(SITE, d)): os.symlink(os.path.join(SITE, d), os.path.join(dst, d))
    if sw_src is not None: open(os.path.join(dst, "sw.js"), "w", encoding="utf-8").write(sw_src)


def bump(dst, keep_sw=True):
    """새 버전 v999 올리기 흉내 — css · words 에 표시 · GAME_VER · VERSION → swhash. keep_sw 면 sw.js 는 옛 글 그대로 두고 새 것은 sw.new.js 로"""
    old_sw = open(os.path.join(dst, "sw.js"), encoding="utf-8").read()
    with open(os.path.join(dst, "css", "hy.css"), "a", encoding="utf-8") as f: f.write('\n:root{--hy-ver-mark:"v999"}\n')
    with open(os.path.join(dst, "js", "words.js"), "a", encoding="utf-8") as f: f.write("\n;window.HY_W999=1;\n")
    ix = os.path.join(dst, "index.html"); t = open(ix, encoding="utf-8").read()
    open(ix, "w", encoding="utf-8", newline="\n").write(re.sub(r'const GAME_VER = "[^"]+";', 'const GAME_VER = "v999";', t, count=1))
    sw = open(os.path.join(SITE, "sw.js"), encoding="utf-8").read()      # 새 sw.js = 이 가지 sw.js(v999)
    open(os.path.join(dst, "sw.js"), "w", encoding="utf-8").write(re.sub(r'const VERSION = "[^"]+";', 'const VERSION = "hyeng-v999";', sw, count=1))
    r = subprocess.run([sys.executable, os.path.join(SITE, "tools", "swhash.py"), "--root=" + dst], capture_output=True, text=True)
    print("   swhash(복사본):", (r.stdout.strip() or r.stderr.strip()).replace("\n", " · ")[:200], flush=True)
    if keep_sw:
        shutil.copy2(os.path.join(dst, "sw.js"), os.path.join(dst, "sw.new.js"))
        open(os.path.join(dst, "sw.js"), "w", encoding="utf-8").write(old_sw)
    return open(ix, encoding="utf-8").read()


def start_srv(dst, port):
    p = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), dst, str(port), CTL, FAKE])
    for _ in range(50):
        try:
            s = socket.create_connection(("127.0.0.1", port), timeout=0.2); s.close(); return p
        except Exception: time.sleep(0.1)
    return p


async def until(pg, f, secs, js=ST):
    t0 = time.time(); s = None
    while time.time() - t0 < secs:
        try: s = await pg.evaluate(js)
        except Exception: s = None
        if s and f(s): return s, time.time() - t0
        await asyncio.sleep(0.3)
    return s, None


async def wait_sw(pg, name, need=("css/hy.css", "js/words.js", "index.html"), secs=60):
    js = """async(a)=>{ const [name, need]=a; const K=await caches.keys(); if(K.indexOf(name)<0) return {ok:false, keys:K};
      const c=await caches.open(name), P=(await c.keys()).map(r=>new URL(r.url).pathname);
      return {ok:!!(navigator.serviceWorker&&navigator.serviceWorker.controller) && need.every(n=>P.some(p=>p.endsWith('/'+n))), keys:K, n:P.length}; }"""
    t0 = time.time(); s = None
    while time.time() - t0 < secs:
        try: s = await pg.evaluate(js, [name, list(need)])
        except Exception: s = None
        if s and s.get("ok"): return s
        await asyncio.sleep(0.5)
    return s


async def boot(pg, U, lab, secs=40):
    try: await pg.goto(U, wait_until="commit", timeout=60000)
    except Exception as e: print("   goto", lab, str(e)[:80])
    s, t = await until(pg, lambda s: s["booted"] and not s["ld"], secs)
    return s, t


async def phase(br, lab, sw_src, port):
    """A(v752 서비스 워커) · B(이 가지 서비스 워커) 공통 — 깔기 → 새 버전 올림(sw.js 는 옛것) → 첫 번째 켬 → 인터넷 끊김"""
    dst = os.path.join(OUTD, "swver753_site_" + lab)
    make_copy(dst, sw_src)
    ctl({}); srv = start_srv(dst, port)
    U = "http://127.0.0.1:%d/index.html" % port
    old_ver = re.search(r'const VERSION = "([^"]+)";', open(os.path.join(dst, "sw.js"), encoding="utf-8").read()).group(1)
    cx = await br.new_context(viewport={"width": 820, "height": 1180})
    await cx.add_init_script("window.HY_LAZY=1;")      # 진짜 아이 기기 길(나눈 묶음을 미리 넣지 않음)
    pg = await cx.new_page()
    try:
        # 깔기: 처음 켬 → 서비스 워커 설치 · 저장 → 한 번 더 켬(서비스 워커가 화면을 줌)
        s, t = await boot(pg, U, "깔기")
        ok(t is not None, "%s 준비: 처음 켬 · 켜짐 %s" % (lab, s and {k: s[k] for k in ("ver", "booted", "styled")}))
        w = await wait_sw(pg, old_ver, ("index.html",) if lab == "A" else ("css/hy.css", "js/words.js", "index.html"))   # v752 CORE 에는 css · words 가 없음(처음 쓸 때 저장)
        ok(bool(w and w.get("ok")), "%s 준비: 서비스 워커(%s) 켜짐 · 캐시에 index.html%s %s" % (lab, old_ver, "" if lab == "A" else " · css/hy.css · js/words.js", w))
        s, t = await boot(pg, U, "둘째")
        ok(t is not None and s["sw"] and s["styled"] and not s["css"] and not s["words"], "%s 준비: 서비스 워커로 켬 · 모양 있음 · 표시 없음(옛 버전) %s" % (lab, s))
        # 새 버전 올림 (sw.js 는 옛것 그대로 = 옛 서비스 워커가 화면을 줌)
        srv.kill(); srv.wait()   # 올리는 동안은 서버를 끔 — bump 가 잠깐 새 sw.js(v999)를 써 두는 사이에 열린 화면이 서비스 워커 새로 확인을 하면 새 것이 깔려 버림(옛 서비스 워커 시험이 안 됨)
        ix = bump(dst, keep_sw=True)
        srv = start_srv(dst, port)
        hq = re.findall(r'(?m)^<(?:script|link)\b[^>]*?(?:src|href)="([^"]+\?h=[0-9a-f]{8})"', ix)
        print("   %s 새 index 의 지문 쪽지: %s" % (lab, " ".join(hq)), flush=True)
        ctl({})
        s, t = await boot(pg, U, "새 버전 첫째")
        L = served()
        ok(t is not None and s["ver"] == "v999", "%s ① 새 버전 첫 번째 켬: 켜짐 · GAME_VER %s" % (lab, s and s["ver"]))
        ok(bool(s) and s["css"] == '"v999"' and s["styled"], "%s ① 첫 번째 켤 때 이미 새 모양(css/hy.css 표시 %s)" % (lab, s and s["css"]))
        ok(bool(s) and s["words"], "%s ① 첫 번째 켤 때 이미 새 단어(js/words.js 표시)" % lab)
        ok("css/hy.css" in L and "js/words.js" in L and "acct.js" not in L,
           "%s ① 바뀐 두 파일은 서버에서 받음 · 안 바뀐 acct.js 는 안 받음 %s" % (lab, sorted(set(x for x in L if x.endswith((".js", ".css"))))))
        if lab == "B":
            c = await pg.evaluate(CACHE, old_ver)
            ok(c.get("q") == [] and c.get("css") is False and c.get("words") is False,
               "%s ① 옛 서비스 워커 캐시는 그대로(?h= 주소 안 쌓임 · css · words 옛것 — 옛 캐시에 안 넣음) %s" % (lab, c))
        # 인터넷 끊김 (서버 꺼짐) — 옛 서비스 워커 + 저장된 새 index
        #   브라우저 HTTP 저장본(max-age 10분)도 비움: 안 비우면 ① 에서 받은 새 css · words 가 거기서 나와(서비스 워커의 fetch 가 HTTP 저장본을 씀) 「옛것으로라도 켬」 길을 못 봄
        srv.kill(); srv.wait(); await asyncio.sleep(0.3)
        try: cdp = await pg.context.new_cdp_session(pg); await cdp.send("Network.clearBrowserCache"); await cdp.detach()
        except Exception as e: print("   HTTP 저장본 비우기 실패", str(e)[:80])
        s, t = await boot(pg, U, "끊김")
        ok(t is not None and s["ver"] == "v999" and s["styled"], "%s ② 인터넷 끊김(HTTP 저장본도 없음): 그래도 켜짐(모양 있음) %s" % (lab, s and {k: s[k] for k in ("ver", "booted", "styled", "css", "words")}))
        if lab == "B":
            ok(bool(s) and s["css"] == "" and not s["words"], "%s ② 이 서비스 워커는 새 파일을 옛 캐시에 안 넣음 → 끊기면 옛 모양 · 옛 단어 저장본으로 켬 %s" % (lab, s and {k: s[k] for k in ("css", "words")}))
            s, t = await until(pg, lambda s: any(x.startswith("old:") and "css/hy.css" in x and "js/words.js" in x for x in s["rep"]), 8)   # 알림을 모아 1.5초 뒤 한 번 기록
            ok(t is not None, "%s ② 기록 「옛 모양/단어 파일로 켬」 %s" % (lab, s and s["rep"]))
        else:
            ok(bool(s) and s["css"] == '"v999"' and s["words"], "%s ② v752 서비스 워커는 ?h= 주소째 저장해 둠 → 끊겨도 새 모양 · 새 단어 %s" % (lab, s and s["css"]))
        if lab == "B":
            # 인터넷 다시 · 새 sw.js 올라옴 → 새 서비스 워커
            shutil.copy2(os.path.join(dst, "sw.new.js"), os.path.join(dst, "sw.js"))
            ctl({}); srv = start_srv(dst, port)
            s, t = await boot(pg, U, "새 서비스 워커")
            w = await wait_sw(pg, "hyeng-v999")
            for _ in range(60):
                k = await pg.evaluate("async()=>await caches.keys()")
                if old_ver not in k: break
                await asyncio.sleep(0.5)
            ok(bool(w and w.get("ok")) and old_ver not in k, "%s ③ 새 서비스 워커(hyeng-v999) 켜짐 · 옛 캐시 지워짐 %s" % (lab, k))
            ctl({})
            s, t = await boot(pg, U, "새 서비스 워커로")
            L = served()
            ok(t is not None and s["css"] == '"v999"' and s["words"] and s["ver"] == "v999" and not s["rep"],
               "%s ③ 새 서비스 워커로 켬: 새 모양 · 새 단어 %s" % (lab, s and {k: s[k] for k in ("ver", "css", "words", "rep")}))
            ok("css/hy.css" not in L and "js/words.js" not in L, "%s ③ css · words 는 저장본(지문 맞음) — 서버에서 안 받음 %s" % (lab, sorted(set(x for x in L if x.endswith((".js", ".css"))))))
    finally:
        try: srv.kill()
        except Exception: pass
        await cx.close()


async def main():
    # C) --check 가 틀린 ?h= 쪽지를 잡음 (복사본에서)
    dst = os.path.join(OUTD, "swver753_site_C"); make_copy(dst)
    r = subprocess.run([sys.executable, os.path.join(SITE, "tools", "swhash.py"), "--check", "--root=" + dst], capture_output=True, text=True)
    ix = open(os.path.join(dst, "index.html"), encoding="utf-8").read()
    hq = re.findall(r'(?m)^<(?:script|link)\b[^>]*?(?:src|href)="([^"?]+)\?h=([0-9a-f]{8})"', ix)
    ok(r.returncode == 0 and {f for f, _ in hq} >= {"css/hy.css", "js/words.js", "guard.js", "emoji-dom.js", "acct.js", "acct-sync.js", "chat.js"},
       "C 저장소 index.html: <script src>·<link> 우리 파일에 ?h= 쪽지 %d개 · --check 통과 %s" % (len(hq), sorted({f for f, _ in hq})))
    with open(os.path.join(dst, "css", "hy.css"), "a", encoding="utf-8") as f: f.write("\n/* x */\n")
    r = subprocess.run([sys.executable, os.path.join(SITE, "tools", "swhash.py"), "--check", "--root=" + dst], capture_output=True, text=True)
    ok(r.returncode == 1 and "?h=" in r.stdout, "C css/hy.css 만 바뀌고 swhash 를 깜빡 → --check 가 잡음 · " + (r.stdout.strip() or r.stderr.strip())[:100])
    shutil.rmtree(dst, ignore_errors=True)
    v752 = subprocess.run(["git", "-C", SITE, "show", V752SW + ":sw.js"], capture_output=True, text=True).stdout
    ok("const VERSION = \"hyeng-v752\"" in v752 and "caches.match(e.request)" in v752, "준비: v752 서비스 워커(%s:sw.js) — 저장본을 주소 그대로 찾음" % V752SW)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"], proxy=DEAD_PROXY)
        await phase(br, "A", v752, free_port())
        await phase(br, "B", None, free_port())
        await br.close()
    for lab in ("A", "B"): shutil.rmtree(os.path.join(OUTD, "swver753_site_" + lab), ignore_errors=True)
    print("\nALL OK" if not bad else "\nBAD %d" % len(bad))
    sys.exit(1 if bad else 0)

asyncio.run(main())
