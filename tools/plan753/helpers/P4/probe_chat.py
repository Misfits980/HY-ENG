"""P4 계획: 지금 채팅 창을 harness 로 여는 길 확인 (가짜 계정 · 서버 없음 · 바깥 연결 막힘)
   python3 probe_chat.py [w h]  → cur/P4/chat_<w>.png"""
import asyncio, sys, json
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from mockkit import *

W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
H = int(sys.argv[2]) if len(sys.argv) > 2 else 844
BEFORE = """(()=>{ try{
  localStorage.setItem('hyeng_acct', JSON.stringify({uid:'k_aaaaaaaaaaaa', tok:'h.p.s', dk:'devtest01', ds:'x', exp:Date.now()+30*864e5, n:'토토', t:'t1', id:'toto'}));
  localStorage.setItem('hyeng_chat_team', JSON.stringify({t:'t1', at:Date.now(), v:{n:'돌고래반', e:'🐬'}}));
  localStorage.setItem('hyeng_chat_ok', '1');
}catch(e){} window.HY_CHAT_NIGHT=false; window.HY_CHAT_POLL=1; })()"""
MSGS = """()=>{ const now=Date.now(), mk=(i,u,n,f,m,tn)=>[(now-(9-i)*60000).toString(36)+'_x'+i, {u, n, f, m, at:now-(9-i)*60000, tn}];
  const L=[mk(1,'k_bbbbbbbbbbbb','별사탕',2,'안녕 얘들아 👋','돌고래반'), mk(2,'k_cccccccccccc','콩콩',5,'마이타운 낚시 가자!','고래반'), mk(3,'k_aaaaaaaaaaaa','토토',0,'좋아! 5시에 광장','돌고래반'),
           mk(4,'k_dddddddddddd','몽글',7,'Let\\'s play!','상어반'), mk(5,'k_bbbbbbbbbbbb','별사탕',2,'나 Daily 30 다 했어 🎉','돌고래반')];
  const o={}; L.forEach(([k,v])=>o[k]=v); HYCHAT._apply('/', o, false); return Object.keys(HYCHAT.S.msgs).length; }"""

async def main():
    errs = []
    async with game(W, H, before=BEFORE, errs=errs) as pg:
        await pg.wait_for_timeout(1500)
        st = await pg.evaluate("()=>({acct:!!localStorage.getItem('hyeng_acct'), can:HYCHAT.can(), kin:HYCHAT.kinder(), acUI:(document.getElementById('acctUI')||{className:''}).className, btn:!!document.getElementById('hycBtn')})")
        print('state', st)
        await pg.evaluate("()=>{ const a=document.getElementById('acctUI'); if(a) a.classList.remove('on'); }")
        ok = await pg.evaluate("()=>HYCHAT.open()")
        n = await pg.evaluate(MSGS)
        await pg.wait_for_timeout(400)
        print('open', ok, 'msgs', n)
        await snap(pg, CUR + 'P4/chat_%d.png' % W)
        # 꾹 메뉴(🚩 · 🙈)
        await pg.evaluate("()=>{ const m=[...document.querySelectorAll('#hycList .m:not(.me)')].pop(); if(m) m.click(); }")
        await pg.wait_for_timeout(300)
        await snap(pg, CUR + 'P4/chat_pop_%d.png' % W)
        print('errs', real_errs(errs)[:3])

if __name__ == '__main__':
    asyncio.run(main())
