"""(v360) 서비스워커가 학원 서버(Firebase) 읽기·실시간 연결을 저장해 두고 옛 값을 돌려주던 큰 버그
  sw.js 를 node 에서 가짜 self·caches 로 돌려 fetch 처리를 확인:
  Firebase GET · 실시간(text/event-stream) · 다른 사이트 = 손대지 않음 / 게임 그림·스크립트·CDN = 저장해 둔 것 먼저 (예전 그대로)
  (v753) 🪞 미러 받기 경주(pull) — 가짜 깃허브·가짜 미러(fetch)로:
  깃허브가 먼저 다 받으면 미러 0번 · 깃허브가 실패하면 바로 미러 · 깃허브 몸이 느리면 2.5초(시험은 짧게) 뒤 미러가 이기고 깃허브는 끊음 ·
  미러 지문이 틀리면 안 씀 · 404/403 뒤 미러 꺼짐 · HASH_FOR≠VERSION·안 올리는 폴더(audio/)는 미러 안 씀 · firstOk · 형식(ctype) ·
  설치: 하나라도 못 받으면 실패 + 받은 것은 다음 설치 때 다시 씀 · 느린 index 는 미러로 · 저장본 없는 화면·스크립트도 미러"""
import subprocess, os, json, sys, re
HERE = os.path.dirname(os.path.abspath(__file__)); SW = os.path.join(HERE, "..", "..", "sw.js")
JS = r"""
const fs=require('fs'); const src=fs.readFileSync(process.argv[1],'utf8'); const H={};
const self={ location:new URL('https://misfits980.github.io/HY-ENG/sw.js'), addEventListener:(t,f)=>{ H[t]=f; }, skipWaiting(){}, clients:{claim(){}} };
const caches={ match:async()=>undefined, open:async()=>({put(){}, addAll:async()=>{}, add:async()=>{}}), keys:async()=>[], delete:async()=>true };
const fetch=async()=>({ok:true, clone(){ return this; }});
new Function('self','caches','fetch', src)(self, caches, fetch);
const out={};
const T=[['fb','https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app/hy/hw/cur.json',{}],
         ['fbus','https://hy-eng-raid-default-rtdb.firebaseio.com/hy/roster.json',{}],
         ['es','https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app/battle/7114.json',{accept:'text/event-stream'}],
         ['sheet','https://script.google.com/macros/s/x/exec',{}],
         ['other','https://example.com/a.json',{}],
         ['art','https://misfits980.github.io/HY-ENG/assets/chars/run-hero.webp',{}],
         ['js','https://misfits980.github.io/HY-ENG/three.min.js',{}],
         ['cdn','https://cdnjs.cloudflare.com/ajax/libs/x/1.0/x.min.js',{}]];
for(const [k,u,h] of T){ let used=false; const req={url:u, method:'GET', mode:'cors', headers:{get:n=>h[n.toLowerCase()]||null}};
  try{ H.fetch({request:req, respondWith(){ used=true; }, waitUntil(){}}); }catch(e){ out[k]='ERR '+e.message; continue; } out[k]=used; }
console.log(JSON.stringify(out));
"""
r = subprocess.run(["node", "-e", JS, SW], capture_output=True, text=True)
print(r.stdout.strip(), r.stderr.strip()[:300])
bad = []
try:
    o = json.loads(r.stdout.strip().splitlines()[-1])
except Exception:
    o = {}; bad.append("node 실행 실패")
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)
ok(o.get("fb") is False and o.get("fbus") is False, f"Firebase 읽기는 서비스워커가 손대지 않음 {o.get('fb')} {o.get('fbus')}")
ok(o.get("es") is False, f"실시간 연결(event-stream)도 손대지 않음 {o.get('es')}")
ok(o.get("sheet") is False and o.get("other") is False, "구글 시트·다른 사이트도 손대지 않음")
ok(o.get("art") is True and o.get("js") is True and o.get("cdn") is True, f"게임 그림·스크립트·CDN 은 예전처럼 저장 {o.get('art')} {o.get('js')} {o.get('cdn')}")

# ── (v753) 🪞 미러 받기 경주 ──
JS2 = r"""
const fs=require('fs'), nc=require('crypto'); const src=fs.readFileSync(process.argv[1],'utf8');
const P='https://misfits980.github.io/HY-ENG/', MIR='https://mirror.test/gh/x/y@';
const enc=s=>new TextEncoder().encode(s), sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BODY={}; ['index.html','guard.js','audio/list.json','data/gcard.json'].forEach(k=>BODY[k]=enc('<!--'+k+'-->'+'x'.repeat(5000)));
const HS={}; for(const k in BODY) HS[k]=nc.createHash('sha256').update(BODY[k]).digest('hex').slice(0,16);
let CFG={gh:{},mir:{}}, LOG=[], ABORT=[];
function fake(req, opt){
  const u=typeof req==='string'?req:req.url, sig=(opt&&opt.signal)||(req&&req.signal), isM=u.indexOf(MIR)===0;
  const k=isM? u.slice(u.indexOf('/',MIR.length)+1) : (new URL(u).pathname.replace('/HY-ENG/','')||'index.html');
  LOG.push((isM?'M ':'G ')+k);
  const c=isM?CFG.mir:CFG.gh, f=Object.assign({}, c, (c.files||{})[k]||{});
  return new Promise((res,rej)=>{
    let done=false;
    const ab=()=>{ ABORT.push((isM?'M ':'G ')+k); if(!done){ done=true; rej(new Error('AbortError')); } };
    if(sig){ if(sig.aborted) return ab(); sig.addEventListener('abort', ab); }
    setTimeout(()=>{
      if(done) return; done=true;
      if(f.fail) return rej(new TypeError('net'));
      if(f.status) return res(new Response('x',{status:f.status}));
      let b=f.bad? enc('bad '+k) : (BODY[k] || (isM? null : enc('file:'+k)));
      if(!b) return res(new Response('nf',{status:404}));
      const body=new ReadableStream({start(ctl){ const t=setTimeout(()=>{ try{ ctl.enqueue(b); ctl.close(); }catch(e){} }, f.body||0);
        if(sig) sig.addEventListener('abort', ()=>{ clearTimeout(t); try{ ctl.error(new Error('AbortError')); }catch(e){} }); }});
      res(new Response(body,{status:200, headers:{'content-type': isM?'text/plain':'text/html'}}));
    }, f.hdr||0);
  });
}
function mkCaches(){
  const S=new Map(), key=u=>typeof u==='string'? new URL(u, P+'sw.js').href : u.url;
  const out=v=>v? new Response(v.b.slice(0),{status:200, headers:v.h}) : undefined;
  return { S,
    open: async n=>{ if(!S.has(n)) S.set(n,new Map()); const m=S.get(n); return {
      put: async (k,r)=>{ const b=await r.arrayBuffer(); m.set(key(k),{b, h:[...r.headers]}); },
      match: async k=>out(m.get(key(k))), keys: async()=>[...m.keys()].map(url=>({url})),
      add: async u=>{ m.set(key(u),{b:new ArrayBuffer(1), h:[]}); }, addAll: async()=>{} }; },
    match: async k=>{ for(const m of S.values()){ const v=m.get(key(k)); if(v) return out(v); } }, keys: async()=>[...S.keys()], delete: async n=>S.delete(n) };
}
function load(over){
  over=over||{}; let s=src;
  const n0=s.length;
  s=s.replace(/const MIRROR = "[^"]*";/, 'const MIRROR = "'+MIR+'";').replace(/const HASH = \{.*\};/, 'const HASH = '+JSON.stringify(HS)+';');
  if(over.hashFor) s=s.replace(/const HASH_FOR = "[^"]*";/, 'const HASH_FOR = "'+over.hashFor+'";');
  s+='\n;self.__t={pull,fromMirror,mirrorOn,firstOk,sha16,ctype,same,dead:()=>mirrorDead,revive:()=>{mirrorDead=false;},TAG,VERSION};';
  const H={}, caches=over.caches||mkCaches();
  const self={ location:new URL(P+'sw.js'), addEventListener:(t,f)=>{ H[t]=f; }, skipWaiting(){}, clients:{claim(){}}, crypto:globalThis.crypto };
  new Function('self','caches','fetch', s)(self, caches, fake);
  return Object.assign(self.__t, {H, caches, patched: s.indexOf(MIR)>=0 && s.indexOf(HS['index.html'])>=0});
}
const from=r=>r? (r.headers.get('X-HY-From')||'gh') : null;
const txt=async r=>r? new TextDecoder().decode(await r.clone().arrayBuffer()) : null;
const nM=()=>LOG.filter(l=>l[0]==='M').length;
async function run(cfg, fn){ CFG=cfg; LOG=[]; ABORT=[]; const t0=Date.now(); const r=await fn(); return {r, ms:Date.now()-t0}; }
const out={};
(async()=>{
  const T=load(); out.patched=T.patched; out.tag=T.TAG; out.ver=T.VERSION;
  let x=await run({gh:{hdr:10,body:30},mir:{}}, ()=>T.pull(P+'index.html',300)); await sleep(450);
  out.A={from:from(x.r), mir:nM(), ok:(await txt(x.r))===new TextDecoder().decode(BODY['index.html'])};
  x=await run({gh:{fail:1},mir:{hdr:20}}, ()=>T.pull(P+'index.html',1000));
  out.B={from:from(x.r), ms:x.ms, ct:x.r&&x.r.headers.get('content-type'), ok:(await txt(x.r))===new TextDecoder().decode(BODY['index.html'])};
  x=await run({gh:{hdr:10,body:2000},mir:{hdr:20}}, ()=>T.pull(P+'guard.js',300)); await sleep(50);
  out.C={from:from(x.r), ms:x.ms, ab:ABORT.slice(), ct:x.r&&x.r.headers.get('content-type')};
  x=await run({gh:{hdr:10,body:700},mir:{bad:1}}, ()=>T.pull(P+'index.html',200));
  out.D={from:from(x.r), mir:nM(), dead:T.dead(), ok:(await txt(x.r))===new TextDecoder().decode(BODY['index.html'])};
  T.revive();
  x=await run({gh:{fail:1},mir:{status:404}}, ()=>T.pull(P+'index.html',200));
  out.E={r:from(x.r), dead:T.dead()};
  x=await run({gh:{fail:1},mir:{}}, ()=>T.pull(P+'guard.js',200));
  out.E2={r:from(x.r), mir:nM(), on:T.mirrorOn('guard.js')};
  T.revive();
  x=await run({gh:{fail:1},mir:{status:403}}, ()=>T.pull(P+'guard.js',200));
  out.E3={r:from(x.r), dead:T.dead()};
  T.revive();
  out.F={idx:T.mirrorOn('index.html'), audio:T.mirrorOn('audio/list.json'), none:T.mirrorOn('nothere.js')};
  x=await run({gh:{fail:1},mir:{}}, ()=>T.pull(P+'audio/list.json',100));
  out.F2={r:from(x.r), mir:nM()};
  const T2=load({hashFor:'hyeng-v1'});
  x=await run({gh:{fail:1},mir:{}}, ()=>T2.pull(P+'index.html',100));
  out.G={on:T2.mirrorOn('index.html'), r:from(x.r), mir:nM()};
  out.H=[await T.firstOk([null, Promise.reject(new Error('x')), sleep(30).then(()=>'v')]), await T.firstOk([null, Promise.reject(new Error('x'))]), await T.firstOk([])];
  out.I=[T.ctype('index.html'), T.ctype('guard.js'), T.ctype('data/a.json'), T.ctype('css/hy.css'), T.ctype('manifest.webmanifest')];
  // 설치: chat.js 가 깃허브에서 안 옴(지문 없음 → 미러도 없음) → 설치 실패 · 받은 것은 새 캐시에 남음
  const C1=mkCaches(), T3=load({caches:C1});
  CFG={gh:{files:{'chat.js':{fail:1}}},mir:{}}; LOG=[];
  let p1=null; T3.H.install({waitUntil(p){ p1=p; }}); let err=null; try{ await p1; }catch(e){ err=String(e&&e.message||e); }
  const v1=C1.S.get(T3.VERSION)||new Map(), ks=[...v1.keys()].map(u=>u.replace(P,''));
  out.J1={err, idx:ks.includes('index.html'), guard:ks.includes('guard.js'), chat:ks.includes('chat.js'), root:ks.includes('')};
  CFG={gh:{},mir:{}}; LOG=[];
  let p2=null; T3.H.install({waitUntil(p){ p2=p; }}); let err2=null; try{ await p2; }catch(e){ err2=String(e&&e.message||e); }
  const ks2=[...(C1.S.get(T3.VERSION)||new Map()).keys()].map(u=>u.replace(P,''));
  out.J2={err:err2, again:LOG.filter(l=>l==='G index.html'||l==='G guard.js'), chat:LOG.includes('G chat.js'), root:ks2.includes(''), n:ks2.length};
  // 설치: index.html 몸이 느림(4초) → 2.5초 뒤 미러가 이김
  const C3=mkCaches(), T4=load({caches:C3});
  CFG={gh:{files:{'index.html':{hdr:10,body:4000}}},mir:{hdr:20}}; LOG=[]; let t0=Date.now();
  let p3=null; T4.H.install({waitUntil(p){ p3=p; }}); let err3=null; try{ await p3; }catch(e){ err3=String(e&&e.message||e); }
  const c3=await C3.open(T4.VERSION), root=await c3.match('./'), ix=await c3.match('./index.html');
  out.J3={err:err3, ms:Date.now()-t0, root:from(root), ix:from(ix), ab:ABORT.includes('G index.html'), rootOk:(await txt(root))===new TextDecoder().decode(BODY['index.html'])};
  // 화면 길: 저장본 없음 + 깃허브 실패 → 미러 화면(text/html) · 새 캐시에 「./」·index.html
  const C5=mkCaches(), T5=load({caches:C5}); CFG={gh:{fail:1},mir:{hdr:20}}; LOG=[];
  let rp=null, W=[]; T5.H.fetch({request:{url:P, method:'GET', mode:'navigate', headers:{get:()=>null}}, respondWith(p){ rp=p; }, waitUntil(p){ W.push(p); }});
  const pr=await rp; await Promise.all(W); const c5=await C5.open(T5.VERSION);
  out.K={from:from(pr), ct:pr&&pr.headers.get('content-type'), root:!!(await c5.match('./')), ix:!!(await c5.match('./index.html'))};
  // 스크립트 길: 저장본 없음 + 깃허브 실패 → 미러
  CFG={gh:{fail:1},mir:{hdr:20}}; LOG=[]; rp=null; W=[];
  T5.H.fetch({request:{url:P+'guard.js', method:'GET', mode:'no-cors', headers:{get:()=>null}}, respondWith(p){ rp=p; }, waitUntil(p){ W.push(p); }});
  const pj=await rp; await Promise.all(W);
  out.L={from:from(pj), ct:pj&&pj.headers.get('content-type'), saved:!!(await c5.match(P+'guard.js'))};
  console.log(JSON.stringify(out));
})().catch(e=>{ console.log(JSON.stringify({crash:String(e&&e.stack||e)})); });
"""
r2 = subprocess.run(["node", "-e", JS2, SW], capture_output=True, text=True, timeout=120)
print(r2.stdout.strip()[:2000], r2.stderr.strip()[:300])
try:
    m = json.loads(r2.stdout.strip().splitlines()[-1])
except Exception:
    m = {}; bad.append("미러 node 실행 실패")
if m.get("crash"): ok(False, "미러 시험 node 오류 " + m["crash"][:300])
g = lambda k: m.get(k) or {}
ok(m.get("patched") is True, "시험 준비: MIRROR 줄·HASH 칸을 시험 값으로 바꿈 (TAG %s · %s)" % (m.get("tag"), m.get("ver")))
ok(m.get("tag") and m.get("ver") and m["ver"].endswith("-" + m["tag"]), "TAG 가 VERSION 번호와 같음 %s %s" % (m.get("tag"), m.get("ver")))
ok(g("A").get("from") == "gh" and g("A").get("mir") == 0 and g("A").get("ok"), "깃허브가 먼저 다 받음 → 미러 0번 %s" % g("A"))
ok(g("B").get("from") == "mirror" and (g("B").get("ms") or 9999) < 800 and str(g("B").get("ct")).startswith("text/html") and g("B").get("ok"),
   "깃허브 실패 → 기다리지 않고 바로 미러 · text/html · 내용 같음 %s" % g("B"))
ok(g("C").get("from") == "mirror" and 250 <= (g("C").get("ms") or 0) < 1500 and "G guard.js" in (g("C").get("ab") or []) and str(g("C").get("ct")).startswith("application/javascript"),
   "깃허브 몸이 느림 → 기다림 뒤 미러가 이기고 깃허브는 끊음 %s" % g("C"))
ok(g("D").get("from") == "gh" and g("D").get("mir") == 1 and g("D").get("ok") and g("D").get("dead") is True, "미러 지문이 틀림 → 안 쓰고 깃허브 것 · 미러 꺼짐 %s" % g("D"))
ok(g("E").get("r") is None and g("E").get("dead") is True, "미러 404 → 미러 꺼짐 %s" % g("E"))
ok(g("E2").get("r") is None and g("E2").get("mir") == 0 and g("E2").get("on") is False, "꺼진 뒤에는 미러를 다시 안 부름 %s" % g("E2"))
ok(g("E3").get("dead") is True, "미러 403(압축본 50MB 넘음 등) → 미러 꺼짐 %s" % g("E3"))
ok(g("F").get("idx") is True and g("F").get("audio") is False and g("F").get("none") is False and g("F2").get("mir") == 0,
   "미러에 없는 폴더(audio/)·지문 없는 파일은 미러 안 씀 %s %s" % (g("F"), g("F2")))
ok(g("G").get("on") is False and g("G").get("mir") == 0, "HASH_FOR≠VERSION(지문 도구 깜빡) → 미러 0번 %s" % g("G"))
ok(m.get("H") == ["v", None, None], "firstOk = 먼저 성공한 것 · 다 실패면 null %s" % m.get("H"))
I = m.get("I") or []
ok(len(I) == 5 and I[0].startswith("text/html") and I[1].startswith("application/javascript") and I[2].startswith("application/json") and I[3].startswith("text/css") and I[4] == "application/manifest+json",
   "형식(ctype) %s" % I)
ok(bool(g("J1").get("err")) and "chat.js" in g("J1")["err"] and g("J1").get("idx") and g("J1").get("guard") and not g("J1").get("chat") and not g("J1").get("root"),
   "설치: 하나라도 못 받으면 실패 · 받은 것은 새 캐시에 남음 %s" % g("J1"))
ok(g("J2").get("err") is None and g("J2").get("again") == [] and g("J2").get("chat") and g("J2").get("root"),
   "설치 다시: 남은 것(index·guard)은 다시 안 받고 chat.js 만 받아 성공 %s" % g("J2"))
ok(g("J3").get("err") is None and g("J3").get("root") == "mirror" and g("J3").get("ix") == "mirror" and g("J3").get("ab") and g("J3").get("rootOk") and (g("J3").get("ms") or 99999) < 3800,
   "설치: index 몸이 느림 → 2.5초 뒤 미러로 받음 · 「./」도 · 깃허브는 끊음 %s" % g("J3"))
ok(g("K").get("from") == "mirror" and str(g("K").get("ct")).startswith("text/html") and g("K").get("root") and g("K").get("ix"),
   "화면 길: 저장본 없음 + 깃허브 실패 → 미러 화면(text/html) · 새 캐시에 「./」·index.html %s" % g("K"))
ok(g("L").get("from") == "mirror" and str(g("L").get("ct")).startswith("application/javascript") and g("L").get("saved"),
   "스크립트 길: 저장본 없음 + 깃허브 실패 → 미러 · 저장 %s" % g("L"))
# (v753 0-1b) 시험 서버(slowsrv · mirror753)는 MIRROR 줄 하나만 바꿔 끼워 진짜 jsDelivr 로 안 나가게 함 → 그 줄이 한 줄이고, 진짜 미러 주소는 그 줄에만 있어야 함
_src = open(SW, encoding="utf-8").read()
_ml = re.findall(r'^const MIRROR = "([^"]*)";', _src, re.M)
ok(len(_ml) == 1 and _src.count("cdn.jsdelivr.net/gh/") == sum(1 for x in _ml if "cdn.jsdelivr.net/gh/" in x),
   "MIRROR 줄은 한 줄 · 진짜 미러 주소(cdn.jsdelivr.net/gh/)는 그 줄에만 (시험 서버가 바꿔 끼울 수 있게) %s" % _ml)
print("결과:", "통과" if not bad else "실패 " + str(bad))
print("\nALL OK" if not bad else "\nBAD %d" % len(bad))
sys.exit(1 if bad else 0)
