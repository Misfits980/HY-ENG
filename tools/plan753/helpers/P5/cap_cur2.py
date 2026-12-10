"""P5 지금 화면 2 — World 이름(한글 소리) · 관리 화면(🎙 자리) · 단모음 듣기(vhear)"""
import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P5')
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1')
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from p5_open import kid_page
from mockkit import CUR, snap
SCROLL = "(k)=>{ const w=document.querySelectorAll('#stMap .stWorld')[k]; if(!w) return 'no'; w.scrollIntoView({block:'start'}); return document.querySelectorAll('#stMap .stWorld').length; }"
async def main():
    for w,h in [(820,1180),(390,844)]:
        async with kid_page(w,h,set='vowel2',view='path') as pg:
            print('vowel2 worlds', await pg.evaluate(SCROLL, 3)); await pg.wait_for_timeout(400)
            await snap(pg, CUR+'P5/path_vowel2_w4_%d.png'%w)
        async with kid_page(w,h,set='abc',view='path') as pg:
            print('abc', await pg.evaluate(SCROLL, 0)); await pg.wait_for_timeout(300)
            await snap(pg, CUR+'P5/path_abc_w1_%d.png'%w)
    async with kid_page(820,1180,set='short',view='q',title='-at',t='blend',lv=1) as pg:
        await snap(pg, CUR+'P5/vhear_820.png')
    async with kid_page(820,1180,set='sight',view='card',title='I · a · the',word='see') as pg:
        await snap(pg, CUR+'P5/card_sight_820.png')
    async with kid_page(820,1180,set='long',view='card',title='-ake',word='cake') as pg:
        await snap(pg, CUR+'P5/card_cake_820.png')
        # 조각 다 누르기 → 완성 뒤 카드
        await pg.evaluate("""()=>{ const S=StudyUI.qs[StudyUI.i].sb; for(let k=0;k<S.ch.length;k++){ const b=[...document.querySelectorAll('#stQ .sbT:not(.used)')].find(x=>S.ch[+x.dataset.i]===S.ch[S.at]); b.click(); } }""")
        await pg.wait_for_timeout(2500); await snap(pg, CUR+'P5/card_cake_done_820.png')
    from p1_admin_open import admin_page
    async with admin_page(1366, 900, 'set') as pg:
        await pg.wait_for_timeout(800); await snap(pg, CUR+'P5/admin_set_1366.png')
    async with admin_page(390, 844, 'more') as pg:
        await pg.wait_for_timeout(800); await snap(pg, CUR+'P5/admin_more_390.png')
asyncio.run(main())
