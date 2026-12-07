const assert=require("node:assert/strict"),C=require("./companions.js");
const state=()=>({id:"scratch",loc:"hub",flags:[],world:{party:[],relations:{}}});
for(const [id,p] of Object.entries(C.profiles)){
 const s=state();s.id=id==="scratch"?"hammer":"scratch";
 assert(!C.ready(s,id));s.flags.push("companion-met-"+id,"companion-talk-"+id);
 assert(!C.ready(s,id));s.flags.push(...p.gate[0]);assert(C.ready(s,id));assert(C.eligible(s,id));
 s.world.party=["hammer","cali-hargrove"];assert(!C.eligible(s,id));
}
let s=state();s.world.party=["hammer"];s.flags.push("viperlead");assert.equal(C.pending(s).length,1);assert(C.acknowledge(s,"hammer","viperlead"));assert.equal(C.pending(s).length,0);
s=state();assert.equal(C.place(s,"hogan-reams"),"study");s.flags.push("study-cipher");assert.equal(C.place(s,"hogan-reams"),"barracks");
s=state();s.world.relations.hammer=-2;s.flags.push("companion-talk-hammer","attacked");assert(!C.eligible(s,"hammer"));
console.log("Companion checks passed");