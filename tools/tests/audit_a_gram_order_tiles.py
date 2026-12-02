"""(audit 1차 · v742) 📒 문법 코스 ★3 「순서대로 눌러 문장 만들기」 조각에 첫 대문자·끝 마침표가 그대로 보이는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 G3-4 책을 고른 아이가 첫 문법 「a / an」(g34-1)을 ★2 까지 끝낸 상태로 시작한다.
  (준비로만 evaluate: 책 고른 저장 · Gram.put('g34-1',{s:2}) · 소리 없는 기기로(듣기 문제 대신 글자) · 막힌 수업 서버 안 기다림)
  시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면 「📒 쉬어 가기」 문법 돌 → 「기억나요?」 「시작 ▶」 까지 진짜 터치로 누르고,
  ★3 「문장 만들기」 8문제를 진짜 터치(touchscreen.tap)로 푼다. 누를 곳(정답 보기·조각)의 화면 좌표만 evaluate 로 읽는다.
  「순서대로 눌러 문장 만들기」 문제마다:
    ① 아래 조각(.grTiles .grT) 글자를 모은다
       - 대문자로 시작(I·이름 빼고 — Daily 30 문장 만들기 StudyUI.odShow 가 소문자로 바꾸는 말)한 조각
       - . ? ! 로 끝나는 조각
       → 이런 조각이 있으면 문법을 몰라도 첫 조각·끝 조각을 고를 수 있다 (Daily 30 은 v334 odShow 로 뗌)
    ② 첫 순서 문제는 일부러 틀린 순서로 눌러 🤔 피드백의 💡 줄을 본다
       (순서 문제의 q.w 는 낱말 배열이라 「💡 I,have,an,umbrella.」 처럼 쉼표로 붙어 나오는지)
    나머지 순서 문제는 맞는 순서로 눌러 「확인」 → 「다음 ▶」.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 문법 ★3 순서 문제 N개 조각 M개 중 대문자 시작 X개 · 끝 문장부호 Y개 …」 가 찍히고 exit 1
  (순서 문제마다 「조각: [...] ← 정답 …」 줄 · 💡 줄이 쉼표로 붙었으면 그 글자도 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (조각에 대문자 시작(I·이름 빼고)·끝 . ? ! 가 0개 · 💡 줄에 낱말이 쉼표로 붙지 않음)
시험 준비가 안 되면(순서 문제를 못 만남 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio
from playwright.async_api import async_playwright

GID = "g34-1"

ST = """()=>{ const G=GramUI, el=document.getElementById('stGram'), vis=!!el && el.style.display!=='none' && document.getElementById('scStudy').classList.contains('on');
  const q=G.mode==='quiz' ? G.qs[G.qi] : null;
  return {vis, mode:G.mode, tier:G.tier, qi:G.qi, n:(G.qs||[]).length, k:q ? q.k : null, res:q ? q.res : null, again:q ? !!q.again : false,
          ls:q ? !!q.ls : false, first:G.first}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
#   wrong=true 면 순서 문제를 일부러 틀린 순서로
PLAN = """(wrong)=>{ const G=GramUI, root=document.getElementById('stGram');
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  if(G.mode==='end') return {k:'end'};
  if(G.mode!=='quiz') return {k:'away', mode:G.mode};
  const q=G.qs[G.qi]; if(!q) return {k:'none'};
  if(q.res){ return {k:'next', p:at(root.querySelector('[data-gr="qnext"]'))}; }
  if(q.ls && !q.lsT){ return {k:'lstxt', p:at(root.querySelector('[data-gr="lstxt"]'))}; }
  if(q.k==='pick'){ const k=q.opts.indexOf(q.a); return {k:'pick', p:at(root.querySelector('[data-gk="'+k+'"]'))}; }
  if(q.k==='ox'){ return {k:'ox', p:at(root.querySelector('[data-gox="'+(q.ok?'o':'x')+'"]'))}; }
  if(q.k==='fix'){ const k=q.s.split(' ').findIndex(t=>t.replace(/[.,!?]/g,'')===q.bad); return {k:'fix', p:at(root.querySelector('[data-gf="'+k+'"]'))}; }
  if(q.k==='order'){
    const want = wrong ? q.w.map((w,i)=>i).reverse() : q.w.map((w,i)=>i);
    if(q.pickd.length<q.w.length){ const ti=want[q.pickd.length]; return {k:'tile', p:at(root.querySelector('.grTiles [data-gt="'+ti+'"]'))}; }
    return {k:'ochk', p:at(root.querySelector('[data-gr="ochk"]'))}; }
  return {k:'auto', t:q.k}; }"""

# 순서 문제 화면의 조각 글자 + 판정 (Daily 30 문장 만들기 odShow 가 첫 글자를 소문자로 바꾸는 말인지 — I·이름은 대문자 그대로)
TILES = """()=>{ const G=GramUI, q=G.qs[G.qi]; if(!q || q.k!=='order') return null;
  const T=[...document.querySelectorAll('#stGram .grTiles .grT')].map(b=>b.textContent);
  const cap=T.filter(t=>{ if(!/^[A-Z]/.test(t) || /^I('|$)/.test(t)) return false; let s=t; try{ s=StudyUI.odShow(t); }catch(e){} return s.charAt(0)!==t.charAt(0); });
  const end=T.filter(t=>/[.?!]$/.test(t));
  return {tiles:T, ans:q.w.join(' '), cap, end, again:!!q.again}; }"""

FB = """()=>{ const b=[...document.querySelectorAll('#stGram .grFb .grFbW')].map(p=>p.textContent.trim()); const h=document.querySelector('#stGram .grFb .grFbH');
  const q=GramUI.qs[GramUI.qi]; return {head:h ? h.textContent.trim() : '', bulbs:b, res:q ? q.res : null, arr:q && Array.isArray(q.w) ? q.w.join(',') : null}; }"""

async def tap(pg, p):
    await pg.touchscreen.tap(p["x"], p["y"])

async def main():
    errs = []; oops = []; orders = []; fbs = []; taps = 0; wrong_done = False; seen = set()
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            # 준비: G3-4 책(elem)을 고른 아이 · 첫 문법 g34-1 을 ★2 까지 끝냄 · 소리 없는 기기(듣기 문제 → 글자) · 막힌 수업 서버 안 기다림
            await pg.evaluate("""(gid)=>{ const s=Study.load(); s.book='g34'; s.set='elem'; Study.save(); Gram.put(gid, {s:2});
                try{ Voice.supported=()=>false; }catch(e){} try{ Online.on=()=>false; }catch(e){} }""", GID)
            # 시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면
            await pg.locator("#btnGo").tap()
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
            await pg.wait_for_timeout(300)
            await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
            await pg.locator("#selRule [data-v='daily']").first.tap()
            await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
            # 문법 자료가 오면 길이 다시 그려져 문법 돌이 생김
            stone = f"#stPath [data-gram='{GID}']"
            await pg.wait_for_selector(stone, state="attached", timeout=15000)
            await pg.wait_for_timeout(600)
            await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", stone)
            await pg.wait_for_timeout(300)
            await pg.locator(stone).first.tap(force=True)       # 돌이 통통 튀어서 force (누름은 진짜 터치)
            go = "#stGram [data-gr='go']"
            await pg.wait_for_selector(go, state="visible", timeout=10000)
            s = await pg.evaluate(ST)
            print(f"준비: 문법 돌 터치 → 「기억나요?」 · ★{s['tier']} (mode={s['mode']})")
            if s["tier"] != 3: oops.append(f"★3 판이 아님(★{s['tier']})")
            await pg.locator(go).tap()
            await pg.wait_for_function("()=>GramUI.mode==='quiz'", timeout=5000)
            s = await pg.evaluate(ST)
            kinds = await pg.evaluate("()=>GramUI.qs.map(q=>q.k)")
            print(f"「시작 ▶」 → ★{s['tier']} 문제 {s['n']}개: {kinds}")

            for step in range(200):
                pl = await pg.evaluate(PLAN, not wrong_done)
                if pl["k"] in ("end", "away", "none", "auto"):
                    if pl["k"] == "auto": oops.append("누를 곳을 모르는 문제: " + str(pl.get("t")))
                    break
                st = await pg.evaluate(ST)
                if st["k"] == "order" and not st["res"] and (st["qi"], st["again"]) not in seen:
                    seen.add((st["qi"], st["again"]))
                    t = await pg.evaluate(TILES)
                    if t:
                        orders.append(t)
                        print(f"   [{st['qi']+1}] 순서{' (다시 한 번)' if t['again'] else ''} 조각: {t['tiles']} ← 정답 「{t['ans']}」"
                              f" · 대문자 시작 {t['cap']} · 끝 문장부호 {t['end']}")
                if not pl.get("p"):
                    oops.append(f"누를 곳 좌표 없음 {pl}"); break
                await tap(pg, pl["p"]); taps += 1
                await pg.wait_for_timeout(120 if pl["k"] == "tile" else 200)
                if pl["k"] == "ochk":
                    f = await pg.evaluate(FB)
                    if not wrong_done:
                        wrong_done = True
                        fbs.append(f)
                        print(f"      일부러 틀린 순서 → 「{f['head']}」 · 💡 줄 {f['bulbs']} (q.w 배열 = {f['arr']})")
                    else:
                        print(f"      맞는 순서 → 「{f['head']}」")
            s = await pg.evaluate(ST)
            print(f"끝: mode={s['mode']} · 진짜 터치 {taps}번")
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    nt = sum(len(o["tiles"]) for o in orders)
    cap = [c for o in orders for c in o["cap"]]
    end = [c for o in orders for c in o["end"]]
    comma = [b for f in fbs for b in f["bulbs"] if f.get("arr") and f["arr"] in b]
    if orders and (cap or end or comma):
        print(f"BAD 문법 ★3 순서 문제 {len(orders)}개 조각 {nt}개 중 대문자 시작 {len(cap)}개({cap[:6]}) · 끝 문장부호 {len(end)}개({end[:6]})"
              + (f" · 틀린 뒤 💡 줄이 낱말 배열을 쉼표로 붙여 보여 줌 {comma[:2]}" if comma else "")
              + " — 첫 조각·끝 조각이 글자 모양으로 들킴 (Daily 30 은 odShow 로 뗌)")
        sys.exit(1)
    if oops or not orders:
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "순서 문제를 못 만남")
        sys.exit(2)
    print(f"OK 문법 ★3 순서 문제 {len(orders)}개 조각 {nt}개 — 대문자 시작(I·이름 빼고)·끝 . ? ! 조각 없음 · 💡 줄에 쉼표로 붙은 낱말 없음")
    sys.exit(0)

asyncio.run(main())
