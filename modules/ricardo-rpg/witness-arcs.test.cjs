const test=require("node:test"), assert=require("node:assert/strict");
const W=require("./witness-arcs.js");
const state=(...flags)=>({flags});
test("the captive's own signal opens an optional quiet exit",()=>{
 assert.equal(W.route(state("den-cell-found","den-rex-met","den-roster")),null);
 assert.equal(W.route(state("den-cell-found","den-rex-met","den-roster","den-captive-route")),null,"do not hand the player a shortcut for inspecting the mandatory roster");
 assert.equal(W.route(state("den-cell-found","den-rex-met","den-watch-distraction","den-captive-route")),"quiet");
 assert.equal(W.route(state("den-cell-found","den-rex-met","den-captive-route","works-help")),"quiet");
 assert.equal(W.route(state("den-cell-found","den-rex-met","den-roster","den-captive-route","rescued")),null);
});
test("both new and legacy rescue routes yield relevant, independently voiced testimony",()=>{
 assert.equal(W.proof(state()),null);
 assert.match(W.proof(state("rescued")),/Ricardo and Renzo/);
 assert.match(W.proof(state("rescued","den-private-testimony")),/move me long before/);
 assert.equal(W.proof(state("rescued","den-proof")),null);
});
test("the sisters are not exposed before comparing both accounts and observing the vigil",()=>{
 assert.deepEqual(W.salon(state("cult-access")),[]);
 assert.deepEqual(W.salon(state("cult-access","inandara-introduced","vey-sana-account")),["inandara"]);
 assert(!W.compareVey(state("vey-sana-account")));
 assert(W.compareVey(state("vey-sana-account","vey-inandara-account")));
 assert(!W.vigil(state("vey-contradiction")));
 assert(W.vigil(state("vey-contradiction","tome")));
 assert(!W.canAppeal(state("ritual-counterseal")));
 assert(W.canAppeal(state("vey-vigil-seen","ritual-counterseal")));
 assert(!W.canAppeal(state("vey-vigil-seen","ritual-counterseal","ritualwon")));
});
test("consent to keep the depot witness anonymous can be sought after the confession",()=>{
 for(const molly of ["protected","arrested"]){
  const s={...state("rescued","den-proof","confession"),world:{molly}};
  assert(W.canRequestWitness(s));
  s.flags.push("den-sister-request");
  assert(!W.canRequestWitness(s));
 }
 assert(!W.canRequestWitness(state("rescued")));
});
