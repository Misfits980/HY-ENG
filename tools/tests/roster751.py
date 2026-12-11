"""(v751) 사용자(12-07) 「영어선생님은 나니까 그런 거고 이제 고쳐야지 · 보석 보낼 때랑 이런 곳에 아직 흔적처럼 남았어」
  ① 이름 고르기(공용 패드): 선생님 이름 줄(반이 있어도) 안 보임
  ② 📢 보내기 「누구에게」: 반 있는 명단 아이만 (예전 닉네임 · 반 없는 줄 · 선생님 이름 = 흔적이라 없음) · 이름 칸 목록도 같음
  ③ 👥 명단: 「겹친 줄」 안내에 선생님 이름 줄 · 🧹 정리하기 = 선생님 이름 줄 빠짐 (반 있는 아이는 그대로)
  ④ 반 없음 칸 안내 · 「모두 빼기」 = 반 없는 줄 빠짐
  ⑤ 반·아이 넣기 목록(시트 이름)에 선생님 이름 없음
  이름은 모두 지어낸 것. Firebase = HY_FB_LOCAL (기기 안 가짜)."""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

ROSTER = """()=>FB.set('/hy/roster', {t:{a:{n:'6세', e:'🦁'}, b:{n:'3시 영어', e:'🐬'}}, k:{
  k1:{n:'토토', t:'b'}, k2:{n:'별사탕', t:'b'}, k3:{n:'구름', t:'a'},
  x1:{n:'김토토'}, s1:{n:'영어선생님'}, s2:{n:'쌤', t:'b'}}})"""
REP = {"nicks": ["토토", "김토토스", "내 이름 김토토", "영어선생님", "별사탕", "옛날이름", "👤구름"], "weekly": [["아이", "들어온 날"], ["토토", "3"], ["옛날이름", "1"]]}

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(); ctx = await br.new_context(viewport={"width": 820, "height": 1180}); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        K = await ctx.new_page(); K.on("pageerror", lambda e: errs.append("K " + str(e))); await boot(K)
        await K.evaluate(ROSTER); await K.evaluate("()=>{ localStorage.setItem('hyeng_nick','한양 행복'); return HyBoss.refresh(true); }")
        await K.evaluate("()=>KidPick.open()"); await K.wait_for_timeout(300)
        r = await K.evaluate("()=>[...document.querySelectorAll('#kidPick .kpK')].map(b=>b.textContent.trim())")
        ok("영어선생님" not in r and "쌤" not in r and "토토" in r and "구름" in r, "① 이름 고르기에 선생님 이름 줄 없음 %s" % r)
        T = await ctx.new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e))); await boot(T)
        await T.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok',String(Date.now())); sessionStorage.setItem('hyeng_admin_tk','testkey'); }"); await T.reload(); await settle(T, 1200)
        await T.evaluate("(R)=>{ window.confirm=()=>true; Online.on=()=>true; const s0=Online.submit.bind(Online); Online.submit=o=>o && o.type==='report' ? Promise.resolve({ok:true, rep:R}) : o && o.type==='tags' ? Promise.resolve({ok:true, list:[]}) : Promise.resolve({ok:true}); try{ localStorage.removeItem('hyeng_admin_rep'); }catch(e){} return HyBoss.refresh(true).then(()=>Admin.open()); }", REP)
        await T.wait_for_timeout(700)
        await T.evaluate("()=>Admin._tab('send')"); await T.wait_for_timeout(1200)
        r = await T.evaluate("()=>[[...document.querySelectorAll('.adWhoPick .adKid')].map(b=>b.textContent.trim()), [...document.querySelectorAll('#adWhoList option')].map(o=>o.value)]")
        ok(r[0] == ["구름", "별사탕", "토토"], "② 💎 보내기 「누구에게」 = 반 있는 명단 아이만 %s" % r[0])
        ok(r[1] == ["구름", "별사탕", "토토"], "② 이름 칸 목록도 같음 (예전 닉네임·선생님 이름 없음) %s" % r[1])
        await T.screenshot(path=OUT + "roster751_send.png")
        await T.evaluate("()=>Admin._tab('class')"); await T.wait_for_timeout(1000)
        r = await T.evaluate("()=>{ const b=document.querySelector('#adFixW [data-ad=mcRow][data-r=fix]'); if(b) b.click(); const e=document.querySelector('#adFixW .mcIt[data-r=fix] .mcEx'); return e ? e.innerText : ''; }")   # (v753 P1-G) 👥 명단·계정 카드 「🧹 정리할 줄」을 누르면 누구인지
        ok("선생님 이름 줄" in r and "영어선생님" in r and "쌤" in r, "③ 「정리할 줄」 설명에 선생님 이름 줄 %s" % r[:80])
        r = await T.evaluate("()=>{ const s=[...document.querySelectorAll('#adTmList .adTm')].find(x=>/반 없음/.test(x.querySelector('h3')?.innerText||'')); return s ? s.innerText : ''; }")
        ok("계정을 못 만들고" in r and "김토토" in r, "④ 반 없음 칸 안내 %s" % r[:60].replace("\n", " "))
        await T.screenshot(path=OUT + "roster751_class.png")
        # (v751) 반·아이 넣기 목록 — 선생님 이름 없음 (시트 이름은 그대로 = 넣을 아이 찾기용)
        r = await T.evaluate("()=>{ const d=document.getElementById('adTmAdd'); if(d) d.open=true; return [...document.querySelectorAll('[data-ad=\"tmAdd\"]')].map(b=>b.dataset.n); }")
        ok("영어선생님" not in r, "⑤ 반·아이 넣기 목록에 선생님 이름 없음 %s" % r)
        CL = "()=>document.querySelector('[data-ad=\"rsClean\"]').click()"
        await T.evaluate(CL); await T.wait_for_timeout(700)   # (v753 P1-G) 한 번 = 바로 (↩️ 되돌리기 10초)
        k = await T.evaluate("()=>FB.get('/hy/roster/k')")
        ok(sorted(k.keys()) == ["k1", "k2", "k3", "x1"], "③ 🧹 정리하기 = 선생님 이름 줄 빠짐 · 아이는 그대로 %s" % sorted(k.keys()))
        await T.wait_for_timeout(600)
        NA = "()=>document.querySelector('[data-ad=\"nocAll\"]').click()"
        await T.evaluate(NA); await T.wait_for_timeout(700)   # (v753 P1-G) 한 번 = 바로
        k = await T.evaluate("()=>FB.get('/hy/roster/k')")
        ok(sorted(k.keys()) == ["k1", "k2", "k3"], "④ 반 없음 「모두 빼기」 = 반 없는 줄 빠짐 %s" % sorted(k.keys()))
        await br.close()
    e = real_errs(errs); ok(not e, "오류 없음 " + str(e[:3]))
    print("ALL OK" if not bad else "FAIL %d" % len(bad), flush=True)
    sys.exit(1 if bad else 0)
asyncio.run(main())
