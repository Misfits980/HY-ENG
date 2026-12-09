# 느린 와이파이 흉내 서버 — 저장소를 localhost 로 (서비스 워커도 진짜로 돎)
# ctl.json {"<경로>": {"hdr":초, "bps":초당바이트, "stall":바이트, "hang":1}, "_new": {"ver":"hyeng-v999","mark":"<!--x-->"}}
#   _new = 새 버전 흉내: sw.js 의 VERSION·HASH_FOR 를 바꾸고 index.html 끝에 표시를 붙임(그 지문으로 HASH 고침)
import http.server, socketserver, os, sys, time, json, re, hashlib
SITE=sys.argv[1]; PORT=int(sys.argv[2]); CTL=sys.argv[3]; FAKE=sys.argv[4] if len(sys.argv)>4 else ""; LOG=CTL+".log"
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=SITE, **k)
    def log_message(s,*a): pass
    def do_GET(s):
        p=s.path.split("?")[0].lstrip("/") or "index.html"
        try: C=json.load(open(CTL))
        except Exception: C={}
        c=C.get(p, {}); N=C.get("_new")
        try: open(LOG,"a").write(p+"\n")
        except Exception: pass
        f=os.path.join(SITE,p)
        if c.get("hdr"): time.sleep(c["hdr"])
        if c.get("hang"): time.sleep(600); return
        if p=="three.min.js" and FAKE: f=FAKE
        if p.startswith("lib/") and FAKE: b=b"/* fake lib */"
        elif not os.path.isfile(f): s.send_response(404); s.end_headers(); return
        else: b=open(f,"rb").read()
        if N and p=="index.html": b=b+N["mark"].encode()
        if N and p=="sw.js":
            ix=open(os.path.join(SITE,"index.html"),"rb").read()+N["mark"].encode(); h=hashlib.sha256(ix).hexdigest()[:16]
            t=b.decode(); t=re.sub(r'const VERSION = "[^"]+"', 'const VERSION = "'+N["ver"]+'"', t); t=re.sub(r'const HASH_FOR = "[^"]+"', 'const HASH_FOR = "'+N["ver"]+'"', t)
            t=re.sub(r'"index.html":"[0-9a-f]+"', '"index.html":"'+h+'"', t); b=t.encode()
        et='"'+hashlib.sha1(b).hexdigest()[:16]+'"'
        if s.headers.get("If-None-Match")==et:
            try: open(LOG,"a").write("304:"+p+"\n")
            except Exception: pass
            s.send_response(304); s.send_header("ETag", et); s.end_headers(); return
        s.send_response(200); s.send_header("ETag", et)
        ct="text/html" if f.endswith(".html") else "application/javascript" if f.endswith(".js") else "application/json" if f.endswith(".json") else "image/webp" if f.endswith(".webp") else "image/png" if f.endswith(".png") else "application/octet-stream"
        s.send_header("Content-Type", ct+("; charset=utf-8" if "text" in ct or "javascript" in ct or "json" in ct else ""))
        s.send_header("Content-Length", str(len(b))); s.send_header("Cache-Control","no-cache" if p in ("sw.js",) else "max-age=600"); s.end_headers()
        bps=c.get("bps"); stall=c.get("stall")
        try:
            if not bps and stall is None: s.wfile.write(b); return
            i=0; ch=8192
            while i<len(b):
                if stall is not None and i>=stall: time.sleep(600); return
                s.wfile.write(b[i:i+ch]); s.wfile.flush(); i+=ch
                if bps: time.sleep(ch/bps)
        except Exception: pass
class T(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
T(("127.0.0.1",PORT),H).serve_forever()
