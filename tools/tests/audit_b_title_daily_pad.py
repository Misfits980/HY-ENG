"""공용 패드 — 칭호 「🌙 개근 러너」(Daily 30 을 10번 끝내기)가 「패드 전체」 횟수로 열려, Daily 30 을 한 번도 안 한 손님 아이에게 가고 집 기기로도 배달되는지 (audit 1차 · v742)

무엇을 보나
  🧸 주인 패드(공용 패드 「한양 새싹 패드」 · 주인 = 해님) 한 대를 갤럭시 탭 세로(820×1180 · 진짜 터치 · 한국 시간)로 흉내 낸다.
  준비(조작 아님): 이 패드에서 그동안 Daily 30 을 9번 끝냄 (패드 칸 hyeng_unlock_v1 daily=9) · 반 명단(해님·콩콩, 지어낸 별명) ·
                   Firebase 는 이 기기 안 가짜(HY_FB_LOCAL — 진짜 서버에 안 감) · 시계 2026-11-30(월) 오후 3시.
    ① 주인 해님이 Daily 30 Stage 1-1 을 처음부터 끝까지 진짜 터치로 끝냄 (▶ → 「해님 맞아요?」 네 → 📚 Daily 30 → Stage 1-1 → 답)
       → 패드 칸 Daily 30 횟수가 9 → 10 이 되는지 (안 되면 시험 준비 실패 exit 2)
    ② 25분 뒤 다음 수업 — 손님 콩콩(Daily 30 을 한 번도 안 함)이 패드를 받음:
       ▶ → 「해님 맞아요?」 바꾸기 → 「나는 누구?」에서 콩콩 → 🗺️ Adventure → 다음 → Grade 3-4 → 책 → START →
       달리다가 ❚❚ → 「그만하고 결과 보기」 (모두 진짜 터치) → 결과 화면
  칭호 목표는 「Daily 30을 10번 끝내기」 — 콩콩은 0번이므로 콩콩 칸에 「개근 러너」가 생기면 안 된다.
버그가 있으면
  Titles.check 의 "t-daily": Unlock.daily()>=10 이 패드 하나짜리 칸(hyeng_unlock_v1 · Kid.k 없음)을 읽어서
  콩콩 결과 화면에 「🏷️ 🌙 개근 러너 새로!」 · 콩콩 지갑 칸(hyeng_wallet_v1@k9)에 t-daily · 선물 줄 Gift.q / /hy/gift/k9 에 i:"t-daily" (콩콩 집 기기로 배달).
  「BAD …」 줄들이 찍히고 exit 1. 고쳐지면 「OK …」 만 찍히고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
T0 = datetime(2026, 11, 30, 15, 0, 0, tzinfo=KST)        # 월요일 오후 3시 (한국) — 자정과 멀리
W0 = [time.time()]
def true_now(): return T0 + timedelta(seconds=time.time() - W0[0])

PAD = "한양 새싹 패드"                                     # 공용 패드 이름 (지어낸)
ROSTER = {"t": {"a1": {"n": "새싹반", "e": "🌱"}}, "k": {"k1": {"n": "해님", "t": "a1"}, "k9": {"n": "콩콩", "t": "a1"}}}   # 지어낸 별명
OWNER = {"k": "k1", "n": "해님", "t": "a1", "at": 0}
UNLOCK0 = {"got": {}, "daily": 9, "seeded": 1}            # 이 패드에서 그동안 Daily 30 9번 (패드 칸)

INIT = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_dev','qatitlepad'); localStorage.setItem('hyeng_admin_ph','0');"
        " localStorage.setItem('hyeng_pad_owner', %s); localStorage.setItem('hyeng_unlock_v1', %s);"
        " localStorage.setItem('hyeng_fb_local', %s); } }catch(e){}"
        % (json.dumps(PAD), json.dumps(json.dumps(OWNER)), json.dumps(json.dumps(UNLOCK0)), json.dumps(json.dumps({"hy": {"roster": ROSTER}}))))

# 기록 읽기 (조작 아님)
SNAP = """()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } };
  const st9=g('hyeng_study_v1@k9')||{}, w9=g('hyeng_wallet_v1@k9')||{}, w1=g('hyeng_wallet_v1')||{}, fb=g('hyeng_fb_local')||{};
  const gift=((fb.hy||{}).gift||{}).k9||{};
  let kid=null, guest=null; try{ kid=(Kid.get()||{}).id||null; guest=(Kid.guest()||{}).id||null; }catch(e){}
  return {shared:Kid.shared(), owner:(Kid.owner()||{}).k||null, kid, guest, roster:Object.keys(HyBoss.kids()||{}).length,
    unlock:g('hyeng_unlock_v1'), unlockKeys:Object.keys(localStorage).filter(k=>k.indexOf('hyeng_unlock')===0),
    k9lv:Object.values(st9.lv||{}).filter(v=>(v||0)>0).length, k9owned:(w9.owned||[]), k1owned:(w1.owned||[]),
    giftQ:JSON.parse(JSON.stringify(Gift.q||{})), giftFB:Object.values(gift).map(v=>v && v.i).filter(Boolean),
    pill:[...document.querySelectorAll('#oGems .gPill.new')].map(b=>b.innerText.replace(/\\s+/g,' ').trim()),
    over:document.getElementById('scOver') ? document.getElementById('scOver').classList.contains('on') : null}; }"""

# 지금 문제에서 「다음에 누를 맞는 답」 하나를 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_b_daycap_clock_flip 과 같음)
NEXT = r"""()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind)=>{ if(!el) return {kind:'none', why:kind, i:U.i, t:(U.qs[U.i]||{}).t}; el.setAttribute('data-hyt','1'); return {kind, i:U.i}; };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=q.ws.find(o=>!q.pick[o.en]); if(w){ const i=q.ws.indexOf(w); return mk(document.querySelector('[data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'),'sort'); } return mk(ck,'intro'); }
    if(q.hd==='think'){ const st=q.rd&&q.rd.st; if(st && st.ch && q.pick==null) return mk(document.querySelector('[data-thc="0"]'),'think'); if($('rdThink') && !$('rdThink').value) return {kind:'type', sel:'#rdThink', text:/___/.test(String((st&&st.fr)||'')) ? 'happy' : 'I would help my friend'}; return mk(ck,'intro'); }
    return mk(ck,'intro'); }
  if(q.so) return mk(opt(q.opts.indexOf(q.ans)),'opt');
  if(q.t==='order'){ const pk=q.pk||[]; if(pk.length<q.x.ch.length){ const c=q.x.ch[pk.length]; const k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && pk.indexOf(j)<0); return mk(document.querySelector('.odT[data-o="'+k+'"]'),'order'); } return mk(ck,'check'); }
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return mk(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'),'key'); return mk(ck,'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {kind:'wait'}; if(q.pick!==w.en) return mk(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'),'mEn'); return mk(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'),'mKo'); }
  if(q.t==='drag'){ q.done=q.done||{}; const w=q.ws.find(o=>!q.done[o.en]); if(!w) return {kind:'wait'}; if(q.pick && q.pick.dataset && q.pick.dataset.en===w.en) return mk(document.querySelector('.dgT[data-en="'+CSS.escape(w.en)+'"]'),'dgT'); return mk(document.querySelector('.dgChip[data-en="'+CSS.escape(w.en)+'"]'),'dgChip'); }
  if(q.t==='blend') return mk(opt(q.opts.indexOf(q.mid)),'opt');
  if(q.t==='sentp') return mk(opt(q.opts.indexOf(q.form)),'opt');
  if(q.t==='past') return mk(opt(q.opts.indexOf(q.w.en)),'opt');
  if(q.t==='find') return mk(opt(q.toks.findIndex(o=>o.ok)),'opt');
  if(q.t==='spell'||q.t==='dict'){ const A=q.w.en, g=q.got||''; if(g.length<A.length){ const b=[...document.querySelectorAll('#stQ .stTile')].find(x=>!x.disabled && x.textContent===A[g.length]); return mk(b,'tile'); } return mk(ck,'check'); }
  if(q.t==='ox'||q.t==='oxs') return mk(opt(q.truth?0:1),'opt');
  return mk(opt(q.opts.findIndex(o=>o.en===q.w.en)),'opt'); }"""
# 가운데 좌표 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; try{ el.scrollIntoView({block:'center', inline:'center'}); }catch(e){} const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""

TAPS = [0]
async def tap(pg, sel, what, tries=10, must=True):
    """진짜 터치 — 덮여 있으면 잠깐 기다렸다 다시"""
    c = None
    for i in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); TAPS[0] += 1; return True
        await pg.wait_for_timeout(250)
    if not c or not c["vis"]:
        if must: raise RuntimeError("안 보임: " + what + " " + sel)
        return False
    await pg.touchscreen.tap(c["x"], c["y"]); TAPS[0] += 1; return False

async def answer(pg, max_taps=1500):
    """진짜 터치로 맞는 답을 눌러 끝 화면까지"""
    last, same = None, 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "type":
            await pg.locator(n["sel"]).tap(); await pg.keyboard.type(n["text"]); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        cur = (n.get("i"), k)
        same = same + 1 if cur == last and k not in ("tile", "key", "order") else 0; last = cur
        if same > 12: raise RuntimeError("같은 곳에서 멈춤 " + json.dumps(n, ensure_ascii=False))
        await tap(pg, "[data-hyt]", k, tries=3)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def visible(pg, sel):
    return await pg.evaluate("(s)=>{ const e=document.querySelector(s); return !!e && e.getBoundingClientRect().height>0 && getComputedStyle(e).display!=='none'; }", sel)

async def wait_for(pg, js, ms=6000, step=200):
    for _ in range(max(1, ms // step)):
        if await pg.evaluate(js): return True
        await pg.wait_for_timeout(step)
    return False

async def main():
    errs = []; bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page(); pg.set_default_timeout(30000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            W0[0] = time.time()
            await pg.clock.install(time=T0)
            await boot(pg)
            s = await pg.evaluate(SNAP)
            print("처음:", json.dumps({k: s[k] for k in ("shared", "owner", "kid", "unlock", "unlockKeys")}, ensure_ascii=False), flush=True)
            if not (s["shared"] and s["owner"] == "k1"):
                print("시험 준비 실패 — 공용 주인 패드로 안 켜짐", s); sys.exit(2)

            # ① 주인 해님 — Daily 30 Stage 1-1 한 판 (진짜 터치)
            await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(600)
            if await visible(pg, "#kidAsk"):
                await tap(pg, '#kidAsk [data-ka="y"]', "해님 맞아요? 네"); await pg.wait_for_timeout(500)
            await tap(pg, '#selRule [data-v="daily"]', "📚 Daily 30"); await pg.wait_for_timeout(1300)
            if await visible(pg, "#kidAsk"):
                await tap(pg, '#kidAsk [data-ka="y"]', "해님 맞아요? 네"); await pg.wait_for_timeout(500)
            await tap(pg, '#stMap .stDot[data-i="0"]', "Stage 1-1"); await pg.wait_for_timeout(500)
            await tap(pg, "#stPop.on .stGo", "시작 단추"); await pg.wait_for_timeout(800)
            md = await pg.evaluate("()=>({set:StudyUI.set, n:(StudyUI.qs||[]).length, who:(Kid.me()||{}).n||null, own:Kid.ownerMode(), guest:!!Kid.guest()})")
            res = await answer(pg); await pg.wait_for_timeout(1500)
            if res != "done": print("시험 준비 실패 — ① 해님 Daily 30 이 끝 화면까지 못 감", res); sys.exit(2)
            s1 = await pg.evaluate(SNAP)
            print(f"① 해님 Daily 30 끝 ({md['set']} · {md['n']}문제 · 기록 이름 {md['who']} · 주인 모드 {md['own']} · 손님 {md['guest']}) → 패드 칸 {s1['unlock']} · 칸 이름 {s1['unlockKeys']}", flush=True)
            if not (s1["unlock"] and s1["unlock"].get("daily") == 10):
                print("시험 준비 실패 — 해님이 Daily 30 을 끝냈는데 패드 칸 횟수가 10 이 안 됨", s1["unlock"]); sys.exit(2)
            await tap(pg, "#stBack", "스테이지로"); await pg.wait_for_timeout(600)
            await tap(pg, '[data-sb="close"]' if await visible(pg, '[data-sb="close"]') else "#stClose", "✕ 메뉴로"); await pg.wait_for_timeout(700)
            if not await pg.evaluate("()=>document.getElementById('scStart').classList.contains('on')"):
                print("시험 준비 실패 — Daily 30 에서 첫 화면으로 못 돌아옴"); sys.exit(2)

            # ② 25분 뒤 다음 수업 — 손님 콩콩이 패드를 받음
            await pg.clock.set_system_time(true_now() + timedelta(minutes=25)); W0[0] -= 25 * 60
            await pg.wait_for_timeout(500)
            s = await pg.evaluate(SNAP)
            print(f"② 25분 뒤: 고른 아이 {s['kid']} · 명단 {s['roster']}명 · 콩콩 Daily 30 별 {s['k9lv']}칸", flush=True)
            await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(700)
            if not await visible(pg, "#kidAsk"):
                print("시험 준비 실패 — 25분 뒤 ▶ 에서 「해님 맞아요?」 창이 안 뜸", await pg.evaluate(SNAP)); sys.exit(2)
            await tap(pg, '#kidAsk [data-ka="c"]', "바꾸기"); await pg.wait_for_timeout(700)
            await tap(pg, '#kidPick [data-kp="k9"]', "콩콩"); await pg.wait_for_timeout(700)
            s = await pg.evaluate(SNAP)
            print(f"② 이름 고름: 고른 아이 {s['kid']} · 손님 {s['guest']}", flush=True)
            if s["guest"] != "k9": print("시험 준비 실패 — 콩콩이 손님으로 안 골라짐", s); sys.exit(2)
            await tap(pg, '#selRule [data-v="normal"]', "🗺️ Adventure"); await pg.wait_for_timeout(600)
            await tap(pg, '#selDiff [data-v="normal"]', "Normal"); await pg.wait_for_timeout(200)
            await tap(pg, "#btnStepNext", "다음"); await pg.wait_for_timeout(600)
            await tap(pg, '#selSet [data-v="elem"]', "Grade 3-4"); await pg.wait_for_timeout(600)
            if await visible(pg, "#bkGo"):
                await tap(pg, "#bkGo", "이 책으로"); await pg.wait_for_timeout(700)
            await tap(pg, "#btnStart", "▶ START"); await pg.wait_for_timeout(500)
            if not await wait_for(pg, "()=>!!G.running", 15000):
                print("시험 준비 실패 — 달리기가 안 시작됨", await pg.evaluate("()=>({rule:G.rule, step:typeof step!=='undefined'?step:null})")); sys.exit(2)
            await pg.wait_for_timeout(3000)                                  # 조금 달림
            for _ in range(12):                                              # ❚❚ (넘어지는 연출 중이면 잠깐 뒤 다시)
                await tap(pg, "#pauseBtn", "❚❚ 멈춤", must=False); await pg.wait_for_timeout(500)
                if await pg.evaluate("()=>document.getElementById('scPause').classList.contains('on')"): break
            await tap(pg, "#btnGiveUp", "그만하고 결과 보기"); await pg.wait_for_timeout(500)
            if not await wait_for(pg, "()=>document.getElementById('scOver').classList.contains('on')", 8000):
                print("시험 준비 실패 — 결과 화면이 안 뜸"); sys.exit(2)
            await pg.wait_for_timeout(800)
            r = await pg.evaluate(SNAP)                                      # 선물 줄은 3초 뒤 보냄 — 보내기 전 줄
            await pg.wait_for_timeout(4000)
            r2 = await pg.evaluate(SNAP)                                     # 보낸 뒤 (이 기기 안 가짜 Firebase /hy/gift/k9)
            print("② 콩콩 결과 화면:", json.dumps({"guest": r["guest"], "pill": r["pill"], "콩콩 칸 물건": r["k9owned"], "선물 줄": r["giftQ"],
                                                  "보낸 선물 i": r2["giftFB"], "패드 Daily 30": (r["unlock"] or {}).get("daily"), "콩콩 Daily 30 별": r["k9lv"]}, ensure_ascii=False), flush=True)
            print(f"   진짜 터치 {TAPS[0]}번", flush=True)
            ok(r["k9lv"] == 0, f"콩콩은 Daily 30 을 한 번도 안 함 (콩콩 칸 별 {r['k9lv']}칸) — 패드에서 Daily 30 을 끝낸 횟수 {(r['unlock'] or {}).get('daily')}번은 해님 등 다른 아이 것")
            ok(not any("개근" in x for x in r["pill"]), f"콩콩 결과 화면에 「🌙 개근 러너 새로!」가 없어야 함 (보임: {r['pill']})")
            ok("t-daily" not in r["k9owned"], f"콩콩 지갑 칸(hyeng_wallet_v1@k9)에 칭호 t-daily 가 없어야 함 (있는 것: {r['k9owned']})")
            gq = (r["giftQ"].get("k9") or {}).get("i") or []
            ok("t-daily" not in gq and not any("t-daily" in str(x) for x in r2["giftFB"]),
               f"콩콩 집 기기로 보내는 선물(Gift.q · /hy/gift/k9)에 t-daily 가 없어야 함 (선물 줄 i={gq} · 보낸 것 i={r2['giftFB']})")
            await ctx.close()
        finally:
            await br.close()
    E = real_errs(errs)
    print("errs", E[:6], flush=True)
    if bad:
        print(f"BAD 공용 패드 — Daily 30 을 0번 한 손님 콩콩이 패드 전체 횟수(hyeng_unlock_v1 daily=10, Kid.k 없음)로 칭호 「🌙 개근 러너」를 받고 집 기기로도 배달됨 (Titles.check \"t-daily\": Unlock.daily()>=10)")
        sys.exit(1)
    print("OK 공용 패드 — 「개근 러너」는 그 아이 자신의 Daily 30 횟수로만 열림 (손님 콩콩에게 안 감)")
    sys.exit(0)

asyncio.run(main())
