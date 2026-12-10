// P7 계획용 시제품 — Firebase 실시간 DB 규칙(firebase-rules.json)을 노드에서 그대로 따져 보는 작은 판정기
// (저장소 안 고침 · 「시작」 뒤 tools/tests/fbrules.js 로 옮길 뼈대)
// 쓰는 법: const R = require("./fbrules_proto.js").load(rulesJson);  R.read(path, auth, db) · R.write(method, path, body, auth, db, now)
//  - method: PUT(덮어쓰기) · PATCH(여러 칸 · 키에 "/" 허용) · DELETE
//  - auth: null | {admin:true} | {uid, dk, ...}  (admin = 서버 비밀 = 규칙을 건너뜀)
//  - {".sv":"timestamp"} = now · {".sv":{"increment":n}} = 원래 값 + n
//  - 쓰기 허락 = 쓰는 곳 또는 그 위 .write 중 하나라도 true (아래 .write 는 안 봄 — 보수적으로)
//  - 검사 = 뿌리~쓰는 곳 모든 칸 + 새로 쓴 값 아래 모든 칸의 .validate (값이 null 이면 안 봄) · $other 같은 와일드카드
"use strict";
const vm = require("vm");
const parts = p=>String(p || "").split("/").filter(Boolean).map(decodeURIComponent);
const clone = v=>v === undefined ? null : JSON.parse(JSON.stringify(v));
function getAt(t, P){ let o = t; for (const k of P){ if (!o || typeof o !== "object") return null; o = o[k]; if (o === undefined) return null; } return o === undefined ? null : o; }
function setAt(t, P, v){ if (!P.length) return v === null ? null : clone(v); t = (t && typeof t === "object") ? t : {}; let o = t;
  for (let i = 0; i < P.length - 1; i++){ if (!o[P[i]] || typeof o[P[i]] !== "object") o[P[i]] = {}; o = o[P[i]]; }
  const k = P[P.length - 1]; if (v === null || v === undefined) delete o[k]; else o[k] = clone(v); return prune(t); }
function prune(o){ if (!o || typeof o !== "object") return o; for (const k of Object.keys(o)){ o[k] = prune(o[k]); if (o[k] === null || (typeof o[k] === "object" && !Object.keys(o[k]).length)) delete o[k]; } return Object.keys(o).length ? o : null; }
function sv(v, old, now){ if (v && typeof v === "object"){ if (v[".sv"] === "timestamp") return now; if (v[".sv"] && v[".sv"].increment !== undefined) return (typeof old === "number" ? old : 0) + v[".sv"].increment;
    const o = {}; for (const k of Object.keys(v)) o[k] = sv(v[k], old && typeof old === "object" ? old[k] : null, now); return o; } return v; }
// 규칙 식 → 함수 (vm 안: String 에 matches · beginsWith · contains · replace(모두 바꿈) 붙임)
const ctx = vm.createContext({});
vm.runInContext(`String.prototype.matches=function(re){ return re.test(String(this)); };
String.prototype.beginsWith=function(s){ return String(this).indexOf(s)===0; };
String.prototype.contains=function(s){ return String(this).indexOf(s)>=0; };
const _rep=String.prototype.replace; String.prototype.replace=function(a,b){ return String(this).split(a).join(b); };`, ctx);
const CACHE = {};
function fn(expr, vars){ const key = vars.join(",") + "|" + expr; if (CACHE[key]) return CACHE[key];
  const f = vm.runInContext("(function(auth, root, data, newData, now" + (vars.length ? ", " + vars.join(", ") : "") + "){ return (" + expr + "); })", ctx);
  return (CACHE[key] = f); }
class Snap { constructor(t, P){ this.t = t; this.P = P; }
  child(p){ return new Snap(this.t, this.P.concat(parts(p))); } parent(){ return new Snap(this.t, this.P.slice(0, -1)); }
  val(){ const v = getAt(this.t, this.P); return v === undefined ? null : v; } exists(){ return this.val() !== null; }
  hasChild(p){ return this.child(p).exists(); } hasChildren(a){ const v = this.val(); if (!a) return !!v && typeof v === "object"; return a.every(k=>this.child(k).exists()); }
  isString(){ return typeof this.val() === "string"; } isNumber(){ return typeof this.val() === "number"; } isBoolean(){ return typeof this.val() === "boolean"; } getPriority(){ return null; } }
function load(json){ const RULES = json.rules || json;
  // 길(P)을 따라 규칙 마디 찾기 → [{node, vars:{$x:값}}] (뿌리 포함)
  function walk(P){ const out = [{node:RULES, vars:{}}]; let cur = RULES, vars = {};
    for (const k of P){ if (!cur) { out.push({node:null, vars}); continue; }
      let nx = null; if (Object.prototype.hasOwnProperty.call(cur, k) && !k.startsWith(".")) nx = cur[k];
      else { const w = Object.keys(cur).find(x=>x.startsWith("$")); if (w){ nx = cur[w]; vars = Object.assign({}, vars, {[w]:k}); } }
      cur = nx; out.push({node:cur, vars}); }
    return out; }
  function ev(expr, vars, env){ if (expr === true || expr === false) return expr; if (expr === undefined) return undefined;
    const names = Object.keys(vars); try { return !!fn(String(expr), names).apply(null, [env.auth, new Snap(env.root, []), new Snap(env.root, env.P), new Snap(env.newRoot, env.P), env.now].concat(names.map(n=>vars[n]))); } catch(e){ return false; } }
  function read(path, auth, db, now){ if (auth && auth.admin) return true; const P = parts(path), W = walk(P);
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break; if (n[".read"] !== undefined && ev(n[".read"], W[i].vars, {auth, root:db, newRoot:db, P:P.slice(0, i), now:now || Date.now()})) return true; }
    return false; }
  // 한 곳 쓰기 허락 · 검사 (newRoot = 이번 요청 뒤 전체)
  function oneWrite(P, auth, db, newRoot, now, why){
    const W = walk(P); let ok = false;
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break; if (n[".write"] !== undefined && ev(n[".write"], W[i].vars, {auth, root:db, newRoot, P:P.slice(0, i), now})){ ok = true; break; } }
    if (!ok){ why.push("write " + P.join("/")); return false; }
    // 검사: 뿌리 ~ 쓰는 곳
    for (let i = 0; i < W.length; i++){ const n = W[i].node; if (!n) break; const Pi = P.slice(0, i); if (getAt(newRoot, Pi) === null) continue;
      if (n[".validate"] !== undefined && !ev(n[".validate"], W[i].vars, {auth, root:db, newRoot, P:Pi, now})){ why.push("validate " + (Pi.join("/") || "/")); return false; } }
    // 검사: 새 값 아래
    const leaf = W[W.length - 1]; if (!leaf.node) return true;
    function down(node, vars, Pp){ const v = getAt(newRoot, Pp); if (v === null || typeof v !== "object") return true;
      for (const k of Object.keys(v)){ let nx = null, vv = vars; if (Object.prototype.hasOwnProperty.call(node, k) && !k.startsWith(".")) nx = node[k];
        else { const w = Object.keys(node).find(x=>x.startsWith("$")); if (w){ nx = node[w]; vv = Object.assign({}, vars, {[w]:k}); } }
        if (!nx) continue; const Pk = Pp.concat([k]);
        if (nx[".validate"] !== undefined && !ev(nx[".validate"], vv, {auth, root:db, newRoot, P:Pk, now})){ why.push("validate " + Pk.join("/")); return false; }
        if (!down(nx, vv, Pk)) return false; }
      return true; }
    return down(leaf.node, leaf.vars, P); }
  function write(method, path, body, auth, db, now){ now = now || Date.now(); const P = parts(path), why = [];
    if (auth && auth.admin) return {ok:true, why};
    let newRoot = clone(db), locs = [];
    if (method === "DELETE"){ newRoot = setAt(newRoot, P, null); locs = [P]; }
    else if (method === "PATCH"){ const v = body; for (const k of Object.keys(v || {})){ const Pk = P.concat(parts(k)); newRoot = setAt(newRoot, Pk, sv(v[k], getAt(db, Pk), now)); locs.push(Pk); } }
    else { newRoot = setAt(newRoot, P, sv(body, getAt(db, P), now)); locs = [P]; }
    for (const L of locs) if (!oneWrite(L, auth, db, newRoot, now, why)) return {ok:false, why};
    return {ok:true, why, newRoot}; }
  return {read, write}; }
module.exports = {load, parts, getAt, setAt};
