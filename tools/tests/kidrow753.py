"""(v753 핫픽스) 🛠 관리 화면 — 시트 「주간 체크」 줄을 이름이 조금 달라도 찾기 (kidRow)
   사용자: 「아이들칸에서 …라는 아이가 표시가 안 돼 데일리30을 했는데」 — 시트 A칸은 「실명 (게임 이름)」 꼴, 명단 이름은 게임 이름만이라
   못 찾아서 👥 아이들 점이 회색 · 📊 이번 주 표가 ✕(빠짐)로 보였음.
   ① 글자 그대로 · ② 👤 / 전각 괄호 / 띄어쓰기 / NFC / 괄호 안(게임 이름) · 괄호 밖(실명) / 10글자로 잘린 앞부분 — 한 줄만 맞을 때만
   ③ 두 줄이 맞으면 안 붙이고 「?」 · ④ 못 찾은 아이는 ✕ 대신 「?」 + 아래 설명 「? 시트에서 줄을 못 찾음(N명)」
   가짜 Firebase(HY_FB_LOCAL) + Online.submit 흉내(report)만 씀 · 시각 = 2026-12-11(금) 10:00 KST · 이름은 모두 지어낸 별명."""
import sys, os, json, asyncio, unicodedata
sys.dont_write_bytecode = True
os.environ["HY_ADM_PH"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

NOW = "2026-12-11T10:00:00+09:00"     # 금요일 → 월~목이 지난 요일
HD_WK = ['아이','월 12/7','화 12/8','수 12/9','목 12/10','금 12/11','토 12/12','일 12/13','평일 들어온 날','빠진 날','끝낸 Stage','공부(분)','정답률(%)','★2 확인 통과','주간 시험','자주 틀린 단어','상태','구분']
HD_WL = ['아이','들어온 날','오늘의 30','끝까지','공부(분)','정답률(%)','달리기 판','달리기 최고','짧은 판','새 도감','자주 틀린 단어','지난주보다 (공부)','학부모 문자']
NFD_KUKI = unicodedata.normalize("NFD", "쿠키")
# (roster id, 게임 안 명단 이름, 시트 「주간 체크」 A칸 이름, 월~금 표시, 기대 월~목)
CASES = [
    ("r1", "토토",         "토토",              ["✅3", "❌", "✅3", "✅3", "❌"], "✓✕✓✓"),   # 글자 그대로 (예전에도 됨)
    ("r2", "포포",         "포포",              ["❌", "❌", "❌", "✅3", "❌"],   "✕✕✕✓"),
    ("r3", "별사탕",       "김별사탕 (별사탕)", ["✅3", "✅3", "❌", "✅3", "❌"], "✓✓✕✓"),   # 괄호 안 = 게임 이름
    ("r4", "👤콩콩",       "콩콩",              ["❌", "✅3", "✅3", "✅3", "❌"], "✕✓✓✓"),   # 👤
    ("r6", "최뭉치(뭉치)", "최뭉치 (뭉치)",     ["✅3", "✅3", "✅3", "✅3", "❌"], "✓✓✓✓"),   # 띄어쓰기
    ("r7", NFD_KUKI,       "쿠키",              ["✅3", "❌", "✅3", "✅3", "❌"], "✓✕✓✓"),   # NFD
    ("r8", "JELLY",        "김젤리 (Jelly)",    ["❌", "❌", "✅3", "✅3", "❌"],  "✕✕✓✓"),   # 영문 게임 이름 · 대소문자
    ("r9", "마루",         "한마루 (마루)",     ["✅3", "❌", "❌", "❌", "❌"],   "????"),   # 두 줄이 맞음 → 안 붙임
]
EXTRA_WK = [["김마루 (마루)", "❌", "✅3", "❌", "❌", "❌", "", "", "1 / 5", "4", "", "12", "90", "", "", "", "", ""]]
TRUNC_LABEL = "한포도 (PODOPODO)"   # 14글자 → 「반·아이 넣기」로 넣으면 10글자로 잘림
TRUNC_MARKS = ["✅3", "✅3", "❌", "✅3", "❌"]

def wk_row(lab, m):
    days = sum(1 for x in m if x.startswith("✅"))
    return [lab] + m + ["", ""] + [f"{days} / 5", str(5 - days), "", str(days * 12), "90", "", "", "", "", ""]
def wl_row(lab, m):
    days = sum(1 for x in m if x.startswith("✅"))
    return [lab, str(days), str(days * 3), str(days * 3), str(days * 12), "90", "0", "", "", "", "", "+5", lab + " 학생 이번 주 기록"]
def make_rep():
    WK = [HD_WK] + EXTRA_WK + [wk_row(c[2], c[3]) for c in CASES] + [wk_row(TRUNC_LABEL, TRUNC_MARKS)]
    WL = [HD_WL] + [wl_row(EXTRA_WK[0][0], EXTRA_WK[0][1:6])] + [wl_row(c[2], c[3]) for c in CASES] + [wl_row(TRUNC_LABEL, TRUNC_MARKS)]
    TD = [["아이", "한 횟수", "끝까지", "푼 문제", "정답률", "공부(분)", "마지막", "Stage"]]
    return {"head": "12/11 (금)", "week": WK, "weekOf": "2026-12-07", "weekly": WL, "today": TD, "check": [["종류", "아이", "내용"]], "nicks": [], "miss": []}

SEED = """(a)=>FB.ready().then(()=>{ const R={k:{}, t:{t1:{n:'돌고래반',e:'🐬'}}}; a.cases.forEach(x=>R.k[x[0]]={n:x[1],t:'t1'}); return FB.set('/hy/roster', R); })"""
LOGIN = "(tab)=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); sessionStorage.setItem('hyeng_admin_tab', tab); localStorage.removeItem('hyeng_admin_v2'); localStorage.setItem('hyeng_admin_v2s', JSON.stringify({rv:'week', rc:'all'})); }"
MOCK = """(a)=>{ window.__REP=a.rep; Online.on=()=>true;
  Online.submit=(o)=>{ if(o && o.type==='report') return Promise.resolve({ok:true, rep:window.__REP});
    if(o && o.type==='tags') return Promise.resolve({ok:true, list:[]}); return Promise.resolve({ok:true}); };
  Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); }"""
REC_WEEK = """()=>{ const V=document.querySelector('#adBody .a2RcV[data-rv=week]'); if(!V) return null;
  return {rows:[...V.querySelectorAll('.a2RwR')].map(r=>({k:r.dataset.k||'', t:[...r.children].map(c=>c.textContent.trim())})), note:[...V.querySelectorAll('.adSmall')].map(p=>p.textContent).join(' | ')}; }"""
KIDS_TBL = """()=>[...document.querySelectorAll('#a2KList .a2KR[data-k]')].map(r=>({k:r.dataset.k, dots:[...r.querySelectorAll('.a2Dots i')].map(i=>i.className||'-')}))"""
NAMES = """()=>{ const K=HyBoss.kids(); return Object.keys(K).map(k=>({k, n:K[k].n})); }"""

bad = []
def ok(c, msg):
    print(("OK  " if c else "BAD ") + msg)
    if not c: bad.append(msg)

async def admin_open(T, tab):
    await T.evaluate("(t)=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); Admin._tab(t); }", tab)
    await T.wait_for_timeout(2200)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block", timezone_id="Asia/Seoul")
        await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        T = await ctx.new_page(); errs = []; T.on("pageerror", lambda e: errs.append(str(e)[:300])); E = T.evaluate
        await T.clock.set_fixed_time(NOW)
        await boot(T); await E(SEED, {"cases": [c[:2] for c in CASES]}); await E(LOGIN, "rec"); await T.reload(); await T.wait_for_timeout(1500)
        await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
        await E(MOCK, {"rep": make_rep()})
        # 「반·아이 넣기」에서 긴 시트 이름 누르기 → 명단에 10글자로 들어감 (tmPut slice(0,10))
        await admin_open(T, "class")
        await E("(n)=>{ const b=document.querySelector('[data-ad=tmAdd][data-n=\"'+n+'\"]'); if(b) b.click(); }", TRUNC_LABEL); await T.wait_for_timeout(1200)
        names = await E(NAMES)
        K = {x["n"]: x["k"] for x in names}
        tk = next((x["k"] for x in names if x["n"].startswith("한포도")), None)
        ok(tk is not None and len(next(x["n"] for x in names if x["k"] == tk)) == 10, "반·아이 넣기로 넣은 긴 이름은 10글자로 들어감 (잘린 이름 시험 준비)")
        # 📊 기록 → 이번 주
        await admin_open(T, "rec")
        rw = await E(REC_WEEK)
        R = {r["k"]: r["t"] for r in (rw or {}).get("rows", []) if r["k"]}
        for c in CASES:
            t = R.get(c[0]); got = "".join(t[1:5]) if t else None
            ok(got == c[4], f"이번 주 표 {c[2]!r} (명단 {c[1]!r}) 월~목 = {got} (기대 {c[4]})")
        t = R.get(tk); got = "".join(t[1:5]) if t else None
        ok(got == "✓✓✕✓", f"이번 주 표 10글자로 잘린 명단 이름 → 시트 {TRUNC_LABEL!r} 월~목 = {got} (기대 ✓✓✕✓)")
        note = (rw or {}).get("note", "")
        ok("? 시트에서 줄을 못 찾음(1명" in note, f"아래 설명에 「? 시트에서 줄을 못 찾음(1명」 — {note[:120]!r}")
        # 👥 아이들 표 점: 찾은 아이는 y/x · 못 찾은 아이(두 줄)는 빈칸
        await admin_open(T, "class"); await T.wait_for_timeout(600)
        kt = {r["k"]: r["dots"] for r in await E(KIDS_TBL)}
        mp = {"✓": "y", "✕": "x", "?": "-"}
        for c in CASES:
            d = kt.get(c[0]); want = [mp[ch] for ch in c[4]]
            ok(d is not None and d[:4] == want, f"👥 아이들 점 {c[2]!r} 월~목 = {d[:4] if d else None} (기대 {want})")
        # 아이 한 명 화면: 찾은 아이는 「줄이 없어요」 안내가 없음 · 두 줄 아이는 안내가 있음
        await admin_open(T, "rec")
        for rid, want_missing in (("r3", False), ("r8", False), ("r9", True)):
            await E("(k)=>{ const r=document.querySelector('#adBody .a2RwR[data-k=\"'+k+'\"]'); if(r) r.click(); }", rid); await T.wait_for_timeout(700)
            txt = await E("()=>{ const s=document.getElementById('adKidSh'); return s && !s.hidden ? s.innerText : ''; }")
            ok(bool(txt) and (("줄이 없어요" in txt) == want_missing), f"아이 한 명 화면 {rid}: 「줄이 없어요」 {'있음' if want_missing else '없음'}")
            await E("()=>{ const b=document.querySelector('#adKidSh .kshTop .mini'); if(b) b.click(); }"); await T.wait_for_timeout(400)
        ok(not real_errs(errs), f"errs {real_errs(errs)}")
        await ctx.close(); await br.close()
    print("ALL OK" if not bad else f"BAD {len(bad)}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
