# 지금 다트(wob) — 가운데 조준 + 아무 때나 떼기 · 잘하는 봇(흔들림 0 근처에서 떼기) 계산
import math, random
SEG=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
def wob(t): return (math.sin(t*1.7)*.07+math.sin(t*4.1)*.025, math.sin(t*2.3+1)*.07+math.cos(t*3.7)*.025)
def score(x,y):
    r=math.hypot(x,y)
    if r<=.037: return 50,'bull'
    if r<=.094: return 25,'bull'
    if r>1: return 0,'miss'
    a=math.atan2(x,y); a+= 2*math.pi if a<0 else 0
    n=SEG[round(a/(math.pi/10))%20]
    if .582<=r<=.629: return n*3,'t'
    if r>=.953: return n*2,'d'
    return n,'s'
N=200000; random.seed(1)
mx=0; bull=0; be=0; tot=0
for i in range(N):
    t=random.random()*1000
    w=wob(t); r=math.hypot(*w); mx=max(mx,r)
    s,k=score(*w); tot+=s
    if k=='bull': bull+=1
    if s==50: be+=1
print('max wobble radius', round(mx,4))
print('center+anytime: BULL+ %', round(bull/N*100,1), "bull's-eye %", round(be/N*100,1), 'avg/dart', round(tot/N,1), '9darts', round(tot/N*9))
# 트리플20 노리기(조준 0, .6055) 아무 때나
tot=0; t20=0
for i in range(N):
    t=random.random()*1000; w=wob(t); s,k=score(w[0], .6055+w[1]); tot+=s; t20+= (s==60)
print('aim T20 anytime: avg', round(tot/N,1), 'T20 %', round(t20/N*100,1))
# 잘하는 봇: 가운데 조준, 흔들림 반지름이 가장 작을 때(0~2초 안) 떼기
tot=0; be=0
for i in range(5000):
    t0=random.random()*1000; best=min((math.hypot(*wob(t0+k*0.016)),k) for k in range(125))
    w=wob(t0+best[1]*0.016); s,k=score(*w); tot+=s; be+=(s==50)
print('good bot (center, wait<=2s for min wobble): avg', round(tot/5000,1), "bull's-eye %", round(be/5000*100,1))
