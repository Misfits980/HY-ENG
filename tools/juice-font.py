#!/usr/bin/env python3
"""(v776) 물총 아레나 제목 글꼴 「HY Juice」 — Black Han Sans(OFL) 에서 아레나 화면 글에 쓰는 글자만 남긴 작은 글꼴.
  python3 tools/juice-font.py <BlackHanSans.ttf>   → assets/fonts/hy-juice.woff2 새로 만듦 (글을 바꾸면 다시)
  python3 tools/juice-font.py --check              → 빠진 글자가 있으면 종료 코드 1
글자 모음 = proto/mg-arena*.js 의 글(설명 줄은 뺌) + 방 화면(mg-core.js 의 room) + 숫자 · 영어 · 기호."""
import os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); OUT = os.path.join(ROOT, "assets", "fonts", "hy-juice3.woff2")   # (v777 · v789) 이미 올라간 hy-juice.woff2(v776) · hy-juice2(v777)는 안 바꿈 — 그림·글꼴은 저장본을 먼저 쓰므로 글자가 늘면 새 이름으로
def chars():
    t = ""
    for f in ("mg-arena.js", "mg-arena-ui.js", "mg-arena-team.js", "mg-arena-fun.js", "mg-dart.js", "mg-bowl.js", "mg-hide.js", "mg-hide-room.js", "mg-hide-maps.js", "hide-house.js"):
        s = open(os.path.join(ROOT, "proto", f), encoding="utf-8").read(); t += re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    s = open(os.path.join(ROOT, "proto", "mg-core.js"), encoding="utf-8").read(); i = s.index("function room("); t += re.sub(r"/\*.*?\*/", "", s[i:i+40000], flags=re.S)
    t += "컬러팡4줄팡!과일합치기그림맞히기발판게임"   # (v777) 첫 화면 제목 (mg-ui.js .nu)
    return sorted(set(c for c in t if "\uac00" <= c <= "\ud7a3") | set(map(chr, range(32, 127))) | set("·×…「」"))
if __name__ == "__main__":
    C = chars()
    if "--check" in sys.argv:
        cm = TTFont(OUT).getBestCmap(); miss = [c for c in C if "\uac00" <= c <= "\ud7a3" and ord(c) not in cm]; print("글자", len(C), "빠진 것", "".join(miss) or "없음"); sys.exit(1 if miss else 0)
    f = TTFont(sys.argv[1]); o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["kern"]; o.hinting = False; o.name_IDs = [0, 13, 14]; s = subset.Subsetter(o); s.populate(text="".join(C)); s.subset(f)
    for r in list(f["name"].names):
        if r.nameID in (1, 3, 4, 6, 16): f["name"].removeNames(nameID=r.nameID)
    for nid, v in ((1, "HY Juice"), (2, "Regular"), (3, "HY Juice 776"), (4, "HY Juice"), (6, "HYJuice-Regular")): f["name"].setName(v, nid, 3, 1, 0x409)
    f.flavor = "woff2"; f.save(OUT); print(len(C), "글자", os.path.getsize(OUT), "바이트")
