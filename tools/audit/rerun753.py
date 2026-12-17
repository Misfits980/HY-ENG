#!/usr/bin/env python3
"""P2 2-1 — FAST 밖 audit 시험 61개를 지금 코드에서 다시 돌려 ⓐⓑⓒ 가르기 준비 (저장소 안 고침 · 시험 출력은 tools/tests/out/ · 표는 이 폴더)
   python3 rerun753.py [--workers 2] [이름 …]
   판정: rc0 + OK 줄 + BAD 없음 = ⓐ후보 · rc1 + BAD = ⓑ/ⓒ 후보 · rc2·timeout·Traceback·BAD 없는 rc1 = 「시험 준비 실패」→ 혼자 다시 → 그래도면 시험 손보기
   ⓒ 는 사람이 가름(아래 PAD 표시 + Kid.shared() 길 · 학원 패드(acPad) 에서는 Kid.shared()=false index.html:23424)"""
import os, sys, re, json, time, subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
HERE = os.path.dirname(os.path.abspath(__file__))
T = os.path.abspath(os.path.join(HERE, "..", "tests"))
PLAN = os.path.abspath(os.path.join(HERE, "..", "plan753", "helpers", "P2"))
L = json.load(open(os.path.join(PLAN, "audit_lists.json")))["out"]
PAD = {"audit_a_pad_resume_noask","audit_a_gram_pad_stars","audit_b_gram_pad_key","audit_b_pad_idle_reward","audit_b_dex_seed_pad_rank",
       "audit_b_pad_noname_boss","audit_b_dex_gift_double","audit_b_title_daily_pad","audit_b_owner_pad_rank_me","audit_c_pad_use_time",
       "audit_c_pad_other_shared","audit_b_cup_pair_per_dev","audit_c_guest_nick_bind"}
TAB = {"audit_a_study_two_tab","audit_b_twotab_study_overwrite","audit_b_fbq_two_tabs_inc","audit_b_town_friquiz_twotab"}   # v751 탭 덮개(HY_TAB_LOCK) 켜고 다시
def one(n):
    t0 = time.time()
    try:
        p = subprocess.run([sys.executable, n + ".py"], cwd=T, capture_output=True, text=True, timeout=600)
        out, rc = p.stdout + p.stderr, p.returncode
    except subprocess.TimeoutExpired as e:
        out, rc = (e.stdout or "") if isinstance(e.stdout, str) else "", "timeout"
    open(os.path.join(T, "out", n + ".rerun753.log"), "w").write(out)
    bad = [l.strip()[:300] for l in out.splitlines() if re.match(r"\s*BAD\b(?!:\s*0\s*$)", l)]
    ok = [l.strip()[:160] for l in out.splitlines() if l.startswith("OK")]
    tb = "Traceback" in out
    k = "a?" if rc == 0 and not bad and not tb else ("b?" if rc == 1 and bad and not tb else "prep?")
    if k != "a?" and n in PAD: k += "+pad"
    if n in TAB: k += "+tablock"
    return {"name": n, "rc": rc, "secs": round(time.time() - t0), "k": k, "bad": bad[:4], "ok": len(ok), "tb": tb}
if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    w = int(sys.argv[sys.argv.index("--workers") + 1]) if "--workers" in sys.argv else 1
    names = [a for a in args if not a.isdigit()] or L
    R = []
    with ThreadPoolExecutor(max_workers=w) as ex:
        for f in as_completed([ex.submit(one, n) for n in names]):
            r = f.result(); R.append(r); print("%-34s %-14s rc=%s %3ds %s" % (r["name"], r["k"], r["rc"], r["secs"], (r["bad"][:1] or [""])[0][:120]), flush=True)
    json.dump(sorted(R, key=lambda x: x["name"]), open(os.path.join(PLAN, "rerun753.json"), "w"), ensure_ascii=False, indent=1)
    print("합계", len(R), "· ⓐ후보", sum(r["k"].startswith("a?") for r in R), "· ⓑ/ⓒ후보", sum(r["k"].startswith("b?") for r in R), "· 준비 실패", sum(r["k"].startswith("prep?") for r in R), "· 걸린 시간(합)", sum(r["secs"] for r in R), "초")
