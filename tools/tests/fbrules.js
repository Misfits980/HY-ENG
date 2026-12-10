// (v753 · 7-1a) Firebase 실시간 DB 규칙 판정기 — 진짜 server/firebase-rules.json 을 그대로 읽어 「허락 / 거부」를 노드에서 따짐
//   (진짜 Firebase 가 아님 · 시험용. 가짜 서버 fake_acct_srv.js 와 규칙 표 시험 gs_rules753.js 가 씀)
// 쓰는 법:
//   const F = require("./fbrules.js"), R = F.loadFile(F.RULES_FILE);   // 또는 F.load(규칙 JSON)
//   R.read(path, auth, db, now)                     → true / false
//   R.write(method, path, body, auth, db, now)      → {ok, code, why[], newRoot, value}
//     method: PUT(덮어쓰기) · PATCH(여러 칸 한 번에 · 키에 "/" 허용) · DELETE · POST(새 키 하나 만들어 PUT)
//     auth: null | {admin:true}(서버 비밀 = 규칙 건너뜀) | {uid, dk, …}(로그인 출입증의 d)
//   R.query(path, q, value)                          → {code, v | error}   (orderBy · startAt · endAt · equalTo · limitToFirst · limitToLast · shallow)
// 판정 규칙(진짜 Firebase 와 같게 맞춘 것):
//   읽기 = 뿌리부터 그 칸까지 .read 가 하나라도 true (아래 칸 .read 는 위를 못 엶 — 규칙은 거르개가 아님)
//   쓰기 = 그 칸이나 그 위 .write 중 하나라도 true (아래 칸 .write 는 안 봄)
//   검사 = 뿌리부터 그 칸까지의 .validate + 새로 쓴 값 아래 모든 칸의 .validate (그 자리 새 값이 null 이면 안 봄 · 지우기는 검사 없음)
//   $와일드카드 · {".sv":"timestamp"} = now (규칙 안 now 와 같은 값) · {".sv":{"increment":n}} = 원래 값 + n
//   다중 경로 PATCH = 모든 칸을 다 바꾼 뒤의 newData 로 각 칸을 따짐 · 겹치는 경로는 400
//   식 안 == / != 는 === / !== 로 (Firebase 는 형 변환 없음) · 글자 함수 matches · beginsWith · endsWith · contains · replace(모두 바꿈)
//   식이 오류를 내면(없는 값의 .val().length 등) 그 식은 false(거부)
"use strict";
const vm = require("vm"), fs = require("fs"), path = require("path");
const RULES_FILE = path.join(__dirname, "..", "..", "server", "firebase-rules.json");
const parts = p=>String(p || "").split("/").filter(Boolean).map(s=>{ try { return decodeURIComponent(s); } catch(e){ return s; } });
const clone = v=>(v === undefined ? null : JSON.parse(JSON.stringify(v)));
const isObj = v=>!!v && typeof v === "object";
function getAt(t, P){ let o = t; for (const k of P){ if (!isObj(o)) return null; o = o[k]; if (o === undefined) return null; } return o === undefined ? null : o; }
// 빈 칸·null 치우기 (Firebase 는 빈 묶음을 남기지 않음)
function prune(o){ if (!isObj(o)) return o; for (const k of Object.keys(o)){ o[k] = prune(o[k]); if (o[k] === null || o[k] === undefined || (isObj(o[k]) && !Object.keys(o[k]).length)) delete o[k]; }
  if (Array.isArray(o) && o.some(x=>x === undefined)) { const m = {}; o.forEach((x, i)=>{ if (x !== undefined) m[i] = x; }); return Object.keys(m).length ? m : null; }
  return Object.keys(o).length ? o : null; }
function setAt(t, P, v){ if (!P.length) return v === null || v === undefined ? null : prune(clone(v));
  t = isObj(t) ? t : {}; let o = t;
  for (let i = 0; i < P.length - 1; i++){ if (!isObj(o[P[i]])) o[P[i]] = {}; o = o[P[i]]; }
  const k = P[P.length - 1]; if (v === null || v === undefined) delete o[k]; else o[k] = clone(v); return prune(t); }
// {".sv":…} 풀기 (old = 그 자리 원래 값)
function sv(v, old, now){ if (isObj(v)){ const s = v[".sv"];
    if (s === "timestamp") return now;
    if (isObj(s) && s.increment !== undefined) return (typeof old === "number" ? old : 0) + Number(s.increment);
    const o = Array.isArray(v) ? [] : {}; for (const k of Object.keys(v)) o[k] = sv(v[k], isObj(old) ? old[k] : null, now); return o; }
  return v; }
const BADKEY = /[.$#\[\]\/\u0000-\u001f\u007f]/;
function badKey(v){ if (!isObj(v)) return ""; for (const k of Object.keys(v)){ if (k !== ".sv" && (BADKEY.test(k) || !k.length)) return k; const b = k === ".sv" ? "" : badKey(v[k]); if (b) return b; } return ""; }
// 식 안 == → === · != → !== (글자 '…' "…" 와 정규식 /…/ 안은 그대로)
function strictEq(e){ let out = "", i = 0; const n = e.length;
  while (i < n){ const c = e[i];
    if (c === "'" || c === '"'){ let j = i + 1; while (j < n && e[j] !== c){ if (e[j] === "\\") j++; j++; } out += e.slice(i, j + 1); i = j + 1; continue; }
    if (c === "/" && /(^|[(,=:!&|?])\s*$/.test(out)){ let j = i + 1, cls = false;
      while (j < n){ const d = e[j]; if (d === "\\"){ j += 2; continue; } if (d === "[") cls = true; else if (d === "]") cls = false; else if (d === "/" && !cls) break; j++; }
      j++; while (j < n && /[a-z]/i.test(e[j])) j++; out += e.slice(i, j); i = j; continue; }
    if (e.startsWith("===", i) || e.startsWith("!==", i)){ out += e.substr(i, 3); i += 3; continue; }
    if (e.startsWith("==", i)){ out += "==="; i += 2; continue; }
    if (e.startsWith("!=", i)){ out += "!=="; i += 2; continue; }
    out += c; i++; }
  return out; }
// 규칙 식은 vm 안에서 돎 (String 에 Firebase 글자 함수를 붙임 — 밖의 String 은 그대로)
const ctx = vm.createContext({});
vm.runInContext(`String.prototype.matches=function(re){ if(!(re instanceof RegExp)) throw new Error("matches needs regex"); return re.test(String(this)); };
String.prototype.beginsWith=function(s){ if(typeof s!=="string") throw new Error("beginsWith"); return String(this).indexOf(s)===0; };
String.prototype.contains=function(s){ if(typeof s!=="string") throw new Error("contains"); return String(this).indexOf(s)>=0; };
String.prototype.replace=function(a,b){ if(typeof a!=="string"||typeof b!=="string") throw new Error("replace"); return String(this).split(a).join(b); };`, ctx);
const CACHE = {};
function fn(expr, vars){ const key = vars.join(",") + "|" + expr; if (CACHE[key]) return CACHE[key];
  const f = vm.runInContext("(function(auth, root, data, newData, now, query" + (vars.length ? ", " + vars.join(", ") : "") + "){ return (" + strictEq(expr) + "); })", ctx);
  return (CACHE[key] = f); }
const okKey = k=>(typeof k === "string" && k.length > 0) || typeof k === "number";
class Snap { constructor(t, P){ this.t = t; this.P = P; }
  child(p){ if (!okKey(p)) throw new Error("child() needs a string"); return new Snap(this.t, this.P.concat(parts(String(p)))); }
  parent(){ if (!this.P.length) throw new Error("no parent of root"); return new Snap(this.t, this.P.slice(0, -1)); }
  val(){ const v = getAt(this.t, this.P); return v === undefined ? null : v; } exists(){ return this.val() !== null; }
  hasChild(p){ return this.child(p).exists(); }
  hasChildren(a){ const v = this.val(); if (a === undefined) return isObj(v) && Object.keys(v).length > 0; if (!Array.isArray(a) && !(a && typeof a.length === "number")) throw new Error("hasChildren needs array"); return Array.prototype.every.call(a, k=>this.child(k).exists()); }
  isString(){ return typeof this.val() === "string"; } isNumber(){ return typeof this.val() === "number"; } isBoolean(){ return typeof this.val() === "boolean"; }
  getPriority(){ return null; } }
// 규칙 마디에서 이름 k 의 아래 마디 (이름이 없으면 $와일드카드)
function kid(node, k, vars){ if (!isObj(node)) return [null, vars];
  if (Object.prototype.hasOwnProperty.call(node, k) && k[0] !== "." && k[0] !== "$") return [node[k], vars];
  const w = Object.keys(node).find(x=>x[0] === "$"); if (w) return [node[w], Object.assign({}, vars, {[w]:k})];
  return [null, vars]; }
function load(json){ const RULES = (json && json.rules) || json || {};
  function walk(P){ const out = [{node:RULES, vars:{}}]; let cur = RULES, vars = {};
    for (const k of P){ [cur, vars] = kid(cur, k, vars); out.push({node:cur, vars}); }
    return out; }
  function ev(expr, vars, env){ if (expr === true || expr === false) return expr; if (expr === undefined) return undefined;
    const names = Object.keys(vars);
    try { return fn(String(expr), names).apply(null, [env.auth || null, new Snap(env.root, []), new Snap(env.root, env.P), new Snap(env.newRoot, env.P), env.now, env.query || null].concat(names.map(n=>vars[n]))) === true; }
    catch(e){ if (env.err) env.err.push(String(e && e.message || e)); return false; } }
  function read(p, auth, db, now, query){ if (auth && auth.admin) return true; const P = parts(p), W = walk(P);
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break;
      if (n[".read"] !== undefined && ev(n[".read"], W[i].vars, {auth, root:db, newRoot:db, P:P.slice(0, i), now:now || Date.now(), query})) return true; }
    return false; }
  // 한 곳 쓰기 허락 + 검사 (newRoot = 이번 요청을 다 한 뒤 전체)
  function oneWrite(P, auth, db, newRoot, now, why, err){ const W = walk(P); let ok = false;
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break;
      if (n[".write"] !== undefined && ev(n[".write"], W[i].vars, {auth, root:db, newRoot, P:P.slice(0, i), now, err})){ ok = true; break; } }
    if (!ok){ why.push("write /" + P.join("/")); return false; }
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break; const Pi = P.slice(0, i); if (getAt(newRoot, Pi) === null) continue;
      if (n[".validate"] !== undefined && !ev(n[".validate"], W[i].vars, {auth, root:db, newRoot, P:Pi, now, err})){ why.push("validate /" + Pi.join("/")); return false; } }
    const leaf = W[W.length - 1]; if (!leaf.node) return true;
    function down(node, vars, Pp){ const v = getAt(newRoot, Pp); if (!isObj(v)) return true;
      for (const k of Object.keys(v)){ const [nx, vv] = kid(node, k, vars); if (!nx) continue; const Pk = Pp.concat([k]);
        if (getAt(newRoot, Pk) === null) continue;
        if (nx[".validate"] !== undefined && !ev(nx[".validate"], vv, {auth, root:db, newRoot, P:Pk, now, err})){ why.push("validate /" + Pk.join("/")); return false; }
        if (!down(nx, vv, Pk)) return false; }
      return true; }
    return down(leaf.node, leaf.vars, P); }
  function write(method, p, body, auth, db, now){ now = now || Date.now(); method = String(method || "PUT").toUpperCase();
    let P = parts(p); const why = [], err = []; let value = body;
    let name; if (method === "POST"){ name = pushId(now); P = P.concat([name]); method = "PUT"; }
    const bk = method === "DELETE" ? "" : method === "PATCH" && isObj(body) ? Object.keys(body).map(k=>(parts(k).find(x=>BADKEY.test(x)) || badKey(body[k]))).find(Boolean) || "" : badKey(body);
    if (bk || P.some(x=>BADKEY.test(x))) return {ok:false, code:400, why:["bad key " + (bk || P.join("/"))]};
    let newRoot = clone(db), locs = [];
    if (method === "DELETE"){ newRoot = setAt(newRoot, P, null); locs = [P]; value = null; }
    else if (method === "PATCH"){ if (!isObj(body) || Array.isArray(body)) return {ok:false, code:400, why:["PATCH needs object"]};
      const ks = Object.keys(body).map(k=>P.concat(parts(k)));
      for (let i = 0; i < ks.length; i++) for (let j = 0; j < ks.length; j++) if (i !== j && ks[i].length <= ks[j].length && ks[i].every((x, m)=>x === ks[j][m])) return {ok:false, code:400, why:["overlap /" + ks[i].join("/")]};
      value = {}; Object.keys(body).forEach((k, i)=>{ const v = sv(body[k], getAt(db, ks[i]), now); value[k] = v; newRoot = setAt(newRoot, ks[i], v); locs.push(ks[i]); }); }
    else if (method === "PUT"){ value = sv(body, getAt(db, P), now); newRoot = setAt(newRoot, P, value); locs = [P]; }
    else return {ok:false, code:405, why:["method " + method]};
    if (!(auth && auth.admin)) for (const L of locs) if (!oneWrite(L, auth, db, newRoot, now, why, err)) return {ok:false, code:401, why, err};
    return {ok:true, code:200, why, newRoot:newRoot || null, value, name, path:"/" + P.join("/")}; }
  // 그 칸 규칙 마디 (.indexOn 찾기)
  function nodeAt(p){ const W = walk(parts(p)); return W[W.length - 1].node; }
  function indexed(p, key){ const n = nodeAt(p); if (!n) return false; let ix = n[".indexOn"]; if (ix === undefined) return false; if (!Array.isArray(ix)) ix = [ix]; return ix.indexOf(key) >= 0; }
  // REST 쿼리 (q = URLSearchParams 같은 {get(k)} 또는 보통 묶음)
  function query(p, q, value){ const g = k=>(q && typeof q.get === "function" ? q.get(k) : (q || {})[k]);
    const has = k=>{ const v = g(k); return v !== null && v !== undefined; };
    const J = k=>{ try { return JSON.parse(g(k)); } catch(e){ throw {code:400, error:"Invalid " + k + " parameter"}; } };
    try {
      if (has("shallow") && g("shallow") === "true"){
        if (has("orderBy")) throw {code:400, error:"Mixing 'shallow' and querying parameters is not supported"};
        if (!isObj(value)) return {code:200, v:value}; const o = {}; Object.keys(value).forEach(k=>{ o[k] = true; }); return {code:200, v:o}; }
      const qs = ["startAt", "endAt", "equalTo", "limitToFirst", "limitToLast"].filter(has);
      if (!has("orderBy")){ if (qs.length) throw {code:400, error:"orderBy must be defined when other query parameters are defined"}; return {code:200, v:value}; }
      const ob = J("orderBy"); if (typeof ob !== "string") throw {code:400, error:"orderBy must be a string"};
      if (ob !== "$key" && ob !== "$priority"){ const ixk = ob === "$value" ? ".value" : ob;
        if (!indexed(p, ixk)) throw {code:400, error:"Index not defined, add \".indexOn\": \"" + ixk + "\", for path \"/" + parts(p).join("/") + "\", to the rules"}; }
      if (!isObj(value)) return {code:200, v:value};
      const keyOf = k=>(ob === "$key" ? k : ob === "$value" ? value[k] : ob === "$priority" ? null : getAt(value[k], parts(ob)));
      let ks = Object.keys(value).sort((a, b)=>(ob === "$key" ? cmpKey(a, b) : (cmpVal(keyOf(a), keyOf(b)) || cmpKey(a, b))));
      const kv = ob === "$key" ? (k=>k) : keyOf, cmp = ob === "$key" ? cmpKey : cmpVal;
      if (has("equalTo")){ const e = J("equalTo"); ks = ks.filter(k=>cmp(kv(k), e) === 0); }
      if (has("startAt")){ const s = J("startAt"); ks = ks.filter(k=>cmp(kv(k), s) >= 0); }
      if (has("endAt")){ const s = J("endAt"); ks = ks.filter(k=>cmp(kv(k), s) <= 0); }
      if (has("limitToFirst")){ const n = J("limitToFirst"); ks = ks.slice(0, n); }
      if (has("limitToLast")){ const n = J("limitToLast"); ks = ks.slice(Math.max(0, ks.length - n)); }
      const o = {}; ks.forEach(k=>{ o[k] = value[k]; }); return {code:200, v:Object.keys(o).length ? o : null};
    } catch(e){ if (e && e.code) return {code:e.code, error:e.error}; throw e; } }
  // 규칙 식 모두 미리 만들어 보기 (문법 오류 목록)
  function compileAll(){ const bad = [];
    (function go(node, vars, at){ if (!isObj(node)) return;
      for (const k of Object.keys(node)){ const v = node[k];
        if (k === ".read" || k === ".write" || k === ".validate"){ if (typeof v === "string") try { fn(v, vars); } catch(e){ bad.push(at + "/" + k + ": " + e.message); } }
        else if (k[0] !== ".") go(v, k[0] === "$" ? vars.concat([k]) : vars, at + "/" + k); } })(RULES, [], "");
    return bad; }
  return {read, write, query, indexed, nodeAt, compileAll, rules:RULES}; }
function loadFile(f){ return load(JSON.parse(fs.readFileSync(f || RULES_FILE, "utf8"))); }
// Firebase 키 순서: 정수처럼 보이는 키(작은 수 먼저) → 그 밖 글자(사전 순)
function intKey(k){ return /^-?(0|[1-9][0-9]{0,9})$/.test(k) && Math.abs(+k) <= 2147483647; }
function cmpKey(a, b){ a = String(a); b = String(b); const ia = intKey(a), ib = intKey(b);
  if (ia && ib) return (+a) - (+b) || 0; if (ia) return -1; if (ib) return 1; return a < b ? -1 : a > b ? 1 : 0; }
// 값 순서: null < false < true < 수 < 글자 < 묶음
function rank(v){ return v === null || v === undefined ? 0 : v === false ? 1 : v === true ? 2 : typeof v === "number" ? 3 : typeof v === "string" ? 4 : 5; }
function cmpVal(a, b){ const ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb;
  if (ra === 3) return a - b; if (ra === 4) return a < b ? -1 : a > b ? 1 : 0; return 0; }
// 새 키 (Firebase push 와 비슷한 20글자 · 시각 순)
const PC = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz"; let lastT = 0, lastR = [];
function pushId(now){ let t = now || Date.now(); const same = t === lastT; lastT = t; const c = [];
  for (let i = 7; i >= 0; i--){ c[i] = PC.charAt(t % 64); t = Math.floor(t / 64); }
  if (!same) for (let i = 0; i < 12; i++) lastR[i] = Math.floor(Math.random() * 64);
  else { let i = 11; for (; i >= 0 && lastR[i] === 63; i--) lastR[i] = 0; if (i >= 0) lastR[i]++; }
  return c.join("") + lastR.map(x=>PC.charAt(x)).join(""); }
module.exports = {load, loadFile, RULES_FILE, parts, getAt, setAt, prune, sv, strictEq, cmpKey, cmpVal, pushId};
