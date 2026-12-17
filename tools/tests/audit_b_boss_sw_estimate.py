"""주간 보스 — 🛡 막기 반격으로 먼저 깎은 체력이 「휘두름 수(sw)」로 바뀌어, ⚔️ 1번만 휘두르고 「똑같이 나누기(⚔️ 3번 이상)」 보상 자격을 얻나 (audit 1차 · v742)

무엇을 보나
  아이 개인 패드(갤럭시 탭 크기 · 터치)에서 이번 주 새 보스(가짜 Firebase · 「똑같이 나누기」)를 연다. 이 아이 칸은 이번 주에 처음이라 sw(휘두른 수) 칸이 없다.
  공격 기회는 3개, 친구 한 명(지어낸 별명)은 이미 12번 휘둘러 깎아 두었다.
    첫 화면 보스 배지(#hbBan)를 손가락으로 누름 → 「⚔️ 싸우기!」 누름
    → 보스 내려찍기를 맞기 직전에 🛡 「막기」 단추를 손가락으로 누름 (2번 → 반격)
    → (그 사이 친구 태블릿이 보스를 거의 다 깎음 — 가짜 서버 값을 바꾸고, 싸우는 동안 8초마다 하는 다시 읽기로 이 기기가 받음)
    → ⚔️ 「공격」 단추를 손가락으로 딱 1번 눌러 보스를 쓰러뜨림 → 결과창 「닫기」 → 대기실에 「🎁 보상 받기」가 있으면 누름
  약속(v323 주석): 「sw = 휘두른 수 (반격은 안 셈)」 · 「똑같이 나누기 — ⚔️ 3번 이상 휘두른 친구만」.
  통과 = 서버 sw 칸 = 결과창 「휘두름」 수(1) · 1번 휘두른 아이에게는 🎁 보상 받기가 없고 「⚔️ 3번 이상 … (지금 1번)」 안내.
버그가 있으면
  HyBoss.add 의 「sw 칸이 없는 예전 기록 어림값」 (cur.sw==null && d>0 → d÷8 을 sw 에 더함) 이 이번 주 새 칸에도 붙는다.
  반격(add(…, sw 0))은 sw 칸을 안 만들어서 칸이 「sw 없음 + d>0」 이 되고, 다음 더하기에서 d÷8(완벽 반격 30 → 3) 이 휘두름으로 들어간다.
  → 「BAD 휘두름 1번인데 서버 sw=4 …」 · 「BAD ⚔️ 1번 휘두르고 💎 … 받음 (친구 몫 … → …)」 처럼 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」 로 찍음.
준비(가짜 서버 값 · 시계 · 기기 이름 저장 넣기)는 init_script / 가짜 서버로, 보스 공격을 「지금 시작」하는 것만 evaluate(harness 의 liveAtk 와 같은 일 ·
  boot 가 BossLive.manual 을 켜는 것처럼 보스가 저절로 치지 않게 함). 아이가 하는 일(배지 · 싸우기 · 🛡 막기 · ⚔️ 공격 · 닫기 · 🎁)은 모두 진짜 터치.
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
NOW = datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST)        # 수요일 오후 3시 (한국) — 이번 주 월요일 = 2026-11-16
_T0 = time.time()
DAY = "2026-11-18"
BID = "w2026-11-16"                                        # 이번 주 보스 칸 (HyBoss.mk: "w"+월요일)
KID = "k1"; NICK = "솔이"                                   # 지어낸 별명
FR = "k2"; FRN = "구름"                                     # 친구 (지어낸 별명) — 이미 12번 휘두름
STOCK0 = 3                                                 # 공부로 모은 공격 기회 3개 (📚 데일리 ss) — 이 시험은 1개만 씀
BLOCKS = 2                                                 # 🛡 막기 수 (v393 한도: 휘두름 0번이면 반격 2번까지)
ROWP = "/hy/dmg/%s/%s" % (BID, KID)
FRP = "/hy/dmg/%s/%s" % (BID, FR)
DB = {"hy": {
    "roster": {"t": {"a1": {"n": "1반", "e": "🍎"}}, "k": {KID: {"n": NICK, "t": "a1"}, FR: {"n": FRN, "t": "a1"}}},
    "boss": {"v": 2, "on": True, "from": "2026-11-02", "team": False, "split": "eq"},
    # 이번 주 새 칸 — 기회(ss)만 있고 sw 칸은 없음 (bump/moveStock 은 sw 를 안 씀)
    "dmg": {BID: {KID: {"ss": STOCK0, "d": 0, "n": NICK, "t": "all"},
                  FR: {"ss": 0, "d": 120, "sw": 12, "n": FRN, "t": "all", "on": {DAY: 120}}}},
}}

# ── 가짜 Firebase (.sv increment · timestamp 를 진짜처럼 풀어 씀 · 실시간 듣기는 503 → 읽기로 돎) — audit_b_boss_counter_reset.py 와 같음 ──
def db_get(path):
    o = DB
    for k in [x for x in path.split("/") if x]:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
def db_put(path, v):
    ks = [x for x in path.split("/") if x]; o = DB
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = v
def sv(path, v):
    if isinstance(v, dict) and ".sv" in v:
        s = v[".sv"]
        if s == "timestamp": return int((NOW.timestamp() + (time.time() - _T0)) * 1000)   # (v754) 서버 시각 = 시험 속 「진짜 지금」(기기 시계를 NOW 로 맞춘 것과 같은 때) — 게임이 서버 시각(HYT)을 쓰게 되어 진짜 시계를 주면 날짜가 어긋남 · 판정은 그대로
        if isinstance(s, dict) and "increment" in s:
            cur = db_get(path); return (cur if isinstance(cur, (int, float)) else 0) + s["increment"]
    if isinstance(v, dict): return {k: sv(path + "/" + k, x) for k, x in v.items()}
    return v
def apply(m, path, body):
    if m == "PATCH" and isinstance(body, dict):
        out = {}
        for k, x in body.items(): out[k] = sv(path + "/" + k, x); db_put(path + "/" + k, out[k])
        return out
    out = sv(path, body); db_put(path, out); return out
async def fake(r):
    url = r.request.url
    if "firebasedatabase.app" in url or "firebaseio.com" in url:
        full = re.sub(r"^https://[^/]+", "", url); path = full.split("?")[0]; qs = full.split("?")[1] if "?" in full else ""
        path = path[:-5] if path.endswith(".json") else path
        m = r.request.method
        if "text/event-stream" in (r.request.headers.get("accept") or ""): return await r.fulfill(status=503, body="no")
        body = None
        if m in ("PUT", "PATCH"):
            try: body = json.loads(r.request.post_data or "null")
            except Exception: body = None
        if path == "/hy/ok": return await r.fulfill(status=200, body="true", content_type="application/json")
        if m == "GET":
            v = db_get(path)
            if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
            return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
        if m in ("PUT", "PATCH"):
            out = apply(m, path, body)
            return await r.fulfill(status=200, body=json.dumps(out), content_type="application/json")
        if m == "POST":
            k = "-T%d%04d" % (int(time.time() * 1000), random.randint(0, 9999)); db_put(path + "/" + k, json.loads(r.request.post_data or "null"))
            return await r.fulfill(status=200, body=json.dumps({"name": k}), content_type="application/json")
        if m == "DELETE": db_put(path, None); return await r.fulfill(status=200, body="null", content_type="application/json")
        return await r.fulfill(status=400, body="x")
    return await route(r)

# 새 기기 준비 — 아이 개인 패드: 기기 이름 = 명단 이름 · 명단 줄에 묶여 있음(hyeng_me)
INIT = ("try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_me', %s); } }catch(e){}"
        % (json.dumps(NICK), json.dumps(json.dumps({"id": KID, "at": int(NOW.timestamp() * 1000)}))))

ROW = lambda: dict(db_get(ROWP) or {})

# 보스가 지금 내려찍기(그림자 = 내 칸) 공격을 시작 → 맞는 시각(performance.now 기준)까지 남은 ms
LAUNCH = """()=>{ const S=BossLive.S; if(!S) return null; S.hold=false; S.A=null; BossLive.clear(); BossLive.launch(performance.now(), 'slam'); const A=S.A; window._auHt = A ? A.hits[0].t : 0; return A ? A.hits[0].t-performance.now() : null; }"""
# 맞기 「lead」 ms 전까지 기다렸다가 돌아옴 (돌아오자마자 파이썬이 🛡 를 터치)
WAIT_TO = """async(lead)=>{ const S=BossLive.S, A=S && S.A; if(!A) return null; const h=A.hits[0]; const w=h.t-performance.now()-lead; if(w>0) await new Promise(r=>setTimeout(r, w)); return h.t-performance.now(); }"""
JUDGED = """()=>{ const S=BossLive.S, A=S && S.A; if(A && !A.done[0]) return 0; const e=document.getElementById('bpRes'); return (e ? e.textContent : '?'); }"""   # 판정 뒤 화면에 뜬 글 (✨ 완벽! · 🛡 막았다! · 💥 앗!)
# 이 기기가 본 값 (읽기만)
SEE = """([kid, fr])=>{ const B=HyBoss.B, D=HyBoss.D||{}, me=D[kid]||{}, f=D[fr]||{}, G=HyBoss.group(D, kid, me.n);
  return {d:me.d|0, sw:(me.sw==null?null:me.sw), swOf:HyBoss.swOf(G), swOk:HyBoss.swOk(B, G), frd:f.d|0, hp:HyBoss.state('all').hp, max:HyBoss.state('all').max,
          gems:Wallet.gems(), bossGems:B ? B.gems|0 : 0, frCan:HyBoss.can(B, D, {id:fr, n:f.n}), meCan:HyBoss.can(B, D, {id:kid, n:me.n})}; }"""

async def tap_sel(pg, sel, timeout=10000):
    await pg.wait_for_selector(sel, state="visible", timeout=timeout)
    await pg.locator(sel).first.tap()

async def main():
    errs = []
    out = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            await ctx.route("**/*", fake)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await pg.clock.install(time=NOW)
            await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
            b = pg.locator("#btnNewsOk")
            if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ try{ BossLive.manual=true; }catch(e){} }")   # boot() 와 같음 — 보스가 저절로 치지 않음 (공격은 시험이 하나씩 시작)

            await pg.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pg.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=20000)
            st = await pg.evaluate("()=>({B:HyBoss.B && HyBoss.B.id, split:HyBoss.B && HyBoss.B.split, me:(Kid.me()||{}).id, stock:HyBoss.stock('%s'), mode:FB.mode()})" % KID)
            print("준비:", json.dumps(st, ensure_ascii=False), flush=True)
            if st["B"] != BID or st["me"] != KID or st["stock"]["s"] != STOCK0 or st["split"] != "eq":
                print("시험 준비 실패 — 보스 칸·아이·처음 기회·나누기가 예상과 다름", st); sys.exit(2)
            gems0 = await pg.evaluate("()=>Wallet.gems()")

            # ── 첫 화면 보스 배지 → 보스 화면(대기실) → 「⚔️ 싸우기!」 ──
            await pg.locator("#hbBan").tap()
            await pg.wait_for_selector("#wbView [data-wbf='fight']", state="visible", timeout=10000); await pg.wait_for_timeout(1200)
            await tap_sel(pg, "#wbView [data-wbf='fight']")
            await pg.wait_for_selector("#bpCtl [data-bp='shield']", state="visible", timeout=15000); await pg.wait_for_timeout(700)
            sh = await pg.locator("#bpCtl [data-bp='shield']").bounding_box()
            sx, sy = sh["x"] + sh["width"] / 2, sh["y"] + sh["height"] / 2

            # ── 🛡 막기 2번 (진짜 터치) — 반격만, 휘두름 0번 ──
            res = []
            for bi in range(BLOCKS):
                t = await pg.evaluate(LAUNCH)
                if t is None: print("시험 준비 실패 — 보스 공격을 시작하지 못함"); sys.exit(2)
                await pg.evaluate(WAIT_TO, 210)                    # 맞기 0.21초 전 (터치가 닿기까지 0.1초쯤 → 완벽(±0.15초) 또는 막기)
                await pg.touchscreen.tap(sx, sy)                   # 🛡 막기
                r = None
                for _ in range(30):
                    r = await pg.evaluate(JUDGED)
                    if r and r != 0: break
                    await pg.wait_for_timeout(60)
                res.append(r)
                await pg.wait_for_timeout(1100)                    # 방패 다시 쓸 때까지 + 서버 더하기
                row = ROW()
                print(f"   🛡 막기 {bi + 1}: {r} · 서버 칸 d={row.get('d')} sw={row.get('sw')}", flush=True)
            row = ROW(); d_blk = row.get("d") or 0; sw_blk = row.get("sw")
            out["after_blocks"] = (d_blk, sw_blk)
            if not d_blk > 0:
                print("시험 준비 실패 — 막기 반격이 한 번도 안 들어감 (터치 시각이 어긋남?)", res); sys.exit(2)

            # ── 그 사이 친구 태블릿이 보스를 거의 다 깎음 (가짜 서버 값) → 싸우는 동안 8초마다 하는 다시 읽기로 이 기기가 받을 때까지 기다림 ──
            mx = (await pg.evaluate(SEE, [KID, FR]))["max"]
            fr = dict(db_get(FRP)); fr_d = mx - d_blk - 3          # 남은 체력 3 — ⚔️ 1번(8 이상)이면 쓰러짐
            fr["d"] = fr_d; fr["on"] = {DAY: 400}; db_put(FRP, fr)
            ok = False
            for _ in range(40):
                s = await pg.evaluate(SEE, [KID, FR])
                if s["frd"] == fr_d: ok = True; break
                await pg.wait_for_timeout(500)
            if not ok: print("시험 준비 실패 — 친구가 깎은 체력을 이 기기가 다시 읽지 못함", s); sys.exit(2)
            print(f"   친구 칸을 받음 — 보스 남은 체력 {s['hp']} / {s['max']}", flush=True)

            # ── ⚔️ 공격 1번 (진짜 터치) → 쓰러뜨림 → 결과창 ──
            await tap_sel(pg, "#bpCtl [data-bp='atk']")
            await pg.wait_for_selector("#wbRes", state="visible", timeout=10000); await pg.wait_for_timeout(500)
            nums = await pg.locator("#wbRes .wbResS b").all_text_contents()
            head = (await pg.locator("#wbRes h3").inner_text()).strip()
            print(f"   결과창: {head} · [휘두름, 깎은 체력, 막음, 맞음] = {nums}", flush=True)
            await tap_sel(pg, "#wbRes [data-wbf='rx']")
            await pg.wait_for_selector("#wba", state="detached", timeout=10000)
            await pg.wait_for_timeout(1500)                        # 더하기(PATCH)가 서버에 닿을 때까지
            row = ROW(); s1 = await pg.evaluate(SEE, [KID, FR])
            out["row"] = row; out["s1"] = s1; out["swings"] = int(nums[0]); out["head"] = head
            print(f"   서버 칸 d={row.get('d')} sw={row.get('sw')} · 이 기기 swOf={s1['swOf']} swOk={s1['swOk']} · 친구 몫 💎{s1['frCan']} · 내 몫 💎{s1['meCan']}", flush=True)

            # ── 대기실: 🎁 보상 받기가 있으면 누름 ──
            claim = pg.locator("#wbView [data-bossclaim='1']")
            sw_note = pg.locator("#wbView .wbSwN")
            out["claim_btn"] = await claim.count() > 0 and await claim.first.is_visible()
            out["sw_note"] = (await sw_note.first.inner_text()).strip() if await sw_note.count() else ""
            if out["claim_btn"]:
                out["claim_txt"] = (await claim.first.inner_text()).strip()
                await claim.first.tap()
                for _ in range(30):
                    if (await pg.evaluate("()=>Wallet.gems()")) != gems0: break
                    await pg.wait_for_timeout(200)
                await pg.wait_for_timeout(500)
            out["gems"] = await pg.evaluate("()=>Wallet.gems()") - gems0
            print(f"   대기실: 🎁 버튼 {'있음 「' + out.get('claim_txt', '') + '」' if out['claim_btn'] else '없음'} · 안내 「{' '.join(out['sw_note'].split())}」 · 받은 💎 {out['gems']}", flush=True)
            await ctx.close()
        finally:
            await br.close()

    re_ = real_errs(errs)
    print("errs", re_[:8], flush=True)
    sw_srv = out["row"].get("sw") or 0; swings = out["swings"]; s1 = out["s1"]
    if swings != 1 or "쓰러뜨" not in out["head"]:
        print("시험 준비 실패 — ⚔️ 1번으로 쓰러뜨리지 못함", swings, out["head"]); sys.exit(2)
    bad = []
    if sw_srv != swings:
        bad.append(f"BAD 휘두름 {swings}번인데 서버 sw={sw_srv} — 🛡 반격으로 먼저 깎은 체력(막기 뒤 d={out['after_blocks'][0]}, sw 칸 {out['after_blocks'][1]})이 「예전 기록 어림값 d÷8」로 휘두름에 더해짐")
    if out["gems"] > 0 or s1["swOk"]:
        bad.append(f"BAD ⚔️ {swings}번 휘두르고 「똑같이 나누기 — ⚔️ {3}번 이상」 자격 (swOk={s1['swOk']}) · 💎 {out['gems']} 받음 · 12번 휘두른 친구 몫 💎{s1['bossGems']} → 💎{s1['frCan']}")
    if bad:
        for x in bad: print(x, flush=True)
        sys.exit(1)
    print(f"OK 휘두름 {swings}번 = 서버 sw {sw_srv} · 3번 못 채워 보상 없음 (안내 「{' '.join(out['sw_note'].split())}」) · 친구 몫 💎{s1['frCan']}", flush=True)

asyncio.run(main())
