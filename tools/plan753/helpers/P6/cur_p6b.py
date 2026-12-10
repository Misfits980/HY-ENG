"""P6 지금 화면 가는 길 확인 2 — 섬 광장 · 놀이 섬 · 🚧 빈 자리(남동) · 🌫 안개 섬 다리 · 🐾 단어 손님 책 · 📱 HY폰 · 💦 아레나 메뉴 · 겨울 광장
   python3 cur_p6b.py [390x844|820x1180] → B/cur/P6/*.png"""
import asyncio, os, sys, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import ORIGIN, real_errs
from fakefb import fake
from playwright.async_api import async_playwright
B = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/'
OUTD = B + 'cur/P6/'; os.makedirs(OUTD, exist_ok=True)
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
SZ = (sys.argv[1] if len(sys.argv) > 1 else '390x844').split('x'); W, H = int(SZ[0]), int(SZ[1])
# 단어 손님: Daily 30 기억 칸 3↑ 동물 5개(이사 옴) + 오늘 본 동물 2개(놀러 옴)
PREP = """()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('hyeng_proto_code', JSON.stringify('MT753')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99}));
  localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_twnight', JSON.stringify(Date.now()+864e5));
  const t=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
  localStorage.setItem('hyeng_study_v1', JSON.stringify({set:'basic', lv:{}, seen:{}, srs:{cat:[4,t+5], dog:[3,t+3], rabbit:[5,t+9], panda:[3,t+2], horse:[4,t+6]}, sd:{fox:t, deer:t}})); }"""
GO = """([x,z])=>{ const h=HOUSE.hero(); h.g.position.x=x; h.g.position.z=z; try{ h.path=[]; }catch(e){} dirty=true; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1.5, has_touch=True, is_mobile=W < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        pg = await ctx.new_page(); pg.set_default_timeout(180000); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(300)
        await pg.evaluate(PREP); await pg.reload(wait_until="load")
        for _ in range(400):
            if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && window.MG && renderer.info.render.frame>2)"): break
            await pg.wait_for_timeout(250)
        if await pg.evaluate("()=>HOUSE.place()") != "isle":
            await pg.evaluate("()=>ISLE.enter()")
            for _ in range(200):
                try:
                    if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                except Exception: pass
                await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(3000)
        tag = '%d' % W; info = {}
        info['place'] = await pg.evaluate("()=>HOUSE.place()")
        info['hero0'] = await pg.evaluate("()=>{ const p=HOUSE.hero().g.position; return [+p.x.toFixed(1), +p.z.toFixed(1)]; }")
        info['spots'] = await pg.evaluate("()=>{ const o={}; ['free_free1','free_free2','free_free3','bowl','fruit','arena','grid','card'].forEach(k=>{ const s=(k.startsWith('free')?(ISLE.SPOT||{})[k]:MG.SPOT[k]); if(s) o[k]=s.map(v=>+(+v).toFixed(1)); }); return o; }")
        info['guest'] = await pg.evaluate("()=>({n:GUEST.count(), L:GUEST.LIST.length, picks:GUEST.picks()})")
        for nm, xz in [("plaza", [140, 143]), ("park", [246, 142]), ("free2", [243, 162]), ("fogbridge", [116, 46])]:
            await pg.evaluate(GO, xz); await pg.wait_for_timeout(2200)
            await pg.screenshot(path=OUTD + 'isle_%s_%s.png' % (nm, tag))
        await pg.evaluate(GO, [140, 143]); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>document.getElementById('ihMenu').click()"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUTD + 'hyphone_%s.png' % tag)
        await pg.evaluate("()=>{ const b=document.querySelector('[data-m=\"guest\"]'); if(b) b.click(); }"); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=OUTD + 'guest_book_%s.png' % tag)
        await pg.keyboard.press('Escape'); await pg.evaluate("()=>{ document.querySelectorAll('.on').forEach(e=>{ if(/gSheet|ihPh|phone/i.test(e.id+e.className)) e.classList.remove('on'); }); }")
        await pg.evaluate("()=>MG.enter('arena', {})"); await pg.wait_for_timeout(4000)
        await pg.screenshot(path=OUTD + 'arena_menu_%s.png' % tag)
        await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1500)
        print(json.dumps(info, ensure_ascii=False), 'errs', real_errs(errs)[:3])
        await br.close()
asyncio.run(main())
