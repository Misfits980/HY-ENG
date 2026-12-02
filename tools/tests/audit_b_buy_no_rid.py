"""상점·진짜 상품을 한 번 샀는데, 시트 서버 답이 끊겨 다시 보내면 시트 「구매」 탭에 두 줄이 되나 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭 크기 화면 · 진짜 터치(touchscreen.tap)로 산다.
  시트 서버는 진짜 server/Code.gs 를 가짜 시트로 node 에서 돌린 것 (이 파일이 tools/tests/out/audit_b_buy_no_rid/ 에 .js 를 만들어 띄움).
  ① 상점 → 「반짝이 발자국 💎 180」 → 1초 뒤 「정말 살까요?」 톡
     → 게임이 보낸 구매 줄을 서버에 그대로 넘겨 「구매」 탭에 적히게 한 뒤, 게임 쪽 답만 끊음
       (Apps Script 가 적은 뒤 모바일 망이 바뀌어 답을 못 받은 경우). 게임은 실패로 보고 hyeng_sheetq 에 넣음.
  ② 같은 상점에서 🎁 진짜 상품(시험용 쿠키 💎 500 · Firebase 는 기기 안 가짜 HY_FB_LOCAL) → 1초 뒤 「정말 살까요?」 톡
     → 이때 게임이 밀린 ① 줄을 먼저 다시 보냄(flush). ② 줄도 ① 처럼 적힌 뒤 답만 끊음.
     (② 줄은 같은 때 돌던 다시 보내기가 곧바로 이어서 다시 보내거나, 아니면 ③ 에서 다시 보냄)
  ③ 다음에 앱을 다시 켬(새로 고침) → 4.5초 뒤 밀린 줄이 남았으면 다시 보냄 · 기기에 밀린 줄이 다 비었는지 확인.
  끝나고 가짜 시트 「구매」 탭 줄 수를 물건마다 셈. 한 번 산 물건은 한 줄이어야 한다.
  (참고로 구매 줄에 판 번호 rid 가 붙었는지, 💎 가 한 번씩만 빠졌는지도 찍음)
버그가 있으면
  구매 줄에 rid 가 없고(index.html Online.submit 은 type 없는 판 기록에만 rid) 서버도 구매는 같은 줄인지 안 봐서
  (Code.gs `if (!isBuy && d.rid)`) 「BAD ① 반짝이 발자국 … 「구매」 탭 2줄」 「BAD ② 진짜 상품 … 2줄」 이 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0. 시험 준비가 틀리면 exit 2.
진짜 Firebase·구글 시트·Apps Script 에는 요청하지 않음 (시트 주소는 이 파일이 받아 로컬 node 서버로만 넘김 · 나머지는 harness route).
준비(지갑 💎 · 시험용 상품 넣기)만 evaluate, 누르기는 모두 진짜 터치.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, subprocess, urllib.request, urllib.parse
from playwright.async_api import async_playwright

WORK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "audit_b_buy_no_rid")   # git 에 안 올리는 out/ 아래
CODE_GS = os.path.join(SITE, "server", "Code.gs")
PORT = 9100 + (os.getpid() % 300)

# 진짜 Code.gs 를 가짜 시트로 돌리는 작은 서버 — POST /gs = doPost · GET /tab?n=구매 = 그 탭 줄 (제목 줄 포함)
SRV_JS = r"""
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"), http = require("http");
const src = fs.readFileSync(process.argv[2], "utf8"), PORT = +process.argv[3];
function Sheet(name){ const S = {name, d:[]};
  const cell = (r, c)=>{ while (S.d.length < r) S.d.push([]); const row = S.d[r - 1]; while (row.length < c) row.push(""); return row; };
  function Range(r, c, nr, nc){ return {
    getValue(){ const row = S.d[r - 1]; return row && row[c - 1] !== undefined ? row[c - 1] : ""; },
    getValues(){ const o = []; for (let i = 0; i < nr; i++){ const row = S.d[r - 1 + i] || []; const a = []; for (let j = 0; j < nc; j++) a.push(row[c - 1 + j] !== undefined ? row[c - 1 + j] : ""); o.push(a); } return o; },
    getDisplayValues(){ return this.getValues().map(a=>a.map(String)); },
    setValue(v){ cell(r, c)[c - 1] = v; return this; }, setValues(V){ V.forEach((a, i)=>a.forEach((v, j)=>{ cell(r + i, c + j)[c - 1 + j] = v; })); return this; },
    setNumberFormat(){ return this; }, setFontWeight(){ return this; }, setDataValidation(){ return this; } }; }
  return Object.assign(S, { getRange(a, b, c, d){ if (typeof a === "string") return Range(1, 1, 1, 1); return Range(a, b, c || 1, d || 1); },
    getLastRow(){ let n = S.d.length; while (n > 0 && !(S.d[n - 1] || []).some(v=>v !== "" && v !== undefined)) n--; return n; },
    appendRow(a){ const n = this.getLastRow() + 1; a.forEach((v, j)=>{ cell(n, j + 1)[j] = v; }); }, setFrozenRows(){}, setTabColor(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
const book = {}, props = {ADMIN_KEY:"TK"}, cache = {};
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const ctx = { console, JSON, Math,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>book[n] || null, insertSheet:n=>(book[n] = Sheet(n))}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > Date.now() ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:Date.now() + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:()=>({getResponseCode:()=>404, getContentText:()=>"null"})},   // 바깥(Firebase)으로는 아무것도 안 나감
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new Date(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}} };
vm.createContext(ctx); vm.runInContext(src, ctx);
http.createServer((req, res)=>{ let body = ""; req.on("data", c=>{ body += c; }); req.on("end", ()=>{
  const u = new URL(req.url, "http://x"); res.setHeader("Content-Type", "application/json");
  try {
    if (u.pathname === "/gs"){ res.end(ctx.doPost({postData:{contents:body}}).getContent()); return; }
    if (u.pathname === "/tab"){ const S = book[u.searchParams.get("n")]; res.end(JSON.stringify(S ? S.d.slice(0, S.getLastRow()) : [])); return; }
    res.statusCode = 404; res.end("{}");
  } catch(e){ res.statusCode = 500; res.end(JSON.stringify({ok:false, err:String(e)})); } }); })
  .listen(PORT, "127.0.0.1", ()=>console.log("READY " + PORT));
"""


def srv(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    with urllib.request.urlopen(req, timeout=10) as r: return r.read().decode()


INIT = """window.HY_FB_LOCAL=true;
try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');
  localStorage.setItem('hyeng_nick','QA토끼'); localStorage.setItem('hyeng_dev','qabuyrid');
  localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:800, earned:800, pts:0, owned:[], wear:{}, paid:{}})); } }catch(e){}"""
TEST_PRIZE = {"id": "t-cookie", "name": "쿠키", "emo": "🍪", "price": 500, "to": "2099-12-31", "note": "시험용"}

BOX = """(s)=>{ const e=document.querySelector(s); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect();
  const x=r.left+r.width/2, y=r.top+r.height/2, t=document.elementFromPoint(x,y);
  return {x, y, txt:e.innerText.replace(/\\s+/g,' ').trim(), hit: !!t && (t===e || e.contains(t))}; }"""
STATE = """()=>{ let q=[]; try{ q=JSON.parse(localStorage.getItem('hyeng_sheetq')||'[]'); }catch(e){}
  return {gems:Wallet.gems(), owned:Wallet.owned(), q:q.map(x=>x.b && (x.b.type||'판')+':'+(x.b.item||'')),
    msg:(document.getElementById('shopMsg')||{}).textContent||''}; }"""

POSTS = []            # 시트로 간 POST (게임이 보낸 그대로)
DROPPED = set()       # 답을 끊은 구매 물건 (처음 한 번씩만)


async def sheet(r):
    """시트 주소(Apps Script) — 로컬 Code.gs 서버로만 넘김. 구매 줄은 처음 한 번만 「서버가 적은 뒤 답이 끊김」"""
    u = r.request.url
    if "script.google.com" not in u and "script.googleusercontent.com" not in u: return await r.fallback()
    hd = {"Access-Control-Allow-Origin": "*"}
    if r.request.method != "POST":
        return await r.fulfill(status=200, body='{"ok":true,"list":[]}', content_type="application/json", headers=hd)
    raw = r.request.post_data or "{}"
    try: b = json.loads(raw)
    except Exception: b = {}
    POSTS.append(b)
    out = await asyncio.to_thread(srv, "POST", "/gs", raw)     # 서버는 받아서 적음
    if b.get("type") == "buy" and b.get("item") not in DROPPED:
        DROPPED.add(b.get("item"))
        print("   (시트 서버가 적은 뒤 답 끊김:", b.get("item"), "· 서버 답", out, ")", flush=True)
        return await r.abort("connectionreset")
    return await r.fulfill(status=200, body=out, content_type="application/json", headers=hd)


async def tap_sel(pg, sel, wait=700):
    b = await pg.evaluate(BOX, sel)
    if not b: return None
    await pg.wait_for_timeout(200)
    b = await pg.evaluate(BOX, sel)          # 스크롤이 멈춘 뒤 좌표
    await pg.touchscreen.tap(b["x"], b["y"]); await pg.wait_for_timeout(wait)
    return b


async def wait_q_empty(pg, ms):
    for _ in range(ms // 250):
        try:
            if not (await pg.evaluate(STATE))["q"]: return True
        except Exception: pass
        await pg.wait_for_timeout(250)
    return False


def buy_rows():
    rows = json.loads(srv("GET", "/tab?n=" + urllib.parse.quote("구매")))
    if not rows: return [], {}
    head, body = rows[0], rows[1:]
    ki = next((i for i, h in enumerate(head) if str(h) == "코드"), None)      # Code.gs BUY_COLS 의 item 칸 = 「코드」
    cnt = {}
    for row in body:
        key = str(row[ki]) if ki is not None and ki < len(row) else next((str(v) for v in row if str(v) in ("fx-sparkle", "pz-t-cookie")), "?")
        cnt[key] = cnt.get(key, 0) + 1
    return rows, cnt


async def main():
    errs, bad = [], []
    os.makedirs(WORK, exist_ok=True)
    js = os.path.join(WORK, "audit_b_buy_no_rid_srv.js")
    open(js, "w", encoding="utf-8").write(SRV_JS)
    node = subprocess.Popen(["node", js, CODE_GS, str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        line = node.stdout.readline()
        if "READY" not in line: print("BAD 시험 실수: 가짜 시트 서버가 안 뜸", line); sys.exit(2)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            try:
                ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, service_workers="block",
                                           has_touch=True, is_mobile=True, timezone_id="Asia/Seoul", locale="ko-KR")
                await ctx.add_init_script(INIT)
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
                await boot(pg)
                await pg.route("**/*", sheet)       # boot 의 route 보다 나중 = 먼저 받음 (시트 주소만, 나머지는 fallback)
                E = pg.evaluate
                await E("(p)=>{ PRIZES.push(p); }", TEST_PRIZE)      # 준비: 시험용 진짜 상품 하나
                s0 = await E(STATE)
                print("시작:", json.dumps(s0, ensure_ascii=False), flush=True)

                # ── ① 상점 「반짝이 발자국 💎 180」 → 「정말 살까요?」 ──
                if not await tap_sel(pg, "#btnShop", 900): print("BAD 시험 실수: 상점 단추를 못 찾음"); sys.exit(2)
                b = await tap_sel(pg, "#shShop [data-act=garm][data-id=fx-sparkle]", 1000)
                c = await tap_sel(pg, "#shShop [data-act=gbuy][data-id=fx-sparkle]", 1500)
                if not b or not c: print("BAD 시험 실수: 반짝이 발자국 단추/「정말 살까요?」 를 못 찾음", b, c); sys.exit(2)
                s1 = await E(STATE)
                print("① 산 뒤:", json.dumps(s1, ensure_ascii=False), flush=True)
                if "fx-sparkle" not in s1["owned"]:
                    print("BAD 시험 실수: ① 구매가 안 됐음", s1); sys.exit(2)
                if "buy:fx-sparkle" not in s1["q"]:
                    # 바쁠 때는 게임이 밀린 줄을 벌써 다시 보냈을 수 있음 — 그래도 「다시 보냄」이라 판정은 아래 시트 줄 수로 함
                    print("   (① 구매 줄이 기기에 없음 — 이미 다시 보냈는지 POST 수로 봄:",
                          len([x for x in POSTS if x.get("item") == "fx-sparkle"]), ")", flush=True)

                # ── ② 🎁 진짜 상품 「💎 500」 → 「정말 살까요?」 (이때 밀린 ① 줄을 먼저 다시 보냄) ──
                b = await tap_sel(pg, "#shShop [data-act=pzarm][data-id=t-cookie]", 1000)
                c = await tap_sel(pg, "#shShop [data-act=pzbuy][data-id=t-cookie]", 2500)
                if not b or not c: print("BAD 시험 실수: 진짜 상품 단추/「정말 살까요?」 를 못 찾음", b, c); sys.exit(2)
                s2 = await E(STATE)
                print("② 산 뒤:", json.dumps(s2, ensure_ascii=False), flush=True)
                # (② 줄은 답이 끊기면 기기에 쌓이는데, 같은 때 돌던 ① 다시 보내기(flush)가 이어서 바로 다시 보낼 수도 있다 — 어느 쪽이든 「다시 보냄」)
                print("   ② 구매 줄 POST 수 지금:", len([x for x in POSTS if x.get("item") == "pz-t-cookie"]), "· 기기에 남음:", "buy:pz-t-cookie" in s2["q"], flush=True)
                await tap_sel(pg, "#btnShopClose", 400)

                # ── ③ 다음에 앱을 다시 켬 → 밀린 줄을 보냄 ──
                await pg.reload(); await settle(pg)
                emptied = await wait_q_empty(pg, 12000)
                s3 = await E(STATE)
                print("③ 다시 켠 뒤:", json.dumps(s3, ensure_ascii=False), "· 기기에 밀린 줄 비었나", emptied, flush=True)
            finally:
                await br.close()

        buys = [x for x in POSTS if x.get("type") == "buy"]
        print("시트로 간 구매 POST:", [(x.get("item"), "rid=" + str(x.get("rid", "없음"))) for x in buys], flush=True)
        rows, cnt = buy_rows()
        print("가짜 시트 「구매」 탭 (제목 빼고", max(0, len(rows) - 1), "줄):", json.dumps(cnt, ensure_ascii=False), flush=True)
        for row in rows[1:]: print("   ", [str(v)[:24] for v in row], flush=True)
        if not emptied: print("BAD 시험 실수: 다시 켠 뒤에도 밀린 줄이 남음", s3["q"]); sys.exit(2)
        if len([x for x in buys if x.get("item") == "fx-sparkle"]) < 2 or len([x for x in buys if x.get("item") == "pz-t-cookie"]) < 2:
            print("BAD 시험 실수: 게임이 밀린 구매 줄을 다시 보내지 않음 (이 시험이 보려는 흐름이 아님)"); sys.exit(2)
        gems_ok = s0["gems"] - s3["gems"] == 180 + 500
        print("💎", s0["gems"], "→", s3["gems"], "(한 번씩만 빠졌나:", gems_ok, ")", flush=True)
        if cnt.get("fx-sparkle", 0) != 1:
            bad.append("① 반짝이 발자국을 한 번 샀는데, 답이 끊겨 다시 보내니 시트 「구매」 탭 %d줄 (구매 줄 rid=%s · 서버는 구매 중복을 안 봄)"
                       % (cnt.get("fx-sparkle", 0), next((str(x.get("rid") or "없음") for x in buys if x.get("item") == "fx-sparkle"), "?")))
        if cnt.get("pz-t-cookie", 0) != 1:
            bad.append("② 🎁 진짜 상품(쿠키)을 한 번 샀는데, 답이 끊겨 다시 보내니 시트 「구매」 탭 %d줄 — 선생님이 두 개 줄 수 있음"
                       % cnt.get("pz-t-cookie", 0))
    finally:
        try: node.kill(); node.wait(timeout=5)
        except Exception: pass
    e = real_errs(errs)
    e = [x for x in e if "ERR_CONNECTION_RESET" not in x and "net::" not in x]   # 이 시험이 일부러 끊은 답
    print("errs", e[:5])
    if bad:
        for x in bad: print("BAD", x)
        sys.exit(1)
    print("OK 한 번 산 물건은 답이 끊겨 다시 보내도 시트 「구매」 탭에 한 줄 (상점 · 진짜 상품 둘 다)")


asyncio.run(main())
