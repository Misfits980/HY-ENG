#!/usr/bin/env python3
"""(v753) 📦 나눈 묶음 검사 — 첫 화면 코드가 「아직 안 받은 묶음」의 이름을 부르면 대역(stub)에 그 이름 · 그 멤버가 있어야 한다.

  python3 tools/modcheck.py            → 문제가 있으면 ❌ 줄 + 종료 코드 1 (run_all 기본 검사가 부름)
  python3 tools/modcheck.py --root=DIR → 다른 폴더(시험용 복사본)
  python3 tools/modcheck.py -v         → 묶음마다 이름 · 대역 멤버 · 부르는 곳 수

보는 것 (HY_MODS 의 나중 받기 묶음마다):
  ① 파일: js 가 있고 첫 줄 "use strict" · 끝에 HYMOD.ran("<묶음>") (없으면 HYMOD.need 가 늘 「오류」로 봄) · css 가 있으면 있음
  ② sw.js 목록(CORE · OPTIONAL · LAZY)에 js · css 가 있음 (없으면 서비스 워커 저장 · 미러 지문을 못 씀)
  ③ 묶음 맨 위에서 선언한 이름(const/let/var/function/class)을 첫 화면 코드(index.html 의 남은 스크립트 · onclick="…" ·
     같이 받는 스크립트 acct.js 등)가 부르면 → 첫 화면에 「var 이름 = …」 대역이 있어야 함 (typeof 이름 은 괜찮음)
  ④ 첫 화면 코드의 「이름.멤버」 → 대역에 그 멤버가 있어야 함 (HYMOD.stub(…) 의 객체 칸 + 받고 다시 부를 메서드 목록 · 또는 { … } 객체 칸)
     → 나중에 누가 첫 화면에서 새 멤버를 불러도 여기서 잡힘
  ⑤ 다른 묶음 이름을 부르는 묶음은 deps 에 그 묶음이 있거나(먼저 받음) ③④처럼 대역이 있어야 함
  ⑥ 첫 화면에서 「이름.멤버 = 값」(대역에 넣기)은 ⚠️ — 진짜가 오면 대역째 바뀌어 사라짐
ALLOW 에 (이름, 까닭)을 적으면 ③의 그 이름은 건너뜀(같은 이름의 지역 변수 등 헛잡힘)."""
import os, re, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jsscan

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
ALLOW = {}   # {"이름": "까닭"}
# ⑥ 의 「대역에 넣기」 가운데 묶음 쪽에서 진짜가 들어올 때 다시 해 주는 것 — {"이름.멤버": "묶음 파일에 꼭 있어야 하는 글"}
#   (0-2d) acct.js 게스트 잠금 Lock.wrap 이 RaidJoin.open 을 감쌈 → js/class.js 가 들어오면 AcctLock.wrap() 을 다시 부름
ASG_OK = {"RaidJoin.open": "AcctLock.wrap()",
          "RaidJoin.pick": "var RaidJoin = Object.assign({}, RaidJoin,"}   # (v753 P1-B2) 입장 창은 첫 화면(대역) — js/class.js 가 대역 값을 옮겨 담음

MODS_RE = re.compile(r"/\* MODS:start.*?const HY_MODS = (\{.*?\});\s*/\* MODS:end \*/", re.S)
HANDLER = re.compile(r"\bon[a-z]{3,}\s*=\s*(\\?)([\"'])(.*?)\1\2", re.S)
IDENT = r"[A-Za-z_$][\w$]*"


def rd(p):
    return open(p, encoding="utf-8").read()


def sw_list(sw):
    out = set()
    for name in ("CORE", "OPTIONAL", "LAZY"):
        m = re.search(r"const " + name + r"\s*=\s*\[(.*?)\n?\];", sw, re.S)
        if m:
            body = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
            body = re.sub(r"//[^\n]*", "", body)
            out |= {u[2:] if u.startswith("./") else u for u in re.findall(r'"([^"]+)"', body)}
    return out


def page_scripts(html):
    out = []
    for m in re.finditer(r"<script[^>]*\bsrc=[\"']([^\"']+)[\"']", html):
        f = m.group(1).split("?")[0]   # (v753 0-9) swhash 의 ?h= 지문 쪽지는 떼고
        if f.startswith("http") or f.startswith("lib/") or f == "three.min.js":
            continue
        out.append(f)
    return out


class Code:
    """한 파일(또는 index.html)의 코드만 글 + 원래 글 + 손잡이(onclick) 조각"""
    def __init__(self, name, src, is_html=False):
        self.name, self.src = name, src
        if is_html:
            K = jsscan.html_kinds(src)
            S = jsscan.scripts(src)
            m = jsscan.mask(src, K, strings=True)
            # 스크립트 밖(HTML · CSS)은 빈칸으로 — 손잡이는 아래에서 따로
            buf = list(" " * len(src))
            for a, b in S:
                buf[a:b] = m[a:b]
            for i, ch in enumerate(src):
                if ch == "\n":
                    buf[i] = "\n"
            self.code = "".join(buf)
            self.K = K
            self.scripts = S
        else:
            K = jsscan.kinds(src)
            self.code = jsscan.mask(src, K, strings=True)
            self.K = K
            self.scripts = [(0, len(src))]
        # onclick="…" (HTML 속성 · 문자열 속 HTML)
        self.handlers = [(m.start(3), m.group(3)) for m in HANDLER.finditer(src)]

    def line(self, i):
        return self.src.count("\n", 0, i) + 1


def stub_members(c, name):
    """첫 화면 코드에서 var name = … 대역 → (멤버 집합, 문장 (a,b)) · 없으면 None"""
    for m in re.finditer(r"(?<![\w$.])var\s+" + re.escape(name) + r"\s*=\s*", c.code):
        a = m.start(); p = m.end()
        if c.K[a] != 0:
            continue
        b = jsscan.stmt_end(c.src, c.K, a)
        rhs = c.src[p:b]
        mem = set()
        if c.src.startswith("HYMOD.stub(", p):
            q = p + len("HYMOD.stub(")
            # 셋째 칸 객체 · 넷째 칸 배열 (깊이 1)
            d = 1; j = q; obj = arr = None
            while j < b and d > 0:
                if c.K[j] == 0:
                    ch = c.src[j]
                    if ch == "{" and d == 1 and obj is None:
                        obj = j
                    if ch == "[" and d == 1 and obj is not None and arr is None:
                        arr = j
                    if ch in "([{":
                        d += 1
                    elif ch in ")]}":
                        d -= 1
                j += 1
            args = re.match(r"\s*([\"'])(\w+)\1\s*,\s*([\"'])(" + IDENT + r")\3", c.src[q:b])
            if not args or args.group(4) != name:
                return {"_bad": "HYMOD.stub 둘째 칸 이름이 " + name + " 가 아님"}, (a, b)
            if obj is not None:
                mem |= set(jsscan.obj_keys(c.src, c.K, obj))
            if arr is not None:
                e = jsscan.stmt_end(c.src, c.K, arr)
                mem |= set(re.findall(r"[\"'](" + IDENT + r")[\"']", c.src[arr:e]))
            mem.add("__hyStub")
        elif c.src.startswith("{", p):
            mem |= set(jsscan.obj_keys(c.src, c.K, p))
        return mem, (a, b)
    return None


def uses(c, name, skip=None):
    """이름을 부르는 곳 [(자리, 멤버 또는 None, 조각)] · typeof 이름 · 객체 칸 이름(이름:) · var 대역 자리는 뺌"""
    out = []
    pat = re.compile(r"(?<![\w$.])" + re.escape(name) + r"(?![\w$])")

    def scan(text, base, from_handler):
        for m in pat.finditer(text):
            i = m.start()
            if skip and skip[0] <= base + i < skip[1]:
                continue
            before = text[max(0, i - 12):i]
            if re.search(r"typeof\s*$", before):
                continue
            after = text[m.end():m.end() + 80]
            if re.match(r"\s*:(?!:)", after) and re.search(r"[{,]\s*$", before):
                continue
            if re.search(r"\b(var|let|const|function|class)\s+$", before):
                continue
            mm = re.match(r"\s*\??\.\s*(" + IDENT + r")", after)
            mem = mm.group(1) if mm else None
            asg = bool(mm and re.match(r"\s*\??\.\s*" + IDENT + r"\s*=(?!=)", after))
            if not mem and re.match(r"\s*\[", after):
                mem = "[…]"
            out.append((base + i, mem, asg, from_handler))
    scan(c.code, 0, False)
    for at, h in c.handlers:
        scan(h, at, True)
    return out


def main():
    root = ROOT
    verbose = "-v" in sys.argv
    for a in sys.argv[1:]:
        if a.startswith("--root="):
            root = os.path.abspath(a[7:])
    html = rd(os.path.join(root, "index.html"))
    m = MODS_RE.search(html)
    if not m:
        print("modcheck: index.html 에 HY_MODS 칸이 없음 (나누기 전) — 건너뜀")
        return 0
    mods = json.loads(m.group(1))
    bad, warn = [], []
    swl = sw_list(rd(os.path.join(root, "sw.js")))
    # 묶음 파일
    M = {}
    for k, v in mods.items():
        js = v.get("js")
        if not js or not os.path.isfile(os.path.join(root, js)):
            bad.append("[%s] js 파일이 없음: %s" % (k, js)); continue
        src = rd(os.path.join(root, js))
        if not src.lstrip().startswith('"use strict"'):
            bad.append("[%s] %s 첫 줄이 \"use strict\" 가 아님" % (k, js))
        if not re.search(r"HYMOD\.ran\(\s*[\"']" + re.escape(k) + r"[\"']\s*\)[^\n]*\s*$", src):
            bad.append("[%s] %s 끝에 HYMOD.ran(\"%s\") 가 없음 — HYMOD.need 가 늘 「돌다가 오류」로 봄" % (k, js, k))
        for f in (v.get("css"), js):
            if f and not os.path.isfile(os.path.join(root, f)):
                bad.append("[%s] 파일이 없음: %s" % (k, f))
            if f and f not in swl:
                bad.append("[%s] sw.js 목록(CORE/OPTIONAL/LAZY)에 %s 가 없음" % (k, f))
        for d in v.get("deps", []):
            if d not in mods:
                bad.append("[%s] deps 의 %s 가 HY_MODS 에 없음" % (k, d))
        c = Code(js, src)
        names = {}
        for n, kind, i in jsscan.top_decls(src, c.K):
            if n == "{…}":
                warn.append("[%s] %s:%d 맨 위 구조 분해 선언 — 이름을 손으로 확인" % (k, js, c.line(i)))
                continue
            names[n] = kind
        M[k] = (js, c, names)
    # 첫 화면 쪽 코드
    core = [Code("index.html", html, is_html=True)]
    for f in page_scripts(html):
        p = os.path.join(root, f)
        if os.path.isfile(p) and f not in {v.get("js") for v in mods.values()}:
            core.append(Code(f, rd(p)))
    owner = {}
    for k, (js, c, names) in M.items():
        for n in names:
            if n in owner:
                bad.append("이름 %s 가 두 묶음(%s · %s)에 다 있음" % (n, owner[n], k))
            owner[n] = k

    def closure(k, seen=None):
        seen = seen or set()
        for d in mods.get(k, {}).get("deps", []):
            if d not in seen:
                seen.add(d); closure(d, seen)
        return seen

    stubs = {}
    for n, k in sorted(owner.items()):
        st = None
        for c in core:
            st = stub_members(c, n)
            if st:
                stubs[n] = (st[0], c.name, st[1]); break
        if st and "_bad" in st[0]:
            bad.append("[%s] 대역 %s: %s" % (k, n, st[0]["_bad"]))
    counts = {}
    for n, k in sorted(owner.items()):
        if n in ALLOW:
            continue
        callers = []
        for c in core:
            sk = stubs[n][2] if n in stubs and stubs[n][1] == c.name else None
            for at, mem, asg, h in uses(c, n, sk):
                callers.append((c, at, mem, asg, "첫 화면"))
        for k2, (js2, c2, _) in M.items():
            if k2 == k or k in closure(k2):
                continue
            for at, mem, asg, h in uses(c2, n):
                callers.append((c2, at, mem, asg, "묶음 " + k2))
        counts[n] = len(callers)
        if not callers:
            continue
        if n not in stubs:
            c, at, mem, asg, who = callers[0]
            bad.append("[%s] %s 는 %s 에만 있는데 %s(%s:%d)가 부름 (%d곳) → 첫 화면에 var %s = HYMOD.stub(…) 대역이 필요" % (
                k, n, M[k][0], who, c.name, c.line(at), len(callers), n))
            continue
        mem_ok = stubs[n][0]
        miss = {}
        for c, at, mem, asg, who in callers:
            if asg:
                need = ASG_OK.get("%s.%s" % (n, mem))
                if need and need in M[k][1].src:
                    continue     # 묶음이 들어올 때 다시 해 줌 (ASG_OK)
                warn.append("[%s] %s:%d 에서 %s.%s = … (대역에 값을 넣음 — 진짜가 오면 사라짐%s)" % (k, c.name, c.line(at), n, mem, (" · " + M[k][0] + " 에 " + need + " 가 없어짐") if need else ""))
                continue
            if mem == "[…]":
                warn.append("[%s] %s:%d 에서 %s[…] (멤버를 글로 고름 — 손으로 확인)" % (k, c.name, c.line(at), n))
                continue
            if mem and mem not in mem_ok:
                miss.setdefault(mem, []).append("%s:%d" % (c.name, c.line(at)))
        for mem, wh in sorted(miss.items()):
            bad.append("[%s] 대역 %s 에 .%s 가 없음 — 부르는 곳 %s%s" % (k, n, mem, ", ".join(wh[:3]), (" 외 %d곳" % (len(wh) - 3)) if len(wh) > 3 else ""))
    # 대역은 있는데 그 이름이 묶음에 없음
    if verbose:
        for k, (js, c, names) in M.items():
            print("[%s] %s · 이름 %d개 · 대역 %s" % (k, js, len(names), ", ".join("%s(%d멤버·부름 %d)" % (n, len(stubs[n][0]), counts.get(n, 0)) for n in names if n in stubs) or "-"))
            outside = [n for n in names if counts.get(n) and n not in stubs]
            if outside:
                print("   대역 없이 밖에서 부름: " + ", ".join(outside))
    for w in warn:
        print("⚠️ " + w)
    for b in bad:
        print("❌ " + b)
    print("modcheck: 묶음 %d개 · 대역 %d개 · 문제 %d · 살펴볼 것 %d" % (len(mods), len(stubs), len(bad), len(warn)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
