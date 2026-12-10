"""/hy/now/<아이> 한 줄 크기 · 선생님 화면 하루 다운로드 추정 (계산 · 실제 Firebase 아님)"""
import json
S = {  # 공부 중 (막힘 없음)
 "study": {"n":"별사탕","t":"-Nx3k2a","w":"s","m":"d30","d":"G5-6 6-2","q":12,"tot":30,"ok":10,"ng":2,"h":"1101110111","li":1765432100000,"at":1765432112345},
 "stuck": {"n":"별사탕","t":"-Nx3k2a","w":"s","m":"d30","d":"G5-6 6-2","q":13,"tot":30,"ok":10,"ng":3,"h":"1011101110","x":{"w":"library","a":"도서관 → 서점","k":2},"li":1765432100000,"at":1765432112345},
 "town": {"n":"콩콩","t":"-Nx3k2a","w":"m","d":"⛲ 광장","p":[12,-4],"f":["토토","마루"],"li":1765432100000,"at":1765432112345},
 "run": {"n":"마루","t":"-Nx3k2b","w":"r","d":"Stage 4","sc":12400,"li":1765432100000,"at":1765432112345},
}
for k,v in S.items():
    js = json.dumps(v, ensure_ascii=False, separators=(",",":")).encode()
    sse = ('event: put\ndata: {"path":"/-Nkid00000001","data":' ).encode() + js + b'}\n\n'
    print(k, "JSON", len(js), "B · SSE 한 번", len(sse), "B")
avg = sum(len(('event: put\ndata: {"path":"/-Nkid00000001","data":').encode()+json.dumps(v,ensure_ascii=False,separators=(",",":")).encode()+b'}\n\n') for v in S.values())/len(S)
per_h = 3600/17.5
print("한 아이 1시간 쓰기 수", round(per_h))
for kids, hours, teachers in [(15,5,1),(30,5,2),(40,6,2)]:
    mb = kids*per_h*hours*avg*teachers/1e6
    print(f"지금 접속 {kids}명 · 선생님 화면 {hours}시간 열림 · 선생님 기기 {teachers}대 → 하루 {mb:.1f}MB ({mb/360*100:.1f}% of 360MB)")
# 아이 쪽 쓰기 응답(print=silent 없으면 같은 JSON 을 돌려받음)
for kids, hours in [(30,1.5)]:
    mb = kids*per_h*hours*(avg+300)/1e6
    print(f"(print=silent 없이) 아이 {kids}명 × 하루 {hours}시간 쓰기 응답 ≈ {mb:.1f}MB · silent 면 헤더만 ≈ {kids*per_h*hours*300/1e6:.1f}MB")
# /hy/msg 받기: 20초마다 GET (null 4B + 헤더 ~300B)
print("메시지 20초마다 읽기: 아이 30명 × 1.5시간 ≈ %.1fMB" % (30*180*1.5*0.3/1e3))
