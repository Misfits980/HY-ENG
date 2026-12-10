# 타워 점프 — twStep 순서대로(1/90초 · 속도 먼저 줄이고 위치) 계산: 높이 · 공중 시간 · 멀리 (house.html:2264 TG 26 · TJV 9.3 · TSPD 4.4 · 코요테 0.13)
TG,TJV,TSPD,DT=26,9.3,4.4,1/90
def jump(v0, rise=0.0):
    y=0; v=v0; t=0; top=0; up=True
    while True:
        v=max(-28, v-TG*DT); y+=v*DT; t+=DT; top=max(top,y)
        if v<=0 and y<=rise: return top, t, t*TSPD
full=jump(TJV); print('평지 점프: 높이 %.3f · 공중 %.3f초 · 멀리 %.2f칸' % full)
for r in (1.0,1.3,1.5): print('단차 +%.1f 에 내려앉기: 공중 %.3f초 · 멀리 %.2f칸' % (r, jump(TJV, r)[1], jump(TJV, r)[2]))
import math; vcut=math.sqrt(2*TG*1.0); print('짧게 점프(높이 1.0) 처음 속도 = %.2f → 실제 %.3f · 멀리 %.2f칸' % (vcut, jump(vcut)[0], jump(vcut)[2]))
print('코요테 0.13초 = 달리며 %.2f칸 더' % (0.13*TSPD))
print('벽 점프: 높이 %.3f (TJV×1.12)' % jump(TJV*1.12)[0])
