export const meta = {
  name: 'hy-big753-p3',
  description: 'HY ENG big753 P3 움직임 — 두 줄(친구 위치·구역·발판 ∥ 키보드·조이스틱·문·아레나 봇) → 줄마다 검토 → 합치기 → 전후 재기·FAST',
  phases: [
    { title: 'Lanes', detail: 'A: S1 잴 도구 → S2+S3 친구 위치·구역 → S7가 발판·mgnet714 ∥ B: S4 키보드·실제 빠르기 → S5 조이스틱·카메라 → S6 문 봇 → S7나 아레나 봇' },
    { title: 'Review', detail: '줄마다 검토(고칠 것은 그 줄에서 고침)' },
    { title: 'Merge', detail: '두 줄 합치기(충돌 정리)' },
    { title: 'Measure', detail: 'S8 전후 재기 · FAST 넣기 · FAST 전체' },
  ],
}

const R = '/home/user/HY-ENG'
const S = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad'
const LOCK = S + '/b753/3d.lock'
const RES = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['done', 'partial', 'blocked'] },
    summary: { type: 'string' },
    commits: { type: 'array', items: { type: 'string' } },
    tests: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, result: { type: 'string' }, note: { type: 'string' } }, required: ['name', 'result'] } },
    numbers: { type: 'string' },
    left: { type: 'string' },
    next_notes: { type: 'string' },
    user_questions: { type: 'array', items: { type: 'string' } },
    hours: { type: 'number' },
  },
  required: ['status', 'summary', 'commits', 'tests', 'left', 'next_notes'],
}
const REV = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: { sev: { type: 'string', enum: ['high', 'mid', 'low'] }, what: { type: 'string' }, where: { type: 'string' }, commit: { type: 'string' }, fixed: { type: 'boolean' } }, required: ['sev', 'what', 'where', 'fixed'] } },
    tests: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, result: { type: 'string' } }, required: ['name', 'result'] } },
    verdict: { type: 'string', enum: ['merge', 'merge-after-fix', 'hold'] },
    summary: { type: 'string' },
  },
  required: ['findings', 'tests', 'verdict', 'summary'],
}

const COMMON = (wt, br) => `You are working on the HY ENG kids' English game repo. Your git worktree is ${wt} on branch ${br} (made from big753 = main v752 + the finished P0 stage, commit 63e9e5d6). Work ONLY in that folder.
Read ${R}/tools/plan753/IMPL_BRIEF.md first and follow it (rules, commit message format with the two attribution lines, tests, report in easy Korean). Note: index.html is now ~1.5MB (P0 split it into css/hy.css and js/*.js) but still read it with grep/sed ranges. Most P3 code lives in proto/ (house.html, isle.js, isle-*.js, mg-*.js, town-fac.js, shop-in.js).
Stage spec: ${R}/tools/plan753/stages/P3.json — "now" (facts with file:line from v752; find by function name, lines moved), "steps" (your step by id), "measurements" (numbers measured in planning), "questions" (decisions), "rule_risks", "notes_for_lead". Planning scripts and their result JSON: ${R}/tools/plan753/helpers/P3/ (net_now.py, jump_now.py, sim_recv.py, calc_dl.py, bots_now.py, chatkey.py).

Hard rules (break one → stop, commit what is safe, return status "blocked" with the reason):
- No writes to real servers (Firebase, Google Sheets, Apps Script). Tests only with harness / fakefb / FAKE_ES (see tools/tests/mgnet714.py) and the dead proxy {"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}; service_workers="block" where possible. Never open the real site.
- Never print or store secret values. No real child names anywhere (tests, logs, screenshots, reports): only 토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울. Names already inside existing tests stay as they are; do not copy them into new files.
- Kid screens: no 「생일」, no luck/gacha, no new big gem rewards, no daily pop-up notice, no speech recognition, no new English inside arcade games (badges/labels in arcade context = emoji + Korean only).
- Safari 15: no :has(), color-mix(), structuredClone, lookbehind regex, Array.prototype.at, findLast, Object.hasOwn, requestIdleCallback, AbortSignal.timeout. e.code, PointerEvent, lostpointercapture, EventSource are fine.
- git: commit only on your branch. No push, no tags, no main, no other branches, no bare git stash. GAME_VER and sw.js VERSION stay v752.
- A big screen change not covered by an approved mockup → don't, return blocked. Taking more than 2x your step's est_hours → commit what works, return "partial".

Decisions (P3.json "questions" all use their defaults unless changed here):
- ⑪ zone paths ship in v753 (keep the ?vz=0 off switch). ⑯ 2 position sends/s while walking (drop to 1.5/s only if the S8 numbers need it). ⑰ sky tower (TWN) not changed. ⑱ door magnet: yes. ⑮ real-time walking: yes (rdt ≤ 0.25 s, collision checked in 0.05 s slices). ⑭ joystick two-step: light push = walk 60%, >70% push = run 100% with a yellow outer ring. ⑬ floating joystick on phone and pad, pad 152px, phone 128px.
- User mockup review: P3-joy = OK (approved image: ${S}/b753/mock/final/P3-joy.png).
- P3-mgfriend: the user wrote 「나쁘지않은데 게임방안으로 들어갔는데 저렇게 해야 하나」 (a friend who went inside the game room — should they really be shown standing at the door?). Lead decision for now: a friend whose act is "mg" is NOT drawn as a standing avatar. Instead show one small chip above the arcade door with 🎮 and the number of friends inside (e.g. 「🎮 2」 — no names, no English). Put all of this display in one function (e.g. vlMgMark()) so the look can change after the user picks from new mockups. Data side as the spec says: act "mg", keep for 10 minutes, receiving paused while I am in a game.
- P3-gridroom: the user wrote 「대기실 방도 너무 싼티 나고 이름표를 어떻게 해야 가볍게 보일까」. Do the MECHANICS only (separate start cells per slot, separate waiting-floor cells, tp teleport flag). Do NOT restyle the waiting room or the name tags now — new mockups are being drawn for the user to choose.

Machine: 4 CPUs shared with one other implementer (sibling worktree) and a mockup drawer. Every real-3D run (HY_REAL3D=1, swiftshader) and every move753 measurement must be wrapped as: flock ${LOCK} <command> — so only one 3D browser runs at a time across all agents. Read BAD lines in logs, not just exit codes. If a test fails, rerun it alone before calling it a failure; failures that happen only under load are "흔들림".
P0 notes that matter here:
- tools/swhash.py writes ?h=<8 hex> on tag-loaded files of index.html and a HASH block in sw.js. If you change any file that sw.js lists (CORE / OPTIONAL / LAZY — check whether your proto/*.js files are listed), run python3 tools/swhash.py and make python3 tools/swhash.py --check pass before each commit. P3 should add no new game files (NMOVE lives inside proto/house.html).
- Tests that intercept css/hy.css or other ?h= files need a trailing * in route globs; harness/slowsrv already strip queries. window.HY_NOWARM=1 stops the run.js warm-up in tests that must see "nothing fetched yet".
- Account tests: after login the app auto-saves at ~1.5 s; since server v33 a device's first login needs teacher approval (see tools/plan753/notes/0-T.md) — only relevant if you touch account flows.
Leave a short Korean note for your step at tools/plan753/notes/<step>.md (what changed, tests, numbers, what is left) and commit it.
Return the schema fields. hours = rough wall-clock hours you spent.`

const prev = (r, who) => r ? `\nWhat the previous step in your lane (${who}) reported — read it, especially next_notes:\n${JSON.stringify({ status: r.status, summary: r.summary, left: r.left, next_notes: r.next_notes, commits: r.commits }).slice(0, 6000)}\n` : `\nThe previous step in your lane (${who}) returned nothing (error/skip). Look at git log in your worktree to see what is there, then do your step.\n`

const A = R + '/.wt/p3a', B = R + '/.wt/p3b'

const S1 = `${COMMON(A, 'big753-p3a')}
YOUR STEP: S1 (P3-0) — the measuring tool tools/tests/move753.py. Read steps[S1] in P3.json. It is a number tool (like perf738 / mtperf), NOT a FAST test. Port the planning scripts in tools/plan753/helpers/P3/ (jump_now.py, net_now.py, calc_dl.py, bots_now.py) and the P0b friend/draw wrappers (tools/tests/mtperf.py --friends) into one tool with sections ①~⑤ and flags: --only <①..⑤ list>, --tag NAME, --out FILE (default tools/tests/out/move753_<tag>.json), --cmp A.json B.json (prints a before/after table with % change), --root DIR (serve the game from another checkout, so S8 can measure the untouched baseline at ${R}/.wt/base753 and the merged result back-to-back on the same machine).
The tool must work both on today's code and after S2/S3 (new send rule, NMOVE receive, zone paths) and S4 (rdt) — write it against stable globals (VLN, vlApply, NET, HOUSE, TOON, MG) and detect new hooks if present (e.g. NET.putQ, window.NMOVE, vlZone) without requiring them. For ① it should be able to drive the friend with "old send rule" and "new send rule" (sender side is simulated inside the page as in jump_now.py).
Then run the baseline NOW on your unchanged worktree (code = big753): all sections, 60 fps and the 8 fps busy-wait emulation, normal CPU and CPU x4 where the spec says. Wrap runs in flock. Save the JSON to tools/plan753/notes/P3/move753_base.json (commit it — out/ is git-ignored) and write the numbers into tools/plan753/notes/S1.md next to the planning numbers in P3.json "measurements" (say where they differ and why). Do not change game code. est_hours 2.5.`

const S23 = (p) => `${COMMON(A, 'big753-p3a')}${prev(p, 'S1 move753 tool')}
YOUR STEPS: S2 then S3 (P3-1 ① friend positions send/receive, then ② zones) — read steps[S2] and steps[S3] in P3.json, and "now", "measurements" (sim_recv dr2 design), "rule_risks".
Ownership to avoid merge pain: the other lane (S4) owns loopBody's dt/rdt change and updCam in proto/house.html. Your vlSend must use its own wall clock (performance.now) and must not depend on loopBody's dt; touch loopBody only if you truly must (then keep it to one small line and say so in next_notes).
S2: (a) vlSend wall-clock rules (0.5 s walking, start/stop immediately, >30° turn after 0.2 s, 10 s standing, p gets [vx, vz, tp] appended, tp bumps on >2.5 m jumps), NET.putQ (?print=silent, no body, no r.json()) — (b) NMOVE receive helper inside house.html (drop older p[4], forward-predict with sent velocity ≤0.35 s, close the gap over 0.25 s at ≤2.5 m/s per frame extra, snap on tp change or >8 m, walk anim from speed, hide after 25 s) — (c) poll: no overlapping requests, per-kid drop of older p[4] — (d) arcade: MG.enter → HOUSE.vlPause(true) writes act "mg" once and closes the stream; MG.exit reopens; "mg" friends kept 10 min and shown via vlMgMark() as decided above (chip over the arcade door, not a standing avatar) — (e) freeze-tag untouched in S2.
S3 (only for the new island v5): zone table NZ in proto/isle-map5.js (10 zones, borders over sea/bridges, start from calc_dl.py ZC), path /hy/day/i5<date>z<zone>/<code> with integer p (8 ints), write to the neighbour zone too within 15 cells of a border, receive only my zone, switch zone after 6 cells inside (PUT new, DELETE old unless overlapping, reopen stream, friends continue smoothly), DELETE written zones on pagehide, freeze-tag reads through vlP(d) and still works, ?vz=0 = old single path, old village (vl) and old island (il) unchanged, vlCount = nearby friends.
New test tools/tests/net753.py ①~⑩ exactly as the spec lists (FAKE_ES and 2-second poll both), with the targets in the spec (⑥: 60 fps max ≤0.15 m · p95 ≤0.06 m · mean lag ≤0.6 m). Extend/rerun: town473, isle528 ④⑦, chat748, qa561, lite714, guest695, mgnet714 ③④ (vlPause on arcade enter). Add net753 to run_all.py FAST (heavy list if it uses real 3D).
Run move753 ① and ④ (flock) on your result and compare to tools/plan753/notes/P3/move753_base.json with --cmp; put the table in your note. Note for P7 (write it in next_notes and in your note): new path /hy/day/i5<date>z<zone>/<code>, key = device code, freeze-tag writes /z and /t into other kids' slots (so "own slot only" rules would break it). est_hours 9.5 (S2 5 + S3 4.5).`

const S7a = (p) => `${COMMON(A, 'big753-p3a')}${prev(p, 'S2+S3 friend positions + zones')}

RESUME NOTE: this step was interrupted by a container restart. The worktree already has UNCOMMITTED changes from the previous attempt at THIS SAME step (see git status / git diff, and any new untracked test files). Read them first, keep what is sound, and finish the step from there. Do not throw them away with git checkout/reset/clean unless you have checked they are wrong (and say so). Background test runs from before the restart are gone — rerun what you need.

YOUR STEP: S7 part (가) — 발판(grid) game co-op mechanics + the mgnet714 ④ metric. Read steps[S7] (a) and (b) in P3.json. Files: proto/mg-grid.js, tools/tests/mgnet714.py. The other lane does part (나) = arena bot (proto/mg-arena.js) and the MG.track clear helper in proto/mg-core.js — do NOT edit mg-arena.js; avoid mg-core.js unless unavoidable (then minimal, and say so).
(a) mgnet714 ④: replace "max per-frame move < 0.35 m" with the frame-rate-independent "jump distance" = B's per-frame move of A minus A's true move (3·sin formula, by sent time); record rAF intervals too. Choose the threshold from S1's baseline numbers (tools/plan753/notes/P3/move753_base.json, section ⑤) — about ≤0.12 m expected; explain the choice.
(b) grid: tp in meNode, bumped on stage change, waiting floor, and re-entry after spectating; receiver clears its track and snaps when tp changes; start cell = a different green cell per slotOf (2 cells apart); waiting floor = a different cell per slot. Mechanics only — no restyling of the lobby or name tags (decision above).
New test tools/tests/mgmove753.py parts ③④ (co-op stage change: friend slide 0 and start cells don't overlap; 3 people on the waiting floor stand on different cells). Leave ①② (bot metrics, difficulty) for the other lane — create the file with ③④ and a clear place for ①②, and say so in next_notes, because lane B will add ①② in its own branch and the merge step will join them. Rerun: mgnet714, grid594, grid595, grid736, mg715~mg718. est_hours 2.5.`

const S4 = `${COMMON(B, 'big753-p3b')}
YOUR STEP: S4 (P3-2 ①) — keyboard and real-time walking speed. Read steps[S4] in P3.json plus "now" and "measurements" (키보드, 💬 글 칸). Files: proto/isle.js (ui keydown/keyup, tick, q/e camera keys), proto/house.html (loopBody, updCam).
You own loopBody's dt/rdt change and updCam (the other lane changes vlSend/vlTick/NET in house.html with its own clock — avoid those functions).
(a) keys by e.code (KeyW/A/S/D, Arrow*), skip while typing in input/textarea/contenteditable or while a sheet/dialog is open (sheetOpen()/dlg), don't block Space in text fields, q/e by e.code, release all keys and the stick on blur / visibilitychange / pagehide, lostpointercapture = finger up. (b) loopBody passes rdt = min(0.25, frame gap) separately; joystick/key walking uses rdt in 0.05 s slices for collision (no wall clipping); camera follow (updCam) uses real time; fishing/drawing/other places unchanged.
New test tools/tests/joy753.py ①~④ as the spec lists (Korean IME key 'ㅈ' with code KeyW walks ≥2 m in 0.7 s; blur stops; typing "wwww dddd" in the 💬 box keeps the text with the space and I don't move; 6 fps emulation walks ≥3 m in 1 s with 0 wall-cell clipping). Leave room for ⑤~⑧ (next step). Rerun isle521 ④ and joy378 (index runner joystick must be untouched). Add joy753 to FAST (heavy list if real 3D). Run move753 ②③ if the tool already exists in your branch — it won't (lane A builds it); instead write down your own before/after numbers for ① walking distance in 1 s at 6 fps and ② key → first moved frame. est_hours 2.5.`

const S5 = (p) => `${COMMON(B, 'big753-p3b')}${prev(p, 'S4 keyboard + real-time walking')}
YOUR STEP: S5 (P3-2 ②) — joystick size/position + camera on release and when hidden. Read steps[S5] in P3.json and the mockup spec mockups[P3-joy]; the user APPROVED the mockup ${S}/b753/mock/final/P3-joy.png — look at it with Read and match it (size, floating base where the thumb lands, faint 👆 「여기 아무 데나 눌러 걸어요」 zone shown only the first 3 times, yellow outer ring + small 🏃 when running, phone zone only down to below the 💬 button, jump/💬/🔧 buttons unchanged and not overlapped).
(a) phone 128 px, pad (short side ≥700) 152 px; floating base anywhere in the lower-left zone (pad: 40% width × 35% height; phone: 45% × 30%, stopping below 💬), excluding 💬 / 🔧 / jump buttons; two-step push per decision ⑭. (b) on release the camera catches up fast for 0.3 s (k = dt×10, real time from S4). (c) if HGHOST stays on >0.4 s lift the camera a little (pitch +0.12 over 0.5 s), undo when clear; don't pull the camera in like the tower does.
Extend tools/tests/joy753.py with ⑤~⑧ (sizes 152/128; floating base appears where pressed and the 💬 button does not start the stick; camera stops ≤0.5 s after release at 60 fps; behind the forest the camera lifts within 0.6 s and silhouette time drops; 8 screen sizes 360×640 … 1366 screenshots with no overlapping buttons — check them yourself with Read). Rerun isle521 ④, lite714, tour738 (island screens). Save before/after screenshots of phone 390×844 and pad 820×1180 to tools/plan753/notes/P3/ (small PNGs, ≤300 KB each) for the user report. est_hours 3.5.`

const S6 = (p) => `${COMMON(B, 'big753-p3b')}${prev(p, 'S5 joystick + camera')}

RESUME NOTE: this step was interrupted by a container restart. The worktree already has UNCOMMITTED changes from the previous attempt at THIS SAME step (see git status / git diff, and any new untracked test files). Read them first, keep what is sound, and finish the step from there. Do not throw them away with git checkout/reset/clean unless you have checked they are wrong (and say so). Background test runs from before the restart are gone — rerun what you need.

YOUR STEP: S6 (P3-2 ③) — door stuck / blocked paths: the "door bot". Read steps[S6] in P3.json and the "now" fact about walkable cells and doors. Files: proto/isle.js (walkmap, ensureDoors, stuckDoors, tick), proto/shop-in.js (doorAt), proto/town-fac.js, proto/isle-vil.js, proto/mg-core.js (DOOR, read-only unless a door spot itself must move — then minimal, and say so: the other lane edits mg-core.js MG.enter/exit and track).
(a) door bot over every door on the island (kid houses lots.door, shop doorAt, facilities TFAC.SP[k].door, NPC houses n.door, arcade MG.DOOR, tower / mine / farm bridge SPOTs): path to the plaza (reachFrom), ≥3 of 8 neighbour directions walkable at the exit cell, pushing the stick 8 ways for 0.6 s each moves >0.5 m. (b) blocked doors get a path carved toward the road like ensureDoors (now for all doors); doorAt prefers an unblocked cell with open surroundings. Carving may cross decorations — check with screenshots and list any in your note. (c) door magnet (decision ⑱): within 1.3 m and pushing within ±50° of the door, gently pull toward the door centre line; at corners where both axes block, try the direction rotated ±45°.
New test tools/tests/door753.py ①~⑤ as the spec lists (including the full 48-lot island like isle528 ③). If some door cannot be fixed (no room to carve), list it in a table in your note instead of hiding it. Rerun isle528 ③, isle521 ③④, mg715. Add door753 to FAST (heavy list if real 3D). est_hours 3.5.`

const S7b = (p) => `${COMMON(B, 'big753-p3b')}${prev(p, 'S6 door bot')}

RESUME NOTE: the previous attempt at THIS SAME step was cut off by a usage limit. The worktree already has UNCOMMITTED changes from it (proto/mg-arena.js, proto/mg-core.js, new tools/tests/mgmove753.py — see git status / git diff). Read them first, keep what is sound, and finish the step from there. Do not throw them away with git checkout/reset/clean unless you have checked they are wrong (and say so).

YOUR STEP: S7 part (나) — the water-gun arena bot + host-change track clear. Read steps[S7] (c) and (d) in P3.json and measurements (아레나 봇 움직임 지표). Files: proto/mg-arena.js (botThink, botTick, netApply, netVis), proto/mg-core.js (a small helper to clear a track — keep it tiny; the other lane edits MG.enter/exit in mg-core.js). Do NOT edit proto/mg-grid.js or tools/tests/mgnet714.py (the other lane owns them).
(c) bot: wanted direction eases over 0.15 s; strafe flip every 1.2–2.5 s blended over 0.3 s; jump only when blocked / a ledge ahead / dodging (no random jumps); turn 0.8 m before path corners; head follows the run direction with 0.2 s lag. (d) when the host changes, clear the bot tracks.
New test: create tools/tests/mgmove753.py with parts ①② only (lane A creates the same file with ③④ in its branch; write yours so the merge can join them cleanly — keep ①② in clearly separated functions and say so in next_notes). ① flips ≤6/min (now 12–16), jumps ≤7/min (now 14–18), run-direction change ≤75°/s (now 114–125), 1 s stalls ≤1/min, arena731 ③ still 0 bots stuck >4 s. ② difficulty unchanged: hits on a standing me and fixed-aim hit rate on bots within ±20% of before (measure "before" on ${R}/.wt/base753 — read-only, do not commit there). Rerun arena730, arena731, arena750, mg715~mg718. est_hours 2.25.`

const REVIEW = (wt, br, lane, res) => `${COMMON(wt, br)}
YOUR JOB: review lane ${lane} of P3 — the commits on ${br} since big753 (git log --oneline 63e9e5d6..${br}; git diff 63e9e5d6..${br}). You are a different pair of eyes than the implementers. Read the spec steps in P3.json for this lane and check the code against them and against the hard rules (Safari 15 syntax in every changed line incl. CSS, no English in arcade labels, no real names in new tests, no server writes, ?h=/swhash --check, GAME_VER unchanged).
Look hardest for: behaviour that breaks old v752 devices on the same island (old receivers read only p[0..4]); timing bugs (wall clock vs frame dt, pause/resume, tab hidden); leaks (EventSource not closed/reopened, timers); collision clipping with rdt; joystick stealing touches from 💬/🔧/jump/name tags/camera drag; tests that pass for the wrong reason (weak thresholds, try/except swallowing, skipped checks). Rerun the lane's new tests and the most relevant existing ones yourself (3D runs under flock ${LOCK}); mutation-check at least one key assertion (break the code on purpose, see the test fail, restore).
Fix real problems yourself in ${wt} with small commits (same commit format). Do not redesign. Leave notes at tools/plan753/notes/P3-review-${lane}.md and commit it.
The implementers reported:
${JSON.stringify(res.map(r => r && { status: r.status, summary: r.summary, tests: r.tests, left: r.left, next_notes: r.next_notes })).slice(0, 14000)}`

phase('Lanes')
const [laneA, laneB] = await parallel([
  async () => {
    const s1 = await agent(S1, { label: 'A:S1 move753', phase: 'Lanes', schema: RES, model: 'sonnet' })
    const s23 = await agent(S23(s1), { label: 'A:S2+S3 친구 위치·구역', phase: 'Lanes', schema: RES })
    const s7a = await agent(S7a(s23), { label: 'A:S7가 발판·mgnet714', phase: 'Lanes', schema: RES })
    const rv = await agent(REVIEW(A, 'big753-p3a', 'A', [s1, s23, s7a]), { label: 'review:A', phase: 'Review', schema: REV })
    return { s1, s23, s7a, rv }
  },
  async () => {
    const s4 = await agent(S4, { label: 'B:S4 키보드·실제 빠르기', phase: 'Lanes', schema: RES })
    const s5 = await agent(S5(s4), { label: 'B:S5 조이스틱·카메라', phase: 'Lanes', schema: RES })
    const s6 = await agent(S6(s5), { label: 'B:S6 문 봇', phase: 'Lanes', schema: RES })
    const s7b = await agent(S7b(s6), { label: 'B:S7나 아레나 봇', phase: 'Lanes', schema: RES })
    const rv = await agent(REVIEW(B, 'big753-p3b', 'B', [s4, s5, s6, s7b]), { label: 'review:B', phase: 'Review', schema: REV })
    return { s4, s5, s6, s7b, rv }
  },
])

const blocked = [laneA, laneB].filter(Boolean).flatMap(l => Object.entries(l)).filter(([k, v]) => v && v.status === 'blocked').map(([k]) => k)
log(`줄 끝. 막힌 단계: ${blocked.length ? blocked.join(', ') : '없음'}`)

phase('Merge')
const mg = await agent(`You are working on the HY ENG kids' English game repo at ${R} (main checkout, branch big753 at 63e9e5d6). Read ${R}/tools/plan753/IMPL_BRIEF.md and follow its rules (no push, no tags, no bare git stash, commit format with the two attribution lines, Korean notes).
YOUR JOB: merge the two P3 lanes into big753: first big753-p3a, then big753-p3b, each with git merge --no-ff (worktrees ${A} and ${B} hold those branches — do not change them). Expected overlaps: proto/house.html (lane A: vlSend/vlTick/NET/NMOVE/vlNetStart/vlPause; lane B: loopBody rdt, updCam, HGHOST camera lift), proto/mg-core.js (A: MG.enter/exit vlPause; B: track clear helper), tools/tests/mgmove753.py (A has ③④, B has ①② — join them into one file that runs all four), tools/tests/run_all.py FAST/heavy lists (keep both), sw.js HASH block (never hand-merge: take either side, then run python3 tools/swhash.py and check --check). house.html lines are very long: resolve conflicts with a script or careful exact edits, keep BOTH sides' intent, and read the lane notes tools/plan753/notes/S2.md … S7*.md and the review notes first.
After the merges: python3 tools/swhash.py --check, python3 tools/modcheck.py, node --check on changed js, then run the P3 tests one at a time with real-3D runs under flock ${LOCK}: net753, joy753, door753, mgmove753 (all four parts), mgnet714, isle521, isle528, town473, lite714, chat748, grid594, grid595, grid736, arena730, arena731, mg715~mg718, joy378, qa561, guest695. Fix merge mistakes only (commit them as "P3-M ..."); if a test fails for a reason that is not a merge mistake, rerun alone, then report it instead of redesigning. Write tools/plan753/notes/P3-M.md and commit. No push.
Lane results (for context):
${JSON.stringify({ A: laneA && { s1: laneA.s1 && laneA.s1.next_notes, s23: laneA.s23 && laneA.s23.next_notes, s7a: laneA.s7a && laneA.s7a.next_notes, rv: laneA.rv && laneA.rv.summary }, B: laneB && { s4: laneB.s4 && laneB.s4.next_notes, s5: laneB.s5 && laneB.s5.next_notes, s6: laneB.s6 && laneB.s6.next_notes, s7b: laneB.s7b && laneB.s7b.next_notes, rv: laneB.rv && laneB.rv.summary } }).slice(0, 16000)}`, { label: 'merge', phase: 'Merge', schema: RES })

phase('Measure')
const s8 = await agent(`You are working on the HY ENG kids' English game repo at ${R} (main checkout, branch big753, now holding both merged P3 lanes). Read ${R}/tools/plan753/IMPL_BRIEF.md and follow its rules (no push; commit format; Korean notes; dead proxy; no real names).
YOUR STEP: S8 (P3-4) — final measuring and FAST. Read steps[S8] in ${R}/tools/plan753/stages/P3.json.
1) Measure before/after with tools/tests/move753.py on the same machine, back-to-back, same settings: "before" = --root ${R}/.wt/base753 (untouched big753 63e9e5d6, read-only), "after" = the merged checkout. All sections (friend jump/lag at 60 and 8 fps, input→screen ms, old-iPad emulation fps with 10 friends and 1 s walking distance at 6 fps, 1-hour download for 15 and 30 kids (gathered in one zone and spread out), arena bot metrics, arena jump distance). Run every measurement under flock ${LOCK}. Compare also with tools/plan753/notes/P3/move753_base.json (S1's baseline). Note machine load (uptime) with each run; fps is for before/after comparison only (swiftshader).
2) Make sure net753, joy753, door753, mgmove753 are in run_all.py FAST (real-3D ones also in the heavy list) — exactly once each.
3) Full FAST: HY_WORKERS=3 python3 tools/tests/run_all.py. A background command stops at 2 hours and the full run takes ~2h15m, so split it into two runs (e.g. by list slices or run_all options — check what it supports) or otherwise make sure every test runs once. Every failure: rerun alone; list it as 흔들림 if it passes alone; compare real failures with ${R}/.wt/base753 (same test on the base) to tell new vs old. Fix only test-list or obvious merge leftovers; report anything else.
4) Write tools/plan753/notes/P3-8.md: a before/after table in easy Korean (친구가 튀는 거리 · 늦음 · 손→화면 · 옛 아이패드 흉내 · 1초 걷기 · 1시간 다운로드 15/30명 · 봇 지표 · 아레나 튄 거리), FAST result, 흔들림 list, what was not seen (real Firebase zone paths, real iPad). Commit it. No push.
Merge step said:
${JSON.stringify(mg && { status: mg.status, summary: mg.summary, tests: mg.tests, left: mg.left, next_notes: mg.next_notes }).slice(0, 8000)}`, { label: 'S8 재기·FAST', phase: 'Measure', schema: RES, model: 'sonnet' })

return { laneA, laneB, merge: mg, s8 }
