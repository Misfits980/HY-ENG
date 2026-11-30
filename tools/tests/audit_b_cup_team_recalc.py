"""팀 대항전 지난주 우승 💎10 — 월요일에 명단이 바뀌면 지난주 팀을 「지금 명단」으로 다시 나눠서 엉뚱한 아이가 받음 (audit 1차 · v742)

무엇을 보나
  지난주(월~일) 명단은 10명(지어낸 별명 · 모두 「A1」반 · 초등). 지난주 팀은 2팀이고,
  지난주 수요일 점수: 이긴 팀 아이들 각 20문제 · 진 팀 아이들 각 10문제 → 이긴 팀이 확실한 1등.
    ① 월요일 아침: 이긴 팀 아이 P 가 자기 기기에서 첫 화면 실시간 줄 → 🏆 전체 랭킹 → 🎲 팀 대항 탭을 누름 → 💎10 (준비 확인)
    ② 월요일 낮: 선생님이 새 친구 1명을 명단에 넣음 (가짜 서버 /hy/roster/k 에 한 줄 더 — 서버 상태 준비)
    ③ P 와 같은 팀이었던(지난주 이긴 팀) 아이 X 가 자기 기기에서 똑같이 눌러 봄 → 💎10 을 받아야 함
    ④ 지난주 진 팀 아이 Y 가 자기 기기에서 똑같이 눌러 봄 → 💎 를 받으면 안 됨
  X·Y 는 시험이 Cup 과 같은 셈(hash(월요일|id) 로 줄 세워 번갈아 나눔)을 파이썬으로 해서,
  새 친구가 들어오면 팀이 갈리는 아이로 고른다(새 친구 id 는 그런 경우가 나올 때까지 바꿔 봄).
  누르기는 모두 page.click. 가짜 서버(HY_FB_LOCAL)의 명단·지난주 점수·순위 서버 답(hyeng_board, 실시간 줄을 띄우려고)만 저장 넣기로 준비.
  기기 사이의 「서버」는 hyeng_fb_local 을 다음 기기에 옮겨 넣어 흉내 낸다.

버그가 있으면
  Cup.prize 가 지난주 팀을 지금 명단(HyBoss.kids())으로 다시 나눠서, X 는 「지난주 진 팀」으로 바뀌어 💎 를 못 받고
  Y 는 「지난주 이긴 팀」으로 바뀌어 💎10 을 받음 →
  「BAD 명단에 새 친구 하나 넣었더니 지난주 우승 💎 가 바뀜 — 이긴 팀 X 💎0 · 진 팀 Y 💎10 …」 찍고 exit 1.
  고쳐지면(지난주 팀·우승 팀을 서버에 한 번 적어 두고 모두 그것을 읽음 · 또는 그 주 명단으로 정함)
  P 💎10 · X 💎10 · Y 💎0 → 「OK …」 exit 0.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime
from playwright.async_api import async_playwright

KST = datetime.timezone(datetime.timedelta(hours=9))
today = datetime.datetime.now(KST).date()
THIS_MON = today - datetime.timedelta(days=today.weekday())
LAST_MON = (THIS_MON - datetime.timedelta(days=7)).isoformat()
WED = (THIS_MON - datetime.timedelta(days=5)).isoformat()          # 지난주 수요일

NAMES = ["하늘", "별이", "바다", "구름", "달이", "해님", "솔이", "봄이", "산이", "강이"]   # 지어낸 별명
IDS = ["k%02d" % (i + 1) for i in range(len(NAMES))]
NM = dict(zip(IDS, NAMES))
NEW_NAME = "새친구"
TN = ["🦁 사자팀", "🐬 돌고래팀", "🐯 호랑이팀", "🦊 여우팀", "🐼 판다팀", "🐲 용팀"]

# ── Cup.hash · Cup.teams 와 같은 셈 (X·Y 고르기용) ──
def fnv(s):
    h = 2166136261
    b = s.encode("utf-16-le")                                        # charCodeAt = UTF-16 한 칸씩
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8); h = (h * 16777619) & 0xffffffff
    return h

def teams(mon, ids):
    ids = sorted(ids)
    n = max(2, min(6, int(len(ids) / 6 + 0.5)))
    order = sorted(ids, key=lambda k: (fnv(mon + "|" + k), k))
    T = [[] for _ in range(n)]
    for i, k in enumerate(order): T[i % n].append(k)
    return T

def winners(T, pts):
    av = [sum(pts.get(k, 0) for k in t) / len(t) for t in T]
    top = max(av)
    return [i for i, a in enumerate(av) if abs(a - top) < 1e-9 and sum(pts.get(k, 0) for k in T[i]) > 0], av

OLD = teams(LAST_MON, IDS)
PTS = {}
for k in OLD[0]: PTS[k] = 20                                       # 지난주 이긴 팀(0번) 각 20
for k in OLD[1]: PTS[k] = 10                                       # 진 팀(1번) 각 10
OW, _ = winners(OLD, PTS)
assert OW == [0], OW
OLD_WIN = set(OLD[0])

pick = None
for j in range(11, 200):
    nid = "k%02d" % j
    NEW = teams(LAST_MON, IDS + [nid])
    NW, nav = winners(NEW, PTS)
    nwin = set(k for i in NW for k in NEW[i])
    xs = [k for k in OLD[0] if k not in nwin]                        # 지난주 이겼는데 새 셈에서는 진 팀
    ys = [k for k in OLD[1] if k in nwin]                            # 지난주 졌는데 새 셈에서는 이긴 팀
    ps = [k for k in OLD[0] if k not in xs]
    if xs and ys and ps:
        pick = (nid, NEW, nav, xs[0], ys[0], ps[0]); break

def ts(T): return " / ".join("[" + ",".join(NM.get(k, NEW_NAME) for k in t) + "]" for t in T)

ROSTER = {"t": {"a1": {"n": "A1", "e": "🍎"}}, "k": {k: {"n": NM[k], "t": "a1"} for k in IDS}}
FB0 = {"hy": {"roster": ROSTER, "day": {WED: {k: {"n": NM[k], "so": PTS[k]} for k in IDS}}}}

def board(who):
    return {"t": 0, "boards": {"study": [{"nick": "하늘", "score": 120, "mv": 0}], "words": [], "run": [], "me": {}, "who": who, "ws": 0}}

async def main():
    if not pick:
        print("FAIL 시험 준비 — 새 친구를 넣어 팀이 갈리는 경우를 못 찾음"); return 2
    nid, NEW, nav, X, Y, P = pick
    print("지난주 월요일 %s · 지난주 팀(10명) %s · 점수 이긴 팀 각 20 / 진 팀 각 10" % (LAST_MON, ts(OLD)))
    print("새 친구(%s) 넣은 뒤 같은 셈 %s · 평균 %s" % (nid, ts(NEW), [round(a, 1) for a in nav]))
    print("P=%s(지난주 이긴 팀) · X=%s(지난주 이긴 팀) · Y=%s(지난주 진 팀)" % (NM[P], NM[X], NM[Y]))
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            async def dev(nick, fb, name):
                ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
                init = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
                        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_fb_local', %s);"
                        " const b=%s; b.t=Date.now(); localStorage.setItem('hyeng_board', JSON.stringify(b)); } }catch(e){}"
                        % (json.dumps(nick), json.dumps(fb), json.dumps(board(nick))))
                await ctx.add_init_script(init)
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
                pg.on("console", lambda m: errs.append(name + ": " + m.text) if m.type == "error" else None)
                await boot(pg)
                return ctx, pg

            async def turn(fb, kid, label):
                """kid 의 기기를 켜서 첫 화면 실시간 줄 → 🏆 전체 랭킹 → 🎲 팀 대항 → 받은 우승 💎"""
                ctx, pg = await dev(NM[kid], fb, label)
                await pg.wait_for_timeout(500)
                await pg.wait_for_selector("#lrBar:not([hidden])", timeout=15000)
                await pg.click("#lrBar"); await pg.wait_for_selector("#lrPanel [data-all]", timeout=8000)
                await pg.click("#lrPanel [data-all]"); await pg.wait_for_selector("#scRank.on", timeout=8000)
                await pg.click("#selRankDiff .opt[data-v=cup]")
                for _ in range(80):
                    if await pg.locator("#kidAsk [data-ka=y]").count():
                        await pg.click("#kidAsk [data-ka=y]")
                    if await pg.locator("#scRank .cupHd").count(): break
                    await pg.wait_for_timeout(150)
                await pg.wait_for_timeout(500)
                pz = await pg.evaluate("()=>{ const e=document.querySelector('#scRank .cpPrize'); return e ? e.textContent : ''; }")
                mt = await pg.evaluate("()=>{ const e=document.querySelector('#scRank .cpMe'); return e ? e.textContent.slice(0,70) : ''; }")
                me = await pg.evaluate("()=>{ const m=Kid.me(); return m && m.id; }")   # 명단이 늦게 오면 처음엔 기기 id(d…) → 화면이 뜬 뒤에 봄
                gem = await pg.evaluate("()=>Wallet.log().filter(r=>/^팀 대항전 우승/.test(String(r[2]||''))).reduce((a,r)=>a+(r[1]|0),0)")
                st = await pg.evaluate("()=>localStorage.getItem('hyeng_fb_local')")
                print("  [%s] 기기 아이 %s · %s | %s → 우승 💎 %s" % (label, me, pz or "(우승 💎 줄 없음)", mt, gem))
                await ctx.close()
                return gem, st, me

            # ① 월요일 아침 — 명단 바뀌기 전, 이긴 팀 P
            print("① 월요일 아침 (명단 10명) — 지난주 이긴 팀 %s" % NM[P])
            gP, fb, mP = await turn(json.dumps(FB0), P, "P " + NM[P])
            # ② 선생님이 새 친구를 명단에 넣음 (가짜 서버 상태)
            S = json.loads(fb)
            S["hy"]["roster"]["k"][nid] = {"n": NEW_NAME, "t": "a1"}
            fb = json.dumps(S)
            print("② 선생님이 명단에 새 친구 1명(%s) 넣음 → 11명" % nid)
            # ③ 지난주 이긴 팀 X
            print("③ 지난주 이긴 팀 %s" % NM[X])
            gX, fb, mX = await turn(fb, X, "X " + NM[X])
            # ④ 지난주 진 팀 Y
            print("④ 지난주 진 팀 %s" % NM[Y])
            gY, fb, mY = await turn(fb, Y, "Y " + NM[Y])
        finally:
            await br.close()

    print("errs", real_errs(errs)[:6])
    if (mP, mX, mY) != (P, X, Y):
        print("FAIL 시험 준비 — 기기 아이가 명단 아이와 안 붙음 %s" % [mP, mX, mY]); return 2
    if gP != 10:
        print("FAIL 시험 준비 — 명단 바뀌기 전 이긴 팀 %s 이 💎10 을 못 받음 (%s) · 화면 흐름이 바뀌었는지 확인" % (NM[P], gP)); return 2
    if gX != 10 or gY != 0:
        print("BAD 명단에 새 친구 하나 넣었더니 지난주 우승 💎 가 바뀜 — 같은 이긴 팀인데 %s 💎%s(명단 전) · %s 💎%s(명단 후) · 진 팀 %s 💎%s (지난주 팀을 지금 명단으로 다시 나눔)"
              % (NM[P], gP, NM[X], gX, NM[Y], gY))
        return 1
    print("OK 명단이 바뀌어도 지난주 이긴 팀 %s·%s 💎10 · 진 팀 %s 💎0" % (NM[P], NM[X], NM[Y]))
    return 0

sys.exit(asyncio.run(main()))
