"""P4 계획: 관리 → 🎯 기록 → 💬 채팅 카드를 harness 로 여는 길 확인 (서버 없음 → 목록은 HyChatT.L 에 지어낸 것을 넣음)
   python3 probe_admin.py [w h]"""
import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from mockkit import *

W = int(sys.argv[1]) if len(sys.argv) > 1 else 1366
H = int(sys.argv[2]) if len(sys.argv) > 2 else 900
ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}, "r3": {"n": "콩콩", "t": "t2"}},
          "t": {"t1": {"n": "돌고래반", "e": "🐬"}, "t2": {"n": "고래반", "e": "🐳"}, "t9": {"n": "새싹반", "e": "🌱", "g": "k"}}}
FILL = """()=>{ const now=Date.now(), L=[
  {id:'a1', u:'k_bbbbbbbbbbbb', aid:'byul', rid:'r2', n:'별사탕', t:'t1', m:'안녕 얘들아 👋', at:now-40*60000, b:0, r:'', rep:0},
  {id:'a2', u:'k_cccccccccccc', aid:'kong', rid:'r3', n:'콩콩', t:'t2', m:'야 *** 졌다', at:now-30*60000, b:1, r:'(거르기 전 글)', rep:2},
  {id:'a3', u:'k_aaaaaaaaaaaa', aid:'toto', rid:'r1', n:'토토', t:'t1', m:'마이타운 낚시 가자!', at:now-20*60000, b:0, r:'', rep:0},
  {id:'a4', u:'k_cccccccccccc', aid:'kong', rid:'r3', n:'콩콩', t:'t2', m:'내 번호 ***', at:now-10*60000, b:1, r:'(거르기 전 글)', rep:1}];
  HyChatT.L=L; HyChatT.err=''; HyChatT.busy=false; HyChatT.trig=true; HyChatT.arcAt=now-25*60000; HyChatT.paint(); return L.length; }"""

import json
BEFORE = "(()=>{ try{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); sessionStorage.setItem('hyeng_admin_tab','rec'); localStorage.setItem('hyeng_teacher_dev','1'); localStorage.setItem('hyeng_fb_local', JSON.stringify({hy:{roster:%s}})); }catch(e){} })()" % json.dumps(ROSTER, ensure_ascii=False)
async def main():
    errs = []
    async with game(W, H, errs=errs, before=BEFORE) as pg:
        await pg.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=tab][data-t=rec]'); if(b) b.click(); }"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=v2Rv][data-v=chat]'); if(b) b.click(); }"); await pg.wait_for_timeout(1200)
        n = await pg.evaluate(FILL); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ const e=document.getElementById('adCh'); if(e) e.scrollIntoView({block:'start'}); }")
        await snap(pg, CUR + 'P4/admin_chat_%d.png' % W)
        print('filled', n, 'text', (await pg.evaluate("()=>(document.getElementById('adCh')||{}).innerText||''"))[:160].replace('\n', ' | '))
        print('errs', real_errs(errs)[:3])

if __name__ == '__main__':
    asyncio.run(main())
