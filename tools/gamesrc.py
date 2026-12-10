#!/usr/bin/env python3
"""(v753) 게임 소스 글 한 덩어리 — index.html 을 js/<묶음>.js · css/<묶음>.css 로 나눈 뒤(0-2)에도 도구·시험이 예전처럼 「게임 글 전체」를 읽게.

  import sys; sys.path.insert(0, "<저장소>/tools"); import gamesrc
  gamesrc.read()          → index.html + js/*.js + css/*.css 를 이어 붙인 글 (파일 사이 줄바꿈 하나 · 이름 차례)
  gamesrc.files()         → 그 파일 경로들(저장소 기준 상대 경로)
  gamesrc.read(root=DIR)  → 다른 폴더(시험용 복사본)에서
  gamesrc.where(text, i)  → 이어 붙인 글의 i 번째 글자가 어느 파일 몇째 줄인지 ("js/admin.js", 12)

손으로 고칠 곳을 찾을 때는 where() 로 진짜 파일을 찾아 그 파일을 고친다(이어 붙인 글을 저장하지 말 것).
  python3 tools/gamesrc.py           → 파일마다 크기 · 합"""
import os, glob

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def files(root=None):
    root = root or ROOT
    out = ["index.html"]
    for pat in ("js/*.js", "css/*.css"):
        out += sorted(os.path.relpath(p, root).replace(os.sep, "/") for p in glob.glob(os.path.join(root, pat)))
    return out


def read(root=None):
    root = root or ROOT
    return "\n".join(open(os.path.join(root, f), encoding="utf-8").read() for f in files(root))


def where(text, i, root=None):
    """read() 글의 i 자리 → (파일, 줄 번호 1부터)"""
    root = root or ROOT
    p = 0
    for f in files(root):
        n = len(open(os.path.join(root, f), encoding="utf-8").read())
        if i <= p + n:
            return f, text.count("\n", p, i) + 1
        p += n + 1
    return None, 0


if __name__ == "__main__":
    tot = 0
    for f in files():
        n = os.path.getsize(os.path.join(ROOT, f)); tot += n
        print("%-22s %9.1fKB" % (f, n / 1024))
    print("%-22s %9.1fKB" % ("합", tot / 1024))
