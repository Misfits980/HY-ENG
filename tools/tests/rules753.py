"""(v753) 7-1a Firebase 규칙 판정기 시험 묶음 — rules753 (노드만 · 브라우저 없음 · 2초쯤)
   ① node gs_rules753.js   : 진짜 server/firebase-rules.json(단계 A)·단계 B 를 규칙 판정기(fbrules.js)로 따짐
                             지금 칸 그대로(kacct rev+1 · kchat a/r/rep/on · hy vc · lot2 · build · gift · acon …) + v753 새 칸(계획 초안)
   ② node gs_fakesrv753.js : 가짜 서버(fake_acct_srv.js)가 판정기로 허락/거부 · PATCH 합치기 · .sv · 쿼리 · 503 · ETag · FAKE_RULES=old/warn
   ③ (v754 P4-A) node gs_kchat754.js : /kchat 새 칸 표(둘이 방 · 편지 · 쉬기 · 3초 · 선생님 t_) · 거르기 정규식 = chat.js clean() 거짓 막힘 0
   ④ (v754 P4-A) node gs_chat753.js  : Code.gs 채팅 서버(chatCfg · chatMute · chatRep · chatGet d/m · chatArc 새 글만 · 선생님 chatTok/Grant/Redeem/Renew/Revoke)
   진짜 Firebase·시트·Apps Script 에는 안 감 (127.0.0.1 만). 두 노드 시험의 OK/BAD 줄을 그대로 찍고 끝에 ALL OK 또는 BAD 수."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
bad = 0
for f in ("gs_rules753.js", "gs_fakesrv753.js", "gs_kchat754.js", "gs_chat753.js"):
    print("== " + f, flush=True)
    try:
        p = subprocess.run(["node", os.path.join(HERE, f)], cwd=HERE, capture_output=True, text=True, timeout=120)
        out, code = p.stdout + p.stderr, p.returncode
    except subprocess.TimeoutExpired:
        out, code = "", "timeout"
    print(out.rstrip(), flush=True)
    last = [ln for ln in out.splitlines() if ln.strip()][-1:] or [""]
    if code != 0 or not last[0].startswith("ALL OK"):
        print("BAD %s 실패 (종료 코드 %s · 끝 줄 %s)" % (f, code, last[0][:80]), flush=True); bad += 1
print("ALL OK" if not bad else "BAD %d" % bad)
sys.exit(1 if bad else 0)
