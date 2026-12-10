"""안 쓰는 CSS 규칙 후보 (읽기만) — index.html <style> 안 규칙 중, 선택자에 든 클래스·아이디가 스타일 밖(HTML·JS·다른 js 파일·시험)에 한 번도 안 나오는 것"""
import re, os, glob, json
R = "/home/user/HY-ENG"; t = open(R + "/index.html", encoding="utf-8").read()
styles = [(m.start(1), m.group(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", t, re.S)]
outside = t
for st, s in styles: outside = outside.replace(s, " ")
for f in glob.glob(R + "/*.js") + glob.glob(R + "/tools/tests/*.py"):
    if f.endswith("three.min.js"): continue
    outside += open(f, encoding="utf-8", errors="replace").read()
words = set(re.findall(r"[A-Za-z_][\w-]*", outside))
dead = []; tot = 0
for st, s in styles:
    s2 = re.sub(r"/\*.*?\*/", lambda m: " " * len(m.group(0)), s, flags=re.S)
    for m in re.finditer(r"([^{}@]+)\{([^{}]*)\}", s2):
        sel = m.group(1).strip()
        if not sel or sel.startswith(("from", "to")) or re.match(r"^[\d.%, ]+$", sel): continue
        parts = [p.strip() for p in sel.split(",")]
        def alive(p):
            toks = re.findall(r"[.#]([A-Za-z_][\w-]*)", p)
            return (not toks) or all(x in words for x in toks)
        if not any(alive(p) for p in parts):
            b = len(m.group(0).encode()); tot += b; dead.append((t.count("\n", 0, st + m.start()) + 1, b, sel[:90]))
print(len(dead), "규칙 ·", tot, "B")
dead.sort(key=lambda x: -x[1])
for d in dead[:40]: print(d)
json.dump(dead, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "css_scan.json"), "w"), ensure_ascii=False, indent=0)
