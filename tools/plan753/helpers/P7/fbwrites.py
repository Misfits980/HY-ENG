"""P7 계획: 게임 코드에서 Firebase 쓰기(FB.set/update/push/inc/once/clock · fetch PUT/PATCH)의 경로 첫 인자를 줄 번호와 함께 모은다 (저장소 읽기만)"""
import re, sys, json, os
R = "/home/user/HY-ENG"
FILES = ["index.html","acct.js","acct-sync.js","chat.js","guard.js","err.html","versus.html","rpg.html"] + ["proto/"+f for f in sorted(os.listdir(R+"/proto")) if f.endswith((".js",".html"))]
pat = re.compile(r"FB\.(set|update|push|inc|once|clock|get|listen)\(\s*")
out = []
for f in FILES:
    p = os.path.join(R, f)
    if not os.path.exists(p): continue
    for ln, line in enumerate(open(p, encoding="utf-8", errors="replace"), 1):
        for m in pat.finditer(line):
            arg = line[m.end():m.end()+110]
            # 첫 인자 끝(쉼표 균형 단순)
            depth = 0; s = ""
            for ch in arg:
                if ch in "([{": depth += 1
                if ch in ")]}":
                    if depth == 0: break
                    depth -= 1
                if ch == "," and depth == 0: break
                s += ch
            out.append({"f": f, "ln": ln, "op": m.group(1), "path": s.strip()[:100]})
json.dump(out, open("fbcalls.json","w"), ensure_ascii=False, indent=0)
W = [o for o in out if o["op"] not in ("get","listen")]
print("모든 부름", len(out), "· 쓰기", len(W))
for o in W: print(f'{o["f"]}:{o["ln"]}\t{o["op"]}\t{o["path"]}')
