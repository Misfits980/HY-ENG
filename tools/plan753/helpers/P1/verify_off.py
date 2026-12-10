import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1')
from p1_admin_open import admin_page
async def main():
    async with admin_page(390, 844, 'rec', view='sheet', offline=True, dsf=1) as pg:
        t = await pg.evaluate("()=>(document.getElementById('adBody').innerText.match(/v\\d+ ?(으로|로) (올리|바꾸)/g)||[]).length")
        print('upgrade msgs', t)
asyncio.run(main())
