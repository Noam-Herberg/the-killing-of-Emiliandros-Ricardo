const test=require("node:test"),assert=require("node:assert/strict");
const V=require("./verdict.js");
const state=(flags=[],deductions=[],world={})=>({flags,deductions,world});
const packet=(add={})=>({murder:"none",blast:"none",coverup:"none",publication:"private",witnesses:[],exhibits:[],...add});

test("fresh investigators have nothing to file; a supported single finding can stand alone",()=>{
 const s=state();
 assert.equal(V.status(s).murder,"open");
 assert.equal(V.latest(s),null);
 assert.equal(V.file(s,packet()).status,"invalid");
 assert.equal(V.file(s,packet({murder:"killer",exhibits:["body","confession"]})).status,"invalid");
 s.flags.push("body","hab-deliberate");s.deductions.push("death");
 assert.equal(V.file(s,packet({murder:"wound",exhibits:["hab-deliberate"]})).status,"invalid");
 assert.equal(V.file(s,packet({murder:"wound",exhibits:["body"]})).status,"filed");
 assert.equal(V.latest(s).title,"Partial finding filed");
 assert.equal(V.file(s,packet({murder:"wound",exhibits:["body"]})).status,"duplicate");
 assert.equal(V.status(s).filedCoverup,false);
 assert.equal(V.status(s).filedMurder,false);
});

test("a murder case with proof of coercion is not automatically a solved cover-up",()=>{
 const s=state(["body","confession","den-proof"],["death","killer","motive"]);
 const p=packet({murder:"coercion",exhibits:["body","confession","den-proof"],witnesses:["molly","sister"]});
 assert.equal(V.status(s).murder,"proved");
 assert.equal(V.file(s,p).status,"invalid","no witness agreement yet");
 s.world.molly="protected";s.flags.push("den-sister-request");
 assert.equal(V.file(s,p).status,"filed");
 assert.equal(V.status(s).filedMurder,true);
 assert.equal(V.status(s).filedCoverup,false);
 assert.equal(V.status(s).exposed,"none");
 assert(!s.flags.includes("handExposed"));
});

test("a protected source can corroborate a cover-up without proof of the murder",()=>{
 const s=state(["voss-transfer-proven","voss-clerk-protected","voss-signed-testimony","xeno","xenosecured"]);
 assert.equal(V.status(s).murder,"open");
 assert.equal(V.status(s).coverup,"proved");
 assert.deepEqual(V.options(s).witnesses.map(([id])=>id),["archive"]);
 const p=packet({coverup:"office",publication:"redacted",exhibits:["voss-transfer-proven"],witnesses:["archive"]});
 assert.equal(V.file(s,p).status,"filed");
 assert.equal(V.status(s).exposed,"redacted");
 assert.equal(V.status(s).filedCoverup,true);
 assert.equal(V.status(s).filedMurder,false);
 assert.equal(V.file(s,{...p,publication:"full"}).status,"invalid","a sealed original cannot be circulated");
 assert(!s.flags.includes("handExposed"));
});

test("the redacted publication can be upgraded, never undone",()=>{
 const s=state(["voss-signed-testimony","xeno"]);
 const d=packet({coverup:"office",exhibits:["voss-signed-testimony"]});
 assert.equal(V.file(s,{...d,publication:"redacted"}).status,"filed");
 const filed=V.latest(s);
 assert.equal(V.file(s,{...d,publication:"full",witnesses:["clerk"]}).status,"filed");
 assert.equal(V.status(s).exposed,"full");
 assert.equal(V.options(s).publication.length,1,"not even conflicting legacy flags can undo circulation");
 assert.match(filed.lines.at(-1),/without circulating/);
 assert.match(V.latest(s).lines.at(-1),/without redactions/);
 s.flags.push("xenodestroyed","xenosecured");
 assert.equal(V.status(s).exposed,"full");
 assert.equal(V.file(s,d).status,"filed","a supplemental sealed finding changes neither exposure nor earlier report");
 assert.equal(s.verdicts.length,3);
 assert.equal(V.history(s).length,3);
 assert.match(V.history(s)[1].lines.at(-1),/without redactions/);
});

test("an original that was erased after redacted publication cannot be published",()=>{
 const s=state(["voss-transfer-proven","xeno","ledger-redacted","xenodestroyed"]);
 const p=packet({coverup:"office",publication:"full",exhibits:["voss-transfer-proven"]});
 assert.equal(V.file(s,p).status,"invalid");
 assert.equal(V.status(s).exposed,"redacted");
});

test("supported blast and historical precinct cases stay usable",()=>{
 const s=state(["body","blast","xeno","handExposed","precinct-clerk-on-record","dieter-exposed","records"],["blast"]);
 assert.equal(V.status(s).coverup,"proved");
 assert.equal(V.file(s,packet({blast:"halicor",exhibits:["body","blast"]})).status,"filed");
 assert.equal(V.file(s,packet({coverup:"office",exhibits:["records","dieter-exposed"]})).status,"filed");
 assert.equal(V.status(s).exposed,"full");
});
