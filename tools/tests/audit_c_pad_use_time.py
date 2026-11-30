"""(audit 1차 · v742) 공용 패드 — 🎮 모드별 사용 시간(hyeng_use_v1)이 아이마다 따로인지 보는 재현 시험

무엇을 보나
  공용 패드(이름 「한양패드1」 · 갤럭시 탭 800×1280 · 진짜 터치)에서
  ① 아이 A(토리)가 이름 고르기 창에서 자기 이름을 누르고 「게임 시작」 → 「📚 Daily 30」 을 눌러
     길 화면에서 2분쯤 공부한다 (자판을 누르며 시계만 앞으로 — 5초마다 도는 진짜 Use 타이머가 셈).
  ② A 가 ✕ 로 첫 화면에 돌아가고 4분 뒤(시계만 앞으로) 다음 아이 B(보리)가 같은 패드에서
     「게임 시작」 → 「토리 맞아요?」 → 「바꾸기」 → 자기 이름을 누른다. B 는 Daily 30 을 열지 않고
     고르기 화면(메뉴)만 1분쯤 만진다 (자판 Shift · 시계만 앞으로 — B 몫은 「첫 화면」 시간뿐).
  ③ 5분 뒤(시계만 앞으로) 진짜 타이머가 보낸 「use」 기록을 본다.
     기록은 진짜 server/Code.gs(가짜 시트 · node — 이 파일이 임시 .js 를 만들어 띄움)로 보내서
     선생님 「모드 사용」 탭의 줄(날짜|아이 이름)과 선생님 화면 「🎮 모드별 사용 시간」(report) 도 본다.
  준비로만 evaluate: 공용 패드 이름·명단(지어낸 아이 둘) · Use.force(자동 시험 webdriver 에서도 세기) ·
  첫 이름 고르기 창 열기(보스가 없으면 길 화면에 이름 단추가 없음) · 시계 앞으로 · 값 읽기.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음 · HY_FB_LOCAL · 시트 서버 주소는 가짜 node 로).

버그가 있으면 (Use 가 Kid.k 를 안 써서 패드 하나에 하루 한 칸 · 아이가 바뀔 때 앞 아이 몫을 먼저 안 보냄)
  「BAD 공용 패드 사용 시간이 아이별이 아님 — Daily 30 을 안 연 B(보리) 줄에 오늘의 30 N분 …」 이 찍히고 exit 1
고쳐지면 「OK …」 한 줄 · exit 0 (B 줄에 오늘의 30 이 없거나 0.5분 미만)
시험 준비가 안 되면(A 시간이 안 쌓임 · 이름 바꾸기 창이 안 뜸 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, subprocess, tempfile, shutil, urllib.request
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
CODE_GS = os.path.join(HERE, "..", "..", "server", "Code.gs")
PORT = 9400 + (os.getpid() % 400)          # 다른 점검자(acct723 = 8790~8989)와 겹치지 않게 프로세스마다 다르게
_W = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out"); os.makedirs(_W, exist_ok=True)   # git 에 안 올리는 out/ 아래
WORK = _W if os.path.isdir(_W) else None

# 진짜 Code.gs 를 가짜 시트로 — POST /gs = doPost · GET /use = 「모드 사용」 탭 통째로 (gs_use654.js 의 가짜 시트와 같음)
SRV_JS = r"""
const fs=require("fs"), vm=require("vm"), http=require("http");
const SRC=process.argv[2], PORT=+process.argv[3];
const src=fs.readFileSync(SRC,"utf8");
const colN=s=>s.split("").reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0);
function Sheet(name){ const S={name, d:[], fmt:{}};
  const cell=(r,c)=>{ while(S.d.length<r) S.d.push([]); const row=S.d[r-1]; while(row.length<c) row.push(""); return row; };
  function Range(r,c,nr,nc){ return {
    getValue(){ const row=S.d[r-1]; return row && row[c-1]!==undefined ? row[c-1] : ""; },
    getValues(){ const o=[]; for(let i=0;i<nr;i++){ const row=S.d[r-1+i]||[]; const a=[]; for(let j=0;j<nc;j++) a.push(row[c-1+j]!==undefined?row[c-1+j]:""); o.push(a); } return o; },
    getDisplayValues(){ return this.getValues().map(a=>a.map(v=>v instanceof Date ? v.toISOString().slice(0,16) : String(v))); },
    setValue(v){ const row=cell(r,c); row[c-1]=(S.fmt[c]==="@" && v!=="" && typeof v!=="object")?String(v):v; return this; },
    setValues(V){ V.forEach((a,i)=>a.forEach((v,j)=>{ const row=cell(r+i,c+j); row[c-1+j]=(S.fmt[c+j]==="@")?String(v):v; })); return this; },
    setNumberFormat(f){ if(f==="@") for(let j=0;j<nc;j++) S.fmt[c+j]="@"; return this; }, setFontWeight(){ return this; }, setBackground(){ return this; }, setWrap(){ return this; } }; }
  return Object.assign(S, {
    getRange(a,b,c,d){ if(typeof a==="string"){ const m=a.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/); if(m) return Range(+m[2], colN(m[1]), +m[4]-+m[2]+1, colN(m[3])-colN(m[1])+1);
        const k=a.match(/^([A-Z]+):\1$/); if(k) return Range(1, colN(k[1]), 1, 1); return Range(1,1,1,1); } return Range(a,b,c||1,d||1); },
    getLastRow(){ let n=S.d.length; while(n>0 && !(S.d[n-1]||[]).some(v=>v!=="" && v!==undefined)) n--; return n; },
    appendRow(a){ const n=this.getLastRow()+1; a.forEach((v,j)=>{ cell(n,j+1)[j]=v; }); },
    setFrozenRows(){}, setFrozenColumns(){}, setColumnWidths(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
const book={}; book.scores=Sheet("scores"); book["명단"]=Sheet("명단");
const ctx={ SpreadsheetApp:{ openById:()=>({ getSheetByName:n=>book[n]||null, insertSheet:n=>(book[n]=Sheet(n)) }) },
  LockService:{ getScriptLock:()=>({waitLock(){}, releaseLock(){}}) },
  ContentService:{ createTextOutput:t=>({ setMimeType(){ return this; }, getContent:()=>t }), MimeType:{JSON:1} },
  PropertiesService:{ getScriptProperties:()=>({ getProperty:()=>"K" }) },
  Utilities:{ formatDate:(d,tz,f)=>{ const k=new Date(new Date(d).getTime()+9*3600e3).toISOString(); return f==="yyyy-MM-dd"?k.slice(0,10):k.slice(0,16); } }, Logger:{log(){}}, console };
vm.createContext(ctx); vm.runInContext(src, ctx);
http.createServer((req,res)=>{ let b=""; req.on("data",c=>{ b+=c; }); req.on("end",()=>{ res.setHeader("Content-Type","application/json");
  try{
    if(req.url==="/gs"){ res.end(ctx.doPost({postData:{contents:b}}).getContent()); return; }
    if(req.url==="/use"){ res.end(JSON.stringify(book["모드 사용"] ? book["모드 사용"].d : [])); return; }
    res.statusCode=404; res.end("{}");
  }catch(e){ res.statusCode=500; res.end(JSON.stringify({ok:false, err:String(e)})); } }); }).listen(PORT,"127.0.0.1",()=>console.log("READY "+PORT));
"""


def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()


# 시계 — Date 만 앞으로 (타이머는 진짜 시간 · 앞당긴 양은 이 탭 sessionStorage 에)
CLOCK = """(()=>{ const RD=Date, N=RD.now.bind(RD); let off=0; try{ off=+sessionStorage.getItem('__hyOff')||0; }catch(e){}
  function D(...a){ if(!new.target) return RD(); return a.length ? new RD(...a) : new RD(N()+off); }
  D.prototype=RD.prototype; D.now=()=>N()+off; D.UTC=RD.UTC; D.parse=RD.parse;
  window.Date=D; window.__hyJump=ms=>{ off+=ms; try{ sessionStorage.setItem('__hyOff', String(off)); }catch(e){} return off; }; })();"""

ROSTER = {"t": {"tA": {"n": "별반", "e": "🌟"}}, "k": {"k1": {"n": "토리", "t": "tA"}, "k2": {"n": "보리", "t": "tA"}}}

PREP = """(R)=>{ localStorage.setItem('hyeng_nick','한양패드1'); localStorage.removeItem('hyeng_tag'); localStorage.removeItem('hyeng_pad_owner');
  localStorage.setItem('hyeng_hb2', JSON.stringify({R, C:null, D:{}, PD:{}})); HyBoss.R=R; try{ sessionStorage.removeItem('hyeng_kid'); }catch(e){}
  try{ Voice.supported=()=>false; }catch(e){}
  Object.keys(localStorage).filter(k=>k.startsWith('hyeng_use_v1')).forEach(k=>localStorage.removeItem(k));
  Use.force=true; Use.cur=''; Use.at=0; Use.sent=''; Use.sentAt=0; Use.act=Date.now();   // 자동 시험(webdriver)에서도 진짜 기기처럼 세기
  return FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>HyBoss.refresh(true)).catch(()=>{}).then(()=>({shared:Kid.shared(), kids:Object.keys(HyBoss.kids()).length, on:Online.on()})); }"""

ST = """()=>{ const o=Use.load(), k=Kid.get()||{};
  return {who:k.n||null, kid:k.id||null, cur:Use.cur, s:o.s, n:o.n, keys:Object.keys(localStorage).filter(x=>x.startsWith('hyeng_use_v1')),
    study:+(o.s.study||0).toFixed(1), menu:+(o.s.menu||0).toFixed(1)}; }"""


async def tap_sel(pg, sel, force=False):
    loc = pg.locator(sel).first
    await loc.scroll_into_view_if_needed()
    await loc.tap(force=force)


async def wait_tick(pg, expr, before, ms=9000):
    """5초마다 도는 진짜 Use 타이머가 한 번 돌 때까지 (expr 값이 before 와 달라질 때까지)"""
    for _ in range(int(ms / 250)):
        await pg.wait_for_timeout(250)
        v = await pg.evaluate(expr)
        if v != before: return v
    return await pg.evaluate(expr)


async def main():
    errs = []; oops = []; info = {}; uses = []
    tmp = tempfile.mkdtemp(prefix="pad_use_", dir=WORK)
    js = os.path.join(tmp, "use_srv.js"); open(js, "w", encoding="utf-8").write(SRV_JS)
    node = subprocess.Popen(["node", js, os.path.abspath(CODE_GS), str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        line = node.stdout.readline()
        if "READY" not in line: raise RuntimeError("가짜 시트 서버가 안 뜸: " + line)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            try:
                ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
                await ctx.add_init_script("window.HY_FB_LOCAL=true;")
                await ctx.add_init_script(CLOCK)
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(str(e)))
                pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                await boot(pg)

                # 시트 서버(Online.URL) → 「use」 는 가짜 node(진짜 Code.gs)로 · 나머지는 그냥 ok
                async def gs(route):
                    rq = route.request; body = rq.post_data or ""
                    try: o = json.loads(body) if body else {}
                    except Exception: o = {}
                    if rq.method == "POST" and isinstance(o, dict) and o.get("type") == "use":
                        uses.append(o); st, txt = http("POST", "/gs", body)
                        return await route.fulfill(status=200, body=txt, content_type="application/json")
                    await route.fulfill(status=200, body='{"ok":true}', content_type="application/json")
                await pg.route("https://script.google.com/**", gs)

                print("준비: 공용 패드", await pg.evaluate(PREP, ROSTER))

                # ① 아이 A(토리) — 이름 고르기 창에서 진짜 터치 → 게임 시작 → Daily 30
                await pg.evaluate("()=>KidPick.open(()=>{})")
                await pg.wait_for_selector("#kidPick .kpK[data-kp='k1']", timeout=5000)
                await tap_sel(pg, "#kidPick .kpK[data-kp='k1']"); await pg.wait_for_timeout(300)
                await tap_sel(pg, "#btnGo"); await pg.wait_for_timeout(300)
                if await pg.evaluate("()=>!!document.getElementById('kidAsk')"): oops.append("A 가 방금 골랐는데 「맞아요?」가 뜸")
                await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
                await tap_sel(pg, "#selRule [data-v='daily']")
                await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=15000)
                await pg.wait_for_timeout(500)
                # A 가 길 화면에서 공부 — 자판(Shift)을 눌러 「만지는 중」 · 시계 15초 앞으로 · 진짜 타이머 한 번 = 약 20초씩
                SQ = "()=>+((Use.load().s.study||0).toFixed(1))"
                for _ in range(16):
                    s0 = await pg.evaluate(SQ)
                    if s0 >= 120: break
                    await pg.keyboard.press("Shift")
                    await pg.evaluate("()=>window.__hyJump(15000)")
                    await wait_tick(pg, SQ, s0)
                a1 = await pg.evaluate(ST)
                print(f"① A({a1['who']}) Daily 30 길 화면 — 지금 모드 {a1['cur']} · 쌓인 초 {a1['s']} · 저장 칸 {a1['keys']}")
                if a1["who"] != "토리" or a1["study"] < 90: oops.append(f"A 공부 시간이 안 쌓임 (누구 {a1['who']} · study {a1['study']}초)")
                info["a1"] = a1
                await tap_sel(pg, "#scStudy [data-sb='close']"); await pg.wait_for_timeout(500)     # 길 화면 ✕ → 첫 화면
                await pg.wait_for_function("()=>document.getElementById('scStart').classList.contains('on')", timeout=8000)

                # ② 4분 뒤 — 다음 아이 B(보리): 「게임 시작」 → 「토리 맞아요?」 → 「바꾸기」 → 보리
                await pg.evaluate("()=>window.__hyJump(4*60000)")
                await wait_tick(pg, "()=>Use.at", await pg.evaluate("()=>Use.at"))
                sentA = [[u.get("nick"), u.get("m")] for u in uses]
                print("   A 가 쓰는 동안 보낸 줄:", sentA)
                await tap_sel(pg, "#btnGo")
                await pg.wait_for_selector("#kidAsk [data-ka='c']", timeout=6000)
                ask = await pg.evaluate("()=>(document.querySelector('#kidAsk b')||{}).textContent||''")
                await tap_sel(pg, "#kidAsk [data-ka='c']")
                await pg.wait_for_selector("#kidPick .kpK[data-kp='k2']", timeout=6000)
                await tap_sel(pg, "#kidPick .kpK[data-kp='k2']"); await pg.wait_for_timeout(400)
                b0 = await pg.evaluate(ST)
                print(f"② 「{ask}」 → 바꾸기 → B({b0['who']}) 고름 (Daily 30 안 엶) — B 가 보는 Use 칸 {b0['s']} · 저장 칸 {b0['keys']}")
                if b0["kid"] != "k2": oops.append(f"B 로 안 바뀜 {b0['kid']}")
                info["b0"] = b0

                # B 가 고르기 화면(메뉴)을 1분쯤 만짐 — B 자기 몫은 「첫 화면」 시간뿐
                MQ = "()=>+((Use.load().s.menu||0).toFixed(1))"
                m_start = await pg.evaluate(MQ)
                for _ in range(10):
                    m0 = await pg.evaluate(MQ)
                    if m0 - m_start >= 60: break
                    await pg.keyboard.press("Shift")
                    await pg.evaluate("()=>window.__hyJump(15000)")
                    await wait_tick(pg, MQ, m0)
                bm = await pg.evaluate(ST)
                print(f"   B 가 메뉴를 만진 뒤 — 지금 모드 {bm['cur']} · B 가 보는 Use 칸 {bm['s']}")
                info["b_menu"] = round((bm["menu"] - m_start) / 60, 1)
                if bm["who"] != "보리" or bm["menu"] - m_start < 40: oops.append(f"B 메뉴 시간이 안 쌓임 ({bm['who']} · menu {bm['menu']}초)")

                # ③ 5분 뒤 — 진짜 타이머가 보내는 기록 (5분마다)
                n0 = len(uses)
                await pg.evaluate("()=>window.__hyJump(5*60000+5000)")
                for _ in range(60):
                    await pg.wait_for_timeout(250)
                    if len(uses) > n0: break
                await wait_tick(pg, "()=>Use.at", await pg.evaluate("()=>Use.at"))
                b1 = await pg.evaluate(ST)
                info["b1"] = b1
            except Exception as e:
                oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
            finally:
                await br.close()
        # 가짜 시트(진짜 Code.gs) — 「모드 사용」 탭 · 선생님 화면 report
        rows = json.loads(http("GET", "/use")[1] or "[]")
        rep = {}
        try: rep = json.loads(http("POST", "/gs", json.dumps({"key": "HYENG", "type": "report", "tk": "K"}))[1]).get("rep", {}).get("use") or {}
        except Exception as e: oops.append("report 못 읽음 " + str(e)[:80])
        info["rows"], info["rep"] = rows, rep
    finally:
        node.kill()
        try: node.wait(5)
        except Exception: pass
        shutil.rmtree(tmp, ignore_errors=True)

    re_ = real_errs(errs)
    print("errs", re_[:5])
    print("보낸 「use」 줄 (아이 · 모드별 분):", [[u.get("nick"), u.get("pad"), u.get("m")] for u in uses])
    rows = info.get("rows") or []
    H = rows[0] if rows else []
    ci = H.index("오늘의 30(분)") if "오늘의 30(분)" in H else -1
    sheet = {}
    for r in rows[1:]:
        if len(r) > 1: sheet[r[1]] = (r[ci] if ci >= 0 and ci < len(r) else None, r[4] if len(r) > 4 else None)
    print("시트 「모드 사용」 줄 (아이: 오늘의 30분, 합계분):", sheet)
    st = next((m for m in (info.get("rep") or {}).get("modes", []) if m and m[0] == "study"), None)
    print("선생님 화면 🎮 모드별 사용 시간 — 오늘의 30:", st)

    a1 = info.get("a1")
    if a1 and info.get("b0") and info.get("b1") is not None and not oops:
        a_min = max([float((u.get("m") or {}).get("study", 0) or 0) for u in uses if u.get("nick") == "토리"] or [round(a1["study"] / 60, 1)])   # 토리 줄에 간 오늘의 30
        b_sent = max([float((u.get("m") or {}).get("study", 0) or 0) for u in uses if u.get("nick") == "보리"] or [0])
        b_row = sheet.get("보리", (None, None))[0]
        b_row = float(b_row) if b_row not in (None, "") else 0
        if b_sent >= 0.5 or b_row >= 0.5:
            why = [f"Daily 30 을 안 연 B(보리) 줄에 오늘의 30 {b_sent}분 (앞 아이 A 가 쓴 {a_min}분 · B 자기 몫은 첫 화면 약 {info.get('b_menu')}분뿐)",
                   f"시트 「모드 사용」 보리 줄 오늘의 30 = {b_row}분"]
            if st: why.append(f"선생님 화면 오늘의 30 = {st[2]}분 · {st[3]}명 (실제는 토리 혼자 약 {a_min}분)")
            why.append(f"저장 칸 {info['b0']['keys']} 하나를 같이 씀")
            print("BAD 공용 패드 사용 시간(hyeng_use_v1)이 아이별이 아님 — " + " · ".join(why))
            sys.exit(1)
        print(f"OK 공용 패드 사용 시간이 아이마다 따로 — A 오늘의 30 약 {a_min}분 · B 줄 오늘의 30 {b_sent}분 (시트 {b_row}) · 저장 칸 {info['b0']['keys']}")
        sys.exit(0)
    print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "A·B 상태를 못 봄")
    sys.exit(2)

asyncio.run(main())
