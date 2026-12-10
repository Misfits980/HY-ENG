import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1')
from p1_admin_open import admin_page
O='/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1/out/'
async def main():
    errs=[]
    async with admin_page(390, 844, 'now', room=True, errs=errs, dsf=1) as pg:
        await pg.wait_for_timeout(1200)
        r = await pg.evaluate("()=>({rm:(document.getElementById('adRemote')||{}).innerText||''})")
        print('room', r['rm'][:200].replace('\n',' | '))
        await pg.screenshot(path=O+'verify_390_now_room.png')
    async with admin_page(390, 844, 'more', errs=errs, dsf=1) as pg:
        await pg.screenshot(path=O+'verify_390_more.png')
    print('errs', [e for e in errs if 'Failed to load' not in e][:5])
asyncio.run(main())
