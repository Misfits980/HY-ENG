"""(v743) 🏠 첫 화면 왼쪽 위 = 내 얼굴(초록 ✓) + 주간 보스 고리 한 캡슐 (시안 2 D)
   사용자: 「작지만 확인 가능하고 로그인되어 있다를 보여 주고 싶어」 · 「서버가 많이 부하가 될까?」 → 상태는 기기 안 값만
   ① 켤 때 2.5초 펼침(이름 · ✅ 로그인 · ☁️ 저장됨) → 작게 접힘 · 보스 고리가 같은 캡슐
   ② 누르면 확인 카드(아이디 · 마지막 저장 · 닫기 · 로그아웃 2초 꾹) — 펼치기·카드·여러 번 눌러도 서버 요청 0
   ③ 저장 중(0.4초 넘으면 노랑) · 인터넷 끊김/저장 실패(주황) · 다시 연결되면 초록
   ④ 게스트 = 점선 🙋 + 🔑 + 「게스트 · 눌러서 로그인」 → 로그인 화면 · 선생님 기기 = 캡슐 없이 예전 보스 자리
   ⑤ 360×640 · 390×844 · 820×1180 · 1180×820: 화면 안 · 오른쪽 위 단추와 안 겹침 (펼쳤을 때도)"""
import asyncio, sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright
OUTD = OUT + "top743/"; os.makedirs(OUTD, exist_ok=True)
ACC = """()=>{ localStorage.setItem('hyeng_acct', JSON.stringify({uid:'u1', dk:'devTAB12', ds:'dsx', tok:'T', exp:Date.now()+30*864e5, id:'gureumgureum', n:'하늘별', tag:'1234'}));
  localStorage.setItem('hyeng_acct_sync', JSON.stringify({uid:'u1', rev:1, h:'x', at:Date.now()-20000})); localStorage.setItem('hyeng_nick','하늘별'); }"""
BOSS = """()=>{ const hb=document.getElementById('hbBan'); if(!hb) return; hb._h='t'; hb.innerHTML='<span class="hbRing" style="--hp:72"><img src="assets/boss/hb1.webp" alt=""></span><b class="hbChip">⚔️3</b><span class="hbL">주간 보스</span><small class="hbT">⏰ 2일</small>'; hb.hidden=false; hb.classList.add('hot'); }"""
GEO = """()=>{ const r=e=>{ if(!e) return null; const b=e.getBoundingClientRect(); return b.width ? {l:b.left, r:b.right, t:b.top, b:b.bottom, w:b.width} : null; };
  const w=document.getElementById('topPl'), c=document.getElementById('acChip'), nm=c && c.querySelector('.acNm'), hb=document.getElementById('hbBan');
  const btn=[...document.querySelectorAll('#scStart .topBtns button, #scStart #btnFull, #scStart #btnSet, #btnSettings, #btnGear')].map(r).filter(Boolean);
  const W=r(w), hit=W ? btn.filter(x=>x.l<W.r && x.r>W.l && x.t<W.b && x.b>W.t).length : -1;
  return {W, nm: nm ? Math.round(nm.getBoundingClientRect().width) : -1, open: !!(w && w.classList.contains('open')), st: c ? c.dataset.st||'' : null, hbIn: !!(hb && w && hb.parentNode===w), chatIn: !!(w && w.querySelector('#hycBtn')), hbPar: hb ? hb.parentNode.id : '', hit, vw:innerWidth, vh:innerHeight,
    text: c ? c.innerText.replace(/\\n/g,' ') : '', pop: r(document.getElementById('acPop')) }; }"""
async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch()
        async def page(vw, vh):
            ctx = await br.new_context(viewport={"width": vw, "height": vh}, is_mobile=vw < 700, has_touch=True)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            S = {"rev": 1, "delay": 0, "fail": False, "n": 0, "gas": 0}
            async def kacct(r):
                S["n"] += 1; u = r.request.url
                if S["delay"]: await asyncio.sleep(S["delay"])
                if S["fail"]: return await r.fulfill(status=503, body="no")
                if r.request.method == "GET" and "/main/rev.json" in u: return await r.fulfill(status=200, body=json.dumps(S["rev"]), content_type="application/json")
                if r.request.method == "PUT" and re.search(r"/main\.json", u):
                    try: S["rev"] = json.loads(r.request.post_data or "{}").get("rev", S["rev"])
                    except Exception: pass
                    return await r.fulfill(status=200, body="{}", content_type="application/json")
                return await r.fulfill(status=200, body="null", content_type="application/json")
            S["gl"] = []
            def onreq(q):
                if "script.google" in q.url or "macros/s/" in q.url:
                    S["gas"] += 1; S["gl"].append((q.url.split("?")[-1][:80], (q.post_data or "")[:80]))
            pg.on("request", onreq)
            await pg.add_init_script("""(()=>{ window.__op=[]; const go=()=>{ const sc=document.getElementById('scStart'); if(!sc){ return setTimeout(go,50); }
              new MutationObserver(()=>{ const w=document.getElementById('topPl'); if(!w || w._ob) return; w._ob=1; new MutationObserver(()=>window.__op.push([w.classList.contains('open')?1:0, performance.now()])).observe(w,{attributes:true,attributeFilter:['class']}); if(w.classList.contains('open')) window.__op.push([1, performance.now()]); }).observe(sc,{childList:true}); }; go(); })()""")
            await boot(pg); await pg.route("**/kacct/**", kacct)
            await pg.evaluate(ACC); await pg.reload(); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            await pg.evaluate(BOSS); await pg.evaluate("()=>{ try{ window.__acChip=1; }catch(e){} }")
            return ctx, pg, S
        # ── 휴대폰 390: 전체 흐름 ──
        ctx, pg, S = await page(390, 844); E = pg.evaluate
        await pg.wait_for_timeout(3500)
        op = await E("()=>window.__op"); ons = [t for v, t in op if v == 1]; offs = [t for v, t in op if v == 0]
        dur = (offs[0] - ons[0]) / 1000 if ons and offs else -1
        await E("()=>document.getElementById('topPl').classList.add('open')"); await pg.wait_for_timeout(450); g = await E(GEO)
        ok(len(ons) == 1 and 2.3 <= dur <= 3.6 and g["nm"] > 60 and "하늘별" in g["text"] and "로그인" in g["text"] and g["st"] == "ok", "① 켜면 한 번 펼침(%.1f초) · 이름 · ✅ 로그인 · 초록 %s" % (dur, {k: g[k] for k in ("nm", "st", "text")}))
        await pg.screenshot(path=OUTD + "ph_open.png", clip={"x": 0, "y": 0, "width": 390, "height": 140})
        await E("()=>document.getElementById('topPl').classList.remove('open')"); await pg.wait_for_timeout(450); g = await E(GEO)
        ok(not g["open"] and g["nm"] <= 1 and g["W"] and g["W"]["w"] <= 104 and g["chatIn"] and not g["hbIn"] and "하늘별" in g["text"], "① 2.5초 뒤 작게(얼굴 + 💬 채팅 한 캡슐 · 보스는 「게임 시작」 안으로(v748) · 이름은 숨김) %s" % {k: g[k] for k in ("nm", "W", "hbIn")})
        await pg.screenshot(path=OUTD + "ph_rest.png", clip={"x": 0, "y": 0, "width": 390, "height": 140})
        aria = await E("()=>document.getElementById('acChip').getAttribute('aria-label')")
        ok("하늘별" in aria and "로그인되어" in aria, "① 화면 읽기: " + aria)
        # ② 누르면 카드 — 서버 요청 0
        n0, gas0 = S["n"], S["gas"]
        await pg.click("#acChip"); await pg.wait_for_timeout(300); g = await E(GEO)
        t = await E("()=>(document.getElementById('acPop')||{}).innerText||''")
        ok(g["pop"] and g["pop"]["r"] <= g["vw"] and g["pop"]["l"] >= 0 and "gureumgureum" in t and "로그인되어 있어요" in t and ("분 전" in t or "방금" in t), "② 누르면 카드: 아이디 · ✅ 로그인되어 있어요 · 마지막 저장 " + t.replace("\n", " · ")[:120])
        await pg.screenshot(path=OUTD + "ph_pop.png")
        await pg.click("#acPopBg", position={"x": 300, "y": 700}); await pg.wait_for_timeout(200)
        ok(not await E("()=>!!document.getElementById('acPop')"), "② 바깥을 누르면 닫힘")
        for _ in range(4):
            await pg.click("#acChip"); await pg.wait_for_timeout(120)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(200)
        newg = S["gl"][gas0:]; acc = [x for x in newg if "acct" in (x[0] + x[1])]
        ok(S["n"] == n0 and not acc and not await E("()=>!!document.getElementById('acPop')"), "② 카드를 여러 번 열고 닫아도 계정 서버 요청 0 (Firebase %d · 계정 시트 %d · 그 사이 게임의 다른 시트 요청 %s) · Esc 닫힘" % (S["n"] - n0, len(acc), [x[0][:40] for x in newg]))
        # ③ 저장 중 → 노랑 · 끝나면 초록
        S["delay"] = 1.2
        await E("()=>{ localStorage.setItem('hyeng_t743', String(Date.now())); window.__sv=Acct.save(true); }")
        await pg.wait_for_timeout(700); s1 = (await E(GEO))["st"]
        await pg.screenshot(path=OUTD + "ph_saving.png", clip={"x": 0, "y": 0, "width": 390, "height": 140})
        await E("()=>window.__sv"); await pg.wait_for_timeout(100); s2 = (await E(GEO))["st"]; S["delay"] = 0
        rv = await E("()=>JSON.parse(localStorage.getItem('hyeng_acct_sync')).rev")
        ok(s1 == "sv" and s2 == "ok" and rv >= 2, "③ 저장하는 중 = 노랑(%s) → 끝나면 초록(%s) · rev %s" % (s1, s2, rv))
        S["delay"] = 0.15; await E("()=>Acct.save(true)"); await pg.wait_for_timeout(60); s3 = (await E(GEO))["st"]; await pg.wait_for_timeout(500); S["delay"] = 0
        ok(s3 == "ok", "③ 짧은 저장(0.4초 안)은 깜빡이지 않음 (%s)" % s3)
        # 인터넷 끊김
        await ctx.set_offline(True); await pg.wait_for_timeout(300); g = await E(GEO)
        await pg.click("#acChip"); await pg.wait_for_timeout(250); t = await E("()=>(document.getElementById('acPop')||{}).innerText||''")
        await pg.screenshot(path=OUTD + "ph_offline_pop.png")
        ok(g["st"] == "off" and "인터넷이 끊겼어요" in t, "③ 인터넷 끊김 = 주황 ! · 카드 「인터넷이 끊겼어요」 (%s)" % g["st"])
        await pg.keyboard.press("Escape"); await ctx.set_offline(False); await pg.wait_for_timeout(500)
        ok((await E(GEO))["st"] == "ok", "③ 다시 연결 = 초록")
        S["fail"] = True; await E("()=>{ localStorage.setItem('hyeng_t743', 'b'+Date.now()); }"); r = await E("()=>Acct.save()"); g = await E(GEO)
        ok(r is False and g["st"] == "off", "③ 저장 실패(서버 503) = 주황 (%s)" % g["st"])
        S["fail"] = False; await E("()=>dispatchEvent(new Event('online'))"); await pg.wait_for_timeout(600); g = await E(GEO)
        ok(g["st"] == "ok", "③ 다시 연결되면 모아 둔 것 보내고 초록 (%s)" % g["st"])
        # 로그아웃 2초 꾹 (진짜 로그아웃 대신 표시만)
        await E("()=>{ window.__lo=0; Acct.logout=async()=>{ window.__lo++; return {ok:1}; }; }")
        await pg.click("#acChip"); await pg.wait_for_timeout(250)
        b = await pg.query_selector("#acPop [data-pop=out]"); bb = await b.bounding_box()
        await pg.mouse.move(bb["x"] + 20, bb["y"] + 15); await pg.mouse.down(); await pg.wait_for_timeout(600); await pg.mouse.up(); await pg.wait_for_timeout(300)
        l1 = await E("()=>window.__lo")
        await pg.mouse.down(); await pg.wait_for_timeout(2300); await pg.mouse.up(); await pg.wait_for_timeout(200)
        l2 = await E("()=>window.__lo")
        ok(l1 == 0 and l2 == 1, "② 로그아웃 = 짧게 누르면 안 됨(%s) · 2초 꾹 = 로그아웃(%s)" % (l1, l2))
        await pg.keyboard.press("Escape")
        # 첫 화면을 떠나면 카드 닫힘
        await pg.click("#acChip"); await pg.wait_for_timeout(200)
        await E("()=>{ const s=document.getElementById('scStart'); s.classList.remove('on'); }"); await pg.wait_for_timeout(200)
        ok(not await E("()=>!!document.getElementById('acPop')"), "② 첫 화면을 떠나면 카드 닫힘")
        await E("()=>document.getElementById('scStart').classList.add('on')"); await pg.wait_for_timeout(200)
        g = await E(GEO); ok(not g["open"], "① 첫 화면에 다시 와도 또 펼치지 않음 (켤 때 한 번)")
        # ④ 게스트
        await E("()=>{ localStorage.removeItem('hyeng_acct'); }")
        await E("()=>{ const s=document.getElementById('scStart'); s.classList.remove('on'); s.classList.add('on'); }"); await pg.wait_for_timeout(300)
        g = await E(GEO); cls = await E("()=>document.getElementById('acChip').className")
        gs = await E("()=>{ const e=document.querySelector('#acChip .acGs'); if(!e) return null; const b=e.getBoundingClientRect(); return {t:e.innerText, r:b.right, l:b.left}; }")
        ok("gs" in cls and gs and "게스트" in gs["t"] and gs["r"] <= 390 and not g["hbIn"] and not g["chatIn"] and not g["st"], "④ 게스트 = 점선 🙋 + 🔑 + 「%s」 · (v748) 보스·채팅 없음" % (gs or {}).get("t"))
        await pg.screenshot(path=OUTD + "ph_guest.png", clip={"x": 0, "y": 0, "width": 390, "height": 140})
        await pg.click("#acChip"); await pg.wait_for_timeout(400)
        u = await E("()=>{ const u=document.getElementById('acctUI'); return u && u.classList.contains('on') ? (u.querySelector('.acS.on')||{dataset:{}}).dataset.s : ''; }")
        ok(u in ("id", "who", "home") and not await E("()=>!!document.getElementById('acPop')"), "④ 게스트가 누르면 로그인 화면 (%s)" % u)
        await E("()=>{ try{ AcctUI && AcctUI.close && AcctUI.close(); }catch(e){} const u=document.getElementById('acctUI'); if(u) u.classList.remove('on'); }")
        # 선생님 기기 = 캡슐 없음 · 보스는 예전 자리
        await E("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Acct.recheck(); }"); await pg.wait_for_timeout(300); g = await E(GEO)
        pos = await E("()=>{ const b=document.getElementById('hbBan').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width)]; }")
        ok(g["W"] is None and g["st"] is None and g["hbPar"] == "selRule", "④ 선생님 기기 = 얼굴 없음 · (v748) 보스는 「게임 시작 → 무엇을 할까요?」 카드 %s" % g["hbPar"])
        await E("()=>sessionStorage.removeItem('hyeng_admin_ok')")
        await ctx.close()
        # ⑤ 화면 크기마다
        for vw, vh in ((360, 640), (390, 844), (820, 1180), (1180, 820)):
            ctx, pg, S = await page(vw, vh); E = pg.evaluate
            await pg.wait_for_timeout(3500); g1 = await E(GEO)
            await E("()=>document.getElementById('topPl').classList.add('open')"); await pg.wait_for_timeout(450); g0 = await E(GEO)
            await pg.screenshot(path=OUTD + "sz_%dx%d_open.png" % (vw, vh))
            await E("()=>document.getElementById('topPl').classList.remove('open')"); await pg.wait_for_timeout(450)
            await pg.click("#acChip"); await pg.wait_for_timeout(300); g2 = await E(GEO)
            await pg.screenshot(path=OUTD + "sz_%dx%d_pop.png" % (vw, vh))
            inside = lambda W: W and W["l"] >= 0 and W["r"] <= vw and W["t"] >= 0
            ok(g0["open"] and inside(g0["W"]) and g0["hit"] == 0 and inside(g1["W"]) and g1["hit"] == 0 and g2["pop"] and g2["pop"]["r"] <= vw and g2["pop"]["b"] <= vh,
               "⑤ %d×%d 펼침·접힘 화면 안 · 단추와 안 겹침 · 카드 화면 안 (펼침 %d~%dpx · 접힘 %dpx)" % (vw, vh, g0["W"]["l"] if g0["W"] else -1, g0["W"]["r"] if g0["W"] else -1, g1["W"]["w"] if g1["W"] else -1))
            await ctx.close()
        E2 = real_errs(errs); ok(not E2, "페이지 오류 없음 " + str(E2[:3]))
        await br.close()
    print("== 문제 %d" % len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__":
    asyncio.run(main())
