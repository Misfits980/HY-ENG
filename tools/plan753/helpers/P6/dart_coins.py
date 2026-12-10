# 🪙 문턱 다시 — 예전(지금 규칙) 섞음의 🪙 평균 = 새 규칙 섞음의 🪙 평균이 되게 (섞음 = 가운데+아무 때나 70% · 잘하는 30%)
import math, random, importlib.util, json
spec=importlib.util.spec_from_file_location('n','dart_new_sim.py')
src=open('dart_new_sim.py').read().split('random.seed(7)')[0]; ns={}; exec(src, ns)
def wobO(t): return (math.sin(t*1.7)*.07+math.sin(t*4.1)*.025, math.sin(t*2.3+1)*.07+math.cos(t*3.7)*.025)
def oldGame(good):
    s=0
    for _ in range(9):
        t0=random.random()*1000
        if good: t=min((math.hypot(*wobO(t0+k/60)),t0+k/60) for k in range(120))[1]
        else: t=t0
        w=wobO(t); s+=ns['score'](*w)
    return s
coins=lambda s,th: 9 if s>=th[0] else 7 if s>=th[1] else 5 if s>=th[2] else 3
random.seed(3); N=6000
old=[oldGame(False) for _ in range(int(N*.7))]+[oldGame(True) for _ in range(int(N*.3))]
oldC=sum(coins(s,(300,180,90)) for s in old)/len(old)
new=[ns['game']('any',False,'center')[0] for _ in range(int(N*.7))]+[ns['game']('good',False,'t20')[0] for _ in range(int(N*.3))]
best=None
for a in range(200,341,10):
  for b in range(100,a,10):
    for c in range(40,b,10):
      v=sum(coins(s,(a,b,c)) for s in new)/len(new); d=abs(v-oldC)
      # 고르는 기준: 평균이 같고 · 잘하는 아이만 9개
      if best is None or d<best[0]-1e-9 or (abs(d-best[0])<.02 and a>best[1][0]): best=(d,(a,b,c),v)
r={'old_coin_avg':round(oldC,2),'old_avg_score':round(sum(old)/len(old)),'new_thresholds':best[1],'new_coin_avg':round(best[2],2),'new_avg_score':round(sum(new)/len(new)),
   'stars_old':[250,150,80]}
print(json.dumps(r)); json.dump(r, open('dart_coins.json','w'))
