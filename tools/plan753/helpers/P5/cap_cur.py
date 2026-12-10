"""P5 지금 화면 찍기 (cur/P5) — 한 번에 브라우저 하나"""
import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P5')
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from p5_open import kid_page
from mockkit import CUR, snap
SHOTS = [
  # (파일, w, h, set, view, title, wd, word, t, lv, sb)
  ('path_short', 820,1180,'short','path',None,None,None,'card',0,True),
  ('path_vowel2', 820,1180,'vowel2','path',None,None,None,'card',0,True),
  ('card_cat', 820,1180,'short','card','-at',None,'cat','card',0,True),
  ('card_cat_old', 820,1180,'short','card','-at',None,'cat','card',0,False),
  ('blend_ship', 820,1180,'digr','q','sh- (앞)',None,'ship','blend',0,True),
  ('vhear', 820,1180,'short','q','-at',None,None,'vhear',1,True),
  ('first_abc', 820,1180,'abc','q','b',None,None,'first',1,True),
  ('make_abc', 820,1180,'abc','q','b',None,None,'spell',2,True),
  ('path_short', 390,844,'short','path',None,None,None,'card',0,True),
  ('card_cat', 390,844,'short','card','-at',None,'cat','card',0,True),
  ('blend_ship', 390,844,'digr','q','sh- (앞)',None,'ship','blend',0,True),
]
async def main():
    only = sys.argv[1:] 
    for (nm,w,h,st,view,title,wd,word,t,lv,sb) in SHOTS:
        if only and nm not in only: continue
        errs=[]
        try:
            async with kid_page(w,h,set=st,view=view,title=title,wd=wd,word=word,t=t,lv=lv,sb=sb,errs=errs) as pg:
                await snap(pg, CUR+'P5/%s_%d.png'%(nm,w))
                if view=='path':
                    await snap(pg, CUR+'P5/%s_%d_full.png'%(nm,w), full=False)
                print(nm, w, 'ok', errs[:2])
        except Exception as e:
            print(nm, w, 'FAIL', e)
asyncio.run(main())
