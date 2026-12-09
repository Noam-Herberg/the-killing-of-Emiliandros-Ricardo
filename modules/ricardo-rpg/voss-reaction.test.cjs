const assert=require("node:assert/strict");
const V=require("./voss-reaction");
function state(...flags){return {id:"cali-hargrove",loc:"precinct",flags,pressure:8,world:{time:5}}}
const old=state("dieter-warning","precinct-access","records");
assert(!V.armOnLeaving(old,"hub"));assert.equal(V.pending(old),null);
const legacy=state("dieter-warning","precinct-clerk-on-record","handExposed");
assert(!V.armOnLeaving(legacy,"hub"));
for(const side of ["named","shielded"]){
 const flags=[side==="named"?"precinct-clerk-on-record":"precinct-clerk-shielded","records","precinct-order"];
 const s=state(...flags);
 assert(!V.armOnLeaving(s,"hub"));
 s.flags.push("dieter-warning");
 assert(!V.armOnLeaving(s,"precinct"));
 assert(V.armOnLeaving(s,"hub"));
 assert(!V.armOnLeaving(s,"hub"));
 s.loc="hub";const choices=V.choices(s);assert.equal(choices.length,2);
 assert.equal(V.answer(s,choices[0]),null);
 const saved=JSON.parse(JSON.stringify(s));
 saved.loc="precinct";assert.equal(V.pending(saved),side);
 const result=V.answer(saved,choices[0]); assert(result.question);assert(result.reply);
 assert.equal(V.pending(saved),null);assert(saved.flags.includes("records"));
 assert.equal(saved.pressure,8);assert.equal(saved.world.time,5);
}
const missing=state("dieter-warning","precinct-clerk-shielded","voss-review-due");
assert.deepEqual(V.choices(missing),["reserve"]);
assert(V.answer(missing,"reserve"));assert(missing.flags.includes("voss-clerk-protected"));
assert(!missing.flags.includes("voss-transfer-proven"));
missing.flags.push("records");
assert.equal(V.pending(missing),null,"an uncorroborated copy remains private");
missing.flags.push("precinct-order");
assert.equal(V.pending(missing),"supplement");
assert.deepEqual(V.choices(missing),["match"]);
assert(V.answer(missing,"match"));
assert.equal(V.pending(missing),null);
assert(missing.flags.includes("voss-transfer-proven")&&missing.flags.includes("voss-clerk-protected"));
assert(!missing.flags.includes("voss-signed-testimony"));
assert.equal(missing.flags.filter(flag=>flag==="voss-review-answered").length,1);
