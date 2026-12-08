const assert=require("node:assert/strict");
const C=require("./companion-scenes.js");
const E=require("./evidence.js");
const make=(loc,flags=[],party=[],id="mariana-0490")=>({loc,flags:[...flags],clues:[],id,world:{party:[...party],relations:{},money:20}});
const talk=id=>"companion-talk-"+id;
const helped=(s,id)=>C.available(s,s.loc).some(a=>a.id===id);

const recruitment=[
 ["hogan-reams","study","body","roll"],
 ["hammer","bar","attacked","people"],
 ["mariana-0490","hab","hab-break","record"],
 ["scratch","bar","bar-ledger","clear"],
 ["ehira-quihaj","hub","hab-invite","discretion"],
 ["cali-hargrove","precinct","records","copies"]
];
for(const [id,loc,lead,choice] of recruitment){
 const none=make(loc,[lead],[],"blank");
 assert.equal(C.options(none,id).length,0,"encounter must begin with a conversation");
 const noLead=make(loc,[talk(id)],[],"blank");
 assert.equal(C.options(noLead,id).length,0,"previous recruitment gates must still apply");
 const s=make(loc,[talk(id),lead],[],"blank");
 assert.equal(C.options(s,id).length,2,id+" has two offers to discuss");
 assert(C.choose(s,id,choice)?.reply);
 assert(s.flags.includes("companion-offer-"+id),"world recruiter sees the existing flag");
 assert.equal(C.agreement(s,id).id,choice);
 assert.equal(C.options(s,id).length,0,"cannot overwrite a field agreement");
 assert.equal(C.choose(s,id,choice),null);
}
const oldOffer=make("bar",[talk("scratch"),"bar-token","companion-offer-scratch"]);
assert.equal(C.options(oldOffer,"scratch").length,0,"legacy generic offers retain recruitment without extra steps");
assert.equal(C.agreement(oldOffer,"scratch"),null);
const shares=make("market",[talk("scratch"),"bar-obscura"]);
assert.deepEqual(C.options(shares,"scratch").map(x=>x.id),["shares"],"could not offer to trace a tally you haven’t found");
const self=make("bar",[talk("scratch"),"bar-token"],[],"scratch");
assert.equal(C.options(self,"scratch").length,0);

const cali=make("precinct",["precinct-official","records","precinct-order"],["cali-hargrove"]);
assert(helped(cali,"cali-escort"));
assert.equal(C.available(cali,"lab").length,0,"actions only appear in the right scene");
assert(C.apply(cali,"cali-escort"));
assert(cali.flags.includes("precinct-access"));
assert(cali.flags.includes("precinct-clerk-shielded"));
assert(!cali.flags.includes("tattoo"),"still need to make the examination");
assert.equal(C.apply(cali,"cali-escort"),null,"one-time action");
assert.equal(C.attempted(cali,"precinct").length,1);
assert(!helped(make("precinct",["precinct-official","records"],["cali-hargrove"]),"cali-escort"));
assert(!helped(make("precinct",["precinct-official","records","precinct-order"]),"cali-escort"));

const scratch=make("den",["viperlead","bar-token"],["scratch"]);
assert(helped(scratch,"scratch-depot"));
assert(C.apply(scratch,"scratch-depot"));
assert(scratch.flags.includes("den-entered"));
assert(!scratch.flags.includes("den-cell-found")&&!scratch.flags.includes("rescued"),"help gets you through one door, not through the entire chapter");
assert.equal(scratch.world.money,20);
assert(!helped(make("den",["viperlead"],["scratch"]),"scratch-depot"));
assert(!helped(make("den",["viperlead","bar-token","rescued"],["scratch"]),"scratch-depot"));

const hogan=make("study",["study-cipher"],["hogan-reams"]);
const a=C.apply(hogan,"hogan-grid");
assert.equal(a?.evidence,"study-hogan-grid");
assert(E.collect(hogan,a.evidence));
assert.equal(E.combine(hogan,"study-cipher",a.evidence).id,"pict-location");
assert(!hogan.flags.includes("pict"),"the player still opens the locker");
