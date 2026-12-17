"""(v754 · 4차 시안 P0b-HUD) 🏝 섬 화면 단추 — 안 A(가장자리 · 작게 · 「…」 하나) + 안 B(걷는 동안 흐려짐) + 왼쪽 위 「내 그림」
   사용자(3차): 「맘에드네 근데 애들 저왼쪽상단에 자기 이미지넣을 수 있게가능한가」 → 4차 「좋아요」 (사진 올리기 없음)
   ① 「…」: 처음엔 📋 오늘 할 일 · 🪱 · 🍗 숨김(💎 🪙 만) · 「…」 아래 0/3 · 누르면 펼침 · 다른 곳 누르면 접힘
   ② 걷는 동안(조이스틱) 위 단추 흐려짐 → 멈추고 1초 뒤 돌아옴
   ③ 얼굴 칸 → 「내 그림」 판: 내 얼굴 · 캐릭터 9(게임에서 연 것만 · 🔒) · 스티커 3 · 테두리 6 · 「나 꾸미기」
   ④ 고르면 바로 왼쪽 위가 바뀜 · 값 c1.3 모양 · 잠긴 캐릭터는 안 바뀜 · 「내 얼굴」은 옷을 바꾸면 따라감
   ⑤ 친구 화면: 섬 이름표에 내가 고른 그림(친구 정보 i.pc) · 이름표 글 1.4배
   ⑥ 채팅 그림 모양(picSt · picIn) · 이상한 값은 예전 얼굴
   ⑦ Mia 공부 알림 = 섬 왼쪽 위 작은 한 줄
   ⑧ 휴대폰 390 · 패드 820 사진 (판 열림 포함) · 단추 겹침 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake, DB
from playwright.async_api import async_playwright

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def kid(code, name, vw=390, vh=844):
            ctx = await br.new_context(viewport={"width": vw, "height": vh}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
            await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&iplay=test"); await pg.wait_for_timeout(600)
            await pg.evaluate("""([c,n])=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')||k.startsWith('hyeng_isle')||k==='hyeng_pic'||k==='hyeng_unlock_v1').forEach(k=>localStorage.removeItem(k));
                localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_baitok','1');
                localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n);
                localStorage.setItem('hyeng_unlock_v1', JSON.stringify({got:{hero:1, explorer:1, archer:1, cat:1}, seeded:1})); }""", [code, name])
            await pg.reload(); await pg.wait_for_timeout(1800); return pg
        async def until(pg, js, n=120):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False
        async def enter(pg):
            await pg.evaluate("()=>HOUSE.exitRoom()"); return await until(pg, "()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && !HOUSE.hero().slide")

        A = await kid("AAAAA", "토토"); B = await kid("BBBBB", "콩콩")
        ok(await enter(A) and await enter(B), "두 아이 🏝 들어감")
        E = A.evaluate
        await A.wait_for_timeout(1500)
        vis = """(id)=>{ const e=document.getElementById(id); if(!e) return false; const s=getComputedStyle(e), r=e.getBoundingClientRect(); return s.display!=='none' && s.visibility!=='hidden' && r.width>0; }"""
        # ① 「…」
        r = await E("(vis)=>{ const v=eval(vis); return [v('ihMore'), v('ihQ'), [...document.querySelectorAll('#ihRes>span')].filter(s=>getComputedStyle(s).display!=='none').length, (document.querySelector('#ihMore s')||{}).textContent||'', v('ihMenu')]; }", vis)
        ok(r[0] and not r[1] and r[2] == 2 and "/" in r[3] and r[4], "① 「…」 있음 · 할 일 접힘 · 💎🪙 만 · 「…」 아래 할 일 수 %s" % r)
        await E("()=>document.getElementById('ihMore').click()"); await A.wait_for_timeout(300)
        r = await E("(vis)=>{ const v=eval(vis); return [document.body.classList.contains('ihOpen'), v('ihQ'), [...document.querySelectorAll('#ihRes>span')].filter(s=>getComputedStyle(s).display!=='none').length]; }", vis)
        ok(r[0] and r[1] and r[2] >= 3, "① 「…」 누르면 📋 오늘 할 일 · 🪱 미끼 보임 %s" % r)
        await A.screenshot(path=OUT + "hud754_more390.png")
        await A.mouse.click(200, 520); await A.wait_for_timeout(300)
        ok(await E("()=>!document.body.classList.contains('ihOpen')"), "① 다른 곳 누르면 접힘")
        # ② 걷는 동안 흐려짐
        await E("()=>{ ISLE.J.on=true; ISLE.J.x=0.6; ISLE.J.y=0; }"); await A.wait_for_timeout(500)
        r = await E("()=>[document.body.classList.contains('ihWalk'), +getComputedStyle(document.getElementById('ihMe')).opacity]")
        ok(r[0], "② 걷는 중 = 위 단추 흐려짐 %s" % r)
        await E("()=>{ ISLE.J.on=false; ISLE.J.x=0; ISLE.J.y=0; }"); await A.wait_for_timeout(400)
        still = await E("()=>document.body.classList.contains('ihWalk')")
        await A.wait_for_timeout(1100)
        ok(still and await E("()=>!document.body.classList.contains('ihWalk')"), "② 손 떼고 1초 뒤 돌아옴")
        # ③ 「내 그림」 판
        await E("()=>document.getElementById('ihMe').click()"); await A.wait_for_timeout(400)
        r = await E("""()=>{ const P=document.getElementById('ihPk'); return [P && P.classList.contains('on'), P.querySelectorAll('[data-pk^=c]').length, P.querySelectorAll('[data-pk^=c].lk').length, P.querySelectorAll('[data-pk^=s]').length, P.querySelectorAll('[data-pk^=b]').length, !!P.querySelector('[data-pk^=a]'), !!P.querySelector('[data-pk=dress]'), P.innerText.indexOf('친구 화면에도')>=0]; }""")
        ok(r[0] and r[1] == 9 and r[2] == 5 and r[3] == 3 and r[4] == 6 and r[5] and r[6] and r[7], "③ 내 그림 판: 캐릭터 9(🔒 5) · 스티커 3 · 테두리 6 · 내 얼굴 · 나 꾸미기 %s" % r)
        await A.screenshot(path=OUT + "hud754_pick390.png")
        # ④ 고르기
        await E("()=>document.querySelector('#ihPk [data-pk=c7]').click()"); await A.wait_for_timeout(200)
        await E("()=>document.querySelector('#ihPk [data-pk=b3]').click()"); await A.wait_for_timeout(300)
        r = await E("()=>[HYCHAT.myPic(), !!document.querySelector('#ihMe .ihPic'), (document.querySelector('#ihMe .ihPic')||{}).getAttribute ? document.querySelector('#ihMe .ihPic').getAttribute('style') : '', document.querySelector('#ihPk [data-pk=c7]').classList.contains('on')]")
        ok(r[0] == "c7.3" and r[1] and "char-portraits" in r[2] and "#ffc53d" in r[2] and r[3], "④ 고양이 + 노랑 테두리 = c7.3 · 왼쪽 위 바로 바뀜 %s" % r[:2])
        await E("()=>document.querySelector('#ihPk [data-pk=c5]').click()"); await A.wait_for_timeout(300)
        ok(await E("()=>HYCHAT.myPic()") == "c7.3" and "열면" in (await E("()=>document.getElementById('toast').innerText")), "④ 잠긴 학자 = 안 바뀜 · 「게임에서 열면」 알림")
        await E("()=>document.querySelector('#ihPk [data-pk^=a]').click()"); await A.wait_for_timeout(300)
        r = await E("()=>[HYCHAT.myPic(), ISLE_HUD_AV()]".replace("ISLE_HUD_AV()", "(window.HUDX||{}).avCode ? HUDX.avCode() : ''"))
        code_a = await E("()=>HYCHAT.myPic()")
        ok(code_a.startswith("a") and code_a.endswith(".3"), "④ 내 얼굴(a…) · 테두리 그대로 %s" % code_a)
        await E("()=>{ const av2=Object.assign({}, JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/hyeng_proto_av$|hyeng_proto_av@/.test(k))||'null')||'{}')); }")
        await E("()=>document.querySelector('#ihPk [data-pk=s1]').click()"); await A.wait_for_timeout(300)
        ok(await E("()=>HYCHAT.myPic()") == "s1.3" and await E("()=>/🌈/.test(document.getElementById('ihMe').innerHTML)"), "④ 스티커 🌈 = s1.3")
        await E("()=>document.querySelector('#ihPk [data-pk=c1]').click()"); await A.wait_for_timeout(300)
        await E("()=>document.querySelector('#ihPk .x').click()"); await A.wait_for_timeout(300)
        ok(await E("()=>!document.getElementById('ihPk').classList.contains('on') && HYCHAT.myPic()==='c1.3'"), "④ ✕ 닫기 · 탐험가 c1.3")
        # ⑤ 친구 화면 이름표
        ok(await until(B, "()=>{ const c=HOUSE.VLN.peers['AAAAA']; return !!(c && /\\|c1\\.3$/.test(c.nm) && c.tag); }", 80), "⑤ 친구(콩콩) 화면: 토토 이름표에 그림 c1.3")
        r = await B.evaluate("()=>{ const c=HOUSE.VLN.peers['AAAAA']; return [c.tag.scale.x, c.tag.scale.y, c.tag.material.map.image.width]; }")
        ok(r[1] > 0.38 and r[2] == 320, "⑤ 이름표 글 1.4배 · 그림 칸 너비 %s" % r)
        srv = DB.get("hy", {}).get("day", {})
        pcs = [v.get("AAAAA", {}).get("i", {}).get("pc") for k, v in srv.items() if k.startswith("i5") and isinstance(v, dict)]
        zs = []
        for k, v in srv.items():
            if not isinstance(v, dict): continue
            for kk, vv in v.items():
                if kk == "AAAAA" and isinstance(vv, dict) and isinstance(vv.get("i"), dict): zs.append(vv["i"].get("pc"))
        ok("c1.3" in zs, "⑤ 가짜 서버 친구 정보 i.pc = c1.3 %s" % zs[:4])
        await B.screenshot(path=OUT + "hud754_friend390.png")
        # ⑥ 채팅 모양
        r = await E("""()=>[HYCHAT.picSt({p:'s1.2'}), HYCHAT.picIn({p:'s1.2'}), HYCHAT.picSt({p:'c4.0'}), HYCHAT.picSt({p:'bad', f:2}), HYCHAT.picIn({p:'a123.5'}).indexOf('<svg')>=0, HYCHAT.picOk('c9.0'), HYCHAT.myF()]""")
        ok("#2fbf71" in r[0] and "🌈" in r[1] and "12.5" not in r[2] and "50% 0" in r[2] and "#ff6e9e" in r[2] and "25% 0" in r[3] and r[4] and r[5] is False and r[6] == 1, "⑥ 채팅 그림 모양 · 이상한 값은 예전 얼굴 · 캐릭터 고르면 f 도 그 캐릭터 %s" % r[6])
        # ⑦ Mia 알림 = 작은 한 줄
        await E("()=>toast('👩‍🌾 <b>Mia</b>: 오늘 📚 <b>Daily 30</b> 한 판 하면<br>🪱 미끼 5개', 4000, 'tip')"); await A.wait_for_timeout(500)
        r = await E("()=>{ const t=document.getElementById('toast'), q=t.getBoundingClientRect(); return [t.classList.contains('tip'), Math.round(q.left), Math.round(q.height), Math.round(q.top)]; }")
        ok(r[0] and r[1] < 30 and r[2] < 40, "⑦ Mia 알림 = 왼쪽 위 작은 한 줄 %s" % r)
        r = await E("()=>{ const t=document.getElementById('toast').getBoundingClientRect(), q=document.getElementById('ihRes').getBoundingClientRect(); return [Math.round(t.right), Math.round(q.left), Math.round(t.top), Math.round(q.bottom)]; }")
        ok(r[0] <= r[1] or r[2] >= r[3], "⑦ 알림 한 줄이 💎🪙 알약을 안 가림 %s" % r)
        await A.screenshot(path=OUT + "hud754_tip390.png")
        # ⑧ 겹침
        OVL = """()=>{ const ids=['ihMe','ihMore','ihMenu','ihRes','bBack'], R={}; ids.forEach(id=>{ const e=document.getElementById(id); if(e && e.getClientRects().length){ const q=e.getBoundingClientRect(); R[id]=[q.left,q.top,q.right,q.bottom]; } });
          const L=Object.keys(R), out=[]; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a=R[L[i]], b=R[L[j]]; if(a[0]<b[2]-1 && b[0]<a[2]-1 && a[1]<b[3]-1 && b[1]<a[3]-1) out.push(L[i]+'×'+L[j]); } return out; }"""
        ok(await E(OVL) == [], "⑧ 휴대폰 위 단추 겹침 없음 %s" % (await E(OVL)))
        await A.context.close(); await B.context.close()
        # 패드
        P = await kid("PADAA", "젤리", 820, 1180)
        ok(await enter(P), "⑧ 패드 🏝 들어감")
        await P.wait_for_timeout(1200)
        ok(await P.evaluate(OVL) == [], "⑧ 패드 위 단추 겹침 없음 %s" % (await P.evaluate(OVL)))
        await P.screenshot(path=OUT + "hud754_pad820.png")
        await P.evaluate("()=>document.getElementById('ihMe').click()"); await P.wait_for_timeout(500); await P.evaluate("()=>document.getAnimations().forEach(a=>{ try{ if(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#ihPk')) a.finish(); }catch(e){} })")
        r = await P.evaluate("()=>{ const c=document.querySelector('#ihPk .cd').getBoundingClientRect(), m=document.getElementById('ihMe').getBoundingClientRect(); return [Math.round(c.left), Math.round(c.top - m.bottom), Math.round(c.bottom), innerHeight]; }")
        ok(r[0] < 30 and -5 < r[1] < 30 and r[2] < r[3], "⑧ 패드: 판이 왼쪽 위 그림 바로 아래 · 화면 안 %s" % r)
        await P.screenshot(path=OUT + "hud754_pick820.png")
        await P.context.close()
        await br.close()
    errs = [e for e in errs if "Failed to load" not in e and "GL Driver" not in e]
    ok(not errs, "오류 없음 %s" % errs[:5])
    print("\n결과:", "모두 통과 ✅" if not bad else "실패 %d개 ❌" % len(bad))
    for b in bad: print("BAD", b)
    sys.exit(1 if bad else 0)

asyncio.run(main())
