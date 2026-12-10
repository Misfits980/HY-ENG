#!/usr/bin/env python3
"""(v753) 0-2 index.html 나누기 도구 — 코드 덩어리를 js/<묶음>.js 로, 그 묶음만 쓰는 CSS 규칙을 css/<묶음>.css 로 옮긴다.

  python3 tools/split753.py                 → 미리 보기(아무것도 안 고침): 묶음마다 찾은 덩어리 줄 · 크기 · 옮길 CSS 규칙 · 다 옮기면 index.html 크기
  python3 tools/split753.py --apply admin   → 그 묶음을 진짜로 옮김 (여러 개: --apply admin,paper)
  python3 tools/split753.py --root=DIR      → 다른 폴더(시험용 복사본)에서
  끝나면 꼭: python3 tools/swhash.py  (MODH → sw.js HASH 차례로 고침) · python3 tools/modcheck.py

줄 번호 대신 이름표로 찾는다 — 다른 단계 계획이 줄 번호를 쓰고, 줄은 계속 밀리므로.
  덩어리 = {"start": 줄 첫머리 글(유일해야 함), "until": 다음 문장 첫머리 글(이 앞까지 · 없으면 start 문장 하나)}
  start 바로 위에 붙은 주석 줄(빈 줄 없이)도 같이 옮긴다. until 바로 위 주석은 until 몫이라 남긴다.
  "stub": 덩어리를 뺀 자리에 남길 대역(var 로) — 「var X = HYMOD.stub("묶음","X",{바로 읽는 값},["받고 다시 부를 메서드"])」 꼴.
    대역에 나온 이름(var X)은 옮긴 파일에서 const/let → var 로 바꿈(var 는 다른 스크립트에서 다시 선언해도 오류가 안 남).
옮긴 파일: 첫 줄 "use strict" · 나중 받기(lazy) 묶음은 끝에 HYMOD.ran("묶음") (다 돌았다는 표시 — 중간에 오류가 나면 안 불림 → 카드).
CSS = 그 묶음 JS 에만 나오는 class/id 로 된 규칙만(쉼표로 나뉜 선택자 하나하나가 그 묶음 이름을 하나는 가져야 함).
  첫 화면 코드(index.html 의 나머지 · 같이 받는 스크립트) · 다른 묶음에도 나오는 이름 · "ab"+x 처럼 만들어 붙이는 이름의 앞부분과 맞는 이름은 안 옮김.
  :not(…) 안 이름은 안 셈 · :is/:where 가 있으면 안 옮김. @media 안 규칙은 같은 @media 로 감쌈.
같은 도구를 다시 돌려도 결과가 같음(이미 옮긴 덩어리는 옮긴 파일에서 찾아 건너뜀 · CSS 도 더 옮길 것이 없음).
index.html 의 /* MODS:start */ … /* MODS:end */ (HY_MODS = 나중 받기 묶음 표)도 이 도구가 씀."""
import os, re, sys, json, gzip, subprocess, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jsscan

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

# ── 묶음 표 ──────────────────────────────────────────────────────────────
# load: "lazy" = 필요할 때 HYMOD.need 로 받음(HY_MODS 에 들어감) · "with" = index.html 이 <script src> 로 같이 받음(HY_MODS 에 안 들어감)
# 아래 덩어리 이름표는 계획(stages/P0a.json 0-2b~0-2d)을 v753 가지에서 찾아 맞춘 초안이다. 「stub」은 각 단계 담당이 채움.
GROUPS = {
    "words": {"load": "with", "js": "js/words.js", "css": None,
              "tail": "try{ HY_BOOT.mark('words'); }catch(e){}",
              "blocks": [
                  {"start": "const WORD_BANK = [", "until": "const CONFUSION_GROUPS = ["},
                  {"start": "const COURSE = {", "until": "const EmojiFix = (function(){"},
                  {"start": "const DEX_BASE = WORD_BANK.filter", "until": "const Dex = (function(){"},
              ]},
    "gramui": {"load": "lazy", "js": "js/gramui.js", "css": "css/gramui.css", "deps": [],
               "blocks": [
                   {"start": "const GramUI = {"},
                   {"start": "const LifeUI = {"},
               ]},
    "paper": {"load": "lazy", "js": "js/paper.js", "css": "css/paper.css", "deps": [],
              "blocks": [
                  {"start": "const Paper = {", "until": "const HyExam = {"},
              ]},
    "cls": {"load": "lazy", "js": "js/class.js", "css": "css/class.css", "deps": [],
            "blocks": [
                {"start": "const BossLive = {", "until": "try{ let _kt=0;"},
            ]},
    "admin": {"load": "lazy", "js": "js/admin.js", "css": "css/admin.css", "deps": ["cls", "paper"],
              "blocks": [
                  {"start": "const HyVc = {", "until": "const HyDay = {"},
                  {"start": "const RosterMiss = {", "until": "const HyHW = {"},
                  {"start": "const Admin = (function(){"},
              ]},
}
ORDER = ["words", "gramui", "paper", "cls", "admin"]


class Bad(Exception):
    pass


def rd(p):
    return open(p, encoding="utf-8").read()


def wr(p, s):
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    open(p, "w", encoding="utf-8", newline="\n").write(s)


def gz(s):
    return len(gzip.compress(s.encode("utf-8"), 9))


def syntax_ok(code):
    r = subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=code, capture_output=True, text=True)
    return r.returncode == 0, (r.stderr.strip().split("\n") or [""])[-1][:200]


# ── 덩어리 찾기 ──────────────────────────────────────────────────────────
def line_start(s, p):
    return s.rfind("\n", 0, p) + 1


def find_marker(html, K, marker):
    """줄 첫머리(빈칸 뒤)가 marker 로 시작하고 그 자리가 스크립트 코드인 곳 — 꼭 하나"""
    hits = []
    for m in re.finditer(r"(?m)^[ \t]*" + re.escape(marker), html):
        p = m.end() - len(marker)
        if K[p] == 0 and any(a <= p < b for a, b in SCRIPTS):
            hits.append(p)
    return hits


def lead_start(html, K, p):
    """p 줄 바로 위의 주석 줄들(빈 줄 없이 붙은 것)까지"""
    s = line_start(html, p)
    while s > 0:
        a = line_start(html, s - 1)
        ln = html[a:s - 1]
        if not ln.strip():
            break
        if all(K[a + i] == 1 or ch.isspace() for i, ch in enumerate(ln)):
            s = a; continue
        break
    return s


def block_span(html, K, b):
    hits = find_marker(html, K, b["start"])
    if not hits:
        return None
    if len(hits) > 1:
        raise Bad("이름표가 여러 곳: %r (%d곳)" % (b["start"], len(hits)))
    p = hits[0]
    a = lead_start(html, K, p) if b.get("lead", True) else line_start(html, p)
    if b.get("until"):
        u = find_marker(html, K, b["until"])
        if len(u) != 1:
            raise Bad("until 이름표 %r 가 %d곳" % (b["until"], len(u)))
        u = u[0]
        if u <= p:
            raise Bad("until %r 이 start 보다 앞" % b["until"])
        q = u - 1
        while q > p and (html[q].isspace() or K[q] == 1):
            q -= 1
        e = jsscan.line_end(html, K, q + 1)
    else:
        e = jsscan.stmt_end(html, K, p)
        e = jsscan.line_end(html, K, e)
    return a, e


# ── CSS ──────────────────────────────────────────────────────────────────
def css_rules(s, off=0):
    """[(sel, a, b, media, (ma, mb))] — a,b = 규칙 글 자리(원래 글 기준) · @media/@supports 안은 media 에 머리글"""
    out = []

    def parse(lo, hi, media, mspan):
        j = lo
        while j < hi:
            if s.startswith("/*", j):
                k = s.find("*/", j + 2); j = (k + 2) if k >= 0 else hi; continue
            if s[j].isspace():
                j += 1; continue
            k = s.find("{", j)
            if k < 0 or k >= hi:
                break
            sel = re.sub(r"/\*.*?\*/", "", s[j:k], flags=re.S).strip()
            d = 1; q = k + 1
            while q < hi and d:
                if s.startswith("/*", q):
                    z = s.find("*/", q + 2); q = (z + 2) if z >= 0 else hi; continue
                c = s[q]
                if c == "{": d += 1
                elif c == "}": d -= 1
                q += 1
            if sel.startswith("@media") or sel.startswith("@supports"):
                parse(k + 1, q - 1, sel, (off + j, off + q))
            else:
                out.append((sel, off + j, off + q, media, mspan))
            j = q
    parse(0, len(s), None, None)
    return out


def split_sel(sel):
    """쉼표로 나눔(괄호 안 쉼표는 그대로)"""
    out, d, cur = [], 0, ""
    for ch in sel:
        if ch == "(":
            d += 1
        elif ch == ")":
            d -= 1
        if ch == "," and d == 0:
            out.append(cur.strip()); cur = ""
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


def sel_toks(part):
    if re.search(r":(is|where|matches|-webkit-any)\(", part):
        return None
    p = part
    while True:
        p2 = re.sub(r":not\([^()]*\)", "", p)
        if p2 == p:
            break
        p = p2
    return set(re.findall(r"[.#]([A-Za-z_][\w-]*)", p))


WORD = re.compile(r"[A-Za-z_][\w-]*")


def dyn_prefixes(text):
    """"ab"+x · `ab${x}` · 'ab-'+x 처럼 이어 붙여 만드는 이름의 앞부분"""
    P = set(re.findall(r"([A-Za-z_][\w-]*)[\"']\s*\+", text))
    P |= set(re.findall(r"([A-Za-z_][\w-]*)\$\{", text))
    return {p for p in P if len(p) >= 2}


# ── 한 번 돌리기 ─────────────────────────────────────────────────────────
SCRIPTS = []


def page_scripts(html):
    """index.html 이 <script src> 로 받는 우리 파일(three·lib 빼고)"""
    out = []
    for m in re.finditer(r"<script[^>]*\bsrc=[\"']([^\"']+)[\"']", html):
        f = m.group(1)
        if f.startswith("http") or f.startswith("lib/") or f == "three.min.js":
            continue
        out.append(f)
    return out


def run(root, names, write):
    global SCRIPTS
    ix = os.path.join(root, "index.html")
    html0 = html = rd(ix)
    rep = {"groups": {}, "before": (len(html.encode()), gz(html))}
    files = {}
    stubs_all = {}
    for g in names:
        if g not in GROUPS:
            raise Bad("모르는 묶음: " + g)
    # 줄 번호 보고는 처음 글 기준 (묶음마다 앞 묶음을 빼고 다시 찾으므로 그대로 세면 밀림)
    SCRIPTS = jsscan.scripts(html0)
    K0 = jsscan.html_kinds(html0)
    lines0 = {}
    for g in names:
        L = []
        for b in GROUPS[g]["blocks"]:
            sp = block_span(html0, K0, b)
            if sp:
                L.append((html0.count("\n", 0, sp[0]) + 1, html0.count("\n", 0, sp[1])))
        lines0[g] = sorted(L)
    # 1) 코드 덩어리
    for g in names:
        G = GROUPS[g]
        jsf = os.path.join(root, G["js"])
        old = files.get(G["js"]) if G["js"] in files else (rd(jsf) if os.path.isfile(jsf) else "")
        SCRIPTS = jsscan.scripts(html)
        K = jsscan.html_kinds(html)
        spans, skipped = [], []
        for b in G["blocks"]:
            sp = block_span(html, K, b)
            if sp is None:
                if old and b["start"] in old:
                    skipped.append(b["start"]); continue
                raise Bad("[%s] 이름표를 못 찾음: %r" % (g, b["start"]))
            spans.append((sp[0], sp[1], b))
        spans.sort(key=lambda x: x[0])
        for i in range(1, len(spans)):
            if spans[i][0] < spans[i - 1][1]:
                raise Bad("[%s] 덩어리가 겹침: %r · %r" % (g, spans[i - 1][2]["start"], spans[i][2]["start"]))
        texts = []
        for a, e, b in spans:
            t = html[a:e]
            ok, why = syntax_ok(t)
            if not ok:
                raise Bad("[%s] 덩어리 문법 오류 %r: %s" % (g, b["start"], why))
            texts.append(t)
        stubnames = set()
        for a, e, b in spans:
            for m in re.finditer(r"\bvar\s+([A-Za-z_$][\w$]*)\s*=", b.get("stub") or ""):
                stubnames.add(m.group(1))
        stubs_all[g] = stubnames
        lines = lines0[g]
        for a, e, b in reversed(spans):
            st = b.get("stub") or ""
            if st and not st.endswith("\n"):
                st += "\n"
            html = html[:a] + st + html[e:]
        body = "".join(texts)
        body = to_var(body, stubnames)
        if texts:
            if old:
                tail_re = re.compile(r"\n(try\{ HYMOD\.ran\(\"%s\"\); \}catch\(e\)\{\}|%s)\n?$" % (re.escape(g), re.escape(G.get("tail") or "@@")))
                m = tail_re.search(old)
                cut = m.start() + 1 if m else len(old)
                new = old[:cut] + body + old[cut:]
            else:
                head = ('"use strict";\n/* (v753) 📦 ' + g + " — tools/split753.py 가 index.html 에서 옮김 (" +
                        ("필요할 때 HYMOD.need('" + g + "') 로 받음" if G["load"] == "lazy" else "index.html 이 같이 받음") +
                        ") · 이제부터는 이 파일을 고침 */\n")
                tail = ('try{ HYMOD.ran("' + g + '"); }catch(e){}\n') if G["load"] == "lazy" else ((G.get("tail") or "") + "\n")
                new = head + body + tail
            files[G["js"]] = new
        rep["groups"][g] = {"blocks": lines, "skipped": skipped, "js_bytes": len(body.encode()), "stubs": sorted(stubnames)}
    # 2) CSS
    lazy_js = {}
    for g, G in GROUPS.items():
        if G["load"] != "lazy":
            continue
        t = files.get(G["js"])
        if t is None and os.path.isfile(os.path.join(root, G["js"])):
            t = rd(os.path.join(root, G["js"]))
        if t is not None:
            lazy_js[g] = t
    css_moves = {}
    for g in names:
        G = GROUPS[g]
        if not G.get("css") or g not in lazy_js:
            continue
        # 첫 화면 쪽 글 = index.html(<style> 속 빼고) + 같이 받는 스크립트 + 같이 받는 묶음
        st = [(m.start(1), m.end(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", html, re.S)]
        outside, p = [], 0
        for a, b in st:
            outside.append(html[p:a]); p = b
        outside.append(html[p:])
        core = "".join(outside)
        for f in page_scripts(html):
            fp = os.path.join(root, f)
            if f in files:
                core += files[f]
            elif os.path.isfile(fp):
                core += rd(fp)
        for g2, G2 in GROUPS.items():
            if G2["load"] == "with" and G2["js"] in files:
                core += files[G2["js"]]
        coretok = set(WORD.findall(core))
        dyn = dyn_prefixes(core)
        mytok = set(WORD.findall(lazy_js[g]))
        others = set()
        for g2, t2 in lazy_js.items():
            if g2 != g:
                others |= set(WORD.findall(t2))
        own = {x for x in mytok if x not in coretok and x not in others and not any(x != d and x.startswith(d) for d in dyn)}
        moved = []
        rules = []
        for sa, sb in st:
            rules += css_rules(html[sa:sb], sa)
        for sel, a, b, media, mspan in rules:
            parts = split_sel(sel)
            if not parts:
                continue
            okall = True
            for part in parts:
                T = sel_toks(part)
                if not T or not (T & own):
                    okall = False; break
            if okall:
                moved.append((a, b, media, mspan, sel))
        css_moves[g] = moved
    # CSS 를 index.html 에서 빼고 파일로
    allm = sorted([(a, b, g, media, mspan) for g, L in css_moves.items() for a, b, media, mspan, sel in L], key=lambda x: -x[0])
    out_css = {g: [] for g in css_moves}
    for a, b, g, media, mspan in allm:
        out_css[g].append((a, html[a:b], media))
        e = b
        # 그 줄이 비면 줄째
        ls = line_start(html, a); le = html.find("\n", b)
        if not html[ls:a].strip() and (le < 0 or not html[b:le].strip()):
            a, e = ls, (le + 1 if le >= 0 else len(html))
        html = html[:a] + html[e:]
    # 빈 @media 정리
    for _ in range(3):
        html2 = re.sub(r"(?m)^[ \t]*@(media|supports)[^{}\n]*\{\s*\}[ \t]*\n?", "", html)
        if html2 == html:
            break
        html = html2
    for g, L in out_css.items():
        if not L:
            continue
        L.sort(key=lambda x: x[0])
        txt, cur = [], None
        for a, t, media in L:
            if media != cur:
                if cur:
                    txt.append("}\n")
                if media:
                    txt.append(media + " {\n")
                cur = media
            txt.append(("  " if media else "") + t.strip() + "\n")
        if cur:
            txt.append("}\n")
        body = "".join(txt)
        cf = GROUPS[g]["css"]
        cp = os.path.join(root, cf)
        old = files.get(cf) if cf in files else (rd(cp) if os.path.isfile(cp) else "")
        files[cf] = (old or "/* (v753) 📦 " + g + " 모양 — tools/split753.py 가 index.html 에서 옮김 (이 묶음 JS 에만 나오는 이름) · 이제부터는 이 파일을 고침 */\n") + body
        rep["groups"][g]["css_rules"] = len(L)
        rep["groups"][g]["css_bytes"] = len(body.encode())
    # 3) HY_MODS
    mods = {}
    for g in ORDER + [x for x in GROUPS if x not in ORDER]:
        G = GROUPS[g]
        if G["load"] != "lazy":
            continue
        if G["js"] not in files and not os.path.isfile(os.path.join(root, G["js"])):
            continue
        m = {"js": G["js"]}
        if G.get("css") and (G["css"] in files or os.path.isfile(os.path.join(root, G["css"]))):
            m["css"] = G["css"]
        if G.get("deps"):
            m["deps"] = G["deps"]
        mods[g] = m
    html = write_mods(html, mods)
    rep["after"] = (len(html.encode()), gz(html))
    rep["mods"] = mods
    # 문법 다시 보기 (index.html 스크립트 · 새 파일)
    for f, t in files.items():
        if f.endswith(".js"):
            ok, why = syntax_ok(t)
            if not ok:
                raise Bad("옮긴 파일 문법 오류 %s: %s" % (f, why))
    for a, b in jsscan.scripts(html):
        ok, why = syntax_ok(html[a:b])
        if not ok:
            raise Bad("index.html 스크립트 문법 오류(옮긴 뒤): " + why)
    if write:
        if html != html0:
            wr(ix, html)
        for f, t in files.items():
            wr(os.path.join(root, f), t)
    rep["files"] = {f: (len(t.encode()), gz(t)) for f, t in files.items()}
    return rep


def to_var(body, names):
    if not names:
        return body
    K = jsscan.kinds(body)
    fix = []
    for name, kind, i in jsscan.top_decls(body, K):
        if name in names:
            if kind in ("const", "let"):
                fix.append((i, kind))
            elif kind == "class":
                raise Bad("class %s 는 var 대역과 못 섞음 — var %s = class … 로 바꿔 주세요" % (name, name))
    for i, kind in sorted(set(fix), reverse=True):
        assert body.startswith(kind, i)
        body = body[:i] + "var" + body[i + len(kind):]
    return body


MODS_RE = re.compile(r"/\* MODS:start.*?/\* MODS:end \*/", re.S)


def mods_block(mods):
    return ('/* MODS:start — tools/split753.py 가 고침 (나중 받기 묶음: js · css · deps) */\n'
            'const HY_MODS = ' + json.dumps(mods, ensure_ascii=False, separators=(",", ":")) + ';\n'
            '/* MODS:end */')


def write_mods(html, mods):
    m = MODS_RE.search(html)
    if not m:
        raise Bad("index.html 에 /* MODS:start */ … /* MODS:end */ 자리가 없음 (HYMOD 보다 위)")
    return html[:m.start()] + mods_block(mods) + html[m.end():]


def main():
    args = sys.argv[1:]
    root = ROOT
    names, write = list(ORDER), False
    for a in args:
        if a.startswith("--root="):
            root = os.path.abspath(a[7:])
        elif a.startswith("--apply="):
            names = [x for x in a[8:].split(",") if x]; write = True
        elif a == "--apply":
            raise SystemExit("--apply=admin 처럼 묶음 이름을 주세요")
    if "--apply" in args:
        pass
    try:
        rep = run(root, names, write)
    except Bad as e:
        print("❌ " + str(e)); sys.exit(1)
    b, a = rep["before"], rep["after"]
    print(("옮김" if write else "미리 보기 (안 고침)") + " — 묶음 " + ", ".join(names))
    for g, r in rep["groups"].items():
        print("  %-7s 덩어리 %s · JS %.1fKB · CSS 규칙 %d개 %.1fKB%s%s" % (
            g, " ".join("%d-%d" % x for x in r["blocks"]) or "-", r["js_bytes"] / 1024, r.get("css_rules", 0), r.get("css_bytes", 0) / 1024,
            (" · 이미 옮김 " + str(len(r["skipped"]))) if r["skipped"] else "", (" · 대역 " + " ".join(r["stubs"])) if r["stubs"] else ""))
    print("  index.html %.1fKB (gzip %.1fKB) → %.1fKB (gzip %.1fKB)" % (b[0] / 1024, b[1] / 1024, a[0] / 1024, a[1] / 1024))
    for f, (n, z) in sorted(rep["files"].items()):
        print("    %s %.1fKB (gzip %.1fKB)" % (f, n / 1024, z / 1024))
    print("  HY_MODS = " + json.dumps(rep["mods"], ensure_ascii=False))
    if write:
        print("다음: python3 tools/swhash.py && python3 tools/modcheck.py (대역 · 밖에서 부르는 이름) → sw.js 목록(CORE/OPTIONAL/LAZY)에 새 파일 넣기")


if __name__ == "__main__":
    main()
