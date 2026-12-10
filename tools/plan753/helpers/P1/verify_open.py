import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1')
from p1_admin_open import admin_page
O='/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1/out/'
async def main():
    errs=[]
    async with admin_page(390, 844, 'class', mgr=True, acct=True, errs=errs, dsf=1) as pg:
        r = await pg.evaluate("()=>({conn:document.getElementById('adConn').className, clean:!!document.querySelector('#adTmList .dyWarn'), acct:(document.getElementById('acAdm')||{}).innerText||'', mgr:document.getElementById('a2Mgr').open})")
        print('390 class', r['conn'], 'clean', r['clean'], 'mgr', r['mgr'], 'acct', r['acct'][:160].replace('\n',' | '))
        await pg.screenshot(path=O+'verify_390_class_mgr.png')
        await pg.evaluate("()=>{ const c=document.getElementById('acAdm'); if(c) c.scrollIntoView({block:'start'}); }"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=O+'verify_390_class_acct.png')
    async with admin_page(1366, 900, 'class', kid='r3', errs=errs, dsf=1) as pg:
        r = await pg.evaluate("()=>{ const s=document.getElementById('adKidSh'); return {on:!s.hidden, wd:s.classList.contains('wd'), w:Math.round(s.getBoundingClientRect().width), conn:document.getElementById('adConn').className}; }")
        print('1366 class kid', r)
        await pg.screenshot(path=O+'verify_1366_class_kid.png')
    async with admin_page(820, 1180, 'rec', view='today', errs=errs, dsf=1) as pg:
        await pg.screenshot(path=O+'verify_820_rec_today.png')
    print('errs', [e for e in errs if 'Failed to load' not in e][:5])
asyncio.run(main())
