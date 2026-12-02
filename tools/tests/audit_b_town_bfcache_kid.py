"""🏡 My Town 을 「뒤로 가기」(bfcache)로 다시 열면 앞 아이(로그아웃한 아이)의 🪙·은행·가방·집 코드가 그대로인지 (audit 1차 · v742)

무엇을 보나
  아이 개인 갤럭시 탭(세로 820×1180 · 진짜 터치 · 한국 시간대) 하나를 두 아이가 번갈아 쓰는 경우.
    ① 계정 「하늘」(지어낸 별명)로 로그인된 탭 — 🪙 500 · 🐷 자유 저금 🪙 300 · 가방 🐙 문어 3마리 · 집 코드 QAHA2
    ② My Town(proto/house.html)을 켬 → 위 왼쪽 「◀ 게임으로」를 진짜 터치 (href = 새 기록 → My Town 은 뒤로 가기 캐시(bfcache)에 남음)
    ③ 게임 첫 화면에서 하늘 로그아웃 (acct.js 진짜 Acct.logout — 서버에 저장 확인만 가짜로 「됨」) → 기기 기록이 지워지고 새로 켜짐
    ④ 다른 아이 「바다」 로그인 (진짜 Acct.won + Acct.apply — 서버에서 받은 바다 기록을 그대로 씀) → 🪙 80 · 저금 0 · 가방 🐌 달팽이 1 · 집 코드 QABA3
    ⑤ 안드로이드 「뒤로」 (page.go_back) → My Town 이 bfcache 에서 그대로 돌아옴 (pageshow persisted=true)
    ⑥ 바다가 HUD 🪙 칸을 진짜 터치 → 🏦 마을 은행 → 「🐷 저금·적금」 탭 진짜 터치 → 「💱 환전」 탭 → 「💎 1」 사기 진짜 터치
  그때 화면(HUD 🪙 · 은행 「내 코인」 · 자유 저금)과, 💎 1 을 산 뒤 바다 칸(localStorage)에 남은 🪙·가방을 본다.
  준비(조작 아님):
    · house.html 은 저장소의 가짜 3D(fake_three.js)만으로는 첫 스크립트가 멈춤 → 이 시험 안에서만 가짜 3D 에 모자란 이름(LineSegments ·
      InstancedMesh · Box3 · setViewOffset …)을 빈 대역으로 덧붙여 내어 줌 (저장소 파일은 그대로 · 진짜 3D 안 씀).
    · Playwright 는 기본으로 bfcache 를 끔(--disable-back-forward-cache) → 이 시험만 그 스위치를 빼고 full chromium(channel="chromium")으로 띄움.
      브라우저가 스스로 바깥에 가는 요청은 닿지 않는 프록시(127.0.0.1:9)로 막음 · 페이지 요청은 harness route 가 저장소 파일로만 대답.
    · 계정 서버·Firebase 는 부르지 않음: 로그아웃의 「서버에 저장됐는지 확인」(Acct.save)만 「됨」으로 바꿔 두고, 로그인은 서버가 돌려준 것과
      같은 모양의 값을 진짜 Acct.won / Acct.apply 에 넣음 (기기 기록을 지우고·쓰고·새로 켜는 것은 acct.js 진짜 코드).
    · My Town 에 처음 들어가기는 page.goto (게임의 「🏡 My Town」 고르기 대신 — 오늘 Stage 3개 잠금을 건너뜀).

버그가 있으면
  proto/house.html 의 pageshow 가 💎(지갑)만 다시 읽고, 가방(bag) · 집 코드(myCode) 는 처음 켤 때 한 번 읽은 하늘 것 그대로 →
  바다가 💎 1 을 사면 buyGem → saveBag 이 하늘 가방(🐙×3)을 바다 칸(hyeng_proto_bag)에 덮어씀 · 집 코드는 메모리에 하늘 것(친구·방명록·시세가 하늘 집으로) →
  「BAD 바다 가방이 하늘 가방(🐙×3)으로 덮임 …」 · 「BAD 집 코드(메모리) QAHA2 = 하늘 것 …」 을 찍고 마지막에 「BAD 뒤로 가기로 돌아온 My Town …」, exit 1.
  (🪙 · 은행(BK)은 town-eco.js 의 storage 이벤트가 돌아올 때 따라와서 이 크롬에서는 바다 것 — 그래도 HUD 🪙 · 은행 「내 코인」 · 자유 저금 ·
   사기 뒤 🪙 가 하늘 것이면 그것도 「BAD …」 로 찍음)
  고쳐지면(돌아올 때 아이가 바뀐 것을 알고 새로 켜거나 다시 읽음) 「OK 뒤로 가기로 돌아와도 My Town 은 지금 아이(바다) 것 …」 을 찍고 exit 0.
  콘솔 오류는 real_errs 로 걸러 「errs [...]」. bfcache 가 이 브라우저에서 안 돌거나 화면이 안 뜨면 시험 준비 실패(exit 2) — 시험을 고쳐야 함.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time
from playwright.async_api import async_playwright

def fail_setup(msg):
    print("SETUP " + msg + " — 시험을 고쳐야 함", flush=True); sys.exit(2)

# ── 가짜 3D 에 모자란 이름 — house.html 이 끝까지 돌 만큼만 (그림은 안 그림 · 이 시험 안에서만) ──
PATCH3D = r"""(function(){ const T=window.THREE;
  ["MeshBasicMaterial","MeshStandardMaterial","MeshToonMaterial","MeshLambertMaterial","MeshPhongMaterial","PointsMaterial","ShaderMaterial","SpriteMaterial","LineBasicMaterial"].forEach(n=>{ const C=T[n]; T[n]=class extends C{ constructor(o){ super(o); if(!this.userData) this.userData={}; } }; });
  const any=(base)=>new Proxy(base||{}, {get(t,k){ if(k in t) return t[k]; if(typeof k==="symbol" || k==="then") return undefined; return t[k]=function(){ return this; }; }});
  const wrap=C=>class extends C{ constructor(...a){ super(...a); return any(this); } };
  const O3=T.Object3D, Geo=T.BufferGeometry;
  T.LineSegments=wrap(T.Mesh); T.Line=wrap(T.Mesh); T.SkinnedMesh=wrap(T.Mesh); T.Bone=wrap(O3);
  T.InstancedMesh=class extends T.Mesh{ constructor(g,m,n){ super(g,m); this.count=n; this.instanceMatrix={needsUpdate:false, setUsage(){ return this; }}; this.instanceColor=null; return any(this); } setMatrixAt(){} setColorAt(){} getMatrixAt(){} };
  ["Shape","Path","Matrix3","Plane","Ray","Sphere","Skeleton","AnimationClip","VectorKeyframeTrack","QuaternionKeyframeTrack","WebGLRenderTarget","DepthTexture"].forEach(n=>{ T[n]=class{ constructor(...a){ this.args=a; this.texture=new T.Texture(); return any(this); } }; });
  T.CatmullRomCurve3=class{ constructor(p){ this.points=p||[]; return any(this); } getPoints(n){ return Array.from({length:(n|0)+1}, ()=>new T.Vector3()); } getPointAt(){ return new T.Vector3(); } getPoint(){ return new T.Vector3(); } getTangentAt(){ return new T.Vector3(1,0,0); } getLength(){ return 1; } };
  T.Box3=class{ constructor(){ this.min=new T.Vector3(); this.max=new T.Vector3(); return any(this); } setFromObject(){ return this; } getSize(v){ return (v||new T.Vector3()).set(1,1,1); } getCenter(v){ return (v||new T.Vector3()); } expandByPoint(){ return this; } containsPoint(){ return false; } intersectsBox(){ return false; } };
  T.AnimationMixer=class{ constructor(){ return any(this); } clipAction(){ return any({}); } update(){} stopAllAction(){} };
  T.TubeGeometry=class extends Geo{}; T.EdgesGeometry=class extends Geo{};
  const addM=(C, o)=>{ Object.keys(o).forEach(k=>{ if(!C.prototype[k]) C.prototype[k]=o[k]; }); };
  addM(Geo, {toNonIndexed(){ return this; }, deleteAttribute(){ return this; }, computeTangents(){}, setDrawRange(){}, addGroup(){}, clearGroups(){}});
  addM(T.PerspectiveCamera, {setViewOffset(){}, clearViewOffset(){}, setFocalLength(){}});
  addM(O3, {getWorldDirection(v){ return (v||new T.Vector3()).set(0,0,-1); }, getWorldQuaternion(q){ return q||new T.Quaternion(); }, worldToLocal(v){ return v; }, localToWorld(v){ return v; }, updateWorldMatrix(){}, raycast(){},
    rotateY(a){ this.rotation.y+=a; return this; }, rotateX(a){ this.rotation.x+=a; return this; }, rotateZ(a){ this.rotation.z+=a; return this; }, translateX(){ return this; }, translateY(){ return this; }, translateZ(){ return this; }});
  Object.assign(T,{DynamicDrawUsage:35048, LoopOnce:2200, LoopRepeat:2201, UnsignedIntType:1014, LuminanceFormat:1024, GreaterDepth:6});
})();"""
FAKE3D = open(os.path.join(HERE, "fake_three.js"), encoding="utf-8").read() + "\n" + PATCH3D

async def troute(r):
    if r.request.url.split("?")[0] == ORIGIN + "three.min.js":
        return await r.fulfill(status=200, body=FAKE3D, content_type="text/javascript")
    return await route(r)

# 문서마다 — 켜질 때 표(boot) · pageshow(persisted) 기록 (sessionStorage 라 다시 켜져도 남음)
INIT = r"""(()=>{ const b=Math.random().toString(36).slice(2,9); window.__qaBoot=b;
  addEventListener("pageshow", e=>{ try{ const L=JSON.parse(sessionStorage.getItem("__qa_ps")||"[]"); L.push([location.pathname.split("/").pop(), b, !!e.persisted]); sessionStorage.setItem("__qa_ps", JSON.stringify(L)); }catch(_){} }); })();"""

NOW_MS = int(time.time() * 1000)
def kid_data(code, coin, bank_sv, bag, gems):
    """서버(계정 기록)에 든 모양 그대로 — 값은 모두 문자열 (store() 는 JSON 으로 적음)"""
    return {"hyeng_proto_code": json.dumps(code), "hyeng_proto_coin": json.dumps(coin),
            "hyeng_proto_bank": json.dumps({"sv": bank_sv, "st": NOW_MS - 86400000 if bank_sv else 0, "svm": bank_sv, "lk": [], "gm": []}),
            "hyeng_proto_bag": json.dumps(bag), "hyeng_proto_gems": json.dumps(gems),
            "hyeng_wallet_v1": json.dumps({"gems": gems, "pts": 0, "owned": [], "wear": {}, "paid": {"town-merge": 1}, "earned": gems}),
            "hyeng_proto_tut": json.dumps({"s": 99}), "hyeng_proto_epoch": "536", "hyeng_proto_gmerged": "1"}
A_BAG = [{"en": "octopus", "at": NOW_MS - 600000, "cm": 40, "sh": 0} for _ in range(3)]
B_BAG = [{"en": "snail", "at": NOW_MS - 600000, "cm": 3, "sh": 0}]
A = dict(nick="하늘", id="haneul", uid="qaUidA742", rid="qa_haneul", code="QAHA2", coin=500, sv=300, bag=A_BAG, gems=100)
B = dict(nick="바다", id="bada", uid="qaUidB742", rid="qa_bada", code="QABA3", coin=80, sv=0, bag=B_BAG, gems=30)
def acct_rec(k):
    return {"uid": k["uid"], "dk": "dk_" + k["id"], "ds": "ds_" + k["id"], "tok": "qa-tok", "exp": NOW_MS + 7 * 864e5, "id": k["id"], "n": k["nick"], "rid": k["rid"]}

ST = """()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return localStorage.getItem(k); } };
  let mem={}; try{ mem={code:myCode, coin:TECO.coins(), bag:bag.map(x=>x.en), gems, sv:TECO.bankV().sv, kid:kidInfo().n}; }catch(e){ mem={err:String(e).slice(0,80)}; }
  const h=document.querySelector('#hCoin b');
  return {boot:window.__qaBoot, page:location.pathname.split('/').pop(), mem, hud:h?h.textContent.trim():null,
    ls:{nick:localStorage.getItem('hyeng_nick'), code:g('hyeng_proto_code'), coin:g('hyeng_proto_coin'), bag:(g('hyeng_proto_bag')||[]).map(x=>x.en), sv:(g('hyeng_proto_bank')||{}).sv, gems:(g('hyeng_wallet_v1')||{}).gems, acct:(g('hyeng_acct')||{}).n}}; }"""
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).visibility!=='hidden'}; }"""

async def tap(pg, sel, what, tries=30):
    """진짜 터치 — 덮여 있으면 비켜질 때까지 조금 기다렸다 누름"""
    c = None
    for _ in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return
        await pg.wait_for_timeout(150)
    if not c or not c["vis"]: fail_setup("안 보임: " + what + " " + sel)
    top = await pg.evaluate("(s)=>{ const el=document.querySelector(s), r=el.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return t ? (t.id||t.className||t.tagName) : null; }", sel)
    fail_setup(f"덮여서 못 누름: {what} {sel} (위에 {top})")

async def wait_js(pg, js, ms=15000):
    for _ in range(int(ms / 200)):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await pg.wait_for_timeout(200)
    return False

HOUSE_UP = "()=>typeof TECO==='object' && typeof myCode==='string' && !!document.querySelector('#hCoin b') && typeof kidInfo==='function'"

async def main():
    errs = []; bad = []
    def BAD(m):
        print("BAD " + m, flush=True); bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chromium", ignore_default_args=["--disable-back-forward-cache"], proxy={"server": "http://127.0.0.1:9"})
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page(); pg.set_default_timeout(30000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await pg.route("**/*", troute)

            # ① 하늘로 로그인된 탭 (게임 첫 화면)
            await pg.goto(ORIGIN + "index.html"); await settle(pg)
            seed = {"hyeng_acct": json.dumps(acct_rec(A)), "hyeng_acct_sync": json.dumps({"uid": A["uid"], "rev": 1, "h": "", "at": NOW_MS}),
                    "hyeng_nick": A["nick"], "hyeng_me": json.dumps({"id": A["rid"], "at": NOW_MS, "t": "", "acct": 1})}
            seed.update(kid_data(A["code"], A["coin"], A["sv"], A["bag"], A["gems"]))
            await pg.evaluate("(o)=>{ Object.keys(o).forEach(k=>localStorage.setItem(k, o[k])); }", seed)

            # ② My Town 켜기 → 「◀ 게임으로」 진짜 터치
            await pg.goto(ORIGIN + "proto/house.html")
            if not await wait_js(pg, HOUSE_UP, 30000): fail_setup("My Town(house.html)이 끝까지 안 뜸 (가짜 3D 대역 부족?) " + str(real_errs(errs)[:3]))
            await pg.wait_for_timeout(1500)
            s0 = await pg.evaluate(ST)
            print(f"② 하늘 My Town: HUD 🪙 {s0['hud']} · 메모리 {s0['mem']} · 저장 {s0['ls']}", flush=True)
            if s0["mem"].get("code") != A["code"] or s0["hud"] != str(A["coin"]): fail_setup(f"하늘 My Town 이 하늘 것으로 안 켜짐 {s0}")
            boot_town = s0["boot"]
            async with pg.expect_navigation(timeout=60000):
                await tap(pg, ".bar.top a.back", "◀ 게임으로")
            await settle(pg)
            print(f"   ◀ 게임으로 → {await pg.evaluate('location.pathname')}", flush=True)

            # ③ 하늘 로그아웃 (acct.js 진짜 — 「서버에 저장됐나」 확인만 가짜로 됨)
            await reload_by(pg, "()=>{ Acct.save=async()=>true; Acct.logout(); }")
            s1 = await pg.evaluate("()=>({acct:localStorage.getItem('hyeng_acct'), coin:localStorage.getItem('hyeng_proto_coin'), code:localStorage.getItem('hyeng_proto_code'), nick:localStorage.getItem('hyeng_nick')})")
            print(f"③ 하늘 로그아웃 뒤 기기 기록: {s1}", flush=True)
            if s1["acct"] or s1["coin"] or s1["code"]: fail_setup("로그아웃이 기기 기록을 안 지움 " + str(s1))

            # ④ 바다 로그인 (진짜 Acct.won → Acct.apply = 서버에서 받은 바다 기록을 씀 → 새로 켜짐)
            rec = acct_rec(B)
            won = {"uid": rec["uid"], "dk": rec["dk"], "ds": rec["ds"], "tok": rec["tok"], "exp": rec["exp"], "acct": {"id": B["id"], "n": B["nick"], "rid": B["rid"]}}
            srv = {"rev": 1, "d": json.dumps({"data": kid_data(B["code"], B["coin"], B["sv"], B["bag"], B["gems"])})}
            await reload_by(pg, "([w, s])=>{ Acct.won(w); Acct.apply(s, 'load'); }", [won, srv])
            s2 = await pg.evaluate(ST)
            print(f"④ 바다 로그인 뒤 기기 기록: {s2['ls']}", flush=True)
            if s2["ls"]["nick"] != B["nick"] or s2["ls"]["coin"] != B["coin"] or s2["ls"]["code"] != B["code"]: fail_setup("바다 기록이 안 들어감 " + str(s2["ls"]))

            # ⑤ 안드로이드 「뒤로」
            await pg.go_back(wait_until="commit")
            await pg.wait_for_timeout(1500)
            if not await wait_js(pg, HOUSE_UP, 60000): fail_setup("뒤로 가기 뒤 My Town 이 안 뜸")
            await pg.wait_for_timeout(1200)
            s3 = await pg.evaluate(ST)
            ps = await pg.evaluate("()=>JSON.parse(sessionStorage.getItem('__qa_ps')||'[]')")
            restored = s3["boot"] == boot_town
            came_back = any(x[0] == "house.html" and x[1] == boot_town and x[2] for x in ps)
            print(f"⑤ 뒤로 → {s3['page']} · bfcache 로 그대로 돌아옴={restored} · pageshow 기록 {[x for x in ps if x[0]=='house.html']}", flush=True)
            if not restored and not came_back:
                fail_setup("이 브라우저에서 My Town 이 bfcache 로 안 돌아옴 (새로 켜짐) — 버그를 볼 수 없음")
            if not restored: print("   (앞 My Town 이 bfcache 로 돌아온 뒤 스스로 새로 켜짐)", flush=True)
            print(f"   HUD 🪙 {s3['hud']} · 메모리 {s3['mem']} · 저장(바다 칸) {s3['ls']}", flush=True)

            # ⑥ 바다가 🪙 칸 → 🏦 은행 → 저금 탭 → 환전 탭 → 💎 1 사기 (모두 진짜 터치)
            await tap(pg, "#hCoin", "HUD 🪙 칸")
            if not await wait_js(pg, "()=>{ const d=document.getElementById('teBank'); return !!d && d.classList.contains('on'); }", 6000): fail_setup("🪙 칸을 눌러도 은행이 안 열림")
            await pg.wait_for_timeout(400)
            my_coin = await pg.evaluate("()=>{ const e=document.querySelector('#teBank .teBal .teC'); return e ? e.innerText.replace(/\\s+/g,' ').trim() : ''; }")
            rate = await pg.evaluate("()=>{ const e=document.querySelector('#teBank .teRate b'); const m=e && /🪙\\s*(\\d+)/.exec(e.innerText); return m ? +m[1] : null; }")
            await tap(pg, "#teBank [data-tb=sv]", "🐷 저금·적금 탭"); await pg.wait_for_timeout(400)
            sv_txt = await pg.evaluate("()=>{ const r=[...document.querySelectorAll('#teBank .teRow')].find(x=>/자유 저금/.test(x.innerText)); const b=r && r.querySelector('b .teC'); return b ? b.innerText.replace(/\\s+/g,' ').trim() : ''; }")
            await tap(pg, "#teBank [data-tb=ex]", "💱 환전 탭"); await pg.wait_for_timeout(400)
            await tap(pg, "#teBank [data-buy='1']", "💎 1 사기"); await pg.wait_for_timeout(900)
            s4 = await pg.evaluate(ST)
            toast = await pg.evaluate("()=>{ const t=document.getElementById('toast'); return t ? t.innerText.replace(/\\s+/g,' ').trim() : ''; }")
            print(f"⑥ 바다 화면: 은행 「내 코인 {my_coin}」 · 환율 💎1=🪙{rate} · 자유 저금 「{sv_txt}」 · 💎1 사기 → 「{toast[:50]}」", flush=True)
            print(f"   사기 뒤 메모리 {s4['mem']} · 저장(바다 칸) {s4['ls']}", flush=True)
            if not rate: fail_setup("은행 환율을 못 읽음")

            # 판정 — 지금 이 탭을 쓰는 아이는 바다
            if s3["hud"] == str(A["coin"]): BAD(f"돌아온 My Town HUD 🪙 {s3['hud']} = 앞 아이(하늘) 것 (지금 아이 바다 🪙 {B['coin']})")
            if str(A["coin"]) in my_coin.replace(",", ""): BAD(f"바다가 연 🏦 은행 「내 코인 {my_coin}」 = 하늘 🪙")
            if str(A["sv"]) in sv_txt.replace(",", ""): BAD(f"바다 은행에 하늘 자유 저금 「{sv_txt}」 이 보임 (바다 저금 🪙 {B['sv']})")
            if s4["ls"]["coin"] == A["coin"] - rate: BAD(f"💎1 사기 뒤 바다 칸 🪙 = {s4['ls']['coin']} (= 하늘 🪙{A['coin']} - 환율 {rate}) — 바다 것이면 {B['coin'] - rate}")
            elif s4["ls"]["coin"] != B["coin"] - rate: BAD(f"💎1 사기 뒤 바다 칸 🪙 = {s4['ls']['coin']} (바다 것이면 {B['coin'] - rate})")
            if s4["ls"]["bag"] == [x["en"] for x in A["bag"]]: BAD(f"바다 가방이 하늘 가방(🐙×{len(A['bag'])})으로 덮임 — 저장 {s4['ls']['bag']} (바다 것 {[x['en'] for x in B['bag']]})")
            elif s4["ls"]["bag"] != [x["en"] for x in B["bag"]]: BAD(f"바다 가방이 바뀜 — 저장 {s4['ls']['bag']} (바다 것 {[x['en'] for x in B['bag']]})")
            if s4["mem"].get("code") != B["code"]: BAD(f"집 코드(메모리) {s4['mem'].get('code')} = 하늘 것 (바다 {B['code']}) — 친구·방명록·시세가 하늘 집으로")
            if s4["ls"]["gems"] != B["gems"] + 1: BAD(f"바다 💎 {s4['ls']['gems']} (바다 것이면 {B['gems']}+1)")

            re_ = real_errs(errs)
            print("errs", re_[:4], flush=True)
            if bad:
                print(f"BAD 뒤로 가기로 돌아온 My Town 이 앞 아이(하늘) 메모리(가방·집 코드 …) 그대로 → 바다 칸에 섞여 저장 ({len(bad)}건)", flush=True)
                sys.exit(1)
            print(f"OK 뒤로 가기로 돌아와도 My Town 은 지금 아이(바다) 것 — HUD 🪙 {s3['hud']} · 💎1 사기 뒤 🪙 {s4['ls']['coin']} · 가방 {s4['ls']['bag']} · 코드 {s4['mem'].get('code')}", flush=True)
            sys.exit(0)
        finally:
            try: await br.close()
            except Exception: pass

asyncio.run(main())
