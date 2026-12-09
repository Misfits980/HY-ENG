#!/usr/bin/env python3
"""(v752) 서비스 워커 파일 지문(HASH) 채우기 — 배포 직전에 꼭 돌린다 (버전 숫자를 올리고, 파일 고치기가 다 끝난 뒤).

  python3 tools/swhash.py          → sw.js 의 HASH_FOR · HASH 를 지금 파일 내용으로 고침
  python3 tools/swhash.py --check  → 고치지 않고 맞는지만 봄 (틀리면 종료 코드 1)

sw.js 설치 때: 이미 저장해 둔 파일의 내용 지문이 여기 적힌 것과 같으면 다시 받지 않는다.
HASH_FOR 가 sw.js 의 VERSION 과 다르면(이 도구를 깜빡) 예전처럼 전부 새로 받는다 — 틀린 파일이 남지는 않음.
그림(assets/)은 따로(이름 고정 캐시) 다루므로 넣지 않는다."""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SW = os.path.join(ROOT, "sw.js")


def lists(src):
    out = []
    for name in ("CORE", "OPTIONAL"):
        m = re.search(r"const " + name + r"\s*=\s*\[(.*?)\n\];", src, re.S)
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


def block(ver, H):
    return ('/* HASH:start — tools/swhash.py 가 고침 (손으로 고치지 마세요) */\n'
            'const HASH_FOR = "' + ver + '";\n'
            'const HASH = ' + json.dumps(H, ensure_ascii=False, separators=(",", ":")) + ';\n'
            '/* HASH:end */')


def main():
    src = open(SW, encoding="utf-8").read()
    m = re.search(r"/\* HASH:start.*?/\* HASH:end \*/", src, re.S)
    if not m:
        raise SystemExit("sw.js 에 HASH:start … HASH:end 자리가 없음")
    ver, H = compute(src)
    new = block(ver, H)
    if "--check" in sys.argv:
        if m.group(0) != new:
            print("sw.js HASH 가 지금 파일과 달라요 → python3 tools/swhash.py")
            sys.exit(1)
        print("sw.js HASH OK (" + ver + ", 파일 " + str(len(H)) + "개)")
        return
    if m.group(0) == new:
        print("그대로 (" + ver + ", 파일 " + str(len(H)) + "개)")
        return
    open(SW, "w", encoding="utf-8").write(src[:m.start()] + new + src[m.end():])
    print("sw.js HASH 고침 (" + ver + ", 파일 " + str(len(H)) + "개)")


if __name__ == "__main__":
    main()
