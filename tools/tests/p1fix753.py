"""(v753 P1 고침) 노드만 · 브라우저 없음 · 1초쯤 — node gs_p1fix753.js 를 돌려 OK/BAD 줄을 그대로 찍음
   ① 🪙 「코인」 조치 줄(actAdd · 아이 기기 조치 목록 · 모르는 조치 거부)
   ② 기기는 /hy/acon 에 못 씀(진짜 규칙 = 401) ③ 🏫 「모두 종료」 · 🙋 게스트 = 시트 서버 acctAcon(선생님 열쇠) ④ acctOn = on · at 칸만(게스트 · 패드 채팅 · 모두 종료 시각 그대로)
   진짜 Firebase·시트·Apps Script 에는 안 감 (가짜 시트 + 127.0.0.1 가짜 서버). 끝에 ALL OK 또는 BAD 수."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
try:
    p = subprocess.run(["node", os.path.join(HERE, "gs_p1fix753.js")], cwd=HERE, capture_output=True, text=True, timeout=120)
    out, code = p.stdout + p.stderr, p.returncode
except subprocess.TimeoutExpired:
    out, code = "", "timeout"
print(out.rstrip(), flush=True)
last = [ln for ln in out.splitlines() if ln.strip()][-1:] or [""]
ok = code == 0 and last[0].startswith("ALL OK")
if not ok: print("BAD gs_p1fix753.js 실패 (종료 코드 %s · 끝 줄 %s)" % (code, last[0][:80]))
print("ALL OK" if ok else "BAD 1")
sys.exit(0 if ok else 1)
