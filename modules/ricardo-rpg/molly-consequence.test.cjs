const {test}=require("node:test");
const assert=require("node:assert/strict");
const M=require("./molly-consequence.js");
const V=require("./verdict.js");
function state(...flags){return {loc:"bar",flags,clues:[],deductions:[],world:{molly:"free"}}}
test("old saves never arm the encounter simply by visiting or by already owning the finding",()=>{
 const s=state("bar-obscura");
 assert(!M.leave(s,"hub"));assert(!M.active(s));assert(!M.arm(s,"bar-hostage"));
 s.flags.push("confession");assert(!M.arm(s,"bar-business"));
});
test("showing the finding arms the collector, then the return enables one persistent choice",()=>{
 const s=state("bar-obscura");
 assert(M.arm(s,"bar-business"));assert(!M.active(s));assert(!M.leave(s,"bar"));
 assert(M.leave(s,"hub"));assert(!M.leave(s,"hub"));
 const copy=JSON.parse(JSON.stringify(s));assert(M.active(copy));
 assert(M.choose(copy,"cover"));assert(!M.choose(copy,"press"));assert(!M.choose(copy,"__proto__"));
 assert.equal(M.route(copy),"cover");assert(!M.active(copy));
});
test("following requires a real visit to Edda and then never blocks Molly again",()=>{
 const s=state("bar-obscura","molly-collector-due");
 assert(M.choose(s,"follow"));assert(M.waiting(s));assert(!M.canteen(s));
 s.loc="works";assert(M.canteen(s));assert(!M.canteen(s));assert(!M.waiting(s));
});
test("pressure costs consent but neither removes a private deduction nor creates proof on its own",()=>{
 const s=state("molly-collector-due","body");
 assert(M.choose(s,"press"));
 s.flags.push("confession","den-proof","bar-signed-demand");
 s.deductions=["death","killer","motive"];s.world.molly="protected";
 assert(!V.options(s).witnesses.some(([id])=>id==="molly"));
 assert.equal(V.status(s).pending.coercion,true);
 const filing={murder:"coercion",blast:"none",coverup:"none",publication:"private",witnesses:[]};
 assert.equal(V.prepare(s,{...filing,exhibits:["body","confession","bar-signed-demand"]}).status,"invalid");
 assert.equal(V.prepare(s,{...filing,exhibits:["body","confession","den-proof","bar-signed-demand"]}).status,"ready");
 s.world.molly="arrested";
 assert(V.options(s).witnesses.some(([id])=>id==="molly"),"a separately chosen custodial statement is not voluntary");
});
test("market review is supplemental, not evidence of culpability on its own",()=>{
 const s=state("market-chain-verified","market-route-verified","records");
 assert.equal(V.status(s).coverup,"open");
 assert.deepEqual(V.exhibits(s,"coverup","office"),[]);
 s.flags.push("voss-transfer-proven");
 const r={murder:"none",blast:"none",coverup:"office",publication:"private",witnesses:[]};
 assert.equal(V.prepare(s,{...r,exhibits:["market-chain-verified"]}).status,"invalid");
 assert.equal(V.prepare(s,{...r,exhibits:["voss-transfer-proven","market-chain-verified"]}).status,"ready");
});
