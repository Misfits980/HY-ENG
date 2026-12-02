"""🧸 주인 패드 — 랭킹 「⭐ 나」 줄을 찾는 이름이 비어 있음 (시트에는 👤주인으로 감) (audit 1차 · v742)

무엇을 보나
  공용 패드(이름 「한양 배려 패드」)에 선생님이 주인 아이(지어낸 별명 「도담」)를 정해 둔 「주인 패드」.
  반 명단(도담·콩콩)은 이 기기 안 가짜 Firebase(window.HY_FB_LOCAL)에 넣고,
  구글 시트(Apps Script) 요청은 진짜 server/Code.gs 를 가짜 시트로 돌리는 node 서버로 돌려 보냄 (바깥 요청 없음).
  ① 오늘 처음: 시작 → Daily 30 (진짜 터치) → 「👤 도담 맞아요?」 네 → Stage 1-1 을 손가락으로 끝까지 →
     시트에 「👤도담」로 적힘 → 첫 화면 실시간 랭킹 줄에 「⭐ 나」 · 그 줄을 눌러 들어간 🏆 랭킹 「🔥 오늘」 탭에 「오늘 n등!」 ·
     「이번 주」·「오늘」 순위표 도담 줄에 「나」 가 나와야 함 (대조)
  ② 앱을 껐다 다시 켬(새 탭 = 이름 고른 것이 지워짐 · 주인 패드라 이름을 다시 안 고름):
     같은 패드 · 같은 주인 · 시트에 도담 줄이 있음 → 첫 화면 실시간 랭킹에 「⭐ 나」 줄 · 🏆 랭킹 「오늘 n등!」·「나」 표시가 나와야 함.
     (v602 부터 첫 화면에 🏆 랭킹 단추가 없어서 랭킹 화면은 실시간 랭킹 줄을 눌러 들어감)
     지금 코드는 LiveRank.who() 가 공용 패드면 Kid.get() 만 보고 주인(Kid.ownerMode)을 안 봐서 이름 "" 로 순위를 물음
     (시트에 적는 이름 Online.nickOf 는 주인을 봐서 「👤도담」) → 서버가 「나」를 못 찾음.
버그가 있으면
  「BAD ② … 랭킹 「나」를 찾는 이름도 '도담' 여야 함 (지금 '')」 「BAD ② 첫 화면 실시간 랭킹에 「⭐ 나」 줄이 있어야 함 …」
  「BAD ② 🏆 랭킹 「🔥 오늘」 탭 맨 위가 「오늘 n등!」 … (지금 '오늘 아직 안 했어요 …')」 「BAD ② … 「나」 표시 …」
  「BAD ② 서버에 순위를 물을 때 이름이 비면 안 됨 …」 줄이 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0. ①(대조)에서 ⭐ 나가 안 나오면 시험 준비가 틀린 것 → exit 2.
준비(명단·주인·시계 넣기)만 init_script/evaluate, 누르기는 진짜 터치(touchscreen.tap / locator.tap).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, socket, subprocess, urllib.request, urllib.parse
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
NOW = datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST)        # 수요일 오후 3시 (한국) — 자정·월요일과 먼 때
NOW_MS = int(NOW.timestamp() * 1000)
WORK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "audit_b_owner_pad_rank_me")   # git 에 안 올리는 out/ 아래
CODE_GS = os.path.join(SITE, "server", "Code.gs")
ROSTER = {"t": {"a1": {"n": "꽃반", "e": "🌷"}}, "k": {"k1": {"n": "도담", "t": "a1"}, "k2": {"n": "콩콩", "t": "a1"}}}
OWNER = {"k": "k1", "n": "도담", "t": "a1", "at": NOW_MS}
REQ = []          # 시트로 간 요청 (방향 · 이름)

# ── 진짜 Code.gs 를 가짜 시트로 (GET = doGet · POST = doPost) · 시계는 NOW 부터 흐름 ──
SRV_JS = r"""
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"), http = require("http");
const src = fs.readFileSync(process.argv[2], "utf8"), PORT = +process.argv[3], OFF = +process.argv[4] - Date.now();
const RD = Date; class FD extends RD { constructor(...a){ if (!a.length) super(RD.now() + OFF); else super(...a); } static now(){ return RD.now() + OFF; } }
function Sheet(name){ const S = {name, d:[]};
  const cell = (r, c)=>{ while (S.d.length < r) S.d.push([]); const row = S.d[r - 1]; while (row.length < c) row.push(""); return row; };
  function Range(r, c, nr, nc){ return {
    getValue(){ const row = S.d[r - 1]; return row && row[c - 1] !== undefined ? row[c - 1] : ""; },
    getValues(){ const o = []; for (let i = 0; i < nr; i++){ const row = S.d[r - 1 + i] || []; const a = []; for (let j = 0; j < nc; j++) a.push(row[c - 1 + j] !== undefined ? row[c - 1 + j] : ""); o.push(a); } return o; },
    getDisplayValues(){ return this.getValues().map(a=>a.map(String)); },
    setValue(v){ cell(r, c)[c - 1] = v; return this; }, setValues(V){ V.forEach((a, i)=>a.forEach((v, j)=>{ cell(r + i, c + j)[c - 1 + j] = v; })); return this; },
    setNumberFormat(){ return this; }, setFontWeight(){ return this; }, setDataValidation(){ return this; }, clearContent(){ return this; } }; }
  return Object.assign(S, { getRange(a, b, c, d){ if (typeof a === "string") return Range(1, 1, 1, 1); return Range(a, b, c || 1, d || 1); },
    getLastRow(){ let n = S.d.length; while (n > 0 && !(S.d[n - 1] || []).some(v=>v !== "" && v !== undefined)) n--; return n; },
    appendRow(a){ const n = this.getLastRow() + 1; a.forEach((v, j)=>{ cell(n, j + 1)[j] = v; }); }, setFrozenRows(){}, setTabColor(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 999; }, insertColumnsAfter(){}, getName(){ return name; } }); }
const book = {}, props = {ADMIN_KEY:"TK"}, cache = {};
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const ctx = { console, JSON, Math, FD,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>(book[n] = book[n] || Sheet(n)), insertSheet:n=>(book[n] = Sheet(n)), getSheets:()=>Object.values(book)}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > RD.now() ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:RD.now() + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:()=>({getResponseCode:()=>404, getContentText:()=>"null"})},
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new RD(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}} };
vm.createContext(ctx); vm.runInContext("Date = FD;", ctx); vm.runInContext(src, ctx);
http.createServer((req, res)=>{ let body = ""; req.on("data", c=>{ body += c; }); req.on("end", ()=>{
  const u = new URL(req.url, "http://x"); res.setHeader("Content-Type", "application/json");
  try {
    if (req.method === "POST"){ res.end(ctx.doPost({postData:{contents:body}}).getContent()); return; }
    const p = {}; u.searchParams.forEach((v, k)=>{ p[k] = v; }); res.end(ctx.doGet({parameter:p}).getContent());
  } catch(e){ res.statusCode = 500; res.end(JSON.stringify({ok:false, err:String(e && e.stack || e).slice(0, 300)})); } }); })
  .listen(PORT, "127.0.0.1", ()=>console.log("READY " + PORT));
"""

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

NOPROXY = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def local_call(port, method, query, body):
    url = f"http://127.0.0.1:{port}/" + (("?" + query) if query else "")
    rq = urllib.request.Request(url, data=(body.encode("utf-8") if body is not None else None), method=method, headers={"Content-Type": "text/plain;charset=utf-8"})
    with NOPROXY.open(rq, timeout=20) as r: return r.status, r.read().decode("utf-8")

def make_sheet(port):
    async def sheet(r):
        """구글 시트(Apps Script) 요청 → 이 기기 안 node 서버(진짜 Code.gs · 가짜 시트) · 나머지는 harness route (바깥은 막힘)"""
        u = r.request.url
        if "script.google.com" in u or "script.googleusercontent.com" in u:
            q = urllib.parse.urlsplit(u).query; m = r.request.method; body = r.request.post_data if m == "POST" else None
            try:
                if m == "POST":
                    d = json.loads(body or "{}")
                    REQ.append({"m": "POST", "type": d.get("type", ""), "diff": d.get("diff", ""), "rule": d.get("rule", ""), "clear": d.get("clear"), "nick": d.get("nick", "")})
                else:
                    P = dict(urllib.parse.parse_qsl(q, keep_blank_values=True))
                    if P.get("board"): REQ.append({"m": "GET board", "nick": P.get("nick", ""), "tag": P.get("tag", "")})
                st, out = await asyncio.to_thread(local_call, port, m, q, body)
            except Exception as e:
                st, out = 200, json.dumps({"ok": False, "err": "test " + str(e)[:80]})
            if m == "GET" and "board=1" in u and REQ:
                try: REQ[-1]["me"] = sorted((json.loads(out).get("me") or {}).keys())
                except Exception: pass
            return await r.fulfill(status=st, body=out, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"})
        return await route(r)
    return sheet

INIT = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick','한양 배려 패드');"
        " localStorage.setItem('hyeng_pad_owner', %s);"
        " localStorage.setItem('hyeng_fb_local', %s); } }catch(e){}") % (json.dumps(json.dumps(OWNER, ensure_ascii=False)), json.dumps(json.dumps({"hy": {"roster": ROSTER}}, ensure_ascii=False)))

# 지금 눌러야 할 곳 하나를 찾아 화면 좌표로 돌려줌 (정답은 상태에서 읽기만 · 누르기는 파이썬이 진짜 터치로) — audit_b_pad_noname_boss 와 같음
NEXT_TAP = """()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  const done=$('stDone'); if(done && done.style.display!=='none' && done.offsetParent!==null) return {done:1};
  const at=(el, what)=>{ if(!el) return {wait:'no-el '+what}; try{ el.scrollIntoView({block:'center', inline:'center'}); }catch(e){}
    const r=el.getBoundingClientRect(); if(!(r.width>0 && r.height>0)) return {wait:'hidden '+what};
    const x=r.left+r.width/2, y=r.top+r.height/2, top=document.elementFromPoint(x,y);
    return {x, y, what, hit: !!(top && (top===el || el.contains(top)))}; };
  if(U._brk) return at($('stCheck'), 'brk');
  const q=U.qs && U.qs[U.i]; if(!q) return {wait:'no-q'};
  if(U.locked) return at($('stCheck'), 'cont');
  if(q.t==='intro' && q.hd==='sort') return {fallback:'sort'};
  if(q.t==='intro') return at($('stCheck'), 'intro');
  if(q.so){ const k=q.opts.indexOf(q.ans); return at(document.querySelector('#stQ .stOpt[data-k="'+k+'"]'), 'so'); }
  if(q.t==='spell'||q.t==='dict'){ const got=q.got||''; if(got.length>=q.w.en.length) return at($('stCheck'), q.t+'-check');
    const c=q.w.en[got.length], b=[...document.querySelectorAll('.stTile')].find(x=>!x.disabled && x.textContent===c); return at(b, q.t+' '+c); }
  if(q.t==='kdict'){ const a=q.kans||q.w.en, got=q.got||''; if(got.length>=a.length) return at($('stCheck'), 'kdict-check');
    return at(document.querySelector('.kdK[data-kk="'+a[got.length]+'"]'), 'kdict'); }
  if(q.t==='blend'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.mid)+'"]'), 'blend'); }
  if(q.t==='sentp'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.form)+'"]'), 'sentp'); }
  if(q.t==='past'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.w.en)+'"]'), 'past'); }
  if(q.t==='find'){ return at(document.querySelector('#stQ .stOpt[data-k="'+q.toks.findIndex(o=>o.ok)+'"]'), 'find'); }
  if(q.t==='order'||q.t==='match'||q.t==='drag') return {fallback:q.t};
  const k=(q.t==='ox'||q.t==='oxs') ? (q.truth?0:1) : (q.opts||[]).findIndex(o=>o.en===q.w.en);
  return at(document.querySelector('.stOpt[data-k="'+k+'"]'), q.t); }"""

# 읽기만 — 지금 누구로 랭킹을 묻고 · 시트에는 누구로 적나
WHO = """()=>{ let w={}; try{ w=LiveRank.who(); }catch(e){}
  return {shared:Kid.shared(), owner:(Kid.owner()||{}).n||null, ownerMode:Kid.ownerMode(), kid:(Kid.get()||{}).id||null,
          sheetNick:Online.nickOf({rule:'study'}), rankNick:w.nick, rankKey:w.key, roster:Object.keys(HyBoss.kids()).length}; }"""

async def open_page(ctx, label, errs, sheet):
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(label + ": " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(label + ": " + m.text[:200]) if m.type == "error" else None)
    await pg.route("**/*", sheet); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    try:
        if await pg.locator("#btnNewsOk").is_visible(): await pg.locator("#btnNewsOk").tap()
    except Exception: pass
    await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")   # 다른 시험과 같게 '너무 빨리 누름' 막기만 끔
    return pg

async def play_stage(pg, info):
    """Stage 1-1 → 끝까지 진짜 터치로 (정렬·순서·짝 맞추기만 SOLVE 로 넘김)"""
    await pg.locator("#stPath .stDot[data-i='0']").tap(force=True); await pg.wait_for_timeout(450)   # 지도 점은 늘 살짝 움직여서 force
    await pg.locator("#stPop [data-act=go]").tap(); await pg.wait_for_timeout(800)
    for _ in range(900):
        t = await pg.evaluate(NEXT_TAP)
        if t.get("done"): return True
        if t.get("fallback"):
            info["fallback"].append(t["fallback"]); await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(160); continue
        if "x" not in t: await pg.wait_for_timeout(160); continue
        if not t.get("hit"): info["miss"] += 1
        await pg.touchscreen.tap(t["x"], t["y"]); info["tap"] += 1
        await pg.wait_for_timeout(110)
    return False

async def bar_texts(pg, secs=16):
    """첫 화면 실시간 랭킹 줄(#lrRoll)은 2.6초마다 굴러감 → 보이는 글을 모아 둠 ('⭐ 나' 가 보이면 조금 더 보고 멈춤)"""
    seen = []
    for i in range(int(secs / 0.4)):
        t = await pg.evaluate("()=>{ const b=document.getElementById('lrBar'), R=document.getElementById('lrRoll'); return (b && !b.hidden && R) ? R.innerText.replace(/\\s+/g,' ').trim() : ''; }")
        for part in [t]:
            if part and part not in seen: seen.append(part)
        if any("⭐ 나" in s for s in seen) and i > 8: break
        await pg.wait_for_timeout(400)
    return seen

async def rank_screen(pg):
    """첫 화면 실시간 랭킹 줄을 누름(진짜 터치) → (펼친 창이면 「🏆 전체 랭킹」) → 🏆 랭킹 화면 「이번 주」·「🔥 오늘」 탭 글 · 「나」 표시 줄
       (v602 부터 첫 화면에 🏆 랭킹 단추가 없음 — 랭킹 화면은 이 줄로 들어감)"""
    READ = """()=>{ const S=document.getElementById('scRank'); const my=S.querySelector('.tdyMy'), sel=S.querySelector('#selRankRange .opt.sel');
        return {on:S.classList.contains('on'), range:sel ? sel.dataset.v : null, my:my ? my.innerText.replace(/\\s+/g,' ').trim() : null, rkMe:!!S.querySelector('.rkMe'),
                meRows:[...S.querySelectorAll('.tdyRow.me, .rkR.me, .rkPl.me')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()),
                rows:[...S.querySelectorAll('.tdyRow, .rkR, .rkPl')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).slice(0,4)}; }"""
    out = {}
    for k in range(5):
        for sel in ("#rkAnn button", "#helloMt button"):   # 첫 화면에 뜬 알림 창(🏆 순위 알림 등)은 아이처럼 단추를 눌러 닫음
            try:
                if await pg.locator(sel).first.is_visible(): await pg.locator(sel).first.tap(timeout=5000); await pg.wait_for_timeout(500)
            except Exception: pass
        try:
            if await pg.locator("#lrPanel [data-all]").count(): await pg.locator("#lrPanel [data-all]").tap(timeout=5000)
            else: await pg.locator("#lrBar").tap(timeout=5000)
        except Exception as e:
            print("   (랭킹 줄을 못 누름 · 위에 있는 것)", str(e).splitlines()[0][:100], await pg.evaluate(OVL), flush=True)
        await pg.wait_for_timeout(1200)
        if await pg.evaluate("()=>document.getElementById('scRank').classList.contains('on')"): break
    else:
        raise AssertionError("🏆 랭킹 화면을 못 엶")
    for v in ("week", "today"):
        if (await pg.evaluate(READ))["range"] != v:
            try: await pg.locator(f"#selRankRange [data-v={v}]").tap(timeout=5000); await pg.wait_for_timeout(1300)
            except Exception as e: print("   (탭을 못 누름)", v, str(e).splitlines()[0][:100], flush=True)
        out[v] = await pg.evaluate(READ)
        if v == "today":   # 오늘 탭은 처음 볼 때 「추월」 연출(약 4초)이 돌고 나서 진짜 등수가 나옴 → 연출이 끝날 때까지 봄
            for _ in range(14):
                if re.search(r"오늘 \d+등!", out[v]["my"] or ""): break
                await pg.wait_for_timeout(500); out[v] = await pg.evaluate(READ)
    try:
        await pg.locator("#btnRankBack").scroll_into_view_if_needed(timeout=3000); await pg.locator("#btnRankBack").tap(timeout=5000); await pg.wait_for_timeout(500)
    except Exception: pass
    return out

OVL = """()=>[...document.querySelectorAll('body > *')].filter(e=>{ const cs=getComputedStyle(e); return e.offsetParent!==null || cs.position==='fixed' && cs.display!=='none' && cs.visibility!=='hidden' && e.getBoundingClientRect().height>0; })
    .filter(e=>!/^(SCRIPT|STYLE|CANVAS)$/.test(e.tagName)).map(e=>(e.id||e.className||e.tagName)+':'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,50))"""

async def open_daily(pg):
    """시작 → 📚 Daily 30 (진짜 터치) · 첫 화면에 뜬 알림 창(🏆 순위 알림 등)이 있으면 아이처럼 닫기 단추를 누름"""
    asked = False
    for k in range(4):
        if await pg.locator("#kidAsk [data-ka=y]").count():   # 「👤 도담 맞아요?」 (시작 단추에서 뜰 때도 있음 — 명단이 먼저 왔으면) → 네
            asked = True; await pg.locator("#kidAsk [data-ka=y]").tap(); await pg.wait_for_timeout(600)
        for sel in ("#rkAnn button", "#helloMt button"):
            try:
                if await pg.locator(sel).first.is_visible(): await pg.locator(sel).first.tap(); await pg.wait_for_timeout(500)
            except Exception: pass
        try:
            if await pg.locator("#btnGo").is_visible(): await pg.locator("#btnGo").tap(); await pg.wait_for_timeout(700)
        except Exception: pass
        if await pg.locator("#selRule [data-v=daily]").is_visible():
            await pg.locator("#selRule [data-v=daily]").tap()
            for _ in range(16):
                await pg.wait_for_timeout(400)
                if await pg.locator("#kidAsk [data-ka=y]").count():
                    asked = True; await pg.locator("#kidAsk [data-ka=y]").tap(); await pg.wait_for_timeout(500); break
                if asked and await pg.locator("#stPath .stDot[data-i='0']").count(): break
            return asked
        await pg.screenshot(path=OUT + "audit_b_owner_pad_rank_me_menu.png")
        print("   (메뉴가 안 열림 · 위에 있는 것)", await pg.evaluate(OVL), flush=True)
        await pg.wait_for_timeout(800)
    raise AssertionError("Daily 30 메뉴를 못 엶")

async def go_home(pg):
    """끝 화면 「🗺️ 스테이지로」 → 지도 왼쪽 위 ✕(메뉴로) — 진짜 터치"""
    await pg.locator("#stDoneIn .stGo.soft").tap(); await pg.wait_for_timeout(700)
    for _ in range(10):
        if await pg.evaluate("()=>document.getElementById('scStart').classList.contains('on')"): break
        try:
            if await pg.locator("#stPop [data-popx]").is_visible(): await pg.locator("#stPop [data-popx]").tap(timeout=5000); await pg.wait_for_timeout(400)   # 지도에서 저절로 뜬 다음 Stage 창 ✕
            elif await pg.locator("[data-sb=close]").first.is_visible(): await pg.locator("[data-sb=close]").first.tap(timeout=5000)   # 지도 화면 왼쪽 위 ✕ (메뉴로)
            elif await pg.locator("#stClose").is_visible(): await pg.locator("#stClose").tap(timeout=5000)
        except Exception as e: print("   (첫 화면 가는 중)", str(e).splitlines()[0][:120], flush=True)
        await pg.wait_for_timeout(500)
    if not await pg.evaluate("()=>document.getElementById('scStart').classList.contains('on')"):
        await pg.screenshot(path=OUT + "audit_b_owner_pad_rank_me_home.png")
        st = await pg.evaluate("()=>({on:[...document.querySelectorAll('.screen.on')].map(e=>e.id), path:(document.getElementById('stPath')||{}).style ? document.getElementById('stPath').style.display : '?', done:document.getElementById('stDone').style.display, top:[...document.body.children].filter(e=>e.id && getComputedStyle(e).position==='fixed' && e.offsetParent!==null || (e.id && /Pop|Ask|Pick|Toast|Card/i.test(e.id))).map(e=>e.id+':'+(e.innerText||'').slice(0,40))})")
        st["pop"] = await pg.evaluate("()=>document.getElementById('stPop').outerHTML.slice(0,500)")
        st["closeVis"] = await pg.locator("#stClose").is_visible()
        st["closeBox"] = await pg.evaluate("()=>{ const r=document.getElementById('stClose').getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return [r.left, r.top, r.width, r.height, t && (t.id||t.className)]; }")
        raise AssertionError("첫 화면으로 못 돌아옴 " + json.dumps(st, ensure_ascii=False))
    await pg.wait_for_timeout(800)

async def main():
    bad = []; errs = []; info = {"tap": 0, "fallback": [], "miss": 0}
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    os.makedirs(WORK, exist_ok=True)
    js = os.path.join(WORK, "gs_board_srv.js"); open(js, "w", encoding="utf-8").write(SRV_JS)
    port = free_port()
    srv = subprocess.Popen(["node", js, CODE_GS, str(port), str(NOW_MS)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    br = None
    try:
        line = srv.stdout.readline().strip()
        assert line.startswith("READY"), "가짜 시트 서버가 안 뜸: " + line
        # 다른 패드에서 친구(콩콩)가 오늘 먼저 한 판 (시트에 한 줄)
        st, out = local_call(port, "POST", "", json.dumps({"key": "HYENG", "nick": "👤콩콩", "diff": "study", "rule": "study-p1", "score": 3000, "clear": 1, "dev": "devFriend", "at": NOW_MS - 3600e3, "rid": "fr1", "stage": 1, "set": "p1"}))
        assert '"ok":true' in out, "친구 줄 넣기 실패 " + out[:120]
        sheet = make_sheet(port)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True, timezone_id="Asia/Seoul")
            await ctx.add_init_script(INIT)
            await ctx.clock.install(time=NOW)

            # ── ① 오늘 처음 — 「도담 맞아요?」 네 → Daily 30 한 판 (대조) ──
            pg = await open_page(ctx, "①", errs, sheet)
            w0 = await pg.evaluate(WHO)
            print("① 켰을 때:", json.dumps(w0, ensure_ascii=False), flush=True)
            assert w0["shared"] and w0["owner"] == "도담" and w0["ownerMode"], "주인 패드로 안 켜짐 (시험 준비 실패)"
            asked = await open_daily(pg)
            print("① 「도담 맞아요?」 창:", asked, "·", json.dumps(await pg.evaluate(WHO), ensure_ascii=False), flush=True)
            REQ.clear()
            fin = await play_stage(pg, info)
            assert fin, f"판이 안 끝남 (i={await pg.evaluate('()=>StudyUI.i')})"
            await pg.wait_for_timeout(4000)   # 시트 보내기 · 새 순위 받기 기다림
            print("   터치", info["tap"], "번 · 자동 풀이로 넘긴 문제", info["fallback"], "· 다른 요소에 맞은 터치", info["miss"], flush=True)
            sent = [x["nick"] for x in REQ if x["m"] == "POST" and not x["type"] and x["diff"] == "study"]
            print("① 시트로 간 공부 줄 이름:", sent, flush=True)
            ok(bool(sent) and all(n == "👤도담" for n in sent), f"① 시트(랭킹)에 적힌 공부 줄 이름 = 👤도담 {sent}")
            await go_home(pg)
            b1 = await bar_texts(pg)
            print("① 첫 화면 실시간 랭킹 줄:", b1, flush=True)
            r1 = await rank_screen(pg)
            print("① 🏆 랭킹:", json.dumps(r1, ensure_ascii=False), flush=True)
            print("① 순위 물은 이름:", [x for x in REQ if x["m"] == "GET board"], flush=True)
            T1, W1 = r1["today"], r1["week"]
            ctl = any("⭐ 나" in t for t in b1) and bool(re.search(r"오늘 \d+등!", T1["my"] or "")) and bool(T1["meRows"]) and bool(W1["meRows"])
            if not ctl:
                print("시험 준비 실패 — 이름을 고른(네) 판에서도 「⭐ 나」·「오늘 n등」이 안 나와 이 시험으로는 가를 수 없음")
                sys.exit(2)
            print("OK  ① (대조) 「도담 맞아요?」 네 → 판 → 첫 화면 「⭐ 나」 · 🏆 오늘 「" + re.search(r"오늘 \d+등!", T1["my"]).group(0) + "」 · 나 줄 " + str(T1["meRows"][:1] + W1["meRows"][:1]), flush=True)
            await pg.close()

            # ── ② 앱을 껐다 다시 켬 — 새 탭(이름 고른 것은 sessionStorage 라 지워짐) · 주인 패드라 이름을 다시 안 고름 ──
            REQ.clear()
            pg = await open_page(ctx, "②", errs, sheet)
            w2 = await pg.evaluate(WHO)
            print("② 다시 켰을 때:", json.dumps(w2, ensure_ascii=False), flush=True)
            b2 = await bar_texts(pg)
            print("② 첫 화면 실시간 랭킹 줄:", b2, flush=True)
            r2 = await rank_screen(pg)
            print("② 🏆 랭킹:", json.dumps(r2, ensure_ascii=False), flush=True)
            asks = [x for x in REQ if x["m"] == "GET board"]
            print("② 순위 물은 이름:", asks, flush=True)
            await pg.close()
            await ctx.close()
            ok(w2["ownerMode"] and w2["sheetNick"] == "👤도담" and w2["rankNick"] == "도담",
               f"② 주인 패드(ownerMode={w2['ownerMode']}) — 시트에 적는 이름 {w2['sheetNick']!r} 이면 랭킹 「나」를 찾는 이름도 '도담' 여야 함 (지금 {w2['rankNick']!r})")
            T2, W2 = r2["today"], r2["week"]
            ok(any("⭐ 나" in t for t in b2),
               f"② 첫 화면 실시간 랭킹에 「⭐ 나」 줄이 있어야 함 (도담 줄 보임={any('도담' in t for t in b2)} · 보인 줄 {len(b2)}개: {b2[:4]})")
            ok(bool(re.search(r"오늘 \d+등!", T2["my"] or "")),
               f"② 🏆 랭킹 「🔥 오늘」 탭 맨 위가 「오늘 n등!」 이어야 함 (지금 {T2['my']!r} · 순위표 {T2['rows'][:3]})")
            ok(bool(T2["meRows"]) and bool(W2["meRows"]), f"② 🏆 랭킹 순위표(오늘 · 이번 주)의 도담 줄에 「나」 표시가 있어야 함 (오늘 나 줄 {T2['meRows']} · 이번 주 나 줄 {W2['meRows']} · 이번 주 순위표 {W2['rows'][:3]})")
            ok(all(x["nick"] for x in asks), f"② 서버에 순위를 물을 때 이름이 비면 안 됨 (물은 이름 {[x['nick'] for x in asks]} · 받은 me {[x.get('me') for x in asks]})")
            await br.close(); br = None
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        srv.terminate()
        try: srv.wait(timeout=5)
        except Exception: srv.kill()
    re_ = real_errs(errs)
    print("errs", re_[:6], flush=True)
    print("결과:", "통과" if not bad else f"실패 {len(bad)}개 — 🧸 주인 패드에서 이름을 따로 안 고르면 랭킹 「⭐ 나」·「오늘 n등」이 안 나옴 (시트에는 👤도담 로 적히는데 LiveRank.who 가 주인을 안 봄)")
    sys.exit(1 if bad else 0)

asyncio.run(main())
