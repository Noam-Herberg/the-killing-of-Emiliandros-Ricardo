const assert=require("node:assert/strict");
const E=require("./evidence.js");
const fresh=()=>({flags:[],clues:[]});
let s=fresh();
assert.equal(E.combine(s,"bar-ledger","bar-token").status,"invalid");
assert.equal(E.present(s,"bar","bar-pressure").status,"invalid");
for(const id of ["bar-ledger","bar-token","bar-photo","bar-note"]) E.collect(s,id);
assert.equal(E.combine(s,"bar-token","bar-photo").status,"unrelated");
assert.equal(E.combine(s,"bar-token","bar-ledger").status,"success");
assert.equal(E.combine(s,"bar-token","bar-ledger").status,"known");
assert.equal(E.combine(s,"bar-photo","bar-note").status,"success");
assert.equal(E.present(s,"bar","bar-pressure").status,"premature");
assert.equal(E.present(s,"bar","bar-obscura-link").status,"premature");
s.flags.push("molly-work");
assert.equal(E.present(s,"bar","bar-obscura-link").status,"success");
assert.equal(E.present(s,"bar","bar-pressure").status,"success");
assert.equal(E.present(s,"bar","bar-pressure").status,"known");
E.collect(s,"den-proof");
assert.equal(E.present(s,"bar","den-proof").status,"premature");
E.collect(s,"rescued");
assert.equal(E.present(s,"bar","den-proof").status,"success");
assert(!s.flags.includes("obscura"));
for(const recipe of E.recipes){s=fresh();for(const id of recipe.needs)E.collect(s,id);assert.equal(E.combine(s,...recipe.needs).status,"success");assert(s.flags.includes(recipe.out));}
s=fresh();E.collect(s,"pict");s.flags.push("pictdestroyed");assert(!E.available(s).some(([id])=>id==="pict"));
console.log("Evidence regression checks passed");

s=fresh();
for(const key of ["xeno","lab-return","body","lab-trace"])E.collect(s,key);
assert.equal(E.combine(s,"xeno","lab-return").status,"success");
assert.equal(E.combine(s,"body","lab-trace").status,"success");
assert.equal(E.present(s,"lab","lab-link").status,"premature");
assert.equal(E.present(s,"lab","lab-audit").status,"premature");
s.flags.push("halicor-ricardo");
assert.equal(E.present(s,"lab","lab-audit").status,"success");
assert(s.flags.includes("lab-access"));
assert(!s.flags.includes("labwon"));
assert.equal(E.present(s,"lab","lab-link").status,"success");

const death={id:"death",needs:["body"],oneOf:["blast-contradiction","confession"]};
const active=(key,deductions=[])=>E.inventory(s,deductions).active.some(([id])=>id===key);
s={...fresh(),id:"scratch",deductions:[]};
for(const id of ["body","bulletin","hab-break","hab-service","bar-ledger","bar-token","bar-photo","bar-note","study-cipher","study-map","study-hogan-grid"])E.collect(s,id);
assert(active("bulletin"));
assert.equal(E.combine(s,"bulletin","body").status,"success");
assert(!active("bulletin"));
assert(active("body",[death]),"one source is still needed for the lab");
assert(active("blast-contradiction",[death]));
s.deductions.push("death");
assert(!active("blast-contradiction",[death]));
assert(E.inventory(s).archive.some(([id])=>id==="bulletin"));
assert(s.flags.includes("bulletin"),"filing is not destructive");
assert.equal(E.combine(s,"hab-break","hab-service").id,"hab-deliberate");
assert(!active("hab-break")&&!active("hab-service"));
assert(active("hab-deliberate"));
s.flags.push("precinct-official");
assert.equal(E.present(s,"precinct","hab-deliberate").status,"success");
assert(!active("hab-deliberate"));
assert.equal(E.combine(s,"bar-ledger","bar-token").status,"success");
assert(!active("bar-ledger")&&active("bar-token"));
s.flags.push("den-entered");
assert(!active("bar-token"));
assert.equal(E.combine(s,"study-cipher","study-map").status,"success");
assert(!active("study-cipher")&&!active("study-map")&&!active("study-hogan-grid"));
assert(active("pict-location"));
E.collect(s,"pict");
assert(!active("pict-location"));
assert.equal(E.combine(s,"bar-photo","bar-note").status,"success");
assert(!active("bar-photo")&&!active("bar-note")&&active("bar-pressure"));

// Every investigative recipe exposes a shared reference or a visible contradiction
// in the two cards themselves, not just in the answer awarded afterwards.
const legible={
 "works-chit|works-account":[/G–17/i,/G–17/i],
 "bar-ledger|works-chit":[/G–17/i,/G–17/i],
 "bar-ledger|works-account":[/G–17/i,/G–17/i],
 "works-chit|bar-token":[/CANCELLED/i,/PAY ON DEMAND/i],
 "tattoo|market-freight":[/K–4/i,/K–4/i],
 "study-cipher|barracks-grid":[/C–9/i,/C–9/i],
 "bulletin|body":[/cause of Ricardo’s death/i,/fatal projectile wound/i],
 "hab-break|hab-service":[/Unit 12/i,/Unit 12/i],
 "bar-ledger|bar-token":[/G–17/i,/G–17/i],
 "bar-photo|bar-note":[/Wren/i,/Wren/i],
 "records|precinct-order":[/M–31.+first bell/i,/M–31.+third bell/i],
 "tattoo|freight-index":[/K–4/i,/K–4/i],
 "study-cipher|study-map":[/C–9/i,/C–9/i],
 "study-cipher|study-hogan-grid":[/C–9/i,/C–9/i],
 "attacked|cult-program":[/break in its upper stroke/i,/break in its upper stroke/i],
 "attacked|hab-invite":[/break in its upper stroke/i,/break in its upper stroke/i],
 "cult-fragment|cult-index":[/8–19/i,/8–19/i],
 "xeno|lab-return":[/H–27.+prohibited/i,/H–27.+routine salvage/i],
 "body|lab-trace":[/shift clock/i,/shift-clock/i],
 "ritual-margin|ritual-floor":[/broken star/i,/broken star/i],
};
for(const {needs} of E.recipes){
 const patterns=legible[needs.join("|")];
 assert(patterns,"Each recipe needs a readable bridge: "+needs.join(" & "));
 needs.forEach((id,i)=>assert.match(E.items[id][2],patterns[i],id));
}
s=fresh();
for(const id of ["works-chit","works-account"])E.collect(s,id);
assert.equal(E.combine(s,"works-chit","works-account").status,"success");
assert.match(E.present(s,"bar","bar-obscura-link").reaction,/tell me what you want to know/);
s.flags.push("molly-work");
assert.match(E.present(s,"bar","bar-obscura-link").challenge.reply,/Keep those notes off the counter/);
assert(!s.flags.includes("bar-token"),"the workshop route works without touching the bar token");
assert.doesNotMatch(E.items["xeno-location"].join(" "),/xenotech|artefact/i);
assert.doesNotMatch(E.items.attacked.join(" "),/Open Eye|Observatory/i);
assert.doesNotMatch(E.items["bar-pressure"].join(" "),/Molly’s sister/i);

// A source can still serve another question, but a finished route cannot take
// the player through already completed dialogue or outcomes.
s={...fresh(),id:"scratch",world:{molly:"protected"}};
for(const id of ["bar-alibi","hab-witness","records","precinct-order","bar-pressure","lab-audit","body","hab-deliberate"])E.collect(s,id);
assert(E.canPresent(s,"bar","hab-witness"));
assert(!E.canPresent(s,"bar","body"),"do not list unrelated evidence in presentation mode");
assert(E.canPresent(s,"bar","bar-pressure"),"give a useful response even when the interview is premature");
s.flags.push("alibi-cracked","rescued","labwon","halicor-ricardo","blast","precinct-access","xeno");
assert(!active("bar-alibi")&&!active("hab-witness")&&!active("bar-pressure"));
assert(!E.canPresent(s,"bar","hab-witness")&&!E.canPresent(s,"bar","bar-pressure"));
assert.equal(E.present(s,"lab","lab-audit").status,"known","defeating Halicor takes the place of negotiating access");
assert(!active("lab-audit")&&!E.canPresent(s,"lab","lab-audit"));
assert(active("records"),"a later freight discovery does not retire an unresolved precinct challenge");
assert(active("hab-deliberate")&&E.canPresent(s,"precinct","hab-deliberate"),"Halicor’s finding doesn’t replace putting the earlier report on record at the precinct");
s.flags.push("transfer-cracked");
assert(!active("records"));
s.flags.push("voss-review-due");
assert(active("records")&&active("precinct-order"),"the Voss review brings the older paperwork back into play");
s.flags.push("voss-review-answered");
assert(!active("records"));
assert(E.available(s).some(([id])=>id==="records"),"verdicts and old saves keep their sources");
s.world.molly="arrested";
assert(!E.canPresent(s,"bar","bar-pressure"));
assert.equal(E.present(s,"bar","bar-pressure").status,"invalid");
