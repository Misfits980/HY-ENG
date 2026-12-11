"""(v753 P1-B) 🟢 지금 접속 — 아이 기기 now.js (/hy/now 쓰기 · 선생님 말 받기 · 띠)
   기기 안 흉내(HY_FB_LOCAL) · 죽은 프록시 · HYNOW.force=1 (자동 시험에서는 원래 안 씀) · 아이 이름은 지어낸 별명만
   ① 첫 화면 → /hy/now/r1 = {n 토토, t t1, w h, li, at} · 친구 상태(chat.js stNow)도 HYNOW.mode() 하나
   ② Daily 30 3문제 → w s · m d30 · d(책 Stage) · q·tot·ok·ng · h(최근 ✓✕)
   ③ 처음 틀림(「한 번 더 골라 볼까요?」) → h 끝 0 · 아직 🆘 아님 → 또 틀림(정답 보기) → x.k=2 · x.w 단어 · x.a 고른 답 · x.s 문제 시작
      → 같은 단어 바로 다시(retry) = 🆘 그대로 · 거기서도 틀림 → 다른 단어 문제로 가면 x 없음(바로 씀)
   ④ 한 문제에 오래(시험은 C.STUCK 1.5초로 줄임) → x.k=1 · 맞히면 x 없음
   ⑤ 쓰기 간격: 15초+0~5초 → 시험은 1/5(3초+0~1초)로 줄여 12초 동안 3~4번 = 60초 동안 3~4번과 같음 · 처음 PUT 뒤에는 바뀐 칸만(PATCH 글자 수가 PUT 보다 작음)
   ⑥ 한 줄 JSON ≤ 260B (🆘 · 긴 이름 6자 · 반 id 20자 · 시험에서 실제로 쓴 🆘 줄) · 칸마다 자르는 길이 끝까지 채운 줄도 ≤ 480B(드묾 · 숫자 기록)
   ⑦ 화면 숨김(visibilitychange) → 지움 · 다시 보이면 다시 씀 · pagehide → 지움
   ⑧ 달리기 시작(startGame) → w r · d Stage · sc
   ⑨ 선생님 말 /hy/msg 💡 → 띠 글 · 받은 줄 지움 · 띠 자리 = 진행 막대 밑 · 싸움 그림을 8px 넘게 안 덮음 · 크기(390 26px·13.5px / 820 32px·16px)
      g=5 → 💎+5 · 하루 4번째는 💎 없음(알약도 없음) · 모르는 말 · 20분 넘은 말 = 안 띄움 · 같은 말 두 번 = 한 번
   ⑩ 선생님 기기(#0000) → 지우고 안 씀
   ⑪ 규칙 초안(tools/plan753/helpers/P7/rules_p1b_now.json)을 규칙 판정기(fbrules.js)로 — 위에서 실제로 쓴 줄 = 허락 · 모르는 칸 · w 목록 밖 · 말 4종 밖 · 💎 10 = 거부
   ⑫ 처음엔 쓸 아이가 없던 기기(이름 안 고름 · 학원 패드 로그인 전) → 이름이 생기면 다음 차례에 저절로 씀
   사진: out/now753/band_<폭>.png (시안 P1-1e 3차와 나란히 보기)"""
import asyncio, sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

OUTD = OUT + "now753/"; os.makedirs(OUTD, exist_ok=True)
ROSTER = {"t": {"t1": {"n": "돌고래반", "e": "🐬"}}, "k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}}}
SETUP = """async (R)=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', at:Date.now()}));
  try{ Voice.speak=()=>{}; }catch(e){} await FB.set('/hy/roster', R); await HyBoss.refresh(true);
  HYNOW.force=1; Object.assign(HYNOW.C, {TICK:3000, JIT:1000, GAP:500, BAND:600, STUCK:1500}); await HYNOW.write(); return HYNOW.who(); }"""
QSTART = "()=>{ StudyUI.open(); StudyUI.book='g34'; StudyUI.set='g34'; StudyUI.path(); StudyUI.start(0,false); }"
# 문제 화면까지 (카드 · 시작 단추 넘김) → 'q'
NEXT = """()=>{ const vis=e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0;}; const U=StudyUI, q=U.qs[U.i];
  if(U.locked){ document.getElementById('stCheck').click(); return 'click'; }
  if(q && q.t!=='intro' && [...document.querySelectorAll('#stQ .stOpt')].some(vis) && Array.isArray(q.opts) && q.opts.length && q.opts[0] && q.opts[0].en) return 'q';
  if(q && q.t!=='intro'){ return 'other'; }
  const c=[...document.querySelectorAll('button')].filter(vis).find(b=>/시작|알겠|계속/.test(b.textContent||'')); if(c){ c.click(); return 'click'; } return null; }"""
# 보기 고르기 문제에서 맞힘(true) / 틀림(false)
PICK = """(good)=>{ const U=StudyUI, q=U.qs[U.i]; const k=q.opts.findIndex(o=>o.en===q.w.en), B=[...document.querySelectorAll('#stQ .stOpt')];
  const j=good ? k : B.findIndex((b,i)=>i!==k && !b.disabled && !b.classList.contains('tried'));
  const t2=!!q.t2; B[j].click(); return {w:q.w.en, retry:!!q.retry, t2, txt:(B[j]||{}).textContent||''}; }"""
ROW = "()=>FB.get('/hy/now/r1')"
HIDE = "(h)=>{ Object.defineProperty(document, 'hidden', {configurable:true, get:()=>h}); document.dispatchEvent(new Event('visibilitychange')); }"

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    rows = []   # 실제로 쓴 줄 (규칙 초안 시험에 씀)
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for W, H in ((390, 844), (820, 1180), (1366, 900)):
            ctx = await br.new_context(viewport={"width": W, "height": H}, is_mobile=W < 1000, has_touch=W < 1000, service_workers="block")
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await boot(pg); E = pg.evaluate
            me = await E(SETUP, ROSTER)
            async def row(): return await E(ROW)
            async def flush(): await E("()=>HYNOW.write()"); return await row()
            if W == 390:
                ok(me and me.get("id") == "r1" and me.get("t") == "t1", "준비: 내 기기 = 명단 r1 토토 · 반 t1 %s" % me)
                # ① 첫 화면
                r = await row(); rows.append(r)
                ok(r and r.get("n") == "토토" and r.get("t") == "t1" and r.get("w") == "h" and isinstance(r.get("at"), int) and isinstance(r.get("li"), int) and "x" not in r, "① 첫 화면 → /hy/now/r1 = 토토 · t1 · 쉬는 중(h) %s" % r)
                ok(await E("()=>HYCHAT.stNow()===HYNOW.mode() && HYNOW.mode()==='home'"), "① 친구 상태 stNow = HYNOW.mode() (home)")
            # ② Daily 30 문제 화면까지
            await E(QSTART); await pg.wait_for_timeout(1200)
            st = None
            for _ in range(30):
                st = await E(NEXT)
                if st == "q": break
                if st == "other": await E(SOLVE, False)
                await pg.wait_for_timeout(700)
            ok(st == "q", "② %d 문제 화면(보기 고르기)까지 (%s)" % (W, st))
            if W == 390:
                ok(await E("()=>HYCHAT.stNow()==='d30'"), "② 친구 상태 = d30 (같은 판단)")
                done0 = await E("()=>StudyUI.done")
                for _ in range(3):   # 3문제 맞힘
                    await E(PICK, True); await pg.wait_for_timeout(250)
                    for _ in range(12):
                        s2 = await E(NEXT)
                        if s2 == "q": break
                        if s2 == "other": await E(SOLVE, False)
                        await pg.wait_for_timeout(500)
                r = await flush(); rows.append(r); U = await E("()=>({done:StudyUI.done, tot:StudyUI.total, ok:StudyUI.nOk, ng:StudyUI.wrong})")
                ok(r.get("w") == "s" and r.get("m") == "d30" and "3-4" in (r.get("d") or "") and r.get("tot") == U["tot"] and r.get("q") == U["done"] + 1 and r.get("ok") == U["ok"] and r.get("ng") == U["ng"],
                   "② Daily 30 → w s · m d30 · d %s · q %s/%s · ok %s · ng %s" % (r.get("d"), r.get("q"), r.get("tot"), r.get("ok"), r.get("ng")))
                ok((r.get("h") or "").endswith("111") and set(r.get("h")) <= {"0", "1"} and len(r.get("h")) <= 10, "② 최근 문제 h = %s (끝 3개 맞음)" % r.get("h"))
                # ③ 같은 문제 2번 틀림 (v624: 처음 틀리면 「한 번 더」 → 또 틀리면 정답 · 바로 다시)
                a = await E(PICK, False); await pg.wait_for_timeout(300)
                r = await flush(); ok(not a["t2"] and "x" not in r and r["h"].endswith("0") and await E("()=>StudyUI.qs[StudyUI.i].t2===1 && !StudyUI.locked"),
                   "③ 처음 틀림 → 「한 번 더」 · 아직 🆘 아님 · h 끝 0 (%s)" % r.get("h"))
                h1 = r["h"]
                b = await E(PICK, False); await pg.wait_for_timeout(300)
                r = await flush(); rows.append(r); x = r.get("x") or {}
                ok(b["t2"] and b["w"] == a["w"] and x.get("k") == 2 and x.get("w") == a["w"] and x.get("a") and x.get("a") in b["txt"].strip() and isinstance(x.get("s"), int) and x["s"] <= r["at"],
                   "③ 같은 문제 또 틀림(정답 보기) → x.k=2 · 단어 %s · 고른 답 %s" % (x.get("w"), x.get("a")))
                ok(r["h"] == h1, "③ 한 문제는 h 한 칸 (두 번째 틀림은 안 늘어남: %s)" % r["h"])
                await E("()=>document.getElementById('stCheck').click()"); await pg.wait_for_timeout(600)
                rq = await E("()=>{ const q=StudyUI.qs[StudyUI.i]; return {retry:!!q.retry, w:q.w && q.w.en}; }")
                r = await flush(); x = r.get("x") or {}
                ok(rq["retry"] and rq["w"] == a["w"] and x.get("k") == 2 and r["h"] == h1, "③ 같은 단어 바로 다시(retry) = 🆘 그대로 · h 그대로 (%s)" % rq)
                c = await E(PICK, False); await pg.wait_for_timeout(300)
                r = await flush(); x = r.get("x") or {}
                ok(c["retry"] and x.get("k") == 2 and x.get("w") == a["w"] and r["h"] == h1, "③ 바로 다시에서도 틀림 → 🆘 그대로 (k 2)")
                n0 = await E("()=>HYNOW.S.n")
                await E("()=>document.getElementById('stCheck').click()"); await pg.wait_for_timeout(1500)   # 다른 단어 문제 → 3초(시험 0.5초) 안에 바로 씀
                r = await row(); n1 = await E("()=>HYNOW.S.n"); w2 = await E("()=>{ const q=StudyUI.qs[StudyUI.i]; return q && q.w && q.w.en; }")
                ok("x" not in r and n1 > n0 and w2 != a["w"], "③ 다른 단어 문제로 가면 🆘 풀림 (바로 씀 %d번 · %s)" % (n1 - n0, w2))
                # ④ 한 문제에 오래
                for _ in range(12):
                    s2 = await E(NEXT)
                    if s2 == "q": break
                    if s2 == "other": await E(SOLVE, False)
                    await pg.wait_for_timeout(500)
                await pg.wait_for_timeout(3200)
                r = await row(); x = r.get("x") or {}; rows.append(r)
                ok(x.get("k") == 1 and x.get("w") and x.get("a") == "", "④ 한 문제에 오래 → x.k=1 · 단어 %s" % x.get("w"))
                await E(PICK, True); await pg.wait_for_timeout(1300); r = await row()
                ok("x" not in r, "④ 맞히면 x 없음")
                # ⑤ 쓰기 간격 · 바뀐 칸만
                await E("()=>{ HYNOW.S.n=0; HYNOW.S.b=0; }"); await pg.wait_for_timeout(12000)
                n = await E("()=>HYNOW.S.n"); ok(3 <= n <= 4, "⑤ 12초(시험 1/5 시간) 동안 쓰기 %d번 (= 60초 동안 3~4번)" % n)
                pb = await E("()=>{ const r=HYNOW.row(); return [JSON.stringify(r).length, HYNOW.S.b/Math.max(1,HYNOW.S.n)]; }")
                ok(pb[1] < pb[0] * 0.6, "⑤ 처음 뒤엔 바뀐 칸만 PATCH: 한 번 평균 %dB < 한 줄 %dB" % (pb[1], pb[0]))
                # ⑥ 크기 — 시험에서 실제로 쓴 🆘 줄 + 긴 이름(6자) · 반 id(20자 · FB.id 모양) / 칸마다 자르는 길이 끝까지
                sos = [x for x in rows if x and x.get("x")][0]
                heavy = dict(sos, n="별사탕별사탕", t="-Nx3k2aB_c9Qz1mPq7Lw")
                L = len(json.dumps(heavy, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
                ok(L <= 260, "⑥ 🆘 한 줄(긴 이름 · 반 id 20자) JSON %dB ≤ 260B" % L)
                big = await E("""()=>{ const s=HYNOW.S, o=s.x; s.x={w:'extraordinarily'.repeat(2), a:'아주아주아주긴뜻을고른답이에요아주아주아주', k:2, s:Date.now()};
                    const n0=localStorage.getItem('hyeng_nick'); localStorage.setItem('hyeng_nick','별사탕별사탕별사탕별사탕별사탕'); const r=HYNOW.row(); localStorage.setItem('hyeng_nick', n0); s.x=o; return r; }""")
                big["x"] = dict(big.get("x") or {}, w=big["x"]["w"][:24], a=big["x"]["a"][:20]) if big.get("x") else {"w": "x" * 24, "a": "가" * 20, "k": 2, "s": big["at"]}
                big["t"] = "가" * 24; big["d"] = "가" * 30
                rows.append(big)
                L2 = len(json.dumps(big, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
                ok(L2 <= 480 and len(big["n"]) <= 12, "⑥ 칸마다 끝까지 채운 줄(이름 12 · 반 24 · 곳 30 · 단어 24 · 고른 답 20 한글) JSON %dB ≤ 480B (드묾 · 보통 줄은 위)" % L2)
                # ⑦ 숨김 · pagehide
                await E(HIDE, True); await pg.wait_for_timeout(500)
                ok(await row() is None, "⑦ 화면 숨김 → /hy/now/r1 지움")
                await E(HIDE, False); await pg.wait_for_timeout(1500); r = await row()
                ok(r and r.get("w") == "s", "⑦ 다시 보이면 다시 씀 (w %s)" % (r or {}).get("w"))
                await E("()=>dispatchEvent(new Event('pagehide'))"); await pg.wait_for_timeout(500)
                ok(await row() is None, "⑦ pagehide → 지움")
                await pg.wait_for_timeout(4500)
            # ⑨ 선생님 말 — 문제 화면 위 띠
            await E("()=>FB.set('/hy/msg/r1/m1', {e:'tip', g:0, at:Date.now()})"); await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(350)
            bd = await E("""()=>{ const b=document.getElementById('hyTch'), q=b.getBoundingClientRect(), p=document.querySelector('#stLesson .stProg').getBoundingClientRect(), s=document.getElementById('stBt').getBoundingClientRect(), cs=getComputedStyle(b);
                const opt=[...document.querySelectorAll('#stQ .stOpt, #stQ .stCard, #stQ .stWord')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>0);
                return {t:b.textContent, on:b.classList.contains('on'), top:q.top, bot:q.bottom, h:q.height, pb:p.bottom, st:s.top, fs:cs.fontSize, bw:cs.borderTopWidth, over:Math.max(0, q.bottom-s.top), sh:q.top>=0 && q.bottom<=innerHeight,
                  hitQ:opt.some(r=>!(q.bottom<=r.top||r.bottom<=q.top||q.right<=r.left||r.right<=q.left)), msg:FB.get('/hy/msg/r1')}; }""")
            bd["msg"] = await E("()=>FB.get('/hy/msg/r1')")
            await pg.screenshot(path=OUTD + "band_%d.png" % W)
            want = (26, "13.5px") if W < 700 else (32, "16px")
            ok("천천히 다시 읽어 봐" in bd["t"] and "🧑‍🏫" in bd["t"] and bd["on"] and not bd["msg"], "⑨ %d 💡 말 → 띠 「%s」 · 받은 줄 지움" % (W, bd["t"]))
            ok(round(bd["h"]) == want[0] and bd["fs"] == want[1] and bd["bw"] == "2px", "⑨ %d 띠 높이 %s · 글 %s · 테 %s (시안 %s)" % (W, round(bd["h"]), bd["fs"], bd["bw"], want))
            ok(bd["top"] >= bd["pb"] and bd["over"] <= 8.5 and not bd["hitQ"], "⑨ %d 띠 자리: 진행 막대 밑(%d ≥ %d) · 싸움 그림 덮음 %dpx ≤ 8 · 문제·보기 안 가림" % (W, bd["top"], bd["pb"], bd["over"]))
            await pg.wait_for_timeout(1200)
            ok(await E("()=>document.getElementById('hyTch').hidden"), "⑨ %d 띠는 잠깐(시험 0.6초) 뒤 사라짐" % W)
            if W == 390:
                g0 = await E("()=>Wallet.gems()")
                pills = []
                for i in range(4):
                    await E("(i)=>FB.set('/hy/msg/r1/g'+i, {e:'clap', g:5, at:Date.now()})", i); await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(250)
                    pills.append(await E("()=>!!document.querySelector('#hyTch .gm')"))
                    if i == 0: await pg.screenshot(path=OUTD + "band_gem_390.png")
                    await pg.wait_for_timeout(1000)
                g1 = await E("()=>Wallet.gems()")
                ok(g1 - g0 == 15 and pills == [True, True, True, False], "⑨ g=5 → 💎+5 · 하루 3번까지 (+%d · 알약 %s)" % (g1 - g0, pills))
                lg = await E("()=>(Wallet.raw().log||[]).slice(-1)[0]")
                ok(lg and "선생님" in str(lg[2]), "⑨ 보석 기록 줄 「%s」" % (lg and lg[2]))
                await E("()=>{ FB.set('/hy/msg/r1/z1', {e:'party', g:5, at:Date.now()}); FB.set('/hy/msg/r1/z2', {e:'bye', g:0, at:Date.now()-30*60000}); }"); await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(300)
                ok(await E("()=>document.getElementById('hyTch').hidden") and not await E("()=>FB.get('/hy/msg/r1')"), "⑨ 모르는 말 · 30분 지난 말 = 안 띄우고 지움")
                await E("()=>{ const s=JSON.parse(localStorage.getItem('hyeng_now_seen')||'{}'); return FB.set('/hy/msg/r1/m1', {e:'come', g:0, at:Date.now()}); }"); await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(300)
                ok(await E("()=>document.getElementById('hyTch').hidden"), "⑨ 이미 받은 말(같은 id)이 또 와도 한 번만")
                # ⑧ 달리기
                await E("()=>{ StudyUI.close(); }"); await pg.wait_for_timeout(400)
                await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); G.set='elem'; G.diff='normal'; G.rule='normal'; G.lesson=null; G.tag=null; startGame(); }"); await pg.wait_for_timeout(2500)
                r = await flush(); rows.append(r)
                ok(r.get("w") == "r" and (r.get("d") or "").startswith("Stage ") and isinstance(r.get("sc"), int) and "m" not in r and "q" not in r, "⑧ 달리기 시작 → w r · %s · 점수 %s" % (r.get("d"), r.get("sc")))
                ok(await E("()=>HYCHAT.stNow()==='run'"), "⑧ 친구 상태 = run (같은 판단)")
                await E("()=>FB.set('/hy/msg/r1/r1', {e:'bye', g:0, at:Date.now()})"); await E("()=>HYNOW.poll()"); await pg.wait_for_timeout(300)
                tb = await E("()=>{ const b=document.getElementById('hyTch').getBoundingClientRect(); return [b.top, b.height, document.getElementById('hyTch').textContent]; }")
                ok("오늘은 여기까지" in tb[2] and 40 <= tb[0] <= 70, "⑧ 달리는 중에도 띠는 위쪽 (top %d)" % tb[0])
                await pg.screenshot(path=OUTD + "band_run_390.png")
                await E("()=>{ try{ G.running=false; }catch(e){} }")
                # ⑩ 선생님 기기
                await E("()=>{ localStorage.setItem('hyeng_tag','0000'); }"); r0 = await flush()
                n0 = await E("()=>HYNOW.S.n"); await pg.wait_for_timeout(5000); n1 = await E("()=>HYNOW.S.n")
                ok(r0 is None and n1 == n0 and await E("()=>HYNOW.who()") is None, "⑩ 선생님 기기(#0000) → 지우고 안 씀")
            await ctx.close()
        # 시험 아닌 기기(webdriver · force 없음)는 안 씀
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg)
        await pg.evaluate("async (R)=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', at:Date.now()})); await FB.set('/hy/roster', R); await HyBoss.refresh(true); }", ROSTER)
        await pg.wait_for_timeout(4000)
        ok(await pg.evaluate("()=>HYNOW.S.n") == 0 and await pg.evaluate(ROW) is None, "자동 시험(force 없음) = 안 씀 (다른 시험이 흔들리지 않게)")
        await ctx.close()
        # ⑫ 처음엔 쓸 아이가 없던 기기(이름 안 고름 · 학원 패드 로그인 전) → 나중에 이름이 생기면 다음 차례(15초+0~5초 · 시험 3~4초)에 저절로 씀
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg)
        w0 = await pg.evaluate("async (R)=>{ await FB.set('/hy/roster', R); await HyBoss.refresh(true); HYNOW.force=1; Object.assign(HYNOW.C, {TICK:3000, JIT:1000}); await HYNOW.write(); return [HYNOW.who(), HYNOW.S.n]; }", ROSTER)
        ok(w0[0] is None and w0[1] == 0 and await pg.evaluate(ROW) is None, "⑫ 이름 없는 기기 = 안 씀 %s" % w0)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', at:Date.now()})); }")
        r = None
        for _ in range(60):
            await pg.wait_for_timeout(100); r = await pg.evaluate(ROW)
            if r: break
        ok(r and r.get("n") == "토토", "⑫ 이름을 고르면 다음 차례에 저절로 씀 (write 안 불러도) %s" % r)
        await ctx.close(); await br.close()
    # ⑪ 규칙 초안
    rf = os.path.join(SITE, "tools", "plan753", "helpers", "P7", "rules_p1b_now.json")
    js = os.path.join(OUTD, "rows.json"); json.dump(rows, open(js, "w"), ensure_ascii=False)
    cp = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "now753_rules.js"), rf, js], capture_output=True, text=True, timeout=60)
    out = (cp.stdout + cp.stderr).strip(); print(out)
    ok(cp.returncode == 0 and out.splitlines()[-1].startswith("ALL OK"), "⑪ 규칙 초안 판정 (now753_rules.js)")
    e = real_errs(errs); ok(not e, "페이지 오류 없음 %s" % e[:3])
    print("ALL OK" if not bad else "BAD %d" % len(bad))

asyncio.run(main())
