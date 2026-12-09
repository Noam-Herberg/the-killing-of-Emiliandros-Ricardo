const test=require("node:test"),assert=require("node:assert/strict");
const O=require("./observatory-consequence.js");
const s=(...flags)=>({flags});
test("ordinary visitors and pre-existing finished saves do not inherit a decision",()=>{
 assert.equal(O.stage(s("cult-access")),null);
 assert.equal(O.stage(s("cult-access","cult-index")),null);
 assert.equal(O.stage(s("cult-access","cult-index","cult-fragment")),"record");
 assert.equal(O.route(s("cult-access","tome","ritualwon")),null);
 assert.equal(O.afterword(s("ritualwon")),null);
 assert.equal(O.stage(s("cult-access","cult-index","cult-fragment","ritualwon")),null);
});
test("a named request is irreversible and produces a different receipt",()=>{
 const state=s("obs-surety-explained");
 assert(O.choose(state,"public"));
 assert(!O.choose(state,"private"));
 assert.equal(O.followup(state),"audit");
 assert(!O.follow(state,"escort"));
 assert.match(O.afterword(state),/never collected/);
 assert(O.follow(state,"audit"));
 assert.match(O.afterword(state),/independent copy survives/);
 assert.equal(O.followup(state),null);
 assert(!state.flags.includes("ritualwon"));
});
test("a private warning can protect the witnesses without creating a signed record",()=>{
 const state=s("obs-surety-explained");
 assert(O.choose(state,"private"));
 assert.equal(O.followup(state),"escort");
 assert(O.follow(state,"escort"));
 assert.match(O.afterword(state),/without their names/);
 assert.match(O.afterword(state),/nothing left/);
 assert(!state.flags.includes("obs-public-audit"));
});
test("stale late saves do not retroactively escort anyone; public wins a contradictory import",()=>{
 assert.equal(O.followup(s("obs-private-warning","ritualwon")),null);
 const conflict=s("obs-private-warning","obs-petition-filed");
 assert.equal(O.route(conflict),"public");
 assert.equal(O.followup(conflict),"audit");
});
