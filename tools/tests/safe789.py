"""(v789) 🛟 저장 지킴이 — 사용자(01-03): 「저장오류도 있을 경우를 대비해서 같이고쳐줘」
  저장이 잘못되는 일을 일부러 만들어 보고 아이 기록(💎 · ★ · 마을)이 남는지 봄 (진짜 서버에는 안 감)
  ① 여벌이 만들어짐 · ② 💎 칸이 깨짐 → 되살림 · ③ 💎 칸이 저절로 사라짐 · ④ 모은 💎 이 줄어듦 → 되살림
  ⑤ 우리가 지운 것(선생님 지우기 · 로그아웃)은 안 되살림 · ⑥ 여벌도 없으면 ☁️ 서버 백업에서 · 아무 데도 없으면 그 칸만 새로(다른 기록은 그대로)
  ⑦ 저장 공간이 꽉 참 → 캐시를 비우고 저장 · 그래도 안 되면 두었다가 다음에 켤 때 넣음 · ⑧ 마을 칸이 깨짐
  ⑨ 계정: 줄어든 기록을 서버에 안 올림 → 서버 것으로 되살리고 지금 것은 맡김 · 여벌이 없고 칸이 깨져도 계정에서 · ⑩ 하루 한 번 요일 칸에 남김
  ⑫ 시트로 가는 판 기록은 보내기 전에 적어 둠 · ⑪ 관리: 🏠 오늘 「저장에 문제가 있던 기기」 · 📦 날마다 남긴 기록 따로"""
import sys, os, json, asyncio, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
_a = open(os.path.join(HERE, "audit_c_storage_fail_silent.py"), encoding="utf-8").read(); exec(_a[_a.index("import sys, os;"):_a.index("async def main")])   # 계정 기기 · 로그인 · 꽉 채우기 도우미
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
ON = "window.HY_SAFE_T=1; window.HY_SAFE_MS=900; window.HY_DAILY=1;"
G = "()=>({g:Wallet.gems(), e:Wallet.earned(), st:Object.keys(Study.load().lv).length, hold:HYSAFE.hold() || !HYSAFE.ready(), on:HYSAFE.on, msg:HYSAFE.last||'', cov:!!document.getElementById('hySafe'), rep:GUARD.sent.filter(x=>x.k==='save').map(x=>x.m)})"
SN = "async()=>{ const I=HYSAFE._, o=I.own(), v=await I.iGet('now|'+o); return v ? {o, sm:v.sm, n:Object.keys(v.d).length} : null; }"
SEED = "(n)=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1',at:Date.now()})); Wallet.addGems(n,'시험'); const s=Study.load(); for(let i=1;i<=8;i++) s.lv['basic-'+i]=2; Study.save(); localStorage.setItem('hyeng_proto_bag', JSON.stringify([['fish',3]])); }"
async def out(pg, js):   # 게임이 아닌 화면(지킴이 없음)에서 저장 칸을 망가뜨림 = 브라우저가 지우거나 깨진 것과 같음
    await pg.goto(ORIGIN + "err.html"); await pg.wait_for_timeout(300); await pg.evaluate("()=>sessionStorage.removeItem('hyeng_safe_n')"); r = await pg.evaluate(js); await pg.goto(ORIGIN + "index.html"); return r
async def st(pg, ms=2600):
    await pg.wait_for_timeout(ms)
    for _ in range(40):
        try:
            r = await pg.evaluate(G)
            if not r["hold"] and not r["cov"]: return r
        except Exception: pass
        await pg.wait_for_timeout(300)
    return await pg.evaluate(G)
NODB = "()=>new Promise(r=>{ const q=indexedDB.deleteDatabase('hySafe'); q.onsuccess=q.onerror=q.onblocked=()=>r(1); })"

async def solo(br):
    errs = []; ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); await ctx.add_init_script(ON + "window.HY_FB_LOCAL=true;"); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await boot(pg); await pg.evaluate("()=>FB.ready().then(()=>FB.set('/hy/roster',{t:{t1:{n:'초원'}},k:{r1:{n:'토토',t:'t1'}}}))"); await pg.evaluate(SEED, 120); await pg.reload(); await pg.wait_for_timeout(3200)
    r = await st(pg, 300); s = await pg.evaluate(SN); ok(r["on"] and r["g"] == 120 and s and s["sm"] == {"e": 120, "g": 120, "st": 8} and s["o"] == "mr1", "① 여벌이 만들어짐 (아이 것으로) %s" % s)
    k = await pg.evaluate("async()=>Object.keys((await HYSAFE._.iGet('now|mr1')).d).filter(k=>/acct|admin|fb_/.test(k))"); ok(k == [], "① 여벌에 로그인 · 선생님 열쇠 칸은 없음")
    await out(pg, "()=>localStorage.setItem('hyeng_wallet_v1', localStorage.getItem('hyeng_wallet_v1').slice(0,18))"); r = await st(pg)
    ok(r["g"] == 120 and r["e"] == 120 and r["st"] == 8 and "되살렸어요" in r["msg"], "② 💎 칸이 깨짐 → 되살림 %s" % {k: r[k] for k in ("g", "st", "msg")})
    await out(pg, "()=>localStorage.setItem('hyeng_study_v1', '[object Object]')"); r = await st(pg); ok(r["st"] == 8 and r["g"] == 120, "② ★ 칸이 깨짐 → 되살림 (★ %s)" % r["st"])
    await out(pg, "()=>localStorage.removeItem('hyeng_wallet_v1')"); r = await st(pg); ok(r["g"] == 120 and r["st"] == 8, "③ 💎 칸이 저절로 사라짐 → 되살림 %s" % r["g"])
    await pg.evaluate("()=>{ Wallet.addGems(30,'더'); return HYSAFE.snap(); }"); await out(pg, "()=>{ const w=JSON.parse(localStorage.getItem('hyeng_wallet_v1')); w.gems=5; w.earned=5; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(w)); }"); r = await st(pg); ok(r["g"] == 150 and r["e"] == 150, "④ 모은 💎 이 줄어듦 → 되살림 %s" % r["g"])
    await pg.evaluate("()=>{ Wallet.adjust(-100,'쓴 것'); }"); await pg.evaluate("()=>HYSAFE.snap()"); await pg.reload(); r = await st(pg); ok(r["g"] == 50 and not r["msg"], "④ 💎 을 쓴 것은 그대로 (되살리지 않음) %s" % r["g"])
    # ⑥ 서버 백업
    await pg.evaluate("()=>{ sessionStorage.removeItem('hyeng_safe_n'); return Cloud.save(true); }"); await pg.goto(ORIGIN + "err.html"); await pg.evaluate(NODB); await pg.evaluate("()=>localStorage.setItem('hyeng_wallet_v1','{\"gems\":')"); await pg.goto(ORIGIN + "index.html"); r = await st(pg, 3500); ok(r["g"] == 50 and r["e"] == 150 and "되살렸어요" in r["msg"], "⑥ 여벌이 없으면 ☁️ 서버 백업에서 %s" % r["g"])
    c = await pg.evaluate("async()=>{ const a=await FB.get('/hy/acct/r1'); const W=Wallet.raw(), s=W.earned, g=W.gems; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(Object.assign({},W,{earned:3,gems:3}))); Wallet.raw().earned=3; Wallet.raw().gems=3; const r=await Cloud.save(); const b=await FB.get('/hy/acct/r1'); Wallet.raw().earned=s; Wallet.raw().gems=g; Wallet.adjust(1,'x'); Wallet.adjust(-1,'x'); return [a.sm.e, r, b.sm.e]; }"); ok(c == [150, False, 150], "⑥ 줄어든 기록으로 ☁️ 백업을 덮지 않음 %s" % c)
    await pg.goto(ORIGIN + "err.html"); await pg.evaluate(NODB); await pg.evaluate("()=>{ localStorage.setItem('hyeng_wallet_v1','{\"gems\":'); Object.keys(localStorage).filter(k=>/acct\\/r1|fb_local/.test(k)).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_me', JSON.stringify({id:'r9',at:Date.now()})); }"); await pg.goto(ORIGIN + "index.html"); r = await st(pg, 3500)
    ok(r["g"] == 0 and r["st"] == 8 and any("되살릴 것이 없음" in x for x in r["rep"]) or "선생님께" in r["msg"], "⑥ 아무 데도 없으면 그 칸만 새로 · ★ 은 그대로 %s" % r)
    bk = await pg.evaluate("async()=>{ const v=await HYSAFE._.iGet('bad|mr9'); return v && v.d.hyeng_wallet_v1; }"); ok(bk == '{"gems":', "⑥ 깨진 글은 따로 남겨 둠 %s" % bk)
    # ③ 통째로 사라짐
    await pg.evaluate("()=>{ sessionStorage.removeItem('hyeng_safe_n'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1',at:Date.now()})); Wallet.addGems(33,'x'); localStorage.setItem('hyeng_proto_sal','77'); return HYSAFE.snap(); }"); await out(pg, "()=>{ const k=localStorage.getItem('hyeng_fb_local'); localStorage.clear(); if(k) localStorage.setItem('hyeng_fb_local', k); }"); r = await st(pg); n = await pg.evaluate("()=>[localStorage.getItem('hyeng_nick'), localStorage.getItem('hyeng_proto_sal')]"); ok(r["g"] == 33 and r["st"] == 8 and n == ["토토", "77"], "③ 저장이 통째로 사라짐 → 되살림 %s %s" % (r["g"], n))
    await out(pg, "()=>{ localStorage.removeItem('hyeng_study_v1'); localStorage.removeItem('hyeng_proto_sal'); }"); r = await st(pg); n = await pg.evaluate("()=>localStorage.getItem('hyeng_proto_sal')"); ok(r["st"] == 8 and n == "77", "③ 작은 칸(🪙)도 같이 되살림 %s ★%s" % (n, r["st"]))
    # ⑤ 우리가 지운 것
    await pg.evaluate("()=>{ localStorage.setItem('hyeng_me', JSON.stringify({id:'r1',at:Date.now()})); Wallet.addGems(70,'x'); return HYSAFE.snap(); }"); await pg.evaluate("()=>{ localStorage.removeItem('hyeng_wallet_v1'); localStorage.removeItem('hyeng_study_v1'); localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:0,earned:0,owned:[],wear:{},paid:{},pts:0})); }"); await pg.reload(); r = await st(pg); ok(r["g"] == 0 and r["st"] == 0 and not r["msg"], "⑤ 게임이 지운 것은 안 되살림 %s" % {k: r[k] for k in ("g", "st", "msg")})
    await pg.wait_for_timeout(1500); s = await pg.evaluate(SN); rb = await pg.evaluate("()=>localStorage.getItem('hyeng_acct_rb')"); ok(s["sm"]["e"] == 0 and rb is None, "⑤ 지운 뒤 여벌도 새 기록으로 %s %s" % (s["sm"], rb))
    await pg.evaluate(SEED, 90); await pg.evaluate("()=>HYSAFE.snap()"); await pg.evaluate("()=>{ const s=Study.load(); s.lv={}; s.seen={}; Study.save(); HYSAFE.rebase(); }"); await pg.reload(); r = await st(pg); ok(r["st"] == 0 and r["g"] == 90, "⑤ 선생님이 공부 기록을 지운 것은 그대로 %s" % r["st"])
    # ⑦ 꽉 참
    f = await pg.evaluate(FILL, 64); ok(f.get("probe") != "ok", "⑦ 저장 공간을 꽉 채움 %s" % f); await pg.wait_for_timeout(5300)
    await pg.evaluate("()=>{ const k=Object.keys(localStorage).filter(k=>/^qa_/.test(k)).find(k=>localStorage.getItem(k).length>=300000), v=localStorage.getItem(k); localStorage.setItem(k, v.slice(300000)); localStorage.setItem('hyeng_rkc_easy_week', 'r'.repeat(299980)); window.HY_FULL=0; }")
    r = await pg.evaluate("()=>{ const big='단어'.repeat(40); for(let i=0;i<12;i++) Wallet.addGems(1, big+i); const v=JSON.parse(localStorage.getItem('hyeng_wallet_v1')); return {g:v.gems, rkc:!!localStorage.getItem('hyeng_rkc_easy_week'), bar:!!window.HY_FULL}; }"); ok(r == {"g": 102, "rkc": False, "bar": False}, "⑦ 캐시를 비우고 저장됨 · 빨간 띠 안 뜸 %s" % r)
    f = await pg.evaluate(FILL, 64); r = await pg.evaluate("()=>{ const big='단어'.repeat(60); for(let i=0;i<12;i++) Wallet.addGems(1, big+i); const v=JSON.parse(localStorage.getItem('hyeng_wallet_v1')); return {g:v.gems, w:Wallet.gems()}; }"); await pg.wait_for_timeout(600); b = await pg.evaluate("()=>!!window.HY_FULL && !!document.getElementById('hyFull')"); ok(r["g"] < 114 and r["w"] == 114 and b, "⑦ 비울 것이 없으면 빨간 띠 (저장 %s · 화면 %s)" % (r["g"], r["w"]))
    await out(pg, "()=>Object.keys(localStorage).filter(k=>/^qa_/.test(k)).forEach(k=>localStorage.removeItem(k))"); r = await st(pg); ok(r["g"] == 114 and "저장했어요" in r["msg"], "⑦ 자리가 나면 다음에 켤 때 넣음 %s · %s" % (r["g"], r["msg"]))
    r = await pg.evaluate("()=>HYSAFE._.iGet('pend|mr1')"); ok(r is None, "⑦ 넣은 뒤 둔 것은 지움")
    # 되풀이 막기
    n = await pg.evaluate("()=>{ sessionStorage.setItem('hyeng_safe_n', JSON.stringify([Date.now(),Date.now(),Date.now()])); return 1; }"); await out(pg, "()=>localStorage.setItem('hyeng_dex_v1','{\"a')"); r = await st(pg); ok(not r["hold"] and not r["cov"], "되살리기가 되풀이되지 않음 (1분에 세 번까지)")
    ok(not real_errs(errs), "게임 오류 없음 %s" % real_errs(errs)[:3]); await ctx.close()
    # 인터넷도 없을 때
    ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); await ctx.add_init_script(ON + "window.HY_FB_LOCAL=true; try{ if(sessionStorage.getItem('t_off')) Object.defineProperty(navigator,'onLine',{get:()=>false}); }catch(e){}"); pg = await ctx.new_page(); await boot(pg); await pg.evaluate(SEED, 40); await pg.goto(ORIGIN + "err.html")
    await pg.evaluate(NODB); await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>/fb_local/.test(k)).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_me', JSON.stringify({id:'r7',at:Date.now()})); sessionStorage.setItem('t_off','1'); localStorage.setItem('hyeng_wallet_v1','{\"g'); }"); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(8500); t = await pg.evaluate("()=>(document.getElementById('hySafe')||{}).innerText||''"); ok("인터넷에 연결해 줘요" in t and "먼저 놀기" in t, "인터넷이 없으면 기다림 + 「먼저 놀기」 %s" % t.replace("\n", " ")); await pg.screenshot(path=OUT + "safe789_wait.png")
    await pg.click("#hySafe button"); r = await st(pg, 3000); ok(r["st"] == 8 and r["g"] == 0 and not r["cov"], "「먼저 놀기」 → 게임이 열리고 ★ 은 그대로 %s" % {k: r[k] for k in ("g", "st")});
    await pg.evaluate("()=>{ Wallet.addGems(6,'논 것'); sessionStorage.removeItem('t_off'); sessionStorage.removeItem('hyeng_safe_n'); return FB.ready().then(()=>FB.set('/hy/acct/r7', {at:Date.now(), dev:'zz', n:'토토', sm:{g:40,e:40,st:8,dx:0}, d:JSON.stringify({data:{hyeng_wallet_v1:JSON.stringify({gems:40,earned:40,owned:['a'],wear:{},paid:{},pts:0})}})})); }"); await pg.reload(); r = await st(pg, 4500); ok(r["g"] == 46 and r["e"] == 46 and "되살렸어요" in r["msg"], "인터넷이 되면 서버 것 + 그사이 번 것 %s" % r["g"])
    await pg.reload(); r = await st(pg, 2500); ok(r["g"] == 46, "두 번 합치지 않음 %s" % r["g"]); await ctx.close()

async def queue(br):
    """⑫ 판 기록(시트) — 답을 기다리는 사이 앱을 닫아도 남고, 한 줄만 감"""
    errs = []; ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); await ctx.add_init_script("window.HY_FB_LOCAL=true;"); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); got = []; mode = {"m": "hang"}
    async def gas(r):
        if r.request.method != "POST": return await r.fulfill(status=200, body='{"ok":true,"list":[]}', content_type="application/json")
        b = json.loads(r.request.post_data or "{}")
        if b.get("type"): return await r.fulfill(status=200, body='{"ok":true}', content_type="application/json")
        got.append(b.get("rid"))
        if mode["m"] == "hang": return   # 답이 안 옴 (느린 와이파이)
        await r.fulfill(status=200, body='{"ok":true}' if mode["m"] == "ok" else '{"ok":false,"err":"busy"}', content_type="application/json")
    await boot(pg); await pg.route("https://script.google.com/**", gas); Q = "()=>Online.qGet().map(x=>x.b.score)"
    await pg.evaluate("()=>{ Online.submit({nick:'토토', score:11, diff:'study', rule:'study', clear:1}); }"); await pg.wait_for_timeout(700); q = await pg.evaluate(Q); ok(q == [11], "⑫ 보내는 동안에도 기기에 적혀 있음 %s" % q)
    mode["m"] = "ok"; await pg.reload(); await pg.wait_for_timeout(6500); q = await pg.evaluate(Q); ok(q == [] and len(got) >= 2 and len(set(got)) == 1, "⑫ 답을 못 받고 닫아도 다음에 켤 때 같은 번호로 다시 감 %s" % got)
    got.clear(); r = await pg.evaluate("async()=>{ const a=Online.submit({nick:'토토', score:12, diff:'study', rule:'study'}), b=Online.submit({nick:'토토', score:13, diff:'study', rule:'study'}); const r=await Promise.all([a,b]); await Online.flush(); return [r.map(x=>x && x.ok), Online.qGet().length]; }"); ok(r == [[True, True], 0] and len(got) == 2, "⑫ 잘 될 때는 한 번씩만 보냄 · 남는 줄 없음 %s %s" % (r, len(got)))
    mode["m"] = "busy"; r = await pg.evaluate("async()=>{ const r=await Online.submit({nick:'토토', score:14, diff:'study', rule:'study'}); return [r, Online.qGet().map(x=>x.b.score)]; }"); ok(r == [{"ok": False, "queued": True}, [14]], "⑫ 시트가 바쁘면 모아 둠 (한 줄만) %s" % r)
    mode["m"] = "ok"; r = await pg.evaluate("async()=>{ const n=await Online.flush(); return [n, Online.qGet().length]; }"); ok(r == [1, 0], "⑫ 다음에 보냄 %s" % r); ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2]); await ctx.close()

async def acct(br):
    errs = []; notes = []
    ctx, pg, _ = await device(br, errs, notes, "A", {"width": 800, "height": 1280}, "()=>{ Wallet.addGems(200,'시험'); const s=Study.load(); for(let i=1;i<=9;i++) s.lv['basic-'+i]=2; Study.save(); }"); await ctx.add_init_script(ON); await pg.reload(); await settle(pg, 1500)
    s = await login(pg); await pg.wait_for_timeout(1500)
    K = lambda: (lambda D: D[next(iter(D))])(db()["db"]["kacct"]); m = K()["main"]; ok(m["sm"]["e"] == 200, "⑨ 로그인 · 서버에 저장 (%s · rev %s)" % (s, m["rev"]))
    await pg.reload(); await settle(pg, 2500); await ctx.clock.run_for(12000); await pg.wait_for_timeout(2500); pk = K().get("park") or {}; au = [k for k in pk if k.startswith("auto_")]; ok(len(au) == 1 and pk[au[0]]["why"] == "day" and pk[au[0]]["sm"]["e"] == 200, "⑩ 하루 한 번 요일 칸에 남김 %s" % au)
    # 줄어든 기록
    await pg.evaluate("()=>HYSAFE._.clear()"); rev = K()["main"]["rev"]
    await pg.evaluate("()=>{ HYSAFE._none=1; const W=Wallet.raw(); W.earned=4; W.gems=4; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(W)); }"); r = await pg.evaluate("()=>{ Acct.leave(); return HYSYNC.shrunk(JSON.parse(localStorage.getItem('hyeng_acct_sync'))); }"); await pg.wait_for_timeout(500); ok(r is True and K()["main"]["rev"] == rev, "⑨ 화면을 내릴 때도 줄어든 기록은 안 올림")
    try: await pg.evaluate("()=>Acct.save()")
    except Exception: pass
    await pg.wait_for_timeout(2500); r = await st(pg, 500); m = K(); w = [v["why"] for v in (m.get("park") or {}).values()]
    ok(m["main"]["sm"]["e"] == 200 and r["e"] == 200 and r["st"] == 9, "⑨ 줄어든 기록은 안 올리고 서버 것으로 되살림 (기기 %s · 서버 %s)" % (r["e"], m["main"]["sm"]["e"])); ok("shrink" in w, "⑨ 지금 것은 선생님께 맡김 %s" % w)
    # 여벌 없음 + 깨짐
    await pg.wait_for_timeout(500); await pg.goto(ORIGIN + "err.html"); await pg.evaluate(NODB); await pg.evaluate("()=>localStorage.setItem('hyeng_wallet_v1','{\"ge')"); await pg.goto(ORIGIN + "index.html"); r = await st(pg, 4500); ok(r["e"] == 200 and r["st"] == 9 and K()["main"]["sm"]["e"] == 200, "⑨ 여벌이 없고 칸이 깨져도 계정 기록에서 %s %s" % (r["e"], r["msg"]))
    # 선생님이 공부 기록을 지운 것 = 계정에도 그대로
    await pg.evaluate("()=>{ const s=Study.load(); s.lv={}; s.seen={}; Study.save(); HYSAFE.rebase(); }"); await ctx.clock.run_for(3500); await pg.wait_for_timeout(1200); await pg.evaluate("()=>Acct.save()"); await pg.wait_for_timeout(1200); ok(K()["main"]["sm"]["st"] == 0 and K()["main"]["sm"]["e"] == 200, "⑨ 선생님이 지운 것은 계정에도 지워짐 (되돌리지 않음) %s" % K()["main"]["sm"])
    # 정상 저장은 그대로
    await pg.evaluate("()=>{ Wallet.addGems(25,'더'); return Acct.save(); }"); await pg.wait_for_timeout(800); ok(K()["main"]["sm"]["e"] == 225, "⑨ 그 뒤 저장은 평소처럼 %s" % K()["main"]["sm"])
    ok(not [e for e in real_errs(errs) if "console" not in e], "계정 화면 오류 없음 %s" % [e for e in real_errs(errs) if "console" not in e][:3]); await ctx.close()

async def town(p):
    os.environ["HY_REAL3D"] = "1"; import importlib, harness as H; importlib.reload(H); import draw635 as D; importlib.reload(D)
    br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); ctx, pg, errs = await D.boot(br, "포포", "SAFE789", vp={"width": 390, "height": 844}, isle=False); await ctx.add_init_script(ON); pg.set_default_timeout(90000)
    await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_fish', JSON.stringify({salmon:3,squid:2})); }"); await pg.goto(H.ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(6000); s = await pg.evaluate(SN); ok(s and s["n"] > 3, "⑧ 마을에서도 여벌이 만들어짐 %s" % s)
    await pg.goto(H.ORIGIN + "err.html"); await pg.evaluate("()=>localStorage.setItem('hyeng_proto_fish','{\"salm')"); await pg.goto(H.ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(7000)
    for _ in range(40):
        try:
            r = await pg.evaluate("()=>({v:localStorage.getItem('hyeng_proto_fish'), h:HYSAFE.hold(), m:(document.getElementById('hySafeMsg')||{}).textContent||''})")
            if not r["h"]: break
        except Exception: pass
        await pg.wait_for_timeout(500)
    ok(json.loads(r["v"]) == {"salmon": 3, "squid": 2}, "⑧ 마을 칸이 깨짐 → 되살림 %s" % r); ok(not errs, "마을 오류 없음 %s" % errs[:3]); await br.close()

async def admin(br):
    import adm753 as A
    errs = []; ctx, pg = await A.pageF(br, 390, 844, "today", [[{"uid": "k1", "id": "toto", "n": "토토", "t": "t1", "rid": "r1", "st": "", "tag": "0021", "devs": [], "pend": [], "last": 1}], 0, True], errs); E = pg.evaluate
    await E("""()=>{ const now=Date.now(), dk=new Date(now+9*3600e3).toISOString().slice(0,10).replace(/-/g,''); window.__n=now; const s=Online.submit; Online.submit=o=>o && o.type==='acctPark' ? Promise.resolve({ok:true, main:{sm:{g:10,st:2,dx:3}}, list:[{k:'x1',why:'conflict',at:now-36e5,sm:{g:7}},{k:'auto_1',why:'day',at:now-864e5,sm:{g:9}},{k:'auto_2',why:'day',at:now-2*864e5,sm:{g:8}}]}) : s(o);
      return FB.set('/hy/day/er'+dk, {a:{k:'save',m:'되살림 (여벌)',w:'마루',d:'iPad · 768×1024',t:now-6e5}, b:{k:'err',m:'다른 오류',w:'콩콩',t:now}}); }"""); await E("()=>{ Admin.close(); Admin.open(); }"); await pg.wait_for_timeout(600)
    await E("()=>Admin._svRe && Admin._svRe()"); await pg.wait_for_timeout(900); t = await E("()=>document.getElementById('adBody').innerText.replace(/\\s+/g,' ')"); ok("저장에 문제가 있던 기기 1대" in t and "마루" in t and "되살림" in t and "다른 오류" not in t, "⑪ 🏠 오늘 「저장에 문제가 있던 기기」")
    await E("()=>Admin._tab('acct')"); await pg.wait_for_timeout(700); await E("()=>document.querySelector('#acAdm [data-acx=re]').click()"); await pg.wait_for_timeout(700); await E("()=>document.querySelector('#acAdm .acRh').click()"); await pg.wait_for_timeout(900)
    r = await E("()=>{ const d=document.querySelector('#acAdm .acDay'); return d ? [d.open, d.querySelector('summary').innerText.replace(/\\s+/g,' '), d.querySelectorAll('.dv').length, [...document.querySelectorAll('#acAdm .acPk > .dv')].length] : null; }"); ok(r and r[0] is False and "2개" in r[1] and r[2] == 2 and r[3] == 1, "⑪ 📦 날마다 남긴 기록은 접어서 따로 %s" % r)
    await E("()=>{ document.querySelector('#acAdm .acDay').open=true; document.querySelector('#acAdm .acDay').scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + "safe789_admin.png"); ok(not real_errs(errs), "관리 화면 오류 없음 %s" % errs[:2]); await ctx.close()

async def main():
    W = os.environ.get("P", "sqatd"); node = None
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        if "s" in W: await solo(br)
        if "q" in W: await queue(br)
        if "a" in W:
            node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True); node.stdout.readline()
            gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]}); gs({"type": "acctOpen", "tk": "TK", "days": 3})
            try: await acct(br)
            finally: node.terminate()
        if "d" in W: await admin(br)
        await br.close()
        if "t" in W: await town(p)
    print("\n결과:", "모두 통과" if not bad else "실패 %d" % len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
