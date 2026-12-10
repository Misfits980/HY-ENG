# 0-b 다트 새 던지기 — 상수 맞추기 모의(계획용). 결과 = 시작 상수 제안 (구현 뒤 fun753 봇으로 다시 잼)
import math, random, statistics as S, json, sys
SEG=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
def score(x,y):
    r=math.hypot(x,y)
    if r<=.037: return 50
    if r<=.094: return 25
    if r>1: return 0
    a=math.atan2(x,y); a+= 2*math.pi if a<0 else 0
    n=SEG[round(a/(math.pi/10))%20]
    if .582<=r<=.629: return n*3
    if r>=.953: return n*2
    return n
def bull(x,y): return math.hypot(x,y)<=.094
# --- 새 규칙 (제안 상수) ---
C=dict(A0=[.10,.125,.15], GROW=.9, GROW_AT=1.2, CAP=2.4, KP=.55, BAND=[.16,.11,.07], OU=.03, KID=.5)
def wob(t, ph, A):
    x=A*(math.sin(1.3*t+ph[0])*.55+math.sin(2.9*t+ph[1])*.3+math.sin(5.3*t+ph[2])*.15)
    y=A*(math.sin(1.1*t+ph[3])*.55+math.sin(3.3*t+ph[4])*.3+math.sin(4.7*t+ph[5])*.15)
    return x,y
def amp(r, hold, kid): a=C['A0'][r]*(1+min(C['CAP']-1, max(0,hold-C['GROW_AT'])*C['GROW'])); return a*(C['KID'] if kid else 1)
def powerDy(p, r, kid):
    e=p-1.0; band=C['BAND'][r]*(2 if kid else 1)
    over=max(0, abs(e)-band/2)*math.copysign(1,e)
    return e*.12 + over*C['KP']*(0.5 if kid else 1)   # 띠 안 = 아주 조금 · 띠 밖 = 많이 처지거나 뜸
def throw(bot, r, kid, aim):
    ph=[random.random()*6.28 for _ in range(6)]
    if bot=='good':
        best=None
        for k in range(10,73):   # 0.16~1.2초 사이 조준점이 가장 작게 흔들릴 때(화면 보고 떼기)
            t=k/60; w=wob(t,ph,amp(r,t,kid)); m=math.hypot(*w)
            if best is None or m<best[0]: best=(m,t,w)
        t,w=best[1],best[2]; p=random.gauss(1,.05)
    else:
        t=random.uniform(.2,2.6); w=wob(t,ph,amp(r,t,kid)); p=random.uniform(.6,1.4)
    ou=(random.gauss(0,C['OU']), random.gauss(0,C['OU']))
    x=aim[0]+w[0]+ou[0]; y=aim[1]+w[1]+ou[1]+powerDy(p,r,kid)
    return x,y
def game(bot, kid, strat):
    tot=0; bl=0
    for r in range(3):
        for _ in range(3):
            if strat=='center': aim=(0,0)
            elif strat=='t20': aim=(0,.6055)
            else:
                a=random.random()*6.28; rr=math.sqrt(random.random())*.9; aim=(rr*math.sin(a), rr*math.cos(a))
            x,y=throw(bot,r,kid,aim); s=score(x,y); tot+=s; bl+=bull(x,y)
    return tot, bl
def run(bot, kid, strat, N=20000):
    L=[game(bot,kid,strat) for _ in range(N)]
    return {'avg':round(S.mean(x[0] for x in L),1), 'bullPct':round(100*sum(x[1] for x in L)/(9*N),1), 'p':[round(100*sum(1 for x in L if x[0]>=th)/N,1) for th in (300,180,90)], 'L':[x[0] for x in L]}
random.seed(7)
out={}
for kid in (False, True):
    k='kid' if kid else 'elem'
    R={ 'good_center':run('good',kid,'center'), 'good_t20':run('good',kid,'t20'), 'center_anytime':run('any',kid,'center'), 'sloppy_anywhere':run('any',kid,'rand') }
    good=max(R['good_center']['avg'], R['good_t20']['avg'])
    out[k]={n:{kk:v for kk,v in R[n].items() if kk!='L'} for n in R}
    out[k]['ratio_good_vs_sloppy']=round(good/R['sloppy_anywhere']['avg'],2)
    out[k]['ratio_good_vs_center_anytime']=round(good/R['center_anytime']['avg'],2)
    # 🪙 문턱: 「초등 봇」= 가운데+아무 때나 70% · 잘하는 30% 섞음 → 예전 같은 섞음의 🪙 평균과 같게
    if not kid:
        mix=R['center_anytime']['L'][:14000]+R['good_center']['L'][:6000]
        out[k]['mix_scores_pct']={q:sorted(mix)[int(len(mix)*q/100)] for q in (25,50,75,90)}
print(json.dumps({'C':C, **out}, ensure_ascii=False, indent=1))
json.dump({'C':C, **out}, open('dart_new_sim.json','w'), ensure_ascii=False, indent=1)
