"""P4 계획: My Town 우체국(📮 편지 쓰기) · 💬 말하기 띠를 harness 로 여는 길 확인
   python3 probe_town.py [w h]  (HY_REAL3D=1 이면 진짜 3D)"""
import asyncio, sys, os
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from mockkit import *
from probe_chat import BEFORE

W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
H = int(sys.argv[2]) if len(sys.argv) > 2 else 844
PREP = BEFORE[:-4] + """ try{ localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO1')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_dev','dTOTO1'); localStorage.setItem('hyeng_me', JSON.stringify({id:'kTOTO1', t:'t1'})); }catch(e){} })()"""

os.environ["HY_REAL3D"] = "1"
from playwright.async_api import async_playwright
from harness import boot as hboot
async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1.5, has_touch=W < 1000, is_mobile=W < 700, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script(PREP)
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await hboot(pg)
        await pg.goto(ORIGIN + 'proto/house.html?isle=1')
        for _ in range(80):
            if await pg.evaluate("()=>!!window.HOUSE && !!window.TFAC"): break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(2500)
        print('url', pg.url)
        st = await pg.evaluate("()=>({house:!!window.HOUSE, chat:!!window.HYCHAT && HYCHAT.can(), ih:!!document.getElementById('ihChat'), feed:!!document.getElementById('vcFeed')})")
        print('state', st)
        await snap(pg, CUR + 'P4/town_%d.png' % W)
        if not st['house']: print('errs', real_errs(errs)[:5]); return
        await pg.evaluate("()=>{ try{ tut.s=99; tutSave(); }catch(e){} ISLE.enter(); }")
        for _ in range(200):
            if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(250)
        print('place', await pg.evaluate("()=>HOUSE.place()"))
        await pg.wait_for_timeout(1500)
        await snap(pg, CUR + 'P4/isle_%d.png' % W)
        fe = await pg.evaluate("()=>{ const V=HOUSE.VLN; V.on=true; V.feed=[]; HOUSE.vcHy({u:'k_bbbbbbbbbbbb', n:'별사탕', c:'BYUL1', m:'낚시터에서 만나!', at:Date.now()}); HOUSE.vcHy({u:'k_cccccccccccc', n:'콩콩', c:'KONG1', m:'Let\\'s go fishing!', at:Date.now()}); return document.getElementById('vcFeed').innerText; }")
        await pg.wait_for_timeout(300)
        await snap(pg, CUR + 'P4/town_feed_%d.png' % W)
        print('feed', fe.replace('\n', ' | '))
        await pg.evaluate("()=>TFAC.openPost('out')")
        await pg.wait_for_timeout(1500)
        await snap(pg, CUR + 'P4/post_out_%d.png' % W)
        await pg.evaluate("()=>TFAC.openPost('in')")
        await pg.wait_for_timeout(1500)
        await snap(pg, CUR + 'P4/post_in_%d.png' % W)
        print('errs', real_errs(errs)[:3])

asyncio.run(main())
