# 느린 와이파이 흉내 서버 — 저장소를 localhost 로 (서비스 워커도 진짜로 돎)
#   python3 slowsrv.py <저장소> <포트> <ctl.json> [가짜 three.min.js] [--mirror]
# ctl.json {"<경로>": {"hdr":초, "bps":초당바이트, "stall":바이트, "hang":1}, "_new": {"ver":"hyeng-v999","mark":"<!--x-->"},
#           "_mirror": "http://127.0.0.1:<미러 포트>/gh/x/y@", "_hashfor": "hyeng-v1"}
#   _new = 새 버전 흉내: sw.js 의 VERSION·HASH_FOR·TAG 를 바꾸고 index.html 끝에 표시를 붙임(그 지문으로 HASH 고침)
#   (v753) _mirror = sw.js 의 MIRROR 줄을 늘 이 값으로 바꿈 (없으면 "" = 미러 안 씀) → 시험에서 진짜 jsDelivr 로 나가는 일 0
#          _hashfor = HASH_FOR 를 이 값으로 (지문 도구를 깜빡한 배포 흉내 → 미러 안 씀)
# (v753) --mirror = 두 번째 서버(jsDelivr 흉내): /gh/<아무거나>@<태그>/<경로> 를 저장소 파일로 줌 · Access-Control-Allow-Origin:* 늘 붙임 ·
#          .html 은 text/plain(jsDelivr 처럼) · 캐시 no-cache(요청이 늘 로그에 남게) · 로그 줄 = "<태그>/<경로>"
#   미러 ctl: {"bad":1}(내용 끝에 <!--bad--> → 지문 틀림) · {"all404":1}(태그 없음) · "<경로>": hdr/bps/stall/hang 그대로 · "_new" 는 깃허브 서버와 같은 표시
#            (0-1c: 단 「_new 의 태그(v999)」로 물을 때만 — 옛 태그로 물으면 옛 내용 = 옛 서비스 워커가 뒤에서 자기 태그로 받는 것)
import http.server, socketserver, os, sys, time, json, re, hashlib, urllib.parse
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
MIR = "--mirror" in sys.argv[1:]
SITE = ARGS[0]; PORT = int(ARGS[1]); CTL = ARGS[2]; FAKE = ARGS[3] if len(ARGS) > 3 else ""; LOG = CTL + ".log"
JSD = "https://cdn.jsdelivr.net/gh/"      # 진짜 미러 — 시험이 주는 sw.js 에 이 글자가 남으면 sw.js 를 안 줌(500)


def tagof(ver):
    m = re.match(r"hyeng-(v\d+)$", ver or "")
    return m.group(1) if m else (ver or "")


def logw(line):
    try: open(LOG, "a").write(line + "\n")
    except Exception: pass


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=SITE, **k)
    def log_message(s, *a): pass

    def cors(s):
        if MIR: s.send_header("Access-Control-Allow-Origin", "*")

    def bare(s, code):
        s.send_response(code); s.cors(); s.send_header("Content-Length", "0"); s.end_headers()

    def do_OPTIONS(s):
        s.send_response(204); s.cors(); s.send_header("Access-Control-Allow-Methods", "GET")
        s.send_header("Access-Control-Allow-Headers", "*"); s.send_header("Content-Length", "0"); s.end_headers()

    def do_GET(s):
        raw = urllib.parse.unquote(s.path.split("?")[0].lstrip("/"))
        try: C = json.load(open(CTL))
        except Exception: C = {}
        N = C.get("_new"); tag = None
        if MIR:
            m = re.match(r"gh/(.+?)@([^/]+)/(.+)$", raw)      # gh/<아무거나>@<태그>/<저장소 안 경로>
            logw((m.group(2) + "/" + m.group(3)) if m else ("?" + raw))
            if not m or C.get("all404"): return s.bare(404)
            p = m.group(3); tag = m.group(2)
        else:
            p = raw or "index.html"
            logw(p)
        if ".." in p.split("/"): return s.bare(404)
        c = C.get(p, {})
        f = os.path.join(SITE, p)
        if c.get("hdr"): time.sleep(c["hdr"])
        if c.get("hang"): time.sleep(600); return
        if p == "three.min.js" and FAKE: f = FAKE
        if p.startswith("lib/") and FAKE: b = b"/* fake lib */"
        elif not os.path.isfile(f): return s.bare(404)
        else: b = open(f, "rb").read()
        if N and p == "index.html" and (not MIR or tag == tagof(N["ver"])): b = b + N["mark"].encode()   # (0-1c) 미러는 새 태그(v999)로 물을 때만 — 진짜 jsDelivr 처럼 옛 태그는 옛 내용
        if p == "sw.js":
            t = b.decode()
            t = re.sub(r'const MIRROR = "[^"]*";', lambda _: "const MIRROR = " + json.dumps(C.get("_mirror", "")) + ";", t)
            if N:
                ix = open(os.path.join(SITE, "index.html"), "rb").read() + N["mark"].encode(); h = hashlib.sha256(ix).hexdigest()[:16]
                t = re.sub(r'const VERSION = "[^"]+"', 'const VERSION = "' + N["ver"] + '"', t); t = re.sub(r'const HASH_FOR = "[^"]+"', 'const HASH_FOR = "' + N["ver"] + '"', t)
                t = re.sub(r'const TAG = "[^"]*"', 'const TAG = "' + tagof(N["ver"]) + '"', t)
                t = re.sub(r'"index.html":"[0-9a-f]+"', '"index.html":"' + h + '"', t)
            if C.get("_hashfor"): t = re.sub(r'const HASH_FOR = "[^"]+"', 'const HASH_FOR = "' + C["_hashfor"] + '"', t)
            if JSD in t and not MIR:      # MIRROR 줄 모양이 바뀌어 못 바꿈 → 진짜 jsDelivr 로 나갈 수 있으니 아예 안 줌
                logw("500:sw.js"); return s.bare(500)
            b = t.encode()
        if MIR and C.get("bad"): b = b + b"<!--bad-->"
        et = '"' + hashlib.sha1(b).hexdigest()[:16] + '"'
        if s.headers.get("If-None-Match") == et:
            logw("304:" + p)
            s.send_response(304); s.cors(); s.send_header("ETag", et); s.end_headers(); return
        s.send_response(200); s.cors(); s.send_header("ETag", et)
        ct = ("text/plain" if MIR else "text/html") if f.endswith(".html") else "application/javascript" if f.endswith(".js") else "application/json" if f.endswith(".json") \
            else "text/css" if f.endswith(".css") else "image/webp" if f.endswith(".webp") else "image/png" if f.endswith(".png") else "application/octet-stream"
        s.send_header("Content-Type", ct + ("; charset=utf-8" if "text" in ct or "javascript" in ct or "json" in ct else ""))
        s.send_header("Content-Length", str(len(b))); s.send_header("Cache-Control", "no-cache" if (MIR or p in ("sw.js",)) else "max-age=600"); s.end_headers()
        bps = c.get("bps"); stall = c.get("stall")
        try:
            if not bps and stall is None: s.wfile.write(b); return
            i = 0; ch = 8192
            while i < len(b):
                if stall is not None and i >= stall: time.sleep(600); return
                s.wfile.write(b[i:i + ch]); s.wfile.flush(); i += ch
                if bps: time.sleep(ch / bps)
        except Exception: pass


class T(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
T(("127.0.0.1", PORT), H).serve_forever()
