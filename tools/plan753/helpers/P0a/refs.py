# 덩어리(줄 범위들)의 최상위 이름을 덩어리 밖(JS 7695~32030)에서 몇 번 부르는지 · try/typeof 로 감싼 비율
import re, sys, collections, json
L=open('/home/user/HY-ENG/index.html',encoding='utf-8').read().split('\n')
def run(label, ranges, extra_names=()):
    inr=lambda i: any(a<=i<=b for a,b in ranges)
    names=set(extra_names)
    for a,b in ranges:
        for i in range(a,b+1):
            m=re.match(r'^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)',L[i-1])
            if m: names.add(m.group(1))
    out=collections.defaultdict(list)
    for i in range(7695,32031):
        if inr(i): continue
        l=L[i-1]
        for n in names:
            if re.search(r'(?<![\w$."\'#-])'+re.escape(n)+r'\b(?![\w$"\'-])', l):
                guarded = ('try{' in l or 'typeof '+n in l)
                out[n].append((i,guarded))
    tot=sum(len(v) for v in out.values()); g=sum(1 for v in out.values() for x in v if x[1])
    size=sum(len((L[i-1]+"\n").encode()) for a,b in ranges for i in range(a,b+1))
    print("== %s  %.1fKB  names %d · 밖에서 부름 %d줄 (try/typeof 있는 줄 %d)"%(label,size/1024,len(names),tot,g))
    for n in sorted(out, key=lambda k:-len(out[k])):
        print("   %-12s %3d  %s"%(n,len(out[n]), " ".join(("%d%s"%(i,"" if gd else "!")) for i,gd in out[n][:18])))
G=json.load(open(sys.argv[1]))
for k,v in G.items(): run(k, v)
