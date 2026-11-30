"""(audit 1차 · v742) C. 계정·저장 — 저장 공간이 꽉 찬 기기에서 계정 기록을 받아 오다 몇 칸이 안 들어가도 아무 말 없이 「맞춤」으로 적고,
   1분 뒤 그 「빠진 기록」을 서버에 그대로 올려 다른 기기 기록까지 지워지는지 보는 재현 시험

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   같은 아이(토토) 계정을 기기 두 대에서 씀. 로그인은 둘 다 진짜 누르기(🔑 → 아이디 자판 → 비밀번호 숫자판 → 「✅ 네, 제 기록이에요」).
   ① 집 태블릿 A: 오락실 그림 그리기로 그린 그림 12장(hyeng_proto_dwg)과 💎 가 있음 → 로그인 → 서버 main 에 올라감 (rev 1 · 그림 있음)
   ② 학원 옛 아이패드 B(768×1024): 같은 주소(misfits980.github.io)의 다른 기록 때문에 저장 공간이 거의 참
      — setItem 을 바꿔치기하지 않고 다른 열쇠(qa_other_N)에 글자를 채워 「진짜로」 꽉 채운 뒤, 그림 묶음보다 작은 자리만 남김
      → B 에서 토토로 로그인 (빈 기기라 묻지 않고 서버 기록을 받아 옴) → 그림 칸만 브라우저가 QuotaExceededError 로 거절
      (가) B 가 「서버와 맞춤」(hyeng_acct_sync rev·hash)으로 적었는지 · 화면에 「저장이 안 돼요 / 기록을 다 못 받았어요」 같은 안내가 있었는지
      (나) 아이는 아무것도 안 해도 앱의 「60초 저장 시계」가 돎 (시계만 앞으로) → 서버 main 에 그림이 아직 있는지
   ③ A 가 앱을 다시 켬 → A 기기의 그림 수 · 그림이 남은 곳(서버 main · 선생님께 맡김 park)  — 참고로 찍음
   준비만 evaluate/직접: 계정 만들기·「승인 없이 3일」(가짜 서버에 바로) · A 의 💎·그림 넣기 · B 저장 공간 채우기 · 시계 60초 앞으로 ·
   화면 글자 지켜보기(0.3초마다 보이는 글자에서 안내 찾기 · alert 창 글도 봄) · setItem 실패 세기(감싸서 세기만 · 값은 그대로 브라우저가 판단).
   A 도 같은 지켜보기를 하고 안내가 안 걸리는지 먼저 봄(평소 글자가 잘못 걸리면 판정 안 함 = OOPS).

   버그가 있으면:
   「BAD 저장 공간이 꽉 찬 기기 B 가 계정 기록을 받다 그림 칸(hyeng_proto_dwg)을 못 넣었는데(QuotaExceededError) 말없이 「서버와 맞춤」(rev 1)으로 적고,
        60초 저장 시계가 그 빠진 기록을 서버 main rev 2 로 올림 → 서버 main 에서 A 의 그림 12장이 사라짐 · B 화면 어디에도 안내 없음 …」
   를 찍고 exit 1 (A 를 다시 켜면 A 기기의 그림도 0장 — park(conflict)에만 남음)
   — acct.js apply 는 칸마다 try{ localStorage.setItem }catch(e){} 로 실패를 버리고, 그 뒤 빠진 상태의 pack hash 를 sync 에 적음 ·
     save 는 rev 가 같으면 바로 put(rev+1) (기록이 줄었는지는 안 봄).
   고쳐지면: 「OK …」 · exit 0 (서버 main 에 그림이 남고, B 화면에 안내가 보임).  콘솔 오류는 「errs [...]」.  시험 준비가 안 되면 「OOPS …」 · exit 2."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket, re, urllib.request, urllib.error
from acct723 import ui, typeId, pin, ROSTER
from playwright.async_api import async_playwright

def free_port(start):
    for p in range(start, start + 300):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return start
PORT = free_port(10300 + (os.getpid() % 400))   # acct723(8790~8989)·rev_race(9400~)·다른 점검자와 안 겹치게 프로세스마다
FBH = "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"
DWG = "hyeng_proto_dwg"

def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()
def db(): return json.loads(http("GET", "/db")[1])
def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

async def wire(pg):
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

def acc():
    """서버 /kacct/<토토> — main rev · 그림 수 · park 들"""
    D = (db()["db"].get("kacct") or {})
    if not D: return {"rev": None, "dwg": None, "keys": 0, "park": []}
    m = D[next(iter(D))]; main = m.get("main") or {}
    def cnt(d):
        try: data = json.loads(d or "{}").get("data") or {}
        except Exception: return None, 0
        if DWG not in data: return 0, len(data)
        try: return len(json.loads(data[DWG]) or []), len(data)
        except Exception: return -1, len(data)
    n, k = cnt(main.get("d"))
    park = [{"why": v.get("why"), "dwg": cnt(v.get("d"))[0]} for v in (m.get("park") or {}).values()]
    return {"rev": main.get("rev"), "dwg": n, "keys": k, "park": park}
def show(a): return "rev %s · 그림 %s장 · 칸 %s개 · park %s" % (a["rev"], a["dwg"], a["keys"], [(x["why"], x["dwg"]) for x in a["park"]])

# 기기 저장 상태: 계정 맞춤(sync) · 지금 묶음 hash 와 같은지 · 그림 수 · 💎
ST = """()=>{ let S={}; try{ S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}')||{}; }catch(e){} let same=null; try{ same=Acct.hash(JSON.stringify(Acct.pack()))===S.h; }catch(e){}
  let n=null; try{ const v=localStorage.getItem('hyeng_proto_dwg'); n=v===null ? 0 : (JSON.parse(v)||[]).length; }catch(e){ n=-1; }
  let g=null; try{ g=Wallet.gems(); }catch(e){}
  return {on:(()=>{ try{ return Acct.on(); }catch(e){ return null; } })(), rev:S.rev, sync:!!S.uid, slen:+(String(S.h||'').split('.')[1]||-1), same, dwg:n, g}; }"""

# 화면 글자 지켜보기(안내가 잠깐 떴다 사라져도 잡게) · localStorage setItem 실패 세기(감싸서 세기만 — 값은 그대로 브라우저가 판단)
WATCH = r"""(()=>{ const P=Storage.prototype, f=P.setItem;
  P.setItem=function(k,v){ try{ return f.call(this,k,v); }catch(e){ try{ if(this===window.localStorage && !/^qa_/.test(String(k))) window.qaNote('fail', String(k)+' '+(e&&e.name)); }catch(_){} throw e; } };
  const RX=/(저장|기록)[^\n]{0,16}(안 ?(돼|되|됨)|되지 않|못 ?(해|했|하|함|돼|되|받|가져|넣)|실패|불가|안 남|남지 않|사라|빠졌|일부)|저장 ?공간|꽉 ?차|공간이 (부족|모자)|사생활 ?(모드|탭|브라우징)|(다|모두|전부) ?못 ?(받|가져)/;
  const seen=new Set();
  setInterval(()=>{ try{ const t=document.body ? document.body.innerText : ''; t.split('\n').forEach(l=>{ l=l.trim(); if(l && RX.test(l) && !seen.has(l)){ seen.add(l); try{ window.qaNote('warn', l.slice(0,120)); }catch(_){} } }); }catch(e){} }, 300);
})();"""
RX = re.compile(r"(저장|기록)[^\n]{0,16}(안 ?(돼|되|됨)|되지 않|못 ?(해|했|하|함|돼|되|받|가져|넣)|실패|불가|안 남|남지 않|사라|빠졌|일부)|저장 ?공간|꽉 ?차|공간이 (부족|모자)|사생활 ?(모드|탭|브라우징)|(다|모두|전부) ?못 ?(받|가져)")

# 오락실 그림 그리기 갤러리(mg-draw.js galAdd 와 같은 모양: {w, ko, d:200×150 JPEG .7, at} · 최대 12장)
DRAW = """()=>{ const W=[['cat','고양이'],['dog','강아지'],['sun','해'],['tree','나무'],['fish','물고기'],['car','자동차'],['house','집'],['star','별'],['apple','사과'],['bird','새'],['flower','꽃'],['moon','달']];
  const L=[]; for(let i=0;i<12;i++){ const c=document.createElement('canvas'); c.width=200; c.height=150; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,200,150);
    let s=i*7919+17; const R=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
    for(let j=0;j<60;j++){ g.strokeStyle='hsl('+((R()*360)|0)+',80%,'+(30+((R()*40)|0))+'%)'; g.lineWidth=2+R()*10; g.lineCap='round'; g.beginPath(); g.moveTo(R()*200,R()*150); for(let q=0;q<8;q++) g.lineTo(R()*200,R()*150); g.stroke(); }
    L.push({w:W[i][0], ko:W[i][1], d:c.toDataURL('image/jpeg',.7), at:Date.now()-i*864e5}); }
  const t=JSON.stringify(L); localStorage.setItem('hyeng_proto_dwg', t); try{ Wallet.adjust(120, '시험 준비'); }catch(e){} return t.length; }"""

# 저장 공간 채우기: 먼저 자리(qa_gap, gap 글자)를 잡아 두고 → 다른 열쇠(qa_other_N)로 꽉 채움 → 자리를 비움 = 남는 자리 ≈ gap
FILL = r"""(gap)=>{ const Q=e=>/quota/i.test(((e&&e.name)||'')+' '+((e&&e.message)||''));
  try{ localStorage.setItem('qa_gap', 'x'.repeat(gap)); }catch(e){ return {err:'자리 못 잡음 '+e}; }
  const P='qa_other_'; let i=0, step=1<<20, last=null, lastV='';
  while(step>=16){ const k=P+i, v='x'.repeat(step); try{ localStorage.setItem(k,v); last=k; lastV=v; i++; }catch(e){ if(!Q(e)) return {err:String(e)}; step>>=1; } }
  if(!last) return {err:'한 칸도 못 채움'};
  let s=8; while(s>=1){ try{ localStorage.setItem(last, lastV+'x'.repeat(s)); lastV+='x'.repeat(s); }catch(e){ if(!Q(e)) return {err:String(e)}; s>>=1; } }
  let probe='ok'; try{ localStorage.setItem('qa_t','1'); localStorage.removeItem('qa_t'); }catch(e){ probe=e.name; }
  localStorage.removeItem('qa_gap');
  let tot=0; for(let j=0;j<localStorage.length;j++){ const k=localStorage.key(j); tot+=k.length+(localStorage.getItem(k)||'').length; }
  return {keys:i, probe, chars:tot}; }"""

async def safe(pg, expr, arg=None, tries=8):
    for i in range(tries):
        try: return await (pg.evaluate(expr) if arg is None else pg.evaluate(expr, arg))
        except Exception as e:
            if not any(k in str(e) for k in ("destroyed", "navigat", "detached", "is not defined")) or i == tries - 1: raise
            await settle(pg)

async def device(br, errs, notes, tag, vp, seed=None):
    ctx = await br.new_context(viewport=vp)
    await ctx.clock.install()   # 시계는 그대로 흐름 · 「60초 저장 시계」만 앞으로 감음
    await ctx.expose_function("qaNote", lambda kind, msg: notes.append((tag, kind, msg)))
    await ctx.add_init_script(WATCH)
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    pg.on("dialog", lambda d: (notes.append((tag, "warn", "창: " + d.message[:120])), asyncio.ensure_future(d.dismiss())))
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    out = await pg.evaluate(seed) if seed else None
    return ctx, pg, out

async def wait_ui(pg, want, n=40, step=400):
    s = ""
    for _ in range(n):
        try: s = await ui(pg)
        except Exception: s = "?"
        if s in want: return s
        await pg.wait_for_timeout(step)
    return s

async def login(pg):
    """🔑 로그인 → 아이디 → 비밀번호 — 모두 진짜 누르기. 「이 기기 기록 맞아요?」면 ✅ · 빈 기기는 받아 오고 새로 켜짐"""
    s = await wait_ui(pg, ("home", "who"), 20)
    if s == "who": await pg.click('#acctUI .acS.on [data-go=id]'); await pg.wait_for_timeout(300)
    elif s != "home": return "첫 화면 없음(%s)" % s
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, "150309")
    for _ in range(40):
        try: s = await ui(pg)
        except Exception: s = "reload"
        if s == "mine":
            await pg.click("#acctUI [data-mine=mine]")
        elif s == "wel":
            await pg.wait_for_timeout(400); await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500); return "wel"
        elif s == "wait": return "wait"
        elif s == "":
            try:
                if await pg.evaluate("()=>Acct.on() && !!JSON.parse(localStorage.getItem('hyeng_acct_sync')||'null')"):
                    await settle(pg, 800); await pg.wait_for_timeout(1200)
                    s2 = await wait_ui(pg, ("wel", ""), 5)
                    if s2 == "wel": await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
                    return "load"
            except Exception: pass
        await pg.wait_for_timeout(400)
    return "?" + s

async def main():
    errs = []; notes = []; oops = []; bad = []
    def say(m): print("   " + m, flush=True)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    br = None
    try:
        assert "READY" in node.stdout.readline()
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]})
        assert r.get("ok"), "계정 만들기 실패 " + str(r)[:200]
        assert gs({"type": "acctOpen", "tk": "TK", "days": 3}).get("ok"), "승인 없이 3일 실패"   # 새 기기 승인은 이 버그와 상관없음
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ── ① 집 태블릿 A: 그림 12장 + 💎 → 로그인 → 서버에 올라감 ──
            cA, A, dlen = await device(br, errs, notes, "A", {"width": 800, "height": 1280}, DRAW)
            await A.reload(); await settle(A, 1500)
            s = await login(A); await A.wait_for_timeout(800)
            a1 = acc(); sa = await safe(A, ST)
            say("① A 로그인: %s · 그림 묶음 %d글자 · A 기기 그림 %s장 💎%s · 서버 %s" % (s, dlen, sa["dwg"], sa["g"], show(a1)))
            if a1["rev"] != 1 or a1["dwg"] != 12: oops.append("A 첫 저장이 안 됨 (%s)" % show(a1)); raise SystemExit
            wA = [m for t, k, m in notes if t == "A" and k == "warn"]
            if wA: oops.append("평소 기기(A)에도 안내 글이 걸림 — 지켜보기 글자가 잘못 잡힘 %s" % wA[:3]); raise SystemExit
            # 서버 기록에서 그림 말고 다른 칸 크기 — 남길 자리(gap)가 그것보다 넉넉하고 그림보다 작아야 함
            D = db()["db"]["kacct"]; main = D[next(iter(D))]["main"]; data = json.loads(main["d"])["data"]
            other = sum(len(k) + len(v) * (2 if re.search(r"[^\x00-\xff]", v) else 1) for k, v in data.items() if k != DWG)
            full_len = len(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
            gap = max(other * 3 + 40000, dlen // 2)
            if gap >= dlen - 20000: oops.append("자리 계산이 안 맞음 (그림 %d · 다른 칸 %d · 자리 %d)" % (dlen, other, gap)); raise SystemExit

            # ── ② 학원 옛 아이패드 B: 저장 공간이 거의 참 → 로그인 → 받아 옴 ──
            cB, B, _ = await device(br, errs, notes, "B", {"width": 768, "height": 1024})
            fill = await B.evaluate(FILL, gap)
            if fill.get("err") or fill.get("probe") == "ok": oops.append("저장 공간을 꽉 못 채움 %s" % fill); raise SystemExit
            await B.reload(); await settle(B, 1500)
            say("② B 저장 공간: 다른 기록 %s글자로 꽉 채우고 %d글자 자리만 남김 (그림 묶음 %d글자 · 서버의 다른 칸 %d글자)" % (fill.get("chars"), gap, dlen, other))
            nf0 = len([1 for t, k, m in notes if t == "B" and k == "fail"])
            s = await login(B)
            await B.wait_for_timeout(1500); await settle(B, 800)
            sb = await safe(B, ST); a2 = acc()
            failsB = [m for t, k, m in notes if t == "B" and k == "fail"][nf0:]
            say("   B 로그인: %s · B 기기 그림 %s장 💎%s · sync rev %s (sync 에 적힌 묶음 길이 %s글자 · 서버 기록 %d글자 · 그림 빼면 %d글자) · setItem 실패 %s · 서버 %s"
                % (s, sb["dwg"], sb["g"], sb["rev"], sb["slen"], full_len, full_len - dlen, sorted(set(failsB))[:5], show(a2)))
            if not sb["on"]: oops.append("B 로그인이 안 됨 (%s · %s)" % (s, sb)); raise SystemExit
            if sb["dwg"] == 12: oops.append("B 에 그림이 다 들어감 — 저장 공간이 덜 참 (%s)" % fill); raise SystemExit
            dwg_failed = any(DWG in m and "Quota" in m for m in failsB)
            silent_sync = sb["sync"] and sb["rev"] == 1 and 0 < sb["slen"] < full_len - dlen // 2   # 그림이 빠진 묶음으로 「맞춤」을 적음
            await B.screenshot(path=OUT + "audit_c_storage_fail_silent_B.png")

            # ── (나) 아이는 아무것도 안 함 · 앱의 60초 저장 시계만 돎 ──
            await B.clock.fast_forward(60000)
            for _ in range(30):
                a3 = acc()
                if (a3["rev"] or 0) >= 2: break
                await asyncio.sleep(0.3)
            sb2 = await safe(B, ST)
            say("   B 60초 뒤: 서버 %s · B sync rev %s" % (show(a3), sb2["rev"]))
            wB = [m for t, k, m in notes if t == "B" and k == "warn"]
            say("   B 화면 안내: %s" % (wB[:4] or "없음"))

            # ── ③ A 가 앱을 다시 켬 (참고) ──
            await A.reload(); await settle(A, 1500); await A.wait_for_timeout(2500); await settle(A, 1500)
            sa2 = await safe(A, ST); a4 = acc()
            say("③ A 다시 켬: A 기기 그림 %s장 💎%s · 서버 %s" % (sa2["dwg"], sa2["g"], show(a4)))

            lost = (a3["rev"] or 0) >= 2 and a3["dwg"] == 0
            if lost or (dwg_failed and silent_sync and not wB):
                where = "park(" + ",".join(x["why"] for x in a4["park"] if x["dwg"]) + ")에만 남음" if any(x["dwg"] for x in a4["park"]) else "어디에도 없음"
                msg = ("저장 공간이 꽉 찬 기기 B 가 계정 기록을 받다 그림 칸(%s)을 못 넣었는데(%s) 말없이 그림이 빠진 묶음(%s글자 · 서버 기록은 %d글자)을 「서버와 맞춤」(sync rev %s)으로 적음"
                       % (DWG, "QuotaExceededError" if dwg_failed else "실패 기록 없음", sb["slen"], full_len, sb["rev"]))
                if lost: msg += (" → 아이가 아무것도 안 했는데 60초 저장 시계가 그 빠진 기록을 서버 main rev %s 로 올림 → 서버 main 에서 A 의 그림 12장이 사라짐 (%s)"
                                 % (a3["rev"], show(a3)))
                msg += " · B 화면 어디에도 「저장이 안 돼요 / 기록을 다 못 받았어요」 안내 없음" if not wB else " · (B 안내: %s)" % wB[:2]
                msg += " · A 를 다시 켜면 A 기기 그림 %s장 — 그림은 %s" % (sa2["dwg"], where)
                bad.append(msg)
            if not bad and wB == [] and dwg_failed:
                bad.append("B 가 그림 칸을 못 넣었는데(QuotaExceededError) 화면에 안내가 없음 (서버는 지켜짐: %s)" % show(a3))
            await br.close(); br = None
    except SystemExit:
        pass
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    re_ = real_errs(errs)
    print("errs %s" % re_[:3])
    if oops:
        print("OOPS " + " / ".join(oops)); sys.exit(2)
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 저장 공간이 꽉 찬 기기에서 계정 기록을 받다 못 넣은 칸이 있으면 알리고, 빠진 기록으로 서버를 덮지 않음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
