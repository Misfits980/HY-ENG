"""P5: 패드 세로 · 휴대폰에서 문제 화면 빈 곳(문제 끝 ~ 아래 단추 사이) · 돌/보기 크기 재기"""
import asyncio, sys, json
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P5')
from p5_open import kid_page
JS = r"""()=>{ const r=e=>{ if(!e) return null; const b=e.getBoundingClientRect(); return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]; };
  const Q=document.getElementById('stQ'), F=document.getElementById('stFoot'); let bottom=0; Q.querySelectorAll('*').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.height>0 && b.width>0) bottom=Math.max(bottom,b.bottom); });
  const ft=F.getBoundingClientRect().top; const tile=Q.querySelector('.sbT, .stOpt, .bdT');
  return {vw:innerWidth, vh:innerHeight, q:r(Q), contentBottom:Math.round(bottom), footTop:Math.round(ft), gap:Math.round(ft-bottom), gapPct:Math.round((ft-bottom)/innerHeight*100), tile:r(tile), card:r(Q.querySelector('.stCard, .stPrompt')) }; }"""
CASES=[('card','short','-at','cat','card',0),('blend','digr','sh- (앞)','ship','blend',0),('first','abc','b',None,'first',1),('make','abc','b',None,'spell',2)]
async def main():
    out={}
    for w,h in [(820,1180),(390,844)]:
        for nm,st,title,word,t,lv in CASES:
            async with kid_page(w,h,set=st,view='card' if t=='card' else 'q',title=title,word=word,t=t,lv=lv) as pg:
                out['%s_%d'%(nm,w)] = await pg.evaluate(JS)
                print(nm, w, out['%s_%d'%(nm,w)])
    json.dump(out, open('space_now.json','w'), indent=1)
asyncio.run(main())
