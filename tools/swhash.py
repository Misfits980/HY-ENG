#!/usr/bin/env python3
"""(v752) 서비스 워커 파일 지문(HASH) 채우기 — 배포 직전에 꼭 돌린다 (버전 숫자를 올리고, 파일 고치기가 다 끝난 뒤).

  python3 tools/swhash.py          → sw.js 의 HASH_FOR · HASH 를 지금 파일 내용으로 고침
  python3 tools/swhash.py --check  → 고치지 않고 맞는지만 봄 (틀리면 종료 코드 1)

sw.js 설치 때: 이미 저장해 둔 파일의 내용 지문이 여기 적힌 것과 같으면 다시 받지 않는다.
HASH_FOR 가 sw.js 의 VERSION 과 다르면(이 도구를 깜빡) 예전처럼 전부 새로 받는다 — 틀린 파일이 남지는 않음.
그림(assets/)은 따로(이름 고정 캐시) 다루므로 넣지 않는다.

(v753) 🪞 미러: 같은 칸에 TAG(= VERSION 의 번호, 예: hyeng-v753 → "v753")도 쓴다. sw.js 는 깃허브가 2.5초 안에 다 못 주면
jsDelivr(…@TAG)에서도 받고, 받은 내용의 지문이 여기 HASH 와 같을 때만 쓴다 → 배포 때 git 태그(TAG)도 꼭 올린다.
목록 = CORE · OPTIONAL · LAZY(설치는 안 하고 지문만 — 쓸 때 처음 받는 파일).
  python3 tools/swhash.py --check --sw=다른/sw.js  → 그 파일을 검사 (시험용 · 지문은 저장소 파일로 셈)

(v753) 📦 나눈 파일 지문(MODH): index.html 의 /* MODH:start */ HY_MODH_FOR(= GAME_VER) · HY_MODH(나중 받기 묶음 HY_MODS 의
js/css 지문) /* MODH:end */ 도 쓴다. 차례가 중요 — MODH 를 먼저 써야 index.html 이 바뀐 뒤의 지문이 sw.js HASH 에 들어감.
화면(HYMOD.need)은 받은 파일 지문이 HY_MODH 와 다르면 저장본을 건너뛰고 한 번 더 받고, 그래도 다르면 「새 버전」 카드.
--check 는 MODH 도 봄. --root=DIR 은 다른 폴더(시험용 복사본)에서."""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
for _a in sys.argv[1:]:
    if _a.startswith("--root="):
        ROOT = os.path.abspath(_a[7:])
SW = os.path.join(ROOT, "sw.js")
IX = os.path.join(ROOT, "index.html")
for _a in sys.argv[1:]:
    if _a.startswith("--sw="):
        SW = os.path.abspath(_a[5:])


def lists(src):
    out = []
    for name in ("CORE", "OPTIONAL", "LAZY"):
        m = re.search(r"const " + name + r"\s*=\s*\[(.*?)\n?\];", src, re.S)
        if not m:
            raise SystemExit("sw.js 에서 " + name + " 목록을 못 찾음")
        body = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
        body = re.sub(r"//[^\n]*", "", body)
        out += re.findall(r'"([^"]+)"', body)
    return out


def rel(u):
    r = u[2:] if u.startswith("./") else u
    return r or "index.html"


def compute(src):
    ver = re.search(r'const VERSION = "([^"]+)";', src).group(1)
    H = {}
    for u in lists(src):
        r = rel(u)
        if r.startswith("assets/") or u == "./":
            continue
        f = os.path.join(ROOT, r)
        if not os.path.isfile(f):
            continue          # 없는 파일 = 설치 때 그냥 받음(OPTIONAL 은 건너뜀)
        H[r] = hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
    return ver, dict(sorted(H.items()))


def tag(ver):
    """hyeng-v753 → v753 (jsDelivr 미러의 git 태그)"""
    m = re.match(r"hyeng-(v\d+)$", ver)
    if not m:
        raise SystemExit("sw.js VERSION 모양이 hyeng-v<번호> 가 아님: " + ver)
    return m.group(1)


def block(ver, H):
    return ('/* HASH:start — tools/swhash.py 가 고침 (손으로 고치지 마세요) */\n'
            'const HASH_FOR = "' + ver + '";\n'
            'const TAG = "' + tag(ver) + '";\n'
            'const HASH = ' + json.dumps(H, ensure_ascii=False, separators=(",", ":")) + ';\n'
            '/* HASH:end */')


MODH_RE = re.compile(r"/\* MODH:start.*?/\* MODH:end \*/", re.S)
MODS_RE = re.compile(r"/\* MODS:start.*?const HY_MODS = (\{.*?\});\s*/\* MODS:end \*/", re.S)


def modh(html):
    """(v753) index.html 의 HY_MODS(나중 받기 묶음)에 나온 js/css 파일 지문 → (GAME_VER, {파일: 지문})"""
    gv = re.search(r'const GAME_VER = "([^"]+)";', html)
    if not gv:
        raise SystemExit("index.html 에서 GAME_VER 를 못 찾음")
    m = MODS_RE.search(html)
    mods = json.loads(m.group(1)) if m else {}
    H = {}
    for k, v in mods.items():
        for f in (v.get("css"), v.get("js")):
            if not f:
                continue
            p = os.path.join(ROOT, f)
            if not os.path.isfile(p):
                raise SystemExit("HY_MODS 의 " + k + " 파일이 없음: " + f)
            H[f] = hashlib.sha256(open(p, "rb").read()).hexdigest()[:16]
    return gv.group(1), dict(sorted(H.items()))


def modh_block(gv, H):
    return ('/* MODH:start — tools/swhash.py 가 고침 (손으로 고치지 마세요) */\n'
            'const HY_MODH_FOR = "' + gv + '";\n'
            'const HY_MODH = ' + json.dumps(H, ensure_ascii=False, separators=(",", ":")) + ';\n'
            '/* MODH:end */')


def do_modh(check):
    """index.html 의 MODH 칸 — 고쳤으면 True · --check 에서 틀리면 종료 1 · 칸이 없으면(예전 index) 건너뜀"""
    if not os.path.isfile(IX):
        return False
    html = open(IX, encoding="utf-8").read()
    m = MODH_RE.search(html)
    if not m:
        return False
    gv, H = modh(html)
    new = modh_block(gv, H)
    if check:
        if m.group(0) != new:
            print("index.html MODH(나눈 파일 지문)가 지금 파일과 달라요 → python3 tools/swhash.py")
            sys.exit(1)
        print("index.html MODH OK (" + gv + ", 파일 " + str(len(H)) + "개)")
        return False
    if m.group(0) == new:
        return False
    open(IX, "w", encoding="utf-8", newline="\n").write(html[:m.start()] + new + html[m.end():])
    print("index.html MODH 고침 (" + gv + ", 파일 " + str(len(H)) + "개)")
    return True


def main():
    do_modh("--check" in sys.argv)   # (v753) 차례: MODH(index.html) 먼저 → 그다음 sw.js HASH (index.html 지문이 바뀌므로)
    src = open(SW, encoding="utf-8").read()
    m = re.search(r"/\* HASH:start.*?/\* HASH:end \*/", src, re.S)
    if not m:
        raise SystemExit("sw.js 에 HASH:start … HASH:end 자리가 없음")
    ver, H = compute(src)
    new = block(ver, H)
    if "--check" in sys.argv:
        t = re.search(r'const TAG = "([^"]*)";', m.group(0))
        if not t or t.group(1) != tag(ver):
            print("sw.js TAG(%s)가 VERSION(%s) 번호와 달라요 → python3 tools/swhash.py" % (t and t.group(1), ver))
            sys.exit(1)
        if m.group(0) != new:
            print("sw.js HASH 가 지금 파일과 달라요 → python3 tools/swhash.py")
            sys.exit(1)
        print("sw.js HASH OK (" + ver + " · TAG " + tag(ver) + ", 파일 " + str(len(H)) + "개)")
        return
    if m.group(0) == new:
        print("그대로 (" + ver + ", 파일 " + str(len(H)) + "개)")
        return
    open(SW, "w", encoding="utf-8").write(src[:m.start()] + new + src[m.end():])
    print("sw.js HASH 고침 (" + ver + ", 파일 " + str(len(H)) + "개)")


if __name__ == "__main__":
    main()
