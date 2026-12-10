import re, os, sys
R = "/home/user/HY-ENG"
sw = open(R + "/sw.js", encoding="utf-8").read()
ents = re.findall(r'"\./([^"]+)"', sw[sw.index("const CORE"):sw.index("const fresh")])
srcs = {}
for f in ["index.html", "acct.js", "acct-sync.js", "chat.js", "guard.js", "emoji-dom.js", "versus.html", "rpg.html", "err.html"] + ["proto/" + x for x in os.listdir(R + "/proto")]:
    try: srcs[f] = open(R + "/" + f, encoding="utf-8").read()
    except Exception as e: pass
out = []
for e in ents:
    base = os.path.basename(e)
    stem = os.path.splitext(base)[0]
    hits = [f for f, t in srcs.items() if base in t or stem in t and len(stem) > 5]
    ex = os.path.exists(R + "/" + e)
    sz = os.path.getsize(R + "/" + e) if ex else 0
    out.append((e, ex, sz, hits))
for e, ex, sz, hits in out:
    if not hits or not ex:
        print("NOREF" if not hits else "", "MISSING" if not ex else "", e, sz, hits)
print("total entries", len(out))
