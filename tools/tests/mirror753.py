"""(v753) 🪞 미러 — 느린 학원 와이파이에서 깃허브 페이지가 파일을 늦게 주면 두 번째 서버(jsDelivr 흉내)에서도 받기
   진짜 서버 둘(slowsrv.py · localhost): 깃허브 흉내(포트 A · 가짜 3D 엔진) + 가짜 미러(포트 B · --mirror · CORS 머리 · .html 을 text/plain 으로)
   깃허브 서버가 주는 sw.js 의 MIRROR 줄은 늘 가짜 미러 주소로 바뀜 → 진짜 jsDelivr 로 나가는 일 0 (브라우저도 죽은 프록시 + 주소 막기)
   준비) 두 서버가 맞게 도는지 (MIRROR 줄 · CORS · text/plain · 지문 · bad · all404 · _new TAG · _hashfor · css 형식 · 진짜 jsDelivr 줄이면 sw.js 안 줌)
   ⑧ 서비스 워커 있음 · 새 버전 v999 · 깃허브 index.html 20KB/s · 미러 정상 → 12초 안에 hyeng-v999 캐시가 다 참 · index 끝 <!--v999--> · X-HY-From=mirror
      (0-1c) + 15초 안에 새 서비스 워커가 켜짐(옛 캐시 지워짐) — 옛 서비스 워커가 화면 index 를 뒤에서 깃허브로만 받던 때는 그동안(20KB/s → 1분 넘게) 켜짐이 기다렸음.
      이제 옛 쪽도 받기 경주라 2.5초 뒤 자기 태그(옛 버전)의 미러로 끝내고 깃허브를 끊음 → 미러 로그에 「옛 태그/index.html」도 남음
   ⑨ 미러 bad(지문 틀림) · 깃허브는 조금 느림 → 새 캐시는 깃허브 것(X-HY-From 없음) · 새 서비스 워커는 미러에 한 번 묻고 꺼짐
   ⑩ 미러 all404(태그 없음) → 새 서비스 워커의 미러 요청은 한 번뿐 · 깃허브로 설치됨
      (⑨·⑩·⑫ 0-1c: 옛 서비스 워커도 화면 index 를 뒤에서 받을 때 자기 태그로 미러에 한 번 물을 수 있음 — 서비스 워커마다 따로 꺼짐)
   ⑪ 서비스 워커 있음 · 캐시만 지움 · 깃허브 index 끊김 · 미러 정상 → 15초 안에 켜짐 · document.contentType = text/html
   ⑫ HASH_FOR≠VERSION(지문 도구 깜빡 흉내) → 새 서비스 워커의 미러 요청 0번"""
import asyncio, hashlib, json, os, re, socket, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from harness import DEAD_PROXY     # 바깥으로 못 나가는 죽은 프록시 (127.0.0.1·localhost 만 통과)

SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
FAKE = os.path.join(HERE, "fake_three.js")
OUTD = os.path.join(HERE, "out"); os.makedirs(OUTD, exist_ok=True)
CA = os.path.join(OUTD, "mirror753_gh.json")      # 깃허브 흉내 서버 ctl (로그 = +.log)
CB = os.path.join(OUTD, "mirror753_mir.json")     # 가짜 미러 ctl
NEW = {"ver": "hyeng-v999", "mark": "<!--v999-->"}
JSD = "https://cdn.jsdelivr.net/gh/"
SWSRC = open(os.path.join(SITE, "sw.js"), encoding="utf-8").read()
OLD = re.search(r'const VERSION = "([^"]+)";', SWSRC).group(1)
TAG0 = re.search(r'const TAG = "([^"]*)";', SWSRC).group(1)
HASH = json.loads(re.search(r"const HASH = (\{.*\});", SWSRC).group(1))
_core = re.sub(r"//[^\n]*", "", re.search(r"const CORE\s*=\s*\[(.*?)\n?\];", SWSRC, re.S).group(1))
CORE = re.findall(r'"([^"]+)"', _core)
_opt = re.sub(r"//[^\n]*", "", re.sub(r"/\*.*?\*/", "", re.search(r"const OPTIONAL\s*=\s*\[(.*?)\n?\];", SWSRC, re.S).group(1), flags=re.S))
OPT = [u for u in re.findall(r'"([^"]+)"', _opt) if "/assets/" not in u and u[2:] in HASH]   # 설치 때 받는 그림 아닌 OPTIONAL (자료·versus 등)
IXLEN = os.path.getsize(os.path.join(SITE, "index.html"))
NOPROXY = urllib.request.build_opener(urllib.request.ProxyHandler({}))   # 이 컴퓨터의 바깥 프록시를 안 거침(localhost)

ST = """()=>{ const L=document.getElementById('loading');
  const vis=x=>!!x && getComputedStyle(x).display!=='none' && !x.classList.contains('done');
  return {ld:vis(L), booted:!!window.__booted, ct:document.contentType,
    sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller)}; }"""
POLL = """async(want)=>{ const K=await caches.keys(), o={keys:K};
  try{ const r=await navigator.serviceWorker.getRegistration(); o.reg=r?[r.installing?r.installing.state:'', r.waiting?r.waiting.state:'', r.active?r.active.state:'']:null; }catch(e){ o.reg=null; }
  if(K.indexOf('hyeng-v999')>=0){ const c=await caches.open('hyeng-v999'); const P=new Set((await c.keys()).map(r=>new URL(r.url).pathname));
    o.v={n:P.size, root:P.has(new URL('./',location.href).pathname), miss:want.filter(u=>!P.has(new URL(u,location.href).pathname))}; }
  return o; }"""
DETAIL = """async(name)=>{ const K=await caches.keys(); if(K.indexOf(name)<0) return {keys:K};
  const c=await caches.open(name), ix=await c.match('./index.html'), rt=await c.match('./'), th=await c.match('./three.min.js');
  const t=ix?await ix.clone().text():'';
  return {keys:K, n:(await c.keys()).length, from:ix?ix.headers.get('X-HY-From'):'없음', rfrom:rt?rt.headers.get('X-HY-From'):'없음',
    tfrom:th?th.headers.get('X-HY-From'):'없음', ct:ix?ix.headers.get('Content-Type'):'', end:t.slice(-12), len:new Blob([t]).size}; }"""


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def ctl(path, d):
    json.dump(d, open(path, "w"))
    try: os.remove(path + ".log")
    except Exception: pass


def served(path):
    try: return open(path + ".log").read().split()
    except Exception: return []


def get(url):
    """(상태, 머리, 몸) — 4xx/5xx 도 그대로"""
    try:
        r = NOPROXY.open(url, timeout=20); return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()
    except Exception as e:
        return 0, {}, str(e).encode()


sha16 = lambda b: hashlib.sha256(b).hexdigest()[:16]


async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    pa = free_port(); pb = free_port()
    while pb == pa: pb = free_port()
    GH = "http://127.0.0.1:%d/" % pa
    MURL = "http://127.0.0.1:%d/gh/Misfits980/HY-ENG@" % pb      # 가짜 미러 (진짜와 같은 모양 · 주소만 localhost)
    U = GH + "index.html"
    def gh(**k):
        d = {"_mirror": MURL}; d.update(k); ctl(CA, d)
    def mir(**k): ctl(CB, k)
    gh(); mir()
    sa = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), SITE, str(pa), CA, FAKE])
    sb = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), SITE, str(pb), CB, "--mirror"])
    time.sleep(0.8)
    css = os.path.join(OUTD, "mirror753_t.css"); open(css, "w").write("b{color:red}")
    try:
        # ── 준비) 두 서버 ──
        st, h, b = get(GH + "sw.js"); t = b.decode("utf-8", "replace")
        ok(st == 200 and ('const MIRROR = "%s";' % MURL) in t and JSD not in t and ('const TAG = "%s";' % TAG0) in t,
           "준비: 깃허브 서버 sw.js 의 MIRROR = 가짜 미러 · 진짜 jsDelivr 줄 0 · TAG %s 그대로" % TAG0)
        ix = open(os.path.join(SITE, "index.html"), "rb").read()
        st, h, b = get(MURL + TAG0 + "/index.html")
        ok(st == 200 and h.get("Access-Control-Allow-Origin") == "*" and h.get("Content-Type", "").startswith("text/plain") and b == ix and sha16(b) == HASH.get("index.html"),
           "준비: 미러 /gh/…@%s/index.html = 저장소 파일 · CORS * · text/plain(jsDelivr 처럼) · 지문 맞음 (%s)" % (TAG0, h.get("Content-Type")))
        st, h, b = get(MURL + "v1/guard.js")
        ok(st == 200 and sha16(b) == HASH.get("guard.js") and h.get("Content-Type", "").startswith("application/javascript"), "준비: 미러 guard.js 지문 맞음 · 아무 태그나 받음")
        st, h, b = get("http://127.0.0.1:%d/index.html" % pb)
        st2, h2, _ = get(MURL + TAG0 + "/nothere.js")
        ok(st == 404 and st2 == 404 and h2.get("Access-Control-Allow-Origin") == "*", "준비: 미러 모양이 아닌 주소 · 없는 파일 = 404 (CORS 머리는 붙음)")
        L = served(CB)
        ok(L[:2] == [TAG0 + "/index.html", "v1/guard.js"], "준비: 미러 로그 = 「태그/경로」 %s" % L[:4])
        mir(bad=1); st, h, b = get(MURL + TAG0 + "/guard.js")
        ok(st == 200 and b.endswith(b"<!--bad-->") and sha16(b) != HASH.get("guard.js"), "준비: 미러 bad=1 → 내용 끝에 <!--bad--> (지문 틀림)")
        mir(all404=1); st, h, b = get(MURL + TAG0 + "/guard.js")
        ok(st == 404 and h.get("Access-Control-Allow-Origin") == "*" and served(CB) == [TAG0 + "/guard.js"], "준비: 미러 all404=1 → 404 (태그 없음 흉내) · 로그에는 남음")
        mir(_new=NEW); st, h, b = get(MURL + "v999/index.html"); st2, h2, b2 = get(MURL + TAG0 + "/index.html")
        ok(st == 200 and b == ix + NEW["mark"].encode() and st2 == 200 and b2 == ix, "준비: 미러 _new → v999 태그는 깃허브와 같은 표시 <!--v999--> · 옛 태그 %s 는 옛 내용 그대로(진짜 jsDelivr 처럼)" % TAG0)
        gh(_new=NEW); st, h, b = get(GH + "sw.js"); t = b.decode("utf-8", "replace")
        ok('const VERSION = "hyeng-v999"' in t and 'const HASH_FOR = "hyeng-v999"' in t and 'const TAG = "v999"' in t and ('"index.html":"%s"' % sha16(ix + NEW["mark"].encode())) in t
           and ('const MIRROR = "%s";' % MURL) in t, "준비: 깃허브 _new → VERSION·HASH_FOR·TAG(v999)·index 지문 · MIRROR 그대로")
        gh(_new=NEW, _hashfor="hyeng-v1"); st, h, b = get(GH + "sw.js"); t = b.decode("utf-8", "replace")
        ok('const VERSION = "hyeng-v999"' in t and 'const HASH_FOR = "hyeng-v1"' in t, "준비: 깃허브 _hashfor → HASH_FOR≠VERSION (지문 도구 깜빡 흉내)")
        ctl(CA, {}); st, h, b = get(GH + "sw.js"); t = b.decode("utf-8", "replace")
        ok(st == 200 and 'const MIRROR = "";' in t and JSD not in t, "준비: _mirror 가 없으면 MIRROR = \"\" (미러 안 씀 · load752 등)")
        ctl(CA, {"_mirror": JSD + "Misfits980/HY-ENG@"}); st, h, b = get(GH + "sw.js")
        ok(st == 500, "준비: sw.js 에 진짜 jsDelivr 주소가 남으면 서버가 sw.js 를 안 줌 (%s)" % st)
        gh(); mir()
        st, h, _ = get(GH + "tools/tests/out/mirror753_t.css"); st2, h2, _ = get(MURL + "v1/tools/tests/out/mirror753_t.css")
        ok(st == 200 and h.get("Content-Type", "").startswith("text/css") and h2.get("Content-Type", "").startswith("text/css"), "준비: .css 형식 = text/css (두 서버 다)")
        gh(); mir()

        async with async_playwright() as p:
            # 바깥(진짜 jsDelivr·Firebase·구글 시트)으로는 절대 안 나가게: 없는 프록시 + 주소 막기(127.0.0.1 만) — 서비스 워커 요청까지
            br = await p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"], proxy=DEAD_PROXY)
            outside = []
            async def fresh():
                cx = await br.new_context(viewport={"width": 820, "height": 1180})
                await cx.add_init_script("window.HY_BOOT_K=0.25")     # 안내 7·15·25초 → 1.75·3.75·6.25초
                cx.on("request", lambda r: outside.append(r.url) if not r.url.startswith(("http://127.0.0.1:", "data:", "blob:", "about:")) else None)
                return cx, await cx.new_page()
            async def until(pg, f, secs):
                t0 = time.time(); s = None
                while time.time() - t0 < secs:
                    try: s = await pg.evaluate(ST)
                    except Exception: s = None
                    if s and f(s): return s, time.time() - t0
                    await asyncio.sleep(0.25)
                return s, None
            async def ready(pg, lab):
                """처음 켬 → 서비스 워커(지금 버전) 설치·켜짐까지"""
                await pg.goto(U)
                on = False
                for _ in range(80):
                    if await pg.evaluate("()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): on = True; break
                    await asyncio.sleep(0.5)
                await asyncio.sleep(1)
                d = await pg.evaluate(DETAIL, OLD)
                ok(on and d.get("len") == IXLEN, "%s 준비: 서비스 워커 %s 켜짐 · 캐시 %s칸" % (lab, OLD, d.get("n")))
            async def upgrade(pg, secs, act=0):
                """새 버전(v999) 흉내 — 화면을 다시 열면 sw.js 가 바뀐 것을 보고 설치. 설치 끝(캐시에 CORE·「./」·자료가 다 있고 installing 이 끝남)까지 잼.
                   켜짐(activate)은 옛 서비스 워커가 뒤 일(e.waitUntil)을 하는 동안 미뤄짐 → act(초)를 주면 켜짐(옛 캐시 지워짐 · 기다리는 것 없음)까지 재서 o["t_act"]"""
                t0 = time.time(); t_full = t_inst = None; o = None
                await pg.goto(U, wait_until="commit")
                while time.time() - t0 < secs:
                    try: o = await pg.evaluate(POLL, CORE + OPT)
                    except Exception: o = None
                    if o:
                        v = o.get("v"); rg = o.get("reg") or ["?", "", ""]
                        if t_full is None and v and v["root"] and not v["miss"]: t_full = time.time() - t0
                        if t_full is not None and not rg[0] and (rg[1] or OLD not in o["keys"]): t_inst = time.time() - t0; break
                    await asyncio.sleep(0.25)
                t_act = None
                while act and t_inst is not None and time.time() - t0 < act:
                    try: o2 = await pg.evaluate(POLL, CORE + OPT)
                    except Exception: o2 = None
                    rg = (o2 or {}).get("reg") or ["?", "?", ""]
                    if o2 and OLD not in o2["keys"] and not rg[0] and not rg[1] and rg[2] == "activated": t_act = time.time() - t0; break
                    await asyncio.sleep(0.25)
                d = await pg.evaluate(DETAIL, "hyeng-v999")
                if o is not None: o["t_act"] = t_act
                return d, t_full, t_inst, o

            # ⑧ 새 버전 · 깃허브 index 20KB/s(3.8MB → 3분 넘게) · 미러 정상 → 2.5초 뒤 미러가 이김
            gh(); mir(); cx, pg = await fresh(); await ready(pg, "⑧")
            gh(_new=NEW, **{"index.html": {"bps": 20000}}); mir(_new=NEW)
            d, tc, ta, o = await upgrade(pg, 25, act=40)
            L = served(CB)
            ok(ta is not None and ta < 12, "⑧ 12초 안에 hyeng-v999 설치 끝 · 캐시가 다 참(CORE·「./」·자료 %d개) · 다 참 %.1f초 · 설치 끝 %.1f초" % (len(OPT), tc or -1, ta or -1))
            ok(str(d.get("end")).endswith(NEW["mark"]) and d.get("len") == IXLEN + len(NEW["mark"]), "⑧ 새 캐시 index 끝 = <!--v999--> · 크기 맞음 (%s)" % d.get("len"))
            ok(d.get("from") == "mirror" and d.get("rfrom") == "mirror" and str(d.get("ct")).startswith("text/html"),
               "⑧ index·「./」 = 미러에서 (X-HY-From=mirror) · 형식 text/html %s" % json.dumps({k: d.get(k) for k in ("from", "rfrom", "ct", "tfrom")}, ensure_ascii=False))
            ok("v999/index.html" in L, "⑧ 미러 로그에 v999/index.html (TAG 도 v999) · %s" % L[:6])
            tk = (o or {}).get("t_act")
            ok(tk is not None and tk < 15 and (TAG0 + "/index.html") in L,
               "⑧ (0-1c) 새 서비스 워커 켜짐 %.1f초(15초 안 · 옛 캐시 지워짐) — 옛 서비스 워커도 화면 index 를 받기 경주로 받아(미러 %s/index.html) 깃허브 20KB/s 를 안 기다림" % (tk or -1, TAG0))
            if ta is None: print("   ⑧ 마지막 상태:", json.dumps(o, ensure_ascii=False)[:300])
            await cx.close()

            # ⑨ 미러 bad · 깃허브 조금 느림(three 머리 3초 · index 200KB/s) → 미러는 three 에서 한 번 묻고(지문 틀림) 꺼짐 · 새 캐시는 다 깃허브 것
            gh(); mir(); cx, pg = await fresh(); await ready(pg, "⑨")
            gh(_new=NEW, **{"three.min.js": {"hdr": 3}, "index.html": {"bps": 200000}}); mir(_new=NEW, bad=1)
            d, tc, ta, o = await upgrade(pg, 50)
            L = served(CB)
            ok(ta is not None, "⑨ 미러 bad 여도 설치 끝 (%.1f초 · 깃허브 index %d번 = 화면 + 설치)" % (ta or -1, served(CA).count("index.html")))
            ok(d.get("from") is None and d.get("rfrom") is None and d.get("tfrom") is None and str(d.get("end")).endswith(NEW["mark"]) and d.get("len") == IXLEN + len(NEW["mark"]),
               "⑨ 새 캐시는 깃허브 것 (X-HY-From 없음 · index 끝 <!--v999-->) %s" % json.dumps({k: d.get(k) for k in ("from", "rfrom", "tfrom", "end")}, ensure_ascii=False))
            ok([x for x in L if x.startswith("v999/")] == ["v999/three.min.js"] and [x for x in L if not x.startswith("v999/")] in ([], [TAG0 + "/index.html"]),
               "⑨ 새 서비스 워커는 미러에 한 번만 물음(지문 틀림 → 꺼짐 · 느린 index 는 미러에 안 물음) · 옛 쪽은 자기 태그로 많아야 한 번 · %s" % L[:6])
            await cx.close()

            # ⑩ 미러 all404(태그 없음) → 미러 요청 한 번 · 깃허브로 설치
            gh(); mir(); cx, pg = await fresh(); await ready(pg, "⑩")
            gh(_new=NEW, **{"three.min.js": {"hdr": 3}, "index.html": {"bps": 200000}}); mir(_new=NEW, all404=1)
            d, tc, ta, o = await upgrade(pg, 50)
            L = served(CB)
            ok(ta is not None and d.get("from") is None and str(d.get("end")).endswith(NEW["mark"]), "⑩ 미러 404 → 깃허브로 설치 끝 (%.1f초 · X-HY-From %s · 깃허브 index %d번)" % (ta or -1, d.get("from"), served(CA).count("index.html")))
            ok(len([x for x in L if x.startswith("v999/")]) == 1 and [x for x in L if not x.startswith("v999/")] in ([], [TAG0 + "/index.html"]),
               "⑩ 새 서비스 워커의 미러 요청은 한 번뿐 · 옛 쪽은 자기 태그로 많아야 한 번 · %s" % L[:6])
            await cx.close()

            # ⑪ 서비스 워커 있음 · 캐시만 지움 · 깃허브 index 800KB 에서 끊김 (index.html 이 1.7MB 라서) · 미러 정상 → 미러 화면으로 켜짐
            gh(); mir(); cx, pg = await fresh(); await ready(pg, "⑪")
            await pg.evaluate("async()=>{ for(const k of await caches.keys()) await caches.delete(k); }")
            gh(**{"index.html": {"stall": 800000}}); mir()
            t0 = time.time()
            await pg.goto(U, wait_until="commit")
            s, t = await until(pg, lambda s: s["booted"] and not s["ld"], 15)
            t = (time.time() - t0) if t is not None else None
            L = served(CB)
            ok(t is not None and t < 15, "⑪ 캐시 지움 + 깃허브 index 끊김 → 15초 안에 켜짐 (화면 열기부터 %.1f초 · 미러가 없으면 끊긴 채 멈춤)" % (t or -1))
            ok(bool(s) and s.get("ct") == "text/html", "⑪ document.contentType = text/html (미러는 text/plain 으로 줘도) · %s" % (s and s.get("ct")))
            ok((TAG0 + "/index.html") in L, "⑪ 미러 로그에 %s/index.html · %s" % (TAG0, L[:6]))
            await asyncio.sleep(0.5)
            d = await pg.evaluate(DETAIL, OLD)
            ok(d.get("from") == "mirror" and d.get("rfrom") == "mirror" and d.get("len") == IXLEN, "⑪ 저장본 다시 생김(index.html·「./」 = 미러 것) %s" % json.dumps({k: d.get(k) for k in ("from", "rfrom", "len")}, ensure_ascii=False))
            await cx.close()

            # ⑫ HASH_FOR≠VERSION (지문 도구 깜빡) → 깃허브가 느려도 미러 0번
            gh(); mir(); cx, pg = await fresh(); await ready(pg, "⑫")
            gh(_new=NEW, _hashfor="hyeng-v1", **{"three.min.js": {"hdr": 3}, "index.html": {"bps": 200000}}); mir(_new=NEW)
            d, tc, ta, o = await upgrade(pg, 60)
            L = served(CB)
            ok(ta is not None and d.get("from") is None and str(d.get("end")).endswith(NEW["mark"]), "⑫ 깃허브로만 설치 끝 (%.1f초 · X-HY-From %s · 깃허브 index %d번)" % (ta or -1, d.get("from"), served(CA).count("index.html")))
            ok([x for x in L if x.startswith("v999/")] == [] and [x for x in L if not x.startswith("v999/")] in ([], [TAG0 + "/index.html"]),
               "⑫ HASH_FOR≠VERSION → 새 서비스 워커의 미러 요청 0번 (옛 쪽은 자기 태그로 많아야 한 번) · %s" % L[:6])
            await cx.close()
            await br.close()
            ok(not [u for u in outside if "jsdelivr.net/gh/" in u], "바깥(진짜 jsDelivr 미러 /gh/) 요청 0 · 바깥 주소 요청 %d개(죽은 프록시에서 막힘) %s" % (len(outside), sorted(set(u.split('/')[2] for u in outside if '//' in u))[:6]))
    finally:
        sa.kill(); sb.kill()
        try: os.remove(css)
        except Exception: pass
    print("\n결과:", "모두 통과" if not bad else "실패 %d개" % len(bad))
    print("ALL OK" if not bad else "BAD %d" % len(bad))
    sys.exit(1 if bad else 0)

asyncio.run(main())
