const assert=require("node:assert/strict");
const D=require("./party-dispute.js");
const Evidence=require("./evidence.js");
const cali="cali-hargrove",mariana="mariana-0490";
const state=(flags=[],party=[cali,mariana],loc="hub")=>({loc,flags:[...flags],clues:[], deductions:[],world:{party:[...party],relations:{[cali]:1,[mariana]:1,hammer:1}}});
assert.equal(D.pending(state()),false);
assert.equal(D.pending(state(["xeno"],[cali])),false);
assert.equal(D.pending(state(["xeno"],[cali,mariana],"lab")),false);
for(const ended of ["xenodestroyed","xenosecured","handExposed","ledger-redacted"]){
 const s=state(["xeno",ended]);
 assert.equal(D.pending(s),false,"old save disposition must not be reopened: "+ended);
 assert.equal(D.result(s),null,"no fabricated prior dispute");
}
const insufficient=state(["xeno","records"]);
assert.deepEqual(D.options(insufficient).map(c=>c.id),["full","seal"]);
assert.equal(D.resolve(insufficient,"redact"),null);
for(const evidence of [["records","precinct-order"],["transfer-cracked"],["precinct-clerk-shielded"],["precinct-clerk-on-record"]]){
 const s=state(["xeno",...evidence]);
 assert(D.resolve(s,"redact"));
 assert(s.flags.includes("ledger-redacted"));
 assert(!s.flags.includes("handExposed")&&!s.flags.includes("xenosecured"));
 assert.deepEqual(s.world.party,[cali,mariana]);
 assert.equal(D.resolve(s,"full"),null,"the conversation itself fires only once");
 assert.equal(D.result(s).id,"redact");
}
for(const [id,flag,stay,leave] of [["seal","xenosecured",mariana,cali],["full","handExposed",cali,mariana]]){
 const s=state(["xeno"]);
 assert(D.resolve(s,id));
 assert(s.flags.includes(flag)&&s.flags.includes("xeno"));
 assert.deepEqual(s.world.party,[stay]);
 assert.deepEqual(s.world.relations,{[stay]:1,[leave]:-2,hammer:1});
 assert(!D.pending(s));
}
const sealed=state(["xeno","lab-return"]);
assert(D.resolve(sealed,"seal"));
assert.equal(Evidence.combine(sealed,"xeno","lab-return").id,"lab-audit","sealing doesn't close the investigative route");
