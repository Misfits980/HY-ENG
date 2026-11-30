"""🔁 복습 단어를 💡 힌트 · 🤔 모르겠어요로 풀면 「며칠 뒤 기억」 기록에서 빠지나 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치, 기기 시간대 = 한국)에서 화요일 오전 10시(KST 2026-12-01)에
  G3-4 아이 기기에 「복습 날이 오늘인 단어」 6개를 넣는다 (복습 칸 3 = 4~7일 뒤 칸 → 그날 첫 문제는 ✍️ 철자 · 🎧 받아쓰기 · 빈칸 중 하나).
  첫 화면 「게임 시작」 → 「📚 Daily 30」 → 길 맨 위 「🔁 다음: 오늘 복습」 띠 → 🔁 오늘의 복습을 진짜 터치로 끝까지 푼다.
  그날 첫 문제가 철자/받아쓰기인 단어 둘을 골라
    · 힌트 단어  : 💡 힌트 · 한 글자 를 한 번 누르고 나머지 글자를 눌러 맞힘
    · 모름 단어  : 💡 → 💡 → 🤔 모르겠어요 · 답 보기 → 알겠어요 (맨 끝에 다시 나온 것은 그냥 맞힘)
  나머지 넷은 비교용
    · 틀림 단어  : 그냥 틀림 (철자는 글자를 거꾸로 · 고르기는 틀린 보기) — 이건 기록에 들어감
    · 맞힘 단어  : 그냥 맞힘
  여섯 단어 모두 오늘이 복습 날이니 「며칠 뒤에도 기억하나」(Study rt · rtd · rw, 시트로 가는 rvo/rvn/rvw = StudyUI.rvN)에
  여섯 개 모두 적혀야 한다 (v650 「복습 날이 된 단어를 그날 처음 푼 결과」).
  (시계 · 저장 넣기 · 맞는 글자/보기 찾기 · 판의 문제 종류 읽기만 evaluate · 누르기는 모두 touchscreen.tap ·
   Online.submit 은 엿보기만 하고 그대로 부름 — 바깥 주소는 harness route 가 막음)

버그가 있으면
  「BAD 💡 힌트 쓴 beard · 🤔 모르겠어요 cheek 가 며칠 뒤 기억에서 빠짐: rt[오늘] {"4": [4, 4]} (여섯 단어 모두 복습 날 → 6개여야, 지금 4)
       · 시트 rvo/rvn 4/4 … · 그냥 틀린 glove 는 적힘 · 복습 칸은 beard [1, 내일] …」 를 찍고 exit 1.
  — index.html StudyUI.hint() 가 q.again=true 로 만들어 result() 가 rvNote 를 안 부르고(「!q.again」),
    StudyUI.idk() 는 Study.mark(en,false) 만 하고 rvNote 가 없다. 둘 다 복습 칸이 [1, 내일] 로 내려가서
    그날 다시 나와도 Study.ret 은 r[1]>t 라 null — 끝까지 안 적힌다. (그냥 틀린 단어는 적힘)
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
  (그날 첫 문제가 철자/받아쓰기인 단어가 둘이 안 되면 — 문제 종류는 판마다 무작위 — 새 기기로 다시 해 봄, 최대 4번)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime

START_UTC = datetime.datetime(2026, 12, 1, 1, 0, 0, tzinfo=datetime.timezone.utc)   # = KST 12/1(화) 10:00 (자정과 멀리)
DUE = ["beard", "cheek", "glove", "scarf", "belt", "jacket"]   # G3-4(elem) 앞 Stage 단어 · 4~7글자

# 저장 넣기 준비: G3-4 책 · 여섯 단어 = 복습 칸 3, 다음 복습 날 = 오늘 (4일 전에 칸 3이 된 단어)
PREP = """(ws)=>{ const t=Study.today(), s=Study.load(); s.book='g34'; s.set='elem'; s.srs=s.srs||{};
  const L=Study.lessons('elem'), have={}; L.forEach(l=>l.ws.forEach(w=>have[w.en]=1));
  const miss=ws.filter(en=>!have[en]); if(miss.length) return {miss};
  ws.forEach(en=>{ s.srs[en]=[3, t]; }); delete s.rt; delete s.rtd; delete s.rw; Study.save();
  return {t, due:Study.due('elem')}; }"""
# Online.submit 엿보기 (그대로 부름)
SPY = """()=>{ if(window._hySpy) return; window._hySpy=1; window._sub=[]; const o=Online.submit.bind(Online);
  Online.submit=(x)=>{ try{ window._sub.push({rule:x.rule, set:x.set, rvo:x.rvo, rvn:x.rvn, rvw:x.rvw, miss:x.miss}); }catch(e){} return o(x); }; }"""

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로
#   role = {hint:단어, idk:단어, wrong:단어} — 그 단어의 그날 첫 문제에서만 💡 / 💡💡🤔 / 그냥 틀림
NEXT = r"""(role)=>{ const U=StudyUI, $=id=>document.getElementById(id); window._hyR=window._hyR||{}; const R=window._hyR;
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind, ex)=>{ if(!el) return {kind:'none', why:kind, i:U.i}; el.setAttribute('data-hyt','1'); return Object.assign({kind, i:U.i}, ex||{}); };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const en=q.w && q.w.en, opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(en && !R[en]) R[en]={q, t:q.t};                     // 이 단어를 오늘 처음 보는 문제
  const mine = !!en && R[en].q===q, sp = q.t==='spell'||q.t==='dict', bad = mine && en===role.wrong && !q.t2;
  if(sp && mine && en===role.hint && (q.hn|0)<1) return mk($('stIdk'),'hint', {en, t:q.t, btn:($('stIdk')||{}).textContent});
  if(sp && mine && en===role.idk) return mk($('stIdk'),'idk', {en, t:q.t, btn:($('stIdk')||{}).textContent});
  if(sp){ const A = bad ? en.split('').reverse().join('') : en, g=q.got||'';
    if(g.length<A.length){ const b=[...document.querySelectorAll('#stQ .stTile')].find(x=>!x.disabled && x.textContent===A[g.length]); return mk(b,'tile'); }
    return mk(ck,'check', {en, got:g, wrong:bad}); }
  if(q.t==='intro') return mk(ck,'intro');
  const pick=(k, n)=>{ if(bad){ for(let d=1; d<n; d++){ const c=(k+d)%n, e=opt(c); if(e && !e.disabled){ return mk(e,'opt', {en, wrong:true, t:q.t}); } } } return mk(opt(k),'opt'); };
  if(q.so) return pick(q.opts.indexOf(q.ans), q.opts.length);
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return mk(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'),'key'); return mk(ck,'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {kind:'wait'}; if(q.pick!==w.en) return mk(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'),'mEn'); return mk(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'),'mKo'); }
  if(q.t==='drag'){ q.done=q.done||{}; const w=q.ws.find(o=>!q.done[o.en]); if(!w) return {kind:'wait'}; if(q.pick && q.pick.dataset && q.pick.dataset.en===w.en) return mk(document.querySelector('.dgT[data-en="'+CSS.escape(w.en)+'"]'),'dgT'); return mk(document.querySelector('.dgChip[data-en="'+CSS.escape(w.en)+'"]'),'dgChip'); }
  if(q.t==='blend') return pick(q.opts.indexOf(q.mid), q.opts.length);
  if(q.t==='past') return pick(q.opts.indexOf(q.w.en), q.opts.length);
  if(q.t==='find') return mk(opt(q.toks.findIndex(o=>o.ok)),'opt');
  if(q.t==='ox'||q.t==='oxs') return pick(q.truth?0:1, 2);
  return pick(q.opts.findIndex(o=>o.en===q.w.en), q.opts.length); }"""
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'nearest'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none' && getComputedStyle(el).visibility!=='hidden'}; }"""

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def play(pg, role, log, miss, max_taps=600):
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT, role); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        if k in ("hint", "idk") or n.get("wrong"): log.append(n)
        hit = await tap(pg, "[data-hyt]", k)
        if not hit: miss.append(k)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 90)
    return "max"

async def once(br, errs, tries):
    """새 기기 하나로 한 판. 돌려줌 = None(철자 문제가 모자라 다시) 또는 결과 dict"""
    ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
    try:
        await ctx.clock.install(time=START_UTC)
        # 이 기기 아이(지어낸 별명)
        await ctx.add_init_script("try{ if(!localStorage.getItem('hyeng_dev')){ localStorage.setItem('hyeng_dev','qa1234'); localStorage.setItem('hyeng_nick','QA'); } }catch(e){}")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await boot(pg); await pg.wait_for_timeout(600)
        pr = await pg.evaluate(PREP, DUE)
        if pr.get("miss"): raise RuntimeError("G3-4 에 없는 단어 " + str(pr["miss"]))
        T = pr["t"]; print("[%d번째] 오늘(Study.today) %s · 복습 날이 된 단어 %s" % (tries, T, pr["due"]))
        await pg.evaluate(SPY)

        # 첫 화면 「게임 시작」 → 「📚 Daily 30」 → 길 (진짜 터치)
        await tap(pg, "#btnGo", "게임 시작")
        await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
        await tap(pg, '#selRule [data-v="daily"]', "Daily 30")
        await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
        await pg.wait_for_timeout(700)
        # 길 맨 위 초록 띠 「🔁 다음: 오늘 복습 6단어」 (🎁 복습 상자와 같은 곳으로 감)
        ch = await pg.evaluate("()=>{ const b=document.querySelector('[data-sbnext=\"rv\"]'); return b ? b.innerText.replace(/\\n/g,' ') : ''; }")
        print("   길:", await pg.evaluate("()=>({set:StudyUI.set, book:StudyUI.book})"), "· 띠", repr(ch))
        if not ch:
            await pg.screenshot(path=OUT + "audit_a_hint_ret_skip_path.png")
            raise RuntimeError("길에 「다음: 오늘 복습」 띠가 없음")
        await tap(pg, '[data-sbnext="rv"]', "다음: 오늘 복습"); await pg.wait_for_timeout(700)
        qs = await pg.evaluate("()=>({rv:StudyUI.rv, qs:(StudyUI.qs||[]).map(q=>[q.t, q.w&&q.w.en])})")
        if not qs["rv"]: raise RuntimeError("복습 판이 안 열림")
        first = {}
        for t, en in qs["qs"]:
            if en and en not in first: first[en] = t
        print("   🔁 오늘의 복습 %d문제 · 단어마다 그날 첫 문제 %s" % (len(qs["qs"]), first))
        sp = [en for en in DUE if first.get(en) in ("spell", "dict")]
        if len(sp) < 2:
            print("   철자/받아쓰기 첫 문제가 %d개뿐 — 새 기기로 다시" % len(sp)); return None
        role = {"hint": sp[0], "idk": sp[1], "wrong": ([en for en in sp[2:]] or [en for en in DUE if en not in sp])[0]}
        right = [en for en in DUE if en not in role.values()]
        print("   맡긴 일: 💡 힌트 %(hint)s · 🤔 모르겠어요 %(idk)s · 그냥 틀림 %(wrong)s" % role, "· 그냥 맞힘", right)

        log, miss = [], []
        r = await play(pg, role, log, miss); await pg.wait_for_timeout(1200)
        if r != "done": raise RuntimeError("끝 화면까지 못 감 (%s)" % r)
        for n in log:
            print("   %s 「%s」 %s" % (n.get("en"), n.get("t"), ("「" + (n.get("btn") or "") + "」 누름") if n["kind"] in ("hint", "idk") else "틀리게 누름"))
        R = await pg.evaluate("""(T)=>{ const s=Study.load(); return {srs:s.srs||{}, rt:(s.rt||{})[T]||{}, rtd:s.rtd||{}, rw:s.rw||{},
             rvN:StudyUI.rvN|0, rvOk:StudyUI.rvOk|0, rvMiss:StudyUI.rvMiss||[], sub:window._sub||[]}; }""", T)
        R.update(T=T, role=role, right=right, log=log, miss=miss)
        return R
    finally:
        await ctx.close()

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"}); errs = []; bad = []   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            R = None
            for k in range(1, 5):
                R = await once(br, errs, k)
                if R: break
            if not R: raise RuntimeError("4번 해도 철자/받아쓰기 첫 문제가 둘이 안 나옴 — 판정 못 함")
        finally:
            await br.close()
        T, role, right = R["T"], R["role"], R["right"]
        print("끝 · 덮여서 빗나간 터치", R["miss"][:4])
        print("   복습 칸 (단어: [칸, 다음 복습 날-오늘])", {en: [v[0], v[1] - T] for en, v in R["srs"].items()})
        rec = sorted(en for en, v in R["rtd"].items() if v == T)
        print("   며칠 뒤 기억 rt[오늘]", json.dumps(R["rt"]), "· 오늘 적힌 단어 rtd", rec, "· rw", R["rw"])
        print("   StudyUI rvo/rvn", R["rvOk"], "/", R["rvN"], "· rvw", R["rvMiss"], "· 시트로 보낸 것", R["sub"])

        # 시험이 제대로 돌았는지 (아니면 판정 못 함)
        L = R["log"]
        if not any(n["kind"] == "hint" and n["en"] == role["hint"] for n in L): raise RuntimeError("💡 힌트를 못 누름")
        if sum(1 for n in L if n["kind"] == "idk" and n["en"] == role["idk"]) < 3 or not any("모르겠어요" in (n.get("btn") or "") for n in L):
            raise RuntimeError("💡 💡 🤔 모르겠어요를 못 누름 " + str([n for n in L if n["kind"] == "idk"]))
        if not any(n.get("wrong") and n.get("en") == role["wrong"] for n in L): raise RuntimeError("그냥 틀림을 못 함")
        ctrl = [role["wrong"]] + right
        if any(en not in rec for en in ctrl):
            raise RuntimeError("그냥 맞힘/틀림 단어도 안 적힘 — 시험 준비가 잘못됨 rtd=%s" % rec)

        lost = [("💡 힌트 쓴 " + role["hint"]) if role["hint"] not in rec else None, ("🤔 모르겠어요 " + role["idk"]) if role["idk"] not in rec else None]
        lost = [x for x in lost if x]
        nrt = sum(c[1] for c in R["rt"].values())
        if lost or nrt < len(DUE) or R["rvN"] < len(DUE):
            bad.append("%s 가 며칠 뒤 기억에서 빠짐: rt[오늘] %s (여섯 단어 모두 복습 날 → %d개여야, 지금 %d) · 시트 rvo/rvn %d/%d · rvw %s (그냥 틀린 %s 는 적힘) · 복습 칸 %s → 내일이라 그날 다시 나와도 안 적힘" % (
                " · ".join(lost) or "힌트·모름 단어", json.dumps(R["rt"]), len(DUE), nrt, R["rvOk"], R["rvN"], R["rvMiss"], role["wrong"],
                " · ".join("%s [%d, +%d일]" % (en, R["srs"][en][0], R["srs"][en][1] - T) for en in (role["hint"], role["idk"]) if en in R["srs"])))
        print("errs", real_errs(errs)[:4])
        if bad:
            print("BAD " + " · ".join(bad))
            sys.exit(1)
        print("OK 💡 힌트 · 🤔 모르겠어요로 푼 복습 단어도 「며칠 뒤 기억」에 적힘 (rt %d개 · rvn %d)" % (nrt, R["rvN"]))
asyncio.run(main())
