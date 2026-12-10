"""안 쓰는 이름 후보 찾기 (읽기만 · 빠른 판) — index.html · proto/house.html 0칸에 선언된 함수·상수 중
   모든 소스(html·js·tools/tests·server·tools/*.py)에서 그 낱말이 한 번(선언)만 나오는 것. 문자열 안('이름' · .이름 · data-이름)도 낱말로 셈."""
import re, os, glob, json
from collections import Counter
R = "/home/user/HY-ENG"
SRC = [R + "/index.html", R + "/proto/house.html"]
ALL = set(SRC + glob.glob(R + "/*.js") + glob.glob(R + "/*.html") + glob.glob(R + "/proto/*.js") + glob.glob(R + "/tools/tests/*.py") + glob.glob(R + "/tools/tests/*.js") + [R + "/server/Code.gs"] + glob.glob(R + "/tools/*.py"))
ALL.discard(R + "/three.min.js")
tok = re.compile(r"[A-Za-z_$][\w$]*")
C = Counter(); where = {}
for f in ALL:
    s = open(f, encoding="utf-8", errors="replace").read()
    c = Counter(tok.findall(s)); C.update(c)
    for k in c: where.setdefault(k, []).append(os.path.relpath(f, R))
decl = re.compile(r"^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=", re.M)
out = []
for f in SRC:
    t = open(f, encoding="utf-8").read(); ms = list(decl.finditer(t))
    for i, m in enumerate(ms):
        nm = m.group(1) or m.group(2)
        if len(nm) < 3 or C[nm] > 1: continue
        ln = t.count("\n", 0, m.start()) + 1; end = ms[i + 1].start() if i + 1 < len(ms) else len(t)
        out.append({"file": os.path.relpath(f, R), "line": ln, "name": nm, "lines": t.count("\n", m.start(), end), "bytes": len(t[m.start():end].encode()), "head": t[m.start():m.start() + 140].split("\n")[0]})
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "dead_scan.json"), "w"), ensure_ascii=False, indent=1)
for o in out: print("%s:%d %s %d줄 %dB  %s" % (o["file"], o["line"], o["name"], o["lines"], o["bytes"], o["head"][:100]))
print(len(out), "후보 ·", sum(o["bytes"] for o in out), "B")
