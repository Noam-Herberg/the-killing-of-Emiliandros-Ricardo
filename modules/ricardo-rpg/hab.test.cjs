const {test}=require("node:test");
const assert=require("node:assert/strict");
const H=require("./hab.js");
const E=require("./evidence.js");
const V=require("./verdict.js");
const K=require("./kit.js");

function state(id="hammer",...flags){
 return {id,loc:"hab",flags,clues:[],deductions:[],world:{party:[]}};
}
function file(overrides={}){
 return {murder:"none",blast:"deliberate",coverup:"none",publication:"private",exhibits:["hab-deliberate"],witnesses:[],...overrides};
}
test("leaving is normal before the finding and for saves that already took it to the precinct",()=>{
 for(const s of [state(),state("hammer","hab-break","hab-service"),state("hammer","hab-deliberate","hab-acknowledged"),state("hammer","hab-deliberate","blast")]){
  assert.equal(H.start(s),false);
  assert.equal(H.active(s),false);
 }
});
test("a saved cordon preserves the decision and only one route can be committed",()=>{
 const s=state("hammer","hab-deliberate");
 assert.equal(H.start(s),true);
 const resumed=JSON.parse(JSON.stringify(s));
 assert.deepEqual(H.choices(resumed,K.list(resumed)).map(r=>r.id),["witness","exhibit"]);
 assert.equal(H.commit(resumed,"maps",K.list(resumed),E.collect),null,"no invented kit");
 assert.equal(H.commit(resumed,"witness",K.list(resumed),E.collect),"witness");
 assert.equal(H.commit(resumed,"exhibit",K.list(resumed),E.collect),null);
 assert.equal(H.start(resumed),false);
 assert(!resumed.flags.includes("hab-spool"));
 assert(!resumed.flags.includes("hab-warden-statement"),"a rescue does not automatically enrol a witness");
 assert.equal(V.prepare(resumed,file({witnesses:["warden"]})).status,"invalid");
 resumed.flags.push("hab-warden-statement");
 assert.equal(V.prepare(resumed,file({witnesses:["warden"]})).status,"ready");
});
test("an original is useful in filings only once deposited; it need not name a suspect",()=>{
 const s=state("hammer","hab-deliberate");
 H.start(s);
 assert.equal(H.commit(s,"exhibit",K.list(s),E.collect),"exhibit");
 assert.equal(V.prepare(s,file({exhibits:["hab-spool"]})).status,"invalid");
 assert.equal(V.prepare(s,file()).status,"ready","ordinary copy remains usable");
 s.flags.push("hab-cordon-receipt");
 assert.equal(V.prepare(s,file({exhibits:["hab-spool"]})).status,"ready");
 assert(!V.options(s).witnesses.some(([id])=>id==="warden"));
});
test("gear and actual companions unlock routes to save both without consuming reusable kit",()=>{
 for(const [id,party,choice] of [["scratch",[],"maps"],["cali-hargrove",[],"recorder"],["hogan-reams",[],"vox"],["hammer",["scratch"],"scratch"],["hammer",["cali-hargrove"],"cali"]]){
  const s=state(id,"hab-deliberate");s.world.party=party;
  H.start(s);
  assert.equal(H.commit(s,choice,K.list(s),E.collect),"both");
  assert(s.flags.includes("hab-spool")&&s.flags.includes("hab-warden-safe"));
  assert(!s.flags.some(id=>id.startsWith("kit-spent")));
 }
});
