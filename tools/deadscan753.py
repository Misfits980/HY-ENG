#!/usr/bin/env python3
"""deadscan753 -- 안 쓰는 코드 후보 찾기 (읽기만 한다. 파일을 고치지 않는다.)

계획 때 쓰던 dead_scan.py · dead_methods.py · css_scan.py · sw_assets.py 를 하나로 합친 것.
  python3 tools/deadscan753.py            # 네 가지(함수 · 메서드 · CSS · sw 그림)를 모두 보고 표를 찍는다
  python3 tools/deadscan753.py --json F   # 같은 내용을 JSON 으로도 저장
  python3 tools/deadscan753.py --sure     # 「확실히 안 씀」 목록만 (함수 · 메서드 · sw 그림)
  python3 tools/deadscan753.py --check-zero   # 「확실히 안 씀」이 0개면 rc 0, 아니면 1 (지운 뒤에 확인용)

분류(후보마다 붙는 꼬리표)
  확실히 안 씀      낱말이 모든 소스에서 선언 한 번뿐 + 동적 이름 가능성 없음
  시험에서만 부름   선언 말고는 tools/tests 에서만 나옴 (옛 기능 시험일 수 있음 — 지울 때 시험도 같이 정리)
  동적 이름 의심    '접두'+변수 · `접두${…}` · AP()/ic() 이름표 · TrapArt.names 로 만들어질 수 있음 → 남김
  서버 호환         Code.gs · firebase-rules 에서만 나옴 (옛 기록 호환) → 남김
  문자열 속 일치    낱말로는 한 번뿐이지만 다른 낱말 안에 부분으로 들어 있음(data-* · 이어 붙인 이름) → 눈으로 확인

CSS 는 「동적 접두 없음」인 것만 「확실히 안 씀」. 나머지는 「동적 이름 의심」으로 남긴다.
"""
import re, os, sys, glob, json
from collections import Counter

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = re.compile(r"[A-Za-z_$][\w$]*")
SKIP_FILES = {"three.min.js", "html2canvas.min.js"}

def rd(p):
    try: return open(p, encoding="utf-8", errors="replace").read()
    except Exception: return ""

def rel(p): return os.path.relpath(p, R)

def collect():
    """모든 소스(코드 · 시험 · 서버 · 도구). three.min.js 와 lib/ 는 뺀다."""
    fs = set()
    for pat in ["*.html", "*.js", "proto/*.html", "proto/*.js", "tools/tests/*.py", "tools/tests/*.js", "tools/*.py",
                "tools/**/*.py", "server/*.gs", "server/*.json", "server/*.js", "sw.js", "manifest.json"]:
        fs.update(glob.glob(os.path.join(R, pat), recursive=True))
    fs = {f for f in fs if os.path.basename(f) not in SKIP_FILES and "/plan753/" not in f and not f.endswith("deadscan753.py") and "/node_modules/" not in f}
    return sorted(fs)

def cat(f):
    r = rel(f)
    if r.startswith("tools/tests/"): return "test"
    if r.startswith("server/"): return "server"
    if r.startswith("tools/"): return "tool"
    return "app"

FILES = collect()
TEXT = {f: rd(f) for f in FILES}
ALLTXT = "\n".join(TEXT.values())
CNT = Counter(); WH = {}
for f, s in TEXT.items():
    c = Counter(TOK.findall(s)); CNT.update(c)
    for k in c: WH.setdefault(k, []).append(f)

# ── 동적 이름 접두 모으기 ────────────────────────────────────────────
# 'sk-'+n · "lv-"+n · 'x'+i · `ar-${n}` · class="g-'+n
DYN = set()
for m in re.finditer(r"""['"`]([A-Za-z][\w-]*[-_]?)['"`]\s*\+""", ALLTXT): DYN.add(m.group(1))
for m in re.finditer(r"""[='"`\s]([A-Za-z][\w-]*[-_])['"]\s*\+""", ALLTXT): DYN.add(m.group(1))
for m in re.finditer(r"""`[^`$]*?([A-Za-z][\w-]*[-_])\$\{""", ALLTXT): DYN.add(m.group(1))
for m in re.finditer(r"""class(?:Name)?\s*=\s*\\?["']([A-Za-z][\w-]*[-_])["']\s*\+""", ALLTXT): DYN.add(m.group(1))
for m in re.finditer(r"""classList\.(?:add|toggle|remove)\(\s*['"]([A-Za-z][\w-]*[-_])['"]\s*\+""", ALLTXT): DYN.add(m.group(1))
# 대시 없는 접두(camelCase 이어 붙이기): 'adTile'+x · "bk"+n
DYN_ANY = set()
for m in re.finditer(r"""['"`]([A-Za-z][A-Za-z0-9]{2,})['"`]\s*\+""", ALLTXT): DYN_ANY.add(m.group(1))
for m in re.finditer(r"""class(?:Name)?\s*=\s*\\?["']([A-Za-z][A-Za-z0-9 _-]*?)["']\s*\+""", ALLTXT):
    for w in m.group(1).split():
        if len(w) >= 3: DYN_ANY.add(w)
def dyn_any(name):
    for d in DYN_ANY:
        if len(name) > len(d) and name.startswith(d) and (name[len(d)].isupper() or name[len(d)].isdigit() or name[len(d)] in "-_"): return d
    return ""

# 접두가 한 글자(예: 't-' 'g-')이면 거의 모든 이름이 걸리므로 그대로 둔다(그 접두를 가진 것은 「의심」으로 남김)
DYN = {d for d in DYN if len(d) >= 2}

# 경로 모양 접두: 'assets/chars/side/'+k · "assets/ui/deco-"+n · `assets/x/${n}.webp`
DYNP = set()
for m in re.finditer(r"""['"`]([\w./-]*/[\w.-]*)['"`]\s*\+""", ALLTXT): DYNP.add(m.group(1))
for m in re.finditer(r"""`([\w./-]*/[\w.-]*)\$\{""", ALLTXT): DYNP.add(m.group(1))

# AP() 가 붙이는 접두 · ic(n) 이름표 · TrapArt.names
AP_PREFIX = ["boss-", "char-", "skin-", "outfit-", "pet-", "run-", "floor-", "props-", "gate-", "sign-", "mountains-",
             "logo", "ui-", "menu-icons", "hud-icons", "result-badges", "card-"]
IC_NAMES = set()
for m in re.finditer(r"IC_EMO\s*=\s*\{(.*?)\}", ALLTXT, re.S):
    IC_NAMES.update(re.findall(r"([A-Za-z][\w-]*)\s*:", m.group(1)))
TRAP_NAMES = set()
for m in re.finditer(r"names\s*:\s*\[(.*?)\]", ALLTXT, re.S):
    TRAP_NAMES.update(re.findall(r"['\"]([\w-]+)['\"]", m.group(1)))

def dyn_hit(name):
    """이 이름이 어떤 동적 접두로 만들어질 수 있나. 맞는 접두를 돌려줌(없으면 '')."""
    for d in sorted(DYN, key=len, reverse=True):
        if name.startswith(d): return d
    return ""

def substr_hits(name, decl_file):
    """낱말 단위가 아닌 부분 일치(다른 낱말 안 · 문자열 안)가 선언 말고 있는지 -> 파일 목록."""
    out = []
    pat = re.compile(re.escape(name))
    wb = re.compile(r"(?<![\w$])" + re.escape(name) + r"(?![\w$])")
    for f, s in TEXT.items():
        n_all = len(pat.findall(s)); n_word = len(wb.findall(s))
        if n_all > n_word: out.append(rel(f))
    return out

def classify(name, decl_file):
    """낱말 개수 1 인 후보에 꼬리표를 붙인다."""
    sub = substr_hits(name, decl_file)
    d = dyn_hit(name)
    if d: return "동적 이름 의심", "접두 %s" % d
    if sub: return "문자열 속 일치", ", ".join(sub[:3])
    return "확실히 안 씀", ""

# ── 1) 안 부르는 함수 · 상수 ─────────────────────────────────────────
DECL = re.compile(r"^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=", re.M)
def scan_funcs():
    out = []
    for f in [R + "/index.html", R + "/proto/house.html"]:
        t = TEXT.get(f, "")
        ms = list(DECL.finditer(t))
        for i, m in enumerate(ms):
            nm = m.group(1) or m.group(2)
            if len(nm) < 3: continue
            if CNT[nm] > 1:
                # 선언 말고는 시험에서만 부르는 경우
                wh = WH.get(nm, [])
                if all(cat(x) == "test" or x == f for x in wh) and any(cat(x) == "test" for x in wh) and CNT[nm] <= 4 and len(wh) > 0:
                    pass  # 아래 별도 검사
                else:
                    continue
            ln = t.count("\n", 0, m.start()) + 1
            end = ms[i + 1].start() if i + 1 < len(ms) else len(t)
            body = t[m.start():end]
            if CNT[nm] == 1:
                cl, why = classify(nm, f)
            else:
                # 낱말이 여러 번인데 선언 파일 안에서는 1번뿐 -> 시험에서만 부름
                own = len(re.findall(r"(?<![\w$])" + re.escape(nm) + r"(?![\w$])", t))
                if own != 1: continue
                if not any(cat(x) == "test" for x in WH.get(nm, [])): continue
                if any(cat(x) in ("app", "server") for x in WH.get(nm, []) if x != f): continue
                cl, why = "시험에서만 부름", ", ".join(rel(x) for x in WH[nm] if cat(x) == "test")[:80]
            out.append({"kind": "함수", "file": rel(f), "line": ln, "name": nm, "lines": body.count("\n"),
                        "bytes": len(body.encode()), "class": cl, "why": why, "head": body.split("\n")[0][:110]})
    return out

# ── 2) 안 부르는 메서드 ──────────────────────────────────────────────
METH = re.compile(r"(?:^|[{,]\s*)([A-Za-z_$][\w$]{2,})\s*(?:\(([^()]*)\)\s*\{|:\s*(?:async\s*)?function\b|:\s*\(?[\w$,\s]*\)?\s*=>)", re.M)
SKIPW = set("if for while switch catch function return constructor get set then".split())
def scan_methods():
    out = []; seen = set()
    for f in [R + "/index.html", R + "/proto/house.html"] + sorted(glob.glob(R + "/proto/*.js")) + [R + "/acct.js", R + "/acct-sync.js", R + "/chat.js", R + "/guard.js"]:
        t = TEXT.get(f, "")
        for m in METH.finditer(t):
            nm = m.group(1)
            if nm in SKIPW or CNT[nm] > 1: continue
            ln = t.count("\n", 0, m.start()) + 1
            if (f, ln, nm) in seen: continue
            seen.add((f, ln, nm))
            cl, why = classify(nm, f)
            out.append({"kind": "메서드", "file": rel(f), "line": ln, "name": nm, "lines": 1, "bytes": 0,
                        "class": cl, "why": why, "head": t.split("\n")[ln - 1].strip()[:110]})
    return out

# ── 3) 안 쓰는 CSS 규칙 ──────────────────────────────────────────────
def scan_css():
    t = TEXT.get(R + "/index.html", "")
    styles = [(m.start(1), m.group(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", t, re.S)]
    outside = t
    for st, s in styles: outside = outside.replace(s, " ")
    for f in FILES:
        if f == R + "/index.html": continue
        outside += TEXT[f]
    words = set(re.findall(r"[A-Za-z_][\w-]*", outside))
    out = []
    for st, s in styles:
        s2 = re.sub(r"/\*.*?\*/", lambda m: " " * len(m.group(0)), s, flags=re.S)
        for m in re.finditer(r"([^{}@]+)\{([^{}]*)\}", s2):
            sel = m.group(1).strip()
            if not sel or sel.startswith(("from", "to")) or re.match(r"^[\d.%, ]+$", sel): continue
            parts = [p.strip() for p in sel.split(",")]
            def alive(p):
                toks = re.findall(r"[.#]([A-Za-z_][\w-]*)", p)
                return (not toks) or all(x in words for x in toks)
            if any(alive(p) for p in parts): continue
            toks = set(x for p in parts for x in re.findall(r"[.#]([A-Za-z_][\w-]*)", p) if x not in words)
            dyn = sorted({dyn_hit(x) or dyn_any(x) for x in toks if dyn_hit(x) or dyn_any(x)})
            # 클래스 이름이 다른 낱말의 일부(접두+번호)로 문자열에 들어 있는지
            part = [x for x in toks if re.search(r"(?<![\w-])" + re.escape(x) + r"(?![\w-])", "") or False]
            data = [x for x in toks if ("data-" + x) in outside or ("'" + x) in outside or ('"' + x) in outside]
            if dyn: cl, why = "동적 이름 의심", "접두 " + " ".join(dyn)
            elif data: cl, why = "문자열 속 일치", " ".join(data[:3])
            else: cl, why = "확실히 안 씀", ""
            ln = t.count("\n", 0, st + m.start()) + 1
            out.append({"kind": "CSS", "file": "index.html", "line": ln, "name": sel[:90], "lines": m.group(0).count("\n") + 1,
                        "bytes": len(m.group(0).encode()), "class": cl, "why": why, "head": ""})
    return out

# ── 4) sw.js 목록에 있는데 아무도 안 부르는 그림 ─────────────────────
def scan_sw():
    sw = TEXT.get(R + "/sw.js", "")
    a = sw.find("const CORE"); b = sw.find("const fresh")
    seg = sw[a:b if b > a else len(sw)]
    ents = re.findall(r'"\./([^"]+)"', seg)
    srcs = {rel(f): s for f, s in TEXT.items() if cat(f) == "app" and not rel(f).startswith("sw.js")}
    srcs_all = "\n".join(srcs.values())
    out = []
    for e in ents:
        base = os.path.basename(e); stem = os.path.splitext(base)[0]
        ex = os.path.exists(os.path.join(R, e)); sz = os.path.getsize(os.path.join(R, e)) if ex else 0
        hit = (e in srcs_all) or (base in srcs_all) or (len(stem) > 5 and stem in srcs_all)
        if hit: continue
        # 그림 이름이 동적으로 만들어질 수 있나
        d = dyn_hit(stem) or dyn_hit(base)
        dp = [p for p in DYNP if p and e.startswith(p.lstrip("./"))]
        root = re.split(r"[-_]", stem)[0]
        rootw = len(root) >= 2 and re.search(r"(?<![\w$])" + re.escape(root) + r"(?![\w$])", srcs_all)
        stemw = re.search(r"(?<![\w$-])" + re.escape(stem) + r"(?![\w$-])", srcs_all)
        ic = re.match(r"ic-(.+)$", stem)
        if stemw: cl, why = "동적 이름 의심", "낱말로는 나옴(%s)" % stem
        elif dp: cl, why = "동적 이름 의심", "경로 접두 " + max(dp, key=len)
        elif ic and ic.group(1) in IC_NAMES:
            cl, why = "동적 이름 의심", "ic(%s) 이름표" % ic.group(1)
        elif d: cl, why = "동적 이름 의심", "접두 " + d
        elif stem in TRAP_NAMES: cl, why = "동적 이름 의심", "TrapArt.names"
        elif any(stem.startswith(p) for p in AP_PREFIX) and stem.split("-")[0] + "-" in DYN: cl, why = "동적 이름 의심", "AP 접두"
        elif rootw: cl, why = "동적 이름 의심", "앞 낱말 %s 가 소스에 나옴" % root
        elif not ex: cl, why = "확실히 안 씀", "파일 없음(sw 목록만 남음)"
        else: cl, why = "확실히 안 씀", ""
        out.append({"kind": "sw", "file": "sw.js", "line": sw[:sw.find('"./' + e)].count("\n") + 1, "name": e,
                    "lines": 1, "bytes": sz, "class": cl, "why": why, "head": ""})
    return out

# 사람이 눈으로 확인해서 「확실히 안 씀」으로 고친 것 (P0b-1 · 2026-12-10). 도구는 동적 이름 가능성을 보수적으로 잡아
# 「의심」으로 두므로, grep 으로 만드는 곳까지 따라가 본 결과를 여기에 적어 둔다. 지운 뒤 --check-zero 가 0 이 되려면 이 목록도 같이 줄인다.
HAND_SURE = {
    "limb": "선언 한 번뿐 (data 의 영어 단어와 겹쳐도 함수 호출 없음)",
    "tickers": "선언 한 번뿐 (data 의 영어 단어와 겹침)",
    "colDone": "선언 한 줄뿐 (co 접두는 우연히 겹친 짧은 접두)",
    "setCrown": "HOUSE 내보내기 한 곳뿐 · 부르는 곳 0",
    "ySel": "HOUSE 내보내기 한 곳뿐 · 부르는 곳 0",
    "yUpd": "HOUSE 내보내기 한 곳뿐 · 부르는 곳 0",
    "assets/ui/rv-chest-open.webp": "이름이 sw.js 에만 있음 · rv- 접두를 만드는 곳 없음",
    "assets/ui/rv-chest-sleep.webp": "같음", "assets/ui/rv-chest-empty.webp": "같음",
    "assets/ui/sign-day.webp": "이름이 sw.js 에만 있음 · AP('sign-')는 world 폴더라 ui 그림과 안 맞음",
    "assets/ui/sign-day-ready.webp": "같음", "assets/ui/sign-day-done.webp": "같음",
    "assets/ui/ic-target.webp": "ic('target') 부르는 곳 0 (pin · flag 만 부름)",
    "assets/ui/ic-sleep.webp": "ic('sleep') 부르는 곳 0",
    "assets/ui/stone-g1.webp": "CSS 는 s1 에 assets/d30/k/stone.webp 를 씀 (4714~4730)",
    "assets/ui/stone-y1.webp": "CSS 는 done.s1 에 stone_ok.webp 를 씀",
    "assets/world/world-ice.webp": "world-* 는 sw.js 에만 있음 · 쓰는 곳 0",
}

def run_all():
    res = scan_funcs() + scan_methods() + scan_css() + scan_sw()
    for r in res:
        k = r["name"]
        if k in HAND_SURE and r["kind"] in ("함수", "메서드", "sw") and r["class"] != "확실히 안 씀":
            r["class"] = "확실히 안 씀"; r["why"] = "손으로 확인: " + HAND_SURE[k]
    return res

def summary(res):
    s = {}
    for r in res:
        k = (r["kind"], r["class"]); a = s.setdefault(k, [0, 0]); a[0] += 1; a[1] += r["bytes"]
    return s

def main():
    a = sys.argv[1:]
    res = run_all()
    sure = [r for r in res if r["class"] == "확실히 안 씀" and r["kind"] != "CSS"]
    if "--json" in a:
        json.dump(res, open(a[a.index("--json") + 1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if "--check-zero" in a:
        for r in sure: print("남음  %s:%d %s %s" % (r["file"], r["line"], r["kind"], r["name"]))
        print("확실히 안 씀 %d개 (함수 · 메서드 · sw)" % len(sure)); sys.exit(1 if sure else 0)
    if "--grep" in a:
        nm = a[a.index("--grep") + 1]
        for f, t in TEXT.items():
            for i, l in enumerate(t.split("\n"), 1):
                if nm in l: print("%s:%d  %s" % (rel(f), i, l.strip()[:140]))
        return
    show = sure if "--sure" in a else res
    for r in show:
        print("%-3s %-14s %s:%d %s %s%s" % (r["kind"], r["class"], r["file"], r["line"], r["name"],
              "%dB" % r["bytes"] if r["bytes"] else "", ("  [" + r["why"] + "]") if r["why"] else ""))
    print("--- 요약 (종류 · 분류 · 개수 · 바이트) ---")
    for (k, c), (n, b) in sorted(summary(res).items()): print("  %-4s %-14s %4d  %7dB" % (k, c, n, b))

if __name__ == "__main__":
    main()
