"""P4 계획: 채팅 하루 다운로드 추정 (Firebase 무료 하루 360MB 안)
   글 크기는 실제 JSON 바이트로 재고(이 스크립트), 횟수는 chat.js 의 주기(코드로 봄)와 「하루 쓰는 모습」(짐작) 으로 곱함.
   요청 하나의 덧붙는 바이트(HTTP 머리 · TLS)는 400B 로 짐작(OVH). EventSource 한 사건 덧붙임은 30B.
   python3 load_est.py → 표 · load_est.json"""
import json

def b(o): return len(json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode())
now = 1765350000000
MSG = {"u": "k_0123456789ab", "n": "별사탕", "t": "t1a2b3c4d5", "tn": "돌고래반", "c": "BYUL1", "f": 3, "m": "마이타운 낚시터에서 만나자 5시에!", "at": now}
MSG_LONG = dict(MSG, m="가" * 60)
KEY = "mj3k2a1b_x7y8z9"
ON1 = {"n": "별사탕", "tn": "돌고래반", "f": 3, "s": "d30", "at": now}
DM = {"u": "k_0123456789ab", "n": "별사탕", "f": 3, "m": "내일 같이 낚시하자!", "at": now}
LET = {"u": "k_0123456789ab", "n": "별사탕", "c": "BYUL1", "f": 3, "m": "안녕! 오늘 너네 집 놀러 갔는데 정말 예뻤어. 다음엔 같이 낚시하자 🎣", "st": 2, "at": now}
NOWR = {"t": "t1a2b3c4d5", "at": now, "until": now + 3 * 3600e3}
DLIDX = {"at": now, "n": "별사탕", "un": 1}

msg = b({KEY: MSG}) - 2          # 한 글(키 포함)
msgL = b({KEY: MSG_LONG}) - 2
on1 = b({"k_0123456789ab": ON1}) - 2
OVH, EVO = 400, 30
sizes = dict(msg=msg, msg60=msgL, on1=on1, dm=b(DM) + 18, letter=b(LET) + 18, rosterNow=b(NOWR), dlidx=b(DLIDX) + 32)

# ── 하루 쓰는 모습 (짐작 · 바꿔 넣어 볼 것) ──
K = 40            # 하루 들어오는 아이(초등·중등 계정)
MSGS = 300        # 하루 큰 방 글
LIS = 10          # 글 하나를 실시간으로 받는 평균 기기 수(창을 연 아이 + My Town 에 있는 아이)
IDLE_MIN = 25     # 아이 한 명이 💬 단추가 보이는 화면(첫 화면·무엇을 할까요·랭킹·Daily 30 지도)에 있는 분
SETUP_MIN = 8     # 그중 「무엇을 할까요?」(townTag 15초마다) 화면 분
OPEN_MIN = 10     # 채팅 창을 열어 둔 분
OPENS = 5         # 하루 채팅 창 여는 횟수
TOWN_MIN = 30     # My Town 에 있는 분 (그동안 큰 방을 들음)
TOWN_IN = 2       # My Town 들어가는 횟수
ES_DEAD = 0.10    # 실시간(EventSource)이 끊겨 4초 읽기로 내려앉는 아이 비율(짐작 · 옛 아이패드·학원 와이파이)
DMS = 150         # 하루 둘이 방 글(새)
LETTERS = 60      # 하루 편지(새)

def row(name, per_kid, note):
    return dict(name=name, mb=round(per_kid * K / 1e6, 2), note=note)

cur = []
# peek: 30초마다 마지막 10개 (단추가 보일 때)
cur.append(row("peek 안 읽은 수(30초 · 10개)", IDLE_MIN * 2 * (10 * msg + OVH), "chat.js:88 peek · boot 30초"))
# onPut: 1분마다(바뀔 때) PUT → 응답에 같은 값이 돌아옴
cur.append(row("onPut 내 상태 쓰기(응답)", (IDLE_MIN + OPEN_MIN + TOWN_MIN) * 1 * (on1 + OVH), "chat.js:97 · 15초마다 부르고 1분마다만 씀"))
# onGet: 창 열림 15초마다 + 무엇을 할까요 15초마다 → /kchat/on 통째(K명)
cur.append(row("onGet 친구 상태 통째(15초)", (OPEN_MIN + SETUP_MIN) * 4 * (K * on1 + OVH), "chat.js:101 · open 15초 · townTag"))
# 창 열 때·마을 들어갈 때 처음 40개
cur.append(row("처음 40개(창 · 마을)", (OPENS + TOWN_IN) * (40 * msg + OVH + 2 * OVH), "chat.js:77 limitToLast=40 + 첫 poll 한 번 더"))
# 새 글을 실시간으로 받기
cur.append(row("새 글 실시간 받기", MSGS * LIS * (msg + EVO) / K, "글 × 듣는 기기"))
# 실시간이 끊긴 아이: 4초마다 40개 (다시 실시간으로 안 올라감)
cur.append(row("끊긴 뒤 4초 읽기(40개)", ES_DEAD * (OPEN_MIN + TOWN_MIN) * 15 * (40 * msg + OVH), "chat.js:79·82 · 끊기면 날이 바뀔 때까지 4초 읽기"))
# 학원 패드 설정 5분마다
cur.append(row("학원 패드 /hy/acon/pc 5분", 12 * (10 + OVH) / 4, "chat.js:318 · 학원 패드만(4명 중 1명 짐작)"))
# 선생님 시트 옮기기(Apps Script) — 1시간마다 7일 치를 다 읽음
arc = 24 * 7 * (MSGS * msg + 3 * OVH)
cur_arc = dict(name="Apps Script chatArc 1시간마다 7일 통째", mb=round(arc / 1e6, 2), note="Code.gs:1353 chatArc_ · chDayData_ 날마다 a·r·rep")

new = []
new.append(row("peek → 마지막 글 키만(shallow X · limitToLast=1) + 바뀌었을 때만 10개", IDLE_MIN * 2 * (1 * msg + OVH) + 10 * (10 * msg + OVH), "제안: 1개 읽고 키가 바뀌면 10개"))
new.append(row("onPut (그대로)", (IDLE_MIN + OPEN_MIN + TOWN_MIN) * 1 * (on1 + OVH), "print=silent 쓰면 응답 0B → 제안"))
new.append(row("onGet 15초 → 30초 · 창 열림만 · townTag 60초", (OPEN_MIN * 2 + SETUP_MIN * 1) * (K * on1 + OVH), "제안"))
new.append(row("처음 40개 → 30개 · 첫 poll 빼기", (OPENS + TOWN_IN) * (30 * msg + OVH), "제안"))
new.append(row("새 글 실시간 받기 (그대로)", MSGS * LIS * (msg + EVO) / K, ""))
new.append(row("끊긴 뒤: 10초마다 startAt 마지막 키(새 글만) · 1분 뒤 실시간 다시", ES_DEAD * (OPEN_MIN + TOWN_MIN) * 6 * (2 * msg + OVH), "제안"))
new.append(row("🔒 수업 잠금 /hy/roster/now (열 때 · 보낼 때 1분 캐시)", (OPENS + 20) * (sizes["rosterNow"] + OVH), "4-1"))
new.append(row("👫 둘이 방 목록 /kchat/dl/<나> (peek 때 · 60초)", IDLE_MIN * 1 * (3 * sizes["dlidx"] + OVH), "4-3"))
new.append(row("👫 둘이 방 열 때 30개 + 실시간", 3 * (30 * sizes["dm"] + OVH) + DMS * 2 * (sizes["dm"] + EVO) / K, "4-3 (방 하나 = 둘)"))
new.append(row("📮 편지 받은 함 /kchat/m/<나> (우체국·마을 들어갈 때)", (TOWN_IN + 2) * (5 * sizes["letter"] + OVH), "4-5"))
new.append(row("⚙️ /kchat/cfg(잠금·패드) 5분", 12 * (40 + OVH) / 1, "4-1 · 모든 기기"))
new_arc = dict(name="Apps Script chatArc — 새 글만(startAt) + 지울 날만 shallow", mb=round(24 * (MSGS / 24 * msg * 3 + 8 * OVH) / 1e6 + (DMS + LETTERS) * 300 / 1e6, 2), note="제안 · 둘이 방·편지도 시트로")

def tot(L): return round(sum(r["mb"] for r in L), 2)
out = dict(sizes=sizes, assume=dict(K=K, MSGS=MSGS, LIS=LIS, IDLE_MIN=IDLE_MIN, SETUP_MIN=SETUP_MIN, OPEN_MIN=OPEN_MIN, OPENS=OPENS, TOWN_MIN=TOWN_MIN, TOWN_IN=TOWN_IN, ES_DEAD=ES_DEAD, DMS=DMS, LETTERS=LETTERS, OVH=OVH),
           cur=cur, cur_arc=cur_arc, cur_total=round(tot(cur) + cur_arc["mb"], 2), new=new, new_arc=new_arc, new_total=round(tot(new) + new_arc["mb"], 2))
json.dump(out, open(__file__.replace(".py", ".json"), "w"), ensure_ascii=False, indent=1)
print("글 크기(B):", sizes)
print("\n지금 (하루 MB · 아이 %d명)" % K)
for r in cur + [cur_arc]: print("  %-48s %7.2f  %s" % (r["name"], r["mb"], r["note"]))
print("  합계", out["cur_total"], "MB  (360MB 의 %.1f%%)" % (out["cur_total"] / 3.6))
print("\nP4 뒤 (제안)")
for r in new + [new_arc]: print("  %-48s %7.2f  %s" % (r["name"], r["mb"], r["note"]))
print("  합계", out["new_total"], "MB  (360MB 의 %.1f%%)" % (out["new_total"] / 3.6))
