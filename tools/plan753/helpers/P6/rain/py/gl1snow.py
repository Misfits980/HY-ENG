# WebGL1 + 눈 모드(uSnow) · 2단계(화소 1) 셰이더 분기도 컴파일·그리기 확인
import asyncio, json, sys
sys.argv=[sys.argv[0]]
exec(open('/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/dev/gl1check2.py').read().replace('asyncio.run(main())','').replace("window.HOUSE = {place: () => 'yard'", "window.ISLE={snowOn:()=>true, OX:0, OZ:0, lake:()=>null, inIsle:()=>true, waterCell:()=>false}; window.HOUSE = {place: () => 'isle'").replace("RAIN.env(true, 'yard');","RAIN.env(true, 'isle');"))
asyncio.run(main())
