"""안 쓰는 메서드 후보 (읽기만) — 객체 안 「  이름(…){」 · 「이름:function」 · 「이름:(…)=>」 선언 중 낱말이 모든 소스에서 한 번만"""
import re, os, glob, json
from collections import Counter
R = "/home/user/HY-ENG"
ALL = set([R + "/index.html", R + "/proto/house.html"] + glob.glob(R + "/*.js") + glob.glob(R + "/*.html") + glob.glob(R + "/proto/*.js") + glob.glob(R + "/tools/tests/*.py") + glob.glob(R + "/tools/tests/*.js") + [R + "/server/Code.gs"] + glob.glob(R + "/tools/*.py"))
ALL.discard(R + "/three.min.js")
tok = re.compile(r"[A-Za-z_$][\w$]*"); C = Counter()
for f in ALL: C.update(tok.findall(open(f, encoding="utf-8", errors="replace").read()))
SKIP = set("if for while switch catch function return constructor get set then".split())
pat = re.compile(r"(?:^|[{,]\s*)([A-Za-z_$][\w$]{2,})\s*(?:\(([^()]*)\)\s*\{|:\s*(?:async\s*)?function\b|:\s*\(?[\w$,\s]*\)?\s*=>)", re.M)
out = []
for f in [R + "/index.html", R + "/proto/house.html"] + glob.glob(R + "/proto/*.js") + [R + "/acct.js", R + "/acct-sync.js", R + "/chat.js", R + "/guard.js"]:
    t = open(f, encoding="utf-8").read()
    for m in pat.finditer(t):
        nm = m.group(1)
        if nm in SKIP or C[nm] > 1: continue
        ln = t.count("\n", 0, m.start()) + 1
        line = t.split("\n")[ln - 1]
        out.append({"file": os.path.relpath(f, R), "line": ln, "name": nm, "head": line.strip()[:120]})
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "dead_methods.json"), "w"), ensure_ascii=False, indent=1)
for o in out: print("%s:%d %s | %s" % (o["file"], o["line"], o["name"], o["head"][:100]))
print(len(out))
