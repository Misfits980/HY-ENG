# index.html 기계로 재기 — 최상위 문장 단위로 잘라 크기(바이트·gzip)를 잼
import re, sys, gzip, json
F = sys.argv[1] if len(sys.argv) > 1 else "/home/user/HY-ENG/index.html"
L = open(F, encoding="utf-8").read().split("\n")
B = [len((l + "\n").encode()) for l in L]
def kb(a, b):  # 1-based inclusive
    return sum(B[a-1:b])
def gz(a, b):
    return len(gzip.compress(("\n".join(L[a-1:b]) + "\n").encode(), 9))
total = sum(B)
print("total bytes", total, "gzip", len(gzip.compress(open(F,'rb').read(), 9)))
# main script 7695..32030
S, E = int(sys.argv[2]) if len(sys.argv)>2 else 7695, int(sys.argv[3]) if len(sys.argv)>3 else 32030
tops = [i for i in range(S+1, E) if re.match(r'^[A-Za-z_$(\[]', L[i-1])]
segs = []
for k, a in enumerate(tops):
    b = (tops[k+1]-1) if k+1 < len(tops) else E-1
    m = re.match(r'^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)|^([A-Za-z_$][\w$]*)(?:\.[\w$]+)*\s*[.=(]', L[a-1])
    name = (m.group(1) or m.group(2)) if m else L[a-1][:30]
    segs.append((a, b, name, kb(a, b)))
json.dump(segs, open(sys.argv[4] if len(sys.argv)>4 else "/dev/null", "w"))
segs.sort(key=lambda x: -x[3])
for a, b, n, s in segs[:90]:
    print("%6d-%6d %6.1fKB %-28s %s" % (a, b, s/1024, n, L[a-1][:70]))
